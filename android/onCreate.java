android.webkit.WebSettings cfWs = binding.webview1.getSettings();
cfWs.setJavaScriptEnabled(true);
cfWs.setDomStorageEnabled(true);
cfWs.setDatabaseEnabled(true);
cfWs.setAllowFileAccess(true);
cfWs.setAllowContentAccess(true);
cfWs.setLoadWithOverviewMode(true);
cfWs.setUseWideViewPort(true);
/* zoom com os dedos fica liberado só nas telas de leitura (o app troca a meta viewport) */
cfWs.setBuiltInZoomControls(true);
cfWs.setDisplayZoomControls(false);
cfWs.setSupportZoom(true);
cfWs.setMediaPlaybackRequiresUserGesture(false);
cfWs.setGeolocationEnabled(true);
getWindow().setFlags(android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED, android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
binding.webview1.setBackgroundColor(0xFF07141B);
try { getWindow().setStatusBarColor(0xFF07141B); getWindow().setNavigationBarColor(0xFF07141B); } catch (Exception e) { }
binding.webview1.setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null);
binding.webview1.setWebViewClient(new android.webkit.WebViewClient() {
/* fotos dos peixes e iscas ficam em assets/cf/ (fora do HTML): o app pede https://casalfirmino.local/cf/... e entregamos o arquivo */
android.webkit.WebResourceResponse cfArquivo(String url) {
if (url == null || !url.startsWith("https://casalfirmino.local/cf/")) return null;
String cam = url.substring("https://casalfirmino.local/".length());
int q = cam.indexOf('?'); if (q >= 0) cam = cam.substring(0, q);
if (cam.contains("..")) return null;
String tipo = cam.endsWith(".png") ? "image/png" : cam.endsWith(".js") ? "text/javascript" : "image/webp";
try {
android.webkit.WebResourceResponse r = new android.webkit.WebResourceResponse(tipo, null, getAssets().open(cam));
if (android.os.Build.VERSION.SDK_INT >= 21) { java.util.HashMap<String, String> h = new java.util.HashMap<String, String>(); h.put("Cache-Control", "max-age=31536000"); h.put("Access-Control-Allow-Origin", "*"); r.setResponseHeaders(h); }
return r;
} catch (Throwable e) {
if (android.os.Build.VERSION.SDK_INT >= 21) return new android.webkit.WebResourceResponse("text/plain", null, 404, "Not Found", null, new java.io.ByteArrayInputStream(new byte[0]));
return null;
}
}
@Override
public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView v, android.webkit.WebResourceRequest req) {
android.webkit.WebResourceResponse r = cfArquivo(req.getUrl().toString());
return r != null ? r : super.shouldInterceptRequest(v, req);
}
@Override
@SuppressWarnings("deprecation")
public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView v, String url) {
android.webkit.WebResourceResponse r = cfArquivo(url);
return r != null ? r : super.shouldInterceptRequest(v, url);
}
});

if (android.os.Build.VERSION.SDK_INT >= 23) {
java.util.ArrayList<String> cfPerms = new java.util.ArrayList<String>();
if (android.os.Build.VERSION.SDK_INT < 29 && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) cfPerms.add(android.Manifest.permission.WRITE_EXTERNAL_STORAGE);
if (checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED) { cfPerms.add(android.Manifest.permission.ACCESS_FINE_LOCATION); cfPerms.add(android.Manifest.permission.ACCESS_COARSE_LOCATION); }
if (checkSelfPermission(android.Manifest.permission.CAMERA) != android.content.pm.PackageManager.PERMISSION_GRANTED) cfPerms.add(android.Manifest.permission.CAMERA);
if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) cfPerms.add(android.Manifest.permission.RECORD_AUDIO);
if (android.os.Build.VERSION.SDK_INT >= 31) {
for (String p : new String[]{"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_ADVERTISE", "android.permission.BLUETOOTH_CONNECT"}) if (checkSelfPermission(p) != android.content.pm.PackageManager.PERMISSION_GRANTED) cfPerms.add(p);
}
if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) cfPerms.add("android.permission.POST_NOTIFICATIONS");
if (!cfPerms.isEmpty()) requestPermissions(cfPerms.toArray(new String[0]), 2110);
}

final android.webkit.ValueCallback<?>[] cfFileCb = new android.webkit.ValueCallback<?>[1];
final android.net.Uri[] cfCamUri = new android.net.Uri[1];
final androidx.activity.result.ActivityResultLauncher<android.content.Intent> cfFilePick = registerForActivityResult(
new androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult(),
new androidx.activity.result.ActivityResultCallback<androidx.activity.result.ActivityResult>() {
@Override
@SuppressWarnings("unchecked")
public void onActivityResult(androidx.activity.result.ActivityResult res) {
android.webkit.ValueCallback<android.net.Uri[]> cb = (android.webkit.ValueCallback<android.net.Uri[]>) cfFileCb[0];
cfFileCb[0] = null;
android.net.Uri cam = cfCamUri[0];
cfCamUri[0] = null;
android.net.Uri[] out = null;
android.content.Intent d = res.getData();
if (res.getResultCode() == RESULT_OK) {
if (d != null && d.getClipData() != null && d.getClipData().getItemCount() > 0) {
int n = d.getClipData().getItemCount();
out = new android.net.Uri[n];
for (int i = 0; i < n; i++) out[i] = d.getClipData().getItemAt(i).getUri();
} else if (d != null && d.getData() != null) {
out = new android.net.Uri[]{d.getData()};
} else if (cam != null) {
out = new android.net.Uri[]{cam};
}
}
if (cam != null && (out == null || out[0] != cam)) {
try { getContentResolver().delete(cam, null, null); } catch (Exception e) { }
}
if (cb != null) cb.onReceiveValue(out);
}
});
final androidx.activity.result.ActivityResultLauncher<android.content.Intent> cfVoz = registerForActivityResult(
new androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult(),
new androidx.activity.result.ActivityResultCallback<androidx.activity.result.ActivityResult>() {
@Override
public void onActivityResult(androidx.activity.result.ActivityResult res) {
String t = "";
try {
android.content.Intent d = res.getData();
if (res.getResultCode() == RESULT_OK && d != null) {
java.util.ArrayList<String> l = d.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
if (l != null && !l.isEmpty() && l.get(0) != null) t = l.get(0);
}
} catch (Throwable e) { }
StringBuilder q = new StringBuilder();
for (int i = 0; i < t.length(); i++) {
char c = t.charAt(i);
if (c == '"' || c == '\\') q.append('\\').append(c);
else if (c < 32 || c == '<' || c == '>' || c == '\u2028' || c == '\u2029') q.append(' ');
else q.append(c);
}
final String js = res.getResultCode() == RESULT_OK ? "window.CF&&CF.vozRes&&CF.vozRes(\"" + q + "\")" : "0";
try { binding.webview1.evaluateJavascript(js, null); } catch (Throwable e) { }
}
});

binding.webview1.setWebChromeClient(new android.webkit.WebChromeClient() {
@Override
public void onPermissionRequest(final android.webkit.PermissionRequest req) {
runOnUiThread(new Runnable() { public void run() {
try {
boolean temAudio = android.os.Build.VERSION.SDK_INT < 23 || checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED;
java.util.ArrayList<String> ok = new java.util.ArrayList<String>();
for (String r : req.getResources()) if (android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r) && temAudio) ok.add(r);
if (ok.isEmpty()) { req.deny(); if (!temAudio && android.os.Build.VERSION.SDK_INT >= 23) requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 2115); }
else req.grant(ok.toArray(new String[0]));
} catch (Throwable e) { try { req.deny(); } catch (Throwable e2) { } }
} });
}
@Override
public void onGeolocationPermissionsShowPrompt(final String origin, final android.webkit.GeolocationPermissions.Callback callback) {
if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
requestPermissions(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION}, 2111);
}
callback.invoke(origin, true, false);
}
@Override
public boolean onShowFileChooser(android.webkit.WebView view, android.webkit.ValueCallback<android.net.Uri[]> callback, android.webkit.WebChromeClient.FileChooserParams params) {
if (cfFileCb[0] != null) {
@SuppressWarnings("unchecked")
android.webkit.ValueCallback<android.net.Uri[]> old = (android.webkit.ValueCallback<android.net.Uri[]>) cfFileCb[0];
old.onReceiveValue(null);
}
cfFileCb[0] = callback;
cfCamUri[0] = null;
try {
boolean imagem = false;
String[] tipos = params.getAcceptTypes();
boolean video = false;
if (tipos != null) for (String t : tipos) { if (t != null && t.contains("image")) imagem = true; if (t != null && t.contains("video")) video = true; }
boolean varios = params.getMode() == android.webkit.WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE;
android.content.Intent cam = null;
boolean podeCamera = android.os.Build.VERSION.SDK_INT < 23 || checkSelfPermission(android.Manifest.permission.CAMERA) == android.content.pm.PackageManager.PERMISSION_GRANTED;
if ((imagem || video) && !podeCamera) requestPermissions(new String[]{android.Manifest.permission.CAMERA}, 2112);
android.content.Intent camV = null;
if (video && podeCamera) {
camV = new android.content.Intent(android.provider.MediaStore.ACTION_VIDEO_CAPTURE);
camV.putExtra(android.provider.MediaStore.EXTRA_DURATION_LIMIT, 120);
}
if (imagem && podeCamera) {
try {
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, "casal_" + System.currentTimeMillis() + ".jpg");
cv.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
cfCamUri[0] = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
if (cfCamUri[0] != null) {
cam = new android.content.Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
cam.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, cfCamUri[0]);
cam.addFlags(android.content.Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
}
} catch (Exception e) { cfCamUri[0] = null; cam = null; }
}
android.content.Intent it;
if (cam != null && params.isCaptureEnabled()) {
it = cam;
} else {
android.content.Intent pick = new android.content.Intent(android.content.Intent.ACTION_GET_CONTENT);
pick.addCategory(android.content.Intent.CATEGORY_OPENABLE);
if (imagem && video) { pick.setType("*/*"); pick.putExtra(android.content.Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "video/*"}); }
else pick.setType(imagem ? "image/*" : video ? "video/*" : "*/*");
if (varios) pick.putExtra(android.content.Intent.EXTRA_ALLOW_MULTIPLE, true);
it = android.content.Intent.createChooser(pick, imagem && video ? "Fotos e vídeos" : imagem ? "Fotos" : video ? "Vídeos" : "Arquivo");
java.util.ArrayList<android.os.Parcelable> extras = new java.util.ArrayList<android.os.Parcelable>();
if (cam != null) extras.add(cam);
if (camV != null) extras.add(camV);
if (!extras.isEmpty()) it.putExtra(android.content.Intent.EXTRA_INITIAL_INTENTS, extras.toArray(new android.os.Parcelable[0]));
}
cfFilePick.launch(it);
} catch (Exception e) {
cfFileCb[0] = null;
cfCamUri[0] = null;
callback.onReceiveValue(null);
return false;
}
return true;
}
});

/*__HTML__*/
final String cfHtml = cfHtmlSb.toString();
/* o HTML fica salvo para os widgets baixarem a previsão sem abrir o app (CfFundo) */
try { Class.forName(getPackageName() + ".CfWidgetPonte").getMethod("salvarHtml", android.content.Context.class, String.class).invoke(null, getApplicationContext(), cfHtml); } catch (Throwable e) { }

abstract class CfUriCb {
abstract void got(android.net.Uri uri);
}
final String[] cfAcao = new String[]{ getIntent() != null ? getIntent().getStringExtra("cf_acao") : null };
final String[] cfInsets = new String[]{ "0,0,0,0" };
class CfPonte {
/* tamanho da tela e do aparelho: entalhe/barras (em dp), memória, economia de bateria e tamanho da letra do Android */
@android.webkit.JavascriptInterface
public String insets() { return cfInsets[0]; }
@android.webkit.JavascriptInterface
public String aparelho() {
try {
android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(android.content.Context.ACTIVITY_SERVICE);
android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
am.getMemoryInfo(mi);
boolean fraca = android.os.Build.VERSION.SDK_INT >= 19 && am.isLowRamDevice();
boolean eco = false;
try { android.os.PowerManager pm = (android.os.PowerManager) getSystemService(android.content.Context.POWER_SERVICE); eco = pm != null && pm.isPowerSaveMode(); } catch (Throwable e) { }
float fs = getResources().getConfiguration().fontScale;
return "{\"ramMb\":" + (mi.totalMem / 1048576L) + ",\"ramFraca\":" + fraca + ",\"economiaBateria\":" + eco + ",\"fonte\":" + fs + ",\"nucleos\":" + Runtime.getRuntime().availableProcessors() + "}";
} catch (Throwable e) { return "{}"; }
}
@android.webkit.JavascriptInterface
public String textoZoom(final double f) {
runOnUiThread(new Runnable() { public void run() {
try {
float fs = getResources().getConfiguration().fontScale;
int z = (int) Math.round(Math.max(0.8, Math.min(2.2, fs * f)) * 100);
binding.webview1.getSettings().setTextZoom(z);
} catch (Throwable e) { }
} });
return "ok";
}
android.location.LocationListener gpsOuv = null;
void gpsManda(android.location.Location l, String fonte) {
if (l == null) return;
long idade = 0;
try { if (android.os.Build.VERSION.SDK_INT >= 17) idade = (android.os.SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos()) / 1000000L; else idade = System.currentTimeMillis() - l.getTime(); } catch (Throwable e) { }
if (idade < 0) idade = 0;
long t = System.currentTimeMillis() - idade;
String prov = l.getProvider() == null ? fonte : l.getProvider();
js("window.CF&&CF.gpsPos&&CF.gpsPos(" + l.getLatitude() + "," + l.getLongitude() + "," + (l.hasAccuracy() ? l.getAccuracy() : 999) + "," + t + ",\"" + prov.replaceAll("[^a-z]", "") + "\")");
}
@android.webkit.JavascriptInterface
public String gpsIniciar() {
if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED && checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { try { requestPermissions(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION}, 2131); } catch (Throwable e) { } } });
return "perm";
}
if (!localLigada()) return "desligado";
runOnUiThread(new Runnable() { public void run() {
try {
android.location.LocationManager lm = (android.location.LocationManager) getSystemService(android.content.Context.LOCATION_SERVICE);
if (gpsOuv != null) { try { lm.removeUpdates(gpsOuv); } catch (Throwable e) { } }
gpsOuv = new android.location.LocationListener() {
public void onLocationChanged(android.location.Location l) { gpsManda(l, "gps"); }
public void onStatusChanged(String p, int st, android.os.Bundle b) { }
public void onProviderEnabled(String p) { }
public void onProviderDisabled(String p) { }
};
String[] provs = new String[]{ android.location.LocationManager.GPS_PROVIDER, android.location.LocationManager.NETWORK_PROVIDER };
for (String pv : provs) {
try {
if (!lm.isProviderEnabled(pv)) continue;
gpsManda(lm.getLastKnownLocation(pv), pv);
lm.requestLocationUpdates(pv, 1000L, 0f, gpsOuv, android.os.Looper.getMainLooper());
} catch (SecurityException e) { } catch (Throwable e) { }
}
} catch (Throwable e) { }
} });
return "ok";
}
@android.webkit.JavascriptInterface
public void gpsParar() {
runOnUiThread(new Runnable() { public void run() {
try { if (gpsOuv != null) { ((android.location.LocationManager) getSystemService(android.content.Context.LOCATION_SERVICE)).removeUpdates(gpsOuv); gpsOuv = null; } } catch (Throwable e) { }
} });
}
android.hardware.SensorEventListener busOuv = null;
long busUlt = 0;
@android.webkit.JavascriptInterface
public String bussolaIniciar() {
runOnUiThread(new Runnable() { public void run() {
try {
final android.hardware.SensorManager sm = (android.hardware.SensorManager) getSystemService(android.content.Context.SENSOR_SERVICE);
android.hardware.Sensor rv = sm.getDefaultSensor(android.hardware.Sensor.TYPE_ROTATION_VECTOR);
if (rv == null) rv = sm.getDefaultSensor(android.hardware.Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
if (rv == null) { js("window.CF&&CF.bussolaErro&&CF.bussolaErro()"); return; }
if (busOuv != null) { try { sm.unregisterListener(busOuv); } catch (Throwable e) { } }
busOuv = new android.hardware.SensorEventListener() {
public void onSensorChanged(android.hardware.SensorEvent ev) {
long ag = System.currentTimeMillis(); if (ag - busUlt < 60) return; busUlt = ag;
float[] R = new float[9], R2 = new float[9], o = new float[3];
android.hardware.SensorManager.getRotationMatrixFromVector(R, ev.values);
int rot = 0; try { rot = getWindowManager().getDefaultDisplay().getRotation(); } catch (Throwable e) { }
int ax = android.hardware.SensorManager.AXIS_X, ay = android.hardware.SensorManager.AXIS_Y;
if (rot == android.view.Surface.ROTATION_90) { ax = android.hardware.SensorManager.AXIS_Y; ay = android.hardware.SensorManager.AXIS_MINUS_X; }
else if (rot == android.view.Surface.ROTATION_180) { ax = android.hardware.SensorManager.AXIS_MINUS_X; ay = android.hardware.SensorManager.AXIS_MINUS_Y; }
else if (rot == android.view.Surface.ROTATION_270) { ax = android.hardware.SensorManager.AXIS_MINUS_Y; ay = android.hardware.SensorManager.AXIS_X; }
android.hardware.SensorManager.remapCoordinateSystem(R, ax, ay, R2);
android.hardware.SensorManager.getOrientation(R2, o);
double h = Math.toDegrees(o[0]); if (h < 0) h += 360;
js("window.CF&&CF.bussola&&CF.bussola(" + Math.round(h * 10) / 10.0 + "," + ev.accuracy + ")");
}
public void onAccuracyChanged(android.hardware.Sensor s, int a) { }
};
sm.registerListener(busOuv, rv, android.hardware.SensorManager.SENSOR_DELAY_UI);
} catch (Throwable e) { js("window.CF&&CF.bussolaErro&&CF.bussolaErro()"); }
} });
return "ok";
}
@android.webkit.JavascriptInterface
public void bussolaParar() {
runOnUiThread(new Runnable() { public void run() {
try { if (busOuv != null) { ((android.hardware.SensorManager) getSystemService(android.content.Context.SENSOR_SERVICE)).unregisterListener(busOuv); busOuv = null; } } catch (Throwable e) { }
} });
}
@android.webkit.JavascriptInterface
public String ouvirVoz(final String dica) {
runOnUiThread(new Runnable() { public void run() {
try {
android.content.Intent it = new android.content.Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
it.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
it.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, "pt-BR");
it.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, dica == null ? "Fale a pescaria" : dica);
it.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 1);
cfVoz.launch(it);
} catch (Throwable e) {
try { binding.webview1.evaluateJavascript("window.CF&&CF.vozErro&&CF.vozErro()", null); } catch (Throwable e2) { }
}
} });
return "ok";
}

void js(final String code) {
new android.os.Handler(android.os.Looper.getMainLooper()).post(new Runnable() {
public void run() {
try { binding.webview1.evaluateJavascript(code, null); } catch (Throwable e) { }
}
});
}
String jsStr(String t) { return "'" + (t == null ? "" : t.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n").replace("\r", "").replace("\u2028", " ").replace("\u2029", " ")) + "'"; }
String b64(byte[] b) { return android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP); }
String safeName(String name) {
String s = name == null ? "arquivo" : name.replaceAll("[\\\\/:*?\"<>|]", "_").trim();
return s.length() == 0 ? "arquivo" : s;
}
String mimeOf(String mime) {
return (mime == null || mime.length() == 0) ? "application/octet-stream" : mime.split(";")[0].trim();
}

String saveDl(String name, String mime, byte[] data) {
try {
String safe = safeName(name);
if (android.os.Build.VERSION.SDK_INT >= 29) {
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, safe);
cv.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mimeOf(mime));
cv.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS);
android.net.Uri uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
if (uri == null) return "err:uri";
java.io.OutputStream os = getContentResolver().openOutputStream(uri);
if (os == null) return "err:stream";
os.write(data);
os.close();
return "ok:Downloads/" + safe + "|" + uri.toString();
}
if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, 2113); } });
return "err:perm";
}
java.io.File dir = android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS);
if (!dir.exists()) dir.mkdirs();
java.io.File f = new java.io.File(dir, safe);
int k = 2;
String base = safe.replaceAll("(\\.[^.]*)$", "");
String ext = safe.length() > base.length() ? safe.substring(base.length()) : "";
while (f.exists()) { f = new java.io.File(dir, base + " (" + k + ")" + ext); k++; }
java.io.FileOutputStream fo = new java.io.FileOutputStream(f);
fo.write(data);
fo.close();
android.media.MediaScannerConnection.scanFile(MainActivity.this, new String[]{f.getAbsolutePath()}, new String[]{mimeOf(mime)}, null);
return "ok:Downloads/" + f.getName() + "|file:" + f.getAbsolutePath();
} catch (Exception e) {
return "err:" + e.getMessage();
}
}
void withUri(String token, String mime, final CfUriCb cb) {
if (token == null || token.length() == 0) { cb.got(null); return; }
if (token.startsWith("content:")) { cb.got(android.net.Uri.parse(token)); return; }
String path = token.startsWith("file:") ? token.substring(5) : token;
android.media.MediaScannerConnection.scanFile(MainActivity.this, new String[]{path}, new String[]{mimeOf(mime)},
new android.media.MediaScannerConnection.OnScanCompletedListener() {
public void onScanCompleted(String p, final android.net.Uri uri) {
runOnUiThread(new Runnable() { public void run() { cb.got(uri); } });
}
});
}
@android.webkit.JavascriptInterface
public String versao() { return "1"; }
android.net.Uri apkPronto(String nome) throws Exception {
android.content.pm.ApplicationInfo ai = getApplicationInfo();
java.io.File src = new java.io.File(ai.sourceDir);
android.content.SharedPreferences sp = getSharedPreferences("cf_apk", MODE_PRIVATE);
String chave = nome + "|" + src.length() + "|" + src.lastModified();
String velha = sp.getString("uri", "");
if (chave.equals(sp.getString("chave", "")) && velha.length() > 0) {
android.net.Uri u = android.net.Uri.parse(velha);
try {
java.io.InputStream t = getContentResolver().openInputStream(u);
if (t != null) { t.close(); return u; }
} catch (Exception e) { }
}
if (velha.length() > 0 && android.os.Build.VERSION.SDK_INT >= 29) {
try { getContentResolver().delete(android.net.Uri.parse(velha), null, null); } catch (Exception e) { }
}
android.net.Uri uri;
java.io.OutputStream os;
String mime = "application/vnd.android.package-archive";
if (android.os.Build.VERSION.SDK_INT >= 29) {
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, nome);
cv.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime);
cv.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS);
uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
if (uri == null) throw new Exception("uri");
os = getContentResolver().openOutputStream(uri);
} else {
if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, 2113); } });
throw new Exception("perm");
}
java.io.File dir = android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS);
if (!dir.exists()) dir.mkdirs();
final java.io.File f = new java.io.File(dir, nome);
os = new java.io.FileOutputStream(f);
uri = null;
java.io.InputStream in0 = new java.io.FileInputStream(src);
byte[] b0 = new byte[65536]; int n0;
while ((n0 = in0.read(b0)) > 0) os.write(b0, 0, n0);
in0.close(); os.close();
final android.net.Uri[] res = new android.net.Uri[1];
final java.util.concurrent.CountDownLatch lt = new java.util.concurrent.CountDownLatch(1);
android.media.MediaScannerConnection.scanFile(MainActivity.this, new String[]{f.getAbsolutePath()}, new String[]{mime},
new android.media.MediaScannerConnection.OnScanCompletedListener() {
public void onScanCompleted(String p, android.net.Uri u) { res[0] = u; lt.countDown(); }
});
lt.await(15, java.util.concurrent.TimeUnit.SECONDS);
if (res[0] == null) throw new Exception("scan");
sp.edit().putString("chave", chave).putString("uri", res[0].toString()).apply();
return res[0];
}
if (os == null) throw new Exception("stream");
java.io.InputStream in = new java.io.FileInputStream(src);
byte[] buf = new byte[65536]; int n;
while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
in.close(); os.close();
sp.edit().putString("chave", chave).putString("uri", uri.toString()).apply();
return uri;
}
@android.webkit.JavascriptInterface
public String discar(final String numero) {
final String n = numero == null ? "" : numero.replaceAll("[^0-9+]", "");
if (n.length() < 3 || n.length() > 16) return "err:numero";
runOnUiThread(new Runnable() { public void run() {
try { android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_DIAL, android.net.Uri.parse("tel:" + n)); it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(it); }
catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Não achei o discador do celular.')"); }
} });
return "ok";
}
@android.webkit.JavascriptInterface
public String sms(final String numero, final String texto) {
final String n = numero == null ? "" : numero.replaceAll("[^0-9+]", "");
runOnUiThread(new Runnable() { public void run() {
try { android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SENDTO, android.net.Uri.parse("smsto:" + n)); it.putExtra("sms_body", texto == null ? "" : texto); it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(it); }
catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Não achei o app de SMS.')"); }
} });
return "ok";
}
@android.webkit.JavascriptInterface
public String marinhaAvisos() {
new Thread(new Runnable() { public void run() {
String res = "";
java.net.HttpURLConnection c = null;
try {
java.net.URL u = new java.net.URL("https://www.marinha.mil.br/chm/dados-do-smm-avisos-de-mau-tempo/avisos-de-mau-tempo");
c = (java.net.HttpURLConnection) u.openConnection();
c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setInstanceFollowRedirects(true);
c.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) PescaCF");
c.setRequestProperty("Accept", "text/html");
int code = c.getResponseCode();
if (code != 200) { res = "err:http " + code; }
else {
java.io.InputStream in = c.getInputStream();
java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
byte[] buf = new byte[16384]; int n; int tot = 0;
while ((n = in.read(buf)) > 0 && tot < 6000000) { bo.write(buf, 0, n); tot += n; }
in.close();
String h = new String(bo.toByteArray(), "UTF-8");
h = h.replaceAll("(?is)<script.*?</script>|<style.*?</style>", " ").replaceAll("<[^>]+>", " ");
h = android.text.Html.fromHtml(h).toString().replaceAll("\\s+", " ");
int i = h.indexOf("ÁREA BRAVO");
if (i < 0) res = "ok:";
else {
int f = h.length();
for (String fim : new String[]{"ÁREA CHARLIE", "ÁREA SUL OCEÂNICA", "ÁREA NORTE OCEÂNICA", "ÁREA DELTA", "ALPHA AREA", "BRAVO AREA"}) { int k = h.indexOf(fim, i + 10); if (k > 0 && k < f) f = k; }
res = "ok:" + h.substring(i, Math.min(f, i + 6000));
}
}
} catch (Throwable e) { res = "err:" + e.getClass().getSimpleName(); }
finally { if (c != null) try { c.disconnect(); } catch (Throwable e) { } }
js("window.CF&&CF.marinhaRes&&CF.marinhaRes(" + jsStr(res) + ")");
} }).start();
return "ok";
}
@android.webkit.JavascriptInterface
public String compartilharApp(final String texto, final String modo) {
String[] sp = getApplicationInfo().splitSourceDirs;
if (sp != null && sp.length > 0) return "err:split";
new Thread(new Runnable() { public void run() {
String ver = "";
try { ver = getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { }
final String nome = "PescaCF" + (ver == null || ver.length() == 0 ? "" : "_" + ver) + ".apk";
try {
final android.net.Uri uri = apkPronto(nome);
runOnUiThread(new Runnable() { public void run() {
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType("application/vnd.android.package-archive");
it.putExtra(android.content.Intent.EXTRA_STREAM, uri);
it.putExtra(android.content.Intent.EXTRA_SUBJECT, nome);
if (texto != null && texto.length() > 0) it.putExtra(android.content.Intent.EXTRA_TEXT, texto);
it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
js("window.CF&&CF.apkPronto&&CF.apkPronto('ok')");
if ("whatsapp".equals(modo)) {
for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
try { it.setPackage(pk); startActivity(it); return; } catch (Exception e) { }
}
it.setPackage(null);
}
try { startActivity(android.content.Intent.createChooser(it, "Enviar o app")); }
catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo para compartilhar.')"); }
} });
} catch (final Exception e) {
js("window.CF&&CF.apkPronto&&CF.apkPronto(" + jsStr("err:" + e.getMessage()) + ")");
}
} }).start();
return "ok";
}
@android.webkit.JavascriptInterface
public String brilhoMax(final boolean on) {
runOnUiThread(new Runnable() { public void run() {
try {
android.view.WindowManager.LayoutParams lp = getWindow().getAttributes();
lp.screenBrightness = on ? 1f : android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
getWindow().setAttributes(lp);
} catch (Exception e) { }
} });
return "ok";
}
@android.webkit.JavascriptInterface
public String copiar(final String t) {
runOnUiThread(new Runnable() { public void run() {
try { ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("Pesca CF", t)); } catch (Exception e) { }
} });
return "ok";
}
@android.webkit.JavascriptInterface
public String versaoApp() {
try { android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0); return pi.versionName + "|" + pi.versionCode; } catch (Exception e) { return ""; }
}
@android.webkit.JavascriptInterface
public String baixarAtualizacao(final String url, final String versao) {
if (url == null || !url.startsWith("https://github.com/mateuspulidodeveloper-svg/casal-Firmino-/releases/")) return "err:link";
new Thread(new Runnable() { public void run() {
java.io.File f = new java.io.File(getCacheDir(), "atualizacao.apk");
java.net.HttpURLConnection c = null;
try {
String u = url;
for (int i = 0; i < 6; i++) {
c = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
c.setInstanceFollowRedirects(false); c.setConnectTimeout(20000); c.setReadTimeout(30000);
c.setRequestProperty("User-Agent", "PescaCF");
int code = c.getResponseCode();
if (code >= 300 && code < 400) { u = c.getHeaderField("Location"); c.disconnect(); c = null; if (u == null || !u.startsWith("https://")) throw new Exception("redirecionamento"); continue; }
if (code != 200) throw new Exception("HTTP " + code);
break;
}
if (c == null) throw new Exception("redirecionamentos demais");
long tot = c.getContentLength(), lido = 0; int ult = -1;
java.io.InputStream in = c.getInputStream(); java.io.OutputStream os = new java.io.FileOutputStream(f);
byte[] b = new byte[65536]; int n;
while ((n = in.read(b)) > 0) {
os.write(b, 0, n); lido += n;
int pc = tot > 0 ? (int) (lido * 100 / tot) : -1;
if (pc != ult) { ult = pc; js("window.CF&&CF.atu&&CF.atu.prog(" + pc + "," + lido + ")"); }
}
in.close(); os.close();
/* conexão que fecha no meio sem erro: o tamanho não bate e o arquivo é descartado */
if (tot > 0 && lido != tot) throw new Exception("download incompleto (" + lido + " de " + tot + " bytes)");
if (lido < 1000000) throw new Exception("download incompleto");
android.content.pm.PackageManager pm = getPackageManager();
android.content.pm.PackageInfo novo = pm.getPackageArchiveInfo(f.getPath(), android.content.pm.PackageManager.GET_SIGNATURES);
android.content.pm.PackageInfo atual = pm.getPackageInfo(getPackageName(), android.content.pm.PackageManager.GET_SIGNATURES);
if (novo == null) throw new Exception("arquivo incompleto");
if (!getPackageName().equals(novo.packageName)) throw new Exception("não é o Pesca CF");
if (novo.versionCode <= atual.versionCode) throw new Exception("versão igual ou mais antiga");
if (novo.signatures == null || atual.signatures == null || novo.signatures.length == 0 || !novo.signatures[0].equals(atual.signatures[0])) throw new Exception("assinatura diferente");
String nome = "PescaCF_" + (versao == null ? "novo" : versao.replaceAll("[^0-9A-Za-z._-]", "")) + ".apk";
android.net.Uri uri = copiarParaDownloads(f, nome);
f.delete();
getSharedPreferences("cf_apk", MODE_PRIVATE).edit().putString("atu", uri.toString()).putString("atuV", versao == null ? "" : versao).apply();
js("window.CF&&CF.atu&&CF.atu.baixou('ok')");
} catch (Exception e) {
try { f.delete(); } catch (Exception e2) { }
js("window.CF&&CF.atu&&CF.atu.baixou(" + jsStr("err:" + e.getMessage()) + ")");
} finally { if (c != null) try { c.disconnect(); } catch (Throwable t) { } }
} }).start();
return "ok";
}
android.net.Uri copiarParaDownloads(java.io.File src, String nome) throws Exception {
String mime = "application/vnd.android.package-archive";
String velha = getSharedPreferences("cf_apk", MODE_PRIVATE).getString("atu", "");
if (velha.length() > 0 && android.os.Build.VERSION.SDK_INT >= 29) { try { getContentResolver().delete(android.net.Uri.parse(velha), null, null); } catch (Exception e) { } }
if (android.os.Build.VERSION.SDK_INT >= 29) {
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, nome);
cv.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime);
cv.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS);
android.net.Uri uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
if (uri == null) throw new Exception("sem espaço em Downloads");
java.io.OutputStream os = getContentResolver().openOutputStream(uri);
java.io.InputStream in = new java.io.FileInputStream(src);
byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) os.write(b, 0, n);
in.close(); os.close();
return uri;
}
java.io.File dir = android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS);
if (!dir.exists()) dir.mkdirs();
final java.io.File f = new java.io.File(dir, nome);
java.io.InputStream in = new java.io.FileInputStream(src); java.io.OutputStream os = new java.io.FileOutputStream(f);
byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) os.write(b, 0, n);
in.close(); os.close();
final android.net.Uri[] res = new android.net.Uri[1];
final java.util.concurrent.CountDownLatch lt = new java.util.concurrent.CountDownLatch(1);
android.media.MediaScannerConnection.scanFile(MainActivity.this, new String[]{f.getAbsolutePath()}, new String[]{mime},
new android.media.MediaScannerConnection.OnScanCompletedListener() { public void onScanCompleted(String p, android.net.Uri u) { res[0] = u; lt.countDown(); } });
lt.await(15, java.util.concurrent.TimeUnit.SECONDS);
if (res[0] == null) throw new Exception("scan");
return res[0];
}
@android.webkit.JavascriptInterface
public String podeInstalar() {
if (android.os.Build.VERSION.SDK_INT < 26) return "1";
try { return getPackageManager().canRequestPackageInstalls() ? "1" : "0"; } catch (Exception e) { return "0"; }
}
@android.webkit.JavascriptInterface
public String atualizacaoBaixada() {
android.content.SharedPreferences sp = getSharedPreferences("cf_apk", MODE_PRIVATE);
String s = sp.getString("atu", ""), v = sp.getString("atuV", "");
if (s.length() == 0 || v.length() == 0) return "";
try { java.io.InputStream in = getContentResolver().openInputStream(android.net.Uri.parse(s)); if (in == null) return ""; in.close(); return v; } catch (Exception e) { return ""; }
}
@android.webkit.JavascriptInterface
public String instalarAtualizacao() {
String s = getSharedPreferences("cf_apk", MODE_PRIVATE).getString("atu", "");
if (s.length() == 0) return "err:sem arquivo";
if (android.os.Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
try {
android.content.Intent p = new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, android.net.Uri.parse("package:" + getPackageName()));
startActivity(p);
} catch (Exception e) { }
return "perm";
}
try {
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW);
it.setDataAndType(android.net.Uri.parse(s), "application/vnd.android.package-archive");
it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION | android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
startActivity(it);
return "ok";
} catch (Exception e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String saveFile(String name, String mime, String base64) {
try { return saveDl(name, mime, android.util.Base64.decode(base64, android.util.Base64.DEFAULT)); } catch (Exception e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String compartilharArquivo(final String name, final String mime, String base64, final String modo) {
try {
final String r = saveDl(name, mime, android.util.Base64.decode(base64, android.util.Base64.DEFAULT));
if (!r.startsWith("ok:") || "salvar".equals(modo)) return r;
String t = r.indexOf('|') >= 0 ? r.substring(r.indexOf('|') + 1) : "";
withUri(t, mime, new CfUriCb() {
void got(android.net.Uri uri) {
if (uri == null) return;
try {
if ("abrir".equals(modo)) {
android.content.Intent v = new android.content.Intent(android.content.Intent.ACTION_VIEW);
v.setDataAndType(uri, mimeOf(mime)); v.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
startActivity(v); return;
}
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType(mimeOf(mime));
it.putExtra(android.content.Intent.EXTRA_STREAM, uri);
it.putExtra(android.content.Intent.EXTRA_SUBJECT, safeName(name));
it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
if ("whatsapp".equals(modo)) {
for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
try { it.setPackage(pk); startActivity(it); return; } catch (Exception e) { }
}
it.setPackage(null);
}
startActivity(android.content.Intent.createChooser(it, safeName(name)));
} catch (Exception e) {
js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo para abrir o arquivo.')");
}
}
});
return r;
} catch (Exception e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String share(String token, final String name, final String mime, String base64) {
try {
String t = token == null ? "" : token;
if (t.length() == 0 && base64 != null && base64.length() > 0) {
String r = saveDl(name, mime, android.util.Base64.decode(base64, android.util.Base64.DEFAULT));
if (!r.startsWith("ok:")) return r;
t = r.indexOf('|') >= 0 ? r.substring(r.indexOf('|') + 1) : "";
}
withUri(t, mime, new CfUriCb() {
void got(android.net.Uri uri) {
if (uri == null) return;
try {
android.content.Intent s = new android.content.Intent(android.content.Intent.ACTION_SEND);
s.setType(mimeOf(mime));
s.putExtra(android.content.Intent.EXTRA_STREAM, uri);
s.putExtra(android.content.Intent.EXTRA_SUBJECT, safeName(name));
s.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
startActivity(android.content.Intent.createChooser(s, safeName(name)));
} catch (Exception e) {
js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo para compartilhar.')");
}
}
});
return "ok";
} catch (Exception e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public void shareText(final String texto) {
runOnUiThread(new Runnable() { public void run() {
try {
android.content.Intent s = new android.content.Intent(android.content.Intent.ACTION_SEND);
s.setType("text/plain");
s.putExtra(android.content.Intent.EXTRA_TEXT, texto);
startActivity(android.content.Intent.createChooser(s, "Compartilhar"));
} catch (Exception e) { }
} });
}
@SuppressWarnings("deprecation")
android.net.Uri salvarImagem(String nome, byte[] dados) {
try {
if (android.os.Build.VERSION.SDK_INT >= 29) {
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, nome);
cv.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, nome.endsWith(".png") ? "image/png" : "image/jpeg");
cv.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/Casal Firmino");
android.net.Uri uri = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
if (uri == null) return null;
java.io.OutputStream os = getContentResolver().openOutputStream(uri);
if (os == null) return null;
os.write(dados);
os.close();
return uri;
}
if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, 2115); } });
return null;
}
java.io.File dir = new java.io.File(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_PICTURES), "Casal Firmino");
if (!dir.exists()) dir.mkdirs();
java.io.File f = new java.io.File(dir, nome);
java.io.FileOutputStream fo = new java.io.FileOutputStream(f);
fo.write(dados);
fo.close();
String u = android.provider.MediaStore.Images.Media.insertImage(getContentResolver(), f.getAbsolutePath(), nome, null);
return u == null ? null : android.net.Uri.parse(u);
} catch (Exception e) {
return null;
}
}
java.util.ArrayList<android.net.Uri> salvarTodas(org.json.JSONArray fs) throws Exception {
java.util.ArrayList<android.net.Uri> uris = new java.util.ArrayList<android.net.Uri>();
long agora = System.currentTimeMillis();
for (int i = 0; fs != null && i < fs.length(); i++) {
byte[] bs = android.util.Base64.decode(fs.getString(i), android.util.Base64.DEFAULT);
boolean png = bs.length > 4 && (bs[0] & 0xff) == 0x89 && bs[1] == 0x50 && bs[2] == 0x4e && bs[3] == 0x47;
android.net.Uri u = salvarImagem("casal_firmino_" + agora + "_" + (i + 1) + (png ? ".png" : ".jpg"), bs);
if (u != null) uris.add(u);
}
return uris;
}
@android.webkit.JavascriptInterface
public String compartilharFotos(final String json) {
new Thread(new Runnable() { public void run() {
try {
org.json.JSONObject o = new org.json.JSONObject(json);
final String texto = o.optString("texto", "");
final boolean whats = o.optBoolean("whatsapp", false);
final String pacote = o.optString("pacote", "");
final java.util.ArrayList<android.net.Uri> uris = salvarTodas(o.optJSONArray("fotos"));
final String tipoImg = o.optBoolean("png", false) ? "image/png" : "image/jpeg";
runOnUiThread(new Runnable() { public void run() {
android.content.Intent it;
if (uris.size() > 1) {
it = new android.content.Intent(android.content.Intent.ACTION_SEND_MULTIPLE);
it.setType(tipoImg);
it.putParcelableArrayListExtra(android.content.Intent.EXTRA_STREAM, uris);
} else if (uris.size() == 1) {
it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType(tipoImg);
it.putExtra(android.content.Intent.EXTRA_STREAM, uris.get(0));
} else {
it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType("text/plain");
}
it.putExtra(android.content.Intent.EXTRA_TEXT, texto);
it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
if (pacote.length() > 0) {
try { it.setPackage(pacote); startActivity(it); return; } catch (Exception e) { }
it.setPackage(null);
js("window.CF&&CF.toast&&CF.toast('App não encontrado. Escolha outro app.')");
}
if (whats) {
for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
try { it.setPackage(pk); startActivity(it); return; } catch (Exception e) { }
}
it.setPackage(null);
js("window.CF&&CF.toast&&CF.toast('WhatsApp não encontrado. Escolha outro app.')");
}
try { startActivity(android.content.Intent.createChooser(it, "Compartilhar pescaria")); } catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo para compartilhar.')"); }
} });
} catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Não consegui compartilhar.')"); }
} }).start();
return "ok:enviando";
}
@android.webkit.JavascriptInterface
public String videoIniciar(int w, int h, int fps) {
try { return String.valueOf(cfChamar("CfVideo", "iniciar", new Class<?>[]{android.content.Context.class, int.class, int.class, int.class}, new Object[]{getApplicationContext(), w, h, fps})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String videoQuadro(String b64) {
try { return String.valueOf(cfChamar("CfVideo", "quadro", new Class<?>[]{String.class}, new Object[]{b64})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public void videoCancelar() {
try { cfChamar("CfVideo", "cancelar", new Class<?>[]{}, new Object[]{}); } catch (Throwable e) { }
}
android.net.Uri salvarVideo(java.io.File f) {
try {
String nome = "casal_firmino_" + System.currentTimeMillis() + ".mp4";
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, nome);
cv.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "video/mp4");
if (android.os.Build.VERSION.SDK_INT >= 29) {
cv.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_MOVIES + "/Casal Firmino");
} else {
if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, 2115); } });
return null;
}
java.io.File dir = new java.io.File(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_MOVIES), "Casal Firmino");
if (!dir.exists()) dir.mkdirs();
cv.put(android.provider.MediaStore.MediaColumns.DATA, new java.io.File(dir, nome).getAbsolutePath());
}
android.net.Uri uri = getContentResolver().insert(android.provider.MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cv);
if (uri == null) return null;
java.io.OutputStream os = getContentResolver().openOutputStream(uri);
java.io.FileInputStream in = new java.io.FileInputStream(f);
byte[] b = new byte[65536]; int k;
while ((k = in.read(b)) > 0) os.write(b, 0, k);
in.close(); os.close();
return uri;
} catch (Throwable e) {
return null;
}
}
/* termina o vídeo e salva na galeria ou abre o app escolhido */
@android.webkit.JavascriptInterface
public String videoFim(String json) {
try {
String r = String.valueOf(cfChamar("CfVideo", "fim", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()}));
if (!r.startsWith("ok:")) return r;
return enviarVideoArquivo(new java.io.File(r.substring(3)), new org.json.JSONObject(json));
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
/* termina o vídeo e guarda pronto no cache, para enviar depois sem esperar */
@android.webkit.JavascriptInterface
public String videoPronto() {
try {
String r = String.valueOf(cfChamar("CfVideo", "fim", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()}));
if (!r.startsWith("ok:")) return r;
java.io.File f = new java.io.File(r.substring(3)), g = new java.io.File(getCacheDir(), "cf_pronto.mp4");
if (g.exists()) g.delete();
if (!f.renameTo(g)) return "err:mover";
return "ok:" + g.getAbsolutePath();
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String videoEnviarPronto(String json) {
try {
org.json.JSONObject o = new org.json.JSONObject(json);
java.io.File f = new java.io.File(getCacheDir(), "cf_pronto.mp4");
if (!f.exists() || f.length() < 1000) return "err:sem vídeo pronto";
return enviarVideoArquivo(f, o);
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
String enviarVideoArquivo(java.io.File arq, org.json.JSONObject o) {
try {
final android.net.Uri u = salvarVideo(arq);
if (u == null) return "err:sem permissão";
if (o.optBoolean("galeria", false)) return "ok:galeria";
final String texto = o.optString("texto", ""), pacote = o.optString("pacote", "");
final boolean whats = o.optBoolean("whatsapp", false);
runOnUiThread(new Runnable() { public void run() {
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType("video/mp4");
it.putExtra(android.content.Intent.EXTRA_STREAM, u);
it.putExtra(android.content.Intent.EXTRA_TEXT, texto);
it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
String[] pks = pacote.length() > 0 ? new String[]{pacote} : whats ? new String[]{"com.whatsapp", "com.whatsapp.w4b"} : new String[0];
for (String pk : pks) { try { it.setPackage(pk); startActivity(it); return; } catch (Exception e) { } }
it.setPackage(null);
try { startActivity(android.content.Intent.createChooser(it, "Compartilhar vídeo")); } catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo para compartilhar.')"); }
} });
return "ok:enviado";
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String salvarGaleria(final String json) {
new Thread(new Runnable() { public void run() {
try {
java.util.ArrayList<android.net.Uri> uris = salvarTodas(new org.json.JSONObject(json).optJSONArray("fotos"));
js(uris.isEmpty() ? "window.CF&&CF.toast&&CF.toast('Não consegui salvar: falta permissão.')" : "window.CF&&CF.toast&&CF.toast('Salvo na galeria.')");
} catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Não consegui salvar.')"); }
} }).start();
return "ok:enviando";
}
@android.webkit.JavascriptInterface
public void abrirLink(final String url) {
if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
runOnUiThread(new Runnable() { public void run() {
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url));
it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
if (url.contains("instagram.com/")) {
try { android.content.Intent ig = new android.content.Intent(it); ig.setPackage("com.instagram.android"); startActivity(ig); return; } catch (Exception e) { }
}
try { startActivity(it); } catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Nenhum navegador para abrir o link.')"); }
} });
}
android.content.Intent radioIntent(String acao) {
android.content.Intent i = new android.content.Intent();
i.setClassName(getPackageName(), "com.casal.firmino.CfRadio");
i.setAction(acao);
return i;
}
@android.webkit.JavascriptInterface
public String radioTocar(final String url, final String titulo) {
try {
if (url == null || !url.startsWith("http")) return "err:url";
cfChamar("CfRadio", "ouvir", new Class<?>[]{Runnable.class}, new Object[]{new Runnable() { public void run() {
try { Object e = cfChamar("CfRadio", "estado", new Class<?>[]{}, new Object[]{});
js("window.CF&&CF.radioNativo&&CF.radioNativo(" + jsStr(e == null ? "" : e.toString()) + ")"); } catch (Throwable t) { }
} }});
android.content.Intent i = radioIntent("cf.radio.TOCAR");
i.putExtra("url", url); i.putExtra("titulo", titulo == null ? "Rádio ao vivo" : titulo);
android.content.ComponentName cn = android.os.Build.VERSION.SDK_INT >= 26 ? startForegroundService(i) : startService(i);
if (cn == null) return "err:servico";
return "ok";
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String radioVigiar(final String titulo) {
try {
if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { try { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2116); } catch (Throwable e) { } } });
}
if (cfClasse("CfRadio") == null) return "err:sem CfRadio";
cfChamar("CfRadio", "ouvir", new Class<?>[]{Runnable.class}, new Object[]{new Runnable() { public void run() {
try { Object e = cfChamar("CfRadio", "estado", new Class<?>[]{}, new Object[]{});
Object p = cfChamar("CfRadio", "pedido", new Class<?>[]{}, new Object[]{});
js("window.CF&&CF.radioVigia&&CF.radioVigia(" + jsStr(e == null ? "" : e.toString()) + "," + jsStr(p == null ? "" : p.toString()) + ")"); } catch (Throwable t) { }
} }});
android.content.Intent i = radioIntent("cf.radio.VIGIAR");
i.putExtra("titulo", titulo == null ? "Rádio ao vivo" : titulo);
android.content.ComponentName cn = android.os.Build.VERSION.SDK_INT >= 26 ? startForegroundService(i) : startService(i);
if (cn == null) return "err:servico fora do manifesto";
if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) return "ok:sem notificacao";
return "ok";
} catch (Throwable e) { return "err:" + e.getClass().getSimpleName() + " " + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public void radioPausar() { try { startService(radioIntent("cf.radio.PAUSAR")); } catch (Throwable e) { } }
@android.webkit.JavascriptInterface
public void radioParar() { try { startService(radioIntent("cf.radio.PARAR")); } catch (Throwable e) { } }
@android.webkit.JavascriptInterface
public void radioVolume(final float v) { try { android.content.Intent i = radioIntent("cf.radio.VOLUME"); i.putExtra("v", v); startService(i); } catch (Throwable e) { } }
@android.webkit.JavascriptInterface
public String radioErro() {
try { Object e = cfChamar("CfRadio", "erro", new Class<?>[]{}, new Object[]{}); return e == null ? "" : e.toString(); } catch (Throwable e) { return "sem serviço"; }
}
@android.webkit.JavascriptInterface
public String radioEstado() {
try { Object e = cfChamar("CfRadio", "estado", new Class<?>[]{}, new Object[]{}); return e == null ? "parado" : e.toString(); } catch (Throwable e) { return "parado"; }
}
@android.webkit.JavascriptInterface
public void abrirMapa(final double lat, final double lon, final String nome) {
runOnUiThread(new Runnable() { public void run() {
try {
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse("geo:" + lat + "," + lon + "?q=" + lat + "," + lon + "(" + android.net.Uri.encode(nome == null ? "Local" : nome) + ")"));
startActivity(it);
} catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo de mapas instalado.')"); }
} });
}
@android.webkit.JavascriptInterface
public void vibrar(int ms) {
try {
android.os.Vibrator v = (android.os.Vibrator) getSystemService(android.content.Context.VIBRATOR_SERVICE);
if (v == null) return;
if (android.os.Build.VERSION.SDK_INT >= 29) {
int ef = ms <= 10 ? android.os.VibrationEffect.EFFECT_TICK : ms <= 25 ? android.os.VibrationEffect.EFFECT_CLICK : ms <= 45 ? android.os.VibrationEffect.EFFECT_HEAVY_CLICK : -1;
if (ef >= 0) { v.vibrate(android.os.VibrationEffect.createPredefined(ef)); return; }
}
if (android.os.Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createOneShot(Math.max(10, Math.min(ms, 800)), android.os.VibrationEffect.DEFAULT_AMPLITUDE));
else v.vibrate(Math.max(10, Math.min(ms, 800)));
} catch (Throwable e) { }
}
@android.webkit.JavascriptInterface
public String notificar(String titulo, String texto, String tag) {
try {
if (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) {
runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2114); } });
return "perm";
}
android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(android.content.Context.NOTIFICATION_SERVICE);
String cid = "cf_novidades";
if (android.os.Build.VERSION.SDK_INT >= 26) {
android.app.NotificationChannel nc = new android.app.NotificationChannel(cid, "Novidades do casal", android.app.NotificationManager.IMPORTANCE_DEFAULT);
nm.createNotificationChannel(nc);
}
android.content.Intent it = getPackageManager().getLaunchIntentForPackage(getPackageName());
if (it == null) it = new android.content.Intent(MainActivity.this, MainActivity.class);
it.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
android.app.PendingIntent pi = android.app.PendingIntent.getActivity(MainActivity.this, 0, it, fl);
android.app.Notification.Builder b = android.os.Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(MainActivity.this, cid) : new android.app.Notification.Builder(MainActivity.this);
b.setSmallIcon(getApplicationInfo().icon).setContentTitle(titulo).setContentText(texto).setAutoCancel(true).setContentIntent(pi).setStyle(new android.app.Notification.BigTextStyle().bigText(texto));
nm.notify(tag == null ? 1 : tag.hashCode(), b.build());
return "ok";
} catch (Throwable e) { return "err:" + e.getMessage(); }
}

Class<?> cfClasse(String n) { try { return Class.forName(getPackageName() + "." + n); } catch (Throwable e) { return null; } }
Object cfChamar(String classe, String metodo, Class<?>[] tipos, Object[] args) throws Exception {
Class<?> c = cfClasse(classe);
if (c == null) throw new Exception("sem " + classe);
return c.getMethod(metodo, tipos).invoke(null, args);
}
@android.webkit.JavascriptInterface
public String servicoFundo(boolean liga, String texto) {
try {
if (cfClasse("CfServico") == null) return "err:sem";
android.content.Intent it = new android.content.Intent(MainActivity.this, cfClasse("CfServico"));
if (!liga) { stopService(it); return "ok"; }
it.putExtra("texto", texto == null ? "" : texto);
if (android.os.Build.VERSION.SDK_INT >= 26) startForegroundService(it); else startService(it);
return "ok";
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String agendarAvisos(String json) {
try { return String.valueOf(cfChamar("CfAviso", "agendar", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), json})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetTam() {
try { return String.valueOf(cfChamar("CfWidgetR", "tam", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "0,0"; }
}
@android.webkit.JavascriptInterface
public String widget(String base64) {
try {
byte[] png = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
java.io.File tmp = new java.io.File(getFilesDir(), "cf_widget.tmp");
java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
fo.write(png); fo.close();
tmp.renameTo(new java.io.File(getFilesDir(), "cf_widget.png"));
return String.valueOf(cfChamar("CfWidgetR", "atualizar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()}));
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetQuadroIni(String tipo) {
try { return String.valueOf(cfChamar("CfQuadros", "ini", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), tipo})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetQuadro(String tipo, String t, String base64) {
try { return String.valueOf(cfChamar("CfQuadros", "quadro", new Class<?>[]{android.content.Context.class, String.class, String.class, String.class}, new Object[]{getApplicationContext(), tipo, t, base64})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetQuadroFim(String tipo) {
try { return String.valueOf(cfChamar("CfQuadros", "fim", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), tipo})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetSTams() {
try { return String.valueOf(cfChamar("CfWidgetS", "tams", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return ""; }
}
@android.webkit.JavascriptInterface
public String widgetS(String tipo, String base64) {
try {
if (!"hoje".equals(tipo) && !"semana".equals(tipo) && !"melhor".equals(tipo)) return "err:tipo";
byte[] png = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
java.io.File tmp = new java.io.File(getFilesDir(), "cf_ws_" + tipo + ".tmp");
java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
fo.write(png); fo.close();
tmp.renameTo(new java.io.File(getFilesDir(), "cf_ws_" + tipo + ".png"));
return String.valueOf(cfChamar("CfWidgetS", "atualizar", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), tipo}));
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetSFixar(String tipo) {
try { return String.valueOf(cfChamar("CfWidgetS", "fixar", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), tipo})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public void brilho(final float v) {
runOnUiThread(new Runnable() { public void run() {
try { android.view.WindowManager.LayoutParams lp = getWindow().getAttributes(); lp.screenBrightness = v < 0 ? android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE : Math.max(0.02f, Math.min(1f, v)); getWindow().setAttributes(lp); } catch (Throwable e) { }
} });
}
@android.webkit.JavascriptInterface
public void telaLigada(final boolean liga) {
runOnUiThread(new Runnable() { public void run() {
try { if (liga) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } catch (Throwable e) { }
} });
}
@android.webkit.JavascriptInterface
public String whatsTexto(final String texto) {
try {
android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType("text/plain"); it.putExtra(android.content.Intent.EXTRA_TEXT, texto);
for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
try { it.setPackage(pk); startActivity(it); return "ok"; } catch (Exception e) { }
}
it.setPackage(null); startActivity(android.content.Intent.createChooser(it, "Enviar"));
return "ok:chooser";
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String acaoPendente() { String a = cfAcao[0]; cfAcao[0] = null; return a == null ? "" : a; }
@android.webkit.JavascriptInterface
public void pedirMicrofone() {
runOnUiThread(new Runnable() { public void run() { try { if (android.os.Build.VERSION.SDK_INT >= 23) requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 2115); } catch (Throwable e) { } } });
}
@android.webkit.JavascriptInterface
public String widgetFixar() {
try { return String.valueOf(cfChamar("CfWidgetR", "fixar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetRadioFixar() {
try { return String.valueOf(cfChamar("CfWidgetR", "fixar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetPedidos() {
try { return String.valueOf(cfChamar("CfWidgetPonte", "pedidos", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "{}"; }
}
@android.webkit.JavascriptInterface
public String widgetRaio() {
try { return String.valueOf(cfChamar("CfWidgetPonte", "raio", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "16"; }
}
@android.webkit.JavascriptInterface
public String widgetQuadroInfo(String tipo, String t, String info) {
try { return String.valueOf(cfChamar("CfQuadros", "info", new Class<?>[]{android.content.Context.class, String.class, String.class, String.class}, new Object[]{getApplicationContext(), tipo, t, info})); } catch (Throwable e) { return "err"; }
}
@android.webkit.JavascriptInterface
public String widgetDados(String lug, String json) {
try { return String.valueOf(cfChamar("CfWidgetPonte", "dados", new Class<?>[]{android.content.Context.class, String.class, String.class}, new Object[]{getApplicationContext(), lug, json})); } catch (Throwable e) { return "err"; }
}
@android.webkit.JavascriptInterface
public String widgetLugares(String json) {
try { return String.valueOf(cfChamar("CfWidgetPonte", "lugares", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), json})); } catch (Throwable e) { return "err"; }
}
@android.webkit.JavascriptInterface
public String widgetLugaresLer() {
try { return String.valueOf(cfChamar("CfWidgetPonte", "lugaresLer", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "[]"; }
}
@android.webkit.JavascriptInterface
public String widgetTFixar(String tipo) {
try { return String.valueOf(cfChamar("CfWidgetT", "fixar", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), tipo})); } catch (Throwable e) { return "err"; }
}
@android.webkit.JavascriptInterface
public String fundoAgendar(String modo) {
try { return String.valueOf(cfChamar("CfWidgetPonte", "fundoAgendar", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), modo})); } catch (Throwable e) { return "err"; }
}
@android.webkit.JavascriptInterface
public void irParaFundo() {
runOnUiThread(new Runnable() { public void run() { try { moveTaskToBack(true); } catch (Throwable e) { } } });
}
@android.webkit.JavascriptInterface
public boolean bateriaLivre() {
try { if (android.os.Build.VERSION.SDK_INT < 23) return true; android.os.PowerManager pm = (android.os.PowerManager) getSystemService(android.content.Context.POWER_SERVICE); return pm.isIgnoringBatteryOptimizations(getPackageName()); } catch (Throwable e) { return true; }
}
@android.webkit.JavascriptInterface
public void ajuste(final String tipo) {
runOnUiThread(new Runnable() { public void run() {
try {
android.content.Intent it;
if ("local".equals(tipo)) it = new android.content.Intent(android.provider.Settings.ACTION_LOCATION_SOURCE_SETTINGS);
else if ("bateria".equals(tipo)) it = new android.content.Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, android.net.Uri.parse("package:" + getPackageName()));
else if ("bt".equals(tipo)) it = new android.content.Intent(android.bluetooth.BluetoothAdapter.ACTION_REQUEST_ENABLE);
else if ("wifi".equals(tipo)) it = new android.content.Intent(android.provider.Settings.ACTION_WIFI_SETTINGS);
else it = new android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.fromParts("package", getPackageName(), null));
startActivity(it);
} catch (Exception e) {
try { startActivity(new android.content.Intent(android.provider.Settings.ACTION_SETTINGS)); } catch (Exception e2) { }
}
} });
}

final java.util.UUID SV = java.util.UUID.fromString("c4f10001-7a2e-4b1d-9e55-0f1a2b3c4d5e");
final java.util.UUID RX = java.util.UUID.fromString("c4f10002-7a2e-4b1d-9e55-0f1a2b3c4d5e");
final java.util.UUID TX = java.util.UUID.fromString("c4f10003-7a2e-4b1d-9e55-0f1a2b3c4d5e");
final java.util.UUID CCCD = java.util.UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
final int PORTA_TCP = 47820, PORTA_UDP = 47821;
class Con {
String id = ""; boolean cliente; String via = "bt";
android.bluetooth.BluetoothDevice dev; android.bluetooth.BluetoothGatt gatt;
android.bluetooth.BluetoothGattCharacteristic rx, tx; int mtu = 23; boolean pronto, ocupado, fechado; int nEnvio = 0;
java.io.ByteArrayOutputStream buf = new java.io.ByteArrayOutputStream();
java.util.LinkedList<byte[]> fila = new java.util.LinkedList<byte[]>();
java.net.Socket so; java.util.concurrent.ExecutorService saida;
}
String grupoHex = "00000000", meuIdHex = "00000000", meuNome = "";
byte[] grupo = new byte[4];
java.util.Map<String, Con> cons = new java.util.concurrent.ConcurrentHashMap<String, Con>();
android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
int seq = 0;
long pediuEm = 0;
void pedir(final String[] ps, final int cod) {
if (System.currentTimeMillis() - pediuEm < 20000) return;
pediuEm = System.currentTimeMillis();
runOnUiThread(new Runnable() { public void run() { requestPermissions(ps, cod); } });
}
byte[] hex(String s) { byte[] b = new byte[s.length() / 2]; for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(s.substring(i * 2, i * 2 + 2), 16); return b; }
String paraHex(byte[] b, int ini, int n) { StringBuilder s = new StringBuilder(); for (int i = ini; i < ini + n; i++) s.append(String.format("%02x", b[i] & 255)); return s.toString(); }
void sjs(String f) { js("window.CF&&CF.Sync&&CF.Sync." + f); }
byte[] quadro(byte[] dados) {
byte[] q = new byte[dados.length + 4];
q[0] = (byte) (dados.length >>> 24); q[1] = (byte) (dados.length >>> 16); q[2] = (byte) (dados.length >>> 8); q[3] = (byte) dados.length;
System.arraycopy(dados, 0, q, 4, dados.length);
return q;
}
void recebido(Con c, byte[] v, int n) {
if (v == null || n <= 0) return;
java.util.ArrayList<String> prontos = new java.util.ArrayList<String>();
synchronized (c) {
if (c.fechado) return;
c.buf.write(v, 0, n);
byte[] t = c.buf.toByteArray();
int p = 0;
while (t.length - p >= 4) {
int len = ((t[p] & 255) << 24) | ((t[p + 1] & 255) << 16) | ((t[p + 2] & 255) << 8) | (t[p + 3] & 255);
if (len < 0 || len > 16 * 1024 * 1024) { p = t.length; break; }
if (t.length - p - 4 < len) break;
try { prontos.add(new String(t, p + 4, len, "UTF-8")); } catch (Exception e) { }
p += 4 + len;
}
c.buf.reset();
c.buf.write(t, p, t.length - p);
}
for (String txt : prontos) sjs("_quadro(" + jsStr(c.id) + "," + jsStr(txt) + ")");
}
void fecharCon(Con c, String outro) {
boolean estava;
synchronized (c) { if (c.fechado) return; c.fechado = true; estava = c.pronto; c.fila.clear(); }
cons.remove(c.id);
if (c.dev != null && btPorEnd.get(c.dev.getAddress()) == c) btPorEnd.remove(c.dev.getAddress());
try {
if ("wifi".equals(c.via)) { if (c.so != null) c.so.close(); if (c.saida != null) c.saida.shutdownNow(); }
else if (c.cliente && c.gatt != null) { c.gatt.disconnect(); c.gatt.close(); }
else if (!c.cliente && btGatt != null && c.dev != null) btGatt.cancelConnection(c.dev);
} catch (Exception e) { }
sjs("_fechou(" + jsStr(estava ? c.id : "") + "," + jsStr(outro == null ? "" : outro) + ")");
}

android.bluetooth.le.BluetoothLeAdvertiser btAdv = null;
android.bluetooth.le.BluetoothLeScanner btScan = null;
android.bluetooth.le.AdvertiseCallback btAdvCb = null;
android.bluetooth.le.ScanCallback btScanCb = null;
android.bluetooth.BluetoothGattServer btGatt = null;
android.bluetooth.BluetoothGattCharacteristic btTx = null;
java.util.Map<String, android.bluetooth.BluetoothDevice> btDisp = new java.util.concurrent.ConcurrentHashMap<String, android.bluetooth.BluetoothDevice>();
java.util.Map<String, Long> btVistoEm = new java.util.concurrent.ConcurrentHashMap<String, Long>();
java.util.Map<String, Con> btPorEnd = new java.util.concurrent.ConcurrentHashMap<String, Con>();
java.util.Map<String, Integer> btMtu = new java.util.concurrent.ConcurrentHashMap<String, Integer>();
String btAnuncio = "nao", btBusca = "nao";
int btVistos = 0;
boolean btEmFundo = false;
boolean localLigada() {
try {
android.location.LocationManager lm = (android.location.LocationManager) getSystemService(android.content.Context.LOCATION_SERVICE);
if (android.os.Build.VERSION.SDK_INT >= 28) return lm.isLocationEnabled();
return lm.isProviderEnabled(android.location.LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(android.location.LocationManager.NETWORK_PROVIDER);
} catch (Exception e) { return true; }
}
boolean btPermitido() {
if (android.os.Build.VERSION.SDK_INT >= 31) {
String[] ps = new String[]{"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_ADVERTISE", "android.permission.BLUETOOTH_CONNECT", android.Manifest.permission.ACCESS_FINE_LOCATION};
for (String p : ps) if (checkSelfPermission(p) != android.content.pm.PackageManager.PERMISSION_GRANTED) { pedir(ps, 2121); return false; }
} else if (android.os.Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
pedir(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION}, 2122);
return false;
}
return true;
}
void btEnfileirar(Con c, byte[] dados) {
int tam = Math.max(20, c.mtu - 3);
byte[] q = quadro(dados);
synchronized (c) { for (int i = 0; i < q.length; i += tam) c.fila.add(java.util.Arrays.copyOfRange(q, i, Math.min(q.length, i + tam))); }
btProximo(c);
}
@SuppressWarnings("deprecation")
void btProximo(final Con c) {
byte[] b;
synchronized (c) {
if (c.ocupado || c.fechado || !c.pronto) return;
b = c.fila.poll();
if (b == null) return;
c.ocupado = true;
}
boolean ok;
try {
if (c.cliente) ok = btEscrever(c, b);
else ok = btNotificar(c, b);
} catch (Exception e) { ok = false; }
if (!ok) {
synchronized (c) { c.fila.addFirst(b); c.ocupado = false; }
h.postDelayed(new Runnable() { public void run() { btProximo(c); } }, 40);
return;
}
final int n;
synchronized (c) { n = ++c.nEnvio; }
h.postDelayed(new Runnable() { public void run() { boolean preso; synchronized (c) { preso = c.ocupado && c.nEnvio == n && !c.fechado; } if (preso) btEnviado(c); } }, 2500);
}
@SuppressWarnings("deprecation")
boolean btEscrever(Con c, byte[] b) {
if (android.os.Build.VERSION.SDK_INT >= 33) {
try {
Object r = c.gatt.getClass().getMethod("writeCharacteristic", android.bluetooth.BluetoothGattCharacteristic.class, byte[].class, int.class)
.invoke(c.gatt, c.rx, b, android.bluetooth.BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT);
return r instanceof Integer && ((Integer) r) == 0;
} catch (Throwable e) { }
}
c.rx.setValue(b); c.rx.setWriteType(android.bluetooth.BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT);
return c.gatt.writeCharacteristic(c.rx);
}
@SuppressWarnings("deprecation")
boolean btNotificar(Con c, byte[] b) {
if (btGatt == null) return false;
if (android.os.Build.VERSION.SDK_INT >= 33) {
try {
Object r = btGatt.getClass().getMethod("notifyCharacteristicChanged", android.bluetooth.BluetoothDevice.class, android.bluetooth.BluetoothGattCharacteristic.class, boolean.class, byte[].class)
.invoke(btGatt, c.dev, c.tx, false, b);
return r instanceof Integer && ((Integer) r) == 0;
} catch (Throwable e) { }
}
c.tx.setValue(b);
return btGatt.notifyCharacteristicChanged(c.dev, c.tx, false);
}
void btEnviado(Con c) { synchronized (c) { c.ocupado = false; } btProximo(c); }
Con btServidorNovo(android.bluetooth.BluetoothDevice d) {
Con c = new Con();
c.id = "b" + (++seq); c.cliente = false; c.dev = d; c.tx = btTx; c.pronto = true; c.via = "bt";
Integer m = btMtu.get(d.getAddress());
if (m != null) c.mtu = m;
btPorEnd.put(d.getAddress(), c);
cons.put(c.id, c);
sjs("_conectou(" + jsStr(c.id) + ",'servidor','','bt')");
return c;
}
void btVisto(android.bluetooth.le.ScanResult r) {
try {
android.bluetooth.le.ScanRecord sr = r.getScanRecord();
if (sr == null) return;
byte[] d = sr.getManufacturerSpecificData(0xFFFF);
if (d == null || d.length < 10 || d[0] != 'C' || d[1] != 'F') return;
for (int i = 0; i < 4; i++) if (d[2 + i] != grupo[i]) return;
String outro = paraHex(d, 6, 4);
btDisp.put(outro, r.getDevice());
long agora = System.currentTimeMillis();
Long ult = btVistoEm.get(outro);
if (ult != null && agora - ult < 1000) return;
btVistoEm.put(outro, agora);
btVistos++;
sjs("_visto('" + outro + "','bt','" + r.getRssi() + "')");
} catch (Exception e) { }
}
String btLigar() {
try {
if (android.os.Build.VERSION.SDK_INT < 23) return "err:versao";
final android.bluetooth.BluetoothAdapter ad = android.bluetooth.BluetoothAdapter.getDefaultAdapter();
if (ad == null) return "err:sem";
if (!btPermitido()) return "err:perm";
if (!ad.isEnabled()) return "err:off";
if (!localLigada()) return "err:local";
btDesligar();
android.bluetooth.BluetoothManager bm = (android.bluetooth.BluetoothManager) getSystemService(android.content.Context.BLUETOOTH_SERVICE);
btGatt = bm.openGattServer(MainActivity.this, new android.bluetooth.BluetoothGattServerCallback() {
@Override
public void onConnectionStateChange(android.bluetooth.BluetoothDevice d, int status, int novo) {
if (novo == android.bluetooth.BluetoothProfile.STATE_DISCONNECTED) { Con c = btPorEnd.get(d.getAddress()); if (c != null) fecharCon(c, ""); }
}
@Override
public void onMtuChanged(android.bluetooth.BluetoothDevice d, int mtu) { btMtu.put(d.getAddress(), mtu); Con c = btPorEnd.get(d.getAddress()); if (c != null) c.mtu = mtu; }
@Override
public void onDescriptorWriteRequest(android.bluetooth.BluetoothDevice d, int req, android.bluetooth.BluetoothGattDescriptor ds, boolean prep, boolean resp, int off, byte[] v) {
if (resp && btGatt != null) btGatt.sendResponse(d, req, android.bluetooth.BluetoothGatt.GATT_SUCCESS, 0, null);
if (CCCD.equals(ds.getUuid()) && btPorEnd.get(d.getAddress()) == null) btServidorNovo(d);
}
@Override
public void onDescriptorReadRequest(android.bluetooth.BluetoothDevice d, int req, int off, android.bluetooth.BluetoothGattDescriptor ds) {
if (btGatt != null) btGatt.sendResponse(d, req, android.bluetooth.BluetoothGatt.GATT_SUCCESS, 0, new byte[]{0, 0});
}
@Override
public void onCharacteristicWriteRequest(android.bluetooth.BluetoothDevice d, int req, android.bluetooth.BluetoothGattCharacteristic ch, boolean prep, boolean resp, int off, byte[] v) {
if (resp && btGatt != null) btGatt.sendResponse(d, req, android.bluetooth.BluetoothGatt.GATT_SUCCESS, 0, null);
Con c = btPorEnd.get(d.getAddress());
if (c == null) c = btServidorNovo(d);
recebido(c, v, v == null ? 0 : v.length);
}
@Override
public void onCharacteristicReadRequest(android.bluetooth.BluetoothDevice d, int req, int off, android.bluetooth.BluetoothGattCharacteristic ch) {
if (btGatt != null) btGatt.sendResponse(d, req, android.bluetooth.BluetoothGatt.GATT_SUCCESS, 0, new byte[0]);
}
@Override
public void onNotificationSent(android.bluetooth.BluetoothDevice d, int status) { Con c = btPorEnd.get(d.getAddress()); if (c != null) btEnviado(c); }
});
if (btGatt != null) {
android.bluetooth.BluetoothGattService sv = new android.bluetooth.BluetoothGattService(SV, android.bluetooth.BluetoothGattService.SERVICE_TYPE_PRIMARY);
android.bluetooth.BluetoothGattCharacteristic rx = new android.bluetooth.BluetoothGattCharacteristic(RX, android.bluetooth.BluetoothGattCharacteristic.PROPERTY_WRITE | android.bluetooth.BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE, android.bluetooth.BluetoothGattCharacteristic.PERMISSION_WRITE);
android.bluetooth.BluetoothGattCharacteristic tx = new android.bluetooth.BluetoothGattCharacteristic(TX, android.bluetooth.BluetoothGattCharacteristic.PROPERTY_NOTIFY | android.bluetooth.BluetoothGattCharacteristic.PROPERTY_READ, android.bluetooth.BluetoothGattCharacteristic.PERMISSION_READ);
tx.addDescriptor(new android.bluetooth.BluetoothGattDescriptor(CCCD, android.bluetooth.BluetoothGattDescriptor.PERMISSION_READ | android.bluetooth.BluetoothGattDescriptor.PERMISSION_WRITE));
sv.addCharacteristic(rx);
sv.addCharacteristic(tx);
btGatt.addService(sv);
btTx = tx;
}
byte[] id = hex(meuIdHex);
byte[] dado = new byte[10];
dado[0] = 'C'; dado[1] = 'F';
System.arraycopy(grupo, 0, dado, 2, 4);
System.arraycopy(id, 0, dado, 6, 4);
btAdv = ad.getBluetoothLeAdvertiser();
if (btAdv == null) { btAnuncio = "sem"; sjs("_erro('anuncio',-1)"); }
else {
btAdvCb = new android.bluetooth.le.AdvertiseCallback() {
public void onStartFailure(int cod) { btAnuncio = "falhou:" + cod; sjs("_erro('anuncio'," + cod + ")"); }
public void onStartSuccess(android.bluetooth.le.AdvertiseSettings a) { btAnuncio = "ok"; }
};
btAdv.startAdvertising(new android.bluetooth.le.AdvertiseSettings.Builder().setAdvertiseMode(android.bluetooth.le.AdvertiseSettings.ADVERTISE_MODE_BALANCED)
.setTxPowerLevel(android.bluetooth.le.AdvertiseSettings.ADVERTISE_TX_POWER_MEDIUM).setConnectable(true).setTimeout(0).build(),
new android.bluetooth.le.AdvertiseData.Builder().setIncludeDeviceName(false).setIncludeTxPowerLevel(false).addServiceUuid(new android.os.ParcelUuid(SV)).build(),
new android.bluetooth.le.AdvertiseData.Builder().setIncludeDeviceName(false).setIncludeTxPowerLevel(false).addManufacturerData(0xFFFF, dado).build(), btAdvCb);
}
btScan = ad.getBluetoothLeScanner();
btScanCb = new android.bluetooth.le.ScanCallback() {
public void onScanResult(int tipo, android.bluetooth.le.ScanResult r) { btBusca = "ok"; btVisto(r); }
public void onBatchScanResults(java.util.List<android.bluetooth.le.ScanResult> l) { for (android.bluetooth.le.ScanResult r : l) btVisto(r); }
public void onScanFailed(int cod) { btBusca = "falhou:" + cod; sjs("_erro('busca'," + cod + ")"); }
};
btBusca = "procurando";
btBuscar();
return "ok";
} catch (Exception e) {
return "err:" + e.getMessage();
}
}
Runnable btRenova = null;
void btBuscar() {
try {
if (btScan == null || btScanCb == null) return;
if (btRenova != null) h.removeCallbacks(btRenova);
btRenova = new Runnable() { public void run() { try { if (btScan != null && btScanCb != null) { btScan.stopScan(btScanCb); btBuscar(); } } catch (Exception e) { } } };
h.postDelayed(btRenova, 9 * 60 * 1000);
java.util.List<android.bluetooth.le.ScanFilter> f = null;
if (btEmFundo) { f = new java.util.ArrayList<android.bluetooth.le.ScanFilter>(); f.add(new android.bluetooth.le.ScanFilter.Builder().setServiceUuid(new android.os.ParcelUuid(SV)).build()); }
btScan.startScan(f, new android.bluetooth.le.ScanSettings.Builder().setScanMode(btEmFundo ? android.bluetooth.le.ScanSettings.SCAN_MODE_LOW_POWER : android.bluetooth.le.ScanSettings.SCAN_MODE_BALANCED).build(), btScanCb);
} catch (Exception e) { btBusca = "falhou:" + e.getMessage(); }
}
void btDesligar() {
if (btRenova != null) { h.removeCallbacks(btRenova); btRenova = null; }
try { if (btScan != null && btScanCb != null) btScan.stopScan(btScanCb); } catch (Exception e) { }
try { if (btAdv != null && btAdvCb != null) btAdv.stopAdvertising(btAdvCb); } catch (Exception e) { }
for (Con c : cons.values()) if ("bt".equals(c.via)) fecharCon(c, "");
try { if (btGatt != null) btGatt.close(); } catch (Exception e) { }
btGatt = null; btTx = null; btScan = null; btAdv = null; btAnuncio = "nao"; btBusca = "nao";
}
@SuppressWarnings("deprecation")
void btConectar(final String outro) {
final android.bluetooth.BluetoothDevice dv = btDisp.get(outro);
if (dv == null) { sjs("_fechou(''," + jsStr(outro) + ")"); return; }
runOnUiThread(new Runnable() { public void run() {
final Con c = new Con();
c.id = "b" + (++seq); c.cliente = true; c.dev = dv; c.via = "bt";
cons.put(c.id, c);
try {
android.bluetooth.BluetoothGattCallback cb = new android.bluetooth.BluetoothGattCallback() {
@Override
public void onConnectionStateChange(android.bluetooth.BluetoothGatt g, int status, int novo) {
if (novo == android.bluetooth.BluetoothProfile.STATE_CONNECTED && status == android.bluetooth.BluetoothGatt.GATT_SUCCESS) {
try { g.requestConnectionPriority(android.bluetooth.BluetoothGatt.CONNECTION_PRIORITY_HIGH); } catch (Exception e) { }
if (!g.requestMtu(512)) g.discoverServices();
} else fecharCon(c, outro);
}
@Override
public void onMtuChanged(android.bluetooth.BluetoothGatt g, int mtu, int status) {
if (status == android.bluetooth.BluetoothGatt.GATT_SUCCESS) c.mtu = mtu;
g.discoverServices();
}
@Override
public void onServicesDiscovered(android.bluetooth.BluetoothGatt g, int status) {
android.bluetooth.BluetoothGattService s = g.getService(SV);
if (s == null) { fecharCon(c, outro); return; }
c.rx = s.getCharacteristic(RX); c.tx = s.getCharacteristic(TX);
if (c.rx == null || c.tx == null) { fecharCon(c, outro); return; }
g.setCharacteristicNotification(c.tx, true);
android.bluetooth.BluetoothGattDescriptor d = c.tx.getDescriptor(CCCD);
if (d == null) { fecharCon(c, outro); return; }
d.setValue(android.bluetooth.BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
g.writeDescriptor(d);
}
@Override
public void onDescriptorWrite(android.bluetooth.BluetoothGatt g, android.bluetooth.BluetoothGattDescriptor d, int status) {
synchronized (c) { if (c.pronto) return; c.pronto = true; }
sjs("_conectou(" + jsStr(c.id) + ",'cliente'," + jsStr(outro) + ",'bt')");
btProximo(c);
}
@Override
@SuppressWarnings("deprecation")
public void onCharacteristicChanged(android.bluetooth.BluetoothGatt g, android.bluetooth.BluetoothGattCharacteristic ch) { byte[] v = ch.getValue(); recebido(c, v, v == null ? 0 : v.length); }
public void onCharacteristicChanged(android.bluetooth.BluetoothGatt g, android.bluetooth.BluetoothGattCharacteristic ch, byte[] v) { recebido(c, v, v == null ? 0 : v.length); }
@Override
public void onCharacteristicWrite(android.bluetooth.BluetoothGatt g, android.bluetooth.BluetoothGattCharacteristic ch, int status) { btEnviado(c); }
};
c.gatt = dv.connectGatt(MainActivity.this, false, cb, android.bluetooth.BluetoothDevice.TRANSPORT_LE);
h.postDelayed(new Runnable() { public void run() { if (!c.pronto) fecharCon(c, outro); } }, 15000);
} catch (Exception e) { fecharCon(c, outro); }
} });
}

java.net.ServerSocket wfServ = null;
java.net.DatagramSocket wfUdp = null;
android.net.wifi.WifiManager.MulticastLock wfLock = null;
volatile boolean wfLigado = false;
java.util.Map<String, String> wfPeers = new java.util.concurrent.ConcurrentHashMap<String, String>();
java.util.Map<String, Long> wfVistoEm = new java.util.concurrent.ConcurrentHashMap<String, Long>();
String wfEstado = "nao";
java.util.List<java.net.InetAddress> wfAlvos() {
java.util.List<java.net.InetAddress> l = new java.util.ArrayList<java.net.InetAddress>();
try { l.add(java.net.InetAddress.getByName("255.255.255.255")); } catch (Exception e) { }
try {
java.util.Enumeration<java.net.NetworkInterface> en = java.net.NetworkInterface.getNetworkInterfaces();
while (en != null && en.hasMoreElements()) {
java.net.NetworkInterface ni = en.nextElement();
if (!ni.isUp() || ni.isLoopback()) continue;
for (java.net.InterfaceAddress ia : ni.getInterfaceAddresses()) if (ia.getAddress() instanceof java.net.Inet4Address && ia.getBroadcast() != null) l.add(ia.getBroadcast());
}
} catch (Exception e) { }
return l;
}
String meusIps() {
StringBuilder s = new StringBuilder();
try {
java.util.Enumeration<java.net.NetworkInterface> en = java.net.NetworkInterface.getNetworkInterfaces();
while (en != null && en.hasMoreElements()) {
java.net.NetworkInterface ni = en.nextElement();
if (!ni.isUp() || ni.isLoopback()) continue;
for (java.net.InterfaceAddress ia : ni.getInterfaceAddresses()) if (ia.getAddress() instanceof java.net.Inet4Address) { if (s.length() > 0) s.append(", "); s.append(ia.getAddress().getHostAddress()); }
}
} catch (Exception e) { }
return s.toString();
}
void wfLeitor(final Con c, final String outro) {
new Thread(new Runnable() { public void run() {
try {
java.io.InputStream in = c.so.getInputStream();
byte[] b = new byte[16384];
int n;
while ((n = in.read(b)) > 0) recebido(c, b, n);
} catch (Exception e) { }
fecharCon(c, outro);
} }).start();
}
Con wfNovaCon(java.net.Socket so, boolean cliente) {
Con c = new Con();
c.id = "w" + (++seq); c.cliente = cliente; c.via = "wifi"; c.so = so; c.pronto = true;
c.saida = java.util.concurrent.Executors.newSingleThreadExecutor();
try { so.setTcpNoDelay(true); so.setKeepAlive(true); } catch (Exception e) { }
cons.put(c.id, c);
return c;
}
String wfLigar() {
if (wfLigado) return "ok";
try {
try {
android.net.wifi.WifiManager wm = (android.net.wifi.WifiManager) getApplicationContext().getSystemService(android.content.Context.WIFI_SERVICE);
if (wm != null) { wfLock = wm.createMulticastLock("casalfirmino"); wfLock.setReferenceCounted(false); wfLock.acquire(); }
} catch (Throwable e) { wfLock = null; }
wfServ = new java.net.ServerSocket();
wfServ.setReuseAddress(true);
wfServ.bind(new java.net.InetSocketAddress(PORTA_TCP));
wfUdp = new java.net.DatagramSocket(null);
wfUdp.setReuseAddress(true);
wfUdp.setBroadcast(true);
wfUdp.bind(new java.net.InetSocketAddress(PORTA_UDP));
wfLigado = true;
wfEstado = "ok";
final java.net.ServerSocket serv = wfServ;
final java.net.DatagramSocket udp = wfUdp;
new Thread(new Runnable() { public void run() {
while (wfLigado && !serv.isClosed()) {
try {
java.net.Socket so = serv.accept();
Con c = wfNovaCon(so, false);
sjs("_conectou(" + jsStr(c.id) + ",'servidor','','wifi')");
wfLeitor(c, "");
} catch (Exception e) { }
}
} }).start();
new Thread(new Runnable() { public void run() {
byte[] b = new byte[1024];
while (wfLigado && !udp.isClosed()) {
try {
java.net.DatagramPacket p = new java.net.DatagramPacket(b, b.length);
udp.receive(p);
String m = new String(p.getData(), 0, p.getLength(), "UTF-8");
String[] x = m.split("\\|");
if (x.length < 4 || !"CF1".equals(x[0]) || !grupoHex.equals(x[1]) || meuIdHex.equals(x[2])) continue;
String ip = p.getAddress().getHostAddress();
wfPeers.put(x[2], ip + ":" + x[3]);
long agora = System.currentTimeMillis();
Long ult = wfVistoEm.get(x[2]);
wfVistoEm.put(x[2], agora);
if (ult == null || agora - ult > 1500) sjs("_visto(" + jsStr(x[2]) + ",'wifi'," + jsStr(ip) + ")");
if (ult == null || agora - ult > 10000) wfAnunciar(p.getAddress());
} catch (Exception e) { }
}
} }).start();
new Thread(new Runnable() { public void run() {
while (wfLigado) {
wfAnunciar(null);
try { Thread.sleep(btEmFundo ? 8000 : 3000); } catch (Exception e) { }
}
} }).start();
return "ok";
} catch (Exception e) {
wfEstado = "falhou:" + e.getMessage();
wfDesligar();
return "err:" + e.getMessage();
}
}
void wfAnunciar(java.net.InetAddress so) {
try {
java.net.DatagramSocket udp = wfUdp;
if (udp == null) return;
byte[] q = ("CF1|" + grupoHex + "|" + meuIdHex + "|" + PORTA_TCP + "|" + meuNome.replace("|", " ")).getBytes("UTF-8");
if (so != null) { udp.send(new java.net.DatagramPacket(q, q.length, so, PORTA_UDP)); return; }
for (java.net.InetAddress a : wfAlvos()) { try { udp.send(new java.net.DatagramPacket(q, q.length, a, PORTA_UDP)); } catch (Exception e) { } }
} catch (Exception e) { }
}
void wfDesligar() {
wfLigado = false;
try { if (wfServ != null) wfServ.close(); } catch (Exception e) { }
try { if (wfUdp != null) wfUdp.close(); } catch (Exception e) { }
try { if (wfLock != null) wfLock.release(); } catch (Throwable e) { }
wfServ = null; wfUdp = null; wfLock = null;
for (Con c : cons.values()) if ("wifi".equals(c.via)) fecharCon(c, "");
if (!wfEstado.startsWith("falhou")) wfEstado = "nao";
}
void wfConectar(final String outro, final String hp) {
new Thread(new Runnable() { public void run() {
java.net.Socket so = new java.net.Socket();
try {
int k = hp.lastIndexOf(':');
so.connect(new java.net.InetSocketAddress(hp.substring(0, k), Integer.parseInt(hp.substring(k + 1))), 5000);
Con c = wfNovaCon(so, true);
sjs("_conectou(" + jsStr(c.id) + ",'cliente'," + jsStr(outro) + ",'wifi')");
wfLeitor(c, outro);
} catch (Exception e) {
try { so.close(); } catch (Exception e2) { }
wfPeers.remove(outro);
sjs("_fechou(''," + jsStr(outro) + ")");
}
} }).start();
}

@android.webkit.JavascriptInterface
public String syncLigar(String grupoH, String idH, String nome) {
grupoHex = grupoH.toLowerCase(); meuIdHex = idH.toLowerCase(); meuNome = nome == null ? "" : nome;
grupo = hex(grupoHex);
String w = wfLigar();
String b = btLigar();
return "{\"bt\":" + jsStr(b).replace('\'', '"') + ",\"wifi\":" + jsStr(w).replace('\'', '"') + "}";
}
@android.webkit.JavascriptInterface
public String syncBt() { if (btScan != null) return "ok"; return btLigar(); }
@android.webkit.JavascriptInterface
public void syncDesligar() { btDesligar(); wfDesligar(); }
@android.webkit.JavascriptInterface
public String syncFundo(boolean fundo) {
if (fundo == btEmFundo) return "ok";
btEmFundo = fundo;
try { if (btScan != null && btScanCb != null) { btScan.stopScan(btScanCb); btBuscar(); } } catch (Exception e) { return "err:" + e.getMessage(); }
return "ok";
}
@android.webkit.JavascriptInterface
public void syncConectar(String outro, String via) {
String hp = wfPeers.get(outro);
Long v = wfVistoEm.get(outro);
boolean wifiRecente = hp != null && v != null && System.currentTimeMillis() - v < 20000;
if (wifiRecente && !"bt".equals(via)) wfConectar(outro, hp);
else btConectar(outro);
}
@android.webkit.JavascriptInterface
public void syncConectarIp(String ip) {
String hp = ip.indexOf(':') > 0 ? ip : ip + ":" + PORTA_TCP;
wfConectar("", hp);
}
@android.webkit.JavascriptInterface
public void syncEnviar(String con, String texto) {
final Con x = cons.get(con);
if (x == null) return;
try {
final byte[] dados = texto.getBytes("UTF-8");
if ("wifi".equals(x.via)) {
x.saida.execute(new Runnable() { public void run() {
try { java.io.OutputStream os = x.so.getOutputStream(); os.write(quadro(dados)); os.flush(); } catch (Exception e) { fecharCon(x, ""); }
} });
} else btEnfileirar(x, dados);
} catch (Exception e) { fecharCon(x, ""); }
}
@android.webkit.JavascriptInterface
public void syncFechar(String con) {
Con x = cons.get(con);
if (x != null) fecharCon(x, "");
}
@android.webkit.JavascriptInterface
public boolean wifiLigado() {
try { android.net.wifi.WifiManager wm = (android.net.wifi.WifiManager) getApplicationContext().getSystemService(android.content.Context.WIFI_SERVICE); return wm != null && wm.isWifiEnabled(); } catch (Throwable e) { return true; }
}
@android.webkit.JavascriptInterface
public String syncDiag() {
try {
android.bluetooth.BluetoothAdapter ad = android.bluetooth.BluetoothAdapter.getDefaultAdapter();
boolean perm = true;
if (android.os.Build.VERSION.SDK_INT >= 31) { for (String p : new String[]{"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_ADVERTISE", "android.permission.BLUETOOTH_CONNECT", android.Manifest.permission.ACCESS_FINE_LOCATION}) if (checkSelfPermission(p) != android.content.pm.PackageManager.PERMISSION_GRANTED) perm = false; }
else if (android.os.Build.VERSION.SDK_INT >= 23) perm = checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED;
boolean anuncia = false;
try { anuncia = ad != null && ad.isMultipleAdvertisementSupported(); } catch (Exception e) { }
return "{\"sdk\":" + android.os.Build.VERSION.SDK_INT + ",\"bt\":" + (ad != null && ad.isEnabled()) + ",\"perm\":" + perm + ",\"local\":" + localLigada()
+ ",\"anuncia\":" + anuncia + ",\"anuncio\":\"" + btAnuncio + "\",\"busca\":\"" + btBusca + "\",\"vistos\":" + btVistos
+ ",\"wifi\":\"" + wfEstado.replace("\"", "'") + "\",\"ips\":\"" + meusIps() + "\",\"conexoes\":" + cons.size() + ",\"wifiLigado\":" + wifiLigado() + "}";
} catch (Exception e) { return "{}"; }
}
}
final CfPonte cfPonte = new CfPonte();
binding.webview1.addJavascriptInterface(cfPonte, "CFApp");
/* entalhe da câmera e barras do sistema: quando o app desenha por baixo delas (Android 15), o conteúdo recebe a margem certa */
if (android.os.Build.VERSION.SDK_INT >= 20) {
binding.webview1.setOnApplyWindowInsetsListener(new android.view.View.OnApplyWindowInsetsListener() {
@Override
public android.view.WindowInsets onApplyWindowInsets(android.view.View v, android.view.WindowInsets ins) {
try {
int t, r, b, l;
if (android.os.Build.VERSION.SDK_INT >= 30) {
android.graphics.Insets i = ins.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
t = i.top; r = i.right; b = i.bottom; l = i.left;
} else { t = ins.getSystemWindowInsetTop(); r = ins.getSystemWindowInsetRight(); b = ins.getSystemWindowInsetBottom(); l = ins.getSystemWindowInsetLeft(); }
float d = getResources().getDisplayMetrics().density;
String n = String.format(java.util.Locale.US, "%.1f,%.1f,%.1f,%.1f", t / d, r / d, b / d, l / d);
if (!n.equals(cfInsets[0])) { cfInsets[0] = n; cfPonte.js("window.CF&&CF.insets&&CF.insets()"); }
} catch (Throwable e) { }
return v.onApplyWindowInsets(ins);
}
});
}
{
boolean novoIntent = false;
try {
final Class<?> cons = Class.forName("androidx.core.util.Consumer");
Object ouvinteIntent = java.lang.reflect.Proxy.newProxyInstance(cons.getClassLoader(), new Class<?>[]{cons}, new java.lang.reflect.InvocationHandler() {
public Object invoke(Object eu, java.lang.reflect.Method m, Object[] a) {
String n = m.getName();
if ("accept".equals(n) && a != null && a.length == 1 && a[0] instanceof android.content.Intent) {
String x = ((android.content.Intent) a[0]).getStringExtra("cf_acao");
if (x != null) { cfAcao[0] = x; cfPonte.js("window.CF&&CF.acaoPendente&&setTimeout(CF.acaoPendente,300)"); }
return null;
}
if ("hashCode".equals(n)) return System.identityHashCode(eu);
if ("equals".equals(n)) return a != null && a.length == 1 && eu == a[0];
if ("toString".equals(n)) return "cfNovoIntent";
return null;
}
});
MainActivity.this.getClass().getMethod("addOnNewIntentListener", cons).invoke(MainActivity.this, ouvinteIntent);
novoIntent = true;
} catch (Throwable e) { novoIntent = false; }
try { getSharedPreferences("cf_widget", 0).edit().putBoolean("novoIntent", novoIntent).apply(); } catch (Throwable e) { }
}

try {
final android.webkit.WebView cfEsta = binding.webview1;
Object cfAntes = cfPonte.cfChamar("CfServico", "trocar", new Class<?>[]{Object.class, Runnable.class}, new Object[]{cfEsta, new Runnable() { public void run() {
try { cfPonte.syncDesligar(); } catch (Throwable e) { }
try { cfEsta.stopLoading(); cfEsta.loadUrl("about:blank"); cfEsta.destroy(); } catch (Throwable e) { }
} }});
if (cfAntes instanceof Runnable) ((Runnable) cfAntes).run();
} catch (Throwable e) { }

getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
@Override
public void handleOnBackPressed() {
try {
binding.webview1.evaluateJavascript("(function(){try{return window.__cfBack&&window.__cfBack()?'1':'0';}catch(e){return '0';}})()", new android.webkit.ValueCallback<String>() {
@Override
public void onReceiveValue(String v) {
if (v == null || v.indexOf('1') < 0) moveTaskToBack(true);
}
});
} catch (Throwable e) {
moveTaskToBack(true);
}
}
});

binding.webview1.loadDataWithBaseURL("https://casalfirmino.local/", cfHtml, "text/html", "UTF-8", null);
