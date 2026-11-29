const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const url=path=>new URL(path,JSON.parse(fs.readFileSync(statePath)).pages.long).href;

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
    expect(await lines('.koch-area-feature.active')).toMatchObject({left:'rgba(255, 255, 255, 0.8)',right:ink,inset:'120px'});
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
        const stemOffset=logoBox.width*57.1518/166.914;
        const lineCenter=parseFloat((await lines('.koch-home-hero')).inset)+.5;
        expect(logoBox.x).toBeCloseTo(Math.max(12,lineCenter-stemOffset),1);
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
            return {bottom:action.bottom-photo.bottom,side:action.right-photo.left};
        });
        expect(edges.bottom).toBeCloseTo(0,1);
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
    expect(await lines('.koch-area-feature.active')).toMatchObject({left:white,right:white,inset:'40px'});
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
    const locationLineFraction=await page.locator('.section-koch_locaties').evaluate(element=>
        parseFloat(getComputedStyle(element,'::after').height)/element.getBoundingClientRect().height);
    expect(locationLineFraction).toBeCloseTo(.6,2);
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

test('Koch reviews switch with a sliding indicator and remain readable without JavaScript',async({page,browser})=>{
    await page.goto(url('/'));
    const reviews=page.locator('[data-koch-review]').first();
    const tabs=reviews.getByRole('tab');
    const indicator=reviews.locator('.koch-review-indicator');
    await expect(tabs.first()).toHaveAttribute('aria-selected','true');
    await expect(reviews.getByRole('tabpanel')).toHaveCount(1);
    const quote=reviews.getByRole('tabpanel').locator('blockquote');
    await quote.scrollIntoViewIfNeeded();
    const isEntering=()=>quote.evaluate(el=>el.getAnimations().some(animation=>
        animation.effect.getKeyframes()[0].filter==='blur(3px)'));
    await expect.poll(isEntering).toBe(true);
    await expect.poll(isEntering).toBe(false);
    const initial=await indicator.boundingBox();
    const firstTab=await tabs.first().boundingBox();
    expect(firstTab.y-initial.y).toBeCloseTo(2,1);
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected','true');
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
    expect(await border('.section-koch_grafiek_ring',null,'top')).toBe('1px');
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

test('Koch history timeline follows slides, keyboard and reduced motion',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url('/over-ons/'));
    const history=page.locator('[data-koch-history]');
    const timeline=history.locator('[data-history-index]');
    await history.scrollIntoViewIfNeeded();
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
    await timeline.last().click();await expect(timeline.last()).toHaveAttribute('aria-current','true');
    await expect(history.locator('.swiper-slide-active')).toContainText('Nu');
    await timeline.last().focus();await page.keyboard.press('Home');
    await expect(timeline.first()).toBeFocused();await expect(timeline.first()).toHaveAttribute('aria-current','true');
    await page.keyboard.press('ArrowRight');await expect(timeline.nth(1)).toHaveAttribute('aria-current','true');
    expect(await history.locator('.js-swiper').evaluate(e=>e.swiper.params.speed)).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Koch detail graphs are real responsive SVG media',async({page})=>{
    await page.goto(url('/rechtsgebieden/onroerend-goed/verdeling-woning/'));
    const viewport=page.viewportSize();
    const graphs=page.locator('.koch-graph img');await expect(graphs).toHaveCount(2);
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
    await search.fill('');
    await faq.getByRole('button',{name:'Zoeken'}).click();
    await expect(questions).toHaveCount(selected);
    await Promise.all([filterResponse(),search.fill('aanvraagformulier')]);
    await expect(questions).toHaveCount(2);
    await expect(questions.first().locator('summary')).toHaveText('Hoe maak ik een afspraak?');

    const fallback=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});
    try {
        const noScript=await fallback.newPage();
        await noScript.goto(url('/veelgestelde-vragen/'));
        await noScript.getByRole('combobox',{name:'Rechtsgebied'}).selectOption('familierecht');
        await noScript.getByRole('button',{name:'Zoeken',exact:true}).click();
        await expect(noScript.locator('[data-koch-faq] details')).toHaveCount(selected);
    } finally {
        await fallback.close();
    }
});

test('Koch archive design keeps native categories, AJAX and reload scopes',async({page})=>{
    await page.goto(url('/kennisoverzicht/'));
    const archive=page.locator('.koch-archive');
    await expect(archive).toHaveCSS('border-bottom-width','1px');
    const card=archive.locator('.koch-archive-card').first();
    await expect(card).toHaveCSS('border-bottom-width','1px');
    await expect(card.locator('.koch-link-arrow')).toHaveCSS('mask-image',/koch-hero-link-arrow\.svg/);
    const category=page.locator('.koch-category-filter input[value="familierecht"]');
    await category.locator('..').click();await expect(page).toHaveURL(/rechtsgebied=familierecht/);
    await expect.poll(()=>page.locator('#filter-results .koch-archive-card').count()).toBe(1);
    await page.reload();await expect(category).toBeChecked();await expect(page.locator('#filter-results .koch-archive-card')).toHaveCount(1);
    await page.goto(url('/ons-team/'));await page.locator('select[name=functie]').selectOption('notaris');
    await expect.poll(()=>page.locator('#filter-results .koch-archive-card').count()).toBeGreaterThan(0);
    await page.locator('select[name=functie]').selectOption('medewerker');
    await expect(page.locator('#filter-results')).toContainText('Geen');
    await page.locator('select[name=functie]').selectOption('notaris');
    await expect.poll(()=>page.locator('#filter-results .koch-archive-card').count()).toBeGreaterThan(0);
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
