import test from 'node:test';
import assert from 'node:assert/strict';
import {assetRefs,mapRef,mapSummary,frameworkSignals,assetHostInventory} from '../scripts/audit-core.mjs';
const base='https://example.com/atlas';
test('same origin direct assets only',()=>assert.deepEqual(assetRefs('<script src="/a.js"></script><link href="/x.css"><script src="https://other.test/x.js"></script>',base),['https://example.com/a.js','https://example.com/x.css']));
test('declared mapping URL',()=>assert.deepEqual(mapRef('//# sourceMappingURL=a.js.map',new Headers(),base),{kind:'declared',value:'https://example.com/a.js.map'}));
test('header wins over comment',()=>assert.equal(mapRef('//# sourceMappingURL=a.map',new Headers({sourcemap:'b.map'}),base).value,'https://example.com/b.map'));
test('external mapping URL not requested',()=>assert.equal(mapRef('',new Headers({sourcemap:'https://other.test/x.map'}),base).kind,'external'));
test('adjacent candidate',()=>assert.equal(mapRef('',new Headers(),'https://example.com/a.js?q=1').value,'https://example.com/a.js.map'));
test('source map validation',()=>{assert.deepEqual(mapSummary('{"version":3,"sources":["a.ts"],"sourcesContent":["a"]}'),{valid:true,sources:1,embedded:1,indexed:false});assert.equal(mapSummary('<html>').valid,false)});
test('framework signals',()=>assert.equal(frameworkSignals('<script src="/_next/a.js"></script>').nextAssets,true));

test('explicit WorkOS CDN references included only when allowed',()=>{const html='<script src="https://dotcom.workos.com/_next/a.js"></script><script src="https://other.test/x.js"></script>';assert.deepEqual(assetRefs(html,base,['https://dotcom.workos.com']),['https://dotcom.workos.com/_next/a.js']);assert.deepEqual(assetHostInventory(html,base),{'https://dotcom.workos.com':1,'https://other.test':1})});
