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
    public void onUpdate(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        salvarTam(ctx, m, ids, tipo());
        atualizar(ctx, tipo());
    }

    @Override
    public void onAppWidgetOptionsChanged(android.content.Context ctx, android.appwidget.AppWidgetManager m, int id, android.os.Bundle op) {
        salvarTam(ctx, m, new int[]{id}, tipo());
        atualizar(ctx, tipo());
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
        return sb.toString();
    }

    public static String atualizar(android.content.Context ctx, String tipo) {
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            int[] ids = ids(ctx, tipo);
            if (ids == null || ids.length == 0) return "ok:0";
            int lay = CfWidgetR.id(ctx, "cf_widget_s", "layout"), img = CfWidgetR.id(ctx, "cf_ws_img", "id"), txt = CfWidgetR.id(ctx, "cf_ws_txt", "id");
            if (lay == 0 || img == 0) return "err:layout";
            java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_ws_" + tipo + ".png");
            android.graphics.Bitmap bm = f.exists() ? android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath()) : null;
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            int cod = "hoje".equals(tipo) ? 7311 : "melhor".equals(tipo) ? 7313 : 7312;
            android.app.PendingIntent abrir = android.app.PendingIntent.getActivity(ctx, cod, CfWidgetR.abrirApp(ctx, "hoje".equals(tipo) ? null : "semana"), fl);
            for (int w : ids) {
                android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), lay);
                if (bm != null) {
                    rv.setImageViewBitmap(img, bm);
                    if (txt != 0) rv.setViewVisibility(txt, android.view.View.GONE);
                }
                rv.setOnClickPendingIntent(img, abrir);
                if (txt != 0) rv.setOnClickPendingIntent(txt, abrir);
                m.updateAppWidget(w, rv);
            }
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
