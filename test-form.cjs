const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const fixture = {emp:'TEST-001',cnic:'0000000000000',name:'Dummy Employee',date:'2026-12-17',designation:'Test Role',department:'Test Department',from:'2026-12-18',to:'2026-12-19',days:'2',reason:'Synthetic test only',type:'Casual',station:'No',exchange:'',contact:'00000000000',signature:'Dummy Employee',ack:'on'};
function boot(connected){
 const ids = {}, handlers = {}, fields = {}, calls = [], pending = [];
 const el = () => ({value:'',textContent:'',append(){},add(){},setCustomValidity(v){this.invalid=v;},set name(n){fields[n]=this;},get name(){return '';}});
 const form = {elements:fields,reportValidity(){return !fields.to.invalid;},addEventListener(k,f){handlers[k]=f;}};
 const doc = {querySelector(k){if(k==='#leave')return form;return ids[k]??=el();},createElement:el,getElementById(k){return ids[k]??=el();}};
 const box={document:doc,Option:function(){},FormData:class{constructor(){return Object.entries({...fixture,...Object.fromEntries(Object.entries(fields).filter(([k])=>['from','to','days'].includes(k)).map(([k,v])=>[k,v.value]))});}},crypto:{randomUUID:()=> 'TEST-ID-0001'},window:{print(){box.printed=true;}},fetch:async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body)});return pending.shift();}};
 vm.runInNewContext(connected?source.replace("const SUBMISSION_ENDPOINT = '';","const SUBMISSION_ENDPOINT = 'https://test.invalid/mock';"):source,box);
 fields.from.value=fixture.from;fields.to.value=fixture.to;handlers.input();
 return {ids,handlers,fields,calls,pending,box};
}
(async()=>{
 let a=boot(false);
 assert.equal(a.ids['#send'].disabled,true);
 await a.handlers.submit({preventDefault(){}});
 assert.equal(a.calls.length,0);
 a.ids['#print'].onclick();assert.equal(a.box.printed,true);assert.match(a.ids['#paper'].innerHTML,/Applicant copy — not approved/);
 assert.equal(a.fields.days.value,2);
 a.fields.to.value='2026-12-17';a.handlers.input();assert.ok(a.fields.to.invalid);
 let b=boot(true);
 b.pending.push({ok:true,json:async()=>({accepted:false})});
 await b.handlers.submit({preventDefault(){}});
 assert.match(b.ids['#status'].textContent,/not confirmed/);assert.equal(b.ids['#send'].disabled,false);
 b.pending.push({ok:true,json:async()=>({accepted:true,application_id:'DUMMY-0001'})});
 await b.handlers.submit({preventDefault(){}});
 assert.match(b.ids['#status'].textContent,/DUMMY-0001 — awaiting approval/);
 assert.equal(b.calls[0].body.request_id,b.calls[1].body.request_id);
 assert.equal(b.calls.length,2);assert.ok(b.calls.every(x=>x.url==='https://test.invalid/mock'&&x.body.name==='Dummy Employee'));
 console.log('PASS: offline network block, print pending status, inclusive days, reversed date validation, failed receipt retry, accepted receipt, stable request ID. All requests mocked.');
})().catch(err=>{console.error(err);process.exitCode=1;});
