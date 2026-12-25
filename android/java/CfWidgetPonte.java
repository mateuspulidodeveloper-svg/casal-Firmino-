package com.casal.firmino;

/* Ponte dos widgets: o que o app (ou a previsão baixada sozinha, em CfFundo) manda e lê.
   Guarda o lugar escolhido para cada widget, os dados dos widgets de texto, a lista de lugares e o HTML do app. */
public class CfWidgetPonte {

    static final String PREF = "cf_widget_l";

    static java.io.File pastaDados(android.content.Context ctx) {
        java.io.File d = new java.io.File(ctx.getFilesDir(), "cf_wd");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    static boolean chaveOk(String k) {
        return k != null && k.matches("[a-z0-9_]{0,30}");
    }

    static String ler(java.io.File f) {
        try {
            if (!f.exists()) return null;
            java.io.FileInputStream in = new java.io.FileInputStream(f);
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            byte[] b = new byte[16384];
            int n;
            while ((n = in.read(b)) > 0) out.write(b, 0, n);
            in.close();
            return new String(out.toByteArray(), "UTF-8");
        } catch (Throwable e) {
            return null;
        }
    }

    static boolean gravar(java.io.File f, String s) {
        try {
            java.io.File tmp = new java.io.File(f.getParentFile(), f.getName() + ".tmp");
            java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
            fo.write(s.getBytes("UTF-8"));
            fo.close();
            return tmp.renameTo(f);
        } catch (Throwable e) {
            return false;
        }
    }

    /* ---------- lugar de cada widget ("" = o mesmo lugar do app) ---------- */
    public static String lugar(android.content.Context ctx, int id) {
        String k = ctx.getSharedPreferences(PREF, 0).getString("w" + id, "");
        return chaveOk(k) ? k : "";
    }

    public static void salvarLugar(android.content.Context ctx, int id, String k) {
        if (!chaveOk(k)) k = "";
        ctx.getSharedPreferences(PREF, 0).edit().putString("w" + id, k).apply();
    }

    public static String pasta(String tipo, String lug) {
        return lug == null || lug.length() == 0 ? tipo : tipo + "@" + lug;
    }

    /* ---------- pedidos: o que desenhar. {"r":{"w":..,"h":..,"lug":["",...]}, ..., "_txt":{"w":0,"lug":[...]}} ---------- */
    static int[] idsDe(android.content.Context ctx, Class<?> c) {
        try {
            int[] r = android.appwidget.AppWidgetManager.getInstance(ctx).getAppWidgetIds(new android.content.ComponentName(ctx, c));
            return r == null ? new int[0] : r;
        } catch (Throwable e) {
            return new int[0];
        }
    }

    static String lugs(android.content.Context ctx, int[] ids) {
        java.util.LinkedHashSet<String> s = new java.util.LinkedHashSet<String>();
        for (int id : ids) s.add(lugar(ctx, id));
        StringBuilder sb = new StringBuilder("[");
        for (String k : s) { if (sb.length() > 1) sb.append(","); sb.append("\"").append(k).append("\""); }
        return sb.append("]").toString();
    }

    public static String pedidos(android.content.Context ctx) {
        StringBuilder sb = new StringBuilder("{");
        try {
            String tams = CfWidgetS.tams(ctx);
            for (String p : tams.split(";")) {
                String[] kv = p.split("=");
                if (kv.length != 2) continue;
                String[] wh = kv[1].split(",");
                int w = Integer.parseInt(wh[0]), h = Integer.parseInt(wh[1]);
                if (w <= 0) continue;
                int[] ids = "r".equals(kv[0]) ? idsDe(ctx, CfWidgetR.class) : idsDe(ctx, CfWidgetS.classe(kv[0]));
                if (ids.length == 0) continue;
                if (sb.length() > 1) sb.append(",");
                sb.append("\"").append(kv[0]).append("\":{\"w\":").append(w).append(",\"h\":").append(h).append(",\"lug\":").append(lugs(ctx, ids)).append("}");
            }
            java.util.ArrayList<Integer> tx = new java.util.ArrayList<Integer>();
            for (Class<?> c : CfWidgetT.CLASSES) for (int id : idsDe(ctx, c)) tx.add(id);
            if (!tx.isEmpty()) {
                int[] a = new int[tx.size()];
                for (int i = 0; i < a.length; i++) a[i] = tx.get(i);
                if (sb.length() > 1) sb.append(",");
                sb.append("\"_txt\":{\"w\":0,\"h\":0,\"lug\":").append(lugs(ctx, a)).append("}");
            }
        } catch (Throwable e) {
        }
        return sb.append("}").toString();
    }

    public static boolean temWidgets(android.content.Context ctx) {
        if (idsDe(ctx, CfWidgetR.class).length > 0) return true;
        for (String t : CfWidgetS.TIPOS) if (idsDe(ctx, CfWidgetS.classe(t)).length > 0) return true;
        for (Class<?> c : CfWidgetT.CLASSES) if (idsDe(ctx, c).length > 0) return true;
        return false;
    }

    /* lugares que algum widget usa e que não são o lugar do app, com coordenadas: [{"k":..,"nome":..,"lat":..,"lon":..}] */
    public static String lugaresPendentes(android.content.Context ctx) {
        java.util.LinkedHashSet<String> ks = new java.util.LinkedHashSet<String>();
        java.util.ArrayList<Class<?>> cs = new java.util.ArrayList<Class<?>>();
        cs.add(CfWidgetR.class);
        for (String t : CfWidgetS.TIPOS) cs.add(CfWidgetS.classe(t));
        for (Class<?> c : CfWidgetT.CLASSES) cs.add(c);
        for (Class<?> c : cs) for (int id : idsDe(ctx, c)) { String k = lugar(ctx, id); if (k.length() > 0) ks.add(k); }
        StringBuilder sb = new StringBuilder("[");
        try {
            String s = ler(new java.io.File(pastaDados(ctx), "lugares.json"));
            org.json.JSONArray L = s == null ? new org.json.JSONArray() : new org.json.JSONArray(s);
            for (int i = 0; i < L.length(); i++) {
                org.json.JSONObject o = L.getJSONObject(i);
                if (!ks.contains(o.optString("k")) || !o.has("lat")) continue;
                if (sb.length() > 1) sb.append(",");
                sb.append(o.toString());
            }
        } catch (Throwable e) {
        }
        return sb.append("]").toString();
    }

    /* ---------- dados dos widgets de texto e lista de lugares ---------- */
    public static String dados(android.content.Context ctx, String lug, String json) {
        if (!chaveOk(lug)) return "err:lugar";
        if (!gravar(new java.io.File(pastaDados(ctx), (lug.length() == 0 ? "_app" : lug) + ".json"), json)) return "err:gravar";
        try { CfWidgetT.atualizarTodos(ctx); } catch (Throwable e) { }
        return "ok";
    }

    public static org.json.JSONObject lerDados(android.content.Context ctx, String lug) {
        try {
            String s = ler(new java.io.File(pastaDados(ctx), (lug == null || lug.length() == 0 ? "_app" : lug) + ".json"));
            return s == null ? null : new org.json.JSONObject(s);
        } catch (Throwable e) {
            return null;
        }
    }

    public static String lugares(android.content.Context ctx, String json) {
        return gravar(new java.io.File(pastaDados(ctx), "lugares.json"), json) ? "ok" : "err";
    }

    public static String lugaresLer(android.content.Context ctx) {
        String s = ler(new java.io.File(pastaDados(ctx), "lugares.json"));
        return s == null ? "[]" : s;
    }

    /* raio dos cantos dos widgets do próprio celular (Android 12 em diante), em dp */
    public static String raio(android.content.Context ctx) {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                int id = ctx.getResources().getIdentifier("system_app_widget_background_radius", "dimen", "android");
                if (id != 0) return String.valueOf(Math.round(ctx.getResources().getDimension(id) / ctx.getResources().getDisplayMetrics().density));
            }
        } catch (Throwable e) {
        }
        return "16";
    }

    /* imagens de reserva (quando não há quadros): cf_widget.png e cf_ws_<tipo>.png */
    public static String salvarPng(android.content.Context ctx, String nome, String base64) {
        try {
            if (!nome.matches("cf_widget|cf_ws_(hoje|semana|melhor)")) return "err:nome";
            byte[] png = android.util.Base64.decode(base64, android.util.Base64.DEFAULT);
            java.io.File tmp = new java.io.File(ctx.getFilesDir(), nome + ".tmp");
            java.io.FileOutputStream fo = new java.io.FileOutputStream(tmp);
            fo.write(png);
            fo.close();
            tmp.renameTo(new java.io.File(ctx.getFilesDir(), nome + ".png"));
            return "ok";
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    /* o HTML do app fica salvo para a previsão ser baixada e desenhada sem abrir o app (CfFundo) */
    public static void salvarHtml(final android.content.Context ctx, final String html) {
        new Thread(new Runnable() {
            public void run() {
                try {
                    android.content.SharedPreferences sp = ctx.getSharedPreferences(PREF, 0);
                    String marca = html.length() + ":" + html.hashCode();
                    java.io.File f = new java.io.File(ctx.getFilesDir(), "cf_app.html");
                    if (marca.equals(sp.getString("html", "")) && f.exists()) return;
                    if (gravar(f, html)) sp.edit().putString("html", marca).apply();
                } catch (Throwable e) {
                }
            }
        }).start();
    }

    public static String fundoAgendar(android.content.Context ctx, String modo) {
        try { CfFundo.agendar(ctx, modo); return "ok"; } catch (Throwable e) { return "err:" + e.getMessage(); }
    }
}
