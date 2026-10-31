const fs = require('node:fs');
const { test:base, expect } = require('@playwright/test');
const { statePath } = require('./paths.cjs');
const test = base.extend({
    fixtureState:async({},use)=>use(JSON.parse(fs.readFileSync(statePath))),
    extraHTTPHeaders:async({fixtureState},use)=>use({'X-Blanco-E2E':fixtureState.token}),
    page:async({page},use,testInfo)=>{
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        await use(page);
        if (errors.length) await testInfo.attach('browser-errors',{body:errors.join('\n'),contentType:'text/plain'});
        expect(errors,'No uncaught errors in real theme interactions').toEqual([]);
    },
});
async function open(page,state,key,params={}) {
    const url=new URL(state.pages[key]);
    for(const [name,value] of Object.entries(params))url.searchParams.set('e2e_'+name,value);
    const response=await page.goto(url.href);
    expect(response.status()).toBe(200);
    await expect(page.locator('html')).not.toHaveClass(/no-js/);
    await expect.poll(()=>page.evaluate(()=>!!window.bootstrap?.Dropdown)).toBe(true);
    await expect(page.locator('h1')).toHaveCount(1);
}
module.exports={test,expect,open};
