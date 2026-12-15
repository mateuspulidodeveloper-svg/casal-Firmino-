package com.casal.firmino;

/* Widget "rádio e mar": em cima o resumo do mar (a mesma imagem do widget grande, files/cf_widget.png),
   embaixo a Costa Azul FM com o botão play/pausa.
   - Parada: o play abre o app já tocando a rádio; quando começa a tocar, o app volta sozinho
     para o fundo e a rádio segue com a tela apagada (é o caminho que funciona no celular).
   - Tocando: o botão pausa direto pelo serviço CfRadio, sem abrir o app.
   - Pausada pela notificação ou pelo widget: o play volta a tocar sem abrir o app.
   O serviço chama atualizar() a cada mudança de estado, então o ícone acompanha. */
public class CfWidgetR extends android.appwidget.AppWidgetProvider {

    @Override
    public void onUpdate(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        atualizar(ctx);
    }

    static int id(android.content.Context ctx, String nome, String tipo) {
        return ctx.getResources().getIdentifier(nome, tipo, ctx.getPackageName());
    }

    /* intenção para abrir o app; se o app já está aberto, entrega o pedido sem reiniciar
       (quando o Android deixa; senão reabre a tela) */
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
            java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_widget.png");
            android.graphics.Bitmap bm = f.exists() ? android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath()) : null;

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
                    if (txt != 0) rv.setViewVisibility(txt, android.view.View.GONE);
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

    /* Android 8+: pede para colocar o widget na tela inicial (o launcher mostra a confirmação) */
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
