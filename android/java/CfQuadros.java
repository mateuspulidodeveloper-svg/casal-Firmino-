package com.casal.firmino;

/* Quadros dos widgets: o app desenha com antecedência a imagem de cada widget para as próximas horas e dias
   (a previsão já baixada cobre 7 dias). Aqui o Android escolhe o quadro da hora atual e agenda a próxima troca,
   para o widget continuar certo mesmo sem abrir o app. Tipos: r (mar de hoje + rádio), hoje, semana, melhor. */
public class CfQuadros {

    public static final String TICK = "com.casal.firmino.WIDGET_TICK";
    static final String[] TIPOS = {"r", "hoje", "semana", "melhor"};
    static final long VELHO = 12L * 3600L * 1000L;

    static java.io.File pasta(android.content.Context ctx, String tipo, boolean novo) {
        return new java.io.File(new java.io.File(ctx.getFilesDir(), "cf_wf"), tipo + (novo ? "_novo" : ""));
    }

    static boolean tipoOk(String t) {
        for (String x : TIPOS) if (x.equals(t)) return true;
        return false;
    }

    static void apagar(java.io.File d) {
        if (d == null || !d.exists()) return;
        java.io.File[] l = d.listFiles();
        if (l != null) for (java.io.File f : l) f.delete();
        d.delete();
    }

    public static String ini(android.content.Context ctx, String tipo) {
        if (!tipoOk(tipo)) return "err:tipo";
        java.io.File d = pasta(ctx, tipo, true);
        apagar(d);
        return d.mkdirs() ? "ok" : "err:pasta";
    }

    public static String quadro(android.content.Context ctx, String tipo, String t, String base64) {
        try {
            if (!tipoOk(tipo)) return "err:tipo";
            long ms = Long.parseLong(t);
            byte[] img = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
            java.io.File d = pasta(ctx, tipo, true);
            if (!d.exists()) d.mkdirs();
            java.io.FileOutputStream fo = new java.io.FileOutputStream(new java.io.File(d, ms + ".img"));
            fo.write(img);
            fo.close();
            return "ok";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    public static String fim(android.content.Context ctx, String tipo) {
        try {
            if (!tipoOk(tipo)) return "err:tipo";
            java.io.File novo = pasta(ctx, tipo, true), atual = pasta(ctx, tipo, false);
            java.io.File[] l = novo.listFiles();
            if (l == null || l.length == 0) return "err:vazio";
            apagar(atual);
            if (!novo.renameTo(atual)) return "err:renomear";
            atualizarTodos(ctx);
            return "ok:" + l.length;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    static long[] tempos(android.content.Context ctx, String tipo) {
        java.io.File[] l = pasta(ctx, tipo, false).listFiles();
        if (l == null) return new long[0];
        long[] t = new long[l.length];
        int n = 0;
        for (java.io.File f : l) {
            String s = f.getName();
            if (!s.endsWith(".img")) continue;
            try { t[n++] = Long.parseLong(s.substring(0, s.length() - 4)); } catch (Exception e) { }
        }
        long[] o = new long[n];
        System.arraycopy(t, 0, o, 0, n);
        java.util.Arrays.sort(o);
        return o;
    }

    /* imagem do quadro da hora atual, ou null se não há quadros ou a previsão ficou velha demais */
    public static android.graphics.Bitmap escolher(android.content.Context ctx, String tipo) {
        try {
            long[] t = tempos(ctx, tipo);
            if (t.length == 0) return null;
            long agora = System.currentTimeMillis(), esc = -1;
            for (long x : t) if (x <= agora) esc = x;
            if (esc < 0) esc = t[0];
            if (agora - t[t.length - 1] > VELHO) return null;
            java.io.File f = new java.io.File(pasta(ctx, tipo, false), esc + ".img");
            return android.graphics.BitmapFactory.decodeFile(f.getAbsolutePath());
        } catch (Throwable e) {
            return null;
        }
    }

    /* quando a previsão acaba (mais de 12 h depois do último quadro) */
    public static boolean velho(android.content.Context ctx, String tipo) {
        long[] t = tempos(ctx, tipo);
        return t.length > 0 && System.currentTimeMillis() - t[t.length - 1] > VELHO;
    }

    public static void atualizarTodos(android.content.Context ctx) {
        try { CfWidgetR.atualizar(ctx); } catch (Throwable e) { }
        for (String t : CfWidgetS.TIPOS) try { CfWidgetS.atualizar(ctx, t); } catch (Throwable e) { }
        agendar(ctx);
    }

    /* agenda a próxima troca de quadro (o Android pode atrasar um pouco para poupar bateria) */
    public static void agendar(android.content.Context ctx) {
        try {
            long agora = System.currentTimeMillis(), prox = Long.MAX_VALUE;
            for (String tp : TIPOS) for (long x : tempos(ctx, tp)) if (x > agora + 1000 && x < prox) prox = x;
            android.app.AlarmManager am = (android.app.AlarmManager) ctx.getSystemService(android.content.Context.ALARM_SERVICE);
            android.content.Intent it = new android.content.Intent(ctx, CfWidgetS.Semana.class).setAction(TICK);
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            android.app.PendingIntent pi = android.app.PendingIntent.getBroadcast(ctx, 7320, it, fl);
            if (am == null) return;
            if (prox == Long.MAX_VALUE) { am.cancel(pi); return; }
            if (android.os.Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(android.app.AlarmManager.RTC, prox + 5000, pi);
            else am.set(android.app.AlarmManager.RTC, prox + 5000, pi);
        } catch (Throwable e) {
        }
    }
}
