import test from 'node:test';import assert from 'node:assert/strict';import {frameBracket,compatibleProgress,intersectProgress,quantize,geometryPrediction} from '../scripts/v85/oracle.mjs';
test('unobserved frame not assigned invented timestamp',()=>assert.equal(frameBracket({timeline:20,t:21},[],0),null));
test('observer can follow mutation callback',()=>assert.equal(frameBracket({timeline:20,t:21},[{stamp:20,t:22}],0).beforeObserver,true));
test('shared normalized interval rejects incompatible values',()=>assert.equal(intersectProgress([[0,.1],[.2,.3]]).feasible,false));
test('decimal counter nearest',()=>assert.equal(quantize(.501,2,'nearest'),2));
test('unknown mask remains HOLD',()=>assert.equal(geometryPrediction('reference',99,[19,87,207]).status,'UNKNOWN_MASK_HOLD'));
test('locked known palette prediction',()=>assert.deepEqual(geometryPrediction('reference',72,[227,230,235]).rgb,[234,237,240]));
