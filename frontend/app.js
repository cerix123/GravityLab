import {initEditor,openEditor} from './editor.js'
import {symbolRadius,tween,halo,rings,trails,altitude} from './depth.js'
let tour=false,detail=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
import {Camera, compass, renderSphere} from './camera.js'
const camera=new Camera()
let spatial=true
import {surface} from './surfaces.js'
let paintGL=null
import('./generated/webgl.js').then(({createRenderer})=>{
 paintGL=createRenderer(surface)
 draw()
}).catch(err=>console.warn('Tryb Canvas:',err))
import {background,planet,thumb} from './art.js'
const $=id=>document.getElementById(id)
const icons={orbit:'M22 12a10 10 0 1 1-10-10 M18 4a2 2 0 1 0 .1 0 M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',folder:'M2 5h8l2 3h10v12H2z',book:'M12 6Q7 3 2 5v14q5-2 10 1q5-3 10-1V5q-5-2-10 1v14',sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',tag:'M3 3h10l9 9-10 10-9-9zM8 8h1',plus:'M4 12h16M12 4v16',minus:'M4 12h16',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7',step:'M5 5l11 7-11 7zM19 5v14',play:'M6 4l13 8-13 8z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'}
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const AU=149597870700,canvas=$('space'),ctx=canvas.getContext('2d')
let frames=[],config,initial,title,desc,start=0,selected,index=0,playing=false,zoom=1,pan=[0,0],extent=1,hits=[],names=true,busy=false,reference,loaded=false
let timer
function notice(text){$('toast').hidden=false;$('toast').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4000)}
async function api(url,data,method=data?'POST':'GET'){
 const r=await fetch('/api/v1'+url,{method,headers:{'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined})
 if(!r.ok)throw Error(r.status===422?'Sprawdź parametry i zmniejsz krok lub liczbę kroków.':'Błąd serwera HTTP '+r.status)
 return r.status===204?null:r.json()
}
function run(on){
 playing=on
 $('play').innerHTML=icon(on?'pause':'play')
 $('play').setAttribute('aria-label',on?'Pauza':'Odtwórz')
 $('status').textContent=busy?'Obliczanie…':on?'W ruchu':'Wstrzymano'
}
async function load(key,save,params,edit=null){
 if(busy)return
 busy=true;run(false)
 const controls=document.querySelectorAll('#sim button,#sim select,#sim input')
 controls.forEach(b=>b.disabled=true)
 try{
  let preset=save||params?null:await api('/scenarios/'+key)
  const cfg=params||save?.current||preset.request
  const result=preset?await api('/scenarios/'+key+'/run',{}):await api('/physics/simulate',cfg)
  reference=result.perturbed?result.frames:null
  frames=result.perturbed||result.frames
  if(reference)cfg.bodies=frames[0].bodies
  const sourceIds=frames[0].bodies
  cfg.bodies.forEach((b,i)=>{if(!b.id)b.id=sourceIds[i]?.id||crypto.randomUUID()})
  config=cfg;initial=params?params:save?.initial||cfg
  start=save?.time_s||0

  title=preset?.title??save?.name??title;desc=preset?.description??save?.description??desc
  if(edit){
   title=edit.title
   desc='Własny układ · '+({merge:'Łączenie ciał',point:'Masy punktowe',stop:'Stop przy kontakcie'})[cfg.mode]
  }
  $('title').textContent=title
  solar=cfg.bodies.length===9&&cfg.bodies[0].name==='Słońce'&&cfg.mode==='point'
  schematic=solar
  $('projection').hidden=!solar
  $('info').textContent=desc.startsWith('Własny układ')?desc:solar?'Osiem planet wokół Słońca. Skala schematyczna rozsuwa planety wewnętrzne. Przełącz na skalę liniową, aby porównać odległości. Rozmiary ciał są umowne.':desc
  $('method').textContent=cfg.integrator==='euler'?'Euler':'Velocity Verlet'
  index=0;selected=cfg.bodies.find(b=>b.name==='Ziemia')?.id||cfg.bodies[0].id
  extent=1
  for(const f of [...frames,...(reference||[])])for(const b of f.bodies)extent=Math.max(extent,Math.hypot(...b.position))
  tour=detail=false;camera.reset();zoom=1;pan=[0,0];loaded=true
  if(edit)selected=cfg.bodies[edit.i]?.id||selected
  if(result.events.length){
   const event=result.events[0]
   $('info').textContent+=' · Kontakt po '+fmt(event.time)+' s. '+(cfg.mode==='stop'?'Symulacja zatrzymana.':'Połączono ciała.')
  }
  $('slider').max=frames.length-1
  if(location.hash!=='#sim')location.hash='sim'
  draw()
 }catch(e){if(edit)throw e;notice(e.message);if(!loaded)$('info').textContent='Nie udało się pobrać danych. Odśwież stronę.'}
 finally{busy=false;controls.forEach(b=>b.disabled=!loaded);run(false)}
}
const fmt=(n,d=2)=>n.toLocaleString('pl-PL',{maximumFractionDigits:d})
const unit=n=>n>1e10?fmt(n/AU,3)+' AU':fmt(n/1000,0)+' km'
let solar=false,schematic=false,w,h,back=document.createElement('canvas')
new ResizeObserver(()=>{
 w=canvas.clientWidth;h=canvas.clientHeight
 if(!w)return
 const d=Math.min(2,devicePixelRatio)
 canvas.width=back.width=w*d;canvas.height=back.height=h*d
 ctx.scale(d,d);let c=back.getContext('2d');c.scale(d,d);background(c,w,h);draw()
}).observe(canvas)
const count=n=>n+(n===1?' ciało':n<5?' ciała':' ciał')
function draw(){
 if(!frames.length||!w)return
 const k=Math.floor(index),frame=frames[k]
 const bs=tween(frame.bodies,frames[k+1]?.bodies,index-k)
 const b=bs.find(o=>o.id===selected)||bs[0];selected=b.id
 const solarMap=solar&&schematic
 const focus=spatial?camera.focus:0
 const radius=Math.min(w*.405,(h-118)/(spatial?Math.max(1.14,2.08*Math.abs(Math.sin(camera.pitch))):1.44))*zoom*(1+focus*3)
 const stars=bs.filter(t=>t.kind==='star')
 const follow=bs.length===2&&bs.some(o=>o.name==='Sonda')
 const range=follow?Math.min(extent,Math.max(3e7,...bs.map(o=>Math.hypot(...o.position)*1.25))):extent
 const sx=radius/range
 const compress=r=>solarMap?Math.log1p(30*r/AU)/Math.log1p(30*extent/AU)*radius:r*sx
 const view=camera.frame(w,h,radius,([x,y,z])=>{
  const r=Math.hypot(x,y,z),scale=r?compress(r)/(radius*r):0
  return [x*scale,y*scale,z*scale]
 },b.position)
 function xy([x,y,z=0]){
  if(spatial)return view.project([x,y,z])
  const r=Math.hypot(x,y), factor=r?compress(r)/r:0
  return [w/2+pan[0]+x*factor,h/2+pan[1]-y*factor*.72]
 }
 const offset=spatial?32:0
 ctx.drawImage(back,-offset+offset*Math.sin(camera.yaw),-offset+offset*Math.sin(camera.pitch),w+offset*2,h+offset*2)
 if(spatial){
  halo(ctx,w*.16,h*.3,w*.55,'#1c3366')
  halo(ctx,w*.86,h*.76,w*.48,'#302659')
  for(let i=0;i<110;i++){
   const x=(i*163.3+w*2+Math.sin(camera.yaw)*84)%w
   const y=(i*i*38.9+h*2+Math.sin(camera.pitch)*68)%h
   ctx.fillStyle=i%4?'#a4d5ff80':'#fff4d8aa';ctx.fillRect(x,y,1.35,1.35)
  }
 }
 hits=[]
 bs.forEach((o,j)=>{
  if(spatial&&o.kind==='comet'){
   // Show the ground track, not a second physical orbit.
   ctx.save();ctx.setLineDash([4,6]);ctx.strokeStyle='#78bdcc88'
   ctx.beginPath()
   for(const f of frames){
    const p=f.bodies.find(t=>t.id===o.id)
    if(p){const [x,y]=xy([p.position[0],p.position[1],0]);ctx.lineTo(x,y)}
   }
   ctx.stroke();ctx.restore()
  }
  ctx.beginPath()
  if(solarMap&&j>0&&!desc.startsWith('Własny układ')&&config.integrator==='velocity_verlet'){
   const r=compress(Math.hypot(...o.position))
   if(spatial){
    const distance=Math.hypot(...o.position)
    for(let i=0;i<=128;i++){
     const a=i*Math.PI/64
     const [x,y]=xy([distance*Math.cos(a),distance*Math.sin(a),0])
     ctx.lineTo(x,y)
    }
   }else ctx.ellipse(...xy([0,0]),r,r*.72,0,0,Math.PI*2)
  }else{
   for(const f of frames){
    if(spatial&&follow&&f.time>frame.time+config.dt*config.sample_every*4)break
    const p=f.bodies.find(t=>t.id===o.id)
    if(p){const [x,y]=xy(p.position);if(Number.isFinite(x))ctx.lineTo(x,y)}
   }
  }
  ctx.strokeStyle=o.id===selected?'#57e0d6aa':o.color+'88';ctx.lineWidth=1;ctx.stroke()
 })
 if(spatial){
  trails(ctx,frames,k,bs,xy,selected)
  altitude(ctx,bs,xy)
 }
 if(reference)for(const p of reference[k].bodies){
  ctx.strokeStyle=p.color;ctx.beginPath();ctx.arc(...xy(p.position).slice(0,2),19,0,7);ctx.stroke()
 }
 const compact=w<550
 const markers=bs.map(o=>{
  const [x,y,depth=0]=xy(o.position)
  const base=symbolRadius(o,w,zoom,spatial)
  const large=Math.min(w*.2,h*.205)*(o.name==='Saturn'?.83:1)
  const r=o.id===selected?base+(large-base)*focus:base
  return {x,y,depth,o,id:o.id,r}
 })
 markers.sort((a,b)=>a.depth-b.depth)
 for(const a of markers){
  const {x,y,r,o}=a
  if(!Number.isFinite(x)||x < -r||x>w+r||y< -r||y>h+r)continue
  if(focus>.8&&o.id!==selected&&Math.hypot(x-w/2,y-h/2)<Math.min(w*.2,h*.205)+r)continue
  if(spatial&&o.kind==='star')halo(ctx,x,y,r*4.5,'#ff912a')
  hits.push(a)
 }
 let engine='Canvas 2D'
 if(spatial&&paintGL){
  try{engine=paintGL(ctx,hits,view,stars,w,h,index/300)}
  catch(err){paintGL=null;console.warn('Tryb Canvas:',err)}
 }
 if(!spatial||!paintGL)for(const a of hits){
  if(!spatial)planet(ctx,a.o,a.x,a.y,a.r)
  else{
   if(a.o.name==='Saturn')rings(ctx,a,view,false)
   renderSphere(ctx,a,view,stars,index/300)
   if(a.o.name==='Saturn')rings(ctx,a,view,true)
  }
 }
 $('renderer').textContent=engine
 hits.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected))
 const boxes=[[65,35,62],[w-36,35,26],[w-34,h-36,28],[w-34,h-80,28],[w-34,h-123,28],[87,h-28,86]]
 boxes.push([w/2,36,64])
 if(spatial&&w>=550){compass(ctx,view,w,h);boxes.push([w-88,h-62,40],[w-88,h-85,40],[w-88,h-39,40])}
 if(w<550)boxes.push([w-74,h-27,76])
 for(const {o,x,y,r} of hits){
  const sel=o.id===selected
  if(sel&&focus<.3){ctx.strokeStyle='#65ecda';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.stroke()}
  if(!names||(focus>.8&&sel))continue
  ctx.font='600 '+(compact?11:13)+'px Segoe UI, sans-serif';ctx.textAlign='center'
  const label=o.name.slice(0,20),pad=ctx.measureText(label).width/2+3
  const offsets=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]]
  let placed=false
  for(let gap=0;gap<=120&&!placed;gap+=16)for(const [dx,dy] of offsets){
   const tx=Math.max(pad,Math.min(w-pad,x+dx*(r+pad+6+gap))),ty=y+dy*(r+15+gap)
   if(ty<12||ty>h-12||boxes.some(([cx,cy,p])=>Math.abs(cx-tx)<p+pad&&Math.abs(cy-ty)<18))continue
   if(hits.some(m=>Math.abs(m.x-tx)<pad+m.r+2&&Math.abs(m.y-ty)<m.r+9))continue
   if(gap||dx){
    ctx.beginPath();const length=Math.hypot(tx-x,ty-y)||1;ctx.moveTo(x+(tx-x)*r/length,y+(ty-y)*r/length);ctx.lineTo(tx,ty);ctx.strokeStyle='#849ab599';ctx.lineWidth=1;ctx.stroke()
   }
   boxes.push([tx,ty,pad])
   ctx.fillStyle=sel?'#65ecda':'#e4edff';ctx.strokeStyle='#060b1e';ctx.lineWidth=3
   ctx.strokeText(label,tx,ty+4);ctx.fillText(label,tx,ty+4)
   placed=true;break
  }
 }
 $('projection').textContent=schematic?'Skala schematyczna':'Skala liniowa'
 $('projection').title=schematic?'Włącz skalę liniową':'Włącz skalę schematyczną'
 $('scale').textContent=solar?'':spatial?'Perspektywa · '+fmt(zoom)+'×':unit(w/sx)+(follow?' · auto':' · widok skośny')
 $('scale').hidden=solar
 $('cinema').hidden=!spatial
 $('closeup').setAttribute('aria-pressed',detail)
 $('closeup').textContent=detail?'Oddal':'Zbliżenie'
 $('tour').setAttribute('aria-pressed',tour)
 $('tour').textContent=tour?'Zatrzymaj obrót':'Autoobrót'
 $('heightZ').textContent=(b.position[2]<0?'−':'')+unit(Math.abs(b.position[2]))
 $('track').hidden=!spatial
 $('track').setAttribute('aria-pressed',camera.locked)
 $('track').textContent=camera.locked?'Zakończ śledzenie':'Śledź obiekt'
 $('slider').value=k
 const seconds=frame.time+start
 $('time').textContent=seconds>=86400?'Dzień '+fmt(seconds/86400,1):fmt(seconds/3600,2)+' h'
 $('count').textContent=solar?'8 planet + Słońce':count(bs.length)
 if($('objects').dataset.ids!==JSON.stringify(bs.map(t=>[t.id,t.name]))){
  $('objects').replaceChildren(...bs.map(t=>new Option(t.name,t.id)))
  $('objects').dataset.ids=JSON.stringify(bs.map(t=>[t.id,t.name]))
 }
 $('objects').value=b.id
 $('name').textContent=b.name
 $('kind').textContent=({planet:'Planeta',star:'Gwiazda',moon:'Księżyc',comet:'Kometa',custom:'Obiekt',asteroid:'Planetoida'})[b.kind]
 const c=$('portrait').getContext('2d');c.clearRect(0,0,200,200);planet(c,b,100,100,77)
 $('mass').textContent=b.mass.toExponential(3).replace('.',',')+' kg'
 $('radius').textContent=fmt(b.radius/1000,3)+' km'
 $('velocity').textContent=fmt(Math.hypot(...b.velocity)/1000,3)+' km/s'
 $('distance').textContent=unit(Math.hypot(...b.position))
}
$('play').onclick=()=>{if(index>=frames.length-1)index=0;run(!playing)}
$('reset').onclick=()=>{run(false);index=0;draw()}
$('step').onclick=()=>{run(false);index=Math.min(frames.length-1,Math.floor(index)+1);draw()}
$('slider').oninput=e=>{run(false);index=+e.target.value;draw()}
$('objects').onchange=e=>{selected=e.target.value;pan=[0,0];zoom=1;if(solar)schematic=true;draw()}
$('projection').onclick=()=>{schematic=!schematic;zoom=1;pan=[0,0];draw()}
$('labels').onclick=()=>{$('labels').setAttribute('aria-pressed',names=!names);draw()}
function fit(){
 tour=detail=false;camera.reset();schematic=solar;zoom=1;pan=[0,0];draw()
}
$('fit').onclick=fit
function setMode(mode){
 spatial=mode
 $('flat').setAttribute('aria-pressed',!mode)
 $('depth').setAttribute('aria-pressed',mode)
 $('guide').textContent=mode?'Przeciągnij lub użyj strzałek, aby obracać kamerę. Kółko myszy i przyciski + / − zmieniają powiększenie.':'Rzut XY. Przeciągnij mapę, aby przesunąć widok. Wysokość Z nie jest pokazana.'
 fit()
}
$('flat').onclick=()=>setMode(false)
$('depth').onclick=()=>setMode(true)
$('closeup').onclick=()=>{
 detail=!detail
 if(detail&&camera.locked)camera.focus=1
 camera.locked=false
 zoom=1
 if(reduced.matches)camera.focus=Number(detail)
 draw()
}
$('tour').onclick=()=>{tour=!tour;draw()}
$('track').onclick=()=>{detail=false;camera.focus=0;camera.locked=!camera.locked;zoom=camera.locked?1.3:1;draw()}
function magnify(f){zoom=Math.min(200,Math.max(.5,zoom*f));draw()}
$('plus').onclick=()=>magnify(1.5);$('minus').onclick=()=>magnify(1/1.5)
let drag
canvas.addEventListener('wheel',e=>{
 if(!loaded||e.ctrlKey)return
 e.preventDefault();magnify(Math.exp(-Math.sign(e.deltaY)*.14))
},{passive:false})
canvas.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
 if(!delta)return
 e.preventDefault()
 if(spatial)camera.rotate(camera.yaw+delta[0]*.1,camera.pitch+delta[1]*.1)
 else pan=[pan[0]+delta[0]*16,pan[1]-delta[1]*16]
 draw()
}
canvas.onpointerdown=e=>{tour=false;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...pan,camera.yaw,camera.pitch]}
canvas.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(spatial)camera.rotate(drag[4]+dx*.008,drag[5]-dy*.008)
 else pan=[drag[2]+dx,drag[3]+dy]
 draw()
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
  const dist=p=>Math.hypot(e.offsetX-p.x,e.offsetY-p.y)
  const hit=hits.filter(p=>dist(p)<=p.r).sort((a,b)=>b.depth-a.depth)[0]||
    hits.filter(p=>dist(p)<p.r+9).sort((a,b)=>dist(a)-dist(b))[0]
  if(hit)selected=hit.id
 }
 drag=null;draw()
}
let last=0
function tick(t){
 const elapsed=Math.min(t-last,100)
 const visible=!$('sim').hidden&&loaded&&!busy
 const moving=visible&&spatial&&tour
 const changing=visible&&spatial&&camera.focus!==Number(detail)
 if(moving)camera.rotate(camera.yaw+elapsed*.00024,camera.pitch)
 if(changing){
  const delta=Number(detail)-camera.focus
  camera.focus+=Math.sign(delta)*Math.min(Math.abs(delta),elapsed/620)
 }
 if(playing&&visible)index=Math.min(frames.length-1,index+elapsed*.022*parseFloat($('speed').value))
 if(visible&&(playing||moving||changing))draw()
 if(playing&&index>=frames.length-1)run(false)
 last=t;requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
initEditor(api,(name,params,i)=>load('',null,params,{title:name,i}))
$('fresh').onclick=()=>{
 tour=false;run(false);openEditor('',null,-1,0)
}
$('edit').onclick=()=>{
 tour=false;run(false)
 const f=frames[Math.floor(index)]
 openEditor(title,{...config,bodies:f.bodies},Math.max(0,f.bodies.findIndex(b=>b.id===selected)),start+f.time)
}
import {openAnalysis} from './analysis.js'
$('analyze').onclick=()=>{
 if(!frames.length)return
 run(false)
 openAnalysis(frames,start,selected,Math.floor(index),(i,id)=>{
  index=i
  if(id)selected=id
  draw()
 })
}

const dialog=document.querySelector('dialog'),form=dialog.querySelector('form')
$('cancel').onclick=()=>dialog.close()
function modal(heading,fields,action,submit){
 tour=false;run(false);$('fields').replaceChildren()
 dialog.querySelector('h2').textContent=heading
 dialog.querySelector('p').textContent=''
 for(let [name,label,val] of fields){
  let l=document.createElement('label'),input=document.createElement(Array.isArray(val)?'select':'input')
  l.textContent=label;input.name=name
  if(Array.isArray(val))val.forEach(v=>input.add(new Option(v,v)))
  else {input.value=val;input.required=true;input.maxLength=120
   if(typeof val==='number'){input.type='number';input.min='0.000001';input.step='any'}}
  l.append(input);$('fields').append(l)
 }
 $('confirm').textContent=action
 form.onsubmit=async e=>{
  e.preventDefault();$('confirm').disabled=true
  try{await submit(Object.fromEntries(new FormData(form)));dialog.close()}
  catch(err){dialog.querySelector('p').textContent=err.message}
  finally{$('confirm').disabled=false}
 }
 dialog.showModal()
}
$('save').onclick=()=>modal('Zapisz symulację',[['name','Nazwa zapisu',title]],'Zapisz',async d=>{
 const f=frames[Math.floor(index)]
 await api('/simulations',{name:d.name.trim(),description:desc,initial,current:{...config,bodies:f.bodies},time_s:start+f.time})
 notice('Dodano do Moich zapisów')
})
$('settings').onclick=()=>modal('Ustawienia fizyki',[
 ['dt','Krok czasowy [s]',config.dt],
 ['method','Metoda całkowania',config.mode==='point'?[config.integrator,config.integrator==='euler'?'velocity_verlet':'euler']:['velocity_verlet']]
],'Przelicz od początku',d=>load('',null,{...initial,dt:+d.dt,integrator:d.method}))
function el(tag,text){let node=document.createElement(tag);node.textContent=text;return node}
function button(label,fn){
 let node=el('button',label)
 node.onclick=async()=>{node.disabled=true;try{await fn()}catch(e){notice(e.message)}finally{node.disabled=false}}
 return node
}
async function route(){
 const page=location.hash.slice(1)||'sim',saved=page==='saved',sim=!saved&&page!=='library'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page))
 $('sim').hidden=!sim;$('list').hidden=sim
 if(sim){if(loaded)requestAnimationFrame(draw);if(!loaded&&!busy)await load('solar');return}
 run(false)
 $('listTitle').textContent=saved?'Moje zapisy':'Scenariusze'
 $('query').value=''
 const box=$('cards');box.textContent='Wczytywanie…'
 try{
 const url=saved?'/simulations':'/scenarios',items=await api(url)
 const render=()=>{
  box.replaceChildren()
  for(let item of items){
   const text=item.title||item.name
   if(!text.toLowerCase().includes($('query').value.toLowerCase().trim()))continue
   const card=el('article',''),row=el('div',''),path=url+'/'+item.id
   row.className='actions'
   if(!saved){
    const c=el('canvas','');card.append(c)
    api(path).then(s=>thumb(c,s.request.bodies,item.id)).catch(()=>c.remove())
   }
   card.append(el('h2',text),el('p',item.description||new Date(item.updated_at).toLocaleString('pl-PL')),row)
   row.append(button(saved?'Wznów':'Otwórz',async()=>load(saved?'':item.id,saved?await api(path):null)))
   if(saved){
    row.append(button('Kopiuj',async()=>{await api(path+'/duplicate',{});route()}),
     button('Usuń',()=>modal('Usunąć zapis „'+text+'”?',[],'Usuń',async()=>{await api(path,null,'DELETE');route()})))
   }else row.append(el('span',count(item.count)))
   box.append(card)
  }
  if(!box.children.length)box.append(el('p',items.length?'Brak wyników. Spróbuj innej nazwy.':'Nie masz jeszcze zapisów. W symulatorze wybierz „Zapisz”.'),button('Do symulatora',()=>location.hash='sim'))
 }
 $('query').oninput=render;render()
 }catch(e){box.replaceChildren(el('p',e.message),button('Spróbuj ponownie',route))}
}
window.onhashchange=route;route()
