const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const {chooseArea}=require('./koch-menu-helpers.cjs');

test('Koch mobile takeover follows the Figma levels, returns focus and keeps its action visible',async({page})=>{
    await page.setViewportSize({width:375,height:812});
    await page.emulateMedia({reducedMotion:'reduce'});
    const state=JSON.parse(fs.readFileSync(statePath));
    await page.goto(new URL('/',state.pages.long).href);
    const toggle=page.locator('[data-takeover-toggle]'),menu=page.locator('[data-koch-menu]');
    const search=page.locator('.koch-header-search');
    for (const control of [search,toggle]) {
        await expect(control).toHaveCSS('width','44px');
        await expect(control).toHaveCSS('height','44px');
        await expect(control).toHaveCSS('border-radius','50%');
        if (await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches)) {
            await control.hover();
            await expect(control).toHaveCSS('background-color','rgba(80, 84, 86, 0.1)');
        }
    }
    await toggle.click();
    await expect(menu).toHaveAttribute('data-mobile-view','primary');
    await expect(menu.locator('.koch-menu-areas')).toBeHidden();
    const dossier=menu.getByRole('link',{name:'Mijn dossier',exact:true});
    await expect(dossier).toBeVisible();
    const desktopDossier = page.locator('.koch-topbar a').filter({hasText: /^Mijn dossier$/});
    const dossierUrl = await desktopDossier.getAttribute('href');
    expect(dossierUrl).toMatch(/^https?:\/\//);
    await expect(dossier).toHaveAttribute('href', dossierUrl);
    await expect(dossier).toHaveCSS('font-size','16px');
    await expect(dossier).toHaveCSS('font-weight','600');
    await expect(dossier.locator('.koch-link-label')).toHaveText('Mijn dossier');
    const root=menu.locator('[data-koch-menu-reset]');
    const quote=menu.locator('.koch-menu-actions .btn');
    const logo=page.locator('.header-brand-logo-image').first();
    const expectAligned=async row=>{
        const [rowBox,logoBox,toggleBox,dossierBox,quoteBox]=await Promise.all(
            [row,logo,toggle,dossier,quote].map(locator=>locator.boundingBox())
        );
        const icon = await toggle.evaluate(el => {
            const menu = getComputedStyle(el, '::before');
            const close = getComputedStyle(el, '::after');
            return {
                menuInset:parseFloat(menu.backgroundPositionX.match(/- ([\d.]+)px/)?.[1]),
                closePosition:close.backgroundPosition,
            };
        });
        expect(logoBox.x).toBeCloseTo(rowBox.x,1);
        expect(dossierBox.x).toBeCloseTo(rowBox.x,1);
        expect(toggleBox.x+toggleBox.width-icon.menuInset).toBeCloseTo(rowBox.x+rowBox.width,1);
        expect(icon.closePosition).toBe('50% 50%');
        expect(quoteBox.x+quoteBox.width).toBeCloseTo(rowBox.x+rowBox.width,1);
    };
    for(const width of [320,767,375]) {
        await page.setViewportSize({width,height:812});
        await expectAligned(root);
    }
    const rowStyle=locator=>locator.evaluate(el=>{
        const s=getComputedStyle(el);
        return {font:[s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight],color:s.color,divider:s.borderBottomColor,height:s.minHeight};
    });
    const primaryStyle=await rowStyle(root);
    expect(primaryStyle.font).toEqual(['"Source Sans Pro", sans-serif','20px','300','28px']);
    expect(primaryStyle.color).toBe('rgb(255, 255, 255)');
    expect(await toggle.evaluate(el=>getComputedStyle(el,'::after').backgroundSize)).toBe('auto 16px');
    expect((await root.boundingBox()).y).toBeLessThan(200);
    await expect(menu.locator('.koch-menu-actions .btn')).toBeInViewport();
    await expect(menu.locator('.koch-menu-actions .btn')).toHaveCSS('font-weight','700');
    await root.click();
    await expect(menu).toHaveAttribute('data-mobile-view','areas');
    await expect(dossier).toBeInViewport();
    await expect(menu.locator('[data-koch-area]').first()).toBeFocused();
    await expect(menu.locator('.koch-menu-area-icon').first()).toHaveCSS('width','18px');
    expect(await rowStyle(menu.locator('[data-koch-area]').first())).toEqual(primaryStyle);
    const tile=menu.locator('[data-koch-area]').first();
    await expectAligned(tile);
    if(await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches)){
        await tile.hover();
        await expect(tile).toHaveCSS('background-size','100% 2px');
        await expect(tile.locator('.koch-menu-area-icon')).toHaveCSS('transform','none');
    }
    await expect(menu.locator('[data-koch-menu-back]')).toHaveCSS('border-bottom-width','1px');
    expect(await rowStyle(menu.locator('[data-koch-menu-back]'))).toEqual(primaryStyle);
    await page.keyboard.press('ArrowDown');
    const second=menu.locator('[data-koch-area]').nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveCSS('background-size','100% 2px');
    await expect(menu).toHaveAttribute('data-mobile-view','areas');
    const family=menu.locator('[data-koch-area="familierecht"]');
    await family.focus();
    await page.keyboard.press('ArrowRight');
    await expect(menu).toHaveAttribute('data-mobile-view','subjects');
    const panel=menu.locator('[data-koch-panel="familierecht"]');
    const overview=panel.locator('.koch-menu-overview');
    const back=panel.locator('[data-koch-subject-back]');
    await expectAligned(overview);
    await expect(overview).toBeFocused();
    const subjectStyle=await rowStyle(panel.locator('li a').first());
    expect(subjectStyle.font).toEqual(primaryStyle.font);
    expect(subjectStyle.height).toBe(primaryStyle.height);
    expect(subjectStyle.color).toBe('rgb(59, 63, 64)');
    expect(await rowStyle(overview)).toEqual(subjectStyle);
    expect(await rowStyle(back)).toEqual(subjectStyle);
    expect((await back.boundingBox()).width).toBeCloseTo((await overview.boundingBox()).width,1);
    await expect(menu.locator('.koch-menu-actions .btn')).toBeInViewport();
    await expect(dossier).toBeInViewport();
    await page.keyboard.press('ArrowLeft');
    await expect(family).toBeFocused();
    await menu.locator('[data-koch-menu-back]').click();
    await expect(root).toBeFocused();
    await expect(menu).toHaveAttribute('data-mobile-view','primary');
    const about=menu.locator('[data-koch-menu-about]');await about.click();
    await expect(menu).toHaveAttribute('data-mobile-view','about');
    await expectAligned(menu.locator('[data-koch-about-back]'));
    expect(await rowStyle(menu.locator('[data-koch-about-panel] li a').first())).toEqual(primaryStyle);
    expect(await rowStyle(menu.locator('[data-koch-about-back]'))).toEqual(primaryStyle);
    await expect(dossier).toBeInViewport();
    await menu.locator('[data-koch-about-back]').click();await expect(about).toBeFocused();
    await page.keyboard.press('Escape');await expect(toggle).toBeFocused();
    await toggle.click();await expect(menu).toHaveAttribute('data-mobile-view','primary');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Koch tablet menu follows the Figma two-column states and keeps a keyboard return',async({page})=>{
    await page.setViewportSize({width:768,height:844});
    const state=JSON.parse(fs.readFileSync(statePath));
    await page.goto(new URL('/',state.pages.long).href);
    await page.emulateMedia({reducedMotion:'reduce'});
    const header=page.locator('.header');
    const quote=header.getByRole('link',{name:'Offerte aanvragen',exact:true});
    const search=header.getByRole('link',{name:'Zoeken op de website'});
    const toggle=header.getByRole('button',{name:'Menu',exact:true});
    await expect(quote).toBeVisible();
    const logo = await header.locator('.header-brand-logo-image').boundingBox();
    expect(Math.round(logo.width)).toBe(167);
    expect(logo.x).toBe(64);
    await expect(search.locator('img')).toHaveCSS('width','18px');
    const [quoteBox,searchBox,toggleBox]=await Promise.all([quote.boundingBox(),search.boundingBox(),toggle.boundingBox()]);
    expect(searchBox.x-quoteBox.x-quoteBox.width).toBeCloseTo(16,1);
    expect(toggleBox.x-searchBox.x-searchBox.width).toBeCloseTo(16,1);
    await toggle.click();
    const menu=page.locator('[data-koch-menu]');
    await expect(menu).toHaveAttribute('data-tablet-view','primary');
    await expect(menu.locator('.koch-menu-areas')).toBeHidden();
    await expect(menu.getByRole('link',{name:'Mijn dossier',exact:true})).toBeVisible();
    await expect(menu.locator('[data-koch-menu-preview]')).toBeVisible();
    await menu.locator('[data-koch-menu-about]').click();
    await expect(menu.locator('[data-koch-about-panel]')).toBeVisible();
    const primary=await menu.locator('.koch-menu-primary').boundingBox();
    const about=await menu.locator('[data-koch-about-panel]').boundingBox();
    expect(about.x).toBeGreaterThanOrEqual(primary.x+primary.width-1);
    await menu.locator('[data-koch-menu-reset]').click();
    await expect(menu).toHaveAttribute('data-tablet-view','areas');
    await expect(menu.locator('.koch-menu-primary')).toBeHidden();
    await expect(menu.locator('[data-koch-area]').first()).toBeFocused();
    const tiles=await menu.locator('.koch-menu-areas').boundingBox();
    const detail=await menu.locator('[data-koch-panel]:not([hidden])').boundingBox();
    expect(detail.x).toBeGreaterThanOrEqual(tiles.x+tiles.width-1);
    const back = menu.locator('[data-koch-menu-back]');
    const root = menu.locator('[data-koch-menu-reset]');
    if(await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches)){
        const second = menu.locator('[data-koch-area]').nth(1);
        await second.hover();
        await page.waitForTimeout(220);
        await expect(second).toHaveAttribute('aria-pressed','false');
        await second.click();
        await expect(second).toHaveAttribute('aria-pressed','true');
    }
    for(const [width,height] of [[810,610],[820,500]]){
        await page.setViewportSize({width,height});
        await back.scrollIntoViewIfNeeded();
        const button = await back.boundingBox();
        const firstTile = await menu.locator('[data-koch-area]').first().boundingBox();
        expect(button.y + button.height).toBeLessThanOrEqual(firstTile.y);
        expect(button.height).toBeGreaterThanOrEqual(44);
    }
    await back.click();
    await expect(root).toBeFocused();
    await expect(menu).toHaveAttribute('data-tablet-view','primary');
    if(await page.evaluate(()=>matchMedia('(hover:hover) and (pointer:fine)').matches)){
        await menu.locator('[data-koch-menu-about]').hover();
        await root.hover();
        await page.waitForTimeout(220);
        await expect(menu).toHaveAttribute('data-tablet-view','primary');
        await expect(menu.locator('.koch-menu-areas')).toBeHidden();
    }
    await root.press('Enter');
    await expect(menu).toHaveAttribute('data-tablet-view','areas');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button',{name:'Menu',exact:true})).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Koch desktop accent starts exactly at the right edge of the tiles', async ({page}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'The three-column menu is desktop-only.');
    const state = JSON.parse(fs.readFileSync(statePath));
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.goto(new URL('/', state.pages.long).href);
    await page.getByRole('button', {name: 'Menu', exact: true}).click();
    const menu = page.locator('[data-koch-menu]');
    for(const width of [992,1199,1200,1440,1920]){
        await page.setViewportSize({width,height:900});
        const bounds=await menu.evaluate(element=>{
            const tiles=[...element.querySelectorAll('.koch-menu-area')].map(tile=>tile.getBoundingClientRect());
            const photo=element.querySelector('.koch-menu-preview img').getBoundingClientRect();
            return {
                middle:tiles[2].top-tiles[0].bottom,
                top:tiles[1].top-photo.top,
                bottom:tiles[3].bottom-photo.bottom,
                right:tiles[1].right-photo.left,
                columns:tiles[0].right-tiles[1].left,
            };
        });
        for(const [edge,gap] of Object.entries(bounds))expect(Math.abs(gap),`${edge} at ${width}px`).toBeLessThan(.1);
    }
    await menu.locator('[data-koch-area="ondernemingsrecht"]').click();

    for (const width of [992, 1199, 1200, 1306, 1440, 1920]) {
        await page.setViewportSize({width, height: 900});
        const edges = await menu.evaluate(element => ({
            tiles: element.querySelector('.koch-menu-areas').getBoundingClientRect().right,
            panel: element.querySelector('[data-koch-panel]:not([hidden])').getBoundingClientRect().left,
            accent: element.getBoundingClientRect().left + parseFloat(getComputedStyle(element, '::before').left),
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
        }));
        expect(Math.abs(edges.tiles - edges.accent), `tile edge at ${width}px`).toBeLessThan(.1);
        expect(Math.abs(edges.panel - edges.accent), `panel edge at ${width}px`).toBeLessThan(.1);
        expect(edges.scrollWidth).toBe(edges.clientWidth);
    }
});

test('Koch desktop takeover stays in place when switching panels in short windows', async ({page}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'The three-column menu is desktop-only.');
    await page.emulateMedia({reducedMotion:'reduce'});
    const state = JSON.parse(fs.readFileSync(statePath));
    await page.goto(new URL('/over-ons/', state.pages.long).href);
    const menu = page.locator('[data-koch-menu]');
    await page.locator('[data-takeover-toggle]').click();
    const geometry = () => menu.evaluate(element => {
        const top = selector => element.querySelector(selector).getBoundingClientRect().top;
        return {
            primary: top('.koch-menu-primary'),
            credit: top('.koch-menu-credit'),
            scrollHeight: element.scrollHeight,
            scrollTop: element.scrollTop,
        };
    });
    for (const [width,height] of [[1016,710],[1440,540],[1673,715]]) {
        await page.setViewportSize({width,height});
        const initial = await geometry();
        await menu.locator('[data-koch-menu-about]').click();
        expect(await geometry()).toEqual(initial);
        await expect(menu.locator('.koch-menu-credit')).toBeInViewport({ratio:1});
        await menu.locator('[data-koch-menu-reset]').click();
        await menu.locator('[data-koch-area]').first().click();
        expect(await geometry()).toEqual(initial);
    }
});

test('Koch Over ons opens its own submenu and restores the area grid',async({page},testInfo)=>{
    const state=JSON.parse(fs.readFileSync(statePath));
    const imageRequests=new Set();
    page.on('request',request=>{if(request.resourceType()==='image')imageRequests.add(request.url());});
    await page.goto(new URL('/',state.pages.long).href);
    const opener=page.getByRole('button',{name:'Menu',exact:true});
    await opener.click();
    const menu=page.locator('[data-koch-menu]');
    const about=menu.locator('[data-koch-menu-about]');
    const panel=menu.locator('[data-koch-about-panel]');
    await about.click();
    await expect(about).toHaveAttribute('aria-expanded','true');
    await expect(panel).toBeVisible();
    await expect(menu.locator('.koch-menu-areas')).toBeHidden();
    for(const [name,path] of [['Over Koch','/over-ons/'],['Ons team','/ons-team/'],['Veelgestelde vragen','/veelgestelde-vragen/'],['Contactgegevens','/contact/']]){
        const link=panel.getByRole('link',{name,exact:true});
        await expect(link).toHaveAttribute('href',new URL(path,state.pages.long).href);
    }
    const team=panel.getByRole('link',{name:'Ons team',exact:true});
    const currentPreview=menu.locator('[data-koch-preview-current] img');
    let teamCandidates=[];
    if(testInfo.project.name==='desktop'){
        await about.hover();
        await expect(about).toHaveCSS('background-image','none');
        await expect(about.locator('.koch-link-label')).toHaveCSS('background-size','100% 1px');
        const first=panel.getByRole('link',{name:'Over Koch',exact:true});
        await expect(first).toHaveCSS('color','rgb(184, 186, 186)');
        await expect(first).toHaveCSS('background-size','0px 2px');
        await expect(team).toHaveCSS('font-weight','400');
        await expect(team).toHaveCSS('color','rgb(184, 186, 186)');
        const firstId=await first.getAttribute('data-koch-about-image');
        await expect.poll(async()=>currentPreview.evaluate(img=>img.complete&&img.naturalWidth>0&&img.currentSrc)).toContain('koch-figma-over-ons');
        await expect(menu.locator(`template[data-koch-preview-image="${firstId}"]`)).toHaveCount(1);
        const imageId=await team.getAttribute('data-koch-about-image');
        teamCandidates=await menu.locator(`template[data-koch-preview-image="${imageId}"]`).evaluate(template=>{
            const img=template.content.querySelector('img');
            return [img.src,...img.srcset.split(',').map(candidate=>candidate.trim().split(/\s+/)[0])];
        });
        expect(teamCandidates.some(url=>imageRequests.has(url))).toBe(false);
        const reachesPhoto=await panel.evaluate(el=>{
            const photo=el.closest('[data-koch-menu]').querySelector('[data-koch-menu-preview]');
            return Math.abs(el.getBoundingClientRect().right-photo.getBoundingClientRect().left)<1;
        });
        expect(reachesPhoto).toBe(true);

        const center = async link => {
            const {x,y,width,height}=await link.boundingBox();
            return [x+width/2,y+height/2];
        };
        const initialPreview = await currentPreview.evaluate(img=>img.currentSrc);
        const faq = panel.getByRole('link',{name:'Veelgestelde vragen',exact:true});
        const contact = panel.getByRole('link',{name:'Contactgegevens',exact:true});
        const [teamX,teamY] = await center(team);
        await page.mouse.move(teamX,teamY);
        await page.waitForTimeout(140);
        await page.mouse.move(teamX+2,teamY);
        await page.waitForTimeout(140);
        expect(await currentPreview.evaluate(img=>img.currentSrc)).toBe(initialPreview);
        await page.mouse.move(...await center(faq));
        await page.waitForTimeout(140);
        await page.mouse.move(...await center(contact));
        expect(await currentPreview.evaluate(img=>img.currentSrc)).toBe(initialPreview);
        await expect(contact).toHaveCSS('background-size','100% 2px');
        await expect.poll(()=>currentPreview.evaluate(img=>img.currentSrc)).not.toBe(initialPreview);
        expect(teamCandidates.some(url=>imageRequests.has(url))).toBe(false);
        await page.mouse.move(...await center(about));
        await expect(contact).toHaveCSS('background-size','0px 2px');
        await expect.poll(()=>currentPreview.evaluate(img=>img.currentSrc)).toBe(initialPreview);
        await team.hover();
        await expect.poll(async()=>teamCandidates.includes(await currentPreview.evaluate(img=>img.currentSrc))).toBe(true);
        await page.mouse.move(...await center(about));
        await expect.poll(()=>currentPreview.evaluate(img=>img.currentSrc)).toBe(initialPreview);
    }
    await team.focus();
    await expect(team).toBeFocused();
    if(testInfo.project.name!=='desktop')await expect(currentPreview).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await expect(menu).toHaveAttribute('aria-hidden','true');
    await opener.click();
    await expect(panel).toBeHidden();
    if(testInfo.project.name==='mobile'){
        await expect(menu.locator('.koch-menu-primary')).toBeVisible();
        await about.click();
        await expect(panel).toBeVisible();
        await menu.locator('[data-koch-about-back]').click();
        await expect(about).toBeFocused();
        await menu.locator('[data-koch-menu-reset]').click();
        await expect(panel).toBeHidden();
        await expect(menu.locator('.koch-menu-areas')).toBeVisible();
        return;
    }
    await expect(menu.locator('.koch-menu-areas')).toBeVisible();
    if(testInfo.project.name==='desktop')await about.hover();else await about.focus();
    await expect(panel).toBeVisible();
    await expect.poll(()=>panel.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
    const root=menu.locator('[data-koch-menu-reset]');
    if(testInfo.project.name==='desktop') {
        await root.hover();
        expect(await about.getAttribute('aria-expanded')).toBe('true');
        await team.hover();
        await page.waitForTimeout(200);
        await expect(panel).toBeVisible();
        await root.hover();
    } else await root.focus();
    await expect(panel).toBeHidden();
    await expect(menu.locator('.koch-menu-areas')).toBeVisible();
    await expect(about).toHaveAttribute('aria-expanded','false');
    await about.focus();
    await expect(panel).toBeVisible();
    await root.focus();
    await expect(panel).toBeHidden();
    await about.focus();
    await expect(panel).toBeVisible();
    await menu.locator('[data-koch-menu-reset]').click();
    await expect(panel).toBeHidden();
    expect(await panel.evaluate(e=>e.inert)).toBe(true);
    await expect(about).toHaveAttribute('aria-expanded','false');
    await expect(menu.locator('.koch-menu-areas')).toBeVisible();
    const plain=menu.locator('.koch-menu-primary').getByRole('link',{name:'Kennisoverzicht',exact:true});
    const preview=menu.locator('[data-koch-menu-preview]');
    const overlay=()=>menu.locator('.koch-takeover-content').evaluate(el=>{
        const style=getComputedStyle(el,'::before');
        const row=el.querySelector('.koch-menu-details').getBoundingClientRect();
        const height=parseFloat(style.blockSize);
        const gridTop=el.getBoundingClientRect().top+parseFloat(getComputedStyle(el).paddingBlockStart);
        return {area:style.gridArea,top:gridTop+parseFloat(style.insetBlockStart)-height/2,
            translate:style.translate,height,rowTop:row.top,rowHeight:row.height};
    });
    await about.hover();
    await expect(panel).toBeVisible();
    const photoPosition=(await preview.boundingBox()).x;
    const aboutOverlay=await overlay();
    expect(aboutOverlay).toMatchObject({area:'1 / 2 / 2 / -1',translate:'0px -50%'});
    expect(aboutOverlay.top).toBeCloseTo(aboutOverlay.rowTop,1);
    expect(aboutOverlay.height).toBeCloseTo(aboutOverlay.rowHeight,1);
    await plain.hover();
    await expect(panel).toBeHidden();
    await expect(about).toHaveAttribute('aria-expanded','false');
    await expect(menu.locator('.koch-menu-areas')).toBeHidden();
    await expect(preview).toBeVisible();
    expect((await preview.boundingBox()).x).toBeCloseTo(photoPosition,1);
    expect(await overlay()).toEqual(aboutOverlay);
    await root.hover();
    await menu.locator('[data-koch-area="onroerend-goed"]').hover();
    await expect(menu.locator('[data-koch-panel="onroerend-goed"]')).toBeVisible();
    await plain.hover();
    await expect(menu.locator('[data-koch-panel="onroerend-goed"]')).toBeHidden();
    await expect(preview).toBeVisible();
    await about.focus();
    await page.keyboard.press('Enter');
    await expect(panel.getByRole('link',{name:'Over Koch',exact:true})).toBeFocused();
    await plain.focus();
    await expect(panel).toBeHidden();
    await page.keyboard.press('Escape');
    const aboutOpener=page.locator('[data-takeover-open="about"]');
    const areaOpener=page.locator('[data-takeover-open="areas"]');
    await expect(aboutOpener.locator('.koch-takeover-chevron')).toBeVisible();
    await expect(areaOpener.locator('.koch-takeover-chevron')).toBeVisible();
    await aboutOpener.click();
    await expect(panel).toBeVisible();
    await expect(aboutOpener).toHaveAttribute('aria-expanded','true');
    await expect(areaOpener).toHaveAttribute('aria-expanded','false');
    await areaOpener.click();
    await expect(panel).toBeHidden();
    await expect(menu.locator('.koch-menu-areas')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(areaOpener).toBeFocused();
    await aboutOpener.focus();
    await page.keyboard.press('Enter');
    await expect(panel.getByRole('link',{name:'Over Koch',exact:true})).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(aboutOpener).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('Koch header opens a submenu only after the desktop pointer settles',async({page},testInfo)=>{
    test.skip(testInfo.project.name!=='desktop','Requires a desktop mouse');
    const state=JSON.parse(fs.readFileSync(statePath));
    await page.goto(new URL('/',state.pages.long).href);
    const menu=page.locator('[data-koch-menu]');
    const areas=page.locator('[data-takeover-open="areas"]');
    const about=page.locator('[data-takeover-open="about"]');
    await areas.hover();
    await expect(menu).toHaveAttribute('aria-hidden','true');
    await page.mouse.move(20,20);
    await page.waitForTimeout(300);
    await expect(menu).toHaveAttribute('aria-hidden','true');
    await areas.hover();
    await expect(menu.locator('.koch-menu-areas')).toBeVisible();
    await about.hover();
    await expect(menu.locator('[data-koch-about-panel]')).toBeVisible();
    await expect(menu.locator('[data-koch-preview-current] img')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-hidden','true');
});

test('Koch desktop search keeps its hit area with a compact hover circle',async({page},testInfo)=>{
    test.skip(testInfo.project.name!=='desktop','Requires the desktop topbar');
    const state=JSON.parse(fs.readFileSync(statePath));
    await page.goto(new URL('/',state.pages.long).href);
    const search=page.locator('.koch-topbar-search');
    const hitArea=await search.boundingBox();
    await search.hover();
    await expect.poll(()=>search.evaluate(el=>{
        const circle=getComputedStyle(el,'::before');
        return [circle.width,circle.height,circle.backgroundColor];
    })).toEqual(['28px','28px','rgba(80, 84, 86, 0.1)']);
    expect(await search.boundingBox()).toEqual(hitArea);
    await page.mouse.move(0,0);
    await page.keyboard.press('Tab');
    await search.focus();
    await expect.poll(()=>search.evaluate(el=>getComputedStyle(el,'::before').outlineStyle)).toBe('solid');
});

test('crossing a takeover tile keeps the current links open until the pointer settles',async({page},testInfo)=>{
    test.skip(testInfo.project.name==='mobile','Pointer hover applies to the desktop menu.');
    const fixtureState=JSON.parse(fs.readFileSync(statePath));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(new URL('/',fixtureState.pages.long).href);
    await page.getByRole('button',{name:'Onze rechtsgebieden',exact:true}).click();
    const menu=page.locator('[data-koch-menu]');
    const center=async locator=>{
        const {x,y,width,height}=await locator.boundingBox();
        return [x+width/2,y+height/2];
    };
    for (const [source,neighbor] of [['onroerend-goed','familierecht'],['ondernemingsrecht','erfrecht']]) {
        const tile=menu.locator(`[data-koch-area="${source}"]`);
        const adjacent=menu.locator(`[data-koch-area="${neighbor}"]`);
        await tile.click();
        await expect(menu).toHaveAttribute('data-active-area',source);
        const link=menu.locator(`[data-koch-panel="${source}"] .koch-menu-overview`);
        const neighborCenter=await center(adjacent);
        const linkCenter=await center(link);
        await page.mouse.move(...neighborCenter);
        const hoverDelay = await adjacent.evaluate(button => {
            const schedule = window.setTimeout;
            const delays = [];
            window.setTimeout = (callback, delay, ...args) => {
                delays.push(delay);
                return schedule(callback, delay, ...args);
            };
            try {
                button.dispatchEvent(new PointerEvent('pointermove', {pointerType:'mouse', bubbles:true}));
            } finally {
                window.setTimeout = schedule;
            }
            return delays;
        });
        expect(hoverDelay).toContain(100);
        expect(await menu.getAttribute('data-active-area')).toBe(source);
        await page.mouse.move(...linkCenter);
        expect(await link.evaluate(el=>el.matches(':hover'))).toBe(true);
        await page.waitForTimeout(200);
        expect(await menu.getAttribute('data-active-area')).toBe(source);
        await page.mouse.move(...neighborCenter);
        expect(await menu.getAttribute('data-active-area')).toBe(source);
        await expect(menu).toHaveAttribute('data-active-area',neighbor);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-hidden','true');
});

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
        await chooseArea(menu,slug);
        await expect(tile).toHaveAttribute('aria-pressed','true');
        await expect(mobile?menu:tile).toHaveCSS('background-color',color);
        const panel=menu.locator(`[data-koch-panel="${slug}"]`);
        await expect(panel).toBeVisible();
        await expect(menu.locator('[data-koch-panel]:not([hidden])')).toHaveCount(1);
        expect(await panel.locator('a').count()).toBeGreaterThan(2);
        await expect(panel.locator('.koch-menu-overview')).toHaveAttribute('href',new RegExp(`/${slug}/$`));
    }
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-hidden','true');
    await expect(opener).toBeFocused();
    expect(await page.locator('main').evaluate(el=>el.inert)).toBe(false);
    await opener.click();
    if(mobile)await menu.locator('[data-koch-menu-reset]').click();
    const first=menu.locator('[data-koch-area]').first();
    await first.focus();
    await page.keyboard.press(mobile?'ArrowDown':'ArrowRight');
    const second=menu.locator('[data-koch-area]').nth(1);
    await expect(second).toBeFocused();
    if(mobile)await page.keyboard.press('Enter');
    const panelId=await second.getAttribute('aria-controls');
    await expect(menu.locator(`#${panelId}`)).toBeVisible();
    await page.getByRole('button',{name:'Sluiten',exact:true}).click();
    await expect(opener).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(errors).toEqual([]);
});

test('Enter moves from a selected tile to its subject links and a quick tap opens the same page',async({page,isMobile})=>{
    const fixtureState=JSON.parse(fs.readFileSync(statePath));
    const home=new URL('/',fixtureState.pages.long).href;
    await page.goto(home);
    const menu=page.locator('[data-koch-menu]');
    const open=page.getByRole('button',{name:isMobile?'Menu':'Onze rechtsgebieden',exact:true});
    const root=menu.locator('[data-koch-menu-reset]');
    const tile=menu.locator('[data-koch-area]').first();
    const slug=await tile.getAttribute('data-koch-area');
    const panel=menu.locator(`[data-koch-panel="${slug}"]`);
    const overview=panel.locator('.koch-menu-overview');
    const subject=panel.locator('li a').first();
    const tabTo=async target=>{
        for(let step=0;step<30;step++){
            if(await target.evaluate(el=>el===document.activeElement))return;
            await page.keyboard.press('Tab');
        }
        await expect(target).toBeFocused();
    };

    await tabTo(open);
    await page.keyboard.press('Enter');
    if(isMobile){
        await expect(root).toBeFocused();
        await page.keyboard.press('Enter');
    }
    await expect(tile).toBeFocused();
    await page.keyboard.press(isMobile?'ArrowDown':'ArrowRight');
    await expect(menu.locator('[data-koch-area]').nth(1)).toBeFocused();
    await page.keyboard.press(isMobile?'ArrowUp':'ArrowLeft');
    await page.keyboard.press('Enter');
    await expect(overview).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(subject).toBeFocused();
    await expect(menu).toHaveAttribute('data-active-area',slug);
    const destination=await subject.getAttribute('href');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(destination);

    if(isMobile){
        await page.goto(home);
        await open.tap();
        await root.tap();
        await tile.tap();
        await subject.tap();
        await expect(page).toHaveURL(destination);
    }else{
        await page.goto(home);
        const toggle=page.getByRole('button',{name:'Menu',exact:true});
        await tabTo(toggle);
        await page.keyboard.press('Enter');
        await expect(root).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(tile).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(overview).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(toggle).toBeFocused();
    }
});
