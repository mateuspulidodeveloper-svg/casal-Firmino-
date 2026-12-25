package com.casal.firmino;

/* Widgets pequenos, só de texto (crescem com a letra do celular e o leitor de tela lê tudo):
   Mare (próxima maré), Alerta (frente fria, mar grosso, defeso), Conta (contagem para a hora boa) e Radio (só o play).
   Os dados vêm do app (ou da previsão baixada sozinha) em cf_wd/<lugar>.json. */
public class CfWidgetT extends android.appwidget.AppWidgetProvider {

    public static class Mare extends CfWidgetT { String tipo() { return "mare"; } }
    public static class Alerta extends CfWidgetT { String tipo() { return "alerta"; } }
    public static class Conta extends CfWidgetT { String tipo() { return "conta"; } }
    public static class Radio extends CfWidgetT { String tipo() { return "radio"; } }

    public static final Class<?>[] CLASSES = {Mare.class, Alerta.class, Conta.class, Radio.class};
    static final String[] TIPOS = {"mare", "alerta", "conta", "radio"};
    static final long VELHO = 8L * 86400000L;

    String tipo() { return "mare"; }

    static Class<?> classe(String t) {
        for (int i = 0; i < TIPOS.length; i++) if (TIPOS[i].equals(t)) return CLASSES[i];
        return null;
    }

    @Override
    public void onUpdate(android.content.Context ctx, android.appwidget.AppWidgetManager m, int[] ids) {
        atualizar(ctx, tipo());
        CfQuadros.agendar(ctx);
    }

    @Override
    public void onAppWidgetOptionsChanged(android.content.Context ctx, android.appwidget.AppWidgetManager m, int id, android.os.Bundle op) {
        atualizar(ctx, tipo());
    }

    @Override
    public void onDeleted(android.content.Context ctx, int[] ids) {
        for (int id : ids) try { CfWidgetPonte.salvarLugar(ctx, id, ""); } catch (Throwable e) { }
    }

    @Override
    public void onReceive(android.content.Context ctx, android.content.Intent it) {
        super.onReceive(ctx, it);
        String a = it == null ? null : it.getAction();
        if (android.content.Intent.ACTION_TIME_CHANGED.equals(a) || android.content.Intent.ACTION_TIMEZONE_CHANGED.equals(a)) atualizar(ctx, tipo());
    }

    public static void atualizarTodos(android.content.Context ctx) {
        for (String t : TIPOS) try { atualizar(ctx, t); } catch (Throwable e) { }
    }

    public static void atualizarRadio(android.content.Context ctx) {
        try { atualizar(ctx, "radio"); } catch (Throwable e) { }
    }

    public static String fixar(android.content.Context ctx, String tipo) {
        try {
            Class<?> c = classe(tipo);
            if (c == null) return "err:tipo";
            if (android.os.Build.VERSION.SDK_INT < 26) return "nao";
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            if (!m.isRequestPinAppWidgetSupported()) return "nao";
            return m.requestPinAppWidget(new android.content.ComponentName(ctx, c), null, null) ? "ok" : "nao";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    /* ---------- texto ---------- */
    static String hm(long t) {
        return new java.text.SimpleDateFormat("HH:mm", new java.util.Locale("pt", "BR")).format(new java.util.Date(t));
    }

    static long inicioDia(long t) {
        java.util.Calendar c = java.util.Calendar.getInstance();
        c.setTimeInMillis(t);
        c.set(java.util.Calendar.HOUR_OF_DAY, 0); c.set(java.util.Calendar.MINUTE, 0); c.set(java.util.Calendar.SECOND, 0); c.set(java.util.Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    static String quando(long t) {
        long d = (inicioDia(t) - inicioDia(System.currentTimeMillis())) / 86400000L;
        if (d == 0) return hm(t);
        if (d == 1) return "amanhã " + hm(t);
        String[] dn = {"dom", "seg", "ter", "qua", "qui", "sex", "sáb"};
        java.util.Calendar c = java.util.Calendar.getInstance();
        c.setTimeInMillis(t);
        return dn[c.get(java.util.Calendar.DAY_OF_WEEK) - 1] + " " + hm(t);
    }

    static String falta(long ms) {
        long min = Math.max(0, ms / 60000L), h = min / 60, mm = min % 60;
        if (h >= 24) return (h / 24) + (h / 24 == 1 ? " dia" : " dias");
        return h > 0 ? h + "h" + (mm < 10 ? "0" : "") + mm : mm + " min";
    }

    static String metros(double v) {
        return String.format(new java.util.Locale("pt", "BR"), "%.1f m", v);
    }

    static android.app.PendingIntent abrir(android.content.Context ctx, int wid, String lug, String acao) {
        int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
        String a = lug != null && lug.length() > 0 ? "lugar:" + lug + ";" + acao : acao;
        return android.app.PendingIntent.getActivity(ctx, 1500000 + (Math.abs(wid) % 90000), CfWidgetR.abrirApp(ctx, a), fl);
    }

    /* ---------- desenho de cada um ---------- */
    public static String atualizar(android.content.Context ctx, String tipo) {
        try {
            Class<?> c = classe(tipo);
            if (c == null) return "err:tipo";
            android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(ctx);
            int[] ids = m.getAppWidgetIds(new android.content.ComponentName(ctx, c));
            if (ids == null || ids.length == 0) return "ok:0";
            for (int w : ids) {
                android.widget.RemoteViews rv;
                if ("radio".equals(tipo)) rv = radio(ctx, w);
                else {
                    String lug = CfWidgetPonte.lugar(ctx, w);
                    org.json.JSONObject D = CfWidgetPonte.lerDados(ctx, lug);
                    if (D == null && lug.length() > 0) try { CfFundo.agendar(ctx, "lugares"); } catch (Throwable e) { }
                    android.os.Bundle op = m.getAppWidgetOptions(w);
                    int minW = op == null ? 0 : op.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
                    rv = "mare".equals(tipo) ? mare(ctx, w, lug, D, minW) : "alerta".equals(tipo) ? alerta(ctx, w, lug, D) : conta(ctx, w, lug, D);
                }
                if (rv != null) m.updateAppWidget(w, rv);
            }
            return "ok:" + ids.length;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    static boolean velho(org.json.JSONObject D) {
        return D == null || System.currentTimeMillis() - D.optLong("em", 0) > VELHO;
    }

    static android.widget.RemoteViews semDados(android.content.Context ctx, int w, String lug, String titulo, org.json.JSONObject D, String acao) {
        android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), CfWidgetR.id(ctx, "cf_wt_texto", "layout"));
        int t1 = CfWidgetR.id(ctx, "cf_wt_t1", "id"), t2 = CfWidgetR.id(ctx, "cf_wt_t2", "id"), t3 = CfWidgetR.id(ctx, "cf_wt_t3", "id"), cx = CfWidgetR.id(ctx, "cf_wt_caixa", "id");
        rv.setTextViewText(t1, titulo);
        rv.setTextViewText(t2, D == null ? (lug.length() > 0 ? "Preparando…" : "Abra o app") : "Previsão acabou");
        rv.setTextViewText(t3, D == null ? (lug.length() > 0 ? "baixando a previsão deste lugar" : "para baixar a previsão") : "abra o app com internet");
        rv.setTextColor(t2, 0xFFE8F4F2);
        rv.setOnClickPendingIntent(cx, abrir(ctx, w, lug, acao));
        rv.setContentDescription(cx, titulo + ". " + (D == null ? "Abra o app para baixar a previsão." : "A previsão acabou, abra o app com internet."));
        return rv;
    }

    static android.widget.RemoteViews mare(android.content.Context ctx, int w, String lug, org.json.JSONObject D, int minW) throws Exception {
        String nome = D == null ? "" : D.optString("lugar", "");
        String titulo = "MARÉ" + (nome.length() > 0 && minW >= 140 ? " · " + nome.toUpperCase(new java.util.Locale("pt", "BR")) : "");
        if (velho(D)) return semDados(ctx, w, lug, titulo, D, "mare");
        org.json.JSONArray M = D.optJSONArray("mares");
        long agora = System.currentTimeMillis();
        org.json.JSONArray prox = null, ant = null, depois = null;
        for (int i = 0; M != null && i < M.length(); i++) {
            org.json.JSONArray x = M.getJSONArray(i);
            if (x.getLong(0) <= agora) ant = x;
            else if (prox == null) prox = x;
            else if (depois == null) depois = x;
        }
        if (prox == null) return semDados(ctx, w, lug, titulo, null, "mare");
        boolean alta = "alta".equals(prox.getString(1));
        android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), CfWidgetR.id(ctx, "cf_wt_texto", "layout"));
        int t1 = CfWidgetR.id(ctx, "cf_wt_t1", "id"), t2 = CfWidgetR.id(ctx, "cf_wt_t2", "id"), t3 = CfWidgetR.id(ctx, "cf_wt_t3", "id"), cx = CfWidgetR.id(ctx, "cf_wt_caixa", "id");
        String grande = (alta ? "Alta " : "Baixa ") + quando(prox.getLong(0));
        String fase = alta ? "enchendo" : "vazando";
        String pequeno = fase + " · " + metros(prox.optDouble(2, 0)) + (depois != null && minW >= 180 ? " · depois " + ("alta".equals(depois.getString(1)) ? "alta " : "baixa ") + quando(depois.getLong(0)) : "");
        rv.setTextViewText(t1, titulo);
        rv.setTextViewText(t2, grande);
        rv.setTextViewText(t3, pequeno);
        rv.setTextColor(t2, alta ? 0xFF7FE7D6 : 0xFFF2C45A);
        rv.setOnClickPendingIntent(cx, abrir(ctx, w, lug, "mare"));
        rv.setContentDescription(cx, "Maré" + (nome.length() > 0 ? " em " + nome : "") + ": " + fase + ". Próxima maré " + (alta ? "alta" : "baixa") + " " + quando(prox.getLong(0)) + ", " + metros(prox.optDouble(2, 0)).replace(" m", " metro") + ".");
        return rv;
    }

    static android.widget.RemoteViews alerta(android.content.Context ctx, int w, String lug, org.json.JSONObject D) throws Exception {
        String nome = D == null ? "" : D.optString("lugar", "");
        if (velho(D)) return semDados(ctx, w, lug, "ALERTA DO MAR", D, "semana");
        org.json.JSONArray A = D.optJSONArray("alertas");
        long agora = System.currentTimeMillis();
        org.json.JSONArray esc = null;
        for (int i = 0; A != null && i < A.length(); i++) {
            org.json.JSONArray x = A.getJSONArray(i);
            if (x.getLong(0) <= agora && x.getLong(1) > agora && (esc == null || x.getInt(2) > esc.getInt(2))) esc = x;
        }
        android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), CfWidgetR.id(ctx, "cf_wt_alerta", "layout"));
        int t1 = CfWidgetR.id(ctx, "cf_wt_t1", "id"), t2 = CfWidgetR.id(ctx, "cf_wt_t2", "id"), t3 = CfWidgetR.id(ctx, "cf_wt_t3", "id"), cx = CfWidgetR.id(ctx, "cf_wt_caixa", "id"), ic = CfWidgetR.id(ctx, "cf_wt_ic", "id");
        String titulo, texto;
        int cor;
        if (esc == null) {
            titulo = "Sem alertas";
            texto = "Nada de frente fria, mar grosso ou defeso nos próximos dias" + (nome.length() > 0 ? " em " + nome : "") + ".";
            cor = 0xFF3FD28A;
        } else {
            titulo = esc.getString(3);
            texto = esc.getString(4);
            cor = esc.getInt(2) >= 3 ? 0xFFFF6B6B : esc.getInt(2) == 2 ? 0xFFF2C45A : 0xFF5FD6C2;
        }
        rv.setTextViewText(t1, "ALERTA DO MAR" + (nome.length() > 0 ? " · " + nome.toUpperCase(new java.util.Locale("pt", "BR")) : ""));
        rv.setTextViewText(t2, titulo);
        rv.setTextViewText(t3, texto);
        rv.setTextColor(t2, cor);
        if (ic != 0) rv.setInt(ic, "setColorFilter", cor);
        rv.setOnClickPendingIntent(cx, abrir(ctx, w, lug, "semana"));
        rv.setContentDescription(cx, "Alerta do mar" + (nome.length() > 0 ? " em " + nome : "") + ": " + titulo + ". " + texto);
        return rv;
    }

    static android.widget.RemoteViews conta(android.content.Context ctx, int w, String lug, org.json.JSONObject D) throws Exception {
        String nome = D == null ? "" : D.optString("lugar", "");
        if (velho(D)) return semDados(ctx, w, lug, "HORA BOA", D, "semana");
        org.json.JSONArray J = D.optJSONArray("janelas");
        long agora = System.currentTimeMillis();
        org.json.JSONArray j = null;
        for (int i = 0; J != null && i < J.length(); i++) {
            org.json.JSONArray x = J.getJSONArray(i);
            if (x.getLong(1) > agora) { j = x; break; }
        }
        android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), CfWidgetR.id(ctx, "cf_wt_conta", "layout"));
        int t1 = CfWidgetR.id(ctx, "cf_wt_t1", "id"), t2 = CfWidgetR.id(ctx, "cf_wt_t2", "id"), t3 = CfWidgetR.id(ctx, "cf_wt_t3", "id"), cx = CfWidgetR.id(ctx, "cf_wt_caixa", "id"), cr = CfWidgetR.id(ctx, "cf_wt_cron", "id");
        rv.setTextViewText(t1, "HORA BOA DE PESCA" + (nome.length() > 0 ? " · " + nome.toUpperCase(new java.util.Locale("pt", "BR")) : ""));
        if (j == null) {
            rv.setViewVisibility(cr, android.view.View.GONE);
            rv.setViewVisibility(t2, android.view.View.VISIBLE);
            rv.setTextViewText(t2, "Sem hora boa");
            rv.setTextViewText(t3, "nos próximos dias. Veja a semana no app.");
            rv.setOnClickPendingIntent(cx, abrir(ctx, w, lug, "semana"));
            rv.setContentDescription(cx, "Sem hora boa de pesca nos próximos dias.");
            return rv;
        }
        long ini = j.getLong(0), fim = j.getLong(1);
        boolean agoraBoa = ini <= agora;
        long alvo = agoraBoa ? fim : ini;
        String sub = agoraBoa ? "É agora! Nota " + j.getInt(2) + " · até " + hm(fim) : "Começa " + quando(ini) + " · nota " + j.getInt(2);
        if (android.os.Build.VERSION.SDK_INT >= 24 && alvo - agora < 24L * 3600000L) {
            rv.setViewVisibility(cr, android.view.View.VISIBLE);
            rv.setViewVisibility(t2, android.view.View.GONE);
            rv.setChronometer(cr, android.os.SystemClock.elapsedRealtime() + (alvo - agora), agoraBoa ? "termina em %s" : "faltam %s", true);
            rv.setChronometerCountDown(cr, true);
        } else {
            rv.setViewVisibility(cr, android.view.View.GONE);
            rv.setViewVisibility(t2, android.view.View.VISIBLE);
            rv.setTextViewText(t2, (agoraBoa ? "termina em " : "faltam ") + falta(alvo - agora));
        }
        rv.setTextColor(t2, agoraBoa ? 0xFF3FD28A : 0xFFF2C45A);
        rv.setTextColor(cr, agoraBoa ? 0xFF3FD28A : 0xFFF2C45A);
        rv.setTextViewText(t3, sub);
        rv.setOnClickPendingIntent(cx, abrir(ctx, w, lug, "hora:" + ini));
        rv.setContentDescription(cx, (agoraBoa ? "Hora boa de pesca agora, termina em " : "Próxima hora boa de pesca em ") + falta(alvo - agora).replace("h", " horas e ").replace(" min", " minutos") + ". " + sub + ".");
        return rv;
    }

    static android.widget.RemoteViews radio(android.content.Context ctx, int w) {
        android.widget.RemoteViews rv = new android.widget.RemoteViews(ctx.getPackageName(), CfWidgetR.id(ctx, "cf_wt_radio", "layout"));
        int play = CfWidgetR.id(ctx, "cf_wt_play", "id"), t3 = CfWidgetR.id(ctx, "cf_wt_t3", "id"), cx = CfWidgetR.id(ctx, "cf_wt_caixa", "id");
        boolean toc = CfWidgetR.tocando();
        android.app.PendingIntent b = CfWidgetR.botaoRadio(ctx, 7350);
        rv.setImageViewResource(play, toc ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
        rv.setTextViewText(t3, toc ? "Ao vivo" : "103.1");
        rv.setOnClickPendingIntent(play, b);
        rv.setOnClickPendingIntent(cx, b);
        rv.setContentDescription(play, toc ? "Pausar a rádio Costa Azul FM" : "Tocar a rádio Costa Azul FM 103.1");
        return rv;
    }

    /* próxima hora em que algum widget de texto muda (maré, começo ou fim da hora boa, alerta) */
    public static long proxima(android.content.Context ctx) {
        long agora = System.currentTimeMillis(), prox = Long.MAX_VALUE;
        boolean tem = false;
        for (int i = 0; i < 3; i++) {
            int[] ids = CfWidgetPonte.idsDe(ctx, CLASSES[i]);
            if (ids.length == 0) continue;
            tem = true;
            for (int w : ids) {
                org.json.JSONObject D = CfWidgetPonte.lerDados(ctx, CfWidgetPonte.lugar(ctx, w));
                if (D == null) continue;
                try {
                    String[] ch = {"mares", "janelas", "alertas"};
                    for (String k : ch) {
                        org.json.JSONArray A = D.optJSONArray(k);
                        for (int a = 0; A != null && a < A.length(); a++) {
                            org.json.JSONArray x = A.getJSONArray(a);
                            for (int c = 0; c < ("mares".equals(k) ? 1 : 2); c++) {
                                long t = x.getLong(c) + 1000;
                                if (t > agora && t < prox) prox = t;
                            }
                        }
                    }
                } catch (Throwable e) { }
            }
        }
        if (!tem) return Long.MAX_VALUE;
        /* virada do dia (o "amanhã" vira "hoje") */
        long meiaNoite = inicioDia(agora) + 86400000L + 60000L;
        return Math.min(prox, meiaNoite);
    }
}
