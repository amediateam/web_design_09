import test from 'node:test';import assert from 'node:assert/strict';import {clockOffset,roundingInterval,deliveryParts,anchor,lockedCoverage} from '../scripts/v84/oracle.mjs';
test('offset is interval not point assumption',()=>assert.deepEqual(clockOffset([{before:10,after:14,remote:3},{before:12,after:15,remote:5}]),{lo:7,hi:10,feasible:true,mid:8.5,width:3}));
test('inconsistent intervals fail',()=>assert.equal(clockOffset([{before:10,after:11,remote:0},{before:20,after:21,remote:0}]).feasible,false));
test('decimal quantization',()=>{const [a,b]=roundingInterval(4,1,'nearest');assert.equal(a,3.95);assert.equal(b,4.05)});
test('delivery separates frame delay',()=>assert.deepEqual(deliveryParts({t:578,raf:134.5,rafDelivery:577.2}),{frameDelivery:577.2-134.5,callbackAfterFrame:578-577.2,total:443.5}));
test('no anchor without observed tracks',()=>assert.equal(anchor([]),null));
test('unknown coverage fails closed',()=>assert.equal(lockedCoverage('candidate',999),null));
