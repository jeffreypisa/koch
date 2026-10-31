const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/js/scripts/filter.js', 'utf8');
// The automatic append loader must leave existing results and the filter overlay alone.
const stateNode = () => ({classes: new Set(), classList: {toggle(name, on) { on ? this.owner.classes.add(name) : this.owner.classes.delete(name); }}});
const loaderNodes = Object.fromEntries(['#filter-results', '[data-filter-loader]', '[data-load-more-loader]'].map(selector => {
    const node = stateNode(); node.classList.owner = node; return [selector, node];
}));
loaderNodes['[data-filter-loader]'].classes.add('d-none');
loaderNodes['[data-load-more-loader]'].classes.add('d-none');
const loaderContext = vm.createContext({loadMoreSentinel: {}, document: {querySelector: selector => loaderNodes[selector]}});
vm.runInContext(source.slice(source.indexOf('        const toggleLoader'), source.indexOf('\n\tconst animateItems')), loaderContext);
vm.runInContext('toggleLoader(true, true)', loaderContext);
assert.equal(loaderNodes['[data-load-more-loader]'].classes.has('d-none'), false);
assert.equal(loaderNodes['[data-filter-loader]'].classes.has('d-none'), true);
assert.equal(loaderNodes['#filter-results'].classes.has('loading'), false);
vm.runInContext('toggleLoader(false, true)', loaderContext);
assert.equal(loaderNodes['[data-load-more-loader]'].classes.has('d-none'), true);
vm.runInContext('toggleLoader(true, false)', loaderContext);
assert.equal(loaderNodes['[data-filter-loader]'].classes.has('d-none'), false);
assert.equal(loaderNodes['#filter-results'].classes.has('loading'), true);
console.log('PASS: automatic append icon, unchanged existing results, and normal filter loader.');
async function checkMode(mode) {
const requests = [];
const button = {disabled: false, hidden: false, addEventListener(type, handler) {this[type] = handler;}, classList: {toggle(_class, hidden) {button.hidden = hidden;}, remove() {button.hidden = false;}}};
let resolveRequest;
let rejectRequest;
const collection = {items: [], append(...items) {this.items.push(...items);}};
const sandbox = {
    console, AbortController, FormData, URL, location:{href:'https://blanco.tst:8890/berichten/'}, history:{replaceState(){}}, CustomEvent: class {constructor(type, init) {this.type=type;this.detail=init?.detail;}},
    currentPage: 1, maxPages: 3, isLoading: false,
    filterForm: {dataset: {loadMode: mode}, addEventListener() {}, querySelector(selector) {return selector.includes('configured_archive') ? {} : null;}},
    resultContainer: {querySelector: () => collection}, loadMoreBtn: mode === 'more' ? button : null, loadMoreSentinel: mode === 'auto' ? button : null, loadMoreControl: button,
    requireSearch: false, searchInput: null, wcOrderSelect: null,
    serializeForm: () => new FormData(), ajaxUrl: '/ajax',
    updateBrowserUrlFromForm() {}, toggleLoader() {}, animateItems() {},
     initSliders() {}, initDatePickers() {}, initOptionToggles() {}, initFilterButtons() {},  updateEmptyOptions() {}, refreshActiveFilterChips() {},
    fetch(_url, options) {
        requests.push(options.body.get('paged'));
        return new Promise((resolve, reject) => {resolveRequest = resolve; rejectRequest = reject;});
    },
    IntersectionObserver: class {constructor(callback) {this.callback = callback;} disconnect() {this.observed = false;} observe() {this.observed = true;}},
    document: {
        dispatchEvent() {}, querySelector() {return null;},
        createElement() {return {querySelector(selector) {
            if (selector === '[data-content-results]') return {children: [{id: requests.at(-1)}]};
            if (selector === '[data-max-pages]') return {dataset: {maxPages: '3'}};
            return null;
        }};}
    }
};
vm.createContext(sandbox);
vm.runInContext('let moreObserver; const observeMore = () => { if (!moreObserver) return; moreObserver.disconnect(); if (currentPage < maxPages) moreObserver.observe(loadMoreSentinel); };', sandbox);
vm.runInContext(source.slice(source.indexOf('        let activeRequest = 0;'), source.indexOf("        resultContainer.addEventListener('click'")), sandbox);
vm.runInContext(source.slice(source.indexOf('        if (loadMoreControl) {\n                const loadNextPage'), source.indexOf("\n\tconst resetBtn")), sandbox);
const settle = () => new Promise(resolve => setImmediate(resolve));
const next = () => mode === 'more' ? button.click() : vm.runInContext('moreObserver.callback([{isIntersecting: true}])', sandbox);
    next(); next();
    assert.deepEqual(requests, ['2']);
    assert.equal(button.disabled, mode === 'more');
    resolveRequest({ok: true, text: async () => 'batch'}); await settle();
    assert.equal(vm.runInContext('currentPage', sandbox), 2);
    assert.equal(collection.items.length, 1);
    if (mode === 'auto') assert.equal(vm.runInContext('moreObserver.observed', sandbox), true);
    next(); rejectRequest(new Error('offline')); await settle();
    assert.equal(vm.runInContext('currentPage', sandbox), 2);
    assert.equal(button.disabled, false);
    if (mode === 'auto') assert.equal(vm.runInContext('moreObserver.observed', sandbox), false);
    next();
    assert.deepEqual(requests, ['2', '3', '3']);
    resolveRequest({ok: true, text: async () => 'batch'}); await settle();
    assert.equal(collection.items.length, 2);
    assert.equal(button.hidden, true);
    if (mode === 'auto') assert.equal(vm.runInContext('moreObserver.observed', sandbox), false);
    next(); assert.equal(requests.length, 3);
    console.log(`PASS ${mode}: duplicate prevention, single collection, loading completion, same-page retry and end-of-results stop.`);
    vm.runInContext('fetchFilteredResults(false)', sandbox);
    const oldResponse = resolveRequest;
    vm.runInContext('fetchFilteredResults(false)', sandbox);
    const newResponse = resolveRequest;
    newResponse({ok:true,text:async()=> 'new-results'}); await settle();
    assert.equal(sandbox.resultContainer.innerHTML,'new-results');
    oldResponse({ok:true,text:async()=> 'old-results'}); await settle();
    assert.equal(sandbox.resultContainer.innerHTML,'new-results','A late old response must never replace newer results');
    console.log(`PASS ${mode}: a late old response cannot overwrite the latest filter result.`);

}
(async () => { await checkMode('more'); await checkMode('auto'); })().catch(error => {console.error(error); process.exitCode = 1;});
