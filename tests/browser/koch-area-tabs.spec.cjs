const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const home=()=>new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;
const subjectLinks=panel=>panel.locator('li > a').evaluateAll(links=>links.map(link=>[
    link.textContent.trim(),link.href,link.target,
]));
const takeoverPanel=(page,slug)=>page.locator(`[data-koch-panel="${slug}"]`);

test('Koch area tabs switch all content, stay full width and never clip links',async({page},testInfo)=>{
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(home());
    const menuOrder=await page.locator('[data-koch-area]').evaluateAll(items=>items.map(item=>item.dataset.kochArea));
    const group=page.locator('[data-area-tabs]').first();
    expect(await group.locator('[data-area-tab]').evaluateAll(items=>items.map(item=>item.dataset.areaTab))).toEqual(menuOrder);
    expect(await group.locator('[data-area-mobile-open]').evaluateAll(items=>items.map(item=>item.dataset.areaMobileOpen))).toEqual(menuOrder);
    await expect(group).toHaveAttribute('data-default-area',menuOrder[0]);
    if(testInfo.project.name==='mobile') {
        const menu=page.locator('[data-area-mobile]');
        await expect(menu).toBeVisible();
        await expect(menu.locator('[data-area-mobile-open]')).toHaveCount(4);
        for (const width of [320, 375, 600, 767]) {
            await page.setViewportSize({width,height:844});
            const selectors=['.koch-hero-copy h1','.koch-circle-copy h2','.koch-banner-copy h2','.section-koch_locaties .section-intro','.koch-location','.koch-form-content'];
            const heroX=await page.locator(selectors[0]).first().evaluate(el=>el.getBoundingClientRect().left);
            for (const selector of selectors.slice(1)) {
                const x=await page.locator(selector).first().evaluate(el=>el.getBoundingClientRect().left);
                expect(x,`${selector} at ${width}px`).toBeCloseTo(heroX,0);
            }
            expect((await menu.boundingBox()).x).toBeLessThan(heroX);
            const firstIcon=menu.locator('.koch-mobile-area-icon').first();
            expect((await firstIcon.boundingBox()).x).toBeCloseTo(heroX,0);
            expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        }
        await page.setViewportSize({width:390,height:844});
        for(const slug of ['onroerend-goed','familierecht','ondernemingsrecht','erfrecht']) {
            const opener=menu.locator(`[data-area-mobile-open="${slug}"]`);
            await opener.click();
            const panel=menu.locator(`[data-area-mobile-panel="${slug}"]`);
            await expect(panel).toBeVisible();
            const heading=panel.locator('.koch-mobile-area-heading');
            const headingColor=await heading.evaluate(el=>getComputedStyle(el).color);
            expect(headingColor).toBe(['onroerend-goed','erfrecht'].includes(slug)
                ? 'rgb(255, 255, 255)' : 'rgb(80, 84, 86)');
            await expect(heading.locator('.koch-mobile-area-icon')).toHaveCSS('background-color',headingColor);
            await expect(heading.locator('.koch-mobile-area-chevron')).toHaveCSS('background-color',headingColor);
            await expect(panel.locator('li a .koch-mobile-area-chevron').first()).toHaveCSS('mask-image',/koch-mobile-subject-chevron\.svg/);
            await expect(menu.locator('[data-area-mobile-list]')).toBeHidden();
            await expect(heading).toHaveAttribute('href',new RegExp(`/${slug}/$`));
            expect(await subjectLinks(panel)).toEqual(await subjectLinks(takeoverPanel(page,slug)));
            await panel.getByRole('button',{name:'Terug'}).click();
            await expect(opener).toBeFocused();await expect(menu.locator('[data-area-mobile-list]')).toBeVisible();
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        expect(errors).toEqual([]);return;
    }
    const url=page.url();
    await expect(group.getByRole('tab')).toHaveCount(4);
    await expect(group.getByRole('tab',{selected:true})).toHaveAttribute('data-area-tab',menuOrder[0]);
    const tablist=group.getByRole('tablist');
    const selected=group.getByRole('tab',{selected:true});
    const selectedLabel=selected.locator('.koch-area-tab-label');
    const unselected=group.locator(`[data-area-tab="${menuOrder[1]}"]`);
    await expect(unselected).toHaveCSS('background-size','100% 0px');
    await unselected.hover();
    await expect(unselected).toHaveCSS('background-position','50% 100%');
    await expect(unselected).toHaveCSS('background-size','100% 100%');
    await expect(unselected).toHaveAttribute('aria-selected','false');
    await selected.hover();
    await expect(unselected).toHaveCSS('background-size','100% 0px');
    await expect(selected).toHaveCSS('background-size','100% 100%');
    await expect(selectedLabel).toHaveCSS('background-image','none');
    await page.mouse.move(0,0);
    await page.keyboard.press('Tab');
    await selected.focus();
    await expect(selected).toHaveCSS('outline-style','solid');
    await expect(selectedLabel).toHaveCSS('background-image','none');
    for (const width of [768, 779, 991, 992, 1440]) {
        await page.setViewportSize({width,height:1000});
        const misaligned=await group.getByRole('tab').evaluateAll(tabs=>tabs.filter(tab=>{
            const box=tab.getBoundingClientRect();
            const label=tab.querySelector('.koch-area-tab-label').getBoundingClientRect();
            return tab.querySelector('[aria-hidden="true"]') || label.left<box.left || label.right>box.right
                || Math.abs((label.left+label.right)-(box.left+box.right))>1;
        }).map(tab=>tab.getAttribute('data-area-tab')));
        expect(misaligned,`Tabs at ${width}px`).toEqual([]);
    }
    await tablist.evaluate(el=>window.scrollBy({top:el.getBoundingClientRect().top-150,behavior:'instant'}));
    await group.getByRole('tab',{selected:true}).click();
    await expect.poll(()=>tablist.evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThanOrEqual(1);
    const colors={'familierecht':'#fd897f','onroerend-goed':'#15af97','erfrecht':'#12806b','ondernemingsrecht':'#f5cd31'};
    const photos=new Set();
    for(const width of testInfo.project.name==='desktop'?[1920,1440,992,768]:[390]){
        await page.setViewportSize({width,height:1000});
        for(const [slug,color] of Object.entries(colors)){
            await group.locator(`[data-area-tab="${slug}"]`).click();
            const panel=group.getByRole('tabpanel');
            await expect(panel).toHaveCount(1);
            await expect(panel).toHaveAttribute('data-area-panel',slug);
            if (slug==='familierecht' || slug==='ondernemingsrecht') {
                const rail=await panel.evaluate(el=>getComputedStyle(el,'::after').borderLeftColor);
                expect(rail).toBe('rgb(80, 84, 86)');
            }
            const image=panel.locator('.koch-area-feature-image img');
            if(width>=992)await image.scrollIntoViewIfNeeded();
            else await expect(image).toBeHidden();
            await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
            photos.add(await image.getAttribute('src'));
            const geometry=await panel.evaluate(el=>{
                const r=el.getBoundingClientRect(),copy=el.querySelector('.koch-area-feature-copy'),c=copy.getBoundingClientRect();
                const inside=[...copy.querySelectorAll('h2,p,a,img')].filter(child=>child.getClientRects().length).every(child=>{const b=child.getBoundingClientRect();return b.top>=c.top-1&&b.bottom<=c.bottom+1&&b.left>=c.left-1&&b.right<=c.right+1;});
                return {left:r.left,right:r.right,width:innerWidth,inside,color:getComputedStyle(copy).getPropertyValue('--koch-accent').trim(),overflow:document.documentElement.scrollWidth>innerWidth};
            });
            expect(geometry.left).toBe(0);expect(geometry.right).toBe(geometry.width);
            expect(geometry.inside).toBe(true);expect(geometry.overflow).toBe(false);expect(geometry.color).toBe(color);
            expect(await subjectLinks(panel)).toEqual(await subjectLinks(takeoverPanel(page,slug)));
            expect(page.url()).toBe(url);
        }
    }
    expect(photos.size).toBe(4);
    const tab=group.getByRole('tab',{selected:true});await tab.focus();await page.keyboard.press('Home');
    await expect(group.getByRole('tab',{selected:true})).toHaveAttribute('data-area-tab',menuOrder[0]);
    await page.keyboard.press('ArrowRight');await expect(group.getByRole('tab',{selected:true})).toHaveAttribute('data-area-tab',menuOrder[1]);
    await page.keyboard.press('End');await expect(group.getByRole('tab',{selected:true})).toHaveAttribute('data-area-tab',menuOrder.at(-1));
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
