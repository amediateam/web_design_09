import test from 'node:test';import assert from 'node:assert/strict';import {predict,predictInterval,visibleBox} from '../scripts/v80/reference-model.mjs';
test('white and black mask endpoints',()=>{assert.deepEqual(predict(255,[227,230,235]),[255,255,255]);assert.deepEqual(predict(0,[227,230,235]),[227,230,235])});
test('predicted interval contains point prediction',()=>{const p=predict(72,[227,230,235]),q=predictInterval(72,[227,230,235]);assert.ok(p.every((x,i)=>x>=q[i][0]&&x<=q[i][1]))});
test('offscreen target has no viewport intersection',()=>assert.equal(visibleBox({x:555,y:612,w:161,h:2},320,720),0));
test('partial viewport intersection',()=>assert.equal(visibleBox({x:247,y:631,w:281,h:97},320,720),73*89));
