const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const {statePath} = require('./paths.cjs');

const home = () => new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch hero reveals individual lines and keeps the photo and actions in place', async ({page}, testInfo) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.addInitScript(() => {
        const animate = Element.prototype.animate;
        Element.prototype.animate = function (...args) {
            const animation = animate.apply(this, args);
            if (this.closest('.koch-home-hero')) animation.pause();
            return animation;
        };
    });
    await page.goto(home());
    const hero = page.locator('.koch-home-hero');
    await expect(hero.locator('.koch-hero-reveal-line').first()).toBeAttached();
    const result = await hero.evaluate(async element => {
        const lines = [...element.querySelectorAll('.koch-hero-reveal-line > span')];
        const delay = line => line.getAnimations()[0].effect.getTiming().delay;
        const animations = element.getAnimations({subtree: true});
        const masks = animations.filter(animation => animation.effect.getKeyframes()[0].clipPath);
        const photo = element.querySelector('.koch-hero-image');
        const visual = photo.querySelector('.koch-hero-image-reveal').firstElementChild;
        const zoom = visual.getAnimations()[0];
        const link = [...element.querySelectorAll('.koch-hero-actions a')].find(item => item.getClientRects().length);
        const geometry = () => [photo, link].map(item => item.getBoundingClientRect().toJSON());
        const glyphs = text => {
            const range = document.createRange();
            range.selectNodeContents(text);
            return [...range.getClientRects()].map(({x,y,width,height}) => [x,y,width,height]);
        };
        const sources = [...element.querySelectorAll('.koch-hero-text.is-revealing')];
        const sourceGlyphs = sources.map(glyphs);
        const before = geometry();
        animations.filter(animation => !lines.includes(animation.effect.target)).forEach(animation => {
            animation.currentTime = 850;
        });
        const motion = {
            delays: lines.map(delay),
            sections: sources.length,
            wrapped: element.querySelector('.lead').querySelectorAll('.koch-hero-reveal-line').length > 1,
            clips: masks.map(animation => animation.effect.getKeyframes()[0].clipPath),
            stationary: JSON.stringify(before) === JSON.stringify(geometry()),
            zoom: new DOMMatrix(getComputedStyle(visual).transform).a,
            zoomFrames: zoom.effect.getKeyframes().map(frame => frame.transform),
        };
        const aligned = lines.every(line => {
            const animation = line.getAnimations()[0];
            const {endTime} = animation.effect.getComputedTiming();
            animation.currentTime = endTime - .01;
            const expected = glyphs(line.closest('[data-hero-reveal-text]').querySelector('.koch-hero-text'));
            const actual = glyphs(line.firstElementChild);
            return actual.length === expected.length && actual.every((box, index) =>
                box.every((value, coordinate) => Math.abs(value - expected[index][coordinate]) < .1));
        });
        lines.forEach(line => line.getAnimations()[0].finish());
        await new Promise(requestAnimationFrame);
        return {...motion, aligned, unchanged: JSON.stringify(sourceGlyphs) === JSON.stringify(sources.map(glyphs))};
    });
    expect(result.sections).toBe(3);
    expect(result.delays.every((delay, index) => index === 0 || delay > result.delays[index - 1])).toBe(true);
    expect(result.clips).toContain('inset(0px 0px 0px 100%)');
    if (testInfo.project.name === 'mobile') expect(result.wrapped).toBe(true);
    else expect(result.clips).toContain('inset(100% 0px 0px)');
    expect(result.stationary).toBe(true);
    expect(result.zoom).toBeGreaterThan(1.01);
    expect(result.zoom).toBeLessThan(1.09);
    expect(result.zoomFrames).toEqual(['scale(1.09)', 'scale(1)']);
    expect(result.aligned).toBe(true);
    expect(result.unchanged).toBe(true);

    await page.emulateMedia({reducedMotion: 'reduce'});
    await expect(hero.locator('.koch-hero-reveal-line')).toHaveCount(0);
    await expect(hero.locator('h1')).toContainText('Mensenwerk op maat');
});

test('Koch hero rotates decoratively, wraps and pauses behind the takeover', async ({page}) => {
    await page.clock.install();
    await page.goto(home());
    const hero = page.locator('[data-koch-hero-carousel]');
    const slides = hero.locator('.swiper-slide');
    const track = hero.locator('[data-hero-track]');
    const activeIndex = () => track.evaluate(element => element.swiper.activeIndex);
    const interval = Number(await track.getAttribute('data-hero-interval'));
    expect(interval).toBeGreaterThanOrEqual(3000);
    expect(interval).toBeLessThanOrEqual(30000);
    const count = await slides.count();
    expect(count).toBeGreaterThan(1);
    await expect(hero.locator('button, a, [tabindex]')).toHaveCount(0);
    await expect(hero.locator('img[fetchpriority="high"]')).toHaveCount(1);
    await expect(hero.locator('picture source[media]')).toHaveCount(count);
    const initial = await hero.boundingBox();

    await page.clock.runFor(interval + 300);
    expect(await activeIndex()).toBe(1);
    expect(await slides.nth(1).evaluate(slide=>slide.style.transitionDuration)).toBe('1100ms');
    await expect.poll(()=>slides.nth(1).locator('img').evaluate(img=>img.complete && img.naturalWidth>0)).toBe(true);
    const toggle = page.locator('[data-takeover-toggle]');
    await toggle.click();
    await page.clock.fastForward(15000);
    expect(await activeIndex()).toBe(1);
    await page.keyboard.press('Escape');
    for (let index=2; index<=count; index++) {
        await page.clock.runFor(interval);
        expect(await activeIndex()).toBe(index % count);
    }
    expect((await hero.boundingBox()).height).toBeCloseTo(initial.height, 1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Koch hero stays still with reduced motion', async ({page}) => {
    await page.clock.install();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(home());
    const track = page.locator('[data-hero-track]');
    await expect(track.locator('.swiper-slide-active')).toHaveCount(1);
    await page.clock.fastForward(22000);
    expect(await track.evaluate(element=>element.swiper.activeIndex)).toBe(0);
    await track.hover();
    await page.mouse.wheel(80,0);
    await expect.poll(()=>track.evaluate(element=>element.swiper.activeIndex)).toBe(1);
    expect(await track.evaluate(element=>element.swiper.params.speed)).toBe(0);
});

test('Koch hero keeps its first photo visible without JavaScript', async ({browser}) => {
    const context = await browser.newContext({javaScriptEnabled:false, ignoreHTTPSErrors:true});
    try {
        const page = await context.newPage();
        await page.goto(home());
        const hero = page.locator('[data-koch-hero-carousel]');
        await expect(hero.locator('.swiper-slide:visible')).toHaveCount(1);
        await expect(hero.locator('.swiper-slide:visible img')).toBeVisible();
    } finally {
        await context.close();
    }
});
