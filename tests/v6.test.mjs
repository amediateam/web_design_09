import test from 'node:test';import assert from 'node:assert/strict';import {PNG} from 'pngjs';import {fullPageDiff,sameBox,combineBoxes} from '../scripts/v6/metrics.mjs';
test('full-page metric penalizes unmatched rows',()=>{const a=new PNG({width:2,height:4}),b=new PNG({width:2,height:2});assert.equal(fullPageDiff(a,b).ratio,.5);assert.equal(fullPageDiff(a,b).coverageOriginal,.5)});
test('geometry is checked per region and missing is not stable',()=>{assert.equal(sameBox({x:0,y:0,w:2,h:3},{x:0,y:.25,w:2,h:3}),true);assert.equal(sameBox(null,null),false)});
test('union of adjacent or overlapping region boxes',()=>assert.deepEqual(combineBoxes({x:0,y:0,w:10,h:10},{x:0,y:5,w:10,h:10}),{x:0,y:0,w:10,h:15}));
