export function series(frames,metric,id,other){
 const initial=frames[0].energy_J
 return frames.map(({bodies,energy_J:e})=>{
  if(metric==='energy')return e
  if(metric==='drift')return initial&&Number.isFinite(e)?100*((e-initial)/Math.abs(initial)):null
  const body=bodies.find(b=>b.id===id)
  if(!body)return null
  if(metric==='speed')return Math.hypot(...body.velocity)/1000
  const ref=bodies.find(b=>b.id===other)
  return ref?Math.hypot(...body.position.map((x,j)=>x-ref.position[j]))/1000:null
 }).map(v=>Number.isFinite(v)?v:null)
}

export function csv(times,values,metric){
 const column={energy:'energy_J',drift:'energy_change_pct',distance:'distance_km',speed:'speed_km_s'}[metric]
 return ['time_s,'+column,...times.map((t,i)=>t+','+(values[i]??''))].join('\r\n')
}
