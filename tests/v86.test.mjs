import test from 'node:test';import assert from 'node:assert/strict';import {elapsedKey,bounds,intersection,pixelGeometry,knownPrediction} from '../scripts/v86/oracle.mjs';
test('integer elapsed hypotheses differ',()=>{assert.equal(elapsedKey(11.1,10.9,'floorDifference'),0);assert.equal(elapsedKey(11.1,10.9,'floorAbsolute'),1)});
test('frame index is not exact elapsed clock',()=>assert.equal(elapsedKey(16.7,0,'frame60'),1));
test('revenue and leads normalized exact rational overlap',()=>assert.equal(intersection([bounds(48000,4),bounds(600,0)]).feasible,true));
test('incompatible interval fails',()=>assert.equal(intersection([bounds(48000,4),bounds(601,0)]).feasible,false));
test('decimal conversion exact rational',()=>assert.equal(intersection([bounds(2,2),bounds(48000,4)]).feasible,true));
test('physical phases',()=>assert.deepEqual(pixelGeometry({x:1.125,y:2.25,width:10,height:20},2,4,5).phase,[.25,.5,.25,.5]));
test('conflicting key never guessed',()=>assert.equal(knownPrediction(new Map([['a',new Set(['[1,2,3]','[1,2,4]'])]]),'a'),null));
