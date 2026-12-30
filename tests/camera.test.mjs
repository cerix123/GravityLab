import {test} from "node:test"
import assert from "node:assert/strict"
import {Camera} from "../frontend/camera.js"

const camera = new Camera()
const frame = () => camera.frame(800,600,200,x=>x,[.5,.4,.3])

test("Z affects the projected orbit",()=>{
  camera.reset()
  assert.notDeepEqual(frame().project([0,0,1]).slice(0,2),[400,300])
})
test("tracking keeps the target centered after rotation",()=>{
  camera.locked=true
  camera.rotate(1.7,-.45)
  assert.deepEqual(frame().project([.5,.4,.3]).slice(0,2),[400,300])
})
test("reset releases target and perspective magnifies near points",()=>{
  camera.reset()
  assert.equal(camera.locked,false)
  camera.rotate(0,0)
  const {project}=frame()
  assert.ok(project([.5,-1,0])[0]>project([.5,1,0])[0])
})

import {symbolRadius, tween} from '../frontend/depth.js'

test('fixed size across conjunction and changing depth',()=>{
  const earth={id:1,name:'Ziemia',kind:'planet'}
  for(const spatial of [true,false]){
    const radius=symbolRadius(earth,1280,1,spatial)
    for(const z of [-2,0,1,2]){
      assert.equal(symbolRadius({...earth,position:[0,0,z]},1280,1,spatial),radius)
    }
  }
})

test('interpolation leaves physical samples unchanged and respects mergers',()=>{
  const a=[{id:1,position:[0,0,1]}], b=[{id:1,position:[4,8,5]}]
  assert.deepEqual(tween(a,b,.25)[0].position,[1,2,2])
  assert.deepEqual(a[0].position,[0,0,1])
  assert.equal(tween(a,[],.25),a)
})
