import test from 'node:test';import assert from 'node:assert/strict';import {PNG} from 'pngjs';import {regionalDiff} from '../scripts/v5/regions.mjs';
test('regional crop reports identical pixels and coverage',()=>{const a=new PNG({width:10,height:10});a.data.fill(255);const r=regionalDiff(a,a,{x:2,y:2,w:8,h:8},{x:0,y:0,w:5,h:5});assert.equal(r.pixels,0);assert.equal(r.total,25);assert.equal(r.coverageOriginal,25/64)});
test('missing region is HOLD',()=>assert.equal(regionalDiff({}, {}, null,null).status,'UNMAPPED_HOLD'));
