import test from 'node:test';import assert from 'node:assert/strict';import {PNG} from 'pngjs';import {equalCrop} from '../scripts/v7/equal-crop.mjs';
test('three-way crop uses smallest common area and checks RGB',()=>{const a=new PNG({width:10,height:10});a.data.fill(255);const r=equalCrop([a,a,a],[{x:0,y:0,w:10,h:10},{x:0,y:0,w:8,h:7},{x:0,y:0,w:5,h:6}]);assert.equal(r.total,30);assert.equal(r.coverage,.3);assert.equal(r.localExactRGB,0)});
test('missing box stays HOLD',()=>assert.equal(equalCrop([{}, {}, {}],[null,null,null]).status,'UNMAPPED_HOLD'));
test('negative crop clips all at same offsets',()=>{const a=new PNG({width:10,height:10});const r=equalCrop([a,a,a],[{x:-2,y:0,w:6,h:5},{x:0,y:0,w:6,h:5},{x:1,y:0,w:6,h:5}]);assert.equal(r.total,20)});
