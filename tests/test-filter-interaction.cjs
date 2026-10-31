const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const source = fs.readFileSync('assets/js/scripts/filter.js', 'utf8');
const helpers = source.slice(source.indexOf('        const updateEmptyOptions'), source.indexOf('        const initOptionToggles'));
const listeners = {};
function option(parent = null) {
    const node = {parentElement: {closest: () => parent}, descendants: []};
    const input = {checked: false, closest: () => node, matches: () => true,
        addEventListener(type, fn) {this[type] = fn;}};
    const children = {hidden: false,
        querySelector: () => node.descendants.find(n => n.input.checked) || null};
    const button = {dataset: {}, attrs: {}, closest: () => node,
        setAttribute(key, value) {this.attrs[key] = value;},
        addEventListener(type, fn) {this[type] = fn;}};
    node.input = input; node.children = children; node.button = button;
    node.querySelector = selector => selector === ':scope > .filter-branch-children' ? children
        : selector === ':scope > .form-check input' ? input
        : selector === '[data-filter-branch-toggle]' ? button
        : input.checked || children.querySelector() ? input : null;
    node.querySelectorAll = () => node.descendants.filter(n => n.input.checked).map(n => n.input);
    for (let ancestor = parent; ancestor; ancestor = ancestor.parentElement.closest()) ancestor.descendants.push(node);
    return node;
}
const parent = option(); const child = option(parent); const sibling = option(parent);
const grandchild = option(child); const other = option();
const nodes = [parent, child, grandchild, sibling, other];
const count = {textContent:'0',parentElement:{hidden:false}};
const row = {hidden:false,matches:()=>true,querySelector(selector) {if(selector === ':scope > .form-check') return {querySelector:()=>count}; return child.input.checked ? child.input : null;},querySelectorAll:()=>[]};
let availableRows = [row];
const section = {hidden:false,dataset:{hideZeroCounts:'true'},querySelector:()=>({}),querySelectorAll:()=>availableRows};
const filterForm = {
    addEventListener(type, fn) {listeners[type] = fn;},
    querySelectorAll(selector) {
        if (selector === '[data-filter-branch-toggle]') return [parent.button, child.button];
        if (selector === '[data-filter-option] > .form-check input:checked') return nodes.filter(n => n.input.checked).map(n => n.input);
        return [section];
    }
};
const sandbox = {filterForm}; vm.createContext(sandbox);
vm.runInContext(helpers+'\ninitBranchToggles();',sandbox);
function select(node, checked = true) {
    node.input.checked = checked;
    node.input.change?.();
    listeners.change({target: node.input});
}
const selected = () => nodes.filter(n => n.input.checked);
assert.equal(parent.children.hidden,true);
parent.button.click();assert.equal(parent.children.hidden,false);assert.equal(parent.input.checked,false);
parent.button.click();assert.equal(parent.children.hidden,true);
select(parent);assert.deepEqual(selected(),[parent]);assert.equal(parent.children.hidden,false);
select(child);assert.deepEqual(selected(),[child]);assert.equal(parent.children.hidden,false);
select(sibling);assert.deepEqual(selected(),[child,sibling]);
select(other);select(grandchild);assert.deepEqual(selected(),[grandchild,sibling,other]);
assert.equal(child.children.hidden,false);
select(parent);assert.deepEqual(selected(),[parent,other]);
select(parent,false);assert.deepEqual(selected(),[other]);
assert.equal(parent.children.hidden,true);
select(child);select(child,false);assert.deepEqual(selected(),[other]);
assert.equal(parent.input.checked,false);
parent.input.checked=true;child.input.checked=true;grandchild.input.checked=true;
vm.runInContext('initBranchToggles();',sandbox);
assert.deepEqual(selected(),[grandchild,other]);
listeners.reset();assert.equal(parent.children.hidden,true);assert.equal(child.children.hidden,true);
assert.equal(parent.button.attrs['aria-expanded'],'false');
vm.runInContext('updateEmptyOptions();',sandbox);assert.equal(row.hidden,true);assert.equal(section.hidden,true);assert.equal(count.parentElement.hidden,true);
count.textContent='2';vm.runInContext('updateEmptyOptions();',sandbox);assert.equal(row.hidden,false);assert.equal(section.hidden,false);assert.equal(count.parentElement.hidden,false);
count.textContent='0';child.input.checked=true;vm.runInContext('updateEmptyOptions();',sandbox);assert.equal(row.hidden,false);assert.equal(section.hidden,false);assert.equal(count.parentElement.hidden,true);
availableRows=[];vm.runInContext('updateEmptyOptions();',sandbox);assert.equal(section.hidden,true);
availableRows=[row];count.textContent='2';vm.runInContext('updateEmptyOptions();',sandbox);assert.equal(section.hidden,false);
console.log('PASS: parent/child exclusion, multiple children, nested hierarchy, independent branches, restored selections, branch toggles, reset and empty-option recovery.');
