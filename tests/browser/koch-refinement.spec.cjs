const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const home=()=>new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch outline buttons fill left to right with keyboard and reduced-motion support',async({page},testInfo)=>{
    await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(home());
    const button=page.locator('main .btn-outline-primary').first();
    await button.scrollIntoViewIfNeeded();await page.mouse.move(0,0);
    await expect(button).toHaveCSS('background-size','0% 100%');
    if(testInfo.project.name==='desktop')await button.hover();
    else {await page.keyboard.press('Tab');await button.focus();}
    await expect(button).toHaveCSS('background-size','100% 100%');
    await expect(button).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
    expect(await button.evaluate(e=>getComputedStyle(e).backgroundImage)).toContain('linear-gradient');
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(button).toHaveCSS('transition-duration','0s');
    const input=page.locator('.fluentform input.ff-el-form-control').first();await input.focus();
    expect((await input.boundingBox()).height).toBeGreaterThanOrEqual(48);
    await expect(input).toHaveCSS('background-color','rgb(243, 243, 243)');
    await expect(input).toHaveCSS('border-top-color','rgb(18, 128, 107)');
});

test('Koch hamburger animates both original icons and works on narrow and short screens',async({page})=>{
    await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(home());
    const button=page.locator('.koch-menu-toggle');
    for(const [width,height] of [[320,740],[390,844],[768,900],[992,900],[844,390]]){
        await page.setViewportSize({width,height});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        await button.click();await expect(button).toHaveAttribute('aria-expanded','true');
        await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::after').opacity)).toBe('1');
        await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::before').opacity)).toBe('0');
        expect(await button.evaluate(e=>getComputedStyle(e,'::after').backgroundImage)).toContain('close.svg');
        const area=page.locator('[data-koch-area="ondernemingsrecht"]');await area.click();
        await expect(page.locator('[data-koch-panel="ondernemingsrecht"]')).toBeVisible();
        const rect=await button.boundingBox();expect(rect.y).toBeGreaterThanOrEqual(0);expect(rect.y+rect.height).toBeLessThanOrEqual(height);
        await page.keyboard.press('Escape');await expect(button).toBeFocused();
        await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::before').opacity)).toBe('1');
    }
    await page.emulateMedia({reducedMotion:'reduce'});await button.click();
    await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::after').opacity)).toBe('1');
    expect(await button.evaluate(e=>getComputedStyle(e,'::after').transitionDuration)).toBe('0s');
});
