import {Scene, PerspectiveCamera, Group} from 'three'
import {CSS3DObject, CSS3DRenderer} from 'three/addons/renderers/CSS3DRenderer.js'

// Two printed faces in a single perspective scene. Only animate while moving.
export function start({front,back,pass,reduce,flipped}){
 const renderer=new CSS3DRenderer()
 const scene=new Scene(),camera=new PerspectiveCamera(28,1.64,.1,10000)
 const group=new Group()
 scene.add(group)
 renderer.domElement.className='spatial'
 renderer.domElement.style.overflow='visible'
 renderer.domElement.setAttribute('aria-hidden','true')
 const faces=[front,back].map((canvas,index)=>{
   const face=document.createElement('div')
   face.className='face'
   canvas.removeAttribute('style');canvas.hidden=false
   face.append(canvas)
   const object=new CSS3DObject(face)
   object.position.z=index?-1.6:1.6
   object.rotation.y=index*Math.PI
   group.add(object)
   return object
 })
 pass.replaceChildren(renderer.domElement)
 let target=flipped?Math.PI:0,angle=target,px=0,py=0,x=0,y=0,raf=0,last=0
 function frame(now){
   raf=0
   const dt=Math.min(Math.max(now-last,1),45);last=now
   const k=reduce.matches?1:1-Math.exp(-dt/120)
   angle+=(target-angle)*k;x+=(px-x)*k;y+=(py-y)*k
   group.rotation.set(-.035-y*.145,angle+x*.25,.116-x*.015,'ZXY')
   const beam=72+x*58+y*13-Math.sin(angle)*64
   const light=reduce.matches?0:.055+Math.abs(x)*.14+Math.abs(Math.sin(angle))*.15
   renderer.domElement.style.setProperty('--shine',beam+'%')
   renderer.domElement.style.setProperty('--light',light.toFixed(3))
   renderer.render(scene,camera)
   if(Math.abs(target-angle)+Math.abs(x-px)+Math.abs(y-py)>.0002)request()
 }
 function request(){if(!raf)raf=requestAnimationFrame(frame)}
 function center(){px=py=0;request()}
 function pointer(e){
  if(reduce.matches)return
  const rect=pass.getBoundingClientRect()
  px=Math.max(-1,Math.min(1,(e.clientX-rect.left)/rect.width*2-1))
  py=Math.max(-1,Math.min(1,(e.clientY-rect.top)/rect.height*2-1))
  request()
 }
 pass.addEventListener('pointermove',pointer)
 pass.addEventListener('pointerleave',center)
 pass.addEventListener('pointercancel',center)
 pass.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')center()})
 reduce.addEventListener('change',center)
 function resize(){
   const w=pass.clientWidth,h=pass.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h)
   camera.aspect=w/h;camera.position.z=h/(2*Math.tan(Math.PI*14/180))
   camera.updateProjectionMatrix()
   group.scale.setScalar(w*.855/1440)
   request()
 }
 const observer=new ResizeObserver(resize);observer.observe(pass)
 return {flip(on){target=on?Math.PI:0;request()},resize}
}
