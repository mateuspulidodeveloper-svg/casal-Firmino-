package com.casal.firmino;

/* Widget da tela inicial: mostra a imagem com o resumo do mar que o app desenha (nota da pesca,
   maré, ondas, vento, lua). O app grava a imagem em files/cf_widget.png e chama atualizar().
   Tocar no widget abre o Casal Firmino. */
public class CfWidget extends android.appwidget.AppWidgetProvider {

    @Override
    public void onUpdate(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        atualizar(ctx);
    }

    public static String atualizar(android.content.Context ctx) {
        try {
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            int[] ids = m.getAppWidgetIds(new android.content.ComponentName(ctx, CfWidget.class));
            if (ids == null || ids.length == 0) return "ok:0";
            String pk = ctx.getPackageName();
            android.content.res.Resources r = ctx.getResources();
            int lay = r.getIdentifier("cf_widget", "layout", pk);
            int img = r.getIdentifier("cf_widget_img", "id", pk);
            int txt = r.getIdentifier("cf_widget_txt", "id", pk);
            if (lay == 0 || img == 0) return "err:layout";
            java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_widget.png");
            android.graphics.Bitmap bm = f.exists() ? android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath()) : null;
            android.content.Intent abrir = ctx.getPackageManager().getLaunchIntentForPackage(pk);
            if (abrir == null) abrir = new android.content.Intent();
            abrir.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            android.app.PendingIntent pa = android.app.PendingIntent.getActivity(ctx, 7298, abrir, fl);
            for (int id : ids) {
                android.widget.RemoteViews rv = new android.widget.RemoteViews(pk, lay);
                if (bm != null) {
                    rv.setImageViewBitmap(img, bm);
                    if (txt != 0) rv.setViewVisibility(txt, android.view.View.GONE);
                }
                rv.setOnClickPendingIntent(img, pa);
                if (txt != 0) rv.setOnClickPendingIntent(txt, pa);
                m.updateAppWidget(id, rv);
            }
            return "ok:" + ids.length;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    /* Android 8+: pede para colocar o widget na tela inicial (o launcher mostra a confirmação) */
    public static String fixar(android.content.Context ctx) {
        try {
            if (android.os.Build.VERSION.SDK_INT < 26) return "nao";
            android.appwidget.AppWidgetManager m = ctx.getSystemService(android.appwidget.AppWidgetManager.class);
            if (m == null || !m.isRequestPinAppWidgetSupported()) return "nao";
            return m.requestPinAppWidget(new android.content.ComponentName(ctx, CfWidget.class), null, null) ? "ok" : "nao";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }
}
