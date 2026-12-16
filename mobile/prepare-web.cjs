const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(__dirname, 'www');
// Generated directory: remove stale files so old admin pages or assets cannot survive a rebuild.
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
fs.copyFileSync(path.join(root, 'about.html'), path.join(out, 'about.html'));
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

 // Android-only session integration; the public website retains its existing behavior.
let mobileHtml = fs.readFileSync(index,'utf8');
function replaceExact(before,after,count=1){
  if(mobileHtml.split(before).length-1!==count) throw new Error('Session integration source changed: '+before);
  mobileHtml=mobileHtml.split(before).join(after);
}
replaceExact('async function acceptSession(data){', `function qbSecureSession(){const p=window.Capacitor?.Plugins?.SecureSession;if(!p)throw Error('Secure login storage unavailable');return p;}
async function acceptSession(data){`);
replaceExact("sessionStorage.setItem('qb_refresh',data.refresh_token);","await qbSecureSession().save({token:data.refresh_token});");
replaceExact("const t=sessionStorage.getItem('qb_refresh');","const t=(await qbSecureSession().load()).token;",2);
replaceExact("sessionStorage.removeItem('qb_refresh');","await qbSecureSession().clear();",2);
replaceExact("async function restoreAccount(){const t=(await qbSecureSession().load()).token;if(!t)return;try{","async function restoreAccount(){try{const t=(await qbSecureSession().load()).token;if(!t)return;");
replaceExact("catch(e){await qbSecureSession().clear();qbAccount=null;qbToken=null;}","catch(e){qbAccount=null;qbToken=null;try{await qbSecureSession().clear();}catch(_){} }");
replaceExact("qbToken=data.access_token;qbAccount={id:u.id,name:u.user_metadata?.full_name||u.email,email:u.email};\n await qbSecureSession().save({token:data.refresh_token});","await qbSecureSession().save({token:data.refresh_token});\n qbToken=data.access_token;qbAccount={id:u.id,name:u.user_metadata?.full_name||u.email,email:u.email};");
fs.writeFileSync(index,mobileHtml);
// Both customer entry points use the same secured mobile storefront.
fs.copyFileSync(index, path.join(out, 'category.html'));

