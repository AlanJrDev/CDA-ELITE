const W=1440,H=680,cut=1140
const shape = new Path2D()
shape.roundRect(0,0,W,H,36)
for (const y of [0,H]) {shape.moveTo(cut+31,y);shape.arc(cut,y,31,0,2*Math.PI)}
function makePass(back,logo,car,width){
 const c=document.createElement('canvas')
 c.width=width;c.height=Math.round(width*H/W)
 const ctx=c.getContext('2d')
 ctx.scale(c.width/W,c.height/H)
 const yellow='#ffda00'
 ctx.clip(shape,'evenodd')
 ctx.fillStyle='#080809';ctx.fillRect(0,0,W,H)
 ctx.save();ctx.beginPath();ctx.rect(0,0,cut,H);ctx.clip()
 if(!back){
  ctx.drawImage(car,-128,90,1276,580)
  const fade=ctx.createLinearGradient(0,0,1100,0)
  fade.addColorStop(0,'#050506');fade.addColorStop(.44,'#050506f5');fade.addColorStop(.8,'#05050611');fade.addColorStop(1,'#05050611')
  ctx.fillStyle=fade;ctx.fillRect(0,0,W,H)
 }else{
  ctx.strokeStyle='#ffffff14';ctx.lineWidth=3
  for(let x=850;x<1550;x+=34){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-330,H);ctx.stroke()}
 }
 ctx.restore()
 const print=(s,x,y,size,color='#fff',font='Barlow')=>{
   ctx.font='700 '+size+'px '+font
   ctx.fillStyle=color;ctx.fillText(s,x,y)
 }
 // Incluir a margem preta no destino para manter a marca inteira com qualquer srcset.
 ctx.globalCompositeOperation='screen'
 ctx.drawImage(logo,16,25,368,123)
 ctx.globalCompositeOperation='source-over'
 print('W O R K S H O P',814,100,29,yellow,'Manrope')
 ctx.fillStyle='#ffffff42';ctx.fillRect(64,163,1012,2)
 if(!back){
  print('CÓDIGOS',58,316,116)
  print('DO ÁGIO',58,434,116,yellow)
  print('INGRESSO INDIVIDUAL',64,596,28,'#f1f1f1','Manrope')
 }else{
  print('RENNAN ZAMPIERI',58,310,98,yellow)
  print('Compra de veículos abaixo da FIPE',64,406,40,'#fff','Manrope')
  print('INGRESSO INDIVIDUAL',64,565,32,'#fff','Manrope')
 }
 ctx.fillStyle='#f0eee6';ctx.fillRect(cut,0,W-cut,H)
 ctx.strokeStyle='#777';ctx.lineWidth=3;ctx.setLineDash([11,11]);ctx.beginPath();ctx.moveTo(cut,25);ctx.lineTo(cut,H-25);ctx.stroke()
 ctx.fillStyle='#0b0b0b'
 for(let y=64,k=0;y<431;k++){const h=[4,7,2,5,3,8,2,2,6,9,4][k%11];ctx.fillRect(cut+49,y,202,h);y+=h+3+k%5}
 ctx.textAlign='center'
 print('C D A  E L I T E',1290,484,24,'#111','Manrope')
 print('R$ 27,90',1290,595,62,'#090909')
 return c
}
export async function setup(){
 const pass=document.querySelector('#pass'),btn=document.querySelector('#flip'),label=btn.querySelector('span')
 const logo=document.querySelector('.logo img'),car=new Image()
 car.src=matchMedia('(max-width:760px)').matches?'assets/auto-sm.webp':'assets/auto.webp'
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 await Promise.all([document.fonts.load('700 64px Barlow'),document.fonts.load('700 32px Manrope'),logo.decode(),car.decode()])
 const touch = matchMedia('(hover:none), (pointer:coarse), (max-width:760px)').matches
 const width=touch?Math.min(W,Math.max(720,Math.ceil(pass.clientWidth*.86*Math.min(devicePixelRatio,2.5)))):W
 const front=makePass(false,logo,car,width),back=makePass(true,logo,car,width)
 pass.setAttribute('aria-label','Virar ingresso do workshop Códigos do Ágio')
 let flipped=false,engine=null
 function fallback(){front.hidden=flipped;back.hidden=!flipped}
 function flip(){
  flipped=!flipped
  label.textContent=flipped?'Ver frente':'Virar ingresso'
  pass.setAttribute('aria-pressed',String(flipped))
  pass.setAttribute('aria-label',flipped?'Ver frente do ingresso':'Virar ingresso do workshop')
  if(engine)engine.flip(flipped);else if(!touch)fallback()
 }
 pass.onclick=btn.onclick=flip
 // Um só eixo de rotação mantém as faces alinhadas mesmo ao inverter o giro.
 if(touch){
   const ticket=document.createElement('span')
   ticket.className='pass-card'
   ticket.setAttribute('aria-hidden','true')
   ticket.append(front,back)
   pass.dataset.render='css'
   pass.replaceChildren(ticket)
   return
 }
 pass.replaceChildren(front,back)
 for(const c of [front,back]){c.style.cssText='width:86%;height:auto;left:7%;top:16.8%;transform:rotate(-7deg)'}
 fallback()
 function restore(){engine=null;pass.replaceChildren(front,back);fallback()}
 try{
   const {start}=await import('./three-pass.js')
   engine=start({front,back,pass,reduce,flipped})
   pass.dataset.render='three'
   engine.resize()
 }catch{restore()}
}
