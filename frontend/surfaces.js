// Original, illustrative equirectangular maps. Lights are stored separately.
const W=512,H=256, maps=new Map()
function randomStream(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const rng=randomStream(91)
const field=Float32Array.from({length:256*256},()=>rng()-.5)
function noise(x,y,period){
  const i=Math.floor(x),j=Math.floor(y)
  const p=(j&255)*256,q=((j+1)&255)*256,a=i&(period-1),b=(i+1)&(period-1)
  let u=x-i,v=y-j
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  return (field[p+a]*(1-u)+field[p+b]*u)*(1-v)+(field[q+a]*(1-u)+field[q+b]*u)*v
}
function terrain(x,y){
  let sum=0
  for(let f=8;f<=256;f*=2)sum+=noise(x*f,y*f,f)*Math.pow(8/f,.65)
  return sum
}
function landMask(){
  const c=document.createElement('canvas');c.width=W;c.height=H
  const g=c.getContext('2d')
  g.translate(W/2,H/2);g.scale(W/360,-H/180)
  // Simplified coastline sketches in longitude and latitude.
  for(const path of [
   'M-17 15L-7 32 10 37 33 31 44 12 51 11 41 -3 39 -17 29 -34 17 -35 10 -16 8 3 -9 5Z',
   'M-10 36L-10 44 2 44 -5 49 9 54 20 57 7 59 20 71 42 67 66 73 99 77 179 67 160 56 142 58 135 43 122 39 120 22 107 17 102 2 96 16 88 23 78 7 67 24 55 27 50 16 43 13 34 31 39 43 27 41 22 37 12 45 15 38 3 42Z',
   'M-169 65L-151 71 -126 69 -94 74 -81 63 -79 53 -62 60 -54 48 -68 45 -80 27 -89 30 -96 19 -82 9 -78 8 -91 13 -106 21 -123 38 -127 52 -146 60 -164 55Z',
   'M-80 8L-71 12 -52 5 -34 -6 -44 -23 -57 -36 -67 -55 -75 -45 -71 -20 -81 -5Z',
   'M-72 80L-23 84 -18 69 -44 59 -54 69Z','M113 -22L130 -12 140 -17 145 -11 154 -27 146 -39 131 -32 115 -35Z',
   'M-8 50L-4 59 2 51Z','M130 32L145 44 141 35Z','M49 -12L50 -21 44 -26Z',
   'M95 4L110 -7 104 -6Z','M109 5L119 7 116 -5 109 -2Z','M131 -2L151 -7 143 -10Z'
  ])g.fill(new Path2D(path))
  return g.getImageData(0,0,W,H).data
}
function craters(g,random){
  for(let i=0;i<530;i++){
    const x=random()*W,y=random()*H,r=1+random()**6*10
    const grad=g.createRadialGradient(x+r*.18,y+r*.25,0,x,y,r)
    grad.addColorStop(0,'#1c202037');grad.addColorStop(.64,'#11192b68')
    grad.addColorStop(.81,'#ffffee75');grad.addColorStop(1,'#ffffff00')
    g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
  }
}
export function surface(body){
  const name=body.name
  const style=body.kind==='star'?'star':body.kind==='moon'?'moon':name
  if(!['star','moon','Ziemia','Merkury','Wenus','Mars','Jowisz','Saturn','Uran','Neptun'].includes(style))return null
  const key=style+body.color
  if(maps.has(key))return maps.get(key)
  const random=randomStream(524),canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const g=canvas.getContext('2d'),image=g.createImageData(W,H),pixels=image.data
  const mask=style==='Ziemia'?landMask():null
  const tint=[1,3,5].map(k=>parseInt(body.color.slice(k,k+2),16))
  const lights=new Uint8Array(W*H)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x/W,v=y/H,i=y*W+x
    const f=terrain(u,v*.5+2),fine=random()-.5
    let rgb=tint,l=1+.38*f+.06*fine
    if(mask){
      const lat=Math.abs(v-.5)*2
      const a=(x+Math.round(7*f)+W)%W,b=Math.min(H-1,Math.max(0,y+Math.round(4*f)))
      const land=mask[(b*W+a)*4+3]>100
      rgb=land?(Math.abs(v-.5)>.08&&Math.abs(v-.5)<.2&&f>-.1?[190,156,98]:[65,133,91]):[14,85,172]
      if(lat>.81+.09*f)rgb=[214,235,247]
      const desert=u>.45&&u<.59&&v>.32&&v<.43
      if(land&&!desert&&lat<.65&&random()<.055&&noise(u*32,v*20,32)>.04)lights[i]=180
    }else if(style==='Jowisz'||style==='Saturn'||style==='Wenus'){
      const j=style==='Jowisz'
      const d=Math.hypot((u-.505)*19,(v-.62)*21)
      const band=v+.015*f+.004*Math.sin(60*u+f)+(j?.014*Math.exp(-d*d):0)
      const wave=Math.sin(band*81)+.6*Math.sin(band*166)+.36*Math.sin(band*440+f)
      rgb=j?[222,176+wave*21,139+wave*26]:style==='Saturn'?[231,201,149]:[238,178,100]
      l=.94+wave*(j?.078:.05)+f*.085+fine*.03
      if(j&&d<1.17){rgb=d>1?[248,219,176]:[189,73,43];l=1+.14*Math.cos(d*21+f*3)}
    }else if(style==='Mars'){
      rgb=f<-.18?[159,70,42]:[225,114,64]
      if(Math.abs(v-.5)>.445+f*.03)rgb=[235,216,198]
    }else if(style==='Uran'||style==='Neptun'){
      rgb=style==='Uran'?[113,209,221]:[58,108,224]
      l=.94+.09*f+.035*Math.sin(92*v+f)
    }else if(style==='star'){rgb=[255,163,58];l=1+.22*f+.24*fine}
    for(let k=0;k<3;k++)pixels[4*i+k]=rgb[k]*l
    pixels[4*i+3]=255
  }
  g.putImageData(image,0,0)
  if(style==='moon'||style==='Merkury')craters(g,random)
  const map={canvas,data:g.getImageData(0,0,W,H).data,lights,width:W,height:H}
  maps.set(key,map)
  return map
}
