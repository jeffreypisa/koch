async function chooseArea(menu,slug){
    if(await menu.evaluate(()=>innerWidth<768)){
        const view=await menu.getAttribute('data-mobile-view');
        if(view==='subjects')await menu.locator('[data-koch-panel]:not([hidden]) [data-koch-subject-back]').click();
        if(view==='about')await menu.locator('[data-koch-about-back]').click();
        if(await menu.getAttribute('data-mobile-view')==='primary')await menu.locator('[data-koch-menu-reset]').click();
    }
    await menu.locator(`[data-koch-area="${slug}"]`).click();
}
module.exports={chooseArea};
