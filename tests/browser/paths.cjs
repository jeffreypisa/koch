const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const key = crypto.createHash('sha256').update(root).digest('hex').slice(0, 12);
module.exports = { root, statePath: path.join(os.tmpdir(), `blanco-browser-${key}.json`), bridgeName: `blanco-browser-${key}.php` };
