import test from 'node:test';import assert from 'node:assert/strict';import {captureGate,normalizedPath,uniqueClockPairs} from '../scripts/v78/capture-oracle.mjs';
const state=(a,b,top=0)=>({before:{elapsed:a,top,rect:{w:320,h:880}},after:{elapsed:b,top,rect:{w:320,h:880}}});
test('path is immutable across multiple properties',()=>{const p=['SPAN:1','DIV:2'];assert.equal(normalizedPath(p),'DIV:2/SPAN:1');assert.equal(normalizedPath(p),'DIV:2/SPAN:1');assert.deepEqual(p,['SPAN:1','DIV:2'])});
test('capture bracket bounded',()=>assert.equal(captureGate([state(490,550),state(498,553),state(502,559)],500).status,'BOUNDED_PHASE'));
test('late exposure is hold',()=>assert.equal(captureGate([state(490,700),state(498,553),state(502,559)],500).status,'EXPOSURE_HOLD'));
test('scroll mismatch is hold',()=>assert.equal(captureGate([state(490,550),state(498,553,2),state(502,559)],500).status,'EXPOSURE_HOLD'));
test('ambiguous track clocks not mapped',()=>{const t={property:'opacity',duration:200,delay:300};assert.equal(uniqueClockPairs([t],[t,t]).length,0)});
