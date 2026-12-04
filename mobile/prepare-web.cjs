const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(__dirname, 'www');
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
// Copy public customer assets only; never package admin pages or credentials.
for (const name of ['assets', 'images']) {
  const src = path.join(root, name);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(out, name), { recursive: true });
}

// Bundle the storefront banner referenced by index.html.
for (const name of ['hero-banner.jpg']) {
  const src = path.join(root, name);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(out, name));
  else console.warn('Missing customer asset:', name);
}
// Keep Android navigation clear of system gesture and display cutout areas.
const index = path.join(out, 'index.html');
const html = fs.readFileSync(index, 'utf8');
const css = '<style>body{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}header{padding-top:calc(13px + env(safe-area-inset-top,0px))}.bottom{height:calc(68px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px)}.sheet{padding-bottom:calc(17px + env(safe-area-inset-bottom,0px))}</style>';
if (!html.includes('</head>')) throw new Error('Customer HTML head missing');
fs.writeFileSync(index, html.replace('</head>', css + '</head>'));
