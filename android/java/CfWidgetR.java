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
            android.graphics.Bitmap bm = null;
            try { bm = CfQuadros.escolher(ctx, "r"); } catch (Throwable e) { }
            boolean velho = false;
            try { velho = bm == null && CfQuadros.velho(ctx, "r"); } catch (Throwable e) { }
            java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_widget.png");
            if (bm == null && !velho && f.exists()) bm = android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath());

            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            android.app.PendingIntent abrirMar = android.app.PendingIntent.getActivity(ctx, 7301, abrirApp(ctx, null), fl);

            String e = CfRadio.estado;
            boolean tocando = "tocando".equals(e) || "carregando".equals(e) || "reconectando".equals(e);
            boolean pausadaVigia = "pausado".equals(e) && CfRadio.vigia;
            android.app.PendingIntent botao;
            if (tocando || pausadaVigia) {
                android.content.Intent s = new android.content.Intent(ctx, CfRadio.class).setAction(tocando ? CfRadio.PAUSAR : CfRadio.TOCAR);
                s.putExtra("widget", true);
                botao = android.os.Build.VERSION.SDK_INT >= 26
                        ? android.app.PendingIntent.getForegroundService(ctx, tocando ? 7302 : 7303, s, fl)
                        : android.app.PendingIntent.getService(ctx, tocando ? 7302 : 7303, s, fl);
            } else {
                botao = android.app.PendingIntent.getActivity(ctx, 7304, abrirApp(ctx, "radio"), fl);
            }
            String st = "tocando".equals(e) ? "Ao vivo · toque para pausar"
                    : "carregando".equals(e) ? "Conectando…"
                    : "reconectando".equals(e) ? "Sinal caiu, reconectando…"
                    : pausadaVigia ? "Pausada · toque para voltar"
                    : "Toque no play para ouvir";

            for (int w : ids) {
                android.widget.RemoteViews rv = new android.widget.RemoteViews(pk, lay);
                if (bm != null) {
                    rv.setImageViewBitmap(img, bm);
                    rv.setViewVisibility(img, android.view.View.VISIBLE);
                    if (txt != 0) rv.setViewVisibility(txt, android.view.View.GONE);
                } else if (velho) {
                    rv.setViewVisibility(img, android.view.View.GONE);
                    if (txt != 0) { rv.setViewVisibility(txt, android.view.View.VISIBLE); rv.setTextViewText(txt, "Pesca CF\nA previsão acabou.\nAbra o app com internet para baixar a nova."); }
                }
                rv.setOnClickPendingIntent(img, abrirMar);
                if (txt != 0) rv.setOnClickPendingIntent(txt, abrirMar);
                if (status != 0) rv.setTextViewText(status, st);
                rv.setImageViewResource(play, tocando ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
                rv.setOnClickPendingIntent(play, botao);
                if (barra != 0) rv.setOnClickPendingIntent(barra, botao);
                m.updateAppWidget(w, rv);
            }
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
