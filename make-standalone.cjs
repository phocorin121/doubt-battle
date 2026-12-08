const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'dist');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+)"><\/script>/, (_, name) => `<script type="module">${fs.readFileSync(path.join(root, name), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`);
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+)">/, (_, name) => `<style>${fs.readFileSync(path.join(root, name), 'utf8')}</style>`);
fs.writeFileSync(path.join(__dirname, 'ダウトバトル-試作品.html'), html);
