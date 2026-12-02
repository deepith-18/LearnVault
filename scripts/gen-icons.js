const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const buf = Buffer.from(base64, 'base64');

fs.writeFileSync(path.join(dir, 'icon-192.png'), buf);
fs.writeFileSync(path.join(dir, 'icon-512.png'), buf);
console.log('Icons written successfully.');
