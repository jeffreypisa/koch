const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const source=fs.readFileSync('assets/js/scripts/inpageNav.js','utf8').replace('export function','function');
function scenario(reduced=false){
 const nodes=[],events={},scrolls=[],hashes=[];let focused;
 class Node{
  constructor(tag='div',text=''){this.tag=tag;this.textContent=text;this.dataset={};this.children=[];this.attrs={};this.listeners={};this.style={setProperty(){}};this.classList={add(){},toggle(){}};this.id='';this.value='';this.selectedIndex=0;nodes.push(this);}
  appendChild(child){this.children.push(child);return child;}setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}getAttribute(k){return k==='href'?this.href:this.attrs[k];}
  addEventListener(k,fn){this.listeners[k]=fn;}get options(){return this.children;}
  getBoundingClientRect(){return {top:120};}focus(){focused=this;}scrollIntoView(){}closest(){return this.tag==='a'?this:null;}
 }
 const headings=[new Node('h2','Existing collision'),new Node('h3','Repeated'),new Node('h2','Repeated'),new Node('h2','🚀')];
 const outside=new Node();outside.id='existing-collision';
 const content=new Node();content.querySelectorAll=(selector)=>selector==='h2,h3'?headings:headings.filter(h=>h.tag==='h2');
 const list=new Node('ul'),nav=new Node('nav'),select=new Node('select'),mobile=new Node();
 const section=new Node();section.dataset.inpageHeadings='h2h3';section.querySelector=selector=>({'[data-inpage-nav-content]':content,'[data-inpage-nav-list]':list,'[data-inpage-nav]':nav,'[data-inpage-nav-select]':select,'[data-inpage-nav-mobile]':mobile}[selector]);
 const root=new Node(),observations=[];
 const context=vm.createContext({console,Math,Set,JSON,URL,parseFloat,parseInt,Number,Array,window:{location:{origin:'https://fixture.test',href:'https://fixture.test/'},innerWidth:1200,pageYOffset:100,matchMedia:()=>({matches:reduced}),scrollTo:opts=>scrolls.push(opts),addEventListener:(name,fn)=>events[name]=fn,IntersectionObserver:true},location:{hash:''},history:{pushState:(a,b,hash)=>hashes.push(hash)},document:{documentElement:root,querySelectorAll:selector=>selector==='[id]'?nodes.filter(n=>n.id):[section],getElementById:id=>nodes.find(n=>n.id===id),createElement:tag=>new Node(tag)},getComputedStyle:()=>({getPropertyValue:name=>name==='--bs-breakpoint-lg'?'992px':'80px'}),requestAnimationFrame:fn=>fn(),IntersectionObserver:class{constructor(fn){this.callback=fn;observations.push(this);}observe(){}}});
 vm.runInContext(source,context);vm.runInContext('inpageNav()',context);
 return {context,headings,list,select,mobile,observations,scrolls,hashes,focused:()=>focused};
}
for(const reduced of [false,true]){
 const run=scenario(reduced);
 assert.deepEqual(run.headings.map(n=>n.id),['existing-collision-2','repeated','repeated-2','sectie']);
 assert.equal(run.list.children.length,4,'H2 and H3 included');
 vm.runInContext('inpageNav()',run.context);assert.equal(run.list.children.length,4,'Initialization is idempotent');
 const link=run.list.children[2].children[0];run.list.listeners.click({target:link,preventDefault(){}});
 assert.equal(run.scrolls.at(-1).behavior,reduced?'auto':'smooth');assert.equal(run.focused(),run.headings[2]);assert.equal(run.hashes.at(-1),'#repeated-2');assert.equal(link.attrs['aria-current'],'location');
 run.select.selectedIndex=1;run.select.listeners.change();assert.equal(run.focused(),run.headings[1],'Mobile selection focuses actual heading');
 run.observations[0].callback([{isIntersecting:false}]);assert.equal(run.mobile.inert,true,'Offscreen mobile control cannot capture focus');
 run.observations[0].callback([{isIntersecting:true}]);assert.equal(run.mobile.inert,false);
}
console.log('PASS: H2/H3 navigation, document-wide unique anchors, empty Unicode slug, repeat initialization, hash, keyboard focus, reduced motion and mobile control.');
