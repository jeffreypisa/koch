const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
function executable(name) {
    if(name.includes(path.sep))return name;
    return (process.env.PATH || '').split(path.delimiter).map(dir=>path.join(dir,name)).find(file=>fs.existsSync(file)) || name;
}
const { root, statePath } = require('./paths.cjs');
function wordpress(action, state = {}) {
    const php = process.env.BLANCO_TEST_PHP || state.php || 'php';
    const wp = executable(process.env.BLANCO_TEST_WP_CLI || state.wpCli || 'wp');
    const wpPath = process.env.BLANCO_TEST_WP_PATH || state.wpPath;
    if (!wpPath) throw new Error('Set BLANCO_TEST_WP_PATH to a local WordPress installation. See docs/BROWSERTESTS.md.');
    let result;
    try {
        result = execFileSync(php, ['-d','display_errors=0',wp,`--path=${wpPath}`,'eval-file',`${__dirname}/fixtures/manage.php`], {
            cwd:root, encoding:'utf8', timeout:120000, maxBuffer:4*1024*1024,
            env:{...process.env,BLANCO_E2E_ACTION:action,BLANCO_E2E_STATE:statePath,BLANCO_E2E_ROOT:root,BLANCO_E2E_TOKEN:state.token || ''},
            stdio:['ignore','pipe','pipe']
        });
    } catch (error) {
        throw new Error(`WordPress ${action} failed: ${(error.stderr || error.stdout || error.message).toString().slice(-2500)}`);
    }
    const line = result.split('\n').findLast(line => line.startsWith('BLANCO_E2E_JSON:'));
    if (!line) throw new Error(`WordPress ${action} returned no result: ${result.slice(-1000)}`);
    return JSON.parse(line.slice('BLANCO_E2E_JSON:'.length));
}
module.exports = { wordpress };
