import test from 'node:test';import assert from 'node:assert/strict';import {freezeGate,coverageInterval} from '../scripts/v79/frame-oracle.mjs';
test('no empty frozen completion',()=>assert.equal(freezeGate({tracks:[]},{tracks:[]},0),false));
test('coverage white is zero compatible',()=>assert.equal(coverageInterval([255,255,255]).lo,0));
test('coverage border is one compatible',()=>assert.equal(coverageInterval([227,230,235]).hi,1));
test('non-single-alpha quantization not assumed',()=>assert.equal(coverageInterval([0,255,255]).feasible,false));
