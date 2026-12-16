function setupStories(section, items) {
  const count = items.length
  if (!count) {
    section.hidden = true
    return
  }
  const deck = section.querySelector('.story-deck')
  const track = deck.querySelector('.story-track')
  const lines = deck.querySelector('.story-lines')
  const controls = section.querySelector('.story-controls')
  const dots = controls.querySelector('.story-dots')
  const status = section.querySelector('.story-status')
  const template = deck.querySelector('template')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const motion = () => !reduced.matches && !document.body.classList.contains('paused')
  const number = n => String(n).padStart(2, '0')
  let current = 0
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
      button.onclick = () => move(offset(index))
    }
    card.setAttribute('aria-label', label)
    dots.append(dot)
    track.append(card)
    return { card, dot, pick }
  })

  // Posição relativa pelo caminho mais curto, inclusive na passagem do último ao primeiro.
  function offset(index) {
    const distance = (index - current + count) % count
    return distance > count / 2 ? distance - count : distance
  }
  function move(step) {
    if (!step || count < 2) return
    current = (current + step + count) % count
    render(Math.sign(step))
  }
  function render(direction) {
    cards.forEach(({ card, dot, pick }, index) => {
      const slot = offset(index)
      const old = Number(card.dataset.slot)
      // Ao contornar o carrossel, a miniatura reaparece na borda oposta.
      card.classList.toggle('recycled', !direction || (slot - old) * direction > 0)
      card.dataset.slot = Math.abs(slot) > 2 ? 'out' : String(slot)
      card.setAttribute('aria-hidden', String(slot !== 0))
      dot.setAttribute('aria-current', String(slot === 0))
      pick.hidden = slot === 0
    })
    const { card } = cards[current]
    selectMedia(card, items[current])
    if (!direction) return
    status.textContent = card.getAttribute('aria-label')
    if (!motion()) return
    const timing = { duration: 580, easing: 'cubic-bezier(.22,1,.36,1)' }
    for (const el of [lines, card.querySelector('.story-copy')]) {
      el.getAnimations().forEach(animation => animation.cancel())
      const travel = direction * (el === lines ? 105 : 60)
      el.animate([{ transform: 'translateX(' + travel + 'px)', opacity: .05 },
        { transform: 'translateX(0)', opacity: 1 }], timing)
    }
  }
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
  render(0)
  if (count === 1) return
  controls.hidden = false
  controls.querySelector('.story-prev').onclick = () => move(-1)
  controls.querySelector('.story-next').onclick = () => move(1)
  section.addEventListener('keydown', event => {
    if (event.target.closest('video') || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
    if (dots.contains(event.target)) cards[current].dot.focus({ preventScroll: true })
  })

  // A página conserva o gesto vertical. Só capturamos o ponteiro após detectar arrasto horizontal.
  let drag
  deck.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('video')) return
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
    if (motion()) track.style.transform = 'translateX(' + Math.max(-96, Math.min(dx * .6, 96)) + 'px)'
  })
  function release(event) {
    // O toque começa capturado pela imagem. A transferência para o deck também emite este evento.
    if (event.type === 'lostpointercapture' && event.target !== deck) return
    if (!drag || drag.id !== event.pointerId) return
    const dx = drag.dx
    drag = null
    deck.classList.remove('dragging')
    track.style.transform = ''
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
