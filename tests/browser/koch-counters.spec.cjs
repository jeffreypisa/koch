const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const url=path=>new URL(path,JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch counters enter once, retain Dutch notation and finish on reduced motion',async({page})=>{
    await page.setViewportSize({width:page.viewportSize().width,height:400});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(url('/over-ons/'));
    const year=page.locator('[data-koch-count]').nth(1);
    await expect(year).toHaveText('1935');
    const geometry=await page.locator('.section-koch_cijfers').evaluate(section=>{
        const outer=section.querySelector('.container').getBoundingClientRect();
        const items=[...section.querySelectorAll('.koch-facts-values > div')];
        return {
            rail:outer.right,
            divider:items[1].getBoundingClientRect().right,
            borders:items.map(item=>getComputedStyle(item).borderBlockEndWidth),
            gaps:items.map(item=>item.querySelector('dt').getBoundingClientRect().top-item.querySelector('dd').getBoundingClientRect().bottom),
        };
    });
    for(const gap of geometry.gaps)expect(Math.abs(gap)).toBeLessThan(1);
    if(page.viewportSize().width>=768){
        expect(geometry.borders).toEqual(['1px','1px','0px','0px']);
        expect(geometry.divider).toBeCloseTo(geometry.rail,1);
    }else expect(geometry.borders).toEqual(['1px','1px','1px','0px']);
    await year.scrollIntoViewIfNeeded();
    await expect.poll(async()=>{const n=Number(await year.textContent());return n>0&&n<1935;}).toBe(true);
    await expect(year.locator('..').locator('.visually-hidden')).toHaveText('1935');
    await expect(year).toHaveText('1935');
    await page.evaluate(()=>scrollTo(0,0));await year.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);await expect(year).toHaveText('1935');
    const experience=page.locator('[data-koch-count]').nth(2);
    await experience.scrollIntoViewIfNeeded();await page.emulateMedia({reducedMotion:'reduce'});
    await expect(experience).toHaveText('90+');
    await page.goto(url('/rechtsgebieden/familierecht/samenwonen/'));
    await expect(page.locator('[data-koch-count]')).toHaveText(['60%','70.141','3,1','255.250']);
    if(page.viewportSize().width<768) {
        const hero=await page.locator('.koch-page-hero h1').boundingBox();
        const rows=await page.locator('.koch-facts-values > div').evaluateAll(items=>items.map(item=>{
            const {left,right}=item.getBoundingClientRect();
            return {left,right};
        }));
        for(const row of rows) {
            expect(row.left).toBeCloseTo(hero.x,1);
            expect(row.right).toBeCloseTo(hero.x+hero.width,1);
        }
    }
    await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();
    const decimal=page.locator('[data-koch-count]').nth(2);await decimal.scrollIntoViewIfNeeded();
    await expect.poll(async()=>{const n=Number((await decimal.textContent()).replace(',','.'));return n>0&&n<3.1;}).toBe(true);
    await expect(decimal).toHaveText('3,1');
});

test('Koch final figures remain readable without JavaScript',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});
    const page=await context.newPage();await page.goto(url('/over-ons/'));
    await expect(page.locator('[data-koch-count]')).toHaveText(['2','1935','90+','12']);
    await context.close();
});
