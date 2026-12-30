import test from 'node:test'
import assert from 'node:assert/strict'
import {series,csv} from '../frontend/series.js'

const a={id:'a',position:[1000,0,0],velocity:[0,3000,4000]}
const b={id:'b',position:[1000,3000,4000]}
const frames=[{bodies:[a,b],energy_J:-20},{bodies:[a],energy_J:-19}]

test('Measure 3D separations in km only during common lifetime',()=>{
 assert.deepEqual(series(frames,'distance','a','b'),[5,null])
})
test('Speed uses all axes and km/s',()=>{
 assert.deepEqual(series(frames,'speed','a'),[5,5])
})
test('Normalize signed energy changes by absolute initial energy',()=>{
 assert.deepEqual(series(frames,'energy'),[-20,-19])
 assert.deepEqual(series(frames,'drift'),[0,5])
 assert.deepEqual(series([{energy_J:0},...frames],'drift'),[null,null,null])
})
test('CSV preserves zero, missing samples and nonuniform times',()=>{
 assert.equal(csv([15,20,20.5],[0,null,5],'speed'),'time_s,speed_km_s\r\n15,0\r\n20,\r\n20.5,5')
})
