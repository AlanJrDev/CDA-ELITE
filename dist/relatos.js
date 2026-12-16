function setupStories(section, items) {
  const count = items.length
  if (!count) {
    section.hidden = true
    return
  }
  const deck = section.querySelector('.story-deck')
  const track = deck.querySelector('.story-track')
  const pin = section.querySelector('.story-pin')
  const title = section.querySelector('h2')
  const finale = deck.querySelector('.story-finale')
  const trail = pin.querySelector('.light-trail')
  const grid = pin.querySelector('.light-grid')
  const controls = section.querySelector('.story-controls')
  const dots = controls.querySelector('.story-dots')
  const status = section.querySelector('.story-status')
  const template = deck.querySelector('template')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const motion = () => !reduced.matches && !document.body.classList.contains('paused')
  const number = n => String(n).padStart(2, '0')
  let current = -1
  let displayed = -1
  let pinned = false
  let frame = 0
  let lastShift
  let player

  // Montar o player apenas na seleção atual, sem baixar todos os vídeos.
  function selectMedia(card, item) {
    if (player) {
      player.pause()
      player.removeAttribute('src')
      player.load()
      player.remove()
      player = null
    }
    if (!item.video) return
    const video = document.createElement('video')
    video.controls = true
    video.playsInline = true
    video.preload = 'none'
    video.poster = item.capa
    video.setAttribute('aria-label', item.titulo)
    if (item.legendas) {
      const captions = document.createElement('track')
      Object.assign(captions, { kind: 'captions', src: item.legendas, srclang: 'pt-BR', label: 'Português', default: true })
      video.append(captions)
    }
    video.onerror = () => {
      if (video !== player || !video.hasAttribute('src')) return
      video.remove()
      card.querySelector('.story-credit').textContent = 'Vídeo indisponível no momento.'
    }
    video.src = item.video
    card.querySelector('.story-media').append(video)
    player = video
  }

  const cards = items.map((item, index) => {
    const card = template.content.firstElementChild.cloneNode(true)
    card.querySelector('.story-id').append(document.createElement('i'), 'Relato ' + number(index + 1))
    card.querySelector('h3').textContent = item.titulo
    card.querySelector('p').textContent = item.resumo
    const credit = card.querySelector('.story-credit')
    if (item.video) {
      credit.textContent = item.nome || 'CDA Elite'
      if (item.detalhe) {
        const detail = document.createElement('small')
        detail.textContent = item.detalhe
        credit.append(detail)
      }
    } else {
      credit.className = 'story-soon'
      credit.textContent = 'Vídeo em breve'
    }
    const label = number(index + 1) + ' de ' + number(count) + ' — ' + item.titulo
    const pick = card.querySelector('.story-pick')
    const dot = document.createElement('button')
    dot.type = 'button'
    for (const button of [pick, dot]) {
      button.setAttribute('aria-label', 'Mostrar relato ' + label)
      button.onclick = () => seek(index)
    }
    card.setAttribute('aria-label', label)
    dots.append(dot)
    track.append(card)
    return { card, dot, pick }
  })

  const lastDot = document.createElement('button')
  lastDot.type = 'button'
  lastDot.setAttribute('aria-label', 'Mostrar convite para o workshop')
  lastDot.onclick = () => seek(count)
  dots.append(lastDot)
  controls.hidden = false

  // As miniaturas continuam simétricas. A sequência é finita e termina no convite.
  function offset(index, selected) {
    const distance = (index - selected + count) % count
    return distance > count / 2 ? distance - count : distance
  }
  function render(index) {
    if (index === current) return
    const direction = current === -1 ? 0 : Math.sign(index - current)
    current = index
    const selected = Math.min(current, count - 1)
    const atEnd = current === count
    lastDot.setAttribute('aria-current', String(atEnd))
    finale.inert = !atEnd
    track.inert = atEnd
    // A troca sempre se completa, mesmo quando a roda para entre duas posições.
    pin.classList.toggle('at-end', atEnd)
    if (atEnd) player?.pause()
    cards.forEach(({ card, dot, pick }, index) => {
      const slot = offset(index, selected)
      const old = Number(card.dataset.slot)
      // Ao contornar o carrossel, a miniatura reaparece na borda oposta.
      card.classList.toggle('recycled', !direction || (slot - old) * direction > 0)
      card.dataset.slot = Math.abs(slot) > 2 ? 'out' : String(slot)
      card.setAttribute('aria-hidden', String(slot !== 0))
      dot.setAttribute('aria-current', String(!atEnd && slot === 0))
      pick.hidden = slot === 0
    })
    const { card } = cards[selected]
    if (displayed !== selected) {
      selectMedia(card, items[selected])
      displayed = selected
    }
    if (direction) status.textContent = atEnd ? 'Ingresso do workshop por R$ 27,90' : card.getAttribute('aria-label')
    if (direction && !atEnd && motion()) {
      const copy = card.querySelector('.story-copy')
      copy.getAnimations().forEach(animation => animation.cancel())
      copy.animate([{ transform: 'translateX(' + direction * 70 + 'px)', opacity: .05 },
        { transform: 'translateX(0)', opacity: 1 }], { duration: 580, easing: 'cubic-bezier(.22,1,.36,1)' })
    }
  }

  // A posição vertical é a única fonte de progresso. O sticky solta naturalmente
  // nas duas extremidades, inclusive com toque, barra de rolagem ou Page Down.
  const lead = .2
  const steps = lead + count + .5
  const clamp = value => Math.max(0, Math.min(count, value))
  function paint(progress) {
    const p = clamp(progress)
    render(Math.round(p))
    const shift = motion() ? p / count : 0
    if (shift === lastShift) return
    lastShift = shift
    trail.style.transform = 'translate3d(' + (-34 * shift) + '%,0,0)'
    grid.style.transform = 'translate3d(' + (-23 * shift) + '%,0,0)'
  }
  function readScroll() {
    frame = 0
    if (!pinned) return
    const rect = section.getBoundingClientRect()
    const distance = rect.height - pin.offsetHeight
    if (distance > 0) paint(-rect.top / distance * steps - lead)
  }
  function onScroll() {
    if (pinned && !frame) frame = requestAnimationFrame(readScroll)
  }
  function layout() {
    const space = Math.max(title.offsetHeight + parseFloat(getComputedStyle(title).marginBottom),
      controls.offsetHeight + parseFloat(getComputedStyle(controls).marginTop))
    // Em telas muito baixas ou com zoom, nunca cortar o texto ou prender o usuário.
    pinned = !reduced.matches && deck.offsetHeight + 2 * space <= window.innerHeight + 1
    section.classList.toggle('pinned', pinned)
    section.style.setProperty('--runway', 'calc(' + steps + ' * clamp(250px,42svh,420px))')
    if (pinned) readScroll()
    else paint(Math.max(0, current))
  }
  function seek(index) {
    const next = clamp(index)
    if (next === current) return
    if (!pinned) {
      paint(next)
      return
    }
    const rect = section.getBoundingClientRect()
    const target = window.scrollY + rect.top + (next + lead) / steps * (rect.height - pin.offsetHeight)
    const request = new CustomEvent('story-seek', { detail: target, cancelable: true })
    if (document.dispatchEvent(request)) window.scrollTo({ top: target, behavior: 'instant' })
    readScroll()
  }
  function move(step) { seek(current + step) }
  // Reservar o espaço antes de calcular as âncoras do Lenis. Só as capas são adiadas.
  function loadCovers() {
    cards.forEach(({card}, i) => { card.querySelector('img').src = items[i].capa })
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      loadCovers()
    }, {rootMargin: '450px'})
    observer.observe(deck)
  } else loadCovers()
  layout()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', layout)
  reduced.addEventListener('change', layout)
  if ('ResizeObserver' in window) {
    const size = new ResizeObserver(layout)
    size.observe(deck)
    size.observe(title)
  }
  section.addEventListener('keydown', event => {
    if (event.target.closest('video') || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
    if (dots.contains(event.target)) dots.children[current].focus({ preventScroll: true })
  })

  // A página conserva o gesto vertical. Só capturamos o ponteiro após detectar arrasto horizontal.
  let drag
  deck.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('video,a')) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0 }
  })
  deck.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    if (!drag.dx) {
      if (Math.abs(dx) < 7) return
      if (Math.abs(dx) < Math.abs(event.clientY - drag.y)) { drag = null; return }
      deck.setPointerCapture(event.pointerId)
      deck.classList.add('dragging')
    }
    drag.dx = dx
    if (motion()) deck.style.translate = Math.max(-96, Math.min(dx * .6, 96)) + 'px'
  })
  function release(event) {
    // O toque começa capturado pela imagem. A transferência para o deck também emite este evento.
    if (event.type === 'lostpointercapture' && event.target !== deck) return
    if (!drag || drag.id !== event.pointerId) return
    const dx = drag.dx
    drag = null
    deck.classList.remove('dragging')
    deck.style.translate = ''
    if (event.type === 'pointerup' && Math.abs(dx) >= 32) move(dx < 0 ? 1 : -1)
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) deck.addEventListener(name, release)

  let accumulated = 0
  let lastWheel = 0
  let advanced = false
  deck.addEventListener('wheel', event => {
    if (event.ctrlKey || event.target.closest('video')) return
    if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
    event.preventDefault()
    event.stopPropagation()
    if (event.timeStamp - lastWheel > 160) { accumulated = 0; advanced = false }
    lastWheel = event.timeStamp
    accumulated += (event.deltaX || event.deltaY) * (event.deltaMode ? 16 : 1)
    if (!advanced && Math.abs(accumulated) >= 24) {
      advanced = true
      move(Math.sign(accumulated))
    }
  }, { passive: false })

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player?.pause()
    }).observe(deck)
  }
}

setupStories(document.getElementById('relatos'), RELATOS)
