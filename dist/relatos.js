export function setupStories(section, items, lead, steps) {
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
  const previous = controls.querySelector('.story-prev')
  const next = controls.querySelector('.story-next')
  const back = finale.querySelector('.story-back')
  const motion = () => !reduced.matches && !document.body.classList.contains('paused')
  const number = n => String(n).padStart(2, '0')
  let current = -1
  let pinned = false
  let insideSequence = false
  let pageWidth
  let inView = !('IntersectionObserver' in window)
  let distance = 0
  let frame = 0
  let lastShift
  let player

  // Carregar o MP4 somente após o toque. Ao sair, interromper áudio e download.
  function stopVideo() {
    if (!player) return
    const video = player
    player = null
    video.pause()
    video.removeAttribute('src')
    video.load()
    video.remove()
  }

  function playVideo(index) {
    if (index !== current || player) return
    const item = items[index]
    const {card, play} = cards[index]
    const video = document.createElement('video')
    player = video
    video.controls = true
    video.playsInline = true
    video.poster = item.capa
    video.setAttribute('aria-label', item.titulo)
    if (item.legendas) {
      const captions = document.createElement('track')
      Object.assign(captions, {kind:'captions',src:item.legendas,srclang:'pt-BR',label:'Português',default:true})
      video.append(captions)
    }
    video.onerror = () => {
      if (player !== video) return
      stopVideo()
      play.querySelector('.story-id').textContent = 'Tentar novamente'
      status.textContent = 'Não foi possível abrir o vídeo. Tente novamente.'
      play.focus({preventScroll:true})
    }
    video.onended = () => {
      if (player === video) move(1)
    }
    video.src = item.video
    card.append(video)
    if (play === document.activeElement) video.focus({preventScroll:true})
    // Os controles nativos continuam disponíveis se o navegador exigir outro toque.
    video.play().catch(() => {})
  }

  const cards = items.map((item, index) => {
    const card = template.content.firstElementChild.cloneNode(true)
    const play = card.querySelector('.story-play')
    const image = play.querySelector('img')
    const dot = document.createElement('button')
    const label = 'Relato ' + (index + 1) + ' de ' + count + ' — ' + item.titulo
    card.classList.toggle('vertical', !!item.vertical)
    card.setAttribute('aria-label', label)
    play.querySelector('.story-id').textContent = 'Relato ' + number(index + 1)
    play.querySelector('.story-time').textContent = item.duracao
    play.setAttribute('aria-label', 'Reproduzir ' + label + ', ' + item.duracao)
    play.onclick = () => playVideo(index)
    dot.type = 'button'
    dot.setAttribute('aria-label', 'Mostrar ' + label)
    dot.onclick = () => seek(index)
    dot.append(image.cloneNode())
    dots.append(dot)
    track.append(card)
    return {card, dot, play}
  })
  previous.onclick = () => move(-1)
  next.onclick = () => move(1)
  back.onclick = () => move(-1)
  controls.hidden = false

  // O convite ocupa a última posição. Não há retorno automático ao primeiro vídeo.
  function render(index) {
    if (index === current) return
    const refocus = track.contains(document.activeElement) || finale.contains(document.activeElement) ||
      (index === count && controls.contains(document.activeElement))
    stopVideo()
    current = index
    const atEnd = current === count
    pin.classList.toggle('at-end', atEnd)
    pin.classList.toggle('vertical', !!items[current]?.vertical)
    finale.inert = !atEnd
    track.inert = controls.inert = atEnd
    previous.disabled = current === 0
    next.setAttribute('aria-label', current === count - 1 ? 'Ver convite para o workshop' : 'Próximo relato')
    cards.forEach(({card, dot}, i) => {
      card.dataset.slot = String(Math.sign(i - Math.min(current, count - 1)))
      card.inert = i !== current
      dot.setAttribute('aria-current', String(i === current))
    })
    status.textContent = atEnd ? 'Agora é a sua vez. Ingresso por R$ 27,90.' : cards[current].card.getAttribute('aria-label')
    if (refocus) {
      const target = atEnd ? finale.querySelector('.cta') : cards[current].play
      target.focus({preventScroll:true})
    }
  }

  // A posição vertical é a única fonte de progresso. O sticky solta naturalmente
  // nas duas extremidades, inclusive com toque, barra de rolagem ou Page Down.
  const timeline = CSS.supports('view-timeline-name: --stories') &&
    CSS.supports('animation-range: contain 10% contain 90%')
  if (timeline) {
    section.classList.add('scroll-lights')
    section.style.setProperty('--lights-start', 100 * lead / steps + '%')
    section.style.setProperty('--lights-end', 100 * (lead + count) / steps + '%')
  }
  const clamp = value => Math.max(0, Math.min(count, value))
  function paint(progress) {
    const p = clamp(progress)
    render(Math.round(p))
    if (timeline && pinned) return
    const shift = motion() ? p / count : 0
    if (shift === lastShift) return
    lastShift = shift
    trail.style.transform = 'translate3d(' + (-34 * shift) + '%,0,0)'
    grid.style.transform = 'translate3d(' + (-23 * shift) + '%,0,0)'
  }
  function readScroll() {
    frame = 0
    if (!pinned || distance <= 0 || window.innerWidth !== pageWidth) return
    const offset = -section.getBoundingClientRect().top
    insideSequence = offset >= -1 && offset <= distance + 1
    paint(offset / distance * steps - lead)
  }
  function onScroll() {
    if (inView && pinned && !frame) frame = requestAnimationFrame(readScroll)
  }
  // O ResizeObserver entrega as medidas depois do layout do navegador.
  // Ler toda a geometria antes de alterar classes ou trocar o vídeo.
  function layout() {
    // Ao virar o celular, a posição anterior em pixels pode apontar para outro vídeo.
    const realign = pinned && insideSequence && pageWidth !== window.innerWidth
    pageWidth = window.innerWidth
    const space = title.offsetHeight + parseFloat(getComputedStyle(title).marginBottom) +
      controls.offsetHeight + parseFloat(getComputedStyle(controls).marginTop)
    pinned = !reduced.matches && deck.offsetHeight + space + 12 <= window.innerHeight
    if (pinned !== section.classList.contains('pinned')) {
      section.classList.toggle('pinned', pinned)
      // Mudar o modo altera a altura da seção. Medir no próximo layout.
      if (pinned) {
        if (!('ResizeObserver' in window)) requestAnimationFrame(layout)
        return
      }
    }
    distance = pinned ? section.getBoundingClientRect().height - pin.offsetHeight : 0
    if (pinned && realign) scrollToStory(current)
    else if (pinned) readScroll()
    else paint(Math.max(0, current))
  }
  function seek(index) {
    const targetIndex = clamp(index)
    if (targetIndex === current) return
    if (pinned) scrollToStory(targetIndex)
    else paint(targetIndex)
  }
  function scrollToStory(index) {
    const rect = section.getBoundingClientRect()
    const target = window.scrollY + rect.top + (index + lead) / steps * distance
    const request = new CustomEvent('story-seek', { detail: target, cancelable: true })
    if (document.dispatchEvent(request)) window.scrollTo({ top: target, behavior: 'instant' })
    readScroll()
  }
  function move(step) { seek(current + step) }
  // Reservar o espaço antes de calcular as âncoras do Lenis. Só as capas são adiadas.
  function loadCovers() {
    cards.forEach(({play, dot}, i) => {
      play.querySelector('img').src = dot.querySelector('img').src = items[i].capa
    })
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (!inView) insideSequence = false
      pin.classList.toggle('in-view', inView)
      if (inView) onScroll()
    }, { rootMargin: '120px 0px' }).observe(section)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      loadCovers()
    }, {rootMargin: '450px'})
    observer.observe(deck)
  } else {
    pin.classList.add('in-view')
    loadCovers()
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  const scheduleLayout = () => requestAnimationFrame(layout)
  reduced.addEventListener('change', scheduleLayout)
  if ('ResizeObserver' in window) {
    const size = new ResizeObserver(layout)
    for (const el of [section, pin, deck, title, controls]) size.observe(el)
  } else {
    scheduleLayout()
    window.addEventListener('resize', scheduleLayout)
  }
  section.addEventListener('keydown', event => {
    if (event.target.closest('video') || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
    if (dots.contains(event.target) && current < count) dots.children[current].focus({ preventScroll: true })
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
    if (motion() && !(current === 0 && dx > 0 || current === count && dx < 0)) deck.style.translate = Math.max(-96, Math.min(dx * .6, 96)) + 'px'
  })
  function release(event) {
    // O toque começa capturado pela imagem. A transferência para o deck também emite este evento.
    if (event.type === 'lostpointercapture' && event.target !== deck) return
    if (!drag || drag.id !== event.pointerId) return
    const dx = drag.dx
    drag = null
    deck.classList.remove('dragging')
    deck.style.translate = ''
    if (event.type !== 'pointerup') return
    if (Math.abs(dx) >= 32) move(dx < 0 ? 1 : -1)
    // Depois de um arrasto, o navegador pode suprimir o próximo clique sintetizado.
    // O toque simples usa o próprio pointerup. playVideo ignora cliques duplicados.
    else if (!dx && event.pointerType === 'touch' && event.target.closest('.story-play')) playVideo(current)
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
