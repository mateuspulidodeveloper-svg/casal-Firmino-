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

    /* tipo ou tipo@lugar (outro lugar escolhido no widget) */
    static boolean tipoOk(String t) {
        if (t == null) return false;
        int a = t.indexOf('@');
        String base = a < 0 ? t : t.substring(0, a);
        if (a >= 0 && !t.substring(a + 1).matches("[a-z0-9_]{1,30}")) return false;
        for (String x : TIPOS) if (x.equals(base)) return true;
        return false;
    }

    /* texto para o leitor de tela e áreas de toque de cada quadro: arquivo <ms>.inf */
    public static String info(android.content.Context ctx, String tipo, String t, String info) {
        try {
            if (!tipoOk(tipo)) return "err:tipo";
            long ms = Long.parseLong(t);
            java.io.File d = pasta(ctx, tipo, true);
            if (!d.exists()) d.mkdirs();
            java.io.FileOutputStream fo = new java.io.FileOutputStream(new java.io.File(d, ms + ".inf"));
            fo.write(info.getBytes("UTF-8"));
            fo.close();
            return "ok";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    public static class Quadro {
        public android.graphics.Bitmap bm;
        public String desc = "", zonas = "";
        public long t;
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
            /* guarda o tamanho para o qual os quadros foram desenhados (para saber quando o widget mudou de formato) */
            try {
                String base = tipo.indexOf('@') < 0 ? tipo : tipo.substring(0, tipo.indexOf('@'));
                String tam = "r".equals(base) ? CfWidgetR.tam(ctx) : ctx.getSharedPreferences("cf_widget_s", 0).getInt(base + "_w", 0) + "," + ctx.getSharedPreferences("cf_widget_s", 0).getInt(base + "_h", 0);
                ctx.getSharedPreferences("cf_widget_q", 0).edit().putString(base, tam).apply();
            } catch (Throwable e) { }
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
        Quadro q = escolherQ(ctx, tipo);
        return q == null ? null : q.bm;
    }

    public static Quadro escolherQ(android.content.Context ctx, String tipo) {
        try {
            long[] t = tempos(ctx, tipo);
            if (t.length == 0) return null;
            long agora = System.currentTimeMillis(), esc = -1;
            for (long x : t) if (x <= agora) esc = x;
            if (esc < 0) esc = t[0];
            if (agora - t[t.length - 1] > VELHO) return null;
            java.io.File d = pasta(ctx, tipo, false);
            Quadro q = new Quadro();
            q.t = esc;
            q.bm = android.graphics.BitmapFactory.decodeFile(new java.io.File(d, esc + ".img").getAbsolutePath());
            if (q.bm == null) return null;
            String inf = CfWidgetPonte.ler(new java.io.File(d, esc + ".inf"));
            if (inf != null) {
                int n = inf.indexOf('\n');
                q.desc = n < 0 ? inf : inf.substring(0, n);
                q.zonas = n < 0 ? "" : inf.substring(n + 1).trim();
            }
            return q;
        } catch (Throwable e) {
            return null;
        }
    }

    /* o widget mudou muito de formato desde que os quadros foram desenhados? */
    public static boolean formatoMudou(android.content.Context ctx, String base, int w, int h) {
        try {
            String s = ctx.getSharedPreferences("cf_widget_q", 0).getString(base, "");
            if (s.length() == 0 || w <= 0 || h <= 0) return false;
            String[] p = s.split(",");
            int w0 = Integer.parseInt(p[0]), h0 = Integer.parseInt(p[1]);
            if (w0 <= 0 || h0 <= 0) return false;
            double r0 = (double) h0 / w0, r = (double) h / w;
            return Math.abs(r - r0) / r0 > 0.15;
        } catch (Throwable e) {
            return false;
        }
    }

    /* áreas de toque: "h:0.03,0.16,dia:2026-12-25|..." -> lista de [inicio, fim, acao] */
    public static java.util.ArrayList<Object[]> zonas(String z, char[] dir) {
        java.util.ArrayList<Object[]> out = new java.util.ArrayList<Object[]>();
        try {
            if (z == null || z.length() < 3 || z.charAt(1) != ':') return out;
            dir[0] = z.charAt(0);
            for (String p : z.substring(2).split("\\|")) {
                String[] a = p.split(",", 3);
                if (a.length < 3) continue;
                out.add(new Object[]{Double.parseDouble(a[0]), Double.parseDouble(a[1]), a[2]});
            }
        } catch (Throwable e) {
        }
        return out;
    }

    /* quando a previsão acaba (mais de 12 h depois do último quadro) */
    public static boolean velho(android.content.Context ctx, String tipo) {
        long[] t = tempos(ctx, tipo);
        return t.length > 0 && System.currentTimeMillis() - t[t.length - 1] > VELHO;
    }

    public static void atualizarTodos(android.content.Context ctx) {
        try { CfWidgetR.atualizar(ctx); } catch (Throwable e) { }
        for (String t : CfWidgetS.TIPOS) try { CfWidgetS.atualizar(ctx, t); } catch (Throwable e) { }
        try { CfWidgetT.atualizarTodos(ctx); } catch (Throwable e) { }
        agendar(ctx);
    }

    static java.util.ArrayList<String> pastas(android.content.Context ctx) {
        java.util.ArrayList<String> out = new java.util.ArrayList<String>();
        java.io.File[] l = new java.io.File(ctx.getFilesDir(), "cf_wf").listFiles();
        if (l != null) for (java.io.File f : l) if (f.isDirectory() && !f.getName().endsWith("_novo") && tipoOk(f.getName())) out.add(f.getName());
        return out;
    }

    /* agenda a próxima troca de quadro (o Android pode atrasar um pouco para poupar bateria) */
    public static void agendar(android.content.Context ctx) {
        try {
            long agora = System.currentTimeMillis(), prox = Long.MAX_VALUE;
            for (String tp : pastas(ctx)) for (long x : tempos(ctx, tp)) if (x > agora + 1000 && x < prox) prox = x;
            try { long tx = CfWidgetT.proxima(ctx); if (tx > agora + 1000 && tx < prox) prox = tx; } catch (Throwable e) { }
            try { CfFundo.periodico(ctx); } catch (Throwable e) { }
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
