package com.casal.firmino;

/* Widgets do clima da semana. Três tamanhos, cada um com a sua imagem desenhada pelo app:
   Hoje (pequeno), Semana (largo, 7 dias) e Melhor (a próxima boa pescaria). */
public class CfWidgetS extends android.appwidget.AppWidgetProvider {

    public static final String[] TIPOS = {"hoje", "semana", "melhor"};

    String tipo() { return "semana"; }

    public static class Hoje extends CfWidgetS { String tipo() { return "hoje"; } }
    public static class Semana extends CfWidgetS { String tipo() { return "semana"; } }
    public static class Melhor extends CfWidgetS { String tipo() { return "melhor"; } }

    static Class<?> classe(String tipo) {
        if ("hoje".equals(tipo)) return Hoje.class;
        if ("melhor".equals(tipo)) return Melhor.class;
        return Semana.class;
    }

    @Override
    public void onReceive(android.content.Context ctx, android.content.Intent it) {
        if (it != null && CfQuadros.TICK.equals(it.getAction())) { CfQuadros.atualizarTodos(ctx); return; }
        super.onReceive(ctx, it);
    }

    @Override
    public void onUpdate(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        salvarTam(ctx, m, ids, tipo());
        atualizar(ctx, tipo());
        CfQuadros.agendar(ctx);
    }

    @Override
    public void onAppWidgetOptionsChanged(android.content.Context ctx, android.appwidget.AppWidgetManager m, int id, android.os.Bundle op) {
        salvarTam(ctx, m, new int[]{id}, tipo());
        atualizar(ctx, tipo());
        /* mudou muito de formato: redesenha as imagens no tamanho novo, mesmo sem abrir o app */
        try {
            android.content.SharedPreferences sp = ctx.getSharedPreferences("cf_widget_s", 0);
            if (CfQuadros.formatoMudou(ctx, tipo(), sp.getInt(tipo() + "_w", 0), sp.getInt(tipo() + "_h", 0))) CfFundo.agendar(ctx, "desenhar");
        } catch (Throwable e) { }
    }

    @Override
    public void onDeleted(android.content.Context ctx, int[] ids) {
        for (int id : ids) try { CfWidgetPonte.salvarLugar(ctx, id, ""); } catch (Throwable e) { }
    }

    /* áreas de toque por cima da imagem: cada dia do widget abre aquele dia no app */
    static void zonas(android.content.Context ctx, android.widget.RemoteViews rv, int wid, CfQuadros.Quadro q, String lug, String prefixo, int nh, int nv, android.app.PendingIntent padrao) {
        String pk = ctx.getPackageName();
        int zh = CfWidgetR.id(ctx, prefixo + "zh", "id"), zv = nv > 0 ? CfWidgetR.id(ctx, prefixo + "zv", "id") : 0;
        char[] dir = new char[]{'h'};
        java.util.ArrayList<Object[]> Z = CfQuadros.zonas(q == null ? "" : q.zonas, dir);
        if (zh != 0) rv.setViewVisibility(zh, android.view.View.GONE);
        if (zv != 0) rv.setViewVisibility(zv, android.view.View.GONE);
        if (Z.isEmpty()) return;
        boolean vert = dir[0] == 'v' && zv != 0;
        int caixa = vert ? zv : zh, max = vert ? nv : nh;
        if (caixa == 0) return;
        double ini = (Double) Z.get(0)[0], fim = (Double) Z.get(Z.size() - 1)[1], menor = 9, maior = 0;
        for (Object[] z : Z) { double w = (Double) z[1] - (Double) z[0]; menor = Math.min(menor, w); maior = Math.max(maior, w); }
        int n = Z.size() <= max && maior / Math.max(0.001, menor) < 1.3 ? Z.size() : max;
        try {
            android.os.Bundle o = android.appwidget.AppWidgetManager.getInstance(ctx).getAppWidgetOptions(wid);
            float d = ctx.getResources().getDisplayMetrics().density;
            int tam = vert ? o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0) : o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int px = Math.round(Math.max(0, tam - 8) * d);
            if (px > 0) {
                if (vert) rv.setViewPadding(caixa, 0, (int) Math.round(ini * px), 0, (int) Math.round((1 - fim) * px));
                else rv.setViewPadding(caixa, (int) Math.round(ini * px), 0, (int) Math.round((1 - fim) * px), 0);
            }
        } catch (Throwable e) { }
        int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
        for (int i = 0; i < max; i++) {
            int c = CfWidgetR.id(ctx, prefixo + (vert ? "v" : "h") + i, "id");
            if (c == 0) continue;
            if (i >= n) { rv.setViewVisibility(c, android.view.View.GONE); continue; }
            rv.setViewVisibility(c, android.view.View.VISIBLE);
            double centro = ini + (i + 0.5) * (fim - ini) / n;
            String acao = null;
            for (Object[] z : Z) if (centro >= (Double) z[0] && centro <= (Double) z[1]) { acao = (String) z[2]; break; }
            if (acao == null) acao = (String) Z.get(Math.min(i, Z.size() - 1))[2];
            if (lug != null && lug.length() > 0) acao = "lugar:" + lug + ";" + acao;
            int cod = 1000000 + (Math.abs(wid) % 90000) * 10 + i;
            rv.setOnClickPendingIntent(c, android.app.PendingIntent.getActivity(ctx, cod, CfWidgetR.abrirApp(ctx, acao), fl));
        }
        rv.setViewVisibility(caixa, android.view.View.VISIBLE);
    }

    static void salvarTam(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids, String tipo) {
        try {
            if (ids == null || ids.length == 0) return;
            android.os.Bundle o = m.getAppWidgetOptions(ids[0]);
            int w = o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int h = o.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            if (w > 0 && h > 0) ctx.getSharedPreferences("cf_widget_s", 0).edit().putInt(tipo + "_w", w).putInt(tipo + "_h", h).apply();
        } catch (Throwable e) {
        }
    }

    static int[] ids(android.content.Context ctx, String tipo) {
        android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
        return m.getAppWidgetIds(new android.content.ComponentName(ctx, classe(tipo)));
    }

    /* "largura,altura" em dp de cada widget colocado, ou "0,0" se não há nenhum. Ex.: hoje=0,0;semana=320,140 */
    public static String tams(android.content.Context ctx) {
        StringBuilder sb = new StringBuilder();
        android.content.SharedPreferences sp = ctx.getSharedPreferences("cf_widget_s", 0);
        for (String t : TIPOS) {
            int n = 0;
            try {
                int[] ids = ids(ctx, t);
                n = ids == null ? 0 : ids.length;
                if (n > 0) salvarTam(ctx, android.appwidget.AppWidgetManager.getInstance(ctx), ids, t);
            } catch (Throwable e) {
            }
            if (sb.length() > 0) sb.append(";");
            sb.append(t).append("=").append(n > 0 ? sp.getInt(t + "_w", 0) + "," + sp.getInt(t + "_h", 0) : "0,0");
        }
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            int[] r = m.getAppWidgetIds(new android.content.ComponentName(ctx, CfWidgetR.class));
            sb.append(";r=").append(r != null && r.length > 0 ? CfWidgetR.tam(ctx) : "0,0");
        } catch (Throwable e) {
        }
        return sb.toString();
    }

    public static String atualizar(android.content.Context ctx, String tipo) {
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            int[] ids = ids(ctx, tipo);
            if (ids == null || ids.length == 0) return "ok:0";
            int lay = CfWidgetR.id(ctx, "cf_widget_s", "layout"), img = CfWidgetR.id(ctx, "cf_ws_img", "id"), txt = CfWidgetR.id(ctx, "cf_ws_txt", "id");
            if (lay == 0 || img == 0) return "err:layout";
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            int cod = "hoje".equals(tipo) ? 7311 : "melhor".equals(tipo) ? 7313 : 7312;
            boolean pediuFundo = false;
            for (int w : ids) {
                String lug = CfWidgetPonte.lugar(ctx, w);
                CfQuadros.Quadro q = CfQuadros.escolherQ(ctx, CfWidgetPonte.pasta(tipo, lug));
                android.graphics.Bitmap bm = q == null ? null : q.bm;
                boolean velho = bm == null && CfQuadros.velho(ctx, CfWidgetPonte.pasta(tipo, lug));
                if (bm == null && !velho && lug.length() == 0) {
                    java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_ws_" + tipo + ".png");
                    if (f.exists()) bm = android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath());
                }
                String acaoPadrao = "hoje".equals(tipo) ? null : "semana";
                if (lug.length() > 0) acaoPadrao = "lugar:" + lug + ";" + (acaoPadrao == null ? "hoje" : acaoPadrao);
                android.app.PendingIntent abrir = android.app.PendingIntent.getActivity(ctx, cod * 100 + (Math.abs(w) % 90), CfWidgetR.abrirApp(ctx, acaoPadrao), fl);
                android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), lay);
                if (bm != null) {
                    rv.setImageViewBitmap(img, bm);
                    rv.setViewVisibility(img, android.view.View.VISIBLE);
                    if (txt != 0) rv.setViewVisibility(txt, android.view.View.GONE);
                    rv.setContentDescription(img, q != null && q.desc.length() > 0 ? q.desc : "Pesca CF");
                } else {
                    rv.setViewVisibility(img, android.view.View.GONE);
                    if (txt != 0) {
                        rv.setViewVisibility(txt, android.view.View.VISIBLE);
                        rv.setTextViewText(txt, velho ? "Pesca CF\nA previsão acabou.\nAbra o app com internet para baixar a nova." : lug.length() > 0 ? "Pesca CF\nPreparando a previsão deste lugar…" : "Pesca CF\nAbra o app para ver a semana");
                    }
                    if (lug.length() > 0 && !velho) pediuFundo = true;
                }
                rv.setOnClickPendingIntent(img, abrir);
                if (txt != 0) rv.setOnClickPendingIntent(txt, abrir);
                zonas(ctx, rv, w, bm != null ? q : null, lug, "cf_ws_", 7, 2, abrir);
                m.updateAppWidget(w, rv);
            }
            if (pediuFundo) try { CfFundo.agendar(ctx, "lugares"); } catch (Throwable e) { }
            return "ok:" + ids.length;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    public static String fixar(android.content.Context ctx, String tipo) {
        try {
            if (android.os.Build.VERSION.SDK_INT < 26) return "nao";
            android.appwidget.AppWidgetManager m = ctx.getSystemService(android.appwidget.AppWidgetManager.class);
            if (m == null || !m.isRequestPinAppWidgetSupported()) return "nao";
            return m.requestPinAppWidget(new android.content.ComponentName(ctx, classe(tipo)), null, null) ? "ok" : "nao";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }
}
