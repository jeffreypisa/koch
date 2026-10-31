const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

class Element {
    constructor(text = '', isText = false) { this.dataset = {}; this.style = {}; this.childNodes = []; this.text = text; this.isText = isText; }
    get children() { return this.childNodes.filter(child => !child.isText); }
    get firstChild() { return this.childNodes[0]; }
    get textContent() { return this.text + this.childNodes.map(child => child.textContent).join(''); }
    set textContent(text) { this.text = text; this.childNodes = []; }
    appendChild(child) { this.childNodes.push(child); }
    removeChild(child) { this.childNodes.splice(this.childNodes.indexOf(child), 1); }
}
const source = fs.readFileSync('assets/js/scripts/scrollAnimations.js', 'utf8').replace('export function', 'function');
const context = vm.createContext({ document: {
    createElement: () => new Element(), createTextNode: text => new Element(text, true)
} });
vm.runInContext(source, context);

for (const text of ['Design & UX. WordPress op maat.', 'Café 🚀 werkt', ' Eén   twee\n drie ']) {
    const title = new Element();
    title.appendChild(new Element(text, true));
    context.title = title;
    vm.runInContext('charFadeSoftEffect(title)', context);
    const normalized = text.replace(/\s+/g, ' ').trim();
    assert.equal(title.textContent, normalized);
    const words = title.children.filter(child => child.className === 'char-fade-soft-word');
    assert.deepEqual(words.map(word => word.textContent), normalized.split(' '));
    assert.equal(title.childNodes.filter(child => child.textContent === ' ').length, words.length - 1);
    let index = 0;
    for (const word of words) {
        for (const char of word.children) {
            assert.equal(char.className, 'char-fade-soft-char');
            assert.equal(char.style.transitionDelay, `${index++ * 22}ms`);
        }
    }
    vm.runInContext('charFadeSoftEffect(title)', context);
    assert.equal(title.textContent, normalized);
    assert.equal(title.childNodes.length, words.length * 2 - 1);
}
console.log('PASS: complete words, spacing, Unicode, continuous letter timing and repeat initialization.');
