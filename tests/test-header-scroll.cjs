const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const source = fs.readFileSync('assets/js/scripts/header.js', 'utf8');
const update = source.slice(source.indexOf('    function updateHeader() {'), source.indexOf("    window.addEventListener('scroll'"));
const classes = () => { const values = new Set(); return {contains: x => values.has(x), add: (...xs) => xs.forEach(x => values.add(x)), remove: (...xs) => xs.forEach(x => values.delete(x)), toggle: (x, yes) => yes ? values.add(x) : values.delete(x)}; };
let checks = 0;
for (const mode of ['static', 'fixed', 'reveal']) {
 for (const mobile of [true, false]) {
  for (const scrollTop of [0, 100, 800]) {
   for (const menuState of ['', 'mobilemenu-open', 'mobilemenu-closing']) {
   let state = null;
   const body = {classList: classes()};
   if (menuState) body.classList.add(menuState);
   const sandbox = {scrollMode: mode, window: {pageYOffset: scrollTop, clearTimeout(){}, setTimeout(){}}, document: {documentElement: {scrollTop: 0}, querySelector: () => null}, scrolledThreshold: 140, lastScrollTop: 0, stickyRevealOffset: 600, isDesktop: () => !mobile, body, mobileMenuButtonRevealOffset: 200, mobileMenuButtonTimer: null, header: {classList: classes()}, root: {style: {setProperty(){}}}, closeOpenDropdowns(){}, syncTakeoverToggleVariant(){}, syncHeaderVisibleOffset(){}, setStickyState: active => {state = active}, ticking: true, stickyActive: false, stickyJustActivated: false, scrollThreshold: 24, megaDropdownOpenClass: 'mega-dropdown-open', syncMegaDropdownTop(){}};
   vm.createContext(sandbox);
   vm.runInContext(update + '\nupdateHeader();', sandbox);
   if (mobile && menuState) {
    assert.equal(state, null, 'Scroll must not reset the header during menu opening or closing');
    assert.equal(sandbox.header.classList.contains('visible'), true);
   } else {
    assert.equal(state, mode === 'fixed' || (mode === 'reveal' && !mobile && scrollTop > 600));
   }
   assert.equal(body.classList.contains('mobile-menu-button-sticky'), mobile && (mode === 'fixed' || (mode === 'reveal' && scrollTop >= 200)));
   checks += 2;
   }
  }
 }
}
console.log(`PASS: ${checks} header mode/viewport/scroll checks.`);

// The topbar is inside the header: its height must not be counted twice.
const measure = source.slice(source.indexOf('    const updateHeaderOffset ='), source.indexOf('    const syncHeaderVisibleOffset ='));
const rootValues = {}, bodyValues = {};
const sizing = { header: {offsetHeight: 120, querySelector: () => null}, topbar: {offsetHeight: 40}, root: {style: {setProperty(k,v) {rootValues[k] = v;}}}, body: {style: {setProperty(k,v) {bodyValues[k] = v;}}}, scrolledThreshold: 0, scrollThreshold: 0 };
vm.runInNewContext(measure + '\nupdateHeaderOffset();', sizing);
assert.equal(rootValues['--header-total-height'], '120px');
assert.equal(bodyValues['--header-sticky-space'], '120px');
assert.equal(rootValues['--topbar-height'], '40px');
console.log('PASS: topbar/header height is counted once and reaches mobile layout.');

// Closing keeps the painted panel/header alive, but removes interaction immediately.
const closeSource = source.slice(source.indexOf('    const closeOpenDropdowns ='), source.indexOf('    const closeTakeover ='));
for (const reducedMotion of [false, true]) {
 const body = {classList: classes()};
 body.classList.add('mega-dropdown-open');
 const panel = {classList: classes(), inert: false};
 panel.classList.add('show');
 const toggle = {classList: classes(), setAttribute(k,v) {this[k] = v;}};
 const timers = new Map();
 let timerId = 0, clearedTop = false;
 const context = {body, dropdownPanels: [panel], dropdownToggles: [toggle], subNav: null,
  isDesktop: () => true, panelTransition: 320,
  megaDropdownOpenClass: 'mega-dropdown-open', megaDropdownSwitchingClass: 'mega-dropdown-switching', megaDropdownResizingClass: 'mega-dropdown-resizing',
  megaDropdownOpenTimer: null, megaDropdownCloseTimer: null, megaDropdownFinishTimer: null,
  clearMegaDropdownIndicator(){}, clearMegaDropdownTop(){clearedTop = true;},
  window: {matchMedia: () => ({matches: reducedMotion}), clearTimeout(id){timers.delete(id);}, setTimeout(fn){timers.set(++timerId, fn); return timerId;}}};
 vm.createContext(context);
 vm.runInContext(closeSource + '\ncloseOpenDropdowns();', context);
 assert.equal(panel.inert, true);
 assert.equal(toggle['aria-expanded'], 'false');
 assert.equal(panel.classList.contains('show'), false);
 assert.equal(panel.classList.contains('is-leaving'), !reducedMotion);
 assert.equal(body.classList.contains('mega-dropdown-open'), !reducedMotion);
 if (!reducedMotion) {
  assert.equal(clearedTop, false);
  vm.runInContext('closeOpenDropdowns();', context);
  assert.equal(timers.size, 1, 'Repeated close must replace the previous completion');
  [...timers.values()][0]();
 }
 assert.equal(body.classList.contains('mega-dropdown-open'), false);
 assert.equal(panel.classList.contains('is-leaving'), false);
 assert.equal(clearedTop, true);
}
console.log('PASS: dropdown closes after animation, disables interaction and respects reduced motion.');

// Custom mega panels must never enter Bootstrap's independent dropdown key handler.
const megaKeyStart=source.indexOf('    const handleMegaPanelKeydown =');
const megaKeys=source.slice(megaKeyStart,source.indexOf('    dropdownPanels.forEach((panel) => {',megaKeyStart));
let closed=0,returned=0;const megaDocument={activeElement:null,getElementById:()=>({focus(){returned++;}})};
const links=Array.from({length:3},(_,index)=>({index,matches:()=>false,getClientRects:()=>[1],focus(){megaDocument.activeElement=this;}}));
const megaPanel={querySelectorAll:()=>links,getAttribute:()=> 'trigger'};
const megaContext={document:megaDocument,isMegaDropdownVariant:()=>true,isDesktop:()=>true,closeOpenDropdowns(){closed++;}};
vm.createContext(megaContext);vm.runInContext(megaKeys,megaContext);
const key=(value,extra={})=>{const event={key:value,target:{tagName:'A'},prevented:false,stopped:false,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},...extra};megaContext.panel=megaPanel;megaContext.event=event;vm.runInContext('handleMegaPanelKeydown(panel,event)',megaContext);return event;};
megaDocument.activeElement=links[0];let event=key('ArrowDown');assert.equal(megaDocument.activeElement,links[1]);assert.ok(event.prevented&&event.stopped);
key('ArrowUp');assert.equal(megaDocument.activeElement,links[0]);key('ArrowUp');assert.equal(megaDocument.activeElement,links[2]);
event=key('Escape');assert.equal(closed,1);assert.equal(returned,1);assert.ok(event.stopped);
assert.equal(key('Tab').stopped,false);assert.equal(key('ArrowDown',{target:{tagName:'INPUT'}}).stopped,false);assert.equal(key('ArrowDown',{ctrlKey:true}).stopped,false);
console.log('PASS: mega-panel arrow navigation and Escape stay separate from Bootstrap; native Tab, input and shortcuts preserved.');
