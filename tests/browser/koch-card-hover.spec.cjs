const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');

test('Koch cards cast a shadow and keep zoom inside the image frame',async({page},testInfo)=>{
    const base=new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long);
    await page.emulateMedia({reducedMotion:'no-preference'});
    for(const [path,selector] of [['/','.koch-location'],['/kennisoverzicht/','.card']]){
        await page.goto(new URL(path,base).href);
        const card=page.locator(selector).first(),frame=card.locator(':scope > .overflow-hidden'),image=frame.locator('img');
        await card.scrollIntoViewIfNeeded();await expect(image).toBeVisible();
        await expect(frame).toHaveCSS('overflow','hidden');
        const before=await card.boundingBox();
        if(testInfo.project.name==='desktop'){
            await card.hover();
            await expect(card.locator('.koch-text-link')).toHaveCSS('color','rgb(18, 128, 107)');
            await expect(card).toHaveCSS('transform',selector==='.koch-location'?'none':'matrix(1, 0, 0, 1, 0, -6)');
            await expect(image).toHaveCSS('transform','matrix(1.035, 0, 0, 1.035, 0, 0)');
            expect(await card.evaluate(el=>getComputedStyle(el).boxShadow)).not.toBe('none');
            const after=await card.boundingBox();expect(after.height).toBeCloseTo(before.height,1);
            await page.emulateMedia({reducedMotion:'reduce'});
            await expect(card).toHaveCSS('transform','none');await expect(image).toHaveCSS('transform','none');
            await page.emulateMedia({reducedMotion:'no-preference'});
        }else{
            await expect(card).toHaveCSS('transform','none');await expect(image).toHaveCSS('transform','none');
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        const link=card.locator('a').first();await link.focus();await expect(link).toBeFocused();
        await expect(card.locator('.koch-text-link')).toHaveCSS('color','rgb(18, 128, 107)');
    }
});
