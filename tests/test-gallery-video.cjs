const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const source = fs.readFileSync('assets/js/plugins/galleryInit.js','utf8').replace(/^import .*;$/gm,'').replace(/export function/g,'function');
const created=[];
const document={createElement(tag){const el={tag,children:[],attrs:{},append(x){this.children.push(x)},prepend(x){this.children.unshift(x)},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this[k];delete this.attrs[k]},remove(){this.removed=true}};created.push(el);return el}};
const context={URL,document};vm.createContext(context);vm.runInContext(source,context);
const embed=href=>context.videoEmbedUrl(href);
for(const url of ['https://www.youtube.com/watch?v=cyEJX_5MPMo','https://youtu.be/cyEJX_5MPMo','https://www.youtube-nocookie.com/embed/cyEJX_5MPMo']) {
 assert.match(embed(url),/^https:\/\/www.youtube-nocookie.com\/embed\/cyEJX_5MPMo\?autoplay=1&rel=0$/);
}
assert.match(embed('https://vimeo.com/12345'),/player.vimeo.com\/video\/12345/);
assert.match(embed('https://vimeo.com/12345/abc123'),/h=abc123/);
for(const url of ['https://evil.test/watch?v=cyEJX_5MPMo','javascript:alert(1)','http://youtu.be/cyEJX_5MPMo','https://user:pass@youtu.be/cyEJX_5MPMo','https://www.youtube.com.evil.test/watch?v=cyEJX_5MPMo','https://vimeo.com/not-a-number','garbage']) assert.equal(embed(url),'');
const events={};const lightbox={on(name,fn){events[name]=fn}};context.registerVideoContent(lightbox);
const content={data:{type:'video',videoSrc:embed('https://youtu.be/cyEJX_5MPMo'),alt:'Voorbeeld',element:{href:'https://youtu.be/cyEJX_5MPMo'}}};
let prevented=false;events.contentLoad({content,preventDefault(){prevented=true}});assert.ok(prevented);assert.equal(content.state,'loaded');assert.equal(created.filter(x=>x.tag==='iframe').length,0,'No preload or playback of inactive video');
events.contentActivate({content});const frame=content.videoFrame;
assert.equal(frame.referrerPolicy,'strict-origin-when-cross-origin');assert.equal(frame.title,'Voorbeeld');assert.match(frame.src,/youtube-nocookie/);assert.equal(content.element.children[0],frame);
events.contentActivate({content});assert.equal(created.filter(x=>x.tag==='iframe').length,1,'Repeated activation cannot double playback');
events.contentDeactivate({content});assert.equal(frame.src,undefined);assert.ok(frame.removed);assert.equal(content.videoFrame,null);
events.contentActivate({content});assert.notEqual(content.videoFrame,frame);events.contentRemove({content});assert.equal(content.videoFrame,null);
const image={data:{type:'image'}};events.contentLoad({content:image,preventDefault(){assert.fail('Image handled as video')}});assert.equal(image.element,undefined);
const closeFrame={removeAttribute(key){this.removed=key}};lightbox.pswp={element:{querySelectorAll:()=>[closeFrame]}};events.close();assert.equal(closeFrame.removed,'src');
console.log('PASS: trusted video URLs, YouTube referrer policy, lazy playback, slide/close cleanup and image isolation.');
