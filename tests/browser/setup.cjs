const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dns = require('node:dns/promises');
const { root, statePath, bridgeName } = require('./paths.cjs');
const { wordpress } = require('./wordpress.cjs');
const phpQuote = value => "'" + value.replace(/\\/g,'\\\\').replace(/'/g,"\\'") + "'";
function cleanup() {
    if (!fs.existsSync(statePath)) return;
    const state = JSON.parse(fs.readFileSync(statePath));
    wordpress('cleanup', state);
    if (fs.existsSync(state.bridgePath)) {
        const actual = fs.readFileSync(state.bridgePath,'utf8');
        if (actual !== state.bridgeSource) throw new Error(`The test bridge changed; inspect ${state.bridgePath} before removing it.`);
        fs.unlinkSync(state.bridgePath);
    }
    fs.unlinkSync(statePath);
    console.log('Blanco browser fixtures cleaned.');
}
module.exports = async function setup() {
    if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Blanco browser tests require Node.js 22 or newer.');
    if (fs.existsSync(statePath)) throw new Error('A previous test run is active or was interrupted. Run npm run test:browser:cleanup first.');
    const site = wordpress('inspect');
    const url = new URL(site.url);
    if (!['http:','https:'].includes(url.protocol) || !(/\.(tst|test|local)$/.test(url.hostname) || ['localhost','127.0.0.1','[::1]'].includes(url.hostname))) throw new Error('Browser fixtures may only run on a local .tst/.test/.local or localhost site.');
    const addresses = await dns.lookup(url.hostname.replace(/^\[|\]$/g,''),{all:true});
    if (!addresses.length || addresses.some(a => a.address !== '::1' && !a.address.startsWith('127.'))) throw new Error('The WordPress hostname must resolve exclusively to loopback.');
    if (process.env.BLANCO_TEST_URL && new URL(process.env.BLANCO_TEST_URL).origin !== url.origin) throw new Error('BLANCO_TEST_URL does not match the selected WordPress installation.');
    const state = {...site, token:crypto.randomBytes(32).toString('hex'), run:crypto.randomBytes(6).toString('hex'), expires:Math.floor(Date.now()/1000)+7200,
        php:process.env.BLANCO_TEST_PHP || 'php', wpCli:process.env.BLANCO_TEST_WP_CLI || 'wp',posts:[],media:[],terms:[],users:[]};
    state.bridgePath = path.join(site.muDir,bridgeName);
    state.bridgeSource = `<?php\n// Temporary Blanco browser test bridge.\ndefine('BLANCO_E2E_STATE_FILE', ${phpQuote(statePath)});\nrequire ${phpQuote(path.join(root,'tests/browser/fixtures/bridge.php'))};\n`;
    fs.writeFileSync(statePath,JSON.stringify(state),{mode:0o600,flag:'wx'});
    try {
        fs.mkdirSync(site.muDir,{recursive:true});
        fs.writeFileSync(state.bridgePath,state.bridgeSource,{flag:'wx'});
        wordpress('setup',state);
    } catch(error) {
        try { cleanup(); } catch(cleanupError) { console.error(`Cleanup needs attention: ${cleanupError.message}`); }
        throw error;
    }
    return cleanup;
};
module.exports.cleanup = cleanup;
if (require.main === module) {
    try { cleanup(); } catch(error) { console.error(error.message); process.exitCode=1; }
}
