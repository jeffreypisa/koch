const { spawnSync } = require('node:child_process');
const { reportDir } = require('./paths.cjs');

const result = spawnSync(process.execPath, [require.resolve('@playwright/test/cli'), 'show-report', reportDir, ...process.argv.slice(2)], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
