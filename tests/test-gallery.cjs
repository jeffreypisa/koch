const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('assets/js/plugins/galleryInit.js','utf8').replace(/^import .*;$/gm,'').replace(/export function/g,'function');
const instances=[];
class Lightbox {
 constructor(options){this.options=options;this.filters={};this.events={};instances.push(this)}
 addFilter(name,fn){this.filters[name]=fn} on(name,fn){this.events[name]=fn} init(){this.started=true}
}
let reduced=false;
const context={PhotoSwipeLightbox:Lightbox,PhotoSwipe:class{},window:{matchMedia:()=>({matches:reduced})},document:{}};
vm.createContext(context);vm.runInContext(source,context);
const container=()=>({dataset:{lightboxEnabled:'1'},querySelector:()=>({})});
const a=container();context.root={querySelectorAll:()=>[a]};vm.runInContext('galleryInit(root)',context);
assert.equal(instances.length,1);assert.equal(instances[0].started,true);assert.equal(instances[0].options.loop,false);
vm.runInContext('galleryInit(root)',context);assert.equal(instances.length,1,'No duplicate listeners on repeat initialization');
const b=container();context.root={querySelectorAll:()=>[b]};reduced=true;vm.runInContext('galleryInit(root)',context);
assert.equal(instances.length,2,'New AJAX root can initialize independently');assert.equal(instances[1].options.showAnimationDuration,0);
const missing=container();missing.querySelector=()=>null;context.root={querySelectorAll:()=>[missing]};vm.runInContext('galleryInit(root)',context);assert.equal(instances.length,2,'Missing dimensions keep the normal image link');
const data=instances[0].filters.itemData({src:'full.jpg',element:{querySelector:()=>({alt:'<unsafe caption>',currentSrc:'thumb.jpg'})}});
assert.equal(data.alt,'<unsafe caption>');assert.equal(data.thumbSrc,'thumb.jpg');assert.equal(instances[0].options.closeTitle,'Galerij sluiten');
console.log('PASS: gallery initialization, AJAX isolation, no duplicate handlers, reduced motion and metadata fallback.');
