const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const url=path=>new URL(path,JSON.parse(fs.readFileSync(statePath)).pages.long).href;

test('Koch search renders featured images for articles and pages in initial and AJAX results', async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    const results = page.locator('[data-archive-results]');
    await page.goto(url('/?s='));
    await expect(results).toBeEmpty();
    await expect(page.locator('[data-result-count]')).toBeEmpty();
    await expect(page.locator('[data-load-more]')).toBeHidden();
    await page.goto(url('/?s=notaris'));
    const result = slug => results.locator(`article:has(a[href$="/${slug}/"])`);
    const assertPhoto = async slug => {
        const photo = result(slug).locator('img');
        await photo.scrollIntoViewIfNeeded();
        await expect.poll(() => photo.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
        await expect(photo).toHaveCSS('object-fit','cover');
    };
    await assertPhoto('samen-verder');
    await expect(result('disclaimer').locator('img')).toHaveCount(0);
    const search = page.locator('#koch-search');
    const updateResults = async change => {
        const [response] = await Promise.all([
            page.waitForResponse(response => response.url().includes('admin-ajax.php') && response.request().postData()?.includes('blanco_filter')),
            change(),
        ]);
        expect(response.ok()).toBe(true);
    };
    await page.goto(url('/?s=e'));
    await expect(results.locator('article')).toHaveCount(12);
    await updateResults(() => page.locator('[data-load-more]').click());
    await expect(results.locator('article')).toHaveCount(24);
    await updateResults(() => search.fill('woning'));
    await expect(page).toHaveURL(address => address.searchParams.get('s') === 'woning');
    await assertPhoto('een-woning-kopen');
    await assertPhoto('verdeling-woning');
    const imageBox = await result('een-woning-kopen').locator('.koch-search-result-symbol').boundingBox();
    const inputBox = await search.boundingBox();
    expect(imageBox.x).toBeCloseTo(inputBox.x,1);
    expect(imageBox.height / imageBox.width).toBeCloseTo(103 / 94,2);
    await updateResults(() => search.fill('uniekzoekwoordzonderresultaatzz'));
    await expect(results.locator('article')).toHaveCount(0);
    await expect(results).toContainText('Geen resultaten');
    await updateResults(() => search.fill(''));
    await expect(page).toHaveURL(address => address.searchParams.get('s') === '');
    await expect(results).toBeEmpty();
    await expect(page.locator('[data-result-count]')).toBeEmpty();
    await expect(page.locator('[data-load-more]')).toBeHidden();
    await page.reload();
    await expect(search).toBeVisible();
    await expect(results).toBeEmpty();
});

test('Koch vertical lines follow the full strip and the Figma sides',async({page},testInfo)=>{
    const ink='rgb(80, 84, 86)';
    const white='rgb(255, 255, 255)';
    const clear='rgba(0, 0, 0, 0)';
    const lines=selector=>page.locator(selector).first().evaluate(element=>{
        const style=getComputedStyle(element,'::after');
        return {
            content:style.content,
            left:style.borderLeftColor,
            right:style.borderRightColor,
            inset:style.left,
            top:style.top,
            bottom:style.bottom,
            pointer:style.pointerEvents,
        };
    });

    await page.goto(url('/'));
    const quoteLines=await page.locator('.section-koch_quote').first().evaluate(element=>{
        const style=getComputedStyle(element,'::before');
        return [style.borderTopWidth,style.borderBottomWidth,style.left,style.right];
    });
    expect(quoteLines).toEqual(testInfo.project.name==='mobile'?['0px','0px','auto','auto']:['1px','1px','0px','0px']);
    if(testInfo.project.name==='mobile') {
        for(const selector of ['.koch-home-hero','.section-koch_quote','.section-koch_locaties','.section-koch_formulier']){
            expect((await lines(selector)).content).toBe('none');
        }
        await page.goto(url('/contact/'));
        await expect(page.locator('.koch-page-hero')).toHaveCSS('border-bottom-width','1px');
        await expect(page.locator('.section-koch_formulier')).toHaveCSS('border-bottom-width','1px');
        expect((await lines('.section-koch_locaties')).content).toBe('none');
        return;
    }

    expect(await lines('.koch-home-hero')).toMatchObject({left:ink,right:clear,inset:'120px',top:'0px',bottom:'0px'});
    expect(await lines('.koch-area-nav')).toMatchObject({left:ink,right:ink,inset:'0px'});
    const activeArea=await page.locator('.koch-area-feature.active').getAttribute('data-area-panel');
    const activeHasDarkRail=['familierecht','ondernemingsrecht'].includes(activeArea);
    expect(await lines('.koch-area-feature.active')).toMatchObject({left:activeHasDarkRail?ink:'rgba(255, 255, 255, 0.8)',right:ink,inset:'120px'});
    for(const selector of ['.section-koch_quote','.section-koch_cta','.section-koch_review','.section-koch_banner','.section-koch_locaties']){
        expect(await lines(selector)).toMatchObject({left:ink,right:ink,inset:'120px',top:'0px',bottom:'0px',pointer:'none'});
    }
    expect(await lines('.section-koch_formulier')).toMatchObject({left:clear,right:ink,bottom:'0px'});

    await page.emulateMedia({reducedMotion:'reduce'});
    const hero=page.locator('.koch-home-hero');
    const logo=page.locator('.header-brand-logo-image').first();
    for(const width of [768,820,960,991,992,1100,1199,1200,1380,1440,1920]){
        await page.setViewportSize({width,height:900});
        const logoBox=await logo.boundingBox();
        const line=parseFloat((await lines('.koch-home-hero')).inset);
        expect(logoBox.x).toBeCloseTo(Math.max(width < 992 ? 64 : 36,line),1);
    }
    for (const width of [992, 1162, 1199, 1200, 1400, 1440, 1920]) {
        await page.setViewportSize({width,height:1000});
        const inset=parseFloat((await lines('.koch-home-hero')).inset);
        const photo=await hero.locator('.koch-hero-image').boundingBox();
        for (const selector of ['.koch-label','h1','.lead','.koch-hero-actions']) {
            const box=await hero.locator(selector).boundingBox();
            expect(box.x).toBeGreaterThan(inset);
            expect(box.x+box.width).toBeLessThanOrEqual(photo.x);
        }
    }

    for (const width of [768,820,960,991,992,1440]) {
        await page.setViewportSize({width,height:900});
        const edges=await hero.evaluate(element=>{
            const action=element.querySelector('.koch-hero-actions').getBoundingClientRect();
            const photo=element.querySelector('.koch-hero-image').getBoundingClientRect();
            const background=element.querySelector('.koch-hero-action-background').getBoundingClientRect();
            const hero=element.getBoundingClientRect();
            return {bottom:action.bottom-photo.bottom,side:action.right-photo.left,left:background.left-hero.left,right:background.right-hero.right};
        });
        expect(edges.bottom).toBeCloseTo(0,1);
        expect(edges.left).toBeCloseTo(0,1);
        expect(edges.right).toBeCloseTo(0,1);
        if(width<992)expect(edges.side).toBeCloseTo(0,1);
    }

    await page.setViewportSize({width:768,height:1000});
    expect(await lines('.koch-home-hero')).toMatchObject({left:ink,right:clear,inset:'40px'});
    expect(await lines('.section-koch_formulier')).toMatchObject({left:ink,right:ink,inset:'40px'});
    for(const width of [768,820,960,991,992,1440]){
        await page.setViewportSize({width,height:900});
        for(const [section,content] of [
            ['.section-koch_formulier','.koch-form-content'],
            ['.section-koch_banner','.koch-banner-copy h2'],
            ['.section-koch_cta','.koch-cta-copy h2'],
        ]){
            const inset=parseFloat((await lines(section)).inset);
            const box=await page.locator(section).first().locator(content).boundingBox();
            expect(box.x).toBeGreaterThan(inset);
            expect(box.x+box.width).toBeLessThan(width-inset);
        }
    }
    await page.setViewportSize({width:768,height:1000});
    expect(await lines('.koch-area-feature.active')).toMatchObject({left:activeHasDarkRail?ink:white,right:white,inset:'40px'});
    expect((await page.locator('.koch-area-nav').boundingBox()).x).toBe(40);

    await page.setViewportSize({width:1440,height:1000});
    await page.goto(url('/over-ons/'));
    const aboutHero=page.locator('.koch-page-hero');
    const portrait=page.locator('.section-koch_portret');
    await expect(aboutHero).toHaveCSS('border-bottom-width','1px');
    await expect(portrait).toHaveCSS('border-bottom-width','1px');
    for(const width of [768,820,991,992,1199,1440,1920]){
        await page.setViewportSize({width,height:1000});
        const error=await portrait.evaluate(section=>{
            const bounds=section.getBoundingClientRect();
            const inset=parseFloat(getComputedStyle(section,'::after').right);
            return section.querySelector('.koch-portrait img').getBoundingClientRect().right-(bounds.right-inset);
        });
        expect(Math.abs(error)).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(url('/contact/'));
    expect(await lines('.koch-page-hero')).toMatchObject({left:ink,right:clear});
    expect(await lines('.section-koch_formulier')).toMatchObject({left:ink,right:ink});
    await expect(page.locator('.koch-page-hero')).toHaveCSS('border-bottom-width','1px');
    await expect(page.locator('.section-koch_formulier')).toHaveCSS('border-bottom-width','1px');
    const locationAlignment=await page.locator('.koch-location-grid').evaluate(grid=>{
        const greyStart=grid.getBoundingClientRect().top+parseFloat(getComputedStyle(grid,'::before').top);
        return [...grid.querySelectorAll('.koch-location-photo')].map(photo=>greyStart-photo.getBoundingClientRect().bottom);
    });
    expect(locationAlignment).toHaveLength(2);
    for (const difference of locationAlignment) expect(difference).toBeCloseTo(0,1);
    await page.goto(url('/rechtsgebieden/erfrecht/'));
    await expect(page.locator('.koch-page-hero')).toHaveCSS('border-bottom-width','1px');
    await expect(page.locator('.section-tekst_beeld').first()).toHaveCSS('border-bottom-width','1px');
    await expect(page.locator('.section-accordion')).toHaveCSS('border-bottom-width','1px');
    await page.goto(url('/?s=koop'));
    expect(await lines('.koch-search-hero')).toMatchObject({left:white,right:white});
    expect(await lines('.koch-search-results')).toMatchObject({left:ink,right:ink});
    await page.goto(url('/koch-niet-bestaande-pagina-controle/'));
    expect(await lines('.koch-error')).toMatchObject({left:white,right:ink});
});

test('Koch mobile page hero uses the mobile crop with a fixed overlap',async({page,isMobile})=>{
    test.skip(!isMobile,'Checks the mobile photo and copy geometry');
    for (const path of ['/contact/','/rechtsgebieden/onroerend-goed/woning-kopen/']) {
        await page.goto(url(path));
        const hero = page.locator('.koch-page-hero');
        await expect(hero.locator('.koch-page-hero-image picture source')).toHaveAttribute('media','(max-width: 767.98px)');
        const measure = () => hero.evaluate(async element => {
            const image = element.querySelector('img');
            await image.decode();
            const photo = image.getBoundingClientRect();
            const copy = element.querySelector('.koch-page-hero-copy').getBoundingClientRect();
            return {height:photo.height, ratio:photo.width/photo.height, overlap:photo.bottom-copy.top};
        });
        const initial = await measure();
        expect(initial.ratio).toBeCloseTo(375/212,2);
        expect(initial.overlap).toBeCloseTo(24,1);
        await hero.locator('.lead').evaluate(element => { element.textContent = element.textContent.repeat(4); });
        expect(await measure()).toEqual(initial);
    }
});

test('Koch photo hero title panels align to the page midpoint on desktop',async({page,isMobile})=>{
    const locations=['/contact/utrecht/','/contact/maarssen/'];
    for (const path of ['/over-ons/','/contact/','/kennisoverzicht/','/rechtsgebieden/onroerend-goed/woning-kopen/','/rechtsgebieden/erfrecht/',...locations]) {
        await page.goto(url(path));
        const hero=page.locator('.koch-page-hero.has-image');
        const title=hero.locator('.koch-page-hero-copy');
        if(isMobile){
            await expect(title).toHaveCSS('max-width','100%');
            continue;
        }
        for(const width of [992,1200,1440,1920]){
            await page.setViewportSize({width,height:1000});
            const titleBox=await title.boundingBox();
            expect(titleBox.x+titleBox.width).toBeCloseTo(width/2,1);
            if(locations.includes(path)){
                const strip=page.locator('.section-tekst_beeld:has(.koch-text-image-right)');
                await expect(strip).toHaveCSS('background-image',/50%.*50%/);
                const stripBox=await strip.boundingBox();
                expect(titleBox.x+titleBox.width).toBeCloseTo(stripBox.x+stripBox.width/2,1);
            }
        }
    }
});

test('Koch reviews switch with a sliding indicator and remain readable without JavaScript',async({page,browser,isMobile})=>{
    await page.goto(url('/'));
    const reviews=page.locator('[data-koch-review]').first();
    const tabs=reviews.getByRole('tab');
    const indicator=reviews.locator('.koch-review-indicator');
    await expect(tabs.first()).toHaveAttribute('aria-selected','true');
    await expect(tabs.first().locator('.fw-semibold')).toHaveCSS('color','rgb(18, 128, 107)');
    await expect(reviews.getByRole('tabpanel')).toHaveCount(1);
    const quote=reviews.getByRole('tabpanel').locator('blockquote');
    await quote.scrollIntoViewIfNeeded();
    await expect(tabs).toHaveCount(3);
    const isEntering=()=>quote.evaluate(el=>el.querySelectorAll('span.koch-hero-reveal-line').length > 1);
    await expect.poll(isEntering).toBe(true);
    await expect.poll(isEntering).toBe(false);
    const initial=await indicator.boundingBox();
    const firstTab=await tabs.first().boundingBox();
    expect(firstTab.y-initial.y).toBeCloseTo(2,1);
    if(!isMobile){
        await tabs.nth(1).hover();
        await expect(tabs.nth(1).locator('.fw-semibold')).toHaveCSS('color','rgb(18, 128, 107)');
        await expect(tabs.nth(1).locator('span').last()).not.toHaveCSS('color','rgb(18, 128, 107)');
    }
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected','true');
    await expect(tabs.nth(1).locator('.fw-semibold')).toHaveCSS('color','rgb(18, 128, 107)');
    await expect(reviews.getByRole('tabpanel')).toHaveAttribute('id',await tabs.nth(1).getAttribute('aria-controls'));
    await expect.poll(isEntering).toBe(true);
    await expect.poll(async()=>Math.abs((await indicator.boundingBox()).x-(await tabs.nth(1).boundingBox()).x)).toBeLessThan(1);
    expect((await indicator.boundingBox()).x).toBeGreaterThan(initial.x);
    await tabs.nth(1).focus();
    await page.keyboard.press('Home');
    await expect(tabs.first()).toBeFocused();
    await expect(tabs.first()).toHaveAttribute('aria-selected','true');

    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(indicator).toHaveCSS('transition-duration','0s');
    await tabs.nth(1).click();
    expect(await isEntering()).toBe(false);
    if (!isMobile) {
        await quote.hover();
        await page.mouse.wheel(70,0);
        await expect(tabs.nth(2)).toHaveAttribute('aria-selected','true');
    }

    const noJs=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});
    try {
        const fallback=await noJs.newPage();
        await fallback.goto(url('/'));
        const quotes=fallback.locator('[data-koch-review] blockquote');
        await expect(quotes.nth(1)).toBeVisible();
        await expect(quotes.first()).toBeVisible();
        await expect(fallback.getByRole('tablist',{name:'Reviews'})).toHaveCount(0);
    } finally { await noJs.close(); }
});

test('Koch reviews swipe one at a time and leave vertical scrolling available',async({page,context,isMobile})=>{
    test.skip(!isMobile,'Touch gesture on a mobile viewport');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(url('/'));
    const reviews = page.locator('[data-koch-review]').first();
    const tabs = reviews.getByRole('tab');
    const surface = reviews.locator('.koch-review-quotes');
    const cdp = await context.newCDPSession(page);
    const swipe = async (dx,dy) => {
        const box = await surface.boundingBox();
        const x = Math.round(box.x + box.width / 2 - dx / 2);
        const y = Math.round(box.y + box.height / 2 - dy / 2);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        for (const fraction of [.25,.5,.75,1]) {
            await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*fraction,y:y+dy*fraction}]});
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    };
    const selected = async index => {
        await expect(tabs.nth(index)).toHaveAttribute('aria-selected','true');
        await expect(reviews.getByRole('tabpanel')).toHaveAttribute('id',await tabs.nth(index).getAttribute('aria-controls'));
    };

    await surface.evaluate(el=>el.scrollIntoView({block:'end'}));
    const initialScroll = await page.evaluate(()=>window.scrollY);
    await swipe(-25,0);
    await selected(0);
    await swipe(112,0);
    await selected(0);
    await swipe(-112,0);
    await selected(1);
    await swipe(-112,0);
    await selected(2);
    await swipe(-112,0);
    await selected(2);
    expect(await page.evaluate(()=>window.scrollY)).toBe(initialScroll);
    const scroller = reviews.locator('[data-review-tabs]');
    expect(await scroller.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
    await swipe(112,0);
    await selected(1);
    await swipe(0,-112);
    await selected(1);
    await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeGreaterThan(initialScroll);
});

test('Koch grey FAQ keeps strip spacing and specialist buttons have room after text',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const path of ['/rechtsgebieden/familierecht/samenwonen/','/rechtsgebieden/onroerend-goed/']){
        await page.goto(url(path));
        const faq=page.locator('.section-accordion');
        await expect(faq).toHaveAttribute('data-section-surface','tertiary');
        await expect(faq).toHaveCSS('background-color','rgb(243, 243, 243)');
        expect(await faq.evaluate(e=>parseFloat(getComputedStyle(e).paddingTop))).toBeGreaterThanOrEqual(40);
        expect(await page.locator('.section-koch_portret').evaluate(e=>parseFloat(getComputedStyle(e).paddingTop))).toBeGreaterThanOrEqual(40);
        const gap=await page.locator('.section-koch_portret .rich-text').evaluate(e=>e.nextElementSibling.getBoundingClientRect().top-e.getBoundingClientRect().bottom);
        expect(gap).toBeGreaterThanOrEqual(23.9);
        const button=page.locator('.section-koch_portret .rich-text + :is(.btn, .koch-text-link)');
        await button.scrollIntoViewIfNeeded();
        expect(await button.evaluate(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.right-8,r.top+r.height/2)?.closest('a')===e;})).toBe(true);
    }
    await page.goto(url('/veelgestelde-vragen/'));
    await expect(page.locator('.section-accordion')).toHaveAttribute('data-section-surface','body');
    await expect(page.locator('.section-accordion')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
    await expect(page.locator('body')).toHaveCSS('background-color','rgb(255, 255, 255)');
});

test('Koch form strips own a single line at their bottom edge',async({page},testInfo)=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    const form=page.locator('.section-koch_formulier');
    for(const path of ['/stroken/','/','/over-ons/','/contact/','/kennisoverzicht/','/rechtsgebieden/onroerend-goed/woning-kopen/']){
        await page.goto(url(path));
        await expect(form).toHaveCSS('border-bottom-width','1px');
        const map=form.locator('.koch-form-image img');
        await expect(map).toHaveCSS('object-fit','cover');
        const edges=await map.evaluate(image=>{
            const box=image.getBoundingClientRect();
            const frame=image.parentElement.getBoundingClientRect();
            return [box.top-frame.top,box.bottom-frame.bottom];
        });
        expect(edges).toEqual([0,0]);
        if(testInfo.project.name==='desktop' && ['/', '/over-ons/'].includes(path)) {
            const alignment=await map.evaluate(image=>{
                const locations=image.closest('.section-koch_formulier').previousElementSibling;
                const [left,right]=locations.querySelectorAll('.koch-location');
                const gapMidpoint=(left.getBoundingClientRect().right+right.getBoundingClientRect().left)/2;
                return image.getBoundingClientRect().right-gapMidpoint;
            });
            expect(alignment).toBeCloseTo(0,1);
        }
        expect(await form.evaluate(element=>{
            const next=element.nextElementSibling;
            if(!next)return [];
            return [null,'::before','::after'].filter(part=>{
                const style=getComputedStyle(next,part);
                return (!part || style.content!=='none') && parseFloat(style.borderTopWidth)>0;
            });
        })).toEqual([]);
    }

    const quote=page.locator('.section-koch_quote:has(.koch-quote-row)');
    const topRule=locator=>locator.evaluate(element=>getComputedStyle(element,'::before').borderTopWidth);
    const width=testInfo.project.name==='desktop'?'1px':'0px';
    expect(await topRule(form)).toBe(width);
    expect(await topRule(quote)).toBe(width);

    // Reorder strips in the browser to exercise both shared edges without changing saved content.
    await form.evaluate(element=>{
        const precedingForm=document.createElement('section');
        precedingForm.className=element.className;
        element.before(precedingForm);
        element.after(document.querySelector('.section-koch_quote:has(.koch-quote-row)'));
    });
    const forms=page.locator('.section-koch_formulier');
    await expect(forms.first()).toHaveCSS('border-bottom-width','1px');
    await expect(forms.last()).toHaveCSS('border-bottom-width','1px');
    expect(await topRule(forms.last())).toBe('0px');
    expect(await topRule(quote)).toBe('0px');
    expect(await quote.evaluate(element=>getComputedStyle(element,'::before').borderBottomWidth)).toBe(width);
});

test('Koch topic rules align to strip boundaries and the portrait edges',async({page},testInfo)=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(url('/rechtsgebieden/onroerend-goed/woning-kopen/'));
    await expect(page.locator('body')).toHaveClass(/koch-topic-page/);
    const border=(selector,pseudo,edge)=>page.locator(selector).evaluate((element,[part,side])=>
        getComputedStyle(element,part).getPropertyValue(`border-${side}-width`),[pseudo,edge]);

    const desktop=testInfo.project.name==='desktop';
    expect(await border('.koch-page-hero',null,'bottom')).toBe('1px');
    expect(await border('.koch-page-hero','::before','bottom')).toBe('0px');
    expect(await border('.section-koch_quote','::before','top')).toBe(desktop?'1px':'0px');
    expect(await border('.section-koch_quote','::before','bottom')).toBe(desktop?'1px':'0px');
    expect(await border('.section-koch_formulier','::before','top')).toBe(desktop?'1px':'0px');
    expect(await border('.section-tekst_beeld:has(.koch-media-figure-row) + .section-tekst_beeld:has(.koch-media-figure-row)',null,'top')).toBe('1px');
    await expect(page.locator('.section-koch_tekst_foto')).toHaveCSS('padding-block-start','0px');

    const portrait=page.locator('.koch-portrait');
    await expect(portrait.locator('img')).toHaveCount(1);
    expect(await border('.koch-portrait','::before','top')).toBe(desktop?'1px':'0px');
    expect(await border('.koch-portrait','::before','bottom')).toBe(desktop?'1px':'0px');
    if(desktop){
        const sizes=await portrait.evaluate(element=>{
            const photo=element.querySelector('img').getBoundingClientRect();
            const rule=getComputedStyle(element,'::before');
            return {photoWidth:photo.width,offsetTop:rule.top,offsetBottom:rule.bottom};
        });
        expect(sizes.photoWidth).toBeCloseTo(588,0);
        expect(sizes).toMatchObject({offsetTop:'0px',offsetBottom:'0px'});
    }
    await expect(page.locator('.koch-portrait-copy .koch-text-link')).toBeVisible();
    await page.locator('.section-koch_portret').evaluate(element=>{
        const textImage=document.querySelector('.section-tekst_beeld:has(.koch-media-figure-row)');
        element.before(textImage);
    });
    expect(await border('.section-tekst_beeld:has(+ .section-koch_portret)',null,'bottom')).toBe(desktop?'1px':'0px');
});

test('Ondernemingsrecht uses the Figma label and surface colors and uploaded illustrations',async({page},testInfo)=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(url('/rechtsgebieden/ondernemingsrecht/'));
    const heroLabel=page.locator('.koch-page-hero .koch-label');
    await expect(heroLabel).toHaveText('Rechtsgebieden');
    await expect(heroLabel).toHaveCSS('color','rgb(236, 194, 29)');
    const intro=page.locator('.section-tekst_beeld').first();
    await expect(intro.locator('.koch-label')).toHaveText('Introductie');
    await expect(intro.locator('.koch-label')).toHaveCSS('color','rgb(236, 194, 29)');
    await expect(intro.locator('.koch-illustration img')).toHaveAttribute('src',/\.svg$/);
    await expect(page.locator('.section-koch_cta .koch-cta-copy')).toHaveCSS('background-color','rgb(247, 206, 51)');
    const link=intro.locator('.koch-text-link');
    if(testInfo.project.name==='desktop')await link.hover();
    else {await page.keyboard.press('Tab');await link.focus();}
    await expect(link).toHaveCSS('color','rgb(140, 105, 0)');
});

test('Koch topic navigation keeps the same dimensions when a topic becomes active', async ({page}) => {
    const areaPath = '/rechtsgebieden/ondernemingsrecht/';
    await page.goto(url(areaPath + 'bedrijf-oprichten/'));
    const navigation = page.locator('.koch-topic-navigation');
    const nextTopic = navigation.locator('a.koch-category-option').first();
    const measure = locator => locator.evaluate(async element => {
        await document.fonts.ready;
        const {width, height} = element.getBoundingClientRect();
        return {width, height};
    });
    const inactiveSize = await measure(nextTopic);
    await nextTopic.click();
    const activeTopic = navigation.locator('.koch-category-option').filter({has: page.locator('[aria-current="page"]')});
    expect(await measure(activeTopic)).toEqual(inactiveSize);
    await activeTopic.getByRole('link', {name: 'Terug naar Ondernemingsrecht'}).click();
    await expect(page).toHaveURL(url(areaPath));
});

test('Koch history timeline follows slides, keyboard and reduced motion',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url('/over-ons/'));
    const history=page.locator('[data-koch-history]');
    const timeline=history.locator('[data-history-index]');
    await history.scrollIntoViewIfNeeded();
    if (await page.evaluate(() => innerWidth < 768)) {
        const track = await history.locator('.koch-history-timeline').evaluate(element => {
            const style = getComputedStyle(element);
            const dot = element.querySelector('button span').getBoundingClientRect();
            return {
                background: style.backgroundImage,
                width: element.getBoundingClientRect().width,
                dotOffset: element.getBoundingClientRect().bottom - (dot.top + dot.height / 2),
                viewport: innerWidth,
            };
        });
        expect(track.background).toContain('linear-gradient');
        expect(track.width).toBeCloseTo(track.viewport, 1);
        expect(Math.abs(track.dotOffset - 52)).toBeLessThan(1);
    }
    if(await page.evaluate(()=>innerWidth>=992)){
        const viewport=page.viewportSize();
        await page.setViewportSize({width:992,height:viewport.height});
        await expect.poll(()=>history.evaluate(root=>{
            const rule=parseFloat(getComputedStyle(root.closest('section'),'::after').left);
            const [prev,next]=[...root.querySelectorAll('.slider-controls button')].map(button=>button.getBoundingClientRect());
            return prev.left>=0 && next.right<=innerWidth &&
                Math.abs(prev.left+prev.width/2-rule)<1 &&
                Math.abs(innerWidth-next.right+next.width/2-rule)<1;
        })).toBe(true);
        await page.setViewportSize(viewport);
        const geometry=await history.evaluate(root=>{
            const section=root.closest('section');
            const bounds=section.getBoundingClientRect();
            const inset=parseFloat(getComputedStyle(section,'::after').left);
            const arrows=[...root.querySelectorAll('.slider-controls button')];
            const centers=arrows.map(arrow=>{
                const rect=arrow.getBoundingClientRect();
                return rect.left+rect.width/2;
            });
            const active=root.querySelector('.swiper-slide-active h3');
            active.innerHTML='Regel één<br>Regel twee<br>Regel drie<br>Regel vier';
            const cards=[...root.querySelectorAll('.koch-history-copy')];
            cards[0].querySelector('h3').textContent='Een korte titel';
            return {
                errors:[centers[0]-bounds.left-inset,centers[1]-bounds.right+inset],
                gap:getComputedStyle(arrows[0],'::before').top,
                bottoms:cards.map(card=>card.getBoundingClientRect().bottom),
                activeHeight:active.closest('.koch-history-copy').offsetHeight,
                neighborHeight:cards[0].offsetHeight,
            };
        });
        for(const error of geometry.errors)expect(Math.abs(error)).toBeLessThanOrEqual(1);
        expect(parseFloat(geometry.gap)).toBeLessThan(-15);
        expect(Math.max(...geometry.bottoms)-Math.min(...geometry.bottoms)).toBeLessThan(1);
        expect(geometry.activeHeight).toBeGreaterThan(geometry.neighborHeight);
        const arrow=history.locator('.slider-controls button').first();
        await arrow.scrollIntoViewIfNeeded();
        const position=await arrow.boundingBox();
        await arrow.hover();
        await expect.poll(()=>arrow.evaluate(el=>getComputedStyle(el,'::after').filter)).toBe('brightness(0.86)');
        await expect(arrow).toHaveCSS('translate','none');
        await expect(arrow).toHaveCSS('box-shadow','none');
        expect(await arrow.boundingBox()).toEqual(position);
    }
    await expect(timeline).toHaveCount(5);
    await expect(timeline.nth(2)).toHaveAttribute('aria-current','true');
    const track = history.locator('.js-swiper');
    await track.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}));
    await track.hover();
    await page.mouse.wheel(80,0);
    await expect(timeline.nth(3)).toHaveAttribute('aria-current','true');
    await timeline.last().click();await expect(timeline.last()).toHaveAttribute('aria-current','true');
    await expect(history.locator('.swiper-slide-active')).toContainText('Nu');
    await timeline.last().focus();await page.keyboard.press('Home');
    await expect(timeline.first()).toBeFocused();await expect(timeline.first()).toHaveAttribute('aria-current','true');
    await page.keyboard.press('ArrowRight');await expect(timeline.nth(1)).toHaveAttribute('aria-current','true');
    expect(await track.evaluate(e=>e.swiper.params.speed)).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Koch detail graphs are real responsive SVG media',async({page})=>{
    await page.goto(url('/rechtsgebieden/onroerend-goed/verdeling-woning/'));
    const viewport=page.viewportSize();
    const figures=page.locator('.section-tekst_beeld .koch-media-figure-row');
    const graphs=figures.locator('img');await expect(graphs).toHaveCount(2);
    await expect(figures.nth(1).locator('figcaption')).not.toBeEmpty();
    await page.setViewportSize({width:1440,height:1000});
    await expect(page.locator('.section-tekst_beeld:has(.koch-media-figure-row)').nth(1))
        .toHaveCSS('background-image','linear-gradient(to right, rgba(0, 0, 0, 0) 50%, rgb(251, 251, 251) 50%, rgb(251, 251, 251) calc(50% + 600px), rgba(0, 0, 0, 0) calc(50% + 600px))');
    await expect(page.locator('.section-tekst_beeld:has(.koch-media-figure-row)').first()).toHaveCSS('background-image','none');
    for(const [index,side] of [[0,'left'],[1,'right']]){
        const figure=figures.nth(index);
        const [image,heading]=await figure.evaluate(element=>[
            element.querySelector('img').getBoundingClientRect().left,element.querySelector('h2').getBoundingClientRect().left
        ]);
        expect(image<heading).toBe(side==='left');
    }
    for(const graph of await graphs.all()){
        await graph.scrollIntoViewIfNeeded();await expect(graph).toBeVisible();
        expect(await graph.getAttribute('src')).toMatch(/\.svg(?:\?|$)/);
        expect(await graph.getAttribute('sizes')).toBeNull();
        expect(await graph.getAttribute('srcset')).toBeNull();
        await expect.poll(()=>graph.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);
        const rect=await graph.boundingBox();expect(rect.width).toBeGreaterThan(150);expect(rect.height).toBeGreaterThan(150);
    }
    // A width combined with max-height used to change the bar chart's ratio on tablet.
    for(const width of [390,768,991,1440,1920]){
        await page.setViewportSize({width,height:1000});
        for(const graph of await graphs.all()){
            const ratios=await graph.evaluate(e=>({natural:e.naturalWidth/e.naturalHeight,rendered:e.getBoundingClientRect().width/e.getBoundingClientRect().height}));
            expect(Math.abs(ratios.rendered-ratios.natural)).toBeLessThan(.001);
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
    await page.setViewportSize(viewport);
});

test('Koch FAQ filters questions and answers through AJAX and restores the URL',async({page,browser})=>{
    await page.goto(url('/veelgestelde-vragen/'));
    const faq=page.locator('[data-koch-faq]');
    const search=faq.getByRole('searchbox');
    const area=faq.getByRole('combobox');
    const questions=faq.locator('details');
    const filterResponse=()=>page.waitForResponse(response=>response.ok() && response.url().includes('admin-ajax.php') && response.request().postData()?.includes('koch_faq_filter'));
    const total=await questions.count();
    await expect(page.locator('.koch-page-hero')).toHaveCSS('border-bottom-width','1px');
    await expect(faq.getByRole('button',{name:'Zoeken'}).locator('img')).toBeVisible();
    await search.focus();
    await expect(search).toHaveCSS('outline-width','1px');
    await expect(search).toHaveCSS('box-shadow','none');
    expect(await faq.locator('img').evaluate(element=>element.complete && element.naturalWidth>0)).toBe(true);
    await questions.first().locator('summary').focus();
    await expect(questions.first().locator('summary')).toHaveCSS('color','rgb(80, 84, 86)');
    await expect(questions.first().locator('.rich-text')).toHaveCSS('color','rgb(80, 84, 86)');
    await questions.nth(1).locator('summary').click();
    await expect(faq.locator('details[open]')).toHaveCount(1);
    await expect(questions.nth(1)).toHaveAttribute('open','');
    await Promise.all([filterResponse(),area.selectOption('familierecht')]);
    await expect.poll(()=>questions.count()).toBeLessThan(total);
    const selected=await questions.count();
    expect(selected).toBeGreaterThan(0);
    await expect(questions.first()).toHaveAttribute('data-faq-area','familierecht');
    await expect(questions.first()).toHaveAttribute('open','');
    await Promise.all([filterResponse(),search.fill('zzzonbestaandzz')]);
    await expect(faq.locator('[data-faq-empty]')).toBeVisible();
    await page.reload();
    await expect(search).toHaveValue('zzzonbestaandzz');
    await expect(area).toHaveValue('familierecht');
    await expect(faq.locator('[data-faq-empty]')).toBeVisible();
    await Promise.all([filterResponse(),search.fill('')]);
    await expect(questions).toHaveCount(selected);
    await Promise.all([filterResponse(),search.fill('aanvraagformulier')]);
    await expect(questions).toHaveCount(2);
    await expect(questions.first().locator('summary')).toHaveText('Hoe maak ik een afspraak?');
    await questions.nth(1).locator('summary').click();
    await expect(faq.locator('details[open]')).toHaveCount(1);
    await expect(questions.nth(1)).toHaveAttribute('open','');

    const fallback=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});
    try {
        const noScript=await fallback.newPage();
        await noScript.goto(url('/veelgestelde-vragen/'));
        const nativeQuestions = noScript.locator('[data-koch-faq] details');
        await nativeQuestions.nth(1).locator('summary').click();
        await expect(noScript.locator('[data-koch-faq] details[open]')).toHaveCount(1);
        await expect(nativeQuestions.nth(1)).toHaveAttribute('open','');
        await noScript.getByRole('combobox',{name:'Rechtsgebied'}).selectOption('familierecht');
        await noScript.getByRole('button',{name:'Zoeken',exact:true}).click();
        await expect(noScript.locator('[data-koch-faq] details')).toHaveCount(selected);
    } finally {
        await fallback.close();
    }
});

test('Koch FAQ transitions the answer height in both directions', async ({page}) => {
    await page.emulateMedia({reducedMotion:'no-preference'});
    for (const path of ['/veelgestelde-vragen/', '/rechtsgebieden/familierecht/']) {
        await page.goto(url(path));
        const rows = page.locator('[data-koch-faq]').first().locator('details');
        const heights = await rows.evaluateAll(async ([closing, opening]) => {
            const answers = [closing, opening].map(row => row.querySelector('.koch-faq-answer'));
            const readHeights = () => answers.map(answer => answer.getBoundingClientRect().height);
            const start = readHeights();
            opening.querySelector('summary').click();
            const animations = answers.map(answer => answer.getAnimations()[0]);
            await Promise.all(animations.map(animation => animation.ready));
            const timings = animations.map(animation => [animation.startTime, animation.effect.getTiming().duration]);
            const end = animations.map(animation => parseFloat(animation.effect.getKeyframes().at(-1).height));
            animations.forEach(animation => { animation.pause(); animation.currentTime = 150; });
            const middle = readHeights();
            animations[1].finish();
            animations[0].finish();
            return {start, middle, timings, end};
        });
        expect(heights.timings[0]).toEqual(heights.timings[1]);
        expect(heights.middle[0]).toBeLessThan(heights.start[0]);
        expect(heights.middle[0]).toBeGreaterThan(heights.end[0]);
        expect(heights.middle[1]).toBeGreaterThan(0);
        expect(heights.middle[1]).toBeLessThan(heights.end[1]);
        await expect(page.locator('[data-koch-faq]').first().locator('details[open]')).toHaveCount(1);
        await expect(rows.nth(1)).toHaveAttribute('open','');
        await rows.evaluateAll(([first, second]) => {
            first.querySelector('summary').click();
            second.querySelector('summary').click();
            first.querySelector('summary').click();
        });
        await expect(page.locator('[data-koch-faq]').first().locator('details[open]')).toHaveCount(1);
        await expect(rows.first()).toHaveAttribute('open','');
    }
    const rows = page.locator('[data-koch-faq]').first().locator('details');
    await page.emulateMedia({reducedMotion:'reduce'});
    await rows.nth(1).locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(rows.nth(1)).toHaveAttribute('open','');
    await expect(rows.first()).not.toHaveAttribute('open','');
    await expect(page.locator('[data-faq-transition]')).toHaveCount(0);
});

test('Koch filter spacing follows the overview designs', async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    for (const [path, filter, result, desktopGaps] of [
        ['/ons-team/', '.koch-select-filters', '.koch-archive-card', [76, 48]],
        ['/veelgestelde-vragen/', '.koch-faq-filters', '.koch-faq-item', [76, 48]],
        ['/kennisoverzicht/', '.koch-category-filter', '.koch-archive-card', [45, 54]],
    ]) {
        await page.goto(url(path));
        const gaps = await page.locator(filter).evaluate((element, result) => {
            const filter = element.getBoundingClientRect();
            const hero = document.querySelector('.koch-page-hero').getBoundingClientRect();
            const firstResult = document.querySelector(result).getBoundingClientRect();
            return [Math.round(filter.top - hero.bottom), Math.round(firstResult.top - filter.bottom)];
        }, result);
        expect(gaps, path).toEqual(page.viewportSize().width >= 992 ? desktopGaps : [44, 32]);
    }
});

test('Koch archive controls scroll into view with space above them in each header mode', async ({page}) => {
    const {token} = JSON.parse(fs.readFileSync(statePath));
    const margin = page.viewportSize().width >= 992 ? 32 : 24;

    for (const [mode, fromBelow, reducedMotion, headerVisible] of [
        ['static', false, 'reduce', false],
        ['fixed', false, 'reduce', true],
        ['reveal', false, 'reduce', false],
        ['reveal', true, 'no-preference', true],
        ['reveal', true, 'reduce', false],
    ]) {
        await page.emulateMedia({reducedMotion});
        // The generic test bridge omits Koch's mobile reveal header.
        await page.setExtraHTTPHeaders(mode === 'reveal' ? {} : {'X-Blanco-E2E': token});
        const path = mode === 'reveal' ? '/ons-team/' : '/ons-team/?e2e_menu=takeover&e2e_scroll=' + mode;
        await page.goto(url(path));
        const header = page.locator('.header');
        const form = page.locator('.koch-archive form');
        await expect(header).toHaveAttribute('data-scroll-mode', mode);
        if (mode === 'fixed') await expect(header).toHaveClass(/is-sticky/);
        if (fromBelow) {
            await page.evaluate(() => window.scrollTo(0, 900));
            await expect(header).toHaveClass(/\bhidden\b/);
        }

        // Change the native selection without Playwright scrolling the control into view first.
        await Promise.all([
            page.waitForResponse(response => response.url().includes('admin-ajax.php') && response.request().postData()?.includes('blanco_filter')),
            form.locator('select[name="functie"]').evaluate(select => {
                select.value = 'notaris';
                select.dispatchEvent(new Event('change', {bubbles: true}));
            }),
        ]);
        await expect.poll(() => form.evaluate((element, margin) => {
            const header = document.querySelector('.header');
            const headerBottom = header.classList.contains('is-sticky') ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
            return Math.abs(element.getBoundingClientRect().top - headerBottom - margin);
        }, margin), {message: `${mode} with ${reducedMotion}${fromBelow ? ' while scrolling up' : ''}`}).toBeLessThanOrEqual(1);
        if (headerVisible) await expect(header).toHaveCSS('position', 'fixed');
        expect(await header.evaluate(element => element.getBoundingClientRect().bottom > 1)).toBe(headerVisible);
    }
});

test('Koch archive design keeps native categories, AJAX and reload scopes',async({page})=>{
    await page.goto(url('/kennisoverzicht/'));
    const archive=page.locator('.koch-archive');
    await expect(archive).toHaveCSS('border-bottom-width','1px');
    const categoryOptions = archive.locator('.koch-category-options');
    await expect(categoryOptions).toHaveCSS('border-top-width','1px');
    const allCategories = categoryOptions.getByText('Alle categorieën', { exact: true });
    const allCategoriesIcon = () => allCategories.evaluate(label => getComputedStyle(label, '::after').backgroundImage);
    await expect(allCategories.getByRole('radio')).toBeChecked();
    await expect.poll(allCategoriesIcon).toMatch(/koch-category-selected\.svg/);
    expect(await categoryOptions.evaluate(options => {
        const legend = options.parentElement.querySelector('legend');
        return options.getBoundingClientRect().top - legend.getBoundingClientRect().bottom;
    })).toBe(13);
    const card=archive.locator('.koch-archive-card').first();
    await expect(card).toHaveCSS('border-width','0px');
    await expect(card).toHaveCSS('box-shadow','rgba(0, 0, 0, 0.1) 0px 3.3px 3.3px 0px');
    await expect(card.locator('.koch-link-arrow')).toHaveCSS('mask-image',/koch-hero-link-arrow\.svg/);
    const category=page.locator('.koch-category-filter input[value="familierecht"]');
    await category.locator('..').click();await expect(page).toHaveURL(/rechtsgebied=familierecht/);
    const margin = page.viewportSize().width >= 992 ? 32 : 24;
    await expect.poll(() => categoryOptions.evaluate((options, margin) => {
        const filters = options.closest('fieldset');
        const header = document.querySelector('.header');
        const headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
        return Math.abs(filters.getBoundingClientRect().top - headerBottom - margin);
    }, margin)).toBeLessThanOrEqual(1);
    await expect.poll(allCategoriesIcon).toMatch(/koch-category-unselected\.svg/);
    await expect.poll(()=>page.locator('#filter-results .koch-archive-card').count()).toBe(1);
    await page.reload();await expect(category).toBeChecked();await expect(page.locator('#filter-results .koch-archive-card')).toHaveCount(1);
    await page.getByRole('link',{name:'Wis filter Familierecht'}).click();
    await expect(page).not.toHaveURL(/rechtsgebied=/);
    await expect(allCategories.getByRole('radio')).toBeChecked();
    await expect.poll(allCategoriesIcon).toMatch(/koch-category-selected\.svg/);
    await expect.poll(()=>page.locator('#filter-results .koch-archive-card').count()).toBeGreaterThan(1);
    await page.goto(url('/ons-team/'));await page.locator('select[name=functie]').selectOption('notaris');
    const roles = page.locator('#filter-results .koch-team-role');
    await expect(roles.filter({hasNotText:/^Notaris$/})).toHaveCount(0);
    await expect(roles.first()).toHaveText('Notaris');
    await page.locator('select[name=functie]').selectOption('medewerker');
    await expect(page).toHaveURL(/functie=medewerker/);
    await expect(roles.filter({hasText:/^(Notaris|Kandidaat-notaris)$/})).toHaveCount(0);
    if (!(await roles.count())) await expect(page.locator('#filter-results')).toContainText('Geen');
    await page.locator('select[name=functie]').selectOption('notaris');
    await expect(roles.first()).toHaveText('Notaris');
    for (const [value, label] of [
        ['kandidaat-notaris','Kandidaat-notaris'],
        ['notarisklerk','Notarisklerk'],
        ['notarieel-medewerker','Notarieel medewerker'],
        ['notarieel-medewerker-receptioniste','Notarieel medewerker/receptioniste'],
    ]) {
        await page.locator('select[name=functie]').selectOption(value);
        await expect(page).toHaveURL(new RegExp(`functie=${value}(?:&|$)`));
        await expect(roles.first()).toHaveText(label);
        expect((await roles.allTextContents()).every(role => role === label)).toBe(true);
    }
    await page.reload();
    await expect(page.locator('select[name=functie]')).toHaveValue('notarieel-medewerker-receptioniste');
    await expect(roles.first()).toHaveText('Notarieel medewerker/receptioniste');

    await page.locator('select[name=functie]').selectOption('notarisklerk');
    await expect(roles.first()).toHaveText('Notarisklerk');
    const unfilteredClerks = await roles.count();
    const area = page.locator('select[name=rechtsgebied]');
    await area.selectOption('ondernemingsrecht');
    await expect(page).toHaveURL(/rechtsgebied=ondernemingsrecht/);
    await expect.poll(()=>roles.count()).toBeLessThan(unfilteredClerks);
    await expect(roles.first()).toHaveText('Notarisklerk');
    await page.reload();
    await expect(area).toHaveValue('ondernemingsrecht');
    await expect(page.locator('select[name=functie]')).toHaveValue('notarisklerk');
    await expect(roles.first()).toHaveText('Notarisklerk');
});

test('Koch article keeps the first paragraph with the title before the separator', async ({page}) => {
    await page.goto(url('/kennisoverzicht/samen-verder/'));
    const article = page.locator('.koch-article-content');
    const intro = article.locator('header .koch-article-intro');
    await expect(intro).toContainText('Heeft u vragen over samen verder?');
    await expect(article.locator('.rich-text')).not.toContainText('Heeft u vragen over samen verder?');
    await expect(article.locator('header')).toHaveCSS('border-bottom-width','1px');
    await expect(article.locator('h1')).toHaveCSS('border-bottom-width','0px');
    await expect(article.locator('.rich-text h2').first()).toHaveCSS('font-size','16px');
});

test('Koch related articles use the borderless knowledge card with a publication label', async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(url('/kennisoverzicht/samen-verder/'));
    const cards = page.locator('.koch-related .koch-archive-card');
    await expect(cards).toHaveCount(3);
    const alignment = await page.locator('.koch-article').evaluate(article => {
        const body = article.querySelector('.koch-article-body').getBoundingClientRect();
        const heading = article.querySelector('.koch-related h2').getBoundingClientRect();
        const cards = article.querySelectorAll('.koch-related .koch-archive-card');
        return {
            headingOffset: heading.left - body.left,
            firstCardOffset: cards[0].getBoundingClientRect().left - body.left,
            lastCardOffset: cards[cards.length - 1].getBoundingClientRect().right - body.right,
        };
    });
    expect(alignment.headingOffset).toBeCloseTo(0, 1);
    expect(alignment.firstCardOffset).toBeCloseTo(0, 1);
    expect(alignment.lastCardOffset).toBeCloseTo(0, 1);
    const first = cards.first();
    await expect(first).toHaveCSS('border-width','0px');
    await expect(first).toHaveCSS('border-radius','0px');
    await expect(first).toHaveCSS('background-color','rgb(255, 255, 255)');
    await expect(first).toHaveCSS('box-shadow','rgba(0, 0, 0, 0.1) 0px 3.3px 3.3px 0px');
    await expect(first.locator('.koch-publication-kind')).toBeVisible();
    await expect(first.locator('h3 a')).toHaveAttribute('href',/\/kennisoverzicht\/.+/);
});

test('Koch team cards use the Figma typography, shadow and portrait ratio', async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(url('/ons-team/'));
    const card = page.locator('[data-koch-archive="koch_team"] .koch-archive-card').filter({has:page.locator('.koch-team-role')}).first();
    await expect(card).toHaveCSS('border-width','0px');
    await expect(card).toHaveCSS('box-shadow','rgba(0, 0, 0, 0.1) 0px 3.3px 3.3px 0px');
    await expect(card.locator('h2')).toHaveCSS('font-size','22px');
    await expect(card.locator('h2')).toHaveCSS('color','rgb(0, 0, 0)');
    await expect(card.locator('.koch-team-role')).toHaveCSS('font-weight','600');
    await expect(card.locator('.koch-card-contact').first()).toHaveCSS('line-height','28px');
    await expect(card.locator('.card-body')).toHaveCSS('padding','19px 19px 25px');
    const crop = await card.locator('img').evaluate(image => ({
        ratio: Number(image.getAttribute('width')) / Number(image.getAttribute('height')),
        srcset: image.getAttribute('srcset'),
    }));
    expect(crop.ratio).toBeCloseTo(315 / 207, 2);
    expect(crop.srcset).toContain('koch-team-card');
});

test('Koch team detail keeps the name, contact details and portrait together', async ({page}, testInfo) => {
    await page.goto(url('/teamlid/belinda-brouwer/'));
    const profile = page.locator('main .koch-team-profile');
    const name = profile.getByRole('heading', {level:1, name:'Belinda Brouwer'});
    const portrait = profile.locator('img');
    await expect(name).toBeVisible();
    await expect(profile.locator('.koch-team-role')).toHaveText('Notarieel medewerker');
    await expect(profile.locator('a[href^="mailto:"]')).toBeVisible();
    await expect(profile.locator('a[href^="tel:"]')).toBeVisible();
    await expect(page.locator('main img[alt="Belinda Brouwer"]')).toHaveCount(1);
    await expect.poll(() => portrait.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);

    const nameBox = await name.boundingBox();
    const portraitBox = await portrait.boundingBox();
    expect(portraitBox.width / portraitBox.height).toBeCloseTo(3 / 4, 2);
    if (testInfo.project.name === 'mobile') {
        const phoneBox = await profile.locator('a[href^="tel:"]').boundingBox();
        expect(portraitBox.x).toBeCloseTo(nameBox.x);
        expect(portraitBox.y - (phoneBox.y + phoneBox.height)).toBeCloseTo(24);
    } else {
        expect(portraitBox.x).toBeGreaterThanOrEqual(nameBox.x + nameBox.width);
        expect(portraitBox.width).toBeLessThanOrEqual(336);
        expect(Math.abs(portraitBox.y - nameBox.y)).toBeLessThan(32);
    }
});

test('Koch footer stays behind the scrolling CTA and clears by halfway', async ({page}) => {
    await page.goto(url('/'));
    const footer = page.locator('.koch-footer');
    const footerContent = footer.locator(':scope > .container');
    const cta = page.locator('.koch-footer-action');
    await expect(footer).toHaveCSS('position', 'sticky');

    const reveal = fraction => footer.evaluate((element, portion) => {
        const remainder = Math.floor(element.offsetHeight * (1 - portion));
        window.scrollTo(0, document.documentElement.scrollHeight - innerHeight - remainder + 1);
    }, fraction);
    await reveal(0.125);
    await expect(footer).toHaveCSS('filter', /^brightness\(0\.7\d+\)$/);
    await expect(footerContent).toHaveCSS('filter', /^blur\([23]\.\d+px\)$/);
    await expect(cta).toHaveCSS('filter', 'none');

    await reveal(0.5);
    await expect(footer).toHaveCSS('filter', 'none');
    await expect(footerContent).toHaveCSS('filter', 'none');
    const partialFooter = await footer.boundingBox();
    const partialCTA = await cta.boundingBox();
    const partialCTABottom = partialCTA.y + partialCTA.height;
    expect(partialCTABottom).toBeGreaterThan(partialFooter.y);
    expect(partialCTABottom).toBeLessThan(partialFooter.y + partialFooter.height);
    expect(await cta.evaluate((element, y) => element.contains(document.elementFromPoint(10, y)), partialCTABottom - 2)).toBe(true);
    expect(await footer.evaluate((element, y) => element.contains(document.elementFromPoint(10, y)), partialCTABottom + 2)).toBe(true);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const finalFooter = await footer.boundingBox();
    const finalCTA = await cta.boundingBox();
    expect(Math.abs(finalFooter.y - partialFooter.y)).toBeLessThan(2);
    expect(Math.abs(finalCTA.y + finalCTA.height - finalFooter.y)).toBeLessThan(2);

    await reveal(0.125);
    await expect(footer).not.toHaveCSS('filter', 'none');
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(footer).toHaveCSS('position', 'static');
    await expect(footer).toHaveCSS('filter', 'none');
    await expect(footerContent).toHaveCSS('filter', 'none');
});

test('Koch footer link text stays white on hover and keyboard focus', async ({page}, testInfo) => {
    await page.goto(url('/'));
    const links = page.locator('.koch-footer a:visible');
    await expect(links.first()).toBeVisible();
    await page.keyboard.press('Tab');
    for (const link of await links.all()) {
        await link.focus();
        await expect(link).toBeInViewport();
        await expect(link).toHaveCSS('color','rgb(255, 255, 255)');
        if (testInfo.project.name === 'desktop') {
            await link.hover();
            await expect(link).toHaveCSS('color','rgb(255, 255, 255)');
        }
    }
});

test('Koch history remains readable without JavaScript and 404 keeps its status',async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});const page=await context.newPage();
    await page.goto(url('/over-ons/'));
    await expect(page.locator('.koch-history-card')).toHaveCount(5);
    await expect(page.locator('.koch-history-timeline')).toBeHidden();
    for(const card of await page.locator('.koch-history-card').all())await expect(card).toBeVisible();
    const response=await page.goto(url('/koch-niet-bestaande-pagina-controle/'));expect(response.status()).toBe(404);
    await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('.koch-error-mark img')).toHaveAttribute('src',/\/och\.svg$/);await expect(page.locator('.koch-error-mark span')).toHaveText('!');
    await context.close();
});
