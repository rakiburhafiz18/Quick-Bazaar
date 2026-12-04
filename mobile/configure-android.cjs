const fs = require('node:fs');
const file = 'android/app/src/main/AndroidManifest.xml';
let xml = fs.readFileSync(file, 'utf8');
for (const permission of ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION']) {
  const name = 'android.permission.' + permission;
  if (!xml.includes(name)) xml = xml.replace('</manifest>', '    <uses-permission android:name="' + name + '" />\n</manifest>');
}
fs.writeFileSync(file, xml);

// Native vector launcher branding, generated without external image dependencies.
const res = 'android/app/src/main/res';
fs.mkdirSync(res + '/drawable', {recursive:true});
fs.writeFileSync(res + '/drawable/qb_brand.xml', '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#07883F" android:pathData="M0,0H108V108H0Z"/><path android:fillColor="#FFFFFF" android:pathData="M29,43H79L74,77H34Z"/><path android:strokeColor="#FFFFFF" android:strokeWidth="5" android:fillColor="#00000000" android:pathData="M42,44V37A12,12 0,0 1,66 37V44"/><path android:fillColor="#07883F" android:pathData="M58,48L43,63H53L49,73L65,57H55Z"/></vector>');
xml = fs.readFileSync(file,'utf8').replace(/android:icon="[^"]+"/,'android:icon="@drawable/qb_brand"').replace(/android:roundIcon="[^"]+"/,'android:roundIcon="@drawable/qb_brand"');
fs.writeFileSync(file,xml);
