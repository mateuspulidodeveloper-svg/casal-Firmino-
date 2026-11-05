package com.casal.firmino;

/* Serviço em primeiro plano: mantém o Casal Firmino vivo com o app fechado, para os dois celulares
   continuarem se atualizando por Bluetooth / Wi-Fi quando estiverem perto. Mostra uma notificação fixa
   discreta (o Android exige). Também guarda a tela em uso, para que, ao abrir o app de novo, a anterior
   pare e só uma fique rodando. */
public class CfServico extends android.app.Service {
    static Object web = null;
    static Runnable parar = null;

    /* registra a tela nova e devolve o "parar" da anterior (ou null) */
    public static Object trocar(Object novaWeb, Runnable novoParar) {
        Runnable antes = (web != null && web != novaWeb) ? parar : null;
        web = novaWeb; parar = novoParar;
        return antes;
    }

    @Override
    public android.os.IBinder onBind(android.content.Intent it) { return null; }

    @Override
    public int onStartCommand(android.content.Intent it, int flags, int id) {
        try {
            String texto = it == null ? "" : it.getStringExtra("texto");
            if (texto == null || texto.length() == 0) texto = "Atualizando os registros do casal quando os celulares estiverem perto.";
            android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(android.content.Context.NOTIFICATION_SERVICE);
            String cid = "cf_fundo";
            if (android.os.Build.VERSION.SDK_INT >= 26) {
                android.app.NotificationChannel nc = new android.app.NotificationChannel(cid, "Sincronização do casal", android.app.NotificationManager.IMPORTANCE_MIN);
                nc.setShowBadge(false);
                nm.createNotificationChannel(nc);
            }
            android.content.Intent abrir = getPackageManager().getLaunchIntentForPackage(getPackageName());
            if (abrir == null) abrir = new android.content.Intent();
            abrir.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
            int fl = android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0);
            android.app.PendingIntent pi = android.app.PendingIntent.getActivity(this, 4501, abrir, fl);
            android.app.Notification.Builder b = android.os.Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(this, cid) : new android.app.Notification.Builder(this);
            b.setSmallIcon(getApplicationInfo().icon).setContentTitle("Casal Firmino").setContentText(texto).setOngoing(true).setContentIntent(pi);
            if (android.os.Build.VERSION.SDK_INT >= 21) b.setColor(android.graphics.Color.parseColor("#27A190"));
            if (android.os.Build.VERSION.SDK_INT < 26) b.setPriority(android.app.Notification.PRIORITY_MIN);
            android.app.Notification n = b.build();
            boolean foi = false;
            if (android.os.Build.VERSION.SDK_INT >= 29) {
                /* 16 = dispositivo conectado (Bluetooth); 1 = sincronizar dados */
                for (int tipo : new int[]{16 | 1, 16, 1}) {
                    try { startForeground(4502, n, tipo); foi = true; break; } catch (Throwable e) { /* tenta o próximo tipo */ }
                }
            }
            if (!foi) startForeground(4502, n);
        } catch (Throwable e) { /* sem serviço: o app segue funcionando aberto */ }
        return START_STICKY;
    }

    /* Android 15: o tipo "sincronizar dados" tem limite diário; ao acabar, o serviço sai do primeiro plano */
    public void onTimeout(int id, int tipo) { try { stopSelf(); } catch (Throwable e) { /* nada */ } }
}
