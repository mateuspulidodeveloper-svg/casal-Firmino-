/* Extras 9: tábua da foz, pescaria falada, medida mínima e defeso ao salvar o peixe, calendário de safras,
   aviso de mudança do vento no mar, maré seca, ponto secreto com código, checklist por alvo e lixo recolhido. */
var Extras9 = (function(){
  function num(x){ return typeof x === "number" && isFinite(x); }
  function ls(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function nrm(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\(.*?\)/g, "").trim(); }
  var DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function p2(n){ return (n < 10 ? "0" : "") + n; }
  function hmT(ms){ var d = new Date(ms); return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  function diaT(ms){ var d = new Date(ms), h = new Date(); h.setHours(0, 0, 0, 0); var dd = Math.round((new Date(ms).setHours(0, 0, 0, 0) - h.getTime()) / 86400000); return dd === 0 ? "hoje" : dd === 1 ? "amanhã" : DIAS[d.getDay()]; }
  function folha(id, titulo, corpo){
    if(!$(id)){
      var o = document.createElement("div"); o.className = "cfo z2"; o.id = "fo" + id; document.body.appendChild(o);
      o.addEventListener("click", function(){ closeSheet(id); });
      var s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = id;
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'></div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body fx-body'></div>";
      document.body.appendChild(s);
      s.querySelector("[data-close]").addEventListener("click", function(){ closeSheet(id); });
    }
    var sh = $(id); sh.querySelector(".title").textContent = titulo; var b = sh.querySelector(".sheet-body"); b.innerHTML = corpo; b.scrollTop = 0; openSheet(id); return b;
  }

  /* altura do Sol (graus) */
  function altSol(ms, la, lo){
    var RAD = Math.PI / 180, d = (ms - Date.UTC(2000, 0, 1, 12)) / 86400000;
    var g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d, L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD, e = (23.439 - 0.00000036 * d) * RAD;
    var ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
    var H = ((280.46061837 + 360.98564736629 * d + lo) * RAD) - ra, f = la * RAD;
    return Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)) / RAD;
  }

  /* 11. tábua da foz */
  function janelasFoz(L, horas){
    var mares = []; try{ mares = CFPrev.mares() || []; }catch(e){}
    if(!mares.length) return [];
    var ini = Date.now(), fim = ini + (horas || 48) * 3600000, passo = 20 * 60000, pts = [];
    for(var t = ini; t <= fim; t += passo){
      var ult = null, prox = null;
      for(var k = 0; k < mares.length; k++){ if(mares[k].t <= t) ult = mares[k]; else { prox = mares[k]; break; } }
      if(!ult || !prox) continue;
      var vaz = ult.tipo === "alta", frac = (t - ult.t) / (prox.t - ult.t), h = altSol(t, L.la, L.lo);
      var s = vaz ? 2 : 1;
      if(frac > 0.15 && frac < 0.7) s += 1;
      if(h < 10 && h > -14) s += 1.5; else if(h <= -14) s += 0.7;
      pts.push({ t: t, s: s, vaz: vaz, luz: h < 10 && h > -14 ? (h > -1 && new Date(t).getHours() < 12 ? "amanhecer" : h > -1 ? "entardecer" : new Date(t).getHours() < 12 ? "amanhecer" : "entardecer") : h <= -14 ? "noite" : "dia" });
    }
    var jan = [], cur = null;
    pts.forEach(function(p){
      if(p.s >= 3.5){ if(cur && p.t - cur.fim <= passo){ cur.fim = p.t; cur.s = Math.max(cur.s, p.s); if(cur.luz.indexOf(p.luz) < 0) cur.luz.push(p.luz); } else { cur = { ini: p.t, fim: p.t, s: p.s, vaz: p.vaz, luz: [p.luz] }; jan.push(cur); } }
      else cur = null;
    });
    return jan.filter(function(j){ return j.fim - j.ini >= 40 * 60000; }).sort(function(a, b){ return b.s - a.s || a.ini - b.ini; }).slice(0, 3).sort(function(a, b){ return a.ini - b.ini; });
  }
  function aguaRio(L){
    try{
      if(!CF.agua || !CF.agua._A.dados) return null;
      var i = -1; PRAIAS_AGUA.forEach(function(P, k){ if(P.id === L.praia) i = k; }); if(i < 0) return null;
      var x = CF.agua.avaliar(i, Date.now()); if(!x) return null;
      return x.R >= 45 ? "O rio está descendo com bastante água de chuva (" + Math.round(x.c48) + " mm na serra em 48 h). Água barrenta na boca: o robalo encosta na beira da mancha. Use isca de cheiro (camarão vivo, sardinha)."
        : x.R >= 20 ? "O rio tem um pouco de água de chuva: a boca fica meio turva, bom para robalo e carapeba."
        : "Pouca chuva na serra: o rio está baixo e a água limpa. Pesque com linha mais fina e capriche no silêncio.";
    }catch(e){ return null; }
  }
  function tabuaFozHtml(L){
    var J = janelasFoz(L, 48), h = "<div class='fl-sec'>Tábua da foz · próximas 48 h</div>";
    if(!J.length) h += "<p class='fx-nota'>Sem dados de maré agora. Atualize a previsão na tela inicial.</p>";
    else h += "<div class='e9-tf'>" + J.map(function(j){ return "<div><b>" + diaT(j.ini) + " " + hmT(j.ini) + "–" + hmT(j.fim + 20 * 60000) + "</b><span>" + (j.vaz ? "maré vazando" : "maré enchendo") + " · " + j.luz.join(" e ") + "</span></div>"; }).join("") + "</div>";
    var ar = aguaRio(L); if(ar) h += "<p class='e9-rio'>" + I("drop", "i-xs") + esc(ar) + "</p>";
    h += "<p class='fx-nota'>Na vazante a água do rio sai e leva camarão e peixinho para a boca: os predadores esperam ali. Na enchente o peixe entra no rio. Pouca luz (amanhecer, fim de tarde e noite) ajuda muito.</p>";
    return h;
  }
  function abrirTabuaFoz(){
    var fz = CF.conquistas ? CF.conquistas.lugares().filter(function(L){ return L.tipo === "foz"; }) : [], h = "";
    if(!fz.length){ folha("sheetE9", "Tábua da foz", "<p class='fx-nota'>Sem dados das fozes.</p>"); return; }
    var ar = aguaRio(fz[0]);
    h += "<p class='fx-nota'>Melhores horas para pescar na boca dos rios nas próximas 48 h, juntando a maré (vazante é a melhor) e a luz.</p>";
    h += fz.map(function(L){ var J = janelasFoz(L, 48), j = J[0]; var a = aguaRio(L); return "<button class='e9-fz' data-e9f='" + L.id + "'><b>" + esc(L.n.replace(/^Foz do /, "")) + "</b><span>" + (j ? diaT(j.ini) + " " + hmT(j.ini) + "–" + hmT(j.fim + 20 * 60000) + " · " + (j.vaz ? "vazante" : "enchente") : "sem janela boa") + "</span><em>" + (a ? (a.indexOf("bastante") > 0 ? "rio cheio" : a.indexOf("pouco") > 0 ? "rio meio turvo" : "rio baixo") : "") + "</em>" + I("right", "i-xs") + "</button>"; }).join("");
    var b = folha("sheetE9", "Tábua da foz", h);
    b.onclick = function(e){ var x = e.target.closest("[data-e9f]"); if(x){ closeSheet("sheetE9"); setTimeout(function(){ CF.conquistas.ficha(x.getAttribute("data-e9f")); }, 200); } };
    void ar;
  }

  /* 12. pescaria falada */
  var NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, vinte: 20, trinta: 30 };
  var ISCAS = ["camarao", "sardinha", "lula", "tatui", "corrupto", "minhoca", "marisco", "mexilhao", "manjuba", "caranguejo", "siri", "artificial", "jig", "shad", "colher", "zangarilho", "pao", "massa"];
  function interpretar(texto){
    var t = " " + nrm(texto).replace(/[.,;!?]/g, " ").replace(/\s+/g, " ") + " ", pal = t.trim().split(" ");
    var nomes = [];
    CFPeixes.lista.forEach(function(p){ [p.nome].concat(String(p.outros || "").split(",")).forEach(function(n){ n = nrm(n); if(n.length >= 3) nomes.push({ n: n, p: p }); }); });
    nomes.sort(function(a, b){ return b.n.length - a.n.length; });
    var usados = {}, caps = [];
    nomes.forEach(function(x){
      var re = new RegExp("(?:^|\\s)" + x.n.replace(/[-/]/g, "[- ]?") + "(?:s|es)?(?=\\s)", "g"), m;
      while((m = re.exec(t))){
        var pos = m.index; if(usados[pos]) continue; usados[pos] = 1;
        var antes = t.slice(0, pos).trim().split(" ").slice(-2), q = 1;
        antes.forEach(function(w){ if(NUM[w]) q = NUM[w]; else if(/^\d+$/.test(w) && +w < 200) q = +w; });
        var depois = t.slice(pos + m[0].length, pos + m[0].length + 40), tam = null, peso = null, mt = depois.match(/(\d+[.,]?\d*)\s*(cm|centimetros?)/), mp = depois.match(/(\d+[.,]?\d*)\s*(kg|quilos?|kilos?)/);
        if(mt) tam = parseFloat(mt[1].replace(",", ".")); if(mp) peso = parseFloat(mp[1].replace(",", "."));
        var ja = caps.filter(function(c){ return c.pid === x.p.id; })[0];
        if(ja) ja.qtd += q; else caps.push({ cid: newId("c"), esp: x.p.nome, pid: x.p.id, qtd: q, tam: tam, peso: peso, solto: false, isca: "", hora: hm(new Date()), obs: "", fotos: [] });
      }
    });
    var solto = /\b(soltei|solto|soltamos|devolvi|devolvemos)\b/.test(t);
    if(solto) caps.forEach(function(c){ c.solto = true; });
    var isc = ISCAS.filter(function(i){ return t.indexOf(" " + i) >= 0; }).map(function(i){ return i === "camarao" ? "camarão" : i === "tatui" ? "tatuí" : i === "mexilhao" ? "mexilhão" : i === "pao" ? "pão" : i; });
    if(isc.length) caps.forEach(function(c){ c.isca = isc[0]; });
    var lugar = null;
    if(CF.conquistas){
      var best = 0;
      CF.conquistas.lugares().forEach(function(L){
        var nome = nrm(L.n.replace(/^Foz do /, "").replace(/^Rio /, "").split(" e ")[0].split(" (")[0]), chave = nome.split(" ").filter(function(w){ return w.length > 3 && ["praia", "ilha", "costao", "ponta"].indexOf(w) < 0; });
        var ok = chave.length && chave.every(function(w){ return t.indexOf(w) >= 0; }); if(!ok) return;
        var sc = chave.join(" ").length + (L.tipo === "foz" && /\b(foz|boca|barra|rio)\b/.test(t) ? 5 : 0) + (L.tipo === "praia" && /\bpraia\b/.test(t) ? 3 : 0);
        if(sc > best){ best = sc; lugar = L; }
      });
    }
    return { caps: caps, iscas: isc.join(", "), lugar: lugar, solto: solto };
  }
  function aplicarVoz(texto){
    texto = String(texto || "").trim(); if(!texto){ toast("Não entendi. Tente de novo falando devagar."); return; }
    var r = interpretar(texto), pre = { capturas: r.caps, iscas: r.iscas, obs: "Registrado falando: \"" + texto + "\"" };
    if(r.lugar){ pre.lat = r.lugar.la; pre.lon = r.lugar.lo; pre.local = r.lugar.n.split(" e ")[0]; }
    try{ openForm(null, pre); }catch(e){ return; }
    if(!r.lugar) setTimeout(function(){ try{ gpsToForm(true); }catch(e){} }, 300);
    var n = 0; r.caps.forEach(function(c){ n += c.qtd; });
    toast((n ? n + " peixe" + (n > 1 ? "s" : "") + " (" + r.caps.map(function(c){ return c.qtd + " " + c.esp.toLowerCase(); }).join(", ") + ")" : "Nenhum peixe reconhecido") + (r.lugar ? " em " + r.lugar.n.split(" e ")[0] : "") + ". Confira e salve.");
  }
  function ouvir(){
    CF.vozRes = function(t){ aplicarVoz(t); };
    CF.vozErro = function(){ digitar(); };
    var dica = "Ex.: dois robalos de 45 cm com camarão na foz do Indaiá";
    if(APP && APP.ouvirVoz){ var r = ""; try{ r = APP.ouvirVoz(dica); }catch(e){ r = "err"; } if(r === "ok") return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(SR){ try{ var s = new SR(); s.lang = "pt-BR"; s.interimResults = false; s.onresult = function(e){ aplicarVoz(e.results[0][0].transcript); }; s.onerror = function(){ digitar(); }; s.start(); toast("Pode falar…"); return; }catch(e){} }
    digitar();
  }
  function digitar(){ ask("Escreva a pescaria do jeito que falaria. " + "Ex.: dois robalos de 45 cm com camarão na foz do Indaiá", function(v){ aplicarVoz(v); }, { input: true, yes: "Registrar", no: "Cancelar" }); }

  /* 13. medida mínima e defeso ao salvar o peixe */
  var liberado = null;
  function minimoCm(txt){ var ns = String(txt || "").match(/\d+/g); return ns ? Math.max.apply(null, ns.map(Number)) : null; }
  function checarPeixe(){
    try{
      if(!C) return null;
      var dig = $("cEsp").value.trim(), a = CFPeixes.achar(C.esp || dig, C.pid); if(!a) return null;
      var lg = LEGAL_PEIXES[a.id]; if(!lg) return null;
      var tam = parseFloat(String($("cTam").value).replace(",", ".")), mes = new Date().getMonth() + 1;
      if(lg.n === "proibido") return "A pesca de " + a.nome.toLowerCase() + " é proibida. " + (lg.obs || "") + " Marque como solto.";
      if(lg.n === "ameacado") return a.nome + " é espécie ameaçada: a captura é proibida. Solte o peixe.";
      if(lg.meses && lg.meses.indexOf(mes) >= 0) return a.nome + " está em defeso neste mês. " + (lg.obs || "");
      var mn = lg.min ? minimoCm(lg.min) : null;
      if(mn && isFinite(tam) && tam > 0 && tam < mn) return a.nome + " de " + fmtNum(tam, 0) + " cm está abaixo da medida mínima (" + lg.min + "). O certo é soltar.";
      return null;
    }catch(e){ return null; }
  }
  function ligarMedida(){
    var b = $("cSave"); if(!b || b._e9) return; b._e9 = 1;
    b.addEventListener("click", function(ev){
      if(liberado && liberado === C){ liberado = null; return; }
      if($("cSolto").checked) return;
      var msg = checarPeixe(); if(!msg) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      var c0 = C;
      ask(msg, function(){ $("cSolto").checked = true; liberado = c0; b.click(); }, { yes: "Marcar como solto", no: "Salvar assim", onNo: function(){ liberado = c0; setTimeout(function(){ b.click(); }, 30); } });
    }, true);
  }

  /* 15. calendário de safras */
  function especies(){ try{ return CFPrev.species() || []; }catch(e){ return []; } }
  function inicioSafra(sp, m){ return sp.meses.indexOf(m) >= 0 && sp.meses.indexOf((m + 11) % 12) < 0; }
  function abrirSafras(){
    var S = especies(), mAt = new Date().getMonth();
    var h = "<div class='e9-cal'><div class='e9-cr cab'><span></span>" + MESES.map(function(m, i){ return "<i class='" + (i === mAt ? "at" : "") + "'>" + m.charAt(0).toUpperCase() + "</i>"; }).join("") + "</div>";
    S.forEach(function(sp){ h += "<div class='e9-cr'><span>" + esc(sp.nome.split(" / ")[0]) + "</span>" + MESES.map(function(m, i){ var c = sp.meses.indexOf(i) >= 0 ? "b" : (sp.ruins || []).indexOf(i) >= 0 ? "r" : "m"; return "<i class='" + c + (i === mAt ? " at" : "") + "'></i>"; }).join("") + "</div>"; });
    h += "</div><div class='e9-leg'><span><i class='b'></i>safra</span><span><i class='m'></i>dá, mas menos</span><span><i class='r'></i>fraco</span></div>";
    var ent = S.filter(function(sp){ return inicioSafra(sp, mAt); }), prox = S.filter(function(sp){ return inicioSafra(sp, (mAt + 1) % 12); });
    if(ent.length) h += "<div class='fx-box ok'><b>" + I("sparkle") + "Começou a safra</b><p>" + ent.map(function(s){ return s.nome.split(" / ")[0]; }).join(", ") + "</p></div>";
    if(prox.length) h += "<div class='fx-box'><b>" + I("calendar") + "No mês que vem</b><p>" + prox.map(function(s){ return s.nome.split(" / ")[0]; }).join(", ") + "</p></div>";
    var on = ls("cf_safra_av", true) !== false;
    h += "<div class='set-row'><div>Avisar quando começar uma safra</div><label class='switch'><input type='checkbox' id='e9SafraAv'" + (on ? " checked" : "") + "><i></i></label></div>";
    h += "<p class='fx-nota'>Épocas aproximadas para Ubatuba, das fichas dos peixes do app. Variam de um ano para outro com a temperatura da água.</p>";
    var b = folha("sheetE9", "Calendário de safras", h);
    var sw = $("e9SafraAv"); if(sw) sw.onchange = function(){ lsSet("cf_safra_av", this.checked); try{ agendarAvisos(true); }catch(e){} };
    void b;
  }
  function avisosSafra(){
    if(ls("cf_safra_av", true) === false) return [];
    var S = especies(), out = [], agora = new Date();
    for(var k = 0; k <= 2; k++){
      var d = new Date(agora.getFullYear(), agora.getMonth() + k, 1, 8, 37, 0, 0); if(d.getTime() <= Date.now() + 60000) continue;
      var m = d.getMonth(), ent = S.filter(function(sp){ return inicioSafra(sp, m); });
      if(ent.length) out.push({ id: "safra" + d.getTime(), t: d.getTime(), titulo: "Começou a safra", texto: ent.map(function(s){ return s.nome.split(" / ")[0]; }).join(", ") + ": veja no app as iscas e os lugares." });
    }
    return out;
  }

  /* 16. vento mudando durante a saída */
  function avisosVento(){
    try{
      var p = cfg.plano || {}; if(!p.ativo || !p.volta || !CF.marVivo || !CF.marVivo.amostra) return [];
      var pl = CFPrev.place(), mv = CF.marVivo, ini = Math.max(Date.now(), p.ini || Date.now()), v0 = mv.amostra("vento", pl.lat, pl.lon, mv.posTempoEm(ini));
      if(!v0 || !num(v0.v)) return [];
      var sul = function(d){ return d >= 165 && d <= 255; };
      for(var t = ini + 3600000; t <= p.volta + 3600000; t += 3600000){
        var v = mv.amostra("vento", pl.lat, pl.lon, mv.posTempoEm(t)); if(!v || !num(v.v)) continue;
        var vira = sul(v.d) && !sul(v0.d) && v.v >= 15, sobe = v.v >= v0.v + 10 && v.v >= 20, raj = num(v.raj) && v.raj >= mv.PERIGO.rajada;
        if(vira || sobe || raj){
          var quando = Math.max(Date.now() + 5 * 60000, t - 90 * 60000);
          return [{ id: "vento" + t, t: quando, titulo: vira ? "O vento vai virar para sul" : raj ? "Rajadas fortes chegando" : "O vento vai apertar", texto: (vira ? "Vento sul de " + Math.round(v.v) + " km/h" : raj ? "Rajadas de " + Math.round(v.raj) + " km/h" : "Vento de " + Math.round(v.v) + " km/h") + " por volta das " + hmT(t) + ". Comece a recolher e volte com calma." }];
        }
      }
    }catch(e){}
    return [];
  }

  /* 17. maré seca para corrupto e tatuí */
  function abrirMareSeca(){
    var mares = []; try{ mares = CFPrev.mares() || []; }catch(e){}
    var bx = mares.filter(function(m){ return m.tipo === "baixa" && m.t > Date.now() - 3600000 && m.t < Date.now() + 4 * 86400000; });
    var h = "<p class='fx-nota'>Quanto mais baixa a maré, mais areia fica de fora para pegar corrupto e tatuí. O bom é ir 1 hora antes da maré seca.</p>";
    if(!bx.length) h += "<p class='fx-nota'>Sem dados de maré agora. Atualize a previsão.</p>";
    var lim = 0.3; try{ var v = parseFloat(localStorage.getItem("cf_corrupto_mare")); if(isFinite(v)) lim = v; }catch(e){}
    h += bx.map(function(m){
      var c = null; try{ c = CFPrev.conditions(m.t); }catch(e){}
      var onda = c && num(c.onda) ? c.onda : null, nv = m.nivel, dia = new Date(m.t).getHours() >= 6 && new Date(m.t).getHours() <= 18;
      var nota = nv <= lim && (onda === null || onda <= 0.9) ? "good" : nv <= lim + 0.2 && (onda === null || onda <= 1.3) ? "mid" : "bad";
      var tat = onda !== null && onda <= 0.3 ? "bom para tatuí" : onda !== null && onda <= 0.45 ? "tatuí razoável" : "mar mexido para tatuí";
      return "<div class='e9-ms " + nota + "'><b>" + diaT(m.t) + " " + hmT(m.t) + "</b><span>maré " + fmtNum(nv, 2) + " m" + (onda !== null ? " · ondas " + fmtNum(onda, 1) + " m" : "") + (dia ? "" : " · de noite") + "</span><em>" + (nota === "good" ? "Ótima para corrupto" : nota === "mid" ? "Razoável para corrupto" : "Pouca areia de fora") + " · " + tat + "</em><small>Vá das " + hmT(m.t - 90 * 60000) + " às " + hmT(m.t + 45 * 60000) + "</small></div>";
    }).join("");
    try{
      if(CF.agua && CF.agua._A.dados){
        var l = CF.agua.avaliarTodas(Date.now()).sort(function(a, b){ return a.risco - b.risco; }).slice(0, 4);
        h += "<div class='fl-sec'>Praias com a água mais limpa agora</div><p class='fx-nota'>" + l.map(function(x){ return PRAIAS_AGUA[x.i].n.split(" e ")[0]; }).join(", ") + ". Areia limpa e mar calmo ajudam a ver os buracos do corrupto.</p>";
      }
    }catch(e){}
    h += "<p class='fx-nota'>Lembre: o corrupto e o tatuí são para isca. Pegue só o que vai usar e tampe os buracos.</p>";
    folha("sheetE9", "Maré seca: corrupto e tatuí", h);
  }

  /* 18. ponto secreto com código */
  function b64(u8){ var s = ""; for(var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function deB64(s){ s = s.replace(/-/g, "+").replace(/_/g, "/"); while(s.length % 4) s += "="; var b = atob(s), u = new Uint8Array(b.length); for(var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function chave(pin, sal){
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]).then(function(k){
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: 150000, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  function cifrar(obj, pin){
    var sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return chave(pin, sal).then(function(k){ return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj))); })
      .then(function(ct){ var c = new Uint8Array(ct), out = new Uint8Array(28 + c.length); out.set(sal, 0); out.set(iv, 16); out.set(c, 28); return "CF1." + b64(out); });
  }
  function decifrar(cod, pin){
    var m = String(cod || "").match(/CF1\.([A-Za-z0-9_-]+)/); if(!m) return Promise.reject(new Error("codigo"));
    var u = deB64(m[1]), sal = u.slice(0, 16), iv = u.slice(16, 28), ct = u.slice(28);
    return chave(pin, sal).then(function(k){ return crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, k, ct); }).then(function(p){ return JSON.parse(new TextDecoder().decode(p)); });
  }
  function abrirSegredo(aba){
    aba = aba || "criar";
    var pts = []; try{ pts = listSpots().concat(listRegs().filter(function(r){ return r.tipo !== "ponto" && num(r.lat); }).slice(-30)); }catch(e){}
    var h = "<div class='pchips'><button class='pchip" + (aba === "criar" ? " on" : "") + "' data-e9s='criar'>Mandar um ponto</button><button class='pchip" + (aba === "abrir" ? " on" : "") + "' data-e9s='abrir'>Abrir um código</button></div>";
    if(aba === "criar"){
      h += "<div class='field'><label>Ponto</label><select id='e9Pt'>" + (pts.length ? pts.map(function(r, i){ return "<option value='" + i + "'>" + esc((r.tipo === "ponto" ? r.titulo : r.local) || "Ponto sem nome") + (r.data ? " · " + r.data.split("-").reverse().join("/") : "") + "</option>"; }).join("") : "<option value=''>Nenhum ponto salvo</option>") + "</select></div>";
      h += "<div class='field'><label>Senha combinada com a dupla (4 a 12 números ou letras)</label><input id='e9Pin' type='password' autocomplete='off' maxlength='12'></div>";
      h += "<button class='btn e9-w' data-e9a='gerar'>" + I("lock", "i-xs") + "Gerar código</button><div id='e9Out'></div>";
      h += "<p class='fx-nota'>O código leva o lugar trancado. Sem a senha ninguém vê as coordenadas, nem quem pegar a mensagem no meio do caminho. Mande a senha por outro meio (ao vivo ou numa ligação), não junto com o código.</p>";
    } else {
      h += "<div class='field'><label>Código recebido</label><textarea id='e9Cod' rows='3' placeholder='CF1.…'></textarea></div>";
      h += "<div class='field'><label>Senha</label><input id='e9Pin2' type='password' autocomplete='off' maxlength='12'></div>";
      h += "<button class='btn e9-w' data-e9a='abrir'>" + I("lock", "i-xs") + "Abrir</button><div id='e9Out'></div>";
    }
    var b = folha("sheetE9", "Ponto secreto", h);
    b.onclick = function(e){
      var t = e.target.closest("[data-e9s]"); if(t){ abrirSegredo(t.getAttribute("data-e9s")); return; }
      var a = e.target.closest("[data-e9a]"); if(!a) return; var ac = a.getAttribute("data-e9a");
      if(!window.crypto || !crypto.subtle){ toast("Este celular não tem a função de criptografia."); return; }
      if(ac === "gerar"){
        var r = pts[+$("e9Pt").value], pin = $("e9Pin").value.trim();
        if(!r){ toast("Salve um ponto antes."); return; } if(pin.length < 4){ toast("Use uma senha com pelo menos 4 caracteres."); return; }
        cifrar({ n: (r.tipo === "ponto" ? r.titulo : r.local) || "Ponto", la: Math.round(r.lat * 1e6) / 1e6, lo: Math.round(r.lon * 1e6) / 1e6, o: String(r.obs || r.peixes || "").slice(0, 140) }, pin).then(function(cod){
          $("e9Out").innerHTML = "<div class='e9-cod'>" + esc(cod) + "</div><div class='cq-fbt'><button class='btn' data-e9a='zap'>" + I("share", "i-xs") + "Mandar no WhatsApp</button></div>";
          $("e9Out").setAttribute("data-cod", cod);
        }, function(){ toast("Não consegui gerar o código."); });
      } else if(ac === "zap"){ var cod = $("e9Out").getAttribute("data-cod"); try{ mandarWhats("Ponto secreto do app Pesca CF. Abra em Ferramentas > Ponto secreto e use a senha combinada:\n" + cod); }catch(er){} }
      else if(ac === "abrir"){
        decifrar($("e9Cod").value.trim(), $("e9Pin2").value.trim()).then(function(o){
          $("e9Out").innerHTML = "<div class='fx-box ok'><b>" + I("flag") + esc(o.n) + "</b><p>" + fmtNum(o.la, 5) + ", " + fmtNum(o.lo, 5) + (o.o ? "<br>" + esc(o.o) : "") + "</p></div><div class='cq-fbt'><button class='btn' data-e9a='salvar'>" + I("plus", "i-xs") + "Salvar nos meus pontos</button></div>";
          $("e9Out")._o = o;
        }, function(){ $("e9Out").innerHTML = "<p class='e9-err'>Código ou senha errados.</p>"; });
      } else if(ac === "salvar"){ var o = $("e9Out")._o; if(!o) return; closeSheet("sheetE9"); try{ openSpot(null, { lat: o.la, lon: o.lo, titulo: o.n, obs: o.o || "" }); }catch(er){} }
    };
  }

  /* 19. checklist por alvo */
  var BASE = ["Licença de pesca amadora (no celular ou impressa)", "Água e lanche", "Protetor solar, boné e óculos", "Alicate de bico e faca", "Régua ou fita para medir o peixe", "Saco para o lixo", "Celular carregado e protegido da água"];
  var ALVOS = [
    { id: "robalo", n: "Robalo na foz", it: ["Vara de 7 a 8 pés, ação média", "Molinete 3000 a 4000", "Linha multifilamento 20 a 30 lb", "Líder de fluorcarbono 0,50 a 0,60 mm", "Anzóis 1/0 a 3/0", "Camarão vivo e um balde com aerador ou viveiro", "Boia ou chumbo leve tipo oliva", "Iscas artificiais de meia-água e shads", "Lanterna de cabeça e repelente", "Medida: robalo-flecha 50 cm, peva 30 cm"] },
    { id: "costao", n: "Sargo e marimbá no costão", it: ["Vara de 9 a 12 pés", "Molinete 4000 a 5000", "Linha 0,35 a 0,40 mm", "Chumbadas baratas (o costão come muitas)", "Anzóis pequenos, nº 2 a 6", "Isca: camarão, caranguejo, marisco (mexilhão fica em defeso de setembro a dezembro)", "Calçado com sola de borracha", "Colete salva-vidas", "Pano para segurar o peixe"] },
    { id: "praia", n: "Corvina e betara na praia", it: ["Vara de surf de 3,9 a 4,2 m", "Molinete 5000 ou maior", "Linha 0,30 a 0,35 mm com shock leader 0,50 a 0,60 mm", "Chumbadas pirâmide ou garatéia de 60 a 120 g", "Empates com 2 anzóis 1/0 a 2/0", "Iscas: camarão, tatuí, lula e sardinha", "Suporte de vara (cano na areia)", "Lanterna e cadeira"] },
    { id: "lula", n: "Lula no píer", it: ["Vara leve e linha 0,25 mm", "Zangarilhos (egi) de vários tamanhos e cores", "Luz para atrair (lanterna ou luminária)", "Balde com água do mar", "Pano velho (a lula solta tinta)", "Roupa que pode manchar"] },
    { id: "barco", n: "Pescada e corvina de barco", it: ["Colete salva-vidas para todos", "Plano de saída avisado a alguém (aba Vou sair)", "Vara de barco de 6 a 7 pés e carretilha ou molinete", "Linha multifilamento 20 lb", "Chumbos de 30 a 80 g conforme a correnteza", "Anzóis 1/0 e isca de camarão, manjuba ou lula", "Âncora com cabo", "Celular em saco estanque e bateria extra", "Conferir a previsão e o aviso da Marinha"] },
    { id: "tainha", n: "Tainha e parati", it: ["Vara leve de 2,1 a 3 m", "Linha 0,25 a 0,30 mm", "Boia pequena", "Anzóis pequenos nº 8 a 12", "Isca: massa de pão, sardinha moída ou camarão em pedaço", "Ceva (farelo com sardinha)", "Puçá para tirar o peixe"] }
  ];
  function abrirAlvo(id){
    var chk = ls("cf_alvo_chk", {}), A = ALVOS.filter(function(a){ return a.id === id; })[0] || ALVOS[0], marc = chk[A.id] || {};
    var h = "<div class='pchips e9-alvos'>" + ALVOS.map(function(a){ return "<button class='pchip" + (a.id === A.id ? " on" : "") + "' data-e9al='" + a.id + "'>" + esc(a.n) + "</button>"; }).join("") + "</div>";
    var it = A.it.concat(BASE), feitos = it.filter(function(x, i){ return marc[i]; }).length;
    h += "<div class='e9-chk-top'><b>" + feitos + " de " + it.length + "</b><i><em style='width:" + Math.round(feitos / it.length * 100) + "%'></em></i><button class='pchip' data-e9lp='1'>Desmarcar tudo</button></div>";
    h += "<div class='e9-chk'>" + it.map(function(x, i){ return "<label class='" + (marc[i] ? "on" : "") + (i >= A.it.length ? " base" : "") + "'><input type='checkbox' data-e9ck='" + i + "'" + (marc[i] ? " checked" : "") + "><span>" + esc(x) + "</span></label>"; }).join("") + "</div>";
    h += "<p class='fx-nota'>Sugestões gerais. Ajuste ao seu equipamento e ao lugar.</p>";
    var b = folha("sheetE9", "Checklist: " + A.n, h);
    b.onclick = function(e){
      var t = e.target.closest("[data-e9al]"); if(t){ abrirAlvo(t.getAttribute("data-e9al")); return; }
      if(e.target.closest("[data-e9lp]")){ chk[A.id] = {}; lsSet("cf_alvo_chk", chk); abrirAlvo(A.id); }
    };
    b.onchange = function(e){ var c = e.target.closest("[data-e9ck]"); if(!c) return; marc[+c.getAttribute("data-e9ck")] = c.checked; chk[A.id] = marc; lsSet("cf_alvo_chk", chk); c.parentNode.classList.toggle("on", c.checked); var n = it.filter(function(x, i){ return marc[i]; }).length; b.querySelector(".e9-chk-top b").textContent = n + " de " + it.length; b.querySelector(".e9-chk-top em").style.width = Math.round(n / it.length * 100) + "%"; haptic(5); };
  }

  /* 22. lixo recolhido */
  var LIXO = [["linha", "Linha de pesca"], ["plastico", "Plástico"], ["anzol", "Anzol e chumbo"], ["rede", "Rede ou corda"], ["lata", "Lata e vidro"], ["outro", "Outro"]];
  function lixos(){ var l = ls("cf_lixo", []); return Array.isArray(l) ? l : []; }
  function lixoTotal(){ var s = 0; lixos().forEach(function(x){ s += x.q || 1; }); return s; }
  function abrirLixo(){
    var l = lixos(), mes = new Date(); mes.setDate(1); mes.setHours(0, 0, 0, 0);
    var tot = lixoTotal(), noMes = 0, porTipo = {}; l.forEach(function(x){ if(x.t >= mes.getTime()) noMes += x.q || 1; porTipo[x.k] = (porTipo[x.k] || 0) + (x.q || 1); });
    var metas = [10, 50, 150], nv = metas.filter(function(m){ return tot >= m; }).length;
    var h = "<div class='cq-rec-top'><div><b>" + tot + "</b><span>itens no total</span></div><div><b>" + noMes + "</b><span>neste mês</span></div><div><b>" + ["—", "Bronze", "Prata", "Ouro"][nv] + "</b><span>selo Praia limpa</span></div></div>";
    h += "<p class='fx-nota'>Toque para somar cada item que você tirou da praia, do costão ou do mar.</p><div class='e9-lixo'>" + LIXO.map(function(x){ return "<button data-e9lx='" + x[0] + "'><b>+1</b><span>" + x[1] + "</span><em>" + (porTipo[x[0]] || 0) + "</em></button>"; }).join("") + "</div>";
    if(l.length) h += "<div class='cq-fbt'><button class='btn btn-outline' data-e9lx='desfazer'>Desfazer o último</button></div>";
    h += "<p class='fx-nota'>" + (metas[nv] ? "Faltam " + (metas[nv] - tot) + " para o próximo selo." : "Selo de ouro! Obrigado por cuidar do mar.") + " Linha de pesca na água prende tartaruga, ave e peixe: recolha sempre que vir.</p>";
    var b = folha("sheetE9", "Lixo recolhido", h);
    b.onclick = function(e){
      var x = e.target.closest("[data-e9lx]"); if(!x) return; var k = x.getAttribute("data-e9lx"), L2 = lixos();
      if(k === "desfazer") L2.pop(); else { L2.push({ t: Date.now(), k: k, q: 1 }); haptic(10); }
      lsSet("cf_lixo", L2.slice(-3000)); abrirLixo(); try{ CF.conquistas.verificar(); }catch(er){}
    };
  }

  function abrir(k){
    if(k === "voz") ouvir(); else if(k === "foz") abrirTabuaFoz(); else if(k === "safras") abrirSafras(); else if(k === "maresca") abrirMareSeca();
    else if(k === "segredo") abrirSegredo("criar"); else if(k === "alvo") abrirAlvo(); else if(k === "lixo") abrirLixo();
    else if(k === "lugares" && CF.conquistas) CF.conquistas.abrir(); else if(k === "recordes" && CF.conquistas) CF.conquistas.abrirRecordes(); else if(k === "mes" && CF.conquistas) CF.conquistas.abrirMes();
    else return false;
    return true;
  }
  function wire(){
    ligarMedida();
    var ae = avisosExtras;
    avisosExtras = function(){ var o = []; try{ o = ae(); }catch(e){} try{ o = o.concat(avisosSafra(), avisosVento()); }catch(e){} return o; };
  }
  return { wire: wire, abrir: abrir, interpretar: interpretar, aplicarVoz: aplicarVoz, ouvir: ouvir, janelasFoz: janelasFoz, tabuaFozHtml: tabuaFozHtml, altSol: altSol, checarPeixe: checarPeixe,
    avisosSafra: avisosSafra, avisosVento: avisosVento, cifrar: cifrar, decifrar: decifrar, lixoTotal: lixoTotal, ALVOS: ALVOS };
})();
CF.extras9 = Extras9;
function wireExtras9(){ try{ Extras9.wire(); }catch(e){} }
