const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const home=()=>new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch area tabs switch all content, stay full width and never clip links',async({page},testInfo)=>{
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(home());
    const url=page.url();
    const group=page.locator('[data-area-tabs]').first();
    await expect(group.getByRole('tab')).toHaveCount(4);
    await expect(group.getByRole('tab',{selected:true})).toHaveText(/Onroerend goed/);
    const colors={'familierecht':'#fd897f','onroerend-goed':'#15af97','erfrecht':'#12806b','ondernemingsrecht':'#f5cd31'};
    const photos=new Set();
    for(const width of testInfo.project.name==='desktop'?[1920,1440,992,768]:[390]){
        await page.setViewportSize({width,height:1000});
        for(const [slug,color] of Object.entries(colors)){
            await group.locator(`[data-area-tab="${slug}"]`).click();
            const panel=group.getByRole('tabpanel');
            await expect(panel).toHaveCount(1);
            await expect(panel).toHaveAttribute('data-area-panel',slug);
            const image=panel.locator('.koch-area-feature-image img');
            await image.scrollIntoViewIfNeeded();
            await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
            photos.add(await image.getAttribute('src'));
            const geometry=await panel.evaluate(el=>{
                const r=el.getBoundingClientRect(),copy=el.querySelector('.koch-area-feature-copy'),c=copy.getBoundingClientRect();
                const inside=[...copy.querySelectorAll('h2,p,a,img')].every(child=>{const b=child.getBoundingClientRect();return b.top>=c.top-1&&b.bottom<=c.bottom+1&&b.left>=c.left-1&&b.right<=c.right+1;});
                return {left:r.left,right:r.right,width:innerWidth,inside,color:getComputedStyle(copy).getPropertyValue('--koch-accent').trim(),overflow:document.documentElement.scrollWidth>innerWidth};
            });
            expect(geometry.left).toBe(0);expect(geometry.right).toBe(geometry.width);
            expect(geometry.inside).toBe(true);expect(geometry.overflow).toBe(false);expect(geometry.color).toBe(color);
            for(const href of await panel.locator('a').evaluateAll(es=>es.map(e=>e.href)))expect(href).toContain(`/${slug}/`);
            expect(page.url()).toBe(url);
        }
    }
    expect(photos.size).toBe(4);
    const tab=group.getByRole('tab',{selected:true});await tab.focus();await page.keyboard.press('Home');
    await expect(group.getByRole('tab',{selected:true})).toHaveText(/Familierecht/);
    await page.keyboard.press('ArrowRight');await expect(group.getByRole('tab',{selected:true})).toHaveText(/Onroerend goed/);
    await page.keyboard.press('End');await expect(group.getByRole('tab',{selected:true})).toHaveText(/Ondernemingsrecht/);
    expect(errors).toEqual([]);
});

test('Koch areas remain readable and anchor navigation works without JavaScript',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});
    try {
        const page=await context.newPage();await page.goto(home());
        const group=page.locator('[data-area-tabs]').first();
        await expect(group.locator('[data-area-panel]:visible')).toHaveCount(4);
        await group.locator('[data-area-tab="erfrecht"]').click();
        expect(page.url()).toContain('panel-erfrecht');
        await expect(group.locator('[data-area-panel="erfrecht"] .koch-text-link')).toBeVisible();
    }finally{await context.close();}
});
