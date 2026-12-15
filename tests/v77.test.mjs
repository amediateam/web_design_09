import test from 'node:test';import assert from 'node:assert/strict';import {phaseGate,clockPairs} from '../scripts/v77/motion-oracle.mjs';
test('phase gate rejects mismatched scroll and time',()=>{assert.equal(phaseGate({top:0,elapsed:100},{top:2,elapsed:100}),'POSITION_OR_CLOCK_HOLD');assert.equal(phaseGate({top:0,elapsed:100},{top:0,elapsed:201}),'POSITION_OR_CLOCK_HOLD')});
test('missing evidence never matches',()=>assert.equal(phaseGate(null,{}),'MISSING_HOLD'));
test('ambiguous tracks not paired',()=>{const t={property:'opacity',duration:800,delay:0,currentTime:30};assert.equal(clockPairs([t],[t,t]).length,0)});
test('clock pairing retains measured difference',()=>{const t={property:'opacity',duration:800,delay:0,currentTime:30,progress:.2};assert.equal(clockPairs([t],[{...t,currentTime:40}])[0].clockDelta,10)});
