const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const source=fs.readFileSync('assets/js/plugins/swiperInit.js','utf8').replace(/^import .*;$/gm,'').replace('export function','function');
function layout({left=72,right=1368,width=1440,height=360,locked=false,begin=true,end=false}={}){
 const make=()=>({flags:new Set(),add(name){this.flags.add(name)},remove(name){this.flags.delete(name)},toggle(name,on){if(on)this.flags.add(name);else this.flags.delete(name);},contains(name){return this.flags.has(name);}});
 const previous={classList:make()},next={classList:make()},values={};
 const root={classList:make(),style:{setProperty:(key,value)=>values[key]=value},getBoundingClientRect:()=>({left,right}),querySelector:selector=>selector.includes('prev')?previous:next};
 const el={closest:()=>root,getAttribute:()=> 'fixture',getBoundingClientRect:()=>({height})};
 const context=vm.createContext({document:{documentElement:{clientWidth:width}},window:{},console});vm.runInContext(source,context);
 context.slider={el,isLocked:locked,isBeginning:begin,isEnd:end,params:{loop:false}};vm.runInContext('updateNavigation(slider)',context);
 return {root,values,previous,next};
}
let run=layout();assert.equal(run.root.classList.contains('swiper-arrows-outside'),true);assert.equal(run.values['--swiper-track-height'],'360px');assert.equal(run.previous.classList.contains('disabled-swiper-button'),true);assert.equal(run.next.classList.contains('disabled-swiper-button'),false);
for(const options of [{left:71},{right:1369},{left:12,right:378,width:390},{left:16,right:976,width:992}])assert.equal(layout(options).root.classList.contains('swiper-arrows-outside'),false,'Either edge without 72px keeps arrows below');
run=layout({begin:false,end:true,height:480});assert.equal(run.next.classList.contains('disabled-swiper-button'),true);assert.equal(run.values['--swiper-track-height'],'480px');
run=layout({locked:true});assert.equal(run.root.classList.contains('swiper-nav-hidden'),true);
console.log('PASS: two-sided 72px arrow-space check, narrow viewport fallback, track-height alignment, first/last state and locked controls.');
