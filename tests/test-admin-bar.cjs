const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('assets/js/scripts/adminBar.js','utf8').replace('export function','function');
function run(height,bottom){
 const values={},events={},frames=[];let box={height,bottom};
 const context={document:{getElementById:()=>height?{getBoundingClientRect:()=>box}:null,documentElement:{style:{setProperty:(k,v)=>values[k]=v}}},window:{addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>frames.push(f)}};
 vm.runInNewContext(source+'\nadminBar();',context);
 return {values,events,frames,setBottom:n=>{box={height,bottom:n}}};
}
let r=run(32,32);assert.equal(r.values['--blanco-adminbar-visible'],'32px');
r=run(46,46);assert.equal(r.values['--blanco-adminbar-visible'],'46px');
r.setBottom(16);r.events.scroll();r.events.scroll();assert.equal(r.frames.length,1);r.frames.shift()();assert.equal(r.values['--blanco-adminbar-visible'],'16px');
r.setBottom(-20);r.events.scroll();r.frames.shift()();assert.equal(r.values['--blanco-adminbar-visible'],'0px');
r=run(0,0);assert.deepEqual(r.values,{});assert.deepEqual(r.events,{});
console.log('PASS: desktop/mobile toolbar offset, scrolling away, coalesced updates and no toolbar.');
