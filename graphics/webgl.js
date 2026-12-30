import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'

// Lighting is computed from simulation coordinates, independent of map scale.
const vertexShader = `
varying vec3 n;
void main(){
  n=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
varying vec3 n;
uniform vec3 tint, lightA, lightB, eye;
uniform float style, phase, mapped;
uniform sampler2D atlas;
void main(){
  vec3 p=normalize(n);
  float daylight=min(1.,max(0.,dot(p,lightA))+max(0.,dot(p,lightB)));
  float edge=pow(1.-clamp(dot(p,eye),0.,1.),2.5);
  float f=sin(9.*p.x+cos(14.*p.z))+cos(8.*p.y-5.*p.z)+.5*sin(dot(p,vec3(27.,21.,16.)))+.26*cos(54.*p.y-48.*p.z);
  float grain=sin(49.*p.x+19.*p.y+3.*f)*cos(45.*p.z-7.*f);
  vec2 coord=vec2(fract(.5+atan(p.x,-p.y)/6.2831853+phase),.5-asin(clamp(p.z,-1.,1.))/3.14159265);
  vec4 tex=texture2D(atlas,coord);
  vec3 base=mapped>.5?tex.rgb:tint*(1.+f*.16+grain*.07);
  vec3 lit=base*(.17+.98*daylight)+edge*vec3(.04,.12,.19)*(.35+daylight);
  if(style==2.){
    float cloud=smoothstep(.72,1.42,sin(24.*p.z+6.*p.x+f*2.7)+.42*cos(48.*p.y+f));
    lit=mix(lit,vec3(.08+.85*daylight),cloud*.62);
    lit+=tex.a*vec3(1.,.51,.13)*(1.-smoothstep(.0,.24,daylight));
    lit+=edge*vec3(.06,.42,.9);
  }
  if(style==1.)lit=vec3(2.4,.95,.18)*(.84+f*.14+grain*.18)+base*.32;
  gl_FragColor=vec4(lit,1.);
  #include <colorspace_fragment>
}`

export function createRenderer(surface){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return null
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setClearColor(0,0)
  const scene=new T.Scene()
  // The simulator already computes perspective centres. Use pixel-space
  // meshes to keep radii stable for conjunctions, zoom and tracking.
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,20000)
  camera.position.z=10000
  const geometry=new T.SphereGeometry(1,64,40)
  const slots=[]
  const textures=new Map()
  function getTexture(map){
    if(!map)return null
    if(!textures.has(map)){
      const data=new Uint8Array(map.data)
      for(let i=0;i<map.lights.length;i++)data[4*i+3]=map.lights[i]
      const tex=new T.DataTexture(data,map.width,map.height)
      tex.colorSpace=T.SRGBColorSpace
      tex.wrapS=T.RepeatWrapping
      tex.generateMipmaps=true
      tex.magFilter=T.LinearFilter
      tex.minFilter=T.LinearMipmapLinearFilter
      tex.needsUpdate=true
      textures.set(map,tex)
    }
    return textures.get(map)
  }
  const composer=gl.getExtension('EXT_color_buffer_float')?new EffectComposer(renderer):null
  if(composer){
    const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
    const samples=supported.find(n=>n<=4)??0
    composer.renderTarget1.samples=composer.renderTarget2.samples=samples
    composer.addPass(new RenderPass(scene,camera))
    composer.addPass(new UnrealBloomPass(new T.Vector2(1,1),.25,.18,.96))
    composer.addPass(new OutputPass())
  }
  function allocate(){
    const uniforms={}
    for(const key of ['tint','lightA','lightB','eye','style','atlas','phase','mapped'])uniforms[key]={value:null}
    const mesh=new T.Mesh(geometry,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms}))
    scene.add(mesh)
    return mesh
  }
  const rings=new T.Group()
  for(const [a,b,opacity] of [[1.24,1.49,.32],[1.5,1.89,.8],[1.92,1.99,.43],[2.02,2.24,.65],[2.27,2.31,.45]]){
    rings.add(new T.Mesh(new T.RingGeometry(a,b,144),new T.MeshBasicMaterial({
      color:0xdbc7ab,side:T.DoubleSide,transparent:true,opacity,depthWrite:false
    })))
  }
  rings.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.22,-.39,.894).normalize())
  let width=0,height=0
  return function paint(ctx,objects,view,stars,w,h,phase){
    if(gl.isContextLost())throw Error('WebGL context lost')
    if(width!==w||height!==h){
      width=w;height=h
      const d=Math.min(devicePixelRatio,1.5)
      renderer.setSize(Math.round(w*d),Math.round(h*d),false)
      composer?.setSize(canvas.width,canvas.height)
      Object.assign(camera,{left:0,right:w,top:h,bottom:0})
      camera.updateProjectionMatrix()
    }
    const rotation=new T.Matrix4().set(...view.right,0,...view.up,0,...view.near,0,0,0,0,1)
    rings.removeFromParent()
    slots.forEach(mesh=>mesh.visible=false)
    objects.forEach(({x,y,r,o,depth},i)=>{
      const mesh=slots[i]??(slots[i]=allocate())
      mesh.visible=true
      mesh.position.set(x,h-y,depth*1600)
      mesh.scale.setScalar(r)
      mesh.setRotationFromMatrix(rotation)
      if(o.name==='Saturn')mesh.add(rings)
      const u=mesh.material.uniforms
      u.atlas.value=getTexture(surface(o))
      u.mapped.value=u.atlas.value?1:0
      u.phase.value=phase
      u.tint.value=new T.Color(o.color)
      u.eye.value=new T.Vector3(...view.near)
      const lights=stars.filter(s=>s.id!==o.id).map(s=>new T.Vector3(...s.position).sub(new T.Vector3(...o.position)).normalize())
      u.lightA.value=lights[0]??new T.Vector3(-.5,.6,.62)
      u.lightB.value=lights[1]??new T.Vector3()
      u.style.value=o.kind==='star'?1:o.name==='Ziemia'?2:['Saturn','Jowisz'].includes(o.name)?3:0
    })
    if(composer)composer.render()
    else renderer.render(scene,camera)
    ctx.drawImage(canvas,0,0,w,h)
    return composer?'Three.js · WebGL 2 + Bloom':'Three.js · WebGL 2'
  }
}
