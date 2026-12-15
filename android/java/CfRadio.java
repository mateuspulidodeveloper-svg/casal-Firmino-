package com.casal.firmino;

/* Rádio ao vivo (Costa Azul FM) tocando num serviço em primeiro plano: continua com o app em segundo plano
   e com a tela apagada. Notificação com tocar/pausar e parar, controles na tela de bloqueio e nos fones
   (MediaSession), pede o foco de áudio (pausa em ligação) e reconecta sozinho se o sinal cair.
   A página fica sabendo do estado por "ouvir" (um Runnable) e pergunta com "estado()". */
public class CfRadio extends android.app.Service implements android.media.MediaPlayer.OnPreparedListener,
        android.media.MediaPlayer.OnErrorListener, android.media.MediaPlayer.OnCompletionListener,
        android.media.AudioManager.OnAudioFocusChangeListener {

    static final String TOCAR = "cf.radio.TOCAR", PAUSAR = "cf.radio.PAUSAR", PARAR = "cf.radio.PARAR", VOLUME = "cf.radio.VOLUME", VIGIAR = "cf.radio.VIGIAR";
    static final int NOTIF = 4610;
    /* parado | carregando | tocando | reconectando | pausado */
    static volatile String estado = "parado";
    static String url = null, titulo = "Rádio ao vivo";
    static float volume = 1f;
    static Runnable ouvinte = null;
    /* último erro (para o app mostrar e ajudar a corrigir) */
    static volatile String erro = "";

    /* pedido para a página no modo vigia: "tocar", "pausar" ou "parar" (Pausar/Tocar da notificação e do widget) */
    static volatile String pedido = "";
    public static String pedido() { return pedido; }
    public static String estado() { return estado; }
    public static String erro() { return erro; }
    public static void ouvir(Runnable r) { ouvinte = r; }

    android.media.MediaPlayer mp;
    android.net.wifi.WifiManager.WifiLock wifi;
    android.media.session.MediaSession sessao;
    android.os.Handler h;
    boolean quer = false, focoPerdidoTemp = false;
    /* modo vigia: o som sai da página (WebView); o serviço só mantém o app acordado em segundo plano
       e mostra a notificação com os controles */
    static volatile boolean vigia = false;
    android.os.PowerManager.WakeLock acordado;
    int tentativas = 0;
    Runnable religar, demorou;

    @Override public android.os.IBinder onBind(android.content.Intent it) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        h = new android.os.Handler(android.os.Looper.getMainLooper());
        try {
            sessao = new android.media.session.MediaSession(this, "CasalFirminoRadio");
            sessao.setCallback(new android.media.session.MediaSession.Callback() {
                @Override public void onPlay() { if (vigia) retomarVigia(); else tocar(); }
                @Override public void onPause() { if (vigia) pausarVigia(); else pausar(); }
                @Override public void onStop() { parar(); }
            });
            sessao.setActive(true);
        } catch (Throwable e) { sessao = null; }
    }

    @Override
    public int onStartCommand(android.content.Intent it, int flags, int id) {
        String acao = it == null ? null : it.getAction();
        if (it != null && it.getStringExtra("url") != null) url = it.getStringExtra("url");
        if (it != null && it.getStringExtra("titulo") != null) titulo = it.getStringExtra("titulo");
        /* veio do botão do widget (startForegroundService): o Android exige a notificação em até 5 s */
        if (it != null && it.getBooleanExtra("widget", false) && !"tocando".equals(estado) && !PAUSAR.equals(acao) && !PARAR.equals(acao)) primeiroPlano();
        if (VIGIAR.equals(acao)) { vigiar(); return START_NOT_STICKY; }
        if (vigia) {
            if (PAUSAR.equals(acao)) pausarVigia();
            else if (TOCAR.equals(acao)) retomarVigia();
            else if (PARAR.equals(acao)) { pedido = "parar"; parar(); }
            return START_NOT_STICKY;
        }
        /* widget pediu pausar/parar, mas nada está tocando (o app foi fechado): só limpa */
        if ((PAUSAR.equals(acao) || PARAR.equals(acao)) && mp == null && !quer) { parar(); return START_NOT_STICKY; }
        if (TOCAR.equals(acao) || acao == null) tocar();
        else if (PAUSAR.equals(acao)) pausar();
        else if (PARAR.equals(acao)) parar();
        else if (VOLUME.equals(acao)) { volume = it.getFloatExtra("v", volume); if (mp != null) try { mp.setVolume(volume, volume); } catch (Throwable e) { } }
        return START_NOT_STICKY;
    }

    void vigiar() {
        vigia = true; quer = false; pedido = ""; cancelaReligar(); cancelaDemorou(); liberarPlayer();
        erro = "";
        estado = "tocando";
        primeiroPlano();
        segurarWifi(true);
        try {
            if (acordado == null) { acordado = ((android.os.PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(android.os.PowerManager.PARTIAL_WAKE_LOCK, "cf:radio"); acordado.setReferenceCounted(false); }
            if (!acordado.isHeld()) acordado.acquire(6L * 60 * 60 * 1000);
        } catch (Throwable e) { }
        mudar("tocando");
    }
    /* Pausar na notificação/widget: a página para o som; a notificação fica com "Tocar" */
    void pausarVigia() {
        cancelaDemorou();
        pedido = "pausar";
        segurarWifi(false); soltarAcordado();
        mudar("pausado");
        notificar(false);
        try { if (android.os.Build.VERSION.SDK_INT >= 24) stopForeground(android.app.Service.STOP_FOREGROUND_DETACH); else stopForeground(false); } catch (Throwable e) { }
    }
    /* Tocar na notificação/widget depois de pausar: pede para a página tocar de novo */
    void retomarVigia() {
        pedido = "tocar";
        estado = "carregando";
        primeiroPlano();
        mudar("carregando");
        cancelaDemorou();
        demorou = new Runnable() { public void run() { if (!"tocando".equals(estado)) { erro = "a página não respondeu"; pedido = "parar"; parar(); } } };
        h.postDelayed(demorou, 25000);
    }
    void soltarAcordado() { try { if (acordado != null && acordado.isHeld()) acordado.release(); } catch (Throwable e) { } }

    /* ---------- tocar / pausar / parar ---------- */
    void tocar() {
        if (url == null) { parar(); return; }
        quer = true; cancelaReligar();
        mudar("carregando");
        primeiroPlano();
        preparar();
    }
    void preparar() {
        liberarPlayer();
        try {
            mp = new android.media.MediaPlayer();
            if (android.os.Build.VERSION.SDK_INT >= 21) mp.setAudioAttributes(new android.media.AudioAttributes.Builder()
                    .setUsage(android.media.AudioAttributes.USAGE_MEDIA).setContentType(android.media.AudioAttributes.CONTENT_TYPE_MUSIC).build());
            else mp.setAudioStreamType(android.media.AudioManager.STREAM_MUSIC);
            mp.setWakeMode(getApplicationContext(), android.os.PowerManager.PARTIAL_WAKE_LOCK);
            mp.setOnPreparedListener(this); mp.setOnErrorListener(this); mp.setOnCompletionListener(this);
            /* alguns servidores de rádio só respondem a quem se identifica como player */
            java.util.Map<String, String> cab = new java.util.HashMap<String, String>();
            cab.put("User-Agent", "Mozilla/5.0 (Linux; Android) CasalFirmino/4.8 AppleWebKit/537.36 (KHTML, like Gecko) Chrome Mobile Safari/537.36");
            cab.put("Icy-MetaData", "0");
            mp.setDataSource(getApplicationContext(), android.net.Uri.parse(url), cab);
            mp.prepareAsync();
            segurarWifi(true);
            /* se a conexão travar sem dar erro, tenta de novo */
            cancelaDemorou();
            demorou = new Runnable() { public void run() { if (quer && !"tocando".equals(estado)) { erro = "tempo esgotado"; religar(); } } };
            h.postDelayed(demorou, 20000);
        } catch (Throwable e) { erro = e.getClass().getSimpleName() + ": " + e.getMessage(); religar(); }
    }
    void pausar() {
        quer = false; cancelaReligar(); cancelaDemorou();
        liberarPlayer(); segurarWifi(false); soltarFoco();
        mudar("pausado");
        notificar(false);
        try { if (android.os.Build.VERSION.SDK_INT >= 24) stopForeground(android.app.Service.STOP_FOREGROUND_DETACH); else stopForeground(false); } catch (Throwable e) { }
    }
    void parar() {
        vigia = false; soltarAcordado();
        quer = false; cancelaReligar(); cancelaDemorou();
        liberarPlayer(); segurarWifi(false); soltarFoco();
        mudar("parado");
        try { stopForeground(true); } catch (Throwable e) { }
        try { ((android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(NOTIF); } catch (Throwable e) { }
        stopSelf();
    }

    void cancelaDemorou() { if (demorou != null) h.removeCallbacks(demorou); demorou = null; }
    @Override public void onPrepared(android.media.MediaPlayer p) {
        cancelaDemorou();
        if (!quer) { liberarPlayer(); return; }
        pedirFoco();
        try { p.setVolume(volume, volume); p.start(); tentativas = 0; erro = ""; mudar("tocando"); notificar(true); } catch (Throwable e) { erro = e.getClass().getSimpleName(); religar(); }
    }
    @Override public boolean onError(android.media.MediaPlayer p, int what, int extra) { erro = "player " + what + "/" + extra; religar(); return true; }
    @Override public void onCompletion(android.media.MediaPlayer p) { erro = "transmissão terminou"; religar(); }

    /* sinal caiu: tenta de novo em 2 s, 4 s, 8 s... até 30 s */
    void religar() {
        cancelaDemorou();
        liberarPlayer();
        if (!quer) return;
        tentativas++;
        long espera = Math.min(30000L, 2000L << Math.min(4, tentativas - 1));
        mudar("reconectando"); notificar(true);
        cancelaReligar();
        religar = new Runnable() { public void run() { if (quer) preparar(); } };
        h.postDelayed(religar, espera);
    }
    void cancelaReligar() { if (religar != null) h.removeCallbacks(religar); religar = null; }

    /* ---------- foco de áudio: pausa numa ligação, abaixa o som num aviso ---------- */
    boolean pedirFoco() {
        try {
            android.media.AudioManager am = (android.media.AudioManager) getSystemService(AUDIO_SERVICE);
            return am.requestAudioFocus(this, android.media.AudioManager.STREAM_MUSIC, android.media.AudioManager.AUDIOFOCUS_GAIN) == android.media.AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        } catch (Throwable e) { return true; }
    }
    void soltarFoco() { try { ((android.media.AudioManager) getSystemService(AUDIO_SERVICE)).abandonAudioFocus(this); } catch (Throwable e) { } }
    @Override public void onAudioFocusChange(int f) {
        try {
            if (f == android.media.AudioManager.AUDIOFOCUS_LOSS) pausar();
            else if (f == android.media.AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { if (mp != null && mp.isPlaying()) { mp.pause(); focoPerdidoTemp = true; } }
            else if (f == android.media.AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) { if (mp != null) mp.setVolume(volume * .25f, volume * .25f); }
            else if (f == android.media.AudioManager.AUDIOFOCUS_GAIN) {
                if (mp != null) { mp.setVolume(volume, volume); if (focoPerdidoTemp) { focoPerdidoTemp = false; mp.start(); } }
            }
        } catch (Throwable e) { }
    }

    /* ---------- notificação com os controles ---------- */
    android.app.PendingIntent acao(String a, int codigo) {
        android.content.Intent i = new android.content.Intent(this, CfRadio.class).setAction(a);
        int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
        return android.app.PendingIntent.getService(this, codigo, i, fl);
    }
    android.app.Notification montar(boolean tocando) {
        android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        String cid = "cf_radio";
        if (android.os.Build.VERSION.SDK_INT >= 26) {
            android.app.NotificationChannel nc = new android.app.NotificationChannel(cid, "Rádio ao vivo", android.app.NotificationManager.IMPORTANCE_LOW);
            nc.setShowBadge(false); nc.setSound(null, null);
            nm.createNotificationChannel(nc);
        }
        android.content.Intent abrir = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (abrir == null) abrir = new android.content.Intent();
        abrir.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
        int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
        android.app.Notification.Builder b = android.os.Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(this, cid) : new android.app.Notification.Builder(this);
        String txt = "tocando".equals(estado) ? "Ao vivo · pelo Casal Firmino" : "carregando".equals(estado) ? "Conectando…" : "reconectando".equals(estado) ? "Sinal caiu, reconectando…" : "Pausada";
        b.setSmallIcon(getApplicationInfo().icon).setContentTitle(titulo).setContentText(txt)
                .setContentIntent(android.app.PendingIntent.getActivity(this, 4611, abrir, fl))
                .setDeleteIntent(acao(PARAR, 4614)).setOngoing(tocando).setShowWhen(false);
        if (android.os.Build.VERSION.SDK_INT >= 21) b.setColor(android.graphics.Color.parseColor("#2A8FD6")).setVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        if (tocando) b.addAction(android.R.drawable.ic_media_pause, "Pausar", acao(PAUSAR, 4612));
        else b.addAction(android.R.drawable.ic_media_play, "Tocar", acao(TOCAR, 4615));
        b.addAction(android.R.drawable.ic_menu_close_clear_cancel, "Parar", acao(PARAR, 4613));
        if (android.os.Build.VERSION.SDK_INT >= 21) {
            android.app.Notification.MediaStyle st = new android.app.Notification.MediaStyle().setShowActionsInCompactView(0, 1);
            if (sessao != null) st.setMediaSession(sessao.getSessionToken());
            b.setStyle(st);
        }
        return b.build();
    }
    void primeiroPlano() {
        try {
            android.app.Notification n = montar(true);
            if (android.os.Build.VERSION.SDK_INT >= 29) startForeground(NOTIF, n, 2 /* tocar mídia */);
            else startForeground(NOTIF, n);
        } catch (Throwable e) {
            erro = "notificação: " + e.getClass().getSimpleName();
            try { startForeground(NOTIF, montar(true)); } catch (Throwable e2) { }
        }
    }
    void notificar(boolean tocando) {
        try { ((android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(NOTIF, montar(tocando)); } catch (Throwable e) { }
    }

    /* ---------- estado para a página e para a tela de bloqueio ---------- */
    void mudar(String e) {
        estado = e;
        try {
            if (sessao != null) {
                int st = "tocando".equals(e) ? android.media.session.PlaybackState.STATE_PLAYING
                        : "carregando".equals(e) || "reconectando".equals(e) ? android.media.session.PlaybackState.STATE_BUFFERING
                        : "pausado".equals(e) ? android.media.session.PlaybackState.STATE_PAUSED : android.media.session.PlaybackState.STATE_STOPPED;
                sessao.setPlaybackState(new android.media.session.PlaybackState.Builder()
                        .setActions(android.media.session.PlaybackState.ACTION_PLAY | android.media.session.PlaybackState.ACTION_PAUSE
                                | android.media.session.PlaybackState.ACTION_PLAY_PAUSE | android.media.session.PlaybackState.ACTION_STOP)
                        .setState(st, android.media.session.PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build());
                sessao.setMetadata(new android.media.MediaMetadata.Builder()
                        .putString(android.media.MediaMetadata.METADATA_KEY_TITLE, titulo)
                        .putString(android.media.MediaMetadata.METADATA_KEY_ARTIST, "Ao vivo · Ubatuba e região").build());
            }
        } catch (Throwable t) { }
        try { if (ouvinte != null) ouvinte.run(); } catch (Throwable t) { }
        try { CfWidgetR.atualizar(getApplicationContext()); } catch (Throwable t) { }
    }

    void liberarPlayer() {
        if (mp != null) { try { mp.reset(); } catch (Throwable e) { } try { mp.release(); } catch (Throwable e) { } mp = null; }
    }
    void segurarWifi(boolean sim) {
        try {
            if (sim) {
                if (wifi == null) { wifi = ((android.net.wifi.WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(android.net.wifi.WifiManager.WIFI_MODE_FULL_HIGH_PERF, "cf:radio"); wifi.setReferenceCounted(false); }
                if (!wifi.isHeld()) wifi.acquire();
            } else if (wifi != null && wifi.isHeld()) wifi.release();
        } catch (Throwable e) { }
    }

    @Override public void onDestroy() {
        vigia = false; soltarAcordado();
        quer = false; cancelaReligar(); cancelaDemorou(); liberarPlayer(); segurarWifi(false); soltarFoco();
        try { if (sessao != null) { sessao.setActive(false); sessao.release(); } } catch (Throwable e) { }
        if (!"parado".equals(estado)) { estado = "parado"; try { if (ouvinte != null) ouvinte.run(); } catch (Throwable t) { } }
        try { CfWidgetR.atualizar(getApplicationContext()); } catch (Throwable t) { }
        super.onDestroy();
    }
}
