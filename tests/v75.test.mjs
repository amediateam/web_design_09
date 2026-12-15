import test from 'node:test';import assert from 'node:assert/strict';import {terminalEvidence,stableTerminal} from '../scripts/v75/terminal.mjs';
const t={duration:1850,property:'clipPath',value:'inset(0px 0% 0px 0px)',state:'idle',connected:true};
test('normal empty is not completion',()=>assert.equal(terminalEvidence({tracks:[],active:0,hidden:0},'no-preference').ok,false));
test('terminal computed clipPath accepted with coverage',()=>assert.equal(terminalEvidence({tracks:[t],active:0,hidden:0},'no-preference',{clip1850:1}).ok,true));
test('unfinished property rejected even idle',()=>assert.equal(terminalEvidence({tracks:[{...t,value:'inset(0px 10% 0px 0px)'}],active:0,hidden:0},'reduce').ok,false));
test('reduced mode must not be hidden',()=>assert.equal(terminalEvidence({tracks:[],active:0,hidden:1},'reduce').ok,false));
test('stable terminal requires matching geometry signature',()=>assert.equal(stableTerminal({ok:true,signature:'a'},{ok:true,signature:'b'}),false));
