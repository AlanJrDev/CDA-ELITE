const $ = s => document.querySelector(s)
const all = s => document.querySelectorAll(s)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const mouse = matchMedia('(hover: hover) and (pointer: fine)')
const compactMenu = matchMedia('(max-width:900px)')
const nav = $('#nav'), menu = $('#menu')
function toggleMenu(open){
  if(open) prepareMenu()
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}
})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)})
const modal=$('#resumo')
let checkout
try{
  const url = new URL(CHECKOUT_URL.trim())
  if(url.protocol==='https:'&&!url.username&&!url.password)checkout=url.href
}catch{}
for (const buy of all('[data-buy]')){
  if(checkout){buy.href=checkout;continue}
  buy.setAttribute('aria-haspopup','dialog')
  buy.onclick=e=>{e.preventDefault();modal.showModal()}
}
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
const eventDetails=[WORKSHOP.data,WORKSHOP.horario,WORKSHOP.formato].filter(Boolean).join(' · ')
if(eventDetails)for(const p of all('[data-event]')){p.hidden=false;p.textContent=eventDetails}
if (checkout) $('[data-registration]').textContent = 'Escolha “Garantir meu ingresso” para acessar a página de pagamento do workshop e concluir a inscrição.'

// Duas metades idênticas permitem reiniciar cada faixa sem saltos.
const track = $('.track')
track.append(track.firstElementChild.cloneNode(true))
$('.tapes').append($('.tape').cloneNode(true))

// A entrada usa a caixa externa. O hover gira somente a face interna da letra.
function prepareText(element) {
  if (reduced.matches || document.body.classList.contains('paused')) return
  const byWord = !mouse.matches
  let index = 0
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) nodes.push(walker.currentNode)
  element.setAttribute('aria-label', nodes.map(node => node.data).join(' ').replace(/\s+/g, ' ').trim())
  for (const node of nodes) {
    const parts = node.data.split(/(\s+)/).map(text => {
      if (!text.trim()) return text
      const word = document.createElement('span')
      word.className = 'word'
      word.setAttribute('aria-hidden', 'true')
      if (byWord) {
        word.textContent = text
        word.style.setProperty('--order', index++)
        return word
      }
      for (const char of text) {
        const letter = document.createElement('span')
        letter.className = 'letter'
        letter.style.setProperty('--order', index++)
        const face = document.createElement('span')
        face.textContent = char
        letter.append(face)
        word.append(letter)
      }
      return word
    })
    node.replaceWith(...parts)
  }
  element.classList.add(byWord ? 'enter-words' : 'enter-letters')
  once(element, () => {
    if (reduced.matches || document.body.classList.contains('paused')) {
      element.classList.remove('enter-words', 'enter-letters')
      return
    }
    element.classList.add('entering')
  })
}
prepareText($('h1'))
// Preparar o menu antes de exibi-lo, inclusive ao sair da largura de celular.
function prepareMenu() {
  compactMenu.removeEventListener('change', prepareMenu)
  for (const link of all('nav a:not([aria-label])')) prepareText(link)
}
if (compactMenu.matches) compactMenu.addEventListener('change', prepareMenu)
else prepareMenu()
for (const heading of all('h2')) once(heading, () => prepareText(heading), '300px')

// Um giro completo por passagem, mesmo se o ponteiro já estiver em outra letra.
document.addEventListener('pointerover', event => {
  if (event.pointerType !== 'mouse' || reduced.matches || document.body.classList.contains('paused') || !event.target.matches('.letter')) return
  const face = event.target.firstElementChild
  if (!event.target.getAnimations().length && !face.getAnimations().length) face.classList.add('turn')
})
function finishFlip(event) {
  if (event.animationName === 'hover-flip') event.target.classList.remove('turn')
}
document.addEventListener('animationend', finishFlip)
document.addEventListener('animationcancel', finishFlip)

const hero = $('.hero')
const motion = $('#motion')
const layers = [$('.portrait img'), ...all('.vehicle img')]
function moveScene(x, y) {
  layers.forEach((img, index) => {
    const depth = index === 0 ? 6 : -12
    img.style.transform = `translate(${depth * x}px,${depth * y}px)`
  })
}
function resetScene() { moveScene(0, 0) }
function followPointer(event) {
  if (event.pointerType !== 'mouse') return
  const rect = hero.getBoundingClientRect()
  moveScene((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1)
}
function updateMotion() {
  const paused = document.body.classList.contains('paused')
  motion.title = paused ? 'Retomar animações' : 'Pausar animações'
  motion.setAttribute('aria-label', motion.title)
  if (paused || reduced.matches || !mouse.matches) {
    hero.removeEventListener('pointermove', followPointer)
    resetScene()
  } else {
    hero.addEventListener('pointermove', followPointer)
  }
}
hero.addEventListener('pointerleave', resetScene)
motion.onclick = () => {
  if (document.body.classList.toggle('paused')) {
    for (const animation of document.getAnimations()) {
      if (['arrive', 'entry-letter', 'entry-word'].includes(animation.animationName)) animation.finish()
    }
  }
  updateMotion()
}
reduced.addEventListener('change', updateMotion)
mouse.addEventListener('change', updateMotion)
updateMotion()
if ('IntersectionObserver' in window) {
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('offscreen', !entry.isIntersecting)
  })
  visibility.observe($('.visual'))
  visibility.observe($('.hero-rails'))
  visibility.observe($('.tapes'))
}
function once(el,callback,margin='0px'){
  if(!('IntersectionObserver'in window))return callback()
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();callback()}},{rootMargin:margin})
  observer.observe(el)
}
for(const el of all('.learn-copy,.photo,#stories-title,.offer,.faq>div')) once(el,()=>{
  if (!reduced.matches && !document.body.classList.contains('paused')) el.classList.add('reveal')
},'0px 0px 40px')
once($('#pass'),()=>import('./pass.js').then(m=>m.setup()).catch(()=>{}),'520px')

// Reservar o percurso antes de seguir âncoras, mesmo sem baixar o carrossel.
const stories = $('#relatos')
const lead = .2
const steps = lead + RELATOS.length + .75
function reserveStories() {
  stories.hidden = !RELATOS.length
  stories.classList.toggle('pinned', !reduced.matches && RELATOS.length > 0)
}
stories.style.setProperty('--runway', 'calc(' + steps + ' * clamp(250px,42svh,420px))')
reserveStories()
reduced.addEventListener('change', reserveStories)
once(stories, async () => {
  try {
    const { setupStories } = await import('./relatos.js')
    setupStories(stories, RELATOS, lead, steps)
  } catch (error) {
    // Não deixar várias telas vazias se a conexão cair antes de baixar o módulo.
    stories.hidden = true
    console.error(error)
  } finally {
    reduced.removeEventListener('change', reserveStories)
  }
}, '650px 0px')

// No toque a inércia e as âncoras são nativas. Só iniciar o loop do Lenis para mouse.
function enableScroll() {
  if (reduced.matches || !mouse.matches) return
  reduced.removeEventListener('change', enableScroll)
  mouse.removeEventListener('change', enableScroll)
  import('./scroll.js').catch(() => {})
}
reduced.addEventListener('change', enableScroll)
mouse.addEventListener('change', enableScroll)
enableScroll()
