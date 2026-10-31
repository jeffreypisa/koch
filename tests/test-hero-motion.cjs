const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('assets/js/scripts/scrollAnimations.js', 'utf8').replace('export function', 'function');
function scenario({gap=150, reduced=false, enabled=true, expired=false}={}) {
    const make = (part, text='Content') => ({dataset:{heroPart:part}, innerHTML:text, textContent:text, style:{setProperty(){}}, classList:{values:new Set(), add(c){this.values.add(c)}, remove(c){this.values.delete(c)}, contains(c){return this.values.has(c)}}});
    const parts=[make('label'),make('title'),make('text',' '),make('usps'),make('buttons'),make('media','')];
    const settings={enabled,gap,label:'fade-in',title:'fade-in',text:'fade-in',usps:'',buttons:'fade-in',media:'fade-in'};
    const events={};
    const hero={dataset:{heroMotion:JSON.stringify(settings)},querySelectorAll:()=>parts,addEventListener:(name,fn)=>events[name]=fn};
    const observers=[], timers=new Map(), delays=[], played=[];
    const motion={matches:reduced,addEventListener:(name,fn)=>events.motion=fn};
    const context=vm.createContext({window:{matchMedia:()=>motion,IntersectionObserver:true,setTimeout:(fn,ms)=>{const id=delays.push(ms);timers.set(id,fn);return id},clearTimeout:id=>timers.delete(id)},IntersectionObserver:class {constructor(fn){this.fn=fn;this.targets=[];observers.push(this)}observe(e){this.targets.push(e)}unobserve(){}disconnect(){this.disconnected=true}}, document:{documentElement:{classList:{contains:name=>expired && name==='hero-motion-expired',remove(){}}}},requestAnimationFrame:fn=>fn()});
    vm.runInContext(source,context);
    context.played=played;vm.runInContext('revealAnimation = (element) => played.push(element.dataset.heroPart)',context);
    context.scope={querySelectorAll:()=>[hero]};vm.runInContext('prepareHeroAnimations(scope)',context);
    return {parts,observers,timers,delays,played,events,motion};
}
let run=scenario();
assert.equal(run.observers[0].targets.length,2,'Text and media have separate visibility triggers');
run.observers[0].fn([{isIntersecting:true,target:run.parts[0]}]);
assert.deepEqual(run.delays,[0,150,300],'Missing and disabled parts add no waiting time');
run.observers[0].fn([{isIntersecting:true,target:run.parts[5]}]);
assert.equal(run.delays[3],0,'Media starts when visible without text delay');
run.timers.forEach(fn=>fn());assert.deepEqual(run.played,['label','title','buttons','media']);
run=scenario({gap:0});run.observers[0].fn([{isIntersecting:true,target:run.parts[0]}]);assert.deepEqual(run.delays,[0,0,0]);
run.events.focusin();assert.equal(run.timers.size,0);assert.ok(run.parts.every(p=>!p.classList.contains('animate-fade-in')),'Focus reveals everything');
run=scenario();run.motion.matches=true;run.events.motion();assert.equal(run.observers[0].disconnected,true);assert.ok(run.parts.every(p=>!p.classList.contains('animate-fade-in')));
for(const options of [{reduced:true},{enabled:false},{expired:true}]){run=scenario(options);assert.equal(run.observers.length,0);assert.ok(run.parts.every(p=>p.classList.values.size===0));}
console.log('PASS: hero sequence timing, absent/disabled parts, media visibility, focus, reduced motion and master switch.');
