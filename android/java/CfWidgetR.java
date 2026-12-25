package com.casal.firmino;

public class CfWidgetR extends android.appwidget.AppWidgetProvider {

    @Override
    public void onUpdate(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        salvarTam(ctx, m, ids);
        atualizar(ctx);
        try { CfQuadros.agendar(ctx); } catch (Throwable e) { }
    }

    @Override
    public void onAppWidgetOptionsChanged(android.content.Context ctx, android.appwidget.AppWidgetManager m, int id, android.os.Bundle op) {
        salvarTam(ctx, m, new int[]{ id });
        atualizar(ctx);
        try {
            android.content.SharedPreferences sp = ctx.getSharedPreferences("cf_widget", 0);
            if (CfQuadros.formatoMudou(ctx, "r", sp.getInt("w", 0), sp.getInt("h", 0))) CfFundo.agendar(ctx, "desenhar");
        } catch (Throwable e) { }
    }

    @Override
    public void onDeleted(android.content.Context ctx, int[] ids) {
        for (int id : ids) try { CfWidgetPonte.salvarLugar(ctx, id, ""); } catch (Throwable e) { }
    }

    /* botão de tocar/pausar a rádio (usado também pelo widget só da rádio) */
    static boolean tocando() {
        String e = CfRadio.estado;
        return "tocando".equals(e) || "carregando".equals(e) || "reconectando".equals(e);
    }

    static android.app.PendingIntent botaoRadio(android.content.Context ctx, int base) {
        int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
        boolean toc = tocando(), pausadaVigia = "pausado".equals(CfRadio.estado) && CfRadio.vigia;
        if (toc || pausadaVigia) {
            android.content.Intent s = new android.content.Intent(ctx, CfRadio.class).setAction(toc ? CfRadio.PAUSAR : CfRadio.TOCAR);
            s.putExtra("widget", true);
            return android.os.Build.VERSION.SDK_INT >= 26
                    ? android.app.PendingIntent.getForegroundService(ctx, base + (toc ? 2 : 3), s, fl)
                    : android.app.PendingIntent.getService(ctx, base + (toc ? 2 : 3), s, fl);
        }
        return android.app.PendingIntent.getActivity(ctx, base + 4, abrirApp(ctx, "radio"), fl);
    }

    static String statusRadio() {
        String e = CfRadio.estado;
        boolean pausadaVigia = "pausado".equals(e) && CfRadio.vigia;
        return "tocando".equals(e) ? "Ao vivo · toque para pausar"
                : "carregando".equals(e) ? "Conectando…"
                : "reconectando".equals(e) ? "Sinal caiu, reconectando…"
                : pausadaVigia ? "Pausada · toque para voltar"
                : "Toque no play para ouvir";
    }

    /* guarda o tamanho real do widget (em dp, celular em pé) para o app desenhar a imagem sem sobrar espaço */
    static void salvarTam(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        try {
            if (ids == null || ids.length == 0) return;
            android.os.Bundle o = m.getAppWidgetOptions(ids[0]);
            int w = o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int h = o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            if (w > 0 && h > 0) ctx.getSharedPreferences("cf_widget", 0).edit().putInt("w", w).putInt("h", h).apply();
        } catch (Throwable e) {
        }
    }

    public static String tam(android.content.Context ctx) {
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            salvarTam(ctx, m, m.getAppWidgetIds(new android.content.ComponentName(ctx, CfWidgetR.class)));
        } catch (Throwable e) {
        }
        android.content.SharedPreferences sp = ctx.getSharedPreferences("cf_widget", 0);
        return sp.getInt("w", 0) + "," + sp.getInt("h", 0);
    }

    static int id(android.content.Context ctx, String nome, String tipo) {
        return ctx.getResources().getIdentifier(nome, tipo, ctx.getPackageName());
    }

    static android.content.Intent abrirApp(android.content.Context ctx, String acao) {
        android.content.Intent abrir = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (abrir == null) abrir = new android.content.Intent();
        boolean novo = ctx.getSharedPreferences("cf_widget", 0).getBoolean("novoIntent", false);
        abrir.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
                | (novo ? android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP : 0));
        if (acao != null) abrir.putExtra("cf_acao", acao);
        return abrir;
    }

    public static String atualizar(android.content.Context ctx) {
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            int[] ids = m.getAppWidgetIds(new android.content.ComponentName(ctx, CfWidgetR.class));
            if (ids == null || ids.length == 0) return "ok:0";
            String pk = ctx.getPackageName();
            int lay = id(ctx, "cf_widget_r", "layout"), img = id(ctx, "cf_wr_img", "id"), txt = id(ctx, "cf_wr_txt", "id");
            int status = id(ctx, "cf_wr_status", "id"), play = id(ctx, "cf_wr_play", "id"), barra = id(ctx, "cf_wr_barra", "id");
            if (lay == 0 || img == 0 || play == 0) return "err:layout";
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            boolean tocando = tocando();
            android.app.PendingIntent botao = botaoRadio(ctx, 7300);
            String st = statusRadio();
            boolean pediuFundo = false;

            for (int w : ids) {
                String lug = CfWidgetPonte.lugar(ctx, w);
                CfQuadros.Quadro q = null;
                try { q = CfQuadros.escolherQ(ctx, CfWidgetPonte.pasta("r", lug)); } catch (Throwable e) { }
                android.graphics.Bitmap bm = q == null ? null : q.bm;
                boolean velho = false;
                try { velho = bm == null && CfQuadros.velho(ctx, CfWidgetPonte.pasta("r", lug)); } catch (Throwable e) { }
                java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_widget.png");
                if (bm == null && !velho && lug.length() == 0 && f.exists()) bm = android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath());
                if (bm == null && lug.length() > 0 && !velho) pediuFundo = true;
                android.app.PendingIntent abrirMar = android.app.PendingIntent.getActivity(ctx, 730100 + (Math.abs(w) % 90), abrirApp(ctx, lug.length() > 0 ? "lugar:" + lug + ";hoje" : null), fl);
                android.widget.RemoteViews rv = new android.widget.RemoteViews(pk, lay);
                if (bm != null) {
                    rv.setImageViewBitmap(img, bm);
                    rv.setViewVisibility(img, android.view.View.VISIBLE);
                    if (txt != 0) rv.setViewVisibility(txt, android.view.View.GONE);
                    rv.setContentDescription(img, q != null && q.desc.length() > 0 ? q.desc : "Mar de hoje");
                } else if (velho || lug.length() > 0) {
                    rv.setViewVisibility(img, android.view.View.GONE);
                    if (txt != 0) { rv.setViewVisibility(txt, android.view.View.VISIBLE); rv.setTextViewText(txt, velho ? "Pesca CF\nA previsão acabou.\nAbra o app com internet para baixar a nova." : "Pesca CF\nPreparando a previsão deste lugar…"); }
                }
                rv.setOnClickPendingIntent(img, abrirMar);
                if (txt != 0) rv.setOnClickPendingIntent(txt, abrirMar);
                CfWidgetS.zonas(ctx, rv, w, bm != null ? q : null, lug, "cf_wr_", 3, 0, abrirMar);
                if (status != 0) rv.setTextViewText(status, st);
                rv.setImageViewResource(play, tocando ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
                rv.setOnClickPendingIntent(play, botao);
                if (barra != 0) rv.setOnClickPendingIntent(barra, botao);
                m.updateAppWidget(w, rv);
            }
            if (pediuFundo) try { CfFundo.agendar(ctx, "lugares"); } catch (Throwable e) { }
            try { CfWidgetT.atualizarRadio(ctx); } catch (Throwable e) { }
            return "ok:" + ids.length;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    public static String fixar(android.content.Context ctx) {
        try {
            if (android.os.Build.VERSION.SDK_INT < 26) return "nao";
            android.appwidget.AppWidgetManager m = ctx.getSystemService(android.appwidget.AppWidgetManager.class);
            if (m == null || !m.isRequestPinAppWidgetSupported()) return "nao";
            return m.requestPinAppWidget(new android.content.ComponentName(ctx, CfWidgetR.class), null, null) ? "ok" : "nao";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }
}
