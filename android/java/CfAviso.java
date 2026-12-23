package com.casal.firmino;

public class CfAviso extends android.content.BroadcastReceiver {
    static final String PREF = "cf_avisos";
    static final String ACAO = "com.casal.firmino.AVISO";
    static final int BASE = 7300;

    @Override
    public void onReceive(android.content.Context ctx, android.content.Intent it) {
        String a = it == null ? null : it.getAction();
        if (android.content.Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.MY_PACKAGE_REPLACED".equals(a)) {
            reagendar(ctx);
            return;
        }
        if (it != null) mostrar(ctx, it.getStringExtra("titulo"), it.getStringExtra("texto"), it.getIntExtra("nid", 1), it.getStringExtra("acao"), it.getStringExtra("botao"));
    }

    static android.app.PendingIntent pi(android.content.Context ctx, int cod, android.content.Intent it, boolean criar) {
        int fl = (criar ? android.app.PendingIntent.FLAG_UPDATE_CURRENT : android.app.PendingIntent.FLAG_NO_CREATE)
                | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
        return android.app.PendingIntent.getBroadcast(ctx, cod, it, fl);
    }

    static android.content.Intent base(android.content.Context ctx) {
        android.content.Intent it = new android.content.Intent(ctx, CfAviso.class);
        it.setAction(ACAO);
        return it;
    }

    public static String agendar(android.content.Context ctx, String json) {
        try {
            ctx.getSharedPreferences(PREF, 0).edit().putString("lista", json == null ? "[]" : json).apply();
            return reagendar(ctx);
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    public static String reagendar(android.content.Context ctx) {
        try {
            android.content.SharedPreferences sp = ctx.getSharedPreferences(PREF, 0);
            android.app.AlarmManager am = (android.app.AlarmManager) ctx.getSystemService(android.content.Context.ALARM_SERVICE);
            int antes = sp.getInt("qtd", 0);
            for (int i = 0; i < Math.max(antes, 20); i++) {
                android.app.PendingIntent p = pi(ctx, BASE + i, base(ctx), false);
                if (p != null) { am.cancel(p); p.cancel(); }
            }
            org.json.JSONArray arr = new org.json.JSONArray(sp.getString("lista", "[]"));
            long agora = System.currentTimeMillis();
            int n = 0;
            boolean exato = android.os.Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
            for (int i = 0; i < arr.length() && n < 20; i++) {
                org.json.JSONObject o = arr.getJSONObject(i);
                long t = o.optLong("t", 0);
                if (t <= agora) continue;
                android.content.Intent it = base(ctx);
                it.putExtra("titulo", o.optString("titulo", "Casal Firmino"));
                it.putExtra("texto", o.optString("texto", ""));
                it.putExtra("nid", 7400 + (o.optString("id", "" + i).hashCode() & 0xffff));
                if (o.optString("acao", "").length() > 0) { it.putExtra("acao", o.optString("acao", "")); it.putExtra("botao", o.optString("botao", "Abrir")); }
                android.app.PendingIntent p = pi(ctx, BASE + n, it, true);
                if (android.os.Build.VERSION.SDK_INT >= 23) {
                    if (exato) am.setExactAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, t, p);
                    else am.setAndAllowWhileIdle(android.app.AlarmManager.RTC_WAKEUP, t, p);
                } else {
                    am.setExact(android.app.AlarmManager.RTC_WAKEUP, t, p);
                }
                n++;
            }
            sp.edit().putInt("qtd", n).apply();
            return "ok:" + n;
        } catch (Throwable e) {
            return "err:" + e.getMessage();
        }
    }

    static void mostrar(android.content.Context ctx, String titulo, String texto, int nid) { mostrar(ctx, titulo, texto, nid, null, null); }

    static void mostrar(android.content.Context ctx, String titulo, String texto, int nid, String acao, String botao) {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 33 && ctx.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED) return;
            android.app.NotificationManager nm = (android.app.NotificationManager) ctx.getSystemService(android.content.Context.NOTIFICATION_SERVICE);
            String cid = "cf_avisos";
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                android.app.NotificationChannel nc = new android.app.NotificationChannel(cid, "Lembretes de maré e pesca", android.app.NotificationManager.IMPORTANCE_HIGH);
                nc.setDescription("Avisa antes da hora boa para pescar ou pegar isca.");
                nm.createNotificationChannel(nc);
            }
            android.content.Intent abrir = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
            if (abrir == null) abrir = new android.content.Intent();
            abrir.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            android.app.PendingIntent pa = android.app.PendingIntent.getActivity(ctx, 7299, abrir, fl);
            android.app.Notification.Builder b = android.os.Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(ctx, cid) : new android.app.Notification.Builder(ctx);
            b.setSmallIcon(ctx.getApplicationInfo().icon).setContentTitle(titulo == null ? "Casal Firmino" : titulo)
                    .setContentText(texto == null ? "" : texto).setAutoCancel(true).setContentIntent(pa)
                    .setStyle(new android.app.Notification.BigTextStyle().bigText(texto == null ? "" : texto));
            if (android.os.Build.VERSION.SDK_INT >= 21) b.setColor(android.graphics.Color.parseColor("#27A190"));
            if (android.os.Build.VERSION.SDK_INT < 26) b.setPriority(android.app.Notification.PRIORITY_HIGH).setDefaults(android.app.Notification.DEFAULT_ALL);
            if (acao != null && acao.length() > 0) {
                android.content.Intent ia = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
                if (ia != null) {
                    ia.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    ia.putExtra("cf_acao", acao);
                    android.app.PendingIntent pb = android.app.PendingIntent.getActivity(ctx, 7280 + (acao.hashCode() & 0xf), ia, fl);
                    b.addAction(0, botao == null ? "Abrir" : botao, pb);
                }
            }
            nm.notify(nid, b.build());
        } catch (Throwable e) {
        }
    }
}
