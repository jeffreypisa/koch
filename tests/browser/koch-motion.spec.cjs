const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const {chooseArea}=require('./koch-menu-helpers.cjs');

test('takeover tiles stay in place while complete subject rows fade in', async ({page}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'The four-tile grid is a desktop menu state.');
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.goto(new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const animation = await page.locator('[data-takeover-open="areas"]').evaluate(opener => {
        opener.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
        const menu = document.querySelector('[data-koch-menu]');
        const effect = element => {
            const animation = element.getAnimations()[0];
            return animation && {
                delay: animation.effect.getTiming().delay,
                moves: animation.effect.getKeyframes().some(frame => 'transform' in frame),
            };
        };
        const content = menu.querySelector('.koch-takeover-content');
        const tiles = [...menu.querySelectorAll('.koch-menu-area')].map(tile => ({
            frame: Boolean(effect(tile)),
            parts: [...tile.children].map(effect),
        }));
        menu.querySelector('[data-koch-area="erfrecht"]').focus();
        const panel = menu.querySelector('[data-koch-panel="erfrecht"]');
        const rows = [...panel.querySelectorAll('a')].map(row => {
            const rowEffect = row.getAnimations()[0].effect;
            return { delay: rowEffect.getTiming().delay, duration: rowEffect.getTiming().duration, start: rowEffect.getKeyframes()[0].opacity };
        });
        const animatedHitAreas = [...panel.querySelectorAll('a, li')].some(row => effect(row)?.moves);
        return {
            contentTransform: getComputedStyle(content).transform,
            tiles,
            rows,
            animatedHitAreas,
        };
    });
    expect(animation.contentTransform).toBe('none');
    expect(animation.tiles).toHaveLength(4);
    animation.tiles.forEach((tile, index) => {
        expect(tile.frame).toBe(false);
        expect(tile.parts).toEqual(Array(2).fill({delay: 35 + index * 55, moves: false}));
    });
    expect(animation.rows.length).toBeGreaterThan(1);
    animation.rows.forEach((row, index) => {
        expect(row).toEqual({delay: index * 95, duration: 760, start: '0.08'});
    });
    expect(animation.animatedHitAreas).toBe(false);

    const menu=page.locator('[data-koch-menu]');
    const tile=menu.locator('[data-koch-area="onroerend-goed"]');
    const text=tile.locator('span').last();
    const initialTop=(await text.boundingBox()).y;
    await tile.hover();
    await expect(menu).toHaveAttribute('data-active-area','onroerend-goed');
    const labels=menu.locator('[data-koch-panel="onroerend-goed"] a');
    const hoveredRows=await labels.evaluateAll(elements=>elements.map(label=>{
        const effect=label.getAnimations()[0].effect;
        return {delay:effect.getTiming().delay,duration:effect.getTiming().duration,start:effect.getKeyframes()[0].opacity};
    }));
    expect(hoveredRows.length).toBeGreaterThan(1);
    hoveredRows.forEach((row,index)=>{
        expect(row).toEqual({delay:index*95,duration:760,start:'0.08'});
    });
    await expect(tile.locator('.koch-menu-area-icon')).toHaveCSS('transform','matrix(1, 0, 0, 1, 0, -4)');
    expect((await text.boundingBox()).y).toBeCloseTo(initialTop,1);
});

test('takeover icons follow the color of their labels', async ({page}, testInfo) => {
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const mobile = testInfo.project.name === 'mobile';
    await page.locator(mobile ? '[data-takeover-toggle]' : '[data-takeover-open="areas"]').click();
    const menu = page.locator('[data-koch-menu]');
    if (mobile) await menu.locator('[data-koch-menu-reset]').click();

    const tile = menu.locator('[data-koch-area="familierecht"]');
    const icon = tile.locator('.koch-menu-area-icon');
    await expect(icon).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(icon).toHaveCSS('mask-image', /familierecht\.svg/);
    await tile.click();
    if (mobile) {
        const arrow = await menu.locator('[data-koch-panel="familierecht"] .koch-menu-overview').evaluate(link => ({
            foreground: getComputedStyle(link).color,
            arrow: getComputedStyle(link, '::after').backgroundColor,
        }));
        expect(arrow.arrow).toBe(arrow.foreground);
    } else {
        await expect(tile).toHaveCSS('color', 'rgb(59, 63, 64)');
        await expect(icon).toHaveCSS('background-color', 'rgb(59, 63, 64)');
    }
});

test('Koch motion is finite, interruptible and respects reduced motion live',async({page},testInfo)=>{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const opener=testInfo.project.name==='mobile'?page.locator('[data-takeover-toggle]'):page.locator('[data-takeover-open="areas"]');
    const menu=page.locator('[data-koch-menu]');
    await opener.evaluate(el=>el.click());
    expect(await menu.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a instanceof Animation).length)).toBeGreaterThan(0);
    await chooseArea(menu,'familierecht');
    await chooseArea(menu,'ondernemingsrecht');
    await expect(menu).toHaveAttribute('data-active-area','ondernemingsrecht');
    expect(await menu.locator('[data-koch-panel="familierecht"]').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>menu.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await expect(menu.locator('[data-koch-panel="ondernemingsrecht"]')).toBeVisible();
    await page.keyboard.press('Escape');await expect(opener).toBeFocused();
    const group=page.locator('[data-area-tabs]').first();
    if(testInfo.project.name==='mobile') {
        const mobile=group.locator('[data-area-mobile]');
        await mobile.locator('[data-area-mobile-open="erfrecht"]').click();
        expect(await mobile.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
        await mobile.getByRole('button',{name:'Terug'}).click();
        await page.emulateMedia({reducedMotion:'no-preference'});
        await mobile.locator('[data-area-mobile-open="familierecht"]').click();
        await expect.poll(()=>mobile.evaluate(el=>el.getAnimations({subtree:true}).length)).toBeGreaterThan(0);
        await expect.poll(()=>mobile.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
        expect(errors).toEqual([]);return;
    }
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

test('Koch strip content fades as one group, once, and yields immediately to focus',async({page,isMobile})=>{
    const home=new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    if(isMobile)await page.setViewportSize({width:390,height:740});
    await page.goto(home);
    const content=page.locator('.section-koch_quote [data-koch-section-fade]').first();
    await expect(content).toHaveCount(1);
    await expect.poll(()=>content.evaluate(el=>el.getAnimations()[0]?.playState)).toBe('paused');
    await expect(content).toHaveCSS('opacity','0.06');
    await content.scrollIntoViewIfNeeded();
    await expect.poll(()=>content.evaluate(el=>el.getAnimations()[0]?.playState)).toBe('running');
    const fade=await content.evaluate(el=>{
        const animation=el.getAnimations()[0];animation.pause();animation.currentTime=160;
        const frames=animation.effect.getKeyframes();
        return {frames:frames.map(f=>f.opacity),start:frames[0],duration:animation.effect.getTiming().duration,opacity:Number(getComputedStyle(el).opacity),childAnimations:el.querySelector('.koch-circle-copy').getAnimations().length,lineOpacity:getComputedStyle(el.closest('.section'),'::after').opacity};
    });
    expect(fade.frames).toEqual(['0.06','1']);expect(fade.opacity).toBeGreaterThan(.06);expect(fade.opacity).toBeLessThan(.25);expect(fade.childAnimations).toBe(0);expect(fade.lineOpacity).toBe('1');
    expect(fade.start).toMatchObject({transform:'translateY(44px)'});
    expect(fade.duration).toBe(1050);
    await content.getByRole('link',{name:'Leer ons kennen',exact:true}).focus();
    await expect(content).toHaveCSS('opacity','1');
    await page.evaluate(()=>scrollTo(0,0));await content.scrollIntoViewIfNeeded();
    expect(await content.evaluate(el=>el.getAnimations().length)).toBe(0);
    await page.emulateMedia({reducedMotion:'reduce'});await page.goto(home);
    await page.locator('.section-koch_quote [data-koch-section-fade]').first().scrollIntoViewIfNeeded();
    expect(await page.locator('.section-koch_quote [data-koch-section-fade]').first().evaluate(el=>({opacity:getComputedStyle(el).opacity,count:el.getAnimations().length}))).toEqual({opacity:'1',count:0});
});

test('Koch FAQ rows and the entire form fade while the footer stays static',async({page})=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/rechtsgebieden/onroerend-goed/woning-kopen/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const faq=page.locator('.koch-faq-item').first();
    const form=page.locator('.koch-form-content').first();
    await expect(faq).toHaveAttribute('data-koch-section-fade','');
    await expect(form).toHaveAttribute('data-koch-section-fade','');
    await expect(page.locator('.koch-footer [data-koch-section-fade]')).toHaveCount(0);
    for(const block of [faq,form]){
        await expect(block).toHaveCSS('opacity','0.06');
        await expect(block.locator('[data-koch-section-fade]')).toHaveCount(0);
    }
    for(const block of [faq,form]){
        await block.scrollIntoViewIfNeeded();
        await expect(block).toHaveCSS('opacity','1');
    }
});

test('Koch office and history cards reveal as a single block',async({page})=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/over-ons/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    for(const selector of ['.swiper-slide-active .koch-history-card','.koch-location']){
        const card=page.locator(selector).first();
        await expect(card).toHaveAttribute('data-koch-section-fade','');
        await expect(card.locator('[data-koch-section-fade]')).toHaveCount(0);
        await expect(card).toHaveCSS('opacity','0.06');
        await card.scrollIntoViewIfNeeded();
        await expect(card).toHaveCSS('opacity','1');
    }
});

test('Koch About uses the hero fade and draws the Contactgegevens underline',async({page},testInfo)=>{
    test.skip(testInfo.project.name!=='desktop','Uses the desktop menu preview');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    await page.locator('[data-takeover-open="about"]').click();
    const menu=page.locator('[data-koch-menu]');
    const current=menu.locator('[data-koch-preview-current] img');
    await expect(current).toBeVisible();
    const first=await current.getAttribute('src');
    const contact=menu.getByRole('link',{name:'Contactgegevens',exact:true});
    await contact.hover();
    await expect(contact).toHaveCSS('background-size','100% 2px');
    await expect(current).not.toHaveAttribute('src',first);
    const timing=await menu.locator('[data-koch-menu-preview]').evaluate(preview=>({
        fade:preview.querySelector('.koch-menu-preview-outgoing')?.getAnimations()[0]?.effect.getTiming().duration,
        zoom:preview.querySelector('[data-koch-preview-current] img').getAnimations()[0]?.effect.getTiming().duration,
    }));
    expect(timing).toEqual({fade:1100,zoom:1650});
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(menu.locator('.koch-menu-preview-outgoing')).toHaveCount(0);
});


test('Koch tab content rises in a staggered sequence and rapid switches cancel the old panel',async({page},testInfo)=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const group=page.locator('[data-area-tabs]').first();
    await group.scrollIntoViewIfNeeded();
    if(testInfo.project.name==='mobile') {
        const mobile=group.locator('[data-area-mobile]');
        await mobile.locator('[data-area-mobile-open="onroerend-goed"]').click();
        const panel=mobile.locator('[data-area-mobile-panel="onroerend-goed"]');
        await expect(panel).toBeVisible();
        await page.emulateMedia({reducedMotion:'reduce'});
        await expect.poll(()=>mobile.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
        await panel.getByRole('button',{name:'Terug'}).click();
        await expect(mobile.locator('[data-area-mobile-open="onroerend-goed"]')).toBeFocused();return;
    }
    const sequence=await group.getByRole('tab',{name:/Erfrecht/}).evaluate(tab=>{
        tab.click();
        const panel=tab.closest('[data-area-tabs]').querySelector('.tab-pane.active');
        const inspect=selector=>[...panel.querySelectorAll(selector)].map(el=>{
            const animation=el.getAnimations()[0];
            return {delay:animation.effect.getTiming().delay,duration:animation.effect.getTiming().duration,frames:animation.effect.getKeyframes().map(f=>({opacity:f.opacity,transform:f.transform}))};
        });
        return {intro:inspect('.koch-area-feature-copy > div > *'),links:inspect('.koch-area-feature-copy li'),parent:panel.querySelector('.koch-area-feature-copy > div').getAnimations().length};
    });
    expect(sequence.intro.map(a=>a.delay)).toEqual([0,90,180,270]);
    expect(sequence.parent).toBe(0);
    expect(sequence.links.length).toBeGreaterThan(1);
    sequence.links.forEach((animation,index)=>{
        expect(animation.delay).toBe(200+95*index);
        expect(animation.duration).toBe(760);
        expect(animation.frames[0]).toEqual({opacity:'0.08',transform:'translateY(36px)'});
        expect(animation.frames[1]).toEqual({opacity:'1',transform:'translateY(0px)'});
    });
    await group.getByRole('tab',{name:/Familierecht/}).evaluate(el=>el.click());
    const stale=await group.locator('[data-area-panel="erfrecht"]').evaluate(el=>el.getAnimations({subtree:true}).length);
    expect(stale).toBe(0);
    const link=group.locator('.tab-pane.active li a').first();await link.focus();
    expect(await link.evaluate(el=>el.parentElement.getAnimations().length)).toBe(0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>group.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    await expect(link).toBeVisible();
    await page.emulateMedia({reducedMotion:'no-preference'});
    await group.getByRole('tab',{name:/Onroerend goed/}).evaluate(el=>el.click());
    await expect.poll(()=>group.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
