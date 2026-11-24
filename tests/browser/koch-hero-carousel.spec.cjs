const {test, expect} = require('@playwright/test');
const fs = require('node:fs');
const {statePath} = require('./paths.cjs');

const home = () => new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch hero rotates decoratively, wraps and pauses behind the takeover', async ({page}) => {
    await page.clock.install();
    await page.goto(home());
    const hero = page.locator('[data-koch-hero-carousel]');
    const slides = hero.locator('.swiper-slide');
    const activeIndex = () => hero.locator('[data-hero-track]').evaluate(track=>track.swiper.activeIndex);
    const count = await slides.count();
    expect(count).toBeGreaterThan(1);
    await expect(hero.locator('button, a, [tabindex]')).toHaveCount(0);
    await expect(hero.locator('img[fetchpriority="high"]')).toHaveCount(1);
    await expect(hero.locator('picture source[media]')).toHaveCount(count);
    const initial = await hero.boundingBox();

    await page.clock.runFor(6800);
    expect(await activeIndex()).toBe(1);
    expect(await slides.nth(1).evaluate(slide=>slide.style.transitionDuration)).toBe('1100ms');
    await expect.poll(()=>slides.nth(1).locator('img').evaluate(img=>img.complete && img.naturalWidth>0)).toBe(true);
    const toggle = page.locator('[data-takeover-toggle]');
    await toggle.click();
    await page.clock.fastForward(15000);
    expect(await activeIndex()).toBe(1);
    await page.keyboard.press('Escape');
    for (let index=2; index<=count; index++) {
        await page.clock.runFor(6500);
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
