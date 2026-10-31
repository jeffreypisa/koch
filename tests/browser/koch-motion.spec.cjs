const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');

test('Koch motion is finite, interruptible and respects reduced motion live',async({page},testInfo)=>{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const opener=testInfo.project.name==='mobile'?page.locator('[data-takeover-toggle]'):page.locator('[data-takeover-open]');
    const menu=page.locator('[data-koch-menu]');
    await opener.evaluate(el=>el.click());
    expect(await menu.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a instanceof Animation).length)).toBeGreaterThan(0);
    await menu.locator('[data-koch-area="familierecht"]').evaluate(el=>el.click());
    await menu.locator('[data-koch-area="ondernemingsrecht"]').evaluate(el=>el.click());
    await expect(menu).toHaveAttribute('data-active-area','ondernemingsrecht');
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>menu.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await expect(menu.locator('[data-koch-panel="ondernemingsrecht"]')).toBeVisible();
    await page.keyboard.press('Escape');await expect(opener).toBeFocused();
    const group=page.locator('[data-area-tabs]').first();
    await group.getByRole('tab',{name:/Erfrecht/}).click();
    await expect(group.getByRole('tabpanel')).toHaveAttribute('data-area-panel','erfrecht');
    expect(await group.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await page.emulateMedia({reducedMotion:'no-preference'});
    const animations=await group.getByRole('tab',{name:/Familierecht/}).evaluate(el=>{
        el.click();
        return el.closest('[data-area-tabs]').getAnimations({subtree:true}).map(a=>a.effect.getTiming().iterations);
    });
    expect(animations.length).toBeGreaterThan(0);expect(animations.every(n=>n===1)).toBe(true);
    await expect.poll(()=>group.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    expect(errors).toEqual([]);
});
