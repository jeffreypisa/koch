const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const {chooseArea}=require('./koch-menu-helpers.cjs');
const home=()=>new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch outline buttons fill left to right with keyboard and reduced-motion support',async({page},testInfo)=>{
    // This scenario renders the crop-heavy temporary component page and navigates three times.
    test.setTimeout(60000);
    await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(home());
    const state=JSON.parse(fs.readFileSync(statePath));
    await page.setExtraHTTPHeaders({'X-Blanco-E2E':state.token});
    await page.goto(state.pages.components);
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
    await page.setExtraHTTPHeaders({});await page.goto(home());
    await page.emulateMedia({reducedMotion:'no-preference'});
    for (const selector of ['.koch-form-copy .ff-btn-submit','.koch-footer-action .btn','.koch-cta-copy .koch-link-arrow']) {
        const control=page.locator(selector).first();
        await expect(control).toHaveCSS('transition-duration','0.28s');
        await expect(control).toHaveCSS('transition-timing-function','cubic-bezier(0.22, 1, 0.36, 1)');
    }
    const input=page.locator('.fluentform input.ff-el-form-control').first();
    await expect(input).toHaveCSS('border-top-color','rgba(0, 0, 0, 0)');
    await input.focus();
    expect((await input.boundingBox()).height).toBeGreaterThanOrEqual(testInfo.project.name==='mobile'?48:42);
    await expect(input).toHaveCSS('background-color','rgb(242, 242, 242)');
    await expect(input).toHaveCSS('border-top-color','rgb(18, 128, 107)');
});

test('Koch form label and focus follow the area and keep invalid fields red',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    for (const [area,color] of [
        ['familierecht','rgb(163, 72, 66)'],
        ['onroerend-goed','rgb(8, 121, 108)'],
        ['erfrecht','rgb(18, 128, 107)'],
        ['ondernemingsrecht','rgb(140, 105, 0)'],
    ]) {
        await page.goto(new URL(`/rechtsgebieden/${area}/`,home()).href);
        const label=page.locator('.koch-form-copy .koch-label').first();
        const areaLabel=page.locator('.koch-portrait-copy .koch-label').first();
        await expect(label).toHaveCSS('color',await areaLabel.evaluate(element=>getComputedStyle(element).color));
        const form=page.locator('.koch-form-copy .fluentform').first();
        const name=form.locator('input.ff-el-form-control').first();
        await name.click();
        await expect(name).toHaveCSS('border-top-color',color);
        await expect(name).not.toHaveCSS('box-shadow','none');
        const message=form.locator('textarea.ff-el-form-control').first();
        await message.focus();
        await expect(message).toHaveCSS('border-top-color',color);
        await message.evaluate(field=>field.setAttribute('aria-invalid','true'));
        await expect(message).toHaveCSS('border-top-color','rgb(200, 58, 58)');
        await expect(message).not.toHaveCSS('box-shadow','none');
    }
    await page.goto(new URL('/contact/',home()).href);
    await expect(page.locator('.koch-form-copy .koch-label')).toHaveCSS('color','rgb(80, 84, 86)');
});

test('Koch automatic form button style keeps location buttons subtle and contact filled',async({page})=>{
    for (const [path,background] of [
        ['/contact/utrecht/','rgba(0, 0, 0, 0)'],
        ['/contact/maarssen/','rgba(0, 0, 0, 0)'],
        ['/contact/','rgb(94, 98, 100)'],
    ]){
        await page.goto(new URL(path,home()).href);
        const submit=page.locator('.koch-form-copy .fluentform .ff-btn-submit');
        await expect(submit).toHaveAttribute('type','submit');
        await expect(submit).toHaveCSS('background-color',background);
    }
});

test('Koch hamburger animates both original icons and works on narrow and short screens',async({page})=>{
    // Five complete open/close/focus cycles across viewport changes share one test budget.
    test.setTimeout(60000);
    await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(home());
    const button=page.locator('.koch-menu-toggle');
    for(const [width,height] of [[320,740],[390,844],[768,900],[992,900],[844,390]]){
        await page.setViewportSize({width,height});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        await button.click();await expect(button).toHaveAttribute('aria-expanded','true');
        await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::after').opacity)).toBe('1');
        await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::before').opacity)).toBe('0');
        expect(await button.evaluate(e=>getComputedStyle(e,'::after').backgroundImage)).toContain('close.svg');
        if(width>=768&&width<992)await page.locator('[data-koch-menu-reset]').click();
        await chooseArea(page.locator('[data-koch-menu]'),'ondernemingsrecht');
        await expect(page.locator('[data-koch-panel="ondernemingsrecht"]')).toBeVisible();
        const rect=await button.boundingBox();expect(rect.y).toBeGreaterThanOrEqual(0);expect(rect.y+rect.height).toBeLessThanOrEqual(height);
        await page.keyboard.press('Escape');await expect(button).toBeFocused();
        await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::before').opacity)).toBe('1');
    }
    await page.emulateMedia({reducedMotion:'reduce'});await button.click();
    await expect.poll(()=>button.evaluate(e=>getComputedStyle(e,'::after').opacity)).toBe('1');
    expect(await button.evaluate(e=>getComputedStyle(e,'::after').transitionDuration)).toBe('0s');
});
