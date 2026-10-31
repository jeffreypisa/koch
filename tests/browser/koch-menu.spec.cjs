const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');

test('Koch takeover uses four Figma areas, real subject links and restores focus',async({page},testInfo)=>{
    const fixtureState=JSON.parse(fs.readFileSync(statePath));
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(new URL('/',fixtureState.pages.long).href);
    const mobile=testInfo.project.name==='mobile';
    const opener=mobile?page.getByRole('button',{name:'Menu',exact:true}):page.getByRole('button',{name:'Onze rechtsgebieden',exact:true});
    await opener.click();
    const menu=page.locator('[data-koch-menu]');
    await expect(menu).toHaveAttribute('aria-hidden','false');
    await expect(menu.locator('[data-koch-area]')).toHaveCount(4);
    if(!mobile)await expect(menu.locator('[data-koch-menu-preview]')).toBeVisible();
    const areas={'onroerend-goed':'rgb(21, 175, 151)','familierecht':'rgb(253, 137, 127)','ondernemingsrecht':'rgb(245, 205, 49)','erfrecht':'rgb(18, 128, 107)'};
    for(const [slug,color] of Object.entries(areas)){
        const tile=menu.locator(`[data-koch-area="${slug}"]`);
        await tile.click();
        await expect(tile).toHaveAttribute('aria-pressed','true');
        await expect(tile).toHaveCSS('background-color',color);
        const panel=menu.locator(`[data-koch-panel="${slug}"]`);
        await expect(panel).toBeVisible();
        await expect(menu.locator('[data-koch-panel]:not([hidden])')).toHaveCount(1);
        expect(await panel.locator('a').count()).toBeGreaterThan(2);
        for(const href of await panel.locator('a').evaluateAll(links=>links.map(a=>a.href)))expect(href).toContain(`/${slug}/`);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-hidden','true');
    await expect(opener).toBeFocused();
    expect(await page.locator('main').evaluate(el=>el.inert)).toBe(false);
    await opener.click();
    const first=menu.locator('[data-koch-area]').first();
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(menu.locator('[data-koch-area]').nth(1)).toBeFocused();
    await expect(menu.locator('[data-koch-panel="familierecht"]')).toBeVisible();
    await page.getByRole('button',{name:'Sluiten',exact:true}).click();
    await expect(opener).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(errors).toEqual([]);
});
