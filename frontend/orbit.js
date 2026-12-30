export const templates={
 star:['Gwiazda',1.98847e30,696340,'#FFBF53'],
 planet:['Planeta',5.9722e24,6371,'#38BDF8'],
 moon:['Księżyc',7.342e22,1737.4,'#CBD5E1'],
 asteroid:['Planetoida',1e16,12,'#AB9B86'],
 comet:['Kometa',1e14,3,'#66DDEE'],
 custom:['Własny',1000,.002,'#AC91FF']
}

export function tangent(position,center){
 const [x,y,z]=position.map((n,i)=>n-center[i])
 const distance=Math.hypot(x,y,z)
 if(!distance)throw Error('Środki obu ciał muszą mieć różne położenia.')
 const length=Math.hypot(x,y)
 return {distance,direction:length?[-y/length,x/length,0]:[1,0,0]}
}

export function validateDraft(bodies){
 if(!bodies.length)throw Error('Dodaj przynajmniej jedno ciało.')
 if(bodies.length>50)throw Error('Możesz dodać maksymalnie 50 ciał.')
 const names=new Set()
 bodies.forEach((b,i)=>{
  const name=b.name.trim().toLowerCase()
  if(!name||names.has(name))throw Error('Każde ciało musi mieć inną, niepustą nazwę.')
  names.add(name)
  if(![b.mass,b.radius,...b.position,...b.velocity].every(Number.isFinite)||b.mass<=0||b.radius<=0)
   throw Error('Sprawdź liczby. Masa i promień muszą być dodatnie.')
  for(const a of bodies.slice(0,i)){
   if(b.position.every((x,j)=>x===a.position[j]))throw Error('Ciała „'+a.name+'” i „'+b.name+'” mają ten sam środek.')
  }
 })
}
export function stepLimit(count,mode){
 return Math.min(60000,Math.floor((mode==='point'?3000000:100000)/Math.max(count,1)**2))
}
