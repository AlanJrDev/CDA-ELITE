import Lenis from 'lenis'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const dialog = document.querySelector('#resumo')
let scroll

function syncScroll() {
  if (reduced.matches) {
    scroll?.destroy()
    scroll = null
    return
  }
  // O toque mantém a inércia do aparelho. O Lenis suaviza a roda e as âncoras.
  scroll ??= new Lenis({ autoRaf: true, lerp: 0.12, syncTouch: false })
  if (dialog.open) scroll.stop()
  else scroll.start()
}
syncScroll()
reduced.addEventListener('change', syncScroll)
new MutationObserver(syncScroll).observe(dialog, { attributes: true, attributeFilter: ['open'] })

// Cancelar a inércia anterior ao selecionar um relato por toque ou indicador.
document.addEventListener('story-seek', event => {
  if (!scroll || dialog.open) return
  event.preventDefault()
  scroll.resize()
  scroll.scrollTo(event.detail, { immediate: true })
})

document.addEventListener('click', event => {
  if (!scroll || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target.closest('a[href^="#"]:not([data-buy])')
  const target = link && document.getElementById(link.hash.slice(1))
  if (!target) return
  event.preventDefault()
  if (location.hash !== link.hash) history.pushState(null, '', link.hash)
  target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
  // Sincroniza a posição após uma rolagem nativa, por exemplo via teclado.
  scroll.resize()
  scroll.scrollTo(target)
})
