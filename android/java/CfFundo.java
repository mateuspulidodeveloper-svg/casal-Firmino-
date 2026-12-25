package com.casal.firmino;

/* Previsão dos widgets sem abrir o app.
   O Android chama este serviço (JobScheduler) a cada ~6 horas com internet, ou uma vez depois de mudar o widget de
   tamanho/lugar. Ele abre o app escondido (um WebView sem tela), deixa a previsão ser baixada e os widgets desenhados,
   e fecha. Se o app estiver aberto, não faz nada (o próprio app já cuida disso). */
public class CfFundo extends android.app.job.JobService {

    static final int JOB_PERIODICO = 7331, JOB_AGORA = 7332;
    static final long LIMITE = 4L * 60000L;

    android.webkit.WebView wv;
    android.app.job.JobParameters params;
    android.os.Handler h;
    boolean acabou;

    /* ---------- agendamento ---------- */
    public static void periodico(android.content.Context ctx) {
        try {
            android.app.job.JobScheduler js = (android.app.job.JobScheduler) ctx.getSystemService(android.content.Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            if (!CfWidgetPonte.temWidgets(ctx)) { js.cancel(JOB_PERIODICO); return; }
            for (android.app.job.JobInfo j : js.getAllPendingJobs()) if (j.getId() == JOB_PERIODICO) return;
            android.app.job.JobInfo.Builder b = new android.app.job.JobInfo.Builder(JOB_PERIODICO, new android.content.ComponentName(ctx, CfFundo.class))
                    .setRequiredNetworkType(android.app.job.JobInfo.NETWORK_TYPE_ANY)
                    .setPeriodic(6L * 3600000L);
            if (android.os.Build.VERSION.SDK_INT >= 26) b.setRequiresBatteryNotLow(true);
            try {
                if (ctx.checkCallingOrSelfPermission("android.permission.RECEIVE_BOOT_COMPLETED") == android.content.pm.PackageManager.PERMISSION_GRANTED) b.setPersisted(true);
            } catch (Throwable e) { }
            android.os.PersistableBundle ex = new android.os.PersistableBundle();
            ex.putString("modo", "periodico");
            b.setExtras(ex);
            js.schedule(b.build());
        } catch (Throwable e) {
        }
    }

    /* modo: "desenhar" (só redesenhar, não precisa de internet) ou "lugares" (baixar a previsão de outro lugar) */
    public static void agendar(android.content.Context ctx, String modo) {
        try {
            android.app.job.JobScheduler js = (android.app.job.JobScheduler) ctx.getSystemService(android.content.Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            boolean rede = !"desenhar".equals(modo);
            for (android.app.job.JobInfo j : js.getAllPendingJobs()) {
                if (j.getId() != JOB_AGORA) continue;
                /* já há um pedido: só troca se o novo precisa de internet e o antigo não */
                if (!rede || j.getNetworkType() != android.app.job.JobInfo.NETWORK_TYPE_NONE) return;
            }
            android.app.job.JobInfo.Builder b = new android.app.job.JobInfo.Builder(JOB_AGORA, new android.content.ComponentName(ctx, CfFundo.class))
                    .setMinimumLatency(8000)
                    .setOverrideDeadline(rede ? 6L * 3600000L : 60000L)
                    .setRequiredNetworkType(rede ? android.app.job.JobInfo.NETWORK_TYPE_ANY : android.app.job.JobInfo.NETWORK_TYPE_NONE)
                    .setBackoffCriteria(5L * 60000L, android.app.job.JobInfo.BACKOFF_POLICY_EXPONENTIAL);
            android.os.PersistableBundle ex = new android.os.PersistableBundle();
            ex.putString("modo", modo == null ? "desenhar" : modo);
            b.setExtras(ex);
            js.schedule(b.build());
        } catch (Throwable e) {
        }
    }

    static boolean appNaFrente(android.content.Context ctx) {
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) ctx.getSystemService(android.content.Context.ACTIVITY_SERVICE);
            java.util.List<android.app.ActivityManager.RunningAppProcessInfo> l = am.getRunningAppProcesses();
            int pid = android.os.Process.myPid();
            if (l != null) for (android.app.ActivityManager.RunningAppProcessInfo p : l)
                if (p.pid == pid && p.importance <= android.app.ActivityManager.RunningAppProcessInfo.IMPORTANCE_VISIBLE) return true;
        } catch (Throwable e) {
        }
        return false;
    }

    /* ---------- trabalho ---------- */
    @Override
    public boolean onStartJob(android.app.job.JobParameters p) {
        params = p;
        h = new android.os.Handler(android.os.Looper.getMainLooper());
        if (!CfWidgetPonte.temWidgets(this)) return false;
        if (appNaFrente(this)) {
            /* o app está aberto: ele mesmo atualiza; o pedido único volta mais tarde */
            if (p.getJobId() == JOB_AGORA) { final String modo = p.getExtras().getString("modo", "desenhar"); h.postDelayed(new Runnable() { public void run() { agendar(getApplicationContext(), modo); } }, 1000); }
            return false;
        }
        String html = CfWidgetPonte.ler(new java.io.File(getFilesDir(), "cf_app.html"));
        if (html == null || html.length() < 1000) return false;
        try {
            iniciar(html, p.getExtras().getString("modo", "periodico"));
        } catch (Throwable e) {
            return false;
        }
        h.postDelayed(new Runnable() { public void run() { terminar(false); } }, LIMITE);
        return true;
    }

    @Override
    public boolean onStopJob(android.app.job.JobParameters p) {
        limpar();
        return true;
    }

    void limpar() {
        acabou = true;
        try { if (h != null) h.removeCallbacksAndMessages(null); } catch (Throwable e) { }
        try { if (wv != null) { wv.stopLoading(); wv.loadUrl("about:blank"); wv.destroy(); } } catch (Throwable e) { }
        wv = null;
    }

    void terminar(final boolean ok) {
        if (h == null) return;
        h.post(new Runnable() {
            public void run() {
                if (acabou) return;
                limpar();
                try { CfQuadros.atualizarTodos(getApplicationContext()); } catch (Throwable e) { }
                try { jobFinished(params, false); } catch (Throwable e) { }
            }
        });
    }

    void iniciar(String html, final String modo) {
        wv = new android.webkit.WebView(getApplicationContext());
        android.webkit.WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setBlockNetworkImage(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        android.util.DisplayMetrics dm = getResources().getDisplayMetrics();
        int w = Math.min(dm.widthPixels, Math.round(412 * dm.density)), hh = Math.min(dm.heightPixels, Math.round(860 * dm.density));
        wv.measure(android.view.View.MeasureSpec.makeMeasureSpec(w, android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(hh, android.view.View.MeasureSpec.EXACTLY));
        wv.layout(0, 0, w, hh);
        wv.addJavascriptInterface(new Ponte(modo), "CFFundo");
        wv.setWebViewClient(new android.webkit.WebViewClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView v, android.webkit.WebResourceRequest r) {
                return android.os.Build.VERSION.SDK_INT >= 21 ? asset(r.getUrl().toString()) : null;
            }

            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView v, String url) {
                return asset(url);
            }

            @Override
            public boolean shouldOverrideUrlLoading(android.webkit.WebView v, String url) {
                return true;
            }
        });
        /* antes de tudo: o app sabe que está escondido, e CFApp vira a ponte deste serviço (o que faltar vira função vazia) */
        String pre = "<script>window.__cfFundo=1;window.__semSplash=1;window.__semTour=1;"
                + "window.CFApp=new Proxy({},{get:function(o,k){if(typeof k!=='string')return undefined;var f=window.CFFundo&&CFFundo[k];"
                + "return typeof f==='function'?function(){return f.apply(CFFundo,arguments);}:function(){return '';};}});</script>";
        int i = html.indexOf("<head>");
        html = i >= 0 ? html.substring(0, i + 6) + pre + html.substring(i + 6) : pre + html;
        wv.loadDataWithBaseURL("https://casalfirmino.local/", html, "text/html", "UTF-8", null);
    }

    android.webkit.WebResourceResponse asset(String url) {
        try {
            String base = "https://casalfirmino.local/cf/";
            if (url == null || !url.startsWith(base)) return null;
            String rel = url.substring(base.length());
            int q = rel.indexOf('?');
            if (q >= 0) rel = rel.substring(0, q);
            if (rel.contains("..")) return null;
            String mime = rel.endsWith(".webp") ? "image/webp" : rel.endsWith(".png") ? "image/png" : rel.endsWith(".js") ? "application/javascript" : "application/octet-stream";
            return new android.webkit.WebResourceResponse(mime, null, getAssets().open("cf/" + rel));
        } catch (Throwable e) {
            return null;
        }
    }

    /* ---------- o que o app escondido pode chamar ---------- */
    public class Ponte {
        final String modo;
        Ponte(String m) { modo = m; }

        android.content.Context c() { return getApplicationContext(); }

        @android.webkit.JavascriptInterface public String fundoModo() { return modo; }
        @android.webkit.JavascriptInterface public String fundoLugares() { return CfWidgetPonte.lugaresPendentes(c()); }
        @android.webkit.JavascriptInterface public void fundoFim(String r) { terminar(r != null && r.startsWith("ok")); }
        @android.webkit.JavascriptInterface public String widgetTam() { return CfWidgetR.tam(c()); }
        @android.webkit.JavascriptInterface public String widgetSTams() { return CfWidgetS.tams(c()); }
        @android.webkit.JavascriptInterface public String widgetPedidos() { return CfWidgetPonte.pedidos(c()); }
        @android.webkit.JavascriptInterface public String widgetRaio() { return CfWidgetPonte.raio(c()); }
        @android.webkit.JavascriptInterface public String widgetQuadroIni(String t) { return CfQuadros.ini(c(), t); }
        @android.webkit.JavascriptInterface public String widgetQuadro(String t, String ms, String b64) { return CfQuadros.quadro(c(), t, ms, b64); }
        @android.webkit.JavascriptInterface public String widgetQuadroFim(String t) { return CfQuadros.fim(c(), t); }
        @android.webkit.JavascriptInterface public String widgetQuadroInfo(String t, String ms, String inf) { return CfQuadros.info(c(), t, ms, inf); }
        @android.webkit.JavascriptInterface public String widgetDados(String lug, String json) { return CfWidgetPonte.dados(c(), lug, json); }
        @android.webkit.JavascriptInterface public String widgetLugares(String json) { return CfWidgetPonte.lugares(c(), json); }
        @android.webkit.JavascriptInterface public String widgetLugaresLer() { return CfWidgetPonte.lugaresLer(c()); }
        @android.webkit.JavascriptInterface public String widget(String b64) { String r = CfWidgetPonte.salvarPng(c(), "cf_widget", b64); CfWidgetR.atualizar(c()); return r; }
        @android.webkit.JavascriptInterface public String widgetS(String tipo, String b64) { String r = CfWidgetPonte.salvarPng(c(), "cf_ws_" + tipo, b64); CfWidgetS.atualizar(c(), tipo); return r; }
    }
}
