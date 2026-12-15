/* CASAL FIRMINO — código Android (Sketchware Pro: bloco "add source directly" em MainActivity > onCreate > initializeLogic).
   Requer na tela main um WebView com id "webview1" e View Binding ativo.
   O HTML do aplicativo é inserido pelo build (tools/build.py) no lugar do marcador abaixo.
   Ponte JavaScript: window.CFApp (salvar/compartilhar arquivos, notificações, sincronizar por Bluetooth e Wi-Fi). */
android.webkit.WebSettings cfWs = binding.webview1.getSettings();
cfWs.setJavaScriptEnabled(true);
cfWs.setDomStorageEnabled(true);
cfWs.setDatabaseEnabled(true);
cfWs.setAllowFileAccess(true);
cfWs.setAllowContentAccess(true);
cfWs.setLoadWithOverviewMode(true);
cfWs.setUseWideViewPort(true);
cfWs.setBuiltInZoomControls(false);
cfWs.setDisplayZoomControls(false);
cfWs.setSupportZoom(false);
cfWs.setMediaPlaybackRequiresUserGesture(false);
cfWs.setGeolocationEnabled(true);
getWindow().setFlags(android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED, android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
binding.webview1.setBackgroundColor(0xFF07141B); /* mesma cor do app: sem tela branca ao abrir */
try { getWindow().setStatusBarColor(0xFF07141B); getWindow().setNavigationBarColor(0xFF07141B); } catch (Exception e) { }
binding.webview1.setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null);
binding.webview1.setWebViewClient(new android.webkit.WebViewClient());

/* permissões pedidas na abertura: localização (mapa e Bluetooth), câmera (fotos) e gravar em Downloads (Android 6 a 9) */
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

/* escolher arquivo (<input type="file">): fotos (com opção de câmera) e backups */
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

binding.webview1.setWebChromeClient(new android.webkit.WebChromeClient() {
/* microfone para a anotação por voz */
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
/* localização (marcar a pescaria onde vocês estão) */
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
/* filmar direto da câmera (vídeos dos momentos da pescaria; até 2 minutos) */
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

/* conteúdo do aplicativo (gerado pelo build a partir de app/casal.html) */
/*__HTML__*/
final String cfHtml = cfHtmlSb.toString();

/* ===================== PONTE JavaScript <-> Android ===================== */
abstract class CfUriCb {
abstract void got(android.net.Uri uri);
}
/* ação que veio do widget pequeno ("comecar"): a página pergunta com acaoPendente() */
final String[] cfAcao = new String[]{ getIntent() != null ? getIntent().getStringExtra("cf_acao") : null };
class CfPonte {
void js(final String code) {
/* fila principal do Android (e não a da WebView): chega mesmo com o app em segundo plano */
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

/* ---------- arquivos: salvar em Downloads, compartilhar ---------- */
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
@android.webkit.JavascriptInterface
public String saveFile(String name, String mime, String base64) {
try { return saveDl(name, mime, android.util.Base64.decode(base64, android.util.Base64.DEFAULT)); } catch (Exception e) { return "err:" + e.getMessage(); }
}
/* salva um arquivo (ex.: a memória em PDF) em Downloads e, se pedido, manda pelo WhatsApp ou abre */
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
/* compartilha só um texto (WhatsApp etc.) */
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
/* grava uma foto JPEG na galeria (pasta Pictures/Casal Firmino) e devolve o endereço dela para compartilhar */
@SuppressWarnings("deprecation")
android.net.Uri salvarImagem(String nome, byte[] dados) {
try {
if (android.os.Build.VERSION.SDK_INT >= 29) {
android.content.ContentValues cv = new android.content.ContentValues();
cv.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, nome);
cv.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "image/jpeg");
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
android.net.Uri u = salvarImagem("casal_firmino_" + agora + "_" + (i + 1) + ".jpg", android.util.Base64.decode(fs.getString(i), android.util.Base64.DEFAULT));
if (u != null) uris.add(u);
}
return uris;
}
/* compartilha fotos + texto. json = {texto, fotos:[base64 jpeg], whatsapp:true|false}
   whatsapp=true abre direto o WhatsApp (ou o WhatsApp Business); senão mostra a lista de apps */
@android.webkit.JavascriptInterface
public String compartilharFotos(String json) {
try {
org.json.JSONObject o = new org.json.JSONObject(json);
final String texto = o.optString("texto", "");
final boolean whats = o.optBoolean("whatsapp", false);
final java.util.ArrayList<android.net.Uri> uris = salvarTodas(o.optJSONArray("fotos"));
runOnUiThread(new Runnable() { public void run() {
android.content.Intent it;
if (uris.size() > 1) {
it = new android.content.Intent(android.content.Intent.ACTION_SEND_MULTIPLE);
it.setType("image/jpeg");
it.putParcelableArrayListExtra(android.content.Intent.EXTRA_STREAM, uris);
} else if (uris.size() == 1) {
it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType("image/jpeg");
it.putExtra(android.content.Intent.EXTRA_STREAM, uris.get(0));
} else {
it = new android.content.Intent(android.content.Intent.ACTION_SEND);
it.setType("text/plain");
}
it.putExtra(android.content.Intent.EXTRA_TEXT, texto);
it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
if (whats) {
for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
try { it.setPackage(pk); startActivity(it); return; } catch (Exception e) { }
}
it.setPackage(null);
js("window.CF&&CF.toast&&CF.toast('WhatsApp não encontrado. Escolha outro app.')");
}
try { startActivity(android.content.Intent.createChooser(it, "Compartilhar pescaria")); } catch (Exception e) { js("window.CF&&CF.toast&&CF.toast('Nenhum aplicativo para compartilhar.')"); }
} });
return "ok:" + uris.size();
} catch (Exception e) { return "err:" + e.getMessage(); }
}
/* só salva as fotos na galeria. json = {fotos:[base64 jpeg]} */
@android.webkit.JavascriptInterface
public String salvarGaleria(String json) {
try {
java.util.ArrayList<android.net.Uri> uris = salvarTodas(new org.json.JSONObject(json).optJSONArray("fotos"));
return uris.isEmpty() ? "err:sem permissão" : "ok:" + uris.size();
} catch (Exception e) { return "err:" + e.getMessage(); }
}
/* abre um link (Instagram do casal / do desenvolvedor): no app do Instagram se tiver, senão no navegador */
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
/* rádio ao vivo num serviço nativo (CfRadio): toca com o app em segundo plano e a tela apagada */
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
/* avisa a página quando o estado muda (tocando, reconectando...) */
cfChamar("CfRadio", "ouvir", new Class<?>[]{Runnable.class}, new Object[]{new Runnable() { public void run() {
try { Object e = cfChamar("CfRadio", "estado", new Class<?>[]{}, new Object[]{});
js("window.CF&&CF.radioNativo&&CF.radioNativo(" + jsStr(e == null ? "" : e.toString()) + ")"); } catch (Throwable t) { }
} }});
android.content.Intent i = radioIntent("cf.radio.TOCAR");
i.putExtra("url", url); i.putExtra("titulo", titulo == null ? "Rádio ao vivo" : titulo);
android.content.ComponentName cn = android.os.Build.VERSION.SDK_INT >= 26 ? startForegroundService(i) : startService(i);
/* serviço não declarado no manifesto: a página toca sozinha */
if (cn == null) return "err:servico";
return "ok";
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
/* modo vigia: a página toca o som e o serviço mantém o app vivo com a notificação (Pausar/Parar) */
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
/* abre o local no app de mapas / GPS do celular */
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
/* toques curtos usam os efeitos nativos do Android (tique, clique, clique forte), que são mais suaves e precisos */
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
/* notificação na barra do Android (ex.: "Fernando registrou uma pescaria") */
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

/* ---------- serviço em primeiro plano (CfServico): mantém a sincronização com o app fechado ---------- */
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
/* lembretes de maré/pesca: lista calculada pelo app, agendada no Android (CfAviso) */
@android.webkit.JavascriptInterface
public String agendarAvisos(String json) {
try { return String.valueOf(cfChamar("CfAviso", "agendar", new Class<?>[]{android.content.Context.class, String.class}, new Object[]{getApplicationContext(), json})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
/* widget da tela inicial: recebe a imagem (PNG em base64) desenhada pelo app e atualiza o widget (CfWidget) */
@android.webkit.JavascriptInterface
public String widget(String base64) {
try {
byte[] png = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
java.io.File tmp = new java.io.File(getFilesDir(), "cf_widget.tmp");
java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
fo.write(png); fo.close();
tmp.renameTo(new java.io.File(getFilesDir(), "cf_widget.png"));
try { cfChamar("CfWidgetR", "atualizar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()}); } catch (Throwable e) { }
return String.valueOf(cfChamar("CfWidget", "atualizar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()}));
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
/* brilho da tela: 0 a 1; negativo devolve o brilho do sistema (modo sol forte / tela vermelha) */
@android.webkit.JavascriptInterface
public void brilho(final float v) {
runOnUiThread(new Runnable() { public void run() {
try { android.view.WindowManager.LayoutParams lp = getWindow().getAttributes(); lp.screenBrightness = v < 0 ? android.view.WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE : Math.max(0.02f, Math.min(1f, v)); getWindow().setAttributes(lp); } catch (Throwable e) { }
} });
}
/* tela sempre ligada durante a pescaria em andamento */
@android.webkit.JavascriptInterface
public void telaLigada(final boolean liga) {
runOnUiThread(new Runnable() { public void run() {
try { if (liga) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } catch (Throwable e) { }
} });
}
/* manda um texto direto no WhatsApp (hora de volta, "está tudo bem") */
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
/* widget pequeno: imagem desenhada pela página */
@android.webkit.JavascriptInterface
public String widgetP(String base64) {
try {
byte[] png = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
java.io.File tmp = new java.io.File(getFilesDir(), "cf_widget_p.tmp");
java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
fo.write(png); fo.close();
tmp.renameTo(new java.io.File(getFilesDir(), "cf_widget_p.png"));
return String.valueOf(cfChamar("CfWidgetP", "atualizar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()}));
} catch (Throwable e) { return "err:" + e.getMessage(); }
}
@android.webkit.JavascriptInterface
public String widgetFixar() {
try { return String.valueOf(cfChamar("CfWidget", "fixar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
/* widget com a rádio */
@android.webkit.JavascriptInterface
public String widgetRadioFixar() {
try { return String.valueOf(cfChamar("CfWidgetR", "fixar", new Class<?>[]{android.content.Context.class}, new Object[]{getApplicationContext()})); } catch (Throwable e) { return "err:" + e.getMessage(); }
}
/* o play do widget abriu o app: quando a rádio começa, volta para a tela inicial */
@android.webkit.JavascriptInterface
public void irParaFundo() {
runOnUiThread(new Runnable() { public void run() { try { moveTaskToBack(true); } catch (Throwable e) { } } });
}
@android.webkit.JavascriptInterface
public boolean bateriaLivre() {
try { if (android.os.Build.VERSION.SDK_INT < 23) return true; android.os.PowerManager pm = (android.os.PowerManager) getSystemService(android.content.Context.POWER_SERVICE); return pm.isIgnoringBatteryOptimizations(getPackageName()); } catch (Throwable e) { return true; }
}
/* abre o ajuste do Android que falta: "local", "bt", "bateria", "wifi" ou "app" */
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

/* =====================================================================================
   SINCRONIZAR OS DOIS CELULARES DO CASAL (sem internet)
   Os dois caminhos entregam os mesmos eventos para a página (window.CF.Sync):
     _visto(outro, via, info)  -> o outro celular está perto ("bt" ou "wifi")
     _conectou(con, papel, outro, via) / _quadro(con, texto) / _fechou(con, outro) / _erro(tipo, cod)
   Quadro = 4 bytes com o tamanho + texto UTF-8. O JavaScript decide quando conectar e o que trocar.

   BLUETOOTH (baixo consumo, sem parear): anúncio com o serviço + dados "CF" + grupo(4) + id(4)
   (fabricante 0xFFFF). Transferência por GATT: cada celular é servidor; quem chama é o cliente.
   WI-FI (mesma rede ou roteador do celular): anúncio UDP na porta 47821 ("CF1|grupo|id|porta|nome")
   e conexão TCP na porta 47820.
   ===================================================================================== */
final java.util.UUID SV = java.util.UUID.fromString("c4f10001-7a2e-4b1d-9e55-0f1a2b3c4d5e");
final java.util.UUID RX = java.util.UUID.fromString("c4f10002-7a2e-4b1d-9e55-0f1a2b3c4d5e");
final java.util.UUID TX = java.util.UUID.fromString("c4f10003-7a2e-4b1d-9e55-0f1a2b3c4d5e");
final java.util.UUID CCCD = java.util.UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
final int PORTA_TCP = 47820, PORTA_UDP = 47821;
class Con {
String id = ""; boolean cliente; String via = "bt";
/* bluetooth */
android.bluetooth.BluetoothDevice dev; android.bluetooth.BluetoothGatt gatt;
android.bluetooth.BluetoothGattCharacteristic rx, tx; int mtu = 23; boolean pronto, ocupado, fechado; int nEnvio = 0;
java.io.ByteArrayOutputStream buf = new java.io.ByteArrayOutputStream();
java.util.LinkedList<byte[]> fila = new java.util.LinkedList<byte[]>();
/* wi-fi */
java.net.Socket so; java.util.concurrent.ExecutorService saida;
}
String grupoHex = "00000000", meuIdHex = "00000000", meuNome = "";
byte[] grupo = new byte[4];
java.util.Map<String, Con> cons = new java.util.concurrent.ConcurrentHashMap<String, Con>();
android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
int seq = 0;
long pediuEm = 0;
void pedir(final String[] ps, final int cod) {
/* pede no máximo a cada 20 s, para não brigar com a janela do Android */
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
/* chegaram bytes: junta e entrega cada quadro inteiro para a página */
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

/* ------------------------------- BLUETOOTH ------------------------------- */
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
/* manda um quadro: divide no tamanho do pacote e envia um pedaço por vez */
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
/* alguns celulares não avisam que o pedaço foi enviado: depois de 2,5 s segue mesmo assim */
final int n;
synchronized (c) { n = ++c.nEnvio; }
h.postDelayed(new Runnable() { public void run() { boolean preso; synchronized (c) { preso = c.ocupado && c.nEnvio == n && !c.fechado; } if (preso) btEnviado(c); } }, 2500);
}
/* Android 13+: métodos novos (os antigos podem falhar); chamados por reflexão para compilar em qualquer versão */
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
/* sem a Localização ligada o Android esconde o resultado da busca por Bluetooth */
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
if (btAdv == null) { btAnuncio = "sem"; sjs("_erro('anuncio',-1)"); } /* este celular não anuncia; ainda procura e conecta no outro */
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
/* com o app aberto procura sem filtro (pega todos os modelos); em segundo plano filtra pelo serviço */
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
/* Android 13+: o valor chega aqui (sem @Override para compilar com android.jar antigo) */
public void onCharacteristicChanged(android.bluetooth.BluetoothGatt g, android.bluetooth.BluetoothGattCharacteristic ch, byte[] v) { recebido(c, v, v == null ? 0 : v.length); }
@Override
public void onCharacteristicWrite(android.bluetooth.BluetoothGatt g, android.bluetooth.BluetoothGattCharacteristic ch, int status) { btEnviado(c); }
};
c.gatt = dv.connectGatt(MainActivity.this, false, cb, android.bluetooth.BluetoothDevice.TRANSPORT_LE);
/* não conectou em 15 s: desiste (o JavaScript tenta de novo) */
h.postDelayed(new Runnable() { public void run() { if (!c.pronto) fecharCon(c, outro); } }, 15000);
} catch (Exception e) { fecharCon(c, outro); }
} });
}

/* -------------------------------- WI-FI -------------------------------- */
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
/* aceita conexões do outro celular */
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
/* escuta os anúncios */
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
/* respondeu a um anúncio novo: responde direto para ele achar este também */
if (ult == null || agora - ult > 10000) wfAnunciar(p.getAddress());
} catch (Exception e) { }
}
} }).start();
/* anuncia a cada 3 s */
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

/* ------------------------- comandos da página ------------------------- */
/* grupo = 8 hex (código do casal), id = 8 hex (este celular). Devolve {"bt":"ok|err:...","wifi":"ok|err:..."} */
@android.webkit.JavascriptInterface
public String syncLigar(String grupoH, String idH, String nome) {
grupoHex = grupoH.toLowerCase(); meuIdHex = idH.toLowerCase(); meuNome = nome == null ? "" : nome;
grupo = hex(grupoHex);
String w = wfLigar();
String b = btLigar();
return "{\"bt\":" + jsStr(b).replace('\'', '"') + ",\"wifi\":" + jsStr(w).replace('\'', '"') + "}";
}
/* tenta ligar só o Bluetooth de novo (depois de dar a permissão ou ligar o Bluetooth) */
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
/* conecta no outro celular: pelo Wi-Fi se ele foi visto na rede, senão pelo Bluetooth */
@android.webkit.JavascriptInterface
public void syncConectar(String outro, String via) {
String hp = wfPeers.get(outro);
Long v = wfVistoEm.get(outro);
boolean wifiRecente = hp != null && v != null && System.currentTimeMillis() - v < 20000;
if (wifiRecente && !"bt".equals(via)) wfConectar(outro, hp);
else btConectar(outro);
}
/* conecta direto pelo endereço (ex.: "192.168.0.15"), quando o anúncio da rede não chega */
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
/* situação para a tela de diagnóstico */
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
/* widget tocado com o app já aberto: recebe o pedido (cf_acao) sem reiniciar a tela.
   Usa addOnNewIntentListener do AndroidX por reflexão; se não existir, os widgets reabrem a tela. */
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

/* com o serviço de fundo, a tela anterior pode continuar viva: ao abrir de novo ela para e esta assume */
try {
final android.webkit.WebView cfEsta = binding.webview1;
Object cfAntes = cfPonte.cfChamar("CfServico", "trocar", new Class<?>[]{Object.class, Runnable.class}, new Object[]{cfEsta, new Runnable() { public void run() {
try { cfPonte.syncDesligar(); } catch (Throwable e) { }
try { cfEsta.stopLoading(); cfEsta.loadUrl("about:blank"); cfEsta.destroy(); } catch (Throwable e) { }
} }});
if (cfAntes instanceof Runnable) ((Runnable) cfAntes).run();
} catch (Throwable e) { }

/* botão voltar do Android: fecha janelas e volta telas dentro do app; só sai quando não há mais para onde voltar */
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

/* IMPORTANTE: não altere este endereço base. Os registros do casal ficam gravados no aparelho vinculados a ele. */
binding.webview1.loadDataWithBaseURL("https://casalfirmino.local/", cfHtml, "text/html", "UTF-8", null);
