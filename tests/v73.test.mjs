import test from 'node:test';import assert from 'node:assert/strict';import {phaseMatch,stableSize} from '../scripts/v73/oracle.mjs';
test('phase gate rejects positional drift',()=>assert.equal(phaseMatch([{relativeTop:0,elapsed:500},{relativeTop:2,elapsed:500},{relativeTop:0,elapsed:500}]).status,'PHASE_OR_POSITION_HOLD'));
test('phase gate rejects timing drift',()=>assert.equal(phaseMatch([{relativeTop:0,elapsed:0},{relativeTop:0,elapsed:200},{relativeTop:0,elapsed:0}]).status,'PHASE_OR_POSITION_HOLD'));
test('phase gate accepts matched finite samples',()=>assert.equal(phaseMatch([{relativeTop:0,elapsed:500},{relativeTop:.5,elapsed:540},{relativeTop:0,elapsed:520}]).status,'MATCHED'));
test('missing data is hold and size comparison is bounded',()=>{assert.equal(phaseMatch([]).status,'MISSING_HOLD');assert.equal(stableSize({w:10,h:20},{w:10,h:21}),false)});
