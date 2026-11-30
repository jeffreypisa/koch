const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const key = crypto.createHash('sha256').update(root).digest('hex').slice(0, 12);
const outputDir = path.join(os.tmpdir(), `blanco-browser-${key}`);
module.exports = {
    root,
    statePath: path.join(os.tmpdir(), `blanco-browser-${key}.json`),
    bridgeName: `blanco-browser-${key}.php`,
    resultsDir: path.join(outputDir, 'results'),
    reportDir: path.join(outputDir, 'report'),
};
