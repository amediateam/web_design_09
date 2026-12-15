import test from 'node:test';import assert from 'node:assert/strict';import {collapseBatch,jointMask,intersectMasks,predictLatent} from '../scripts/v83/oracle.mjs';
test('callback collapse avoids inventing intermediate writes',()=>{const a=collapseBatch([{i:0,old:'0'},{i:0,old:'1'}],['2']);assert.equal(a.length,1);assert.equal(a[0].writes,2);assert.equal(a[0].final,'2');assert.equal(a[0].ambiguous,true)});
test('single shared mask interval supports all three channels',()=>{const fg=[227,230,235],m=71.9,obs=predictLatent(m,fg);const r=jointMask(72,fg,obs);assert.equal(r.feasible,true);assert.ok(r.lo<=m&&r.hi>=m)});
test('impossible channel rejects',()=>assert.equal(jointMask(72,[255,0,0],[254,72,72]).feasible,false));
test('intersection does not treat incompatible intervals as pass',()=>assert.equal(intersectMasks([{lo:1,hi:2,feasible:true,upperOpen:true},{lo:2,hi:3,feasible:true}]).feasible,false));
test('empty calibration cannot predict',()=>assert.equal(intersectMasks([]).feasible,false));
