import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [input,output]=process.argv.slice(2);if(!input||!output)throw Error('usage: node normalize-v7-report.mjs report.json normalized.json');
const d=JSON.parse(readFileSync(input,'utf8'));const keys=['Header','Hero Typography','Hero Visualization','Platform','Workflow','Security+Integrations','Workspace','Examples','Closing','Footer'];
assert.equal(d.equal.length,d.pairs.length*keys.length);
const seen=new Set();const equal=d.equal.map((r,i)=>{const p=d.pairs[Math.floor(i/keys.length)];assert.equal(r.region,keys[i%keys.length]);assert.equal(r.mode,p.mode);assert.equal(r.trial,p.trial);const {w,h,...rest}=r;const key=[p.w,p.mode,p.trial,r.region].join('/');assert.ok(!seen.has(key));seen.add(key);if(r.status==='MEASURED')assert.equal(r.total,w*h);return {...rest,viewport:p.w,cropWidth:w,cropHeight:h}});
const pairs=d.pairs.map(({v5top,v6top,v5full,v6full,v5Height,v6Height,...r})=>({...r,v6top:v5top,v7top:v6top,v6full:v5full,v7full:v6full,v6Height:v5Height,v7Height:v6Height}));
writeFileSync(output,JSON.stringify({...d,pairs,equal},null,2)+'\n');console.log('normalized '+pairs.length+' pairs and '+equal.length+' equal-crop rows');
