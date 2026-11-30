// Isolated behavior checks; no browser automation.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('assets/js/scripts/bars.js', 'utf8').replace(/^import .*;$/m, '').replace('export function bars', 'function bars');
const swipe = fs.readFileSync('assets/js/plugins/horizontalSwipe.js', 'utf8').replace(/^export /gm, '');
function fixture({ automatic = true, reduced = false, count = 2 } = {}) {
    const listeners = {};
    const buttons = {};
    for (const name of ['prev', 'next', 'pause']) buttons[name] = {
        hidden: true, dataset: { playLabel: 'Afspelen', pauseLabel: 'Pauzeren' }, attrs: {},
        setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, fn) { this[k] = fn; }
    };
    const inner = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, fn) { this[k] = fn; } };
    const element = {
        dataset: { autoplay: automatic ? '1' : '0', interval: '5000' },
        querySelectorAll: () => Array(count).fill({}),
        querySelector: selector => selector === '.carousel-inner' ? inner : buttons[selector.match(/bar-(\w+)/)[1]],
        addEventListener(k, fn) { listeners[k] = fn; }, contains: target => target === buttons.pause
    };
    const motion = { matches: reduced, addEventListener(k, fn) { this[k] = fn; } };
    const document = { hidden: false, querySelectorAll: () => [element], addEventListener(k, fn) { this[k] = fn; } };
    let slider;
    class Carousel {
        constructor(el, config) { this.config = config; slider = this; this.playing = false; this.previous = 0; this.nextCount = 0; }
        cycle() { this.playing = true; } pause() { this.playing = false; } prev() { this.previous++; } next() { this.nextCount++; }
    }
    vm.runInNewContext(swipe + '\n' + source + '\nbars();', { document, window: { bootstrap: { Carousel }, matchMedia: () => motion } });
    return { slider, listeners, buttons, inner, motion, document };
}
const f = fixture();
assert.equal(f.slider.playing, true);
assert.equal(f.inner.attrs['aria-live'], 'off');
f.listeners.mouseenter(); assert.equal(f.slider.playing, false);
f.listeners.mouseleave(); assert.equal(f.slider.playing, true);
f.listeners.focusin(); assert.equal(f.slider.playing, false);
f.listeners.focusout({ relatedTarget: f.buttons.pause }); assert.equal(f.slider.playing, false);
f.listeners.focusout({ relatedTarget: null }); assert.equal(f.slider.playing, true);
f.buttons.pause.click(); assert.equal(f.slider.playing, false);
assert.equal(f.buttons.pause.attrs['aria-pressed'], 'true');
f.listeners.mouseenter(); f.listeners.mouseleave(); assert.equal(f.slider.playing, false);
f.buttons.pause.click(); assert.equal(f.slider.playing, true);
f.buttons.next.click(); assert.equal(f.slider.nextCount, 1); assert.equal(f.slider.playing, false);
f.buttons.prev.click(); assert.equal(f.slider.previous, 1);
f.buttons.pause.click(); assert.equal(f.slider.playing, true);
f.document.hidden = true; f.document.visibilitychange(); assert.equal(f.slider.playing, false);
f.document.hidden = false; f.document.visibilitychange(); assert.equal(f.slider.playing, true);
f.motion.matches = true; f.motion.change(); assert.equal(f.slider.playing, false); assert.equal(f.buttons.pause.hidden, true);
assert.equal(f.inner.attrs['aria-live'], 'polite');
assert.equal(fixture({ reduced: true }).slider.playing, false);
assert.equal(fixture({ automatic: false }).slider.playing, false);
assert.equal(fixture({ automatic: false }).buttons.pause.hidden, true);
assert.equal(fixture({ count: 1 }).slider, undefined);
const swipeFixture = fixture();
const wheel = (timeStamp, deltaX, deltaY) => {
    const event = { timeStamp, deltaX, deltaY, deltaMode: 0, cancelable: true, preventDefault() { this.defaultPrevented = true; } };
    swipeFixture.inner.wheel(event);
    return event.defaultPrevented;
};
assert.equal(wheel(100, 0, 60), undefined);
assert.equal(wheel(110, 12, 3), true);
assert.equal(wheel(120, 18, 3), true);
assert.equal(wheel(130, 50, 3), true);
assert.equal(swipeFixture.slider.nextCount, 1);
assert.equal(swipeFixture.slider.playing, false);
assert.equal(wheel(400, -40, 3), true);
assert.equal(swipeFixture.slider.previous, 1);
console.log('PASS: topbar manual controls, autoplay, persistent pause, focus, hover, visibility and reduced-motion behavior.');
