import test from 'node:test';
import assert from 'node:assert/strict';
import {scanModules} from '../scripts/module-graph.mjs';
test('extracts grouped registration and lexical edges',()=>{const r=scanModules('(globalThis.TURBOPACK ||= []).push([document.currentScript,12,13,(e)=>{e.i(42);e.s([])},42,(x)=>{x.r(12)}])','fixture.js');assert.deepEqual(r.registrations.map(x=>x.ids),[['12','13'],['42']]);assert.equal(r.edges.length,3);assert.equal(r.diagnostics,0)});
test('does not interpret unrelated pushes',()=>assert.equal(scanModules('array.push([12,()=>{}])','fixture.js').registrations.length,0));
