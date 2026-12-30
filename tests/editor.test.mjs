import test from 'node:test'
import assert from 'node:assert/strict'
import {tangent,validateDraft,stepLimit} from '../frontend/orbit.js'

test('Unit tangent perpendicular to relative displacement in 3D',()=>{
 for(const r of [[3,4,12],[0,0,-8]]){
  const {distance,direction}=tangent(r.map(x=>x+5),[5,5,5])
  assert.equal(distance,Math.hypot(...r))
  assert.ok(Math.abs(Math.hypot(...direction)-1)<1e-12)
  assert.ok(Math.abs(direction.reduce((sum,v,i)=>sum+v*r[i],0))<1e-12)
 }
 assert.throws(()=>tangent([1,2,3],[1,2,3]))
})

test('Validate all bodies, including inactive fields',()=>{
 const a={name:'A',position:[0,0,0],velocity:[0,0,0],mass:1,radius:1}
 const b={...a,name:'B',position:[1,0,0]}
 validateDraft([a,b])
 assert.throws(()=>validateDraft([]))
 for(const bad of [{mass:0},{radius:-1},{name:' a '},{position:a.position},{velocity:[0,0,NaN]}])
  assert.throws(()=>validateDraft([a,{...b,...bad}]))
})

test('Step cap includes pair cost and collision mode',()=>{
 assert.equal(stepLimit(2,'point'),60000)
 assert.equal(stepLimit(50,'point'),1200)
 assert.equal(stepLimit(9,'stop'),1234)
 assert.equal(stepLimit(50,'merge'),40)
})
