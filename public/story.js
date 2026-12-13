history.scrollRestoration="manual";window.scrollTo(0,0)
gsap.registerPlugin(ScrollTrigger)
const $=s=>document.querySelector(s), stage=$('.stage'),canvas=$('canvas'),ctx=canvas.getContext('2d')
const nav=[...document.querySelectorAll('nav button:not([data-contact]):not([data-products])')],marks=[0,67,130,211,337,417,520],end=530
nav.forEach((btn,i)=>{const num=document.createElement('span');num.className='num';num.setAttribute('aria-hidden','true');num.textContent='0'+(i+1);btn.append(num)})
const cache=new Map(),pending=new Set(),state={f:5},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let goal=5,shown=-1,dir=1,raf=0
const clamp=gsap.utils.clamp(0,1),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const inset=document.createElement('canvas'),layer=inset.getContext('2d')
function paint(){
 raf=0
 let n=goal
 for(let delta=1;!cache.has(n)&&delta<510;delta++){
 n=cache.has(goal-delta)?goal-delta:goal+delta
 }
 if(!cache.has(n)||n===shown)return
 shown=n
 const w=canvas.width,h=canvas.height,img=cache.get(n),portrait=w<h
 const scale=Math.max(w/img.width,h/img.height)
 const dw=img.width*scale,dh=img.height*scale
 // The source bottle clears the lower edge at frame 179.
 // Keep the entire shot at one scale. Only fade the empty margins.
 if(n>=179&&n<263){
  const mobile=portrait&&stage.clientWidth<=640
  const mix=smooth((n-179)/16)*(1-smooth((n-229)/34))
  const safe=mobile?.68:Math.max(.44,Math.min(.84,.93-104/stage.clientHeight))
  const height=dh+(h*safe-dh)*mix
  const width=height*img.width/img.height
  const top=(h-height)*(.5-(mobile?0:.03*mix))
  const left=(w-width)/2
  const garden=smooth((n-229)/26)
  const rgb=[240,237,221].map((v,i)=>Math.round(v+([159,157,104][i]-v)*garden))
  const tint=a=>'rgba('+rgb.join(',')+','+a+')'
  ctx.fillStyle=tint(1)
  ctx.fillRect(0,0,w,h)
  ctx.drawImage(img,left,top,width,height)
  function blend(x,y,dx,dy){
   const gradient=ctx.createLinearGradient(x,y,x+dx,y+dy)
   gradient.addColorStop(0,tint(1))
   gradient.addColorStop(1,tint(0))
   ctx.fillStyle=gradient
   ctx.fillRect(Math.min(x,x+dx),Math.min(y,y+dy),Math.abs(dx)||w,Math.abs(dy)||h)
  }
  if(left>0){
   const fade=Math.min(left*2,width*.23)
   blend(left-1,0,fade+1,0)
   blend(w-left+1,0,-fade-1,0)
  }
  if(top>0){
   const fade=Math.min(top*2,height*.085)
   const base=Math.min(fade,height*Math.min(.059,(n-178)*.005))
   blend(0,top-1,0,fade+1)
   blend(0,top+height+1,0,-base-1)
  }
  return
 }
 if(portrait&&stage.clientWidth<=640&&n>=263){
  // Track the hand, sip and smile by frame so reverse scrolling retraces the crop.
  const t=n-229
  const center=.5+.065*smooth((t-48)/31)-.035*smooth((t-82)/25)
   -.04*smooth((t-107)/21)-.018*smooth((t-130)/27)
  ctx.drawImage(img,w/2-dw*center,(h-dh)/2,dw,dh)
  return
 }
 if(portrait&&n>=263&&w/h<.78){
  // Continue the moving scene into the portrait margins, feathering the join.
  const t=smooth((n-263)/42)
  const center=.50+.065*t-.09*smooth((n-360)/50)
  const fh=Math.round(h*(1-.425*t)),fw=fh*img.width/img.height
  const top=Math.round((h-fh)*.41)
  ctx.drawImage(img,w/2-dw*center,0,dw,dh)
  if(!t)return
  if(inset.width!==w||inset.height!==fh){inset.width=w;inset.height=fh}
  layer.globalCompositeOperation='source-over'
  layer.drawImage(img,w/2-fw*center,0,fw,fh)
  const fade=layer.createLinearGradient(0,0,0,fh)
  for(const [p,a] of [[0,0],[.12,1],[.86,1],[1,0]])fade.addColorStop(p,'rgba(0,0,0,'+a+')')
  layer.globalCompositeOperation='destination-in'
  layer.fillStyle=fade;layer.fillRect(0,0,w,fh)
  ctx.save()
  ctx.filter='blur('+Math.ceil(22*t)+'px)'
  ctx.drawImage(img,w/2-dw*center,-h*.1,dw,h*1.2)
  ctx.restore()
  ctx.drawImage(inset,0,top)
  return
 }
 const focus=portrait
  ?.5+.046*smooth((n-274)/42)-.057*smooth((n-361)/45)
  :.5+.08*smooth((n-275)/45)-.04*smooth((n-365)/50)
 ctx.drawImage(img,Math.min(0,Math.max(w-dw,w/2-dw*focus)),(h-dh)/2,dw,dh)

}
function redraw(){if(!raf)raf=requestAnimationFrame(paint)}
function fit(){let s=Math.min(devicePixelRatio,1.6,1920/stage.clientWidth);canvas.width=stage.clientWidth*s;canvas.height=stage.clientHeight*s;shown=-1;redraw()}
new ResizeObserver(fit).observe(stage)
const offsets=[0, 0, 0, 0, 0, 0, 14080, 29442, 45682, 63298, 82392, 102924, 124674, 147542, 171406, 196868, 222640, 249622, 277338, 305424, 333066, 360716, 386678, 411690, 437648, 467462, 499022, 533240, 567446, 602550, 637840, 675098, 711854, 748552, 784960, 823068, 858792, 894940, 930750, 968540, 1005690, 1042764, 1080110, 1117808, 1154308, 1190262, 1224316, 1257498, 1290348, 1322012, 1353080, 1383972, 1414108, 1444954, 1477084, 1512394, 1547824, 1583830, 1621848, 1661924, 1703700, 1746030, 1788340, 1831904, 1877072, 1921062, 1966086, 2010772, 2057560, 2102588, 2147956, 2196492, 2244448, 2291904, 2338660, 2386882, 2436054, 2481986, 2529284, 2575984, 2623586, 2669126, 2715678, 2761570, 2808702, 2853794, 2899416, 2944684, 2990418, 3035456, 3080354, 3125098, 3170692, 3215256, 3259226, 3303028, 3344910, 3387260, 3427592, 3467940, 3506226, 3544114, 3578794, 3612522, 3644240, 3675586, 3704930, 3734122, 3762264, 3790262, 3818652, 3847402, 3875894, 3903742, 3932030, 3960218, 3988804, 4016406, 4044530, 4072228, 4100158, 4127410, 4154812, 4182024, 4209472, 4236146, 4263036, 4289962, 4317152, 4344004, 4370852, 4397638, 4424654, 4450838, 4477116, 4503156, 4529434, 4555284, 4581304, 4607318, 4633314, 4658606, 4684044, 4709600, 4735430, 4760236, 4785204, 4810310, 4835492, 4860178, 4885152, 4910268, 4935430, 4959998, 4984890, 5009566, 5034330, 5058142, 5081156, 5103812, 5125864, 5146406, 5166722, 5186168, 5205688, 5224750, 5243654, 5262518, 5281156, 5299786, 5318856, 5336898, 5354880, 5373054, 5392400, 5412186, 5433018, 5454552, 5477326, 5499938, 5523096, 5546418, 5570486, 5593834, 5617066, 5640066, 5664050, 5687228, 5710128, 5733114, 5756788, 5779720, 5802790, 5825768, 5848994, 5871418, 5894090, 5916366, 5939314, 5961702, 5984376, 6006802, 6029848, 6052522, 6075182, 6097574, 6120854, 6143344, 6165714, 6187682, 6210932, 6233404, 6255804, 6278286, 6301258, 6323800, 6346210, 6368758, 6391868, 6414608, 6437304, 6460070, 6483292, 6506146, 6529064, 6551712, 6574834, 6597470, 6620092, 6642610, 6665466]
const sequence=fetch('sequence.bin?v=12').then(r=>{if(!r.ok)throw Error(r.status);return r.blob()})
const sipOffsets=[0, 20716, 40876, 61072, 81428, 101062, 120978, 140566, 160490, 180858, 201860, 223852, 246996, 271354, 296752, 322030, 349132, 376856, 405466, 435070, 465552, 496806, 528264, 560690, 594116, 627894, 662232, 697596, 734814, 772178, 810152, 850050, 890604, 930914, 970486, 1010160, 1050176, 1090210, 1130052, 1169804, 1210506, 1251554, 1292816, 1334118, 1375742, 1417068, 1458496, 1500304, 1542784, 1585298, 1627474, 1670078, 1712788, 1755748, 1799156, 1842468, 1885116, 1926940, 1968738, 2009738, 2049924, 2090480, 2130530, 2170504, 2210618, 2250816, 2290990, 2330978, 2371524, 2411428, 2451708, 2491466, 2531446, 2570864, 2610820, 2650710, 2690884, 2730508, 2770716, 2810718, 2851198, 2891954, 2932826, 2973672, 3015004, 3056062, 3097464, 3138090, 3179544, 3220058, 3260652, 3300866, 3341730, 3382366, 3423668, 3464718, 3505536, 3546678, 3587418, 3627846, 3668848, 3709384, 3751226, 3792368, 3834080, 3875922, 3917846, 3960590, 4002420, 4044964, 4088074, 4131362, 4175328, 4219372, 4263204, 4307570, 4352814, 4397672, 4442796, 4487922, 4532706, 4579104, 4625968, 4672646, 4719986, 4766826, 4814146, 4859798, 4905392, 4952290, 4999788, 5045822, 5092258, 5138118, 5184274, 5230354, 5277246, 5323478, 5369962, 5415488, 5463124, 5510706, 5558470, 5606076, 5654658, 5702288, 5750346, 5797760, 5846662, 5894880, 5943398, 5991338, 6040044, 6088630, 6138472, 6187352, 6236380, 6286446, 6335382, 6385072, 6434134, 6482918, 6531626, 6580184, 6627992, 6675024, 6723266, 6771618, 6821118, 6870246, 6919682, 6968416, 7017396, 7066192, 7115348, 7164484, 7213926, 7263748, 7313072, 7362626, 7412734, 7462592, 7512454, 7561186, 7611932, 7662214, 7712188, 7762284, 7812830, 7863650, 7914596, 7965188, 8015526, 8066606, 8117858, 8168544, 8219758, 8270758, 8321562, 8373024]
const sipPack=sequence.then(()=>fetch('garden.bin?v=15')).then(r=>r.blob())
const failed=new Set()
function pump(){
 for(let j=0;j<=20&&pending.size<6;j++){
 for(const n of [goal+dir*j,goal-dir*j]){
 if(n<5||n>428||pending.has(n)||cache.has(n)||failed.has(n)||pending.size>=6)continue
 pending.add(n)
 const pos=n<230?n:n-230,table=n<230?offsets:sipOffsets
 const batch=n<230?sequence:sipPack
 batch.then(pack=>pack.slice(table[pos],table[pos+1],'image/webp')).then(b=>createImageBitmap(b)).then(im=>{
 cache.set(n,im)
 if(cache.size>44){let far=[...cache.keys()].sort((a,b)=>Math.abs(b-goal)-Math.abs(a-goal))[0];cache.get(far).close();cache.delete(far)}
 redraw()
 }).catch(()=>failed.add(n)).finally(()=>{pending.delete(n);pump()})
 }
 }
}
function update(){
 const f=state.f,n=f<=229?Math.round(f):229+Math.round((f-229)*199/301)
 if(goal!==n){dir=Math.sign(n-goal);goal=n;pump();redraw()}
 const active=(f>51&&f<171)||f>=268;stage.classList.toggle('light',f>=171&&f<268);stage.classList.toggle('outdoor',f>=268);stage.classList.toggle('past-step1',f>51)
 stage.style.setProperty('--dark',active?1:0)
 $('nav').style.color=active?'#FFFEF5':'#194E16'
 $('.logo').style.color=f>51?'#FFFEF5':'#194E16'
 $('.logo').style.setProperty('--leaf',f>51?'#FFFEF5':'#468808')
 nav.forEach((btn,i)=>btn.style.setProperty('--p',clamp((f-[5,52,102,171,268,374,459][i])/[47,50,69,97,106,85,71][i])))
 if(typeof updateActiveNav==='function')updateActiveNav()
}
const contact=$('#contact'),products=$('#products'),menu=$('.links'),toggle=$('.toggle'),menuItems=[...menu.querySelectorAll('button')]
function updateActiveNav(){
 const inContact=contact.getBoundingClientRect().top<=innerHeight*0.5
 const activeIdx=inContact?3:state.f<52?0:state.f<171?1:2
 menuItems.forEach((btn,i)=>{
  const isActive=i===activeIdx
  btn.classList.toggle('active',isActive)
  if(isActive)btn.setAttribute('aria-current','location')
  else btn.removeAttribute('aria-current')
 })
}
fit();pump();update()
window.addEventListener('scroll',updateActiveNav,{passive:true})
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'main',start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true},onUpdate:update})
tl.to(state,{f:end,duration:end-5},0)
.to('.hint',{autoAlpha:0,y:32,duration:17},1)
.to('.intro',{autoAlpha:0,yPercent:-85,scale:.94,duration:23},8)
.to('.shade',{opacity:1,duration:15},42)
.fromTo('.press',{autoAlpha:0,yPercent:-50,y:52},{autoAlpha:1,y:0,duration:13},48)
.to('.press',{autoAlpha:0,y:-70,duration:14},82)
.fromTo('.pour',{autoAlpha:0,yPercent:-50,y:60},{autoAlpha:1,y:0,duration:16},98)
.to('.pour',{autoAlpha:0,y:-60,duration:17},145)
.to('.shade',{opacity:0,duration:14},150)
.fromTo('.final',{autoAlpha:0},{autoAlpha:1,duration:12},186)
.from('.finish',{xPercent:-18,duration:23,ease:'power2.out'},185)
.from('.action',{y:18,opacity:0,duration:16},187)
 .from('.action strong',{scale:.55,ease:'back.out(1.6)',duration:15},190)
 .from('.tagline',{y:12,opacity:0,duration:12,ease:'power2.out'},195)
 .to('.final',{autoAlpha:0,duration:9},215)
 .to('.shade',{opacity:1,duration:22},269)
for(const [selector,start,stop] of [['.twist',286,353],['.taste',371,440],['.closeup',459,0]]){
 tl.fromTo(selector,{autoAlpha:0,yPercent:-50,y:45},{autoAlpha:1,y:0,duration:18,ease:'power2.out'},start)
 if(stop)tl.to(selector,{autoAlpha:0,y:-42,duration:15},stop)
}
function storyHeight(){return Math.max(1,stage.parentElement.offsetHeight-innerHeight)}
function seek(i){halt();closeMenu();scrollTo({top:storyHeight()*(i===0?0:(marks[i]-5)/(end-5)),behavior:reduce?'instant':'smooth'})}
nav.forEach((b,i)=>b.onclick=()=>seek(i))
$('.logo').onclick=$('.replay').onclick=()=>seek(0)
$('.explore').onclick=()=>seek(1)
// Velocity is expressed in timeline frames/second, independent of viewport height.
let rafMotion=0,lastTick=0,velocity=0,position=0,lastWheel=-Infinity,finger=null
const physics=v=>v>0?{cap:34,gravity:20,gain:.30}:{cap:45,gravity:20,gain:.41}
const limitFrames=end-5
function frameScale(){return storyHeight()/limitFrames}
function halt(){
 cancelAnimationFrame(rafMotion)
 rafMotion=0;velocity=0;lastWheel=-Infinity;finger=null
}
function move(frames){
 const max=(document.documentElement.scrollHeight-innerHeight)/frameScale()
 position=Math.max(0,Math.min(max,position+frames))
 window.scrollTo(0,position*frameScale())
 return position>0&&position<max
}
function tick(now){
 const dt=Math.min(.05,Math.max(0,(now-lastTick)/1000))
 if(dt===0){rafMotion=requestAnimationFrame(tick);return}
 lastTick=now
 const speed=Math.abs(velocity),sign=Math.sign(velocity)
 const next=Math.max(0,speed-physics(sign).gravity*dt)
 const inside=move(sign*(speed+next)*.5*dt)
 velocity=sign*next
 if(inside&&next>0)rafMotion=requestAnimationFrame(tick)
 else halt()
}
function launch(speed,now){
 const cap=physics(speed).cap
 velocity=Math.sign(speed)*Math.min(cap,Math.abs(speed))
 if(!rafMotion&&velocity){lastTick=now;rafMotion=requestAnimationFrame(tick)}
}
function wheel(e){
 if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.cancelable||!e.deltaY)return
 if(scrollY>=storyHeight()-1 && e.deltaY>0){halt();return}
 if(scrollY>storyHeight()+1){halt();return}
 e.preventDefault()
 const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1
 const delta=e.deltaY*unit,now=performance.now()
 const dt=now-lastWheel
 lastWheel=now
 if(!rafMotion||velocity*delta<0){halt();position=Math.max(0,scrollY)/frameScale();lastWheel=now}
 const same=velocity*delta>0
 // Rapid pulses carry the previous velocity. Opposite input brakes immediately.
 const carry=same?velocity*Math.exp(-Math.max(0,dt-100)/300):0
 const impulse=delta*physics(delta).gain
 launch(carry+impulse,now)
}
function touchStart(e){
 halt()
 if(e.touches.length!==1)return
 position=scrollY/frameScale()
 finger={y:e.touches[0].clientY,time:performance.now(),speed:0}
}
function touchMove(e){
 if(!finger||e.touches.length!==1)return
 const y=e.touches[0].clientY,dy=finger.y-y
 if(Math.abs(dy)<2)return
 const now=performance.now(),dt=Math.max(4,now-finger.time)
 const frames=dy*(dy>0?.072:.09)
 const speed=frames*1000/dt
 const previous=finger.speed*speed>0?finger.speed:0
 finger={y,time:now,speed:previous+(speed-previous)*(1-Math.exp(-dt/45))}
 move(frames)
}
function release(){
 if(!finger)return
 const now=performance.now()
 const speed=finger.speed*Math.exp(-Math.max(0,now-finger.time-32)/55)
 finger=null
 if(Math.abs(speed)>2)launch(speed,now)
}
if(!reduce){
 stage.classList.add('glide')
 stage.addEventListener('wheel',wheel,{passive:false})
 for(const [event,handler] of Object.entries({touchstart:touchStart,touchmove:touchMove,touchend:release,touchcancel:halt}))
  stage.addEventListener(event,handler,{passive:true})
 document.addEventListener('visibilitychange',halt)
}
function closeMenu(){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';toggle.setAttribute('aria-label','Open menu')}
if(products&&!reduce){
 products.classList.add('motion-ready')
 for(const element of [products.querySelector('.products-heading'),...products.querySelectorAll('.product-card')]){
  gsap.to(element,{opacity:1,y:0,ease:'none',scrollTrigger:{trigger:element,start:'top 90%',end:'top 58%',scrub:.6}})
 }
}
document.querySelectorAll('[data-products]').forEach(b=>b.onclick=()=>{
 halt();closeMenu();products.scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'})
})
toggle.onclick=()=>{
 if(menu.classList.contains('open'))return closeMenu()
 halt();menu.classList.add('open');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Close menu');toggle.textContent='×'
}
document.addEventListener('pointerdown',e=>{halt();if(!e.target.closest('header'))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();if(['Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' '].includes(e.key))halt()})
window.addEventListener('resize',halt)
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.go)))
const form=contact.querySelector('form'),statusLine=contact.querySelector('[role=status]')
document.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>{
 halt();closeMenu();contact.scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'})
})
form.onsubmit=async e=>{
 e.preventDefault()
 const button=form.querySelector('button'),data=Object.fromEntries(new FormData(form))
 if(data.message.trim().length<5){statusLine.textContent='Please add a little more detail.';return}
 button.disabled=true;statusLine.textContent='Sending…'
 try{
  const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(r.status===429){
   const seconds=Math.max(1,Number(r.headers.get('Retry-After'))||60)
   const minutes=Math.ceil(seconds/60)
   statusLine.textContent=`Too many enquiries. Please try again in about ${minutes} ${minutes===1?'minute':'minutes'}.`
   return
  }
  if(!r.ok||!(await r.json()).saved)throw Error()
  form.reset();statusLine.textContent='Thanks! Your enquiry has been received.'
 }catch{statusLine.textContent='Could not save your enquiry. Please check your details and try again.'}
 finally{button.disabled=false}
}
