package com.casal.firmino;

/* Escolher o lugar do widget: "Mesmo lugar do app", Ubatuba ou um ponto salvo.
   Abre ao colocar o widget (Android 11 ou antes) ou ao segurar o widget > Configurar (Android 12 em diante). */
public class CfConfig extends android.app.Activity {

    int wid = android.appwidget.AppWidgetManager.INVALID_APPWIDGET_ID;

    @Override
    protected void onCreate(android.os.Bundle b) {
        super.onCreate(b);
        setResult(RESULT_CANCELED);
        android.os.Bundle ex = getIntent() == null ? null : getIntent().getExtras();
        if (ex != null) wid = ex.getInt(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, wid);
        if (wid == android.appwidget.AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return; }

        final java.util.ArrayList<String> chaves = new java.util.ArrayList<String>();
        final java.util.ArrayList<String> nomes = new java.util.ArrayList<String>();
        try {
            org.json.JSONArray L = new org.json.JSONArray(CfWidgetPonte.lugaresLer(this));
            for (int i = 0; i < L.length(); i++) {
                org.json.JSONObject o = L.getJSONObject(i);
                chaves.add(o.optString("k", ""));
                nomes.add(o.optString("nome", "Lugar"));
            }
        } catch (Throwable e) { }
        if (!chaves.contains("")) { chaves.add(0, ""); nomes.add(0, "Mesmo lugar do app"); }
        String atual = CfWidgetPonte.lugar(this, wid);

        float d = getResources().getDisplayMetrics().density;
        android.widget.LinearLayout raiz = new android.widget.LinearLayout(this);
        raiz.setOrientation(android.widget.LinearLayout.VERTICAL);
        raiz.setBackgroundColor(0xFF0A2733);
        int p = Math.round(18 * d);
        raiz.setPadding(p, p, p, Math.round(8 * d));

        android.widget.TextView tit = new android.widget.TextView(this);
        tit.setText("Previsão de qual lugar?");
        tit.setTextColor(0xFFE8F4F2);
        tit.setTextSize(20);
        tit.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        raiz.addView(tit);

        android.widget.TextView sub = new android.widget.TextView(this);
        sub.setText("Os pontos aparecem aqui depois de salvos no app. Um lugar diferente do app é baixado sozinho quando houver internet.");
        sub.setTextColor(0xFF9FC7C1);
        sub.setTextSize(13);
        sub.setPadding(0, Math.round(4 * d), 0, Math.round(10 * d));
        raiz.addView(sub);

        android.widget.ListView lv = new android.widget.ListView(this);
        final String[] arr = nomes.toArray(new String[0]);
        lv.setAdapter(new android.widget.ArrayAdapter<String>(this, android.R.layout.simple_list_item_single_choice, arr) {
            @Override
            public android.view.View getView(int pos, android.view.View v, android.view.ViewGroup g) {
                android.view.View r = super.getView(pos, v, g);
                if (r instanceof android.widget.TextView) ((android.widget.TextView) r).setTextColor(0xFFE8F4F2);
                return r;
            }
        });
        lv.setChoiceMode(android.widget.ListView.CHOICE_MODE_SINGLE);
        int ix = Math.max(0, chaves.indexOf(atual));
        lv.setItemChecked(ix, true);
        lv.setOnItemClickListener(new android.widget.AdapterView.OnItemClickListener() {
            public void onItemClick(android.widget.AdapterView<?> a, android.view.View v, int pos, long id) {
                escolher(chaves.get(pos));
            }
        });
        raiz.addView(lv, new android.widget.LinearLayout.LayoutParams(-1, 0, 1f));
        setContentView(raiz);
    }

    void escolher(String k) {
        CfWidgetPonte.salvarLugar(this, wid, k);
        android.content.Intent r = new android.content.Intent();
        r.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, wid);
        setResult(RESULT_OK, r);
        try { CfQuadros.atualizarTodos(getApplicationContext()); } catch (Throwable e) { }
        if (k.length() > 0) try { CfFundo.agendar(getApplicationContext(), "lugares"); } catch (Throwable e) { }
        finish();
    }
}
