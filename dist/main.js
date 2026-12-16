const $ = s => document.querySelector(s)
const all = s => document.querySelectorAll(s)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const nav = $('#nav'), menu = $('#menu')
function toggleMenu(open){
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
const calc=$('#calc'), fields=[...calc.querySelectorAll('input')]
const br=new Intl.NumberFormat('pt-BR')
const digits=s=>s.replace(/\D/g,'').slice(0,8)
function update(){const v=fields.reduce((s,f)=>s+Number(digits(f.value)),0);$('output').textContent='R$ '+br.format(v)}
for(const f of fields){
  f.onfocus=()=>f.select()
  f.oninput=()=>{
    const before=digits(f.value.slice(0,f.selectionStart)).length
    const n=digits(f.value)
    f.value=n?br.format(Number(n)):''
    let i=0,k=0
    while(i<f.value.length && k<before){if(f.value[i]!=='.')k++;i++}
    f.setSelectionRange(i,i)
    update()
  }
  f.onblur=()=>{if(!f.value)f.value='0'}
}
calc.onreset=()=>requestAnimationFrame(update)
calc.onsubmit=e=>e.preventDefault()
// Duas metades idênticas permitem reiniciar cada faixa sem saltos.
const track = $('.track')
track.append(track.firstElementChild.cloneNode(true))
$('.tapes').append($('.tape').cloneNode(true))

// Agrupar por palavra mantém a quebra de linha e o nome acessível do texto.
function flipText(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const nodes = []
  let index = 0
  while (walker.nextNode()) nodes.push(walker.currentNode)
  element.setAttribute('aria-label', nodes.map(node => node.data).join(' ').replace(/\s+/g, ' ').trim())
  for (const node of nodes) {
    const parts = node.data.split(/(\s+)/).map(text => {
      if (!text.trim()) return text
      const word = document.createElement('span')
      word.className = 'word'
      word.setAttribute('aria-hidden', 'true')
      for (const char of text) {
        const letter = document.createElement('span')
        letter.className = 'letter'
        const face = document.createElement('span')
        face.textContent = char
        face.style.animationDelay = index++ * 16 + 'ms'
        letter.append(face)
        word.append(letter)
      }
      return word
    })
    node.replaceWith(...parts)
  }
  if (reduced.matches) return
  element.classList.add('flip-ready')
  once(element, () => {
    element.classList.remove('flip-ready')
    if (!reduced.matches && !document.body.classList.contains('paused')) {
      element.classList.add('flip-in')
    }
  })
}
for (const element of all('nav a, h1, h2')) flipText(element)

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
  if (paused || reduced.matches) {
    hero.removeEventListener('pointermove', followPointer)
    resetScene()
  } else {
    hero.addEventListener('pointermove', followPointer)
  }
}
hero.addEventListener('pointerleave', resetScene)
motion.onclick = () => {
  document.body.classList.toggle('paused')
  updateMotion()
}
reduced.addEventListener('change', updateMotion)
updateMotion()
function once(el,callback,margin='0px'){
  if(!('IntersectionObserver'in window))return callback()
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();callback()}},{rootMargin:margin})
  observer.observe(el)
}
for(const el of all('.learn-copy,.photo,#calc,.offer,.faq>div')) once(el,()=>el.classList.add('reveal'),'0px 0px -8%')
once($('#pass'),()=>import('./pass.js').then(m=>m.setup()).catch(()=>{}),'650px')
