// Screen-space symbols are independent of separation, time and camera depth.
export function symbolRadius(o,width,zoom,spatial){
  const size=o.kind==='star'?24:o.kind==='moon'?6:
    ({Merkury:6,Wenus:9,Ziemia:10,Mars:8,Jowisz:16,Saturn:12,Uran:10,Neptun:10})[o.name]||10
  return size*(width<550?.64:1)*(spatial?Math.min(3,Math.max(1,Math.sqrt(zoom))):1)
}

// Interpolate only the displayed position. Save and inspect original samples.
export function tween(bodies,next,fraction){
  if(!next||!fraction||next.length!==bodies.length)return bodies
  return bodies.map((b,i)=>b.id!==next[i].id?b:{
    ...b, position:b.position.map((v,j)=>v+(next[i].position[j]-v)*fraction)
  })
}

export function halo(ctx,x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'aa');g.addColorStop(.24,color+'48')
  g.addColorStop(.55,color+'14');g.addColorStop(1,color+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}

// Two halves of an inclined ring, drawn on either side of the sphere.
export function rings(ctx,m,view,front){
  const {x,y,r}=m
  const n=view.basis([.22,-.39,.894])
  const tilt=Math.atan2(-n[1],n[0])+Math.PI/2
  const begin=front===(n[2]>=0)?0:Math.PI
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt)
  ctx.scale(1,Math.max(.035,Math.abs(n[2])))
  for(const [inner,outer,color] of [[1.24,1.49,'#e1c9a858'],[1.5,1.89,'#f1dab49c'],[1.92,1.99,'#99836b99'],[2.02,2.24,'#dbc7ab91'],[2.27,2.31,'#fff3d57a']]){
    ctx.beginPath();ctx.arc(0,0,r*(inner+outer)/2,begin,begin+Math.PI)
    ctx.lineWidth=r*(outer-inner);ctx.strokeStyle=color;ctx.stroke()
  }
  ctx.restore()
}

export function trails(ctx,frames,index,bodies,project,selected){
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(const body of bodies){
    const focus=body.id===selected
    let prev=project(body.position)
    ctx.strokeStyle=body.color
    ctx.lineWidth=focus?2.6:1.55
    for(let i=1;i<=38 && index>=i;i++){
      const earlier=frames[index-i].bodies.find(t=>t.id===body.id)
      if(!earlier)break
      const next=project(earlier.position)
      if(!Number.isFinite(next[0]))break
      ctx.globalAlpha=(1-i/39)**1.5*(focus?.94:.64)
      ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(next[0],next[1]);ctx.stroke()
      prev=next
    }
  }
  ctx.restore()
}

export function altitude(ctx,bodies,project){
  ctx.save()
  ctx.lineWidth=1;ctx.setLineDash([4,4])
  for(const o of bodies){
    const [x,y,z]=o.position
    if(!z)continue
    const a=project([x,y,z]),b=project([x,y,0])
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<10)continue
    ctx.strokeStyle=o.color+'bb'
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()
    ctx.beginPath();ctx.ellipse(b[0],b[1],7,3,0,0,Math.PI*2);ctx.stroke()
  }
  ctx.restore()
}
