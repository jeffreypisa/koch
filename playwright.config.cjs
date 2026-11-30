const { defineConfig } = require('@playwright/test');
const { resultsDir, reportDir } = require('./tests/browser/paths.cjs');
module.exports = defineConfig({
    testDir:'./tests/browser', testMatch:'**/*.spec.cjs',
    globalSetup:require.resolve('./tests/browser/setup.cjs'),
    fullyParallel:false, workers:1, retries:0,
    timeout:30000, expect:{timeout:7000},
    outputDir:resultsDir,
    reporter:[['list'],['html',{outputFolder:reportDir,open:'never'}]],
    use:{
        browserName:'chromium', channel:process.env.BLANCO_TEST_CHANNEL || 'chrome',
        headless:true, ignoreHTTPSErrors:true,
        screenshot:'only-on-failure',trace:'retain-on-failure',
    },
    projects:[
        {name:'desktop',use:{viewport:{width:1440,height:1000}}},
        {name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}},
    ],
});
