import {surface} from './surfaces.js'
const cache=new Map()
const random=n=>{let v=Math.sin(n*127.1)*43758.545;return v-Math.floor(v)}
function noise(x,y){
 let a=Math.floor(x),b=Math.floor(y)*371,u=x-a,v=y-Math.floor(y)
 return (random(a+b)*(1-u)+random(a+b+1)*u)*(1-v)+(random(a+b+371)*(1-u)+random(a+b+372)*u)*v
}
export function sphere(b){
 const key=b.name+b.color+b.kind
 if(cache.has(key))return cache.get(key)
 const map=surface(b)
 let c=document.createElement('canvas');c.width=c.height=160
 let ctx=c.getContext('2d'),im=ctx.createImageData(160,160),sun=b.kind==='star'
 for(let i=0;i<25600;i++){
  let x=(i%160-79.5)/80,y=(Math.floor(i/160)-79.5)/80,z=Math.sqrt(1-x*x-y*y)
  if(!z)continue
  let f=0
  for(let k=1;k<=32;k*=2)f+=noise((x+3)*k*4,(y+4)*k*4)/k**.64
  let light=sun?1:Math.max(.09,.65*z-.52*x-.57*y)+.07
  let rgb=[1,3,5].map(j=>parseInt(b.color.slice(j,j+2),16)*(.59+.34*f))
  if(map){
   const u=Math.floor((.5+Math.atan2(x,z)/(2*Math.PI))*map.width)
   const v=Math.floor((.5+Math.asin(y)/Math.PI)*map.height)
   rgb=map.data.subarray(4*(u+v*map.width),4*(u+v*map.width)+3)
  }
  if(b.name==='Ziemia' && noise(10*x,33*y+f*3)>.73)rgb=[188,225,249]
  if(sun)rgb=[255,85+f*75,12+f**3*16]
  rgb.forEach((v,j)=>im.data[i*4+j]=v*light+Math.pow(1-z,3)*[40,94,154][j])
  im.data[i*4+3]=255
 }
 ctx.putImageData(im,0,0);cache.set(key,c);return c
}
export function background(c,w,h){
 let g=c.createRadialGradient(w*.45,h*.45,0,w*.45,h*.45,w*.72)
 g.addColorStop(0,'#111f3d');g.addColorStop(1,'#030612');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=1;i<w*h/385;i++){
  c.fillStyle='rgba(190,216,255,'+(.15+random(i)*.67)+')'
  let r=.45+random(52*i)**6*1.35;c.fillRect(w*random(i*37),h*random(i*11),r,r)
 }
}
export function planet(c,b,x,y,r){
 c.save();c.shadowColor=b.color;c.shadowBlur=b.kind==='star'?r*.88:r*.32
 c.drawImage(sphere(b),x-r,y-r,2*r,2*r);c.restore()
}

export function thumb(canvas,bodies,key){
 const c=canvas.getContext('2d');canvas.width=700;canvas.height=296;background(c,700,296)
 c.translate(350,148);c.rotate(-.23);c.strokeStyle='#51698e';c.lineWidth=1.6
 const ball=(i,x,y,r)=>planet(c,bodies[i],x,y,r)
 function ring(x,rx,ry){c.beginPath();c.ellipse(x,0,rx,ry,0,0,7);c.stroke()}
 switch(key){
  case 'binary':case 'circumbinary':
   ring(0,105,66);ball(0,-105,0,43);ball(1,105,0,43)
   if(bodies[2]){ring(0,260,111);ball(2,260,0,20)}break
  case 'collision':
   ball(0,-72,0,70);ball(1,65,0,54);break
  case 'butterfly':
   ring(0,125,108)
   for(let i=0;i<3;i++){let a=2.094*i;ball(i,125*Math.cos(a),108*Math.sin(a),29)}
   break
  case 'figure-eight':
   c.beginPath()
   for(let t=0;t<6.3;t+=.01)c.lineTo(211*Math.sin(t),68*Math.sin(2*t))
   c.stroke();ball(0,-211,0,26);ball(1,0,0,26);ball(2,211,0,26);break
  case 'comet':case 'escape':
   ring(64,230,78);ball(0,-130,0,51);ball(1,206,61,11);break
  case 'earth-moon':
   ring(0,208,87);ball(0,0,0,83);ball(1,208,0,21);break
  default:
   bodies.forEach((b,i)=>{
    const a=i*2.35+1.6,d=i?70+i*30:0
    if(d)ring(0,d,d*.44)
    ball(i,d*Math.cos(a),d*.44*Math.sin(a),i?12:44)
   })
 }
}
