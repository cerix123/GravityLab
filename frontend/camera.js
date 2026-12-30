import {surface as getSurface} from './surfaces.js'
// Camera basis in world coordinates. The focal length controls magnification.
export class Camera {
  constructor(){this.reset()}
  reset(){
    this.yaw = -.25
    this.pitch = .48
    this.locked = false
    this.focus = 0
  }
  rotate(yaw,pitch){
    this.yaw = yaw
    this.pitch = Math.max(-Math.PI/2, Math.min(Math.PI/2,pitch))
  }
  frame(width,height,radius,normalize,target){
    const c=Math.cos(this.yaw),s=Math.sin(this.yaw)
    const p=Math.cos(this.pitch),q=Math.sin(this.pitch)
    const origin=normalize(target).map(v=>v*(this.locked?1:this.focus))
    const right=[c,s,0],up=[-s*q,c*q,p],near=[s*p,-c*p,q]
    const dot=([x,y,z],[u,v,w])=>x*u+y*v+z*w
    const basis=v=>[dot(v,right),dot(v,up),dot(v,near)]
    function project(point){
      const v=normalize(point)
      const [x,y,z]=basis([v[0]-origin[0],v[1]-origin[1],v[2]-origin[2]])
      if(z>=3.9)return [NaN,NaN,z,0]
      const scale=4/(4-z)
      return [width/2+radius*scale*x,height/2-radius*scale*y,z,scale]
    }
    return {project,basis,right,up,near}
  }
}

export function compass(ctx,view,width,height){
  const axes=['X','Y','Z']
  ctx.save()
  ctx.translate(width-88,height-62)
  ctx.font='600 10px Segoe UI'
  ctx.textAlign='center'
  for(let i=0;i<3;i++){
    const x=view.right[i],y=-view.up[i]
    ctx.fillStyle=ctx.strokeStyle=['#ff977f','#66ebcf','#8bb7ff'][i]
    ctx.lineWidth=1.5
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x*21,y*21);ctx.stroke()
    ctx.fillText(axes[i],x*30,y*30+3)
  }
  ctx.restore()
}

// Rasterize an analytic sphere. Each visible surface normal is transformed
// into world space before sampling procedural terrain and computing lighting.
let tile
let brush
const palette=new Map()
export function renderSphere(ctx,marker,view,stars,phase=0){
  if(!tile){tile=document.createElement('canvas');brush=tile.getContext('2d')}
  const {x,y,o}=marker
  const star=o.kind==='star',earth=o.name==='Ziemia'
  const map=getSurface(o)
  const r=marker.r
  if(r<3){ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();return}
  const size=Math.max(16,Math.min(256,Math.ceil(r*3)))
  if(tile.width!==size)tile.width=tile.height=size
  const img=brush.createImageData(size,size)
  const base=palette.get(o.color)||[1,3,5].map(j=>parseInt(o.color.slice(j,j+2),16))
  palette.set(o.color,base)
  const lights=stars.filter(b=>b.id!==o.id).map(b=>{
    const d=b.position.map((v,i)=>v-o.position[i])
    const norm=Math.hypot(...d)||1
    return d.map(v=>v/norm)
  })
  if(!lights.length)lights.push([-.5,.6,.62])
  const {right:a,up:b,near:c}=view
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=(2*i+1)/size-1,v=1-(2*j+1)/size,t=1-u*u-v*v
    if(t<=0)continue
    const w=Math.sqrt(t)
    const X=a[0]*u+b[0]*v+c[0]*w,Y=a[1]*u+b[1]*v+c[1]*w,Z=a[2]*u+b[2]*v+c[2]*w
    let l=0
    for(const light of lights)l+=Math.max(0,X*light[0]+Y*light[1]+Z*light[2])
    const f=Math.sin(9*X+Math.cos(14*Z))+Math.cos(8*Y-5*Z)+.5*Math.sin(27*X+21*Y+16*Z)+.26*Math.cos(54*Y-48*Z)
    const sample=map?Math.min(map.height-1,Math.floor((.5-Math.asin(Math.max(-1,Math.min(1,Z)))/Math.PI)*map.height))*map.width+
      Math.floor(((1.5+Math.atan2(X,-Y)/(2*Math.PI)+phase)%1)*map.width):0
    const color=base

    const ringed=o.name==='Saturn'||o.name==='Jowisz'
    const shade=(.24+.96*Math.min(l,1))*(1+(ringed?.17*Math.sin(38*Z+f*.7):f*.085))
    const rim=(1-w)**2.4
    const gas=ringed?Math.sin(61*Z+1.6*Math.sin(X*9)+f*.8):0
    const cloud=earth?Math.max(0,Math.sin(21*Z+5*X+f*2.7)+.4*Math.cos(49*Y+f)-.6):0
    const grain=Math.sin(49*X+19*Y+3*f)*Math.cos(45*Z-7*f)
    const daylight=Math.min(l,1)
    const offset=(i+j*size)*4
    for(let k=0;k<3;k++){
      const glow=earth?[34,144,255][k]:35+k*38
      const surface=(map?map.data[sample*4+k]:color[k]*(1+gas*.1+grain*.045))+cloud*135
      const city=earth&&map?map.lights[sample]*[1,.63,.24][k]*(1-daylight):0
      img.data[offset+k]=star?base[k]*(.83+.28*w+f*.09+grain*.09)+w*48:
        city+surface*shade+rim*glow*(.5+daylight)
    }
    img.data[offset+3]=255
  }
  brush.putImageData(img,0,0)
  ctx.save()
  ctx.shadowColor=o.color;ctx.shadowBlur=r*(star?.9:.28)
  ctx.drawImage(tile,x-r,y-r,2*r,2*r)
  ctx.restore()
}
