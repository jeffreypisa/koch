const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const {chooseArea}=require('./koch-menu-helpers.cjs');

test('Koch lines continue from the restored viewport on reload', async ({page,isMobile}) => {
    test.skip(isMobile, 'The decorative rail and arc are desktop artwork.');
    const home = new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(home);
    const section = page.locator('.section-koch_quote:has(.koch-quote-shape)').first();
    const position = await section.evaluate(element => Math.round(scrollY + element.getBoundingClientRect().top + 210));
    await page.evaluate(y => window.scrollTo({top:y,behavior:'instant'}), position);
    await page.addInitScript(() => {
        window.heroRailStarted = false;
        new MutationObserver(records => {
            window.heroRailStarted ||= records.some(record => record.target.matches('.koch-home-hero'));
        }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-koch-rail-draw']});
    });
    await page.reload();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(position);
    await expect(section.locator('.koch-quote-shape')).toHaveAttribute('data-koch-line-draw','playing');
    const restored = await section.evaluate(element => {
        const rail = getComputedStyle(element,'::after');
        const curve = getComputedStyle(element.querySelector('.koch-quote-curve path'));
        return {
            railDelay:parseFloat(rail.getPropertyValue('--koch-rail-delay')),
            railTop:element.getBoundingClientRect().top + element.clientTop + parseFloat(rail.top),
            curveDelay:parseFloat(curve.animationDelay),
            horizontalStart:parseFloat(getComputedStyle(element,'::before').getPropertyValue('--koch-line-above')),
            heroStarted:window.heroRailStarted,
        };
    });
    expect(restored.heroStarted).toBe(false);
    expect(Math.abs(restored.railDelay * 950 - restored.railTop)).toBeLessThan(2);
    expect(restored.curveDelay).toBeLessThan(0);
    expect(restored.horizontalStart).toBeGreaterThan(0);
    expect(restored.horizontalStart).toBeLessThan(100);
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    expect(await page.locator('.koch-home-hero').evaluate(element => getComputedStyle(element,'::after').clipPath)).toBe('none');
});

test('Koch lines stay fully drawn after a scroll jump skips their strip', async ({page,isMobile}) => {
    test.skip(isMobile, 'The decorative rail and arc are desktop artwork.');
    const home = new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(home);
    const section = page.locator('.section-koch_quote:has(.koch-quote-shape)').first();
    const shape = section.locator('.koch-quote-shape');
    await expect(section).not.toBeInViewport();
    await expect(section).toHaveAttribute('data-koch-rail-draw','waiting');
    await expect(shape).toHaveAttribute('data-koch-line-draw','waiting');
    await section.evaluate(element => {
        window.scrollTo({top:Math.ceil(scrollY + element.getBoundingClientRect().bottom + 60),behavior:'instant'});
    });
    await expect.poll(() => section.evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThan(0);
    await expect(section).not.toHaveAttribute('data-koch-rail-draw',/./);
    await expect(section).not.toHaveAttribute('data-koch-line-draw',/./);
    await expect(shape).not.toHaveAttribute('data-koch-line-draw',/./);
    await section.evaluate(async element => {
        element.scrollIntoView({block:'center',behavior:'instant'});
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const lines = await section.evaluate(element => ({
        vertical:getComputedStyle(element,'::after').clipPath,
        horizontal:getComputedStyle(element,'::before').clipPath,
        curve:getComputedStyle(element.querySelector('.koch-quote-curve path')).strokeDasharray,
    }));
    expect(lines).toEqual({vertical:'none',horizontal:'none',curve:'none'});
});

test('Koch quote reveals its lines before the name and review source', async ({page}) => {
    const home = new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(home);
    const quote = page.locator('.koch-quote-text').first();
    await quote.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
    const timings = await quote.evaluate(async element => {
        await new Promise(resolve => {
            if (element.querySelector('.koch-hero-reveal-line')) return resolve();
            const observer = new MutationObserver(() => {
                if (!element.querySelector('.koch-hero-reveal-line')) return;
                observer.disconnect();
                resolve();
            });
            observer.observe(element, {childList:true,subtree:true});
        });
        const lines = [...element.querySelectorAll('.koch-hero-reveal-line > span')];
        const credits = [...element.querySelectorAll('figcaption > span')];
        const timing = node => node.getAnimations()[0].effect.getTiming();
        return {
            lines: lines.map(timing),
            credits: credits.map(timing),
            opacity: credits.map(node=>getComputedStyle(node).opacity),
        };
    });
    expect(timings.lines.length).toBeGreaterThan(1);
    expect(timings.lines[1].delay).toBeGreaterThan(timings.lines[0].delay);
    const last = timings.lines.at(-1);
    expect(timings.credits[0].delay).toBeGreaterThanOrEqual(last.delay + last.duration);
    expect(timings.credits[1].delay).toBeGreaterThan(timings.credits[0].delay);
    expect(timings.opacity).toEqual(['0','0']);
    await expect(quote.locator('figcaption > span').last()).toHaveCSS('opacity','1');
    await expect(quote.locator('.koch-hero-reveal-line')).toHaveCount(0);
});

test('Koch CTA reveals the title lines before fading the link', async ({page}) => {
    const home = new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(home);
    const cta = page.locator('.koch-cta-copy').filter({hasText:'Vandaag aandacht'});
    await cta.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
    const timing = await cta.evaluate(async element => {
        const title = element.querySelector('h2');
        const link = element.querySelector('a');
        if (!title.querySelector('.koch-hero-reveal-line')) {
            await new Promise(resolve => {
                const observer = new MutationObserver(() => { observer.disconnect(); resolve(); });
                observer.observe(title, {childList:true});
            });
        }
        const lines = [...title.querySelectorAll('.koch-hero-reveal-line > span')];
        const last = lines.at(-1).getAnimations()[0].effect.getTiming();
        const fade = link.getAnimations()[0].effect;
        return {count:lines.length, titleEnd:last.delay + last.duration, delay:fade.getTiming().delay,
            opacity:fade.getKeyframes().map(frame => frame.opacity)};
    });
    expect(timing.count).toBeGreaterThan(0);
    expect(timing.delay).toBeGreaterThan(timing.titleEnd);
    expect(timing.opacity).toEqual(['0','1']);
    await expect(cta.locator('a')).toHaveCSS('opacity','1');
    await expect(cta.locator('.koch-hero-reveal-line')).toHaveCount(0);
});

test('Koch photo banner follows the scroll at a fixed size, including on link hover', async ({page,isMobile}) => {
    const home = new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(home);
    const banner = page.locator('.koch-photo-banner.has-image').first();
    const media = banner.locator('.koch-banner-media');
    const photo = media.locator(':scope > img');
    await banner.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
    if (isMobile) {
        await expect(media).toHaveCSS('transform','none');
        return;
    }
    const viewport = await banner.boundingBox();
    const copy = banner.locator('.koch-banner-copy');
    const initial = await copy.boundingBox();
    await expect(media).toHaveCSS('animation-name','koch-banner-parallax');
    const initialPhoto = await photo.boundingBox();
    const initialTransform = await media.evaluate(element => getComputedStyle(element).transform);
    await page.mouse.move(viewport.x+viewport.width*.95,viewport.y+viewport.height*.75);
    await expect(media).toHaveCSS('transform',initialTransform);
    expect(await copy.boundingBox()).toEqual(initial);
    await copy.locator('a').hover();
    const hoveredPhoto = await photo.boundingBox();
    expect(hoveredPhoto.width).toBeCloseTo(initialPhoto.width);
    expect(hoveredPhoto.height).toBeCloseTo(initialPhoto.height);
    expect(await photo.evaluate(element => element.getAnimations().some(animation => animation instanceof CSSTransition))).toBe(false);
    await banner.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
    const photoOffset = () => media.evaluate(element => element.getBoundingClientRect().top - element.parentElement.getBoundingClientRect().top);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const centeredOffset = await photoOffset();
    await page.evaluate(() => window.scrollBy({top:180,behavior:'instant'}));
    await expect.poll(photoOffset).toBeGreaterThan(centeredOffset + 10);
    await expect(photo).toHaveCSS('animation-name','none');
    const reflection = media.locator('.koch-banner-reflection');
    await expect(reflection).toHaveCSS('animation-name','none');
    expect((await reflection.boundingBox()).y).toBeCloseTo((await photo.boundingBox()).y);
    await expect(photo).toHaveCSS('transform','none');
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(media).toHaveCSS('transform','none');
});

test('takeover subject rows rise in sequence while their links stay in place', async ({page}, testInfo) => {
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
            parts: [...tile.children].map(part => {
                const { effect } = part.getAnimations()[0];
                const start = effect.getKeyframes()[0];
                return {
                    delay: effect.getTiming().delay,
                    duration: effect.getTiming().duration,
                    opacity: start.opacity,
                    transform: start.transform,
                };
            }),
        }));
        menu.querySelector('[data-koch-area="erfrecht"]').focus();
        const panel = menu.querySelector('[data-koch-panel="erfrecht"]');
        const rows = [...panel.querySelectorAll('a')].map(row => {
            const rowEffect = row.getAnimations()[0].effect;
            const start = rowEffect.getKeyframes()[0];
            return { delay: rowEffect.getTiming().delay, duration: rowEffect.getTiming().duration, start: start.opacity, offset: start['--koch-menu-row-rise'] };
        });
        const animatedHitAreas = [...panel.querySelectorAll('a, li')].some(row => effect(row)?.moves);
        const first = panel.querySelector('a');
        const firstAnimation = first.getAnimations()[0];
        firstAnimation.pause();
        firstAnimation.currentTime = 0;
        const labelTransform = getComputedStyle(first.querySelector('.koch-link-label')).transform;
        const dividerTransform = getComputedStyle(first, '::before').transform;
        const top = first.getBoundingClientRect().top;
        firstAnimation.currentTime = 500;
        return {
            contentTransform: getComputedStyle(content).transform,
            tiles,
            rows,
            animatedHitAreas,
            labelTransform,
            dividerTransform,
            stationary: first.getBoundingClientRect().top === top,
        };
    });
    expect(animation.contentTransform).toBe('none');
    expect(animation.tiles).toHaveLength(4);
    animation.tiles.forEach((tile, index) => {
        expect(tile.frame).toBe(false);
        expect(tile.parts).toEqual(Array(2).fill({delay: 20 + index * 45, duration: 520, opacity: '0.34', transform: 'translateY(10px)'}));
    });
    expect(animation.rows.length).toBeGreaterThan(1);
    animation.rows.forEach((row, index) => {
        expect(row).toEqual({delay: 200 + index * 95, duration: 760, start: '0.08', offset: '36px'});
    });
    expect(animation.animatedHitAreas).toBe(false);
    expect(animation.stationary).toBe(true);
    expect(animation.labelTransform).toBe('matrix(1, 0, 0, 1, 0, 36)');
    expect(animation.dividerTransform).toBe(animation.labelTransform);

    const menu=page.locator('[data-koch-menu]');
    const tile=menu.locator('[data-koch-area="onroerend-goed"]');
    const text=tile.locator('span').last();
    await expect(text).toHaveCSS('transform','none');
    const initialTop=(await text.boundingBox()).y;
    await tile.hover();
    await expect(menu).toHaveAttribute('data-active-area','onroerend-goed');
    const labels=menu.locator('[data-koch-panel="onroerend-goed"] a');
    const hoveredRows=await labels.evaluateAll(elements=>elements.map(label=>{
        const effect=label.getAnimations()[0].effect;
        const start=effect.getKeyframes()[0];
        return {delay:effect.getTiming().delay,duration:effect.getTiming().duration,start:start.opacity,offset:start['--koch-menu-row-rise']};
    }));
    expect(hoveredRows.length).toBeGreaterThan(1);
    hoveredRows.forEach((row,index)=>{
        expect(row).toEqual({delay:200+index*95,duration:760,start:'0.08',offset:'36px'});
    });
    await expect(tile.locator('.koch-menu-area-icon')).toHaveCSS('transform','none');
    expect((await text.boundingBox()).y).toBeCloseTo(initialTop,1);
});

test('takeover tile and ink share an edge while the right column fades', async ({page}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'The wipe applies to the tile grid.');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    await page.getByRole('button', {name:'Menu',exact:true}).click();
    const menu = page.locator('[data-koch-menu]');
    const edges = await menu.evaluate(element => {
        const clickTile = slug => element.querySelector(`[data-koch-area="${slug}"]`)
            .dispatchEvent(new MouseEvent('click', {bubbles:true, detail:1}));
        const sample = (target, part, origin, surface) => {
            const animation = target.getAnimations().find(item => '--koch-wipe-edge' in item.effect.getKeyframes()[0]);
            animation.pause();
            animation.effect.updateTiming({easing:'linear'});
            const rect = part.getBoundingClientRect();
            const width = parseFloat(animation.effect.getKeyframes()[1]['--koch-wipe-edge']);
            animation.currentTime = ((rect.left + rect.width / 2 - origin) / width) * animation.effect.getTiming().duration;
            const background = surface.backgroundImage;
            const foreground = getComputedStyle(part).backgroundImage;
            const stop = gradient => parseFloat(gradient.match(/(-?[\d.]+)px/)[1]);
            return {
                background,
                foreground,
                sameEdge: Math.abs(origin + stop(background) - rect.left - stop(foreground)) < .1,
                foregroundEdge: stop(foreground),
                halfWidth: rect.width / 2,
            };
        };
        const surface = getComputedStyle(element, '::before');
        const initialColor = surface.backgroundColor;
        clickTile('familierecht');
        const coral = element.querySelector('[data-koch-area="familierecht"]');
        const tile = sample(coral, coral.lastElementChild, coral.getBoundingClientRect().left, getComputedStyle(coral));
        const image = surface.backgroundImage;
        const fade = element.getAnimations({subtree:true}).find(item => item.transitionProperty === 'background-color');
        fade.pause();
        fade.currentTime = 230;
        const details = {
            image,
            middle: surface.backgroundColor,
            endpoints: fade.effect.getKeyframes().map(frame => frame.backgroundColor),
            initialColor,
        };
        return {tile, details};
    });
    expect(edges.tile.background).toContain('rgb(253, 137, 127)');
    expect(edges.tile.foreground).toMatch(/rgb\(59, 63, 64\).*rgb\(255, 255, 255\)/);
    expect(edges.tile.sameEdge).toBe(true);
    expect(edges.tile.foregroundEdge).toBeCloseTo(edges.tile.halfWidth, 1);
    expect(edges.details.image).toBe('none');
    expect(edges.details.initialColor).toBe('rgb(80, 84, 86)');
    expect(edges.details.endpoints).toEqual(['rgb(80, 84, 86)', 'rgb(253, 137, 127)']);
    expect(edges.details.endpoints).not.toContain(edges.details.middle);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(menu.locator('[data-koch-wiping]')).toHaveCount(0);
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

test('Koch quote introduction fades as one group, once, and yields immediately to focus',async({page,isMobile})=>{
    const home=new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.emulateMedia({reducedMotion:'no-preference'});
    if(isMobile)await page.setViewportSize({width:390,height:740});
    await page.goto(home);
    const content=page.locator('.section-koch_quote .koch-circle-copy[data-koch-section-fade]').first();
    await expect(content).toHaveCount(1);
    await expect.poll(()=>content.evaluate(el=>el.getAnimations()[0]?.playState)).toBe('paused');
    await expect(content).toHaveCSS('opacity','0.06');
    await content.scrollIntoViewIfNeeded();
    await expect.poll(()=>content.evaluate(el=>el.getAnimations()[0]?.playState)).toBe('running');
    const fade=await content.evaluate(el=>{
        const animation=el.getAnimations()[0];animation.pause();animation.currentTime=160;
        const frames=animation.effect.getKeyframes();
        return {frames:frames.map(f=>f.opacity),start:frames[0],duration:animation.effect.getTiming().duration,opacity:Number(getComputedStyle(el).opacity),childAnimations:el.getAnimations({subtree:true}).filter(effect=>effect.effect.target!==el).length,lineOpacity:getComputedStyle(el.closest('.section'),'::after').opacity};
    });
    expect(fade.frames).toEqual(['0.06','1']);expect(fade.opacity).toBeGreaterThan(.06);expect(fade.opacity).toBeLessThan(.25);expect(fade.childAnimations).toBe(0);expect(fade.lineOpacity).toBe('1');
    expect(fade.start).toMatchObject({transform:'translateY(44px)'});
    expect(fade.duration).toBe(1050);
    await content.getByRole('link',{name:'Leer ons kennen',exact:true}).focus();
    await expect(content).toHaveCSS('opacity','1');
    await page.evaluate(()=>scrollTo(0,0));await content.scrollIntoViewIfNeeded();
    expect(await content.evaluate(el=>el.getAnimations().length)).toBe(0);
    await page.emulateMedia({reducedMotion:'reduce'});await page.goto(home);
    await content.scrollIntoViewIfNeeded();
    expect(await content.evaluate(el=>({opacity:getComputedStyle(el).opacity,count:el.getAnimations().length}))).toEqual({opacity:'1',count:0});
});

test('Koch FAQ heading and questions fade together, as does the entire form',async({page})=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/rechtsgebieden/onroerend-goed/woning-kopen/',JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const faq=page.locator('.section-accordion .koch-faq').first();
    const form=page.locator('.koch-form-content').first();
    await expect(faq).toHaveAttribute('data-koch-section-fade','');
    await expect(form).toHaveAttribute('data-koch-section-fade','');
    await expect(page.locator('.koch-footer [data-koch-section-fade]')).toHaveCount(0);
    await expect(faq).toHaveCSS('transform','none');
    await expect(faq.getByRole('heading')).toBeAttached();
    await expect(faq.locator('summary').first()).toBeAttached();
    for(const block of [faq,form]){
        await expect(block).toHaveCSS('opacity','0.06');
        await expect(block.locator('[data-koch-section-fade]')).toHaveCount(0);
    }
    for(const block of [faq,form]){
        await block.scrollIntoViewIfNeeded();
        await expect(block).toHaveCSS('opacity','1');
    }
    const icon = await faq.locator('summary').first().evaluate(summary => {
        summary.style.inlineSize = '10rem';
        const lineHeight = parseFloat(getComputedStyle(summary).lineHeight);
        const icon = getComputedStyle(summary, '::after');
        return {
            wraps: summary.getBoundingClientRect().height > lineHeight,
            startsAtFirstLine: icon.alignSelf === 'auto' && getComputedStyle(summary).alignItems === 'start',
            center: parseFloat(icon.marginBlockStart) + parseFloat(icon.height) / 2,
            firstLineCenter: lineHeight / 2,
        };
    });
    expect(icon.wraps && icon.startsAtFirstLine).toBe(true);
    expect(icon.center).toBeCloseTo(icon.firstLineCenter);
});

test('Koch portrait zooms out in place during its right-to-left reveal', async ({page}) => {
    await page.emulateMedia({reducedMotion:'no-preference'});
    const url = new URL('/over-ons/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;
    await page.goto(url);
    const frame = page.locator('.koch-portrait-frame').first();
    const mask = frame.locator('.koch-portrait-mask');
    const portrait = frame.locator('img');
    const sources = await portrait.evaluate(img => [img.src,...img.srcset.split(',').map(source=>source.trim().split(' ')[0])]);
    let releaseImage;
    const imageGate = new Promise(resolve => { releaseImage = resolve; });
    let requested = false;
    await page.route(url => sources.includes(url.href), async route => {
        requested = true;
        await imageGate;
        await route.continue();
    });
    try {
        await page.addInitScript(() => {
            let hidden = true;
            Object.defineProperty(document, 'hidden', { get: () => hidden });
            const portraitSourcePending = image => image.closest('.koch-portrait-frame') && !image.naturalWidth;
            const complete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete');
            const currentSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'currentSrc');
            // WebKit may expose this combination before choosing a source for the lazy portrait.
            Object.defineProperty(HTMLImageElement.prototype, 'complete', {
                ...complete, get() { return Boolean(portraitSourcePending(this)) || complete.get.call(this); },
            });
            Object.defineProperty(HTMLImageElement.prototype, 'currentSrc', {
                ...currentSrc, get() { return portraitSourcePending(this) ? '' : currentSrc.get.call(this); },
            });
            window.setTestTabHidden = value => {
                hidden = value;
                document.dispatchEvent(new Event('visibilitychange'));
            };
        });
        await page.reload({waitUntil:'domcontentloaded'});
        await expect.poll(() => frame.evaluate(element => element.getAnimations({subtree:true})
            .map(animation => animation.playState))).toEqual(['paused', 'paused']);
        await page.evaluate(() => window.setTestTabHidden(false));
        await frame.evaluate(element => {
            const bounds = element.getBoundingClientRect();
            window.scrollTo({top:scrollY + bounds.top - innerHeight + bounds.height * .1, behavior:'instant'});
        });
        await expect.poll(() => requested).toBe(true);
        await expect.poll(() => frame.evaluate(element => {
            const mask = element.querySelector('.koch-portrait-mask');
            return Math.round(mask.getBoundingClientRect().left - element.getBoundingClientRect().right);
        })).toBe(0);
    } finally {
        releaseImage();
    }
    await portrait.evaluate(image => image.decode());
    await page.evaluate(() => {
        window.setTestTabHidden(true);
        window.setTestTabHidden(false);
    });
    await page.waitForTimeout(1100);
    expect(await frame.evaluate(element => element.getAnimations({subtree:true})
        .map(animation => animation.playState))).toEqual(['paused', 'paused']);
    await frame.evaluate(element => element.scrollIntoView({block:'center',behavior:'instant'}));
    await expect.poll(() => frame.evaluate(element => element.getAnimations({subtree:true})
        .map(animation => animation.playState))).toEqual(['running', 'running']);
    const geometry = await frame.evaluate(element => {
        const mask = element.querySelector('.koch-portrait-mask');
        const image = mask.querySelector('img');
        const animations = element.getAnimations({subtree:true});
        const sample = () => {
            const bounds = element.getBoundingClientRect();
            const photo = image.getBoundingClientRect();
            const y = photo.top + photo.height / 2;
            const isPhoto = x => document.elementFromPoint(x, y) === image;
            return {
                edge: (mask.getBoundingClientRect().left - bounds.left) / bounds.width,
                offset: (photo.left + photo.right - bounds.left - bounds.right) / 2,
                scale: photo.width / bounds.width,
                leftVisible: isPhoto(bounds.left + 1),
                rightVisible: isPhoto(bounds.right - 1),
            };
        };
        animations.forEach(animation => { animation.pause(); animation.currentTime = 0; });
        const start = sample();
        animations.forEach(animation => { animation.currentTime = 525; });
        const halfway = sample();
        animations.forEach(animation => animation.finish());
        return {start, halfway, finished:sample()};
    });
    for (const {offset} of Object.values(geometry)) expect(Math.abs(offset)).toBeLessThan(.5);
    expect(geometry.start.scale).toBeCloseTo(1.1, 3);
    expect(geometry.halfway.scale).toBeGreaterThan(1);
    expect(geometry.halfway.scale).toBeLessThan(geometry.start.scale);
    expect(geometry.finished.scale).toBeCloseTo(1, 3);
    expect(geometry.halfway.edge).toBeGreaterThan(0);
    expect(geometry.halfway.edge).toBeLessThan(1);
    expect(geometry.halfway.leftVisible).toBe(false);
    expect(geometry.halfway.rightVisible).toBe(true);
    expect(geometry.finished.leftVisible).toBe(true);
    await expect(mask).toHaveCSS('transform','none');
    await expect(portrait).toHaveCSS('transform','none');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    await expect(mask).toHaveCSS('transform','none');
    await expect(portrait).toHaveCSS('transform','none');
});

test('Koch mobile menu staggers every visible row on each view', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'The stacked menu views are mobile controls.');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(new URL('/', JSON.parse(fs.readFileSync(statePath)).pages.long).href);
    const menu = page.locator('[data-koch-menu]');
    const toggle = page.locator('[data-takeover-toggle]');
    const assertFade = async (view, selector) => {
        const { rows, wrongTargets } = await menu.evaluate((element, selector) => {
            const visible = [...element.querySelectorAll(selector)]
                .filter(row => row.getClientRects().length)
                .sort((a,b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
            visible.push(...[...element.querySelectorAll('.koch-menu-actions a')].filter(row => row.getClientRects().length));
            const animations = element.getAnimations({subtree:true}).filter(animation =>
                Number(animation.effect.getKeyframes()[0].opacity) === .08);
            return {
                rows: visible.map(row => animations.filter(animation => animation.effect.target === row).map(animation => {
                    const {delay, duration} = animation.effect.getTiming();
                    const frames = animation.effect.getKeyframes();
                    return {
                        delay, duration, end:frames[1].opacity,
                        distance:frames[0]['--koch-menu-row-rise'] || frames[0].transform,
                        divider:row.closest('.koch-menu-actions') ? null : getComputedStyle(row,'::before').transform,
                    };
                })),
                wrongTargets: animations.some(animation => !visible.includes(animation.effect.target)),
            };
        }, selector);
        await expect(menu).toHaveAttribute('data-mobile-view', view);
        expect(rows.length).toBeGreaterThan(2);
        expect(wrongTargets).toBe(false);
        rows.forEach((row, index) => {
            expect(row).toHaveLength(1);
            expect(row[0]).toMatchObject({delay:200 + index * 95, duration:760, end:'1'});
            if (row[0].divider === null) expect(row[0].distance).toBe('translateY(36px)');
            else {
                expect(row[0].distance).toBe('36px');
                expect(row[0].divider).toMatch(/^matrix/);
            }
        });
    };
    const primaryRows = '.koch-menu-primary a';
    const areaRows = '[data-koch-area], [data-koch-menu-back]';
    const subjectRows = '[data-koch-panel] a, [data-koch-subject-back]';
    const aboutRows = '[data-koch-about-panel] a, [data-koch-about-back]';
    await toggle.tap();
    await assertFade('primary', primaryRows);
    await menu.locator('[data-koch-menu-reset]').tap();
    await assertFade('areas', areaRows);
    await menu.locator('[data-koch-area]').first().tap();
    await assertFade('subjects', subjectRows);
    await menu.locator('[data-koch-panel]:not([hidden]) [data-koch-subject-back]').tap();
    await assertFade('areas', areaRows);
    await menu.locator('[data-koch-menu-back]').tap();
    await assertFade('primary', primaryRows);
    await menu.locator('[data-koch-menu-about]').tap();
    await assertFade('about', aboutRows);
    await menu.locator('[data-koch-about-back]').tap();
    await assertFade('primary', primaryRows);
    await toggle.tap();
    await toggle.tap();
    await assertFade('primary', primaryRows);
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
    const firstLink=menu.getByRole('link',{name:'Over Koch',exact:true});
    const underline=await firstLink.evaluate(row=>{
        const animation=row.getAnimations().find(item=>'--koch-menu-row-rise' in item.effect.getKeyframes()[0]);
        animation.pause();
        animation.currentTime=0;
        const line=getComputedStyle(row,'::before');
        const state={
            anchorBackground:getComputedStyle(row).backgroundImage,
            lineBackground:line.backgroundImage,
            size:line.backgroundSize,
            offset:line.transform,
            labelOffset:getComputedStyle(row.querySelector('.koch-link-label')).transform,
        };
        animation.finish();
        return state;
    });
    expect(underline.anchorBackground).toBe('none');
    expect(underline.lineBackground).toMatch(/^linear-gradient/);
    expect(underline.size).toBe('0px 2px');
    expect(underline.offset).toBe('matrix(1, 0, 0, 1, 0, 36)');
    expect(underline.offset).toBe(underline.labelOffset);
    const current=menu.locator('[data-koch-preview-current] img');
    await expect(current).toBeVisible();
    const faq=menu.getByRole('link',{name:'Veelgestelde vragen',exact:true});
    const faqId=await faq.getAttribute('data-koch-about-image');
    const faqSrc=await menu.locator(`template[data-koch-preview-image="${faqId}"]`).evaluate(template=>template.content.querySelector('img').getAttribute('src'));
    await faq.hover();
    await expect(current).toHaveAttribute('src',faqSrc);
    await expect(menu.locator('.koch-menu-preview-outgoing')).toHaveCount(0);

    const contact=menu.getByRole('link',{name:'Contactgegevens',exact:true});
    await contact.hover();
    expect(await current.getAttribute('src')).toBe(faqSrc);
    await expect(contact).toHaveCSS('background-size','100% 2px');
    await expect(current).not.toHaveAttribute('src',faqSrc);
    await expect(menu.locator('.koch-menu-preview-outgoing img')).toHaveAttribute('src',faqSrc);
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
