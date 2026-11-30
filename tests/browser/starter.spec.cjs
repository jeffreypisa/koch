const {test,expect,open}=require('./fixtures.cjs');

for(const mode of ['mega_dropdown','normal','takeover']) {
    test(`menu ${mode}: open, keyboard, close and focus`,async({page,fixtureState,isMobile})=>{
        await open(page,fixtureState,'long',{menu:mode,interaction:'click'});
        if(mode==='takeover') {
            const toggle=page.locator('[data-takeover-toggle]');
            await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');
            await expect(page.locator('[data-takeover-menu]')).toHaveAttribute('aria-hidden','false');
            await expect.poll(()=>page.locator('[data-takeover-menu]').evaluate(e=>getComputedStyle(e).opacity)).toBe('1');
            await page.locator('header.header a:visible').first().focus();
            await page.keyboard.press('Shift+Tab');
            await expect(page.locator('[data-takeover-menu] a').last()).toBeFocused();
            await page.keyboard.press('Escape');await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(toggle).toBeFocused();
        } else if(isMobile) {
            const toggle=page.locator('#mobilemenubtn');await toggle.click();
            await expect(toggle).toHaveAttribute('aria-expanded','true');
            const menu=page.locator('#mobilemenu');
            await menu.getByRole('button',{name:'Open submenu van Browser parent',exact:true}).click();
            const panel=menu.locator('[data-menu-panel].is-active');
            await expect(panel.getByRole('link',{name:'Browser child A',exact:true})).toBeVisible();
            await panel.getByRole('button',{name:'Terug',exact:true}).click();
            await expect(menu.locator('#submenu-root')).toHaveClass(/is-active/);
            await page.keyboard.press('Escape');await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(toggle).toBeFocused();
        } else {
            const trigger=mode==='mega_dropdown'?page.locator('[data-dropdown-trigger]').first():page.locator('.primary-navigation [data-bs-toggle="dropdown"]').first();
            await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true');
            await page.keyboard.press('Escape');await expect(trigger).toHaveAttribute('aria-expanded','false');
            await trigger.focus();await page.keyboard.press('ArrowDown');
            await expect(trigger).toHaveAttribute('aria-expanded','true');
            const panel=mode==='mega_dropdown'?page.locator('[data-dropdown-panel]').first():page.locator('.primary-navigation .dropdown-menu').first();
            await expect(panel.getByRole('link',{name:'Browser child A',exact:true})).toBeFocused();
            await page.keyboard.press('Escape');await expect(trigger).toHaveAttribute('aria-expanded','false');await expect(trigger).toBeFocused();
            await open(page,fixtureState,'long',{menu:mode,interaction:'hover'});
            await trigger.hover();await expect(trigger).toHaveAttribute('aria-expanded','true');
            await page.mouse.move(5,900);await expect(trigger).toHaveAttribute('aria-expanded','false');
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    });
}

for(const mode of ['static','fixed','reveal']) {
    test(`header ${mode}: scrolling and empty-page footer`,async({page,fixtureState,isMobile})=>{
        await open(page,fixtureState,'long',{scroll:mode});
        const header=page.locator('header.header');await expect(header).toHaveAttribute('data-scroll-mode',mode);
        await page.evaluate(()=>window.scrollTo(0,700));
        if(mode==='static') await expect.poll(()=>header.evaluate(e=>e.getBoundingClientRect().bottom)).toBeLessThan(0);
        else if(mode==='reveal' && isMobile) {
            await expect(page.locator('body')).toHaveClass(/mobile-menu-button-sticky/);
            await expect(page.locator('#mobilemenubtn')).toBeInViewport();
        } else {
            await expect(page.locator('body')).toHaveClass(/header-sticky-active/);
            await page.evaluate(()=>window.scrollTo(0,650));
            await expect.poll(()=>header.evaluate(e=>e.getBoundingClientRect().top)).toBeGreaterThanOrEqual(-1);
        }
        await open(page,fixtureState,'empty',{scroll:mode});
        const geometry=await page.evaluate(()=>{
            const {scrollHeight,scrollWidth}=document.documentElement;
            window.scrollTo(0,scrollHeight);
            return {
                bottom:document.querySelector('footer').getBoundingClientRect().bottom + scrollY,
                height:scrollHeight, viewport:innerHeight, width:scrollWidth, viewportWidth:innerWidth,
            };
        });
        expect(Math.abs(geometry.bottom-Math.max(geometry.height,geometry.viewport))).toBeLessThanOrEqual(2);
        expect(geometry.width).toBeLessThanOrEqual(geometry.viewportWidth);
    });
}

test('logged-in toolbar leaves mobile menu button clickable',async({page,context,fixtureState,isMobile})=>{
    test.skip(!isMobile,'Toolbar overlap is a mobile regression.');
    await context.addCookies([fixtureState.cookie]);
    await open(page,fixtureState,'long');await expect(page.locator('#wpadminbar')).toBeVisible();
    const button=page.locator('#mobilemenubtn');
    expect(await button.evaluate(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#mobilemenubtn')===e})).toBe(true);
    await button.click();await expect(button).toHaveAttribute('aria-expanded','true');
    await page.keyboard.press('Escape');await expect(button).toHaveAttribute('aria-expanded','false');
});

test('slider boundaries, final card and single-card controls',async({page,fixtureState})=>{
    await open(page,fixtureState,'components');
    const slider=page.locator('.js-swiper').first();await expect(slider).toHaveClass(/swiper-initialized/);
    const section=slider.locator('xpath=ancestor::section');
    const prev=section.locator('button[class*="swiper-button-prev-"]'),next=section.locator('button[class*="swiper-button-next-"]');
    // Hidden beginning/end arrows retain their space; no clickable disabled arrow.
    await expect(prev).toHaveCount(1);await expect(next).toHaveCount(1);await expect(prev).toBeHidden();
    const pagination=section.locator('.swiper-pagination-bullet');
    if(await next.isVisible()) {
        for(let step=0;step<6 && await next.isVisible();step++){
            const before=await slider.evaluate(e=>e.swiper.activeIndex);
            await next.click();
            await expect.poll(()=>slider.evaluate(e=>e.swiper.activeIndex)).toBeGreaterThan(before);
            await expect.poll(()=>slider.evaluate(e=>e.swiper.animating)).toBe(false);
        }
    } else await pagination.last().click();
    await expect(slider.locator('.swiper-slide').last()).toBeInViewport();
    await expect(next).toBeHidden();
    const single=page.locator('.js-swiper').nth(1).locator('xpath=ancestor::section');
    await expect(single.locator('button[class*="swiper-button-prev-"]')).toBeHidden();await expect(single.locator('button[class*="swiper-button-next-"]')).toBeHidden();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('slider accepts horizontal trackpad gestures and leaves vertical scroll and boundaries alone',async({page,fixtureState})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await open(page,fixtureState,'components');
    const track=page.locator('.js-swiper').first();
    await track.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));
    const wheel=async(deltaX,deltaY=0)=>track.evaluate((element,{deltaX,deltaY})=>
        element.dispatchEvent(new WheelEvent('wheel',{deltaX,deltaY,bubbles:true,cancelable:true})),{deltaX,deltaY});
    const active=()=>track.evaluate(element=>element.swiper.activeIndex);
    expect(await wheel(-60)).toBe(true);
    expect(await wheel(8,70)).toBe(true);
    expect(await active()).toBe(0);
    expect(await wheel(12)).toBe(false);
    expect(await wheel(30)).toBe(false);
    const moved=await active();
    expect(moved).toBeGreaterThan(0);
    expect(await wheel(60)).toBe(false);
    expect(await active()).toBe(moved);
    await page.waitForTimeout(180);
    await track.hover();
    await page.mouse.wheel(-80,0);
    await expect.poll(active).toBe(0);
});

test('gallery next, thumbnail, zoom, Escape and focus restoration',async({page,fixtureState,isMobile})=>{
    await open(page,fixtureState,'components');
    const trigger=page.getByRole('link',{name:'Vergroot afbeelding: Browser image 1',exact:true});await trigger.click();
    const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
    // PhotoSwipe ignores close while its opening animation is still running.
    await expect.poll(()=>dialog.evaluate(e=>getComputedStyle(e).opacity)).toBe('1');
    if(isMobile) await dialog.getByRole('button',{name:'Ga naar afbeelding 2',exact:true}).click();
    else await dialog.getByRole('button',{name:'Volgende afbeelding',exact:true}).click();
    await expect(dialog.locator('.pswp__counter')).toHaveText('2 / 3');
    await dialog.getByRole('button',{name:'Ga naar afbeelding 3',exact:true}).click();await expect(dialog.locator('.pswp__counter')).toHaveText('3 / 3');
    await expect(dialog.getByRole('button',{name:'Volgende afbeelding',exact:true})).toBeHidden();
    if(!isMobile) {await dialog.getByRole('button',{name:'In-/uitzoomen',exact:true}).click();await expect(dialog).toHaveClass(/pswp--zoomed-in/);}
    await page.keyboard.press('ArrowLeft');await expect(dialog.locator('.pswp__counter')).toHaveText('2 / 3');
    await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
});

test('AJAX filtering, load more, URL reload, privacy and empty results',async({page,fixtureState})=>{
    await open(page,fixtureState,'archive');
    const results=page.locator('#filter-results');
    const cards=results.locator('article');
    const revealFilters=async()=>{
        const details=page.locator('[data-filter-disclosure]');
        if(await details.getAttribute('open')===null)await details.locator('summary').click();
        await expect(page.getByRole('checkbox',{name:/Browser Alpha/})).toBeVisible();
    };
    await expect(cards).toHaveCount(2);await expect(results).not.toContainText('Browser hidden');
    await page.getByRole('button',{name:'Laad meer',exact:true}).click();await expect(cards).toHaveCount(4);
    const titles=await cards.locator('h2,h3').allTextContents();expect(new Set(titles).size).toBe(4);
    await revealFilters();
    await Promise.all([page.waitForResponse(r=>r.url().includes('admin-ajax.php') && r.request().method()==='POST'),page.getByRole('checkbox',{name:/Browser Alpha/}).check()]);await expect(cards).toHaveCount(2);
    await expect.poll(()=>page.url()).toContain('browser-alpha');
    await page.reload();await revealFilters();await expect(page.getByRole('checkbox',{name:/Browser Alpha/})).toBeChecked();await expect(cards).toHaveCount(2);
    await page.getByRole('button',{name:'Laad meer',exact:true}).click();await expect(cards).toHaveCount(3);await expect(page.getByRole('button',{name:'Laad meer',exact:true})).toBeHidden();
    await page.getByLabel('Zoeken',{exact:true}).fill('no-browser-match-7391');
    await expect(cards).toHaveCount(0);await expect(results).toContainText(/Geen/);
});


test('video popup: lazy provider iframe, close, reopen and focus',async({page,fixtureState},testInfo)=>{
    const requested=[];
    await page.route(/https:\/\/(?:www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)/,async route=>{
        requested.push(route.request().url());
        await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Deterministic player fixture</title><button>Player fixture</button>'});
    });
    await open(page,fixtureState,'components');
    expect(requested).toHaveLength(0);
    for(const [title,provider,poster] of [['Browser YouTube','youtube-nocookie',1],['Browser Vimeo','player.vimeo',0]]){
        const trigger=page.getByRole('link',{name:`Video bekijken: ${title}`,exact:true});
        await expect(trigger.locator('img')).toHaveCount(poster);
        await trigger.click();
        const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
        await expect.poll(()=>dialog.evaluate(e=>getComputedStyle(e).opacity)).toBe('1');
        const iframe=dialog.locator('.pswp__video iframe');await expect(iframe).toHaveCount(1);
        await expect(iframe).toHaveAttribute('src',new RegExp(provider));
        await expect(iframe).toHaveAttribute('referrerpolicy','strict-origin-when-cross-origin');
        await expect(iframe).toHaveAttribute('title',title);
        await expect(dialog.getByRole('link',{name:'Bekijk video op de website'})).toBeVisible();
        const rect=await iframe.boundingBox();expect(rect.width).toBeGreaterThan(200);expect(Math.abs(rect.width/rect.height-16/9)).toBeLessThan(.03);
        if(title==='Browser YouTube')await page.screenshot({path:`output/qa/video-popup-${testInfo.project.name}.png`});
        await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();
        await expect(page.locator('.pswp__video iframe')).toHaveCount(0);
        await trigger.click();await expect(dialog).toBeVisible();await expect(iframe).toHaveCount(1);
        await expect.poll(()=>dialog.evaluate(e=>getComputedStyle(e).opacity)).toBe('1');
        await dialog.getByRole('button',{name:'Galerij sluiten'}).click();await expect(dialog).toHaveCount(0);
    }
    expect(requested).toHaveLength(4);
});

test('video popup keeps ordinary provider links without JavaScript',async({browser,fixtureState})=>{
    const context=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true,extraHTTPHeaders:{'X-Blanco-E2E':fixtureState.token}});
    try{const page=await context.newPage();await page.goto(fixtureState.pages.components);
        await expect(page.getByRole('link',{name:'Video bekijken: Browser YouTube',exact:true})).toHaveAttribute('href','https://youtu.be/cyEJX_5MPMo');
        await expect(page.locator('iframe')).toHaveCount(0);
    }finally{await context.close();}
});
