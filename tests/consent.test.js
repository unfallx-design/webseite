'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'../assets/consent.js'),'utf8');
const key='unfallx-consent-v1';
const age=180*86400000;

function browser(initial=null,hash='',hostname='unfallx.com'){
 let now=Date.parse('2026-12-26T12:00:00Z'),nextTimer=0;
 const timers=new Map(),storage=new Map(initial?[[key,JSON.stringify(initial)]]:[]),events=new Map(),scripts=[];
 function element(){
  const listeners=new Map(),children=new Map();let choices;
  return {dataset:{},hidden:false,checked:false,addEventListener(type,fn){listeners.set(type,fn);},fire(type,event={}){listeners.get(type)?.(event);},querySelector(selector){if(!children.has(selector))children.set(selector,element());return children.get(selector);},querySelectorAll(selector){if(selector!=='[data-choice]')return [];return choices||(choices=[choice('false'),choice('true')]);},insertAdjacentHTML(){},removeAttribute(name){delete this[name];},showModal(){this.open=true;},close(){this.open=false;},setAttribute(){}};
 }
 function choice(value){const button=element();button.dataset.choice=value;return button;}
 const created=[],image=element(),placeholder=element();image.dataset.externalSrc='https://www.desag.de/example';
 const document={body:{appendChild(node){created.push(node);}},head:{appendChild(node){scripts.push(node);}},createElement(){return element();},querySelectorAll(selector){return selector==='img[data-external-src]'?[image]:selector==='[data-external-placeholder]'?[placeholder]:[];},addEventListener(){},set cookie(value){this.lastCookie=value;}};
 const window={addEventListener(type,fn){events.set(type,fn);},dispatchEvent(event){events.get(event.type)?.(event);},dataLayer:[]};
 const localStorage={getItem(k){return storage.get(k)||null;},setItem(k,v){storage.set(k,v);},removeItem(k){storage.delete(k);}};
 const location={hostname,protocol:'https:',pathname:'/',search:'',hash,origin:'https://'+hostname};
 class ClockDate extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}}
 const context={window,document,localStorage,location,Date:ClockDate,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail;}},setTimeout(fn,delay){const id=++nextTimer;timers.set(id,{fn,at:now+delay});return id;},clearTimeout(id){timers.delete(id);}};
 vm.runInNewContext(source,context);
 return {window,storage,events,scripts,image,placeholder,banner:created[0],dialog:created[1],setNow(value){now=value;},tick(){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];assert(next,'Expected an expiry timer');timers.delete(next[0]);now=next[1].at;next[1].fn();}};
}

test('Google Analytics stays off without consent and cross-tab withdrawal removes external media',()=>{
 const b=browser();assert.equal(b.scripts.length,0);assert.equal(b.image.hidden,true);assert.equal(b.banner.hidden,false);
 const allow=b.banner.querySelectorAll('[data-choice]')[1];allow.fire('click');
 assert.equal(b.scripts.length,1);assert.equal(b.image.src,b.image.dataset.externalSrc);assert.equal(b.banner.hidden,true);
 b.storage.set(key,JSON.stringify({version:1,at:Date.parse('2026-12-26T12:00:00Z'),media:false,analytics:false,statsVersion:2}));
 b.events.get('storage')({key});
 assert.equal(b.window['ga-disable-G-SF16M921LH'],true);
 assert.equal(b.image.src,undefined);assert.equal(b.image.hidden,true);assert.equal(b.placeholder.hidden,false);
});

test('Expired consent revokes analytics and media without requiring a page reload',()=>{
 const start=Date.parse('2026-12-26T12:00:00Z');
 const b=browser({version:1,at:start-age+1,media:true,analytics:true,statsVersion:2});
 assert.equal(b.scripts.length,1);assert.equal(b.image.hidden,false);
 b.tick();
 assert.equal(b.storage.has(key),false);assert.equal(b.window['ga-disable-G-SF16M921LH'],true);
 assert.equal(b.image.src,undefined);assert.equal(b.banner.hidden,false);
});

test('A homepage section link still measures the page without exposing the fragment',()=>{
 const b=browser({version:1,at:Date.parse('2026-12-26T12:00:00Z'),media:false,analytics:true,statsVersion:2},'#start');
 assert.equal(b.scripts.length,1);
 const config=b.window.dataLayer.find(entry=>entry[0]==='config');
 assert.equal(config[2].page_location,'https://unfallx.com/');
});

test('Partner and admin domains never load the analytics tag',()=>{
 const consent={version:1,at:Date.parse('2026-12-26T12:00:00Z'),media:true,analytics:true,statsVersion:2};
 for(const host of ['app.unfallx.com','admin.unfallx.com']){
  const b=browser(consent,'',host);
  assert.equal(b.scripts.length,0);
 }
});
