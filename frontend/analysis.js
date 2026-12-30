import {series,csv} from './series.js'
const $=id=>document.getElementById(id)
const modal=$('analysis'),plot=$('plot'),cursor=$('cursor')
const metric=$('metric'),target=$('targetBody'),other=$('otherBody')
const format=(v,n=8)=>v===null?'—':v.toLocaleString('pl-PL',{
 maximumSignificantDigits:n,notation:Math.abs(v)>=1e10||(v!==0&&Math.abs(v)<.0001)?'scientific':'standard'
})
let refresh
new ResizeObserver(()=>{if(modal.open)refresh()}).observe(plot)

export function openAnalysis(frames,start,id,index,jump){
 const objects=new Map()
 for(const f of frames)for(const b of f.bodies)objects.set(b.id,b)
 const times=frames.map(f=>start+f.time),span=times.at(-1)-start
 const [unit,scale]=span>=86400?['dni',86400]:span>=3600?['h',3600]:['s',1]
 const x=i=>span?(times[i]-start)/span:.5
 const options=(select,list)=>select.replaceChildren(...list.map(b=>new Option(b.name,b.id)))
 options(target,[...objects.values()])
 target.value=id
 function references(){
  const previous=other.value
  const peers=[...objects.values()].filter(b=>b.id!==target.value)
  peers.sort((a,b)=>b.mass-a.mass)
  options(other,peers)
  if(peers.some(b=>b.id===previous))other.value=previous
 }
 other.replaceChildren()
 references()
 metric.options[0].disabled=objects.size<2
 metric.value=objects.size<2?'speed':'distance'
 cursor.max=frames.length-1
 cursor.value=index
 let values,min,max,precision
 function update(){
  const key=metric.value
  target.disabled=['energy','drift'].includes(key)
  other.disabled=key!=='distance'
  values=series(frames,key,target.value,other.value)
  const valid=values.filter(Number.isFinite)
  min=valid.length?Math.min(...valid):null
  max=valid.length?Math.max(...valid):null
  precision=8
  while(min!==max&&precision<16&&format(min,precision)===format(max,precision))precision++
  $('low').textContent=format(min,precision)
  $('high').textContent=format(max,precision)
  $('csv').disabled=!valid.length
  $('explain').textContent=({
   distance:'Odległość między środkami ciał w przestrzeni 3D.',
   speed:'Wartość prędkości w układzie odniesienia symulacji.',
   energy:'Suma energii kinetycznej i potencjalnej wszystkich ciał. Połączenie ciał może zmienić energię mechaniczną.',
   drift:'Zmiana względem początku przebiegu, podzielona przez moduł energii początkowej. Wpływają na nią także zderzenia.'
  })[key]+(valid.length===values.length?'':key==='drift'&&!frames[0].energy_J?' Brak niezerowej energii początkowej.':' Przerwy oznaczają brak danych, np. po połączeniu ciał.')
  refresh()
 }
 refresh=()=>{
  const i=+cursor.value,w=plot.clientWidth,h=plot.clientHeight,d=Math.min(devicePixelRatio,2)
  $('reading').textContent=format(values[i],precision)
  $('sampleTime').textContent='Czas: '+format(times[i]/scale)+' '+unit+' · próbka '+(i+1)+' z '+times.length
  if(!w)return
  plot.width=w*d;plot.height=h*d
  const c=plot.getContext('2d')
  c.scale(d,d)
  c.font='12px Segoe UI, sans-serif'
  c.fillStyle='#a1b0c7'
  if(min===null){c.fillText('Brak wspólnych danych',12,h/2);return}
  const left=10,right=w-10,top=29,bottom=h-48
  const px=j=>left+x(j)*(right-left)
  const py=v=>max===min?(top+bottom)/2:bottom-(v-min)/(max-min)*(bottom-top)
  c.strokeStyle='#253248'
  for(let k=0;k<=4;k++){
   const y=top+k*(bottom-top)/4
   c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke()
  }
  if(max!==min){
   c.fillText(format(max,precision),left,18)
   c.fillText(format(min,precision),left,bottom+16)
  }else c.fillText(format(max,precision),left,18)
  c.fillText(format(times[0]/scale,5)+' '+unit,left,h-8)
  c.textAlign='right'
  c.fillText(format(times.at(-1)/scale,5)+' '+unit,right,h-8)
  c.strokeStyle='#65ecda';c.lineWidth=2;c.beginPath()
  values.forEach((v,j)=>{
   if(v===null)return
   if(values[j-1]==null)c.moveTo(px(j),py(v))
   c.lineTo(px(j),py(v))
   if(values[j-1]==null&&values[j+1]==null)c.fillRect(px(j)-2,py(v)-2,4,4)
  })
  c.stroke()
  c.strokeStyle='#a1b0c7';c.lineWidth=1;c.setLineDash([4,4])
  c.beginPath();c.moveTo(px(i),top);c.lineTo(px(i),bottom);c.stroke()
  if(values[i]!==null){
   c.fillStyle='#65ecda';c.beginPath();c.arc(px(i),py(values[i]),5,0,Math.PI*2);c.fill()
  }
 }
 plot.onpointerdown=e=>{
  const fraction=(e.clientX-plot.getBoundingClientRect().left-10)/(plot.clientWidth-20)
  cursor.value=times.reduce((best,_,j)=>Math.abs(x(j)-fraction)<Math.abs(x(best)-fraction)?j:best,0)
  refresh()
 }
 cursor.oninput=refresh
 target.onchange=()=>{references();update()}
 metric.onchange=other.onchange=update
 $('closeAnalysis').onclick=()=>modal.close()
 $('jump').onclick=()=>{modal.close();jump(+cursor.value,target.disabled?null:target.value)}
 $('csv').onclick=()=>{
  const file=new Blob([csv(times,values,metric.value)],{type:'text/csv;charset=utf-8'})
  const link=document.createElement('a')
  link.download='gravitylab-'+metric.value+'.csv'
  link.href=URL.createObjectURL(file)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 modal.showModal()
 update()
}
