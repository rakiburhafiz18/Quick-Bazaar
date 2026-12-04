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

// Brand the native launch theme using the AndroidX splash-screen attributes.
const stylesFile = res + '/values/styles.xml';
let styles = fs.readFileSync(stylesFile,'utf8');
const launchTheme = /(<style\b[^>]*\bname="AppTheme.NoActionBarLaunch"[^>]*>)([\s\S]*?)(<\/style>)/;
if (!launchTheme.test(styles)) throw new Error('Android launch theme not found');
styles = styles.replace(launchTheme, (_, open, body, close) => {
  for (const [name,value] of [['windowSplashScreenBackground','#07883F'],['windowSplashScreenAnimatedIcon','@drawable/qb_brand']]) {
    const item = new RegExp('<item name="' + name + '">[\\s\\S]*?<\\/item>');
    const replacement = '<item name="' + name + '">' + value + '</item>';
    body = item.test(body) ? body.replace(item,replacement) : body + '\n        ' + replacement + '\n';
  }
  return open + body + close;
});
fs.writeFileSync(stylesFile,styles);

// Close customer sheets before leaving the Android activity.
const activity = 'android/app/src/main/java/in/quickbazaar/customer/MainActivity.java';
fs.writeFileSync(activity, `package in.quickbazaar.customer;
import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle state) {
    registerPlugin(SecureSessionPlugin.class);
    super.onCreate(state);
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override public void handleOnBackPressed() {
        getBridge().getWebView().evaluateJavascript("(function(){var e=document.getElementById('overlay');if(e&&getComputedStyle(e).display!=='none'){e.style.display='none';return true;}return false;})()", result -> {
          if (!"true".equals(result)) {
            if (getBridge().getWebView().canGoBack()) getBridge().getWebView().goBack();
            else { setEnabled(false); getOnBackPressedDispatcher().onBackPressed(); setEnabled(true); }
          }
        });
      }
    });
  }
}
`);

 // Keep refresh credentials encrypted with a non-exportable Android Keystore key.
fs.writeFileSync(activity.replace('MainActivity.java','SecureSessionPlugin.java'), `package in.quickbazaar.customer;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import java.security.KeyStore;
@CapacitorPlugin(name="SecureSession")
public class SecureSessionPlugin extends Plugin {
  private static final String ALIAS="qb_session_v1";
  private javax.crypto.SecretKey key() throws Exception {
    KeyStore ks=KeyStore.getInstance("AndroidKeyStore"); ks.load(null);
    if (!ks.containsAlias(ALIAS)) {
      KeyGenerator kg=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
      kg.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build()); kg.generateKey();
    }
    return (javax.crypto.SecretKey)ks.getKey(ALIAS,null);
  }
  private android.content.SharedPreferences prefs(){return getContext().getSharedPreferences("qb_secure",0);}
  @PluginMethod public synchronized void save(PluginCall call){
    try {
      String token=call.getString("token"); if(token==null||token.isEmpty()) throw new Exception();
      Cipher c=Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE,key());
      String value=Base64.encodeToString(c.getIV(),Base64.NO_WRAP)+":"+Base64.encodeToString(c.doFinal(token.getBytes(java.nio.charset.StandardCharsets.UTF_8)),Base64.NO_WRAP);
      if(!prefs().edit().putString("session",value).commit()) throw new Exception();
      call.resolve();
    } catch(Exception e){call.reject("Secure session save failed");}
  }
  @PluginMethod public synchronized void load(PluginCall call){
    try {
      JSObject result=new JSObject(); String value=prefs().getString("session",null);
      if(value!=null){String[] parts=value.split(":",2); Cipher c=Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(parts[0],Base64.NO_WRAP))); result.put("token",new String(c.doFinal(Base64.decode(parts[1],Base64.NO_WRAP)),java.nio.charset.StandardCharsets.UTF_8));}
      call.resolve(result);
    }catch(Exception e){call.reject("Secure session unavailable");}
  }
  @PluginMethod public synchronized void clear(PluginCall call){if(prefs().edit().remove("session").commit())call.resolve();else call.reject("Secure session clear failed");}
}
`);
