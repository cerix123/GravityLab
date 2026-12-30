import {templates,tangent,validateDraft,stepLimit} from './orbit.js'

const $=id=>document.getElementById(id)
const axes=['X','Y','Z']
const vectors=['position','velocity']
const modal=$('editor')
let draft=[],current=-1,removed=[],version=0
const defaultNote='Oblicz prędkość styczną względem wybranego ciała.'
function fail(error){
 $('editError').textContent=error.message
 $('editError').scrollIntoView({block:'nearest'})
}
function duration(){
 const n=+$('steps').value,dt=+$('delta').value,limit=stepLimit(draft.length,$('collision').value)
 const days=n*dt/86400
 $('duration').textContent='Czas eksperymentu: '+days.toLocaleString('pl-PL',{maximumFractionDigits:4})+' dni · limit '+limit+' kroków'
 $('steps').max=limit
}
function mode(){
 const collide=$('collision').value!=='point'
 if(collide)$('integrator').value='velocity_verlet'
 $('integrator').disabled=collide
 const limit=stepLimit(draft.length,$('collision').value)
 if(+$('steps').value>limit){
  $('steps').value=limit
  $('editError').textContent='Dostosowano liczbę kroków do limitu obliczeń. Sprawdź czas symulacji.'
 }
 duration()
}
function number(id){return $(id).valueAsNumber}
function capture(){
 const b=draft[current]
 if(!b)return
 Object.assign(b,{name:$('bodyName').value.trim(),kind:$('typeBody').value,color:$('bodyColor').value,
  mass:number('editMass'),radius:number('editRadius')*1000})
 for(const field of vectors)b[field]=axes.map(a=>number(field+a)*1000)
}
function show(i){
 current=i;version++
 const b=draft[i]
 $('total').textContent='CIAŁA · '+draft.length
 $('bodyFields').hidden=!b;$('emptyDraft').hidden=!!b
 $('undoBody').disabled=!removed.length||draft.length>=50
 $('addBody').disabled=draft.length>=50
 $('compute').disabled=!b
 $('bodyList').replaceChildren()
 $('central').replaceChildren()
 draft.forEach((item,j)=>{
  const button=document.createElement('button')
  button.type='button';button.textContent=item.name||'Bez nazwy'
  button.style.setProperty('--swatch',item.color)
  button.setAttribute('aria-pressed',j===i)
  button.onclick=()=>{capture();show(j)}
  $('bodyList').append(button)
  if(i!==j)$('central').add(new Option(item.name,j))
 })
 $('editError').textContent=''
 mode()
 if(!b)return
 $('bodyName').value=b.name
 $('typeBody').value=b.kind
 $('bodyColor').value=b.color
 $('editMass').value=b.mass
 $('editRadius').value=b.radius/1000
 for(const field of vectors)axes.forEach((a,j)=>$(field+a).value=b[field][j]/1000)
 $('calculator').hidden=draft.length<2
 $('calcNote').textContent=defaultNote
 if(draft.length>1){
  const center=draft.reduce((best,item,j)=>j!==i&&(best<0||item.mass>draft[best].mass)?j:best,-1)
  $('central').value=center
 }
}
function add(){
 capture()
 const kind=draft.length?'planet':'star'
 const [name,mass,radius,color]=templates[kind]
 let suffix=1
 while(draft.some(b=>b.name===name+' '+suffix))suffix++
 let orbit=draft.length
 while(draft.some(b=>b.position[0]===orbit*149597870700&&b.position[1]===0&&b.position[2]===0))orbit++
 const position=[orbit*149597870700,0,0]
 draft.push({id:crypto.randomUUID(),name:name+' '+suffix,mass,radius:radius*1000,color,kind,position,velocity:[0,0,0]})
 show(draft.length-1)
 $('bodyName').focus()
}
export function initEditor(api,apply){
 for(const [kind,[name]] of Object.entries(templates))$('typeBody').add(new Option(name,kind))
 vectors.forEach((field,i)=>{
  const row=document.createElement('div');row.className='triple'
  for(const a of axes){
   const label=document.createElement('label')
   label.textContent=(i?'V':'')+a+(i?' [km/s]':' [km]')
   const input=document.createElement('input')
   Object.assign(input,{id:field+a,type:'number',step:'any',required:true})
   label.append(input);row.append(label)
  }
  $('vectors').append(row)
 })
 $('bodyName').oninput=e=>{$('bodyList').children[current].textContent=e.target.value||'Bez nazwy'}
 $('bodyColor').oninput=e=>$('bodyList').children[current].style.setProperty('--swatch',e.target.value)
 $('typeBody').onchange=e=>{
  const [name,mass,radius,color]=templates[e.target.value]
  if(/^(Planeta|Gwiazda|Księżyc|Planetoida|Kometa|Własny) [0-9]+$/.test($('bodyName').value)){
   let suffix=1
   while(draft.some(b=>b.name===name+' '+suffix))suffix++
   $('bodyName').value=name+' '+suffix;$('bodyName').dispatchEvent(new Event('input'))
  }
  $('editMass').value=mass;$('editRadius').value=radius;$('bodyColor').value=color
  $('bodyColor').dispatchEvent(new Event('input'))
 }
 $('cancelEdit').onclick=()=>modal.close()
 $('addBody').onclick=add
 $('removeBody').onclick=()=>{
  capture();removed.push([current,draft.splice(current,1)[0]])
  show(Math.min(current,draft.length-1))
 }
 $('undoBody').onclick=()=>{
  if(draft.length>=50)return
  capture();const [i,b]=removed.pop();draft.splice(i,0,b);show(i)
 }
 $('half').onclick=()=>{$('editMass').value=number('editMass')/2;version++}
 $('collision').onchange=mode
 $('steps').oninput=$('delta').oninput=duration
 $('editForm').oninput=()=>{version++;$('editError').textContent='';$('calcNote').textContent=defaultNote}
 async function calculate(escape){
  capture()
  const b=draft[current],center=draft[+$('central').value],rev=version
  try{
   validateDraft([b,center])
   const {distance,direction}=tangent(b.position,center.position)
   if(distance<=b.radius+center.radius)throw Error('Zwiększ odległość. Ciała stykają się lub nachodzą na siebie.')
   const {speed_m_s:speed}=await api('/physics/'+(escape?'escape-velocity':'circular-orbit'),
    {mass:center.mass,companion:b.mass,distance})
   if(rev!==version||!modal.open)return
   axes.forEach((a,j)=>$('velocity'+a).value=(center.velocity[j]+direction[j]*speed)/1000)
   $('editError').textContent=''
   $('calcNote').textContent='Prędkość względna: '+(speed/1000).toFixed(4)+' km/s. Uwzględniono ruch ciała centralnego.'
  }catch(e){$('calcNote').textContent=e.message}
 }
 $('circular').onclick=()=>calculate(false)
 $('escape').onclick=()=>calculate(true)
 modal.oncancel=e=>{if($('editForm').inert)e.preventDefault()}
 $('editForm').onsubmit=async e=>{
  e.preventDefault();capture();version++
  const title=$('draftTitle').value.trim(),dt=number('delta'),steps=number('steps')
  try{
   validateDraft(draft)
   if(!title)throw Error('Wpisz nazwę układu.')
   if(!(dt>0))throw Error('Krok czasowy musi być dodatni.')
   const run={bodies:draft,dt,steps,sample_every:Math.ceil(steps/600),
    integrator:$('integrator').value,mode:$('collision').value}
   $('editForm').inert=true;$('compute').textContent='Obliczanie…'
   await apply(title,run,current)
   modal.close()
  }catch(err){fail(err)}
  finally{$('editForm').inert=false;$('compute').textContent='Przelicz układ'}
 }
}
export function openEditor(name,run,i,time){
 draft=structuredClone(run?.bodies||[]);removed=[]
 $('editTitle').textContent=run?'Edytuj układ':'Nowy układ'
 $('draftTitle').value=run?name:'Mój układ'
 $('source').textContent=run?'Kopia stanu po '+(time/86400).toFixed(3)+' dnia. Po przeliczeniu czas nowego eksperymentu zacznie się od zera.':'Zacznij od pustej przestrzeni. Przeliczenie nie nadpisze istniejących zapisów.'
 $('delta').value=run?.dt??10800
 $('steps').value=run?.steps??2922
 $('integrator').value=run?.integrator??'velocity_verlet'
 $('collision').value=run?.mode??'point'
 show(i);modal.showModal();modal.scrollTop=0
}
