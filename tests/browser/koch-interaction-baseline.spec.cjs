const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {statePath}=require('./paths.cjs');
const {chooseArea}=require('./koch-menu-helpers.cjs');
const home=()=>new URL('/',JSON.parse(fs.readFileSync(statePath)).pages.long).href;

const pagePosition = page => page.evaluate(() => {
    const rect = document.querySelector('main').getBoundingClientRect();
    return [rect.x, rect.y, rect.width, window.scrollY];
});

test('Koch topbar shares the header edge and opening takeover preserves the page position', async ({page, isMobile}) => {
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(home());
    const toggle = page.locator('[data-takeover-toggle]');
    if (!isMobile) {
        const topbar = page.locator('.koch-topbar');
        const dossier = topbar.getByRole('link', {name:'Mijn dossier', exact:true});
        const contact = topbar.getByRole('link', {name:'Contact'});
        const search = topbar.getByRole('link', {name:'Zoeken op de website'});
        await expect(contact).toHaveCSS('font-weight', '600');
        await expect(contact).toHaveCSS('font-size', '16px');
        await expect(dossier).toBeVisible();
        await expect(dossier).toHaveAttribute('href', /^https?:\/\//);
        await expect(page.locator('.header-inline-nav-list')).toHaveCSS('gap', '30px');
        const icon = await search.locator('img').boundingBox();
        const button = await toggle.boundingBox();
        const contactBox = await contact.boundingBox();
        expect(icon.x + icon.width).toBeCloseTo(button.x + (button.width + 20) / 2, 1);
        expect(icon.x - contactBox.x - contactBox.width).toBeCloseTo(16, 1);
        const inlineNav=page.locator('.header-inline-nav');
        const underlineOffsets=[];
        for (const link of [
            inlineNav.getByRole('button',{name:'Over ons',exact:true}),
            inlineNav.getByRole('link',{name:'Kennisoverzicht',exact:true}),
        ]) {
            await link.hover();
            await expect(link).toHaveCSS('background-image','none');
            const label=link.locator('.koch-link-label');
            await expect(label).toHaveCSS('background-size','100% 1px');
            underlineOffsets.push(await label.evaluate(span=>{
                const text=document.createRange();
                text.selectNodeContents(span);
                return span.getBoundingClientRect().bottom-text.getBoundingClientRect().bottom;
            }));
        }
        expect(underlineOffsets[0]).toBeGreaterThan(0);
        expect(underlineOffsets[1]).toBeCloseTo(underlineOffsets[0],2);
    }
    const initial = await pagePosition(page);
    for (let attempt=0; attempt<2; attempt++) {
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded','true');
        expect(await pagePosition(page)).toEqual(initial);
        await page.keyboard.press('Escape');
        await expect(toggle).toBeFocused();
        expect(await pagePosition(page)).toEqual(initial);
    }
});

test('Koch tease photo and padding share the primary link and button hover',async({page},info)=>{
    await page.goto(home());
    const card=page.locator('.koch-location').first(),link=card.locator('.stretched-link');
    await card.scrollIntoViewIfNeeded();
    await expect(link).toHaveCount(1);
    const href=await link.getAttribute('href');
    const hit=await card.evaluate(el=>{
        const image=el.querySelector('img').getBoundingClientRect();
        const rect=el.getBoundingClientRect();
        return [[image.x+image.width/2,image.y+image.height/2],[rect.x+8,rect.y+rect.height-8]].map(([x,y])=>document.elementFromPoint(x,y)?.closest('a')?.getAttribute('href'));
    });
    expect(hit).toEqual([href,href]);
    if(info.project.name==='desktop'){
        const imageRect=await card.locator('img').boundingBox();
        await page.mouse.move(imageRect.x+imageRect.width/2,imageRect.y+imageRect.height/2);
        await expect(link).toHaveCSS('text-decoration-line','none');
        await expect(card.locator('h3')).toHaveCSS('color','rgb(18, 128, 107)');
        await expect(link).toHaveCSS('color','rgb(18, 128, 107)');
    }
    await page.keyboard.press('Tab');await link.focus();
    await expect(card).toHaveCSS('outline-style','solid');
    await page.goto(new URL('/rechtsgebieden/',home()).href);
    const areas=page.locator('.section-koch_uitgelicht [data-area-tabs]');
    const firstArea=await areas.locator('[data-area-tab]').first().getAttribute('data-area-tab');
    await expect(areas).toHaveAttribute('data-default-area',firstArea);
    let area=areas.getByRole('tabpanel');
    if (info.project.name==='mobile') {
        await areas.locator(`[data-area-mobile-open="${firstArea}"]`).click();
        area=areas.locator(`[data-area-mobile-panel="${firstArea}"]`);
    }
    await expect(area).toBeVisible();
    const child=area.locator('li a').first();await child.scrollIntoViewIfNeeded();
    const childHref=await child.getAttribute('href');
    await child.click();await expect(page).toHaveURL(new URL(childHref,home()).href);
});

test('Koch reveal returns the complete header after a small upward scroll',async({page})=>{
    await page.goto(home());
    const header=page.locator('.header');
    await expect(header).toHaveAttribute('data-scroll-mode','reveal');
    await page.evaluate(()=>scrollTo(0,900));
    await expect(header).toHaveClass(/is-sticky/);await expect(header).toHaveClass(/hidden/);
    await page.evaluate(()=>scrollBy(0,-24));
    await expect(header).toHaveClass(/visible/);
    await expect(page.locator('[data-takeover-toggle]')).toBeInViewport();
    const position = await pagePosition(page);
    await page.locator('[data-takeover-toggle]').click();
    await expect(page.locator('[data-koch-menu]')).toHaveAttribute('aria-hidden','false');
    expect(await pagePosition(page)).toEqual(position);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-takeover-toggle]')).toBeFocused();
    expect(await pagePosition(page)).toEqual(position);
});

test('Koch menu keeps its painted panel on close and icon links stay undecorated',async({page},info)=>{
    await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(home());
    const toggle=page.locator('[data-takeover-toggle]');
    if(info.project.name==='desktop'){
        await toggle.hover();
        await expect(toggle).toHaveCSS('background-color','rgba(80, 84, 86, 0.1)');
        await expect(toggle).toHaveCSS('border-radius','50%');
        await expect(toggle).toHaveCSS('box-shadow','none');
        await expect(toggle).toHaveCSS('border-top-width','0px');
    }
    await toggle.click();
    const menu=page.locator('[data-koch-menu]');
    await chooseArea(menu,'erfrecht');
    await expect(menu).toHaveAttribute('data-active-area','erfrecht');
    const menuLinks=menu.locator('[data-koch-panel="erfrecht"] :is(.koch-menu-overview,li > a)');
    await expect(menuLinks.nth(1)).toBeVisible();
    for (const row of [menuLinks.first(),menuLinks.nth(1),menuLinks.last()]) {
        await expect(row).toHaveCSS('border-top-width','0px');
        await expect(row).toHaveCSS('border-bottom-width','1px');
        if (info.project.name==='desktop') await row.hover();
        else {await page.keyboard.press('Tab');await row.focus();}
        await expect(row).toHaveCSS('background-size','100% 2px');
        await expect(row).toHaveCSS('background-position','0% 100%');
        await expect(row).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
        await expect(row.locator('.koch-link-label')).toHaveCSS('background-image','none');
    }
    const closing=await toggle.evaluate(el=>{el.click();const menu=document.querySelector('[data-koch-menu]');return {area:menu.dataset.activeArea,inert:menu.inert,opacity:Number(getComputedStyle(menu).opacity)};});
    expect(closing.area).toBe('erfrecht');expect(closing.inert).toBe(true);expect(closing.opacity).toBeGreaterThan(0);
    await expect(menu).toHaveCSS('visibility','hidden');
    await toggle.click();await expect(menu).toHaveAttribute('data-active-area','');await page.keyboard.press('Escape');
    if(info.project.name==='mobile')await page.locator('[data-area-mobile-open="onroerend-goed"]').click();
    const link=info.project.name==='mobile'?page.locator('[data-area-mobile-panel="onroerend-goed"] .koch-mobile-area-heading'):page.locator('.tab-pane.active .koch-area-feature-copy .koch-text-link').first();await link.scrollIntoViewIfNeeded();
    if(info.project.name==='desktop') {
        await link.hover();
        await expect(link.locator('.koch-link-label')).toHaveCSS('background-size','100% 1px');
    } else {
        await page.keyboard.press('Tab');await link.focus();
        await expect(link).toHaveCSS('background-color','rgb(21, 175, 151)');
        await expect(link).toHaveCSS('color','rgb(255, 255, 255)');
        await expect(link.locator('span:not([aria-hidden])')).toHaveCSS('background-image','none');
    }
    await expect(link).toHaveCSS('text-decoration-line','none');
    const subjectSelector=info.project.name==='mobile'
        ? '[data-area-mobile-panel="onroerend-goed"] li a'
        : '.tab-pane.active .koch-area-feature-copy li a';
    const subject=page.locator(subjectSelector).first();
    await subject.scrollIntoViewIfNeeded();
    if(info.project.name==='desktop') {
        await subject.hover();
        await expect(subject).toHaveCSS('background-size','100% 2px');
        await expect(subject).toHaveCSS('background-position','0% 100%');
        await expect(subject).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
    } else {
        await subject.focus();
        await expect(subject).toHaveCSS('background-color','rgb(243, 243, 243)');
        await expect(subject).toHaveCSS('background-image','none');
    }
    await expect(subject.locator('span:not([aria-hidden])')).toHaveCSS('background-image','none');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const footer=page.locator('.koch-footer');
    const footerLink=footer.locator('.koch-footer-contact a:has(.koch-link-arrow)').first();
    const footerWeight=await footer.locator('li a').first().evaluate(link=>getComputedStyle(link).fontWeight);
    await expect(footerLink.locator('.koch-link-label')).toHaveCSS('font-weight',footerWeight);
    await footerLink.scrollIntoViewIfNeeded();
    if(info.project.name==='desktop')await footerLink.hover();
    else {await page.keyboard.press('Tab');await footerLink.focus();}
    await expect(footerLink).toHaveCSS('text-decoration-line','none');
    await expect(footerLink.locator('.koch-link-label')).toHaveCSS('background-size','100% 1px');
    await expect(footerLink.locator('[aria-hidden="true"]')).toHaveCSS('background-image','none');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>scrollTo(0,0));await toggle.click();
    await expect(menu).toHaveCSS('opacity','1');
    await page.keyboard.press('Escape');await expect(menu).toHaveCSS('opacity','0');
});
