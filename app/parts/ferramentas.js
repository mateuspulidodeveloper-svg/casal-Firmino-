var Ferramentas = (function(){
  function num(x){ return typeof x === "number" && isFinite(x); }
  function p2(n){ return String(n).padStart(2, "0"); }
  function hm(t){ var d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  var DS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], DL = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function ls(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function folha(id, titulo, corpo, alta){
    if(!$(id)){
      var o = document.createElement("div"); o.className = "cfo z2"; o.id = "fo" + id; document.body.appendChild(o);
      o.addEventListener("click", function(){ closeSheet(id); });
      var s = document.createElement("div"); s.className = "cfs z2" + (alta === false ? "" : " tall"); s.id = id;
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'></div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body fx-body'></div>";
      document.body.appendChild(s);
    }
    var el = $(id); el.querySelector(".title").textContent = titulo; el.querySelector(".sheet-body").innerHTML = corpo;
    openSheet(id); return el.querySelector(".sheet-body");
  }

  /* posição */
  function guardarPos(la, lo, acc){ lsSet("cf_ult_pos", { la: la, lo: lo, acc: acc, t: Date.now() }); }
  function pegarPos(){
    return new Promise(function(res){
      var ult = ls("cf_ult_pos", null), feito = false;
      var fim = function(x){ if(feito) return; feito = true; res(x); };
      if(!navigator.geolocation){ fim(ult ? { la: ult.la, lo: ult.lo, acc: ult.acc, t: ult.t, velha: true } : null); return; }
      navigator.geolocation.getCurrentPosition(function(p){ guardarPos(p.coords.latitude, p.coords.longitude, p.coords.accuracy); fim({ la: p.coords.latitude, lo: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() }); },
        function(){ fim(ult ? { la: ult.la, lo: ult.lo, acc: ult.acc, t: ult.t, velha: true } : null); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
      setTimeout(function(){ fim(ult ? { la: ult.la, lo: ult.lo, acc: ult.acc, t: ult.t, velha: true } : null); }, 16000);
    });
  }
  function gms(v, pos, neg){ var a = Math.abs(v), g = Math.floor(a), m = (a - g) * 60; return g + "°" + fmtNum(m, 2).replace(/^(\d),/, "0$1,") + "' " + (v < 0 ? neg : pos); }
  function posTxt(p){ return p ? gms(p.la, "N", "S") + "  " + gms(p.lo, "L", "O") : ""; }
  function linkPos(p){ return p ? "https://maps.google.com/?q=" + p.la.toFixed(5) + "," + p.lo.toFixed(5) : ""; }
  function contato(){ return cfg.sosContato || { nome: "", tel: "" }; }
  function telWa(t){ var d = String(t || "").replace(/\D/g, ""); if(!d) return ""; if(d.length <= 11) d = "55" + d.replace(/^0+/, ""); return d; }
  function enviarContato(txt, via){
    var c = contato();
    if(via === "sms"){ if(APP && APP.sms){ APP.sms(c.tel || "", txt); return; } }
    if(c.tel && telWa(c.tel)){ abrirLink("https://wa.me/" + telWa(c.tel) + "?text=" + encodeURIComponent(txt)); return; }
    mandarWhats(txt);
  }
  function discar(n){ if(APP && APP.discar){ APP.discar(n); return; } location.href = "tel:" + n; }

  /* 1. SOS */
  var SOS = { pos: null };
  function sosTexto(){
    var p = SOS.pos, pl = cfg.plano && cfg.plano.ativo ? cfg.plano : null;
    return "EMERGÊNCIA NO MAR. Preciso de ajuda." + (pl ? "\n" + (pl.pessoas || 1) + " pessoa(s), " + (pl.tipo || "") + (pl.destino ? ", saímos para " + pl.destino : "") + "." : "") +
      (p ? "\nPosição: " + posTxt(p) + (p.velha ? " (última conhecida, às " + hm(p.t) + ")" : "") + "\n" + linkPos(p) : "\nSem GPS agora.") +
      "\nSe não conseguir falar comigo, ligue 185 (Marinha) e passe esta mensagem.";
  }
  function abrirSos(){
    var c = contato();
    var b = folha("sheetSos", "Emergência no mar",
      "<div class='fx-sos-pos' id='sosPos'>" + I("gps") + "<span>Pegando sua posição...</span></div>" +
      "<button class='btn fx-sos' id='sosWa'>" + I("chat") + "PEDIR AJUDA PELO WHATSAPP" + (c.nome ? " (" + esc(c.nome) + ")" : "") + "</button>" +
      "<button class='btn btn-outline' id='sosSms'>" + I("msg") + "MANDAR SMS (FUNCIONA COM SINAL FRACO)</button>" +
      "<div class='fx-tels'>" + [["185", "Marinha", "salvamento no mar"], ["193", "Bombeiros", ""], ["192", "SAMU", ""], ["190", "Polícia", ""]].map(function(x){ return "<button data-tel='" + x[0] + "'><b>" + x[0] + "</b><span>" + x[1] + "</span>" + (x[2] ? "<small>" + x[2] + "</small>" : "") + "</button>"; }).join("") + "</div>" +
      "<div class='fx-box'><b>" + I("wifi") + "Tem rádio VHF?</b><p>Canal 16. Diga \"MAYDAY\" três vezes, o nome do barco, a posição acima, quantas pessoas e o que aconteceu. Repita até alguém responder.</p></div>" +
      "<div class='fx-box'><b>" + I("user") + "Contato de emergência</b><div class='fx-form'><input id='sosNome' placeholder='Nome' value='" + esc(c.nome || "") + "'><input id='sosTel' inputmode='tel' placeholder='Celular com DDD' value='" + esc(c.tel || "") + "'><button class='btn sm' id='sosSalvar'>SALVAR</button></div><small>Fica só no seu celular.</small></div>", false);
    b.onclick = function(e){
      var t = e.target.closest("[data-tel]"); if(t){ discar(t.getAttribute("data-tel")); return; }
      if(e.target.closest("#sosWa")){ haptic(30); enviarContato(sosTexto(), "wa"); return; }
      if(e.target.closest("#sosSms")){ haptic(30); enviarContato(sosTexto(), "sms"); return; }
      if(e.target.closest("#sosSalvar")){ cfg.sosContato = { nome: $("sosNome").value.trim().slice(0, 40), tel: $("sosTel").value.replace(/[^\d+]/g, "").slice(0, 16) }; saveCfg(); toast("Contato de emergência salvo."); abrirSos(); }
    };
    pegarPos().then(function(p){
      SOS.pos = p; var el = $("sosPos"); if(!el) return;
      el.innerHTML = I("gps") + (p ? "<span><b>" + posTxt(p) + "</b><small>" + (p.velha ? "Última posição conhecida, às " + hm(p.t) : "GPS agora · precisão de " + Math.round(p.acc || 0) + " m") + "</small></span>" : "<span>Sem GPS. Ligue a localização do celular.</span>");
    });
  }

  /* 2 e 4. Plano de saída e checklist */
  var CHECK = {
    comum: ["Previsão conferida (vento, ondas, raio)", "Celular carregado, num saco à prova d'água", "Água, protetor solar e chapéu", "Lanterna", "Alguém sabe onde você vai e a hora de voltar"],
    barco: ["Colete salva-vidas para cada pessoa", "Documento do barco e habilitação (Arrais)", "Combustível: 1/3 para ir, 1/3 para voltar, 1/3 de reserva", "Âncora com cabo", "Luzes de navegação (se voltar no escuro)", "Extintor e bomba ou balde para tirar água", "Apito ou buzina", "Kit de primeiros socorros"],
    caiaque: ["Colete salva-vidas vestido", "Remo reserva ou cordinha no remo", "Bomba ou esponja para tirar água", "Apito", "Roupa clara para ser visto"],
    costao: ["Sapato com sola que não escorrega", "Olhar as séries de onda por 10 minutos antes de descer", "Nunca de costas para o mar", "Corda ou rota de saída pensada"],
    pier: ["Puçá para tirar o peixe", "Respeite a área dos barcos"]
  };
  var TIPOS = { barco: "de barco", caiaque: "de caiaque", costao: "no costão", pier: "na praia ou píer" };
  function voltaSugerida(){
    try{ var st = CFPrev._t.state, dl = st.weather.daily, k = dl.time.indexOf(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)); var por = new Date(dl.sunset[k]).getTime(); if(por - Date.now() > 2 * 3600000) return por - 30 * 60000; }catch(e){}
    var t = new Date(Date.now() + 4 * 3600000); t.setMinutes(t.getMinutes() < 30 ? 0 : 30, 0, 0); return t.getTime();
  }
  function plano(){ var p = cfg.plano || {}; return { ativo: !!p.ativo, ini: p.ini || null, volta: p.volta || null, destino: p.destino || "", tipo: p.tipo || "barco", pessoas: p.pessoas || 2, feitos: p.feitos || {}, dia: p.dia || "" }; }
  function salvarPlano(p){ cfg.plano = p; saveCfg(); try{ agendarAvisos(true); }catch(e){} }
  function planoTexto(p, pos){
    return "Plano de pesca: " + (modoCasal() ? "saímos" : "saí") + " às " + hm(p.ini || Date.now()) + " " + TIPOS[p.tipo] + (p.destino ? " para " + p.destino : "") + ", " + p.pessoas + " pessoa" + (p.pessoas > 1 ? "s" : "") + "." +
      "\nVolta combinada: até as " + hm(p.volta) + "." + (pos ? "\nPosição na saída: " + linkPos(pos) : "") +
      "\nSe eu não der notícia até as " + hm(p.volta + 3600000) + ", me liga. Se não atender, ligue 185 (Marinha) e passe esta mensagem.";
  }
  function abrirSaida(){
    var p = plano(), hoje = new Date().toDateString();
    if(!p.ativo){ if(!p.volta || p.volta < Date.now()) p.volta = voltaSugerida(); if(p.dia !== hoje){ p.feitos = {}; p.dia = hoje; } }
    if(!p.destino){ try{ var ab = pescaAberta(); if(ab && ab.local) p.destino = ab.local; }catch(e){} }
    var lista = CHECK.comum.concat(CHECK[p.tipo] || []), feitos = lista.filter(function(x){ return p.feitos[x]; }).length;
    var dl = "<datalist id='fxLugares'>" + (typeof LUGARES_UBA !== "undefined" ? LUGARES_UBA : []).map(function(l){ return "<option value='" + esc(l.n) + "'>"; }).join("") + "</datalist>";
    var h = (p.ativo ? "<div class='fx-ativo'>" + I("boat") + "<div><b>No mar desde " + hm(p.ini) + "</b><span>Volta combinada: " + hm(p.volta) + (Date.now() > p.volta ? " (já passou)" : "") + "</span></div></div><button class='btn' id='pxCheguei'>" + I("check") + "CHEGUEI BEM</button>" : "") +
      "<div class='fx-sec'>Para onde?</div><input class='fx-in' id='pxDestino' list='fxLugares' placeholder='Ex.: Ilha Anchieta, costão do Perequê' value='" + esc(p.destino) + "'>" + dl +
      "<div class='pchips fx-tipo'>" + Object.keys(TIPOS).map(function(k){ return "<button class='pchip" + (p.tipo === k ? " on" : "") + "' data-pxtipo='" + k + "'>" + { barco: "Barco", caiaque: "Caiaque", costao: "Costão", pier: "Praia ou píer" }[k] + "</button>"; }).join("") + "</div>" +
      "<div class='fx-lin2'><div><div class='fx-sec'>Pessoas</div><div class='fx-cont'><button data-pxp='-1'>" + I("minus") + "</button><b id='pxPes'>" + p.pessoas + "</b><button data-pxp='1'>" + I("plus") + "</button></div></div>" +
      "<div><div class='fx-sec'>Volta até</div><input type='time' class='fx-in' id='pxVolta' value='" + hm(p.volta) + "'></div></div>" +
      "<div class='fx-sec'>Antes de sair (" + feitos + " de " + lista.length + ")</div><div class='fx-check'>" + lista.map(function(x){ return "<label><input type='checkbox' data-pxck='" + esc(x) + "'" + (p.feitos[x] ? " checked" : "") + "><i>" + I("check") + "</i><span>" + esc(x) + "</span></label>"; }).join("") + "</div>" +
      "<button class='btn' id='pxEnviar'>" + I("chat") + (p.ativo ? "MANDAR O PLANO DE NOVO" : "SAIR E MANDAR O PLANO") + "</button>" +
      "<p class='fx-nota'>O app avisa 30 minutos antes da volta e na hora combinada. Ele não manda mensagem sozinho: se acontecer algo, use o botão de emergência.</p>" +
      "<button class='btn btn-outline' id='pxSos'>" + I("alert") + "EMERGÊNCIA</button>";
    var b = folha("sheetSaida", "Vou sair para o mar", h);
    var ler = function(){ p.destino = $("pxDestino").value.trim().slice(0, 60); var v = $("pxVolta").value.split(":"); if(v.length === 2){ var d = new Date(); d.setHours(+v[0], +v[1], 0, 0); if(d.getTime() < Date.now() - 3600000 && !p.ativo) d.setDate(d.getDate() + 1); p.volta = d.getTime(); } };
    b.onclick = function(e){
      var t = e.target.closest("[data-pxtipo]"); if(t){ ler(); p.tipo = t.getAttribute("data-pxtipo"); cfg.plano = p; saveCfg(); abrirSaida(); return; }
      var q = e.target.closest("[data-pxp]"); if(q){ p.pessoas = Math.max(1, Math.min(20, p.pessoas + +q.getAttribute("data-pxp"))); $("pxPes").textContent = p.pessoas; cfg.plano = p; saveCfg(); return; }
      if(e.target.closest("#pxSos")){ closeSheet("sheetSaida"); abrirSos(); return; }
      if(e.target.closest("#pxCheguei")){ p.ativo = false; salvarPlano(p); toast("Que bom! Avisos da volta cancelados."); ask("Avisar seu contato que chegou bem?", function(){ enviarContato("Cheguei bem da pesca! (" + hm(Date.now()) + ")", "wa"); }, { yes: "AVISAR", no: "NÃO PRECISA" }); closeSheet("sheetSaida"); renderCard(); return; }
      if(e.target.closest("#pxEnviar")){
        ler(); if(!p.ativo){ p.ativo = true; p.ini = Date.now(); }
        if(p.volta <= Date.now()){ toast("A hora de volta precisa ser depois de agora."); return; }
        salvarPlano(p); renderCard();
        pegarPos().then(function(pos){ enviarContato(planoTexto(p, pos), "wa"); });
        closeSheet("sheetSaida");
      }
    };
    b.onchange = function(e){ var c = e.target.getAttribute("data-pxck"); if(c === null) return; p.feitos[c] = e.target.checked; cfg.plano = p; saveCfg(); var n = b.querySelectorAll("[data-pxck]:checked").length; var sec = b.querySelectorAll(".fx-sec")[3]; if(sec) sec.textContent = "Antes de sair (" + n + " de " + lista.length + ")"; };
  }
  function avisosPlano(){
    var p = plano(), out = []; if(!p.ativo || !p.volta) return out;
    var a = [[p.volta - 30 * 60000, "Hora de voltar", "Faltam 30 minutos para a volta combinada (" + hm(p.volta) + "). Comece a recolher."],
      [p.volta, "Já voltou?", "Chegou a hora combinada. Abra o app e toque em \"Cheguei bem\" para avisar."],
      [p.volta + 45 * 60000, "Ainda no mar?", "Passou 45 minutos da volta combinada. Avise seu contato que está tudo bem."]];
    a.forEach(function(x, i){ if(x[0] > Date.now() + 60000) out.push({ id: "plano" + i + p.ini, t: x[0], titulo: x[1], texto: x[2] }); });
    return out;
  }

  /* 3. raio */
  function avisoRaio(){
    try{
      if(!CF.agua || !CF.agua.raio) return [];
      for(var t = Date.now(); t < Date.now() + 18 * 3600000; t += 3600000){
        var r = CF.agua.raio(t); if(r && r.n === 2){ var q = Math.max(Date.now() + 5 * 60000, t - 3600000); return [{ id: "raio" + new Date(t).toDateString() + new Date(t).getHours(), t: q, titulo: "Risco de raio " + (t - Date.now() < 3600000 ? "agora" : "às " + hm(t)), texto: r.txt + "." }]; }
      }
    }catch(e){}
    return [];
  }

  /* 5. padrões das suas pescarias */
  function periodo(h){ return h < 5 ? "madrugada" : h < 12 ? "manhã" : h < 17 ? "tarde" : h < 20 ? "fim de tarde" : "noite"; }
  function padroes(lista){
    var L = []; try{ L = (lista || listRegs()).filter(function(r){ return !r.aberta && r.cond; }); }catch(e){}
    if(L.length < 3) return { n: L.length, grupos: [] };
    var tot = 0; L.forEach(function(r){ tot += totalPeixes(r); }); var media = tot / L.length;
    var G = [
      { t: "Maré", f: function(r){ var m = (r.cond.mare || "").toLowerCase(); return /ench|subind/.test(m) ? "enchendo" : /vaz|desc/.test(m) ? "vazando" : /parad|virand|alta|cheia|baixa|preamar|baixamar/.test(m) ? "virando" : null; } },
      { t: "Lua", f: function(r){ var l = (r.cond.lua || "").toLowerCase(); return /nova/.test(l) ? "nova" : /cheia/.test(l) ? "cheia" : /crescente/.test(l) ? "crescente" : /minguante/.test(l) ? "minguante" : null; } },
      { t: "Horário", f: function(r){ var h = +(String(r.hora || "").split(":")[0]); return isFinite(h) && r.hora ? periodo(h) : null; } },
      { t: "Ondas", f: function(r){ var o = r.cond.onda; return !num(o) ? null : o < 0.7 ? "mar calmo (até 0,7 m)" : o < 1.3 ? "mar médio" : "mar grosso (1,3 m+)"; } },
      { t: "Vento", f: function(r){ var v = r.cond.vento; return !num(v) ? null : v < 8 ? "fraco" : v < 18 ? "moderado" : "forte"; } },
      { t: "Pressão", f: function(r){ var p = r.cond.pressao; return !num(p) ? null : p < 1010 ? "baixa (tempo mudando)" : p > 1018 ? "alta (tempo firme)" : "normal"; } }
    ];
    var res = G.map(function(g){
      var b = {}; L.forEach(function(r){ var k = g.f(r); if(!k) return; var x = b[k] || (b[k] = { n: 0, p: 0, z: 0, ids: [] }); x.n++; x.ids.push(r.id); var q = totalPeixes(r); x.p += q; if(!q) x.z++; });
      var it = Object.keys(b).map(function(k){ var x = b[k]; return { k: k, n: x.n, m: x.p / x.n, z: x.z, ids: x.ids }; }).filter(function(x){ return x.n >= 1; }).sort(function(a, c){ return c.m - a.m; });
      return { t: g.t, it: it };
    }).filter(function(g){ return g.it.length >= 2; });
    var esp = {}; L.forEach(function(r){ (r.capturas || []).forEach(function(c){ var e = c.esp; if(!e) return; var x = esp[e] || (esp[e] = { q: 0, mare: {}, per: {} }); x.q += +c.qtd || 1; var m = G[0].f(r); if(m) x.mare[m] = (x.mare[m] || 0) + (+c.qtd || 1); var h = G[2].f(r); if(h) x.per[h] = (x.per[h] || 0) + (+c.qtd || 1); }); });
    var porEsp = Object.keys(esp).map(function(e){ var x = esp[e], top = function(o){ var k = Object.keys(o).sort(function(a, b){ return o[b] - o[a]; })[0]; return k ? { k: k, p: Math.round(o[k] / x.q * 100) } : null; }; return { e: e, q: x.q, mare: top(x.mare), per: top(x.per) }; }).filter(function(x){ return x.q >= 2; }).sort(function(a, b){ return b.q - a.q; }).slice(0, 6);
    return { n: L.length, media: media, grupos: res, esp: porEsp };
  }
  function abrirPadroes(lista){
    var P = padroes(lista), h;
    if(P.n < 3) h = "<div class='fx-vazio'>" + I("book") + "<p>Registre pelo menos 3 pescarias (com o app guardando as condições do dia) para ver o que funciona para vocês. Hoje há " + P.n + ".</p></div>";
    else{
      h = "<p class='fx-nota'>" + P.n + " pescarias, média de " + fmtNum(P.media, 1) + " peixe" + (P.media >= 1.5 ? "s" : "") + " por saída. Barras maiores: mais peixe por saída naquela condição.</p>";
      var dest = [];
      P.grupos.forEach(function(g){ var a = g.it[0]; if(a.n >= 2 && a.m >= P.media * 1.4) dest.push(g.t.toLowerCase() + " " + a.k); });
      if(dest.length) h += "<div class='fx-box ok'><b>" + I("sparkle") + "O que mais funcionou</b><p>" + dest.slice(0, 3).map(function(x){ return x.charAt(0).toUpperCase() + x.slice(1); }).join(" · ") + "</p></div>";
      (P.esp || []).forEach(function(x){ var p = []; if(x.mare && x.mare.p >= 50) p.push(x.mare.p + "% com a maré " + x.mare.k); if(x.per && x.per.p >= 50) p.push(x.per.p + "% de " + x.per.k); if(p.length) h += "<div class='fx-esp'>" + I("fish") + "<span><b>" + esc(x.e) + "</b> (" + x.q + "): " + p.join(", ") + "</span></div>"; });
      P.grupos.forEach(function(g, gi){
        var mx = Math.max.apply(null, g.it.map(function(x){ return x.m; })) || 1;
        h += "<div class='fx-sec'>" + g.t + "</div>" + g.it.map(function(x, xi){ return "<button class='fx-bar fx-pd' data-fxpd='" + gi + ":" + xi + "'><span>" + esc(x.k) + "</span><i><em style='width:" + Math.max(4, x.m / mx * 100) + "%'></em></i><b>" + fmtNum(x.m, 1) + "</b><small>" + x.n + " saída" + (x.n > 1 ? "s" : "") + "</small></button><div class='fx-pdl' id='fxpd" + gi + "_" + xi + "'></div>"; }).join("");
      });
      h = "<p class='fx-nota fx-dica'>" + I("filter", "i-xs") + "Toque numa barra para ver as pescarias daquela condição.</p>" + h;
      h += "<p class='fx-nota'>Com poucas pescarias o resultado pode ser sorte. Fica mais certeiro a cada registro.</p>";
    }
    folha("sheetPadroes", "O que suas pescarias mostram", h);
    var corpo = $("sheetPadroes").querySelector(".sheet-body");
    if(corpo && !corpo._pd){ corpo._pd = 1; corpo.addEventListener("click", function(e){
      var v = e.target.closest("[data-fxver]");
      if(v){ closeSheet("sheetPadroes"); var id = v.getAttribute("data-fxver"); setTimeout(function(){ try{ openView(id); }catch(er){} }, 250); return; }
      var b = e.target.closest("[data-fxpd]"); if(!b) return;
      var q = b.getAttribute("data-fxpd").split(":"), g = (corpo._P.grupos[+q[0]] || {}).it, x = g && g[+q[1]], box = $("fxpd" + q[0] + "_" + q[1]); if(!x || !box) return;
      var aberto = box.classList.toggle("on"); b.classList.toggle("on", aberto);
      if(!aberto){ box.innerHTML = ""; return; }
      var fonte = corpo._L || listRegs(), regs = x.ids.map(function(id){ return fonte.filter(function(r){ return r.id === id; })[0]; }).filter(Boolean).sort(function(a, c){ return (c.data || "").localeCompare(a.data || ""); });
      box.innerHTML = regs.map(function(r){ var n = totalPeixes(r), d = (r.data || "").split("-"); return "<button data-fxver='" + esc(r.id) + "'><b>" + (d.length === 3 ? d[2] + "/" + d[1] + "/" + d[0].slice(2) : "") + "</b><span>" + esc(r.local || "Sem local") + "</span><em>" + n + " peixe" + (n === 1 ? "" : "s") + "</em>" + I("right", "i-xs") + "</button>"; }).join("") || "<p class='fx-nota'>Nenhuma pescaria encontrada.</p>";
    }); }
    if(corpo){ corpo._P = P; corpo._L = lista || null; }
  }

  /* 6. isca para agora */
  function iscaAgora(){
    var nv = null, sp = null, c = null;
    try{ var pl = CFPrev.place(), l = CF.agua.avaliarTodas(Date.now()), perto = null, dm = 1e9; l.forEach(function(x){ var P = PRAIAS_AGUA[x.i], d = distM(pl.lat, pl.lon, P.la, P.lo); if(d < dm){ dm = d; perto = x; } }); if(perto) nv = perto.nv; }catch(e){}
    try{ c = CFPrev.conditions(Date.now()); }catch(e){}
    try{ var mes = new Date().getMonth(); sp = CFPrev.species().filter(function(x){ return x.meses && x.meses.indexOf(mes) >= 0 && (x.isca || (x.how && x.how.isca)); })[0]; }catch(e){}
    var h = new Date().getHours(), noite = h < 6 || h >= 19, onda = c && num(c.onda) ? c.onda : null, p = [];
    if(nv === 2) p.push("Água suja: isca natural com cheiro forte (sardinha, camarão), artificial escura ou com chocalho");
    else if(nv === 1) p.push("Água meio turva: camarão vivo e artificiais de cor forte (amarelo, rosa choque)");
    else if(nv === 0) p.push("Água limpa: cores naturais (prata, branco, transparente) e linha mais fina (líder de fluorcarbono)");
    if(noite) p.push("à noite, iscas escuras fazem silhueta e as naturais rendem mais");
    if(onda !== null && onda >= 1.3) p.push("mar mexido: chumbo mais pesado e isca firme no anzol (camarão inteiro, tatuí)");
    else if(onda !== null && onda < 0.6) p.push("mar liso: arremesso longo e isca leve, o peixe vem mais desconfiado");
    if(!p.length) return null;
    return { n: 0, ic: "worm", tit: "Isca e técnica para agora", txt: p.join("; ") + "." + (sp ? " " + sp.nome.split(" /")[0] + ": " + (sp.isca || sp.how.isca) : "") };
  }

  /* 10. semana de pesca */
  function abrirSemana(){
    var horas = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22], dias = [], hj = new Date(); hj.setHours(0, 0, 0, 0);
    for(var d = 0; d < 7; d++){
      var linha = { t: hj.getTime() + d * 86400000, c: [] }, melhor = -1, mi = -1;
      horas.forEach(function(hh, i){ var t = linha.t + hh * 3600000, x = null; try{ x = CFPrev.conditions(t); }catch(e){} var n = x && num(x.nota) ? x.nota : null; linha.c.push({ t: t, n: n, x: x }); if(n !== null && t > Date.now() - 3600000 && n > melhor){ melhor = n; mi = i; } });
      linha.mi = mi; dias.push(linha);
    }
    var cor = function(n){ return n === null ? "rgba(255,255,255,.04)" : n >= 85 ? "#2fe0a0" : n >= 75 ? "#43c5b0" : n >= 62 ? "#3b8f8a" : n >= 48 ? "#d8b24c" : n >= 35 ? "#c9773a" : "#8a3b3b"; };
    var h = "<p class='fx-nota'>Nota da pesca de 2 em 2 horas, pela previsão. A estrela é o melhor horário de cada dia. Toque num quadrado para ver.</p><div class='fx-sem'><div class='fx-sem-h'><span></span>" + horas.map(function(x){ return "<span>" + x + "h</span>"; }).join("") + "</div>" +
      dias.map(function(l, di){ var d = new Date(l.t); return "<div class='fx-sem-l'><span><b>" + (di === 0 ? "hoje" : DS[d.getDay()]) + "</b>" + p2(d.getDate()) + "</span>" + l.c.map(function(c, i){ var pass = c.t < Date.now() - 2 * 3600000; return "<button data-sm='" + di + "," + i + "' style='background:" + cor(c.n) + (pass ? ";opacity:.25" : "") + "'>" + (i === l.mi ? I("star") : c.n !== null ? Math.round(c.n) : "") + "</button>"; }).join("") + "</div>"; }).join("") +
      "</div><div class='fx-leg'><span style='background:#8a3b3b'></span>ruim<span style='background:#d8b24c'></span>fraca<span style='background:#3b8f8a'></span>boa<span style='background:#43c5b0'></span>muito boa<span style='background:#2fe0a0'></span>ótima</div><div id='smDet' class='fx-box'>Toque num horário.</div>";
    var b = folha("sheetSemana", "Semana de pesca", h);
    b.onclick = function(e){
      var q = e.target.closest("[data-sm]"); if(q){ var k = q.getAttribute("data-sm").split(","), c = dias[+k[0]].c[+k[1]], x = c.x || {}; b.querySelectorAll("[data-sm]").forEach(function(z){ z.classList.toggle("on", z === q); });
        $("smDet").innerHTML = "<b>" + DL[new Date(c.t).getDay()] + " às " + hm(c.t) + (c.n !== null ? " · nota " + Math.round(c.n) + (x.notaTxt ? " (" + esc(x.notaTxt) + ")" : "") : "") + "</b><p>" + [num(x.vento) ? "Vento " + Math.round(x.vento) + " km/h" + (x.ventoDir ? " de " + x.ventoDir.split(" ")[0] : "") : "", num(x.onda) ? "ondas " + fmtNum(x.onda, 1) + " m" : "", x.mare ? "maré " + x.mare : "", num(x.chuva) && x.chuva >= 20 ? "chance de chuva " + Math.round(x.chuva) + "%" : ""].filter(Boolean).join(" · ") + "</p><button class='btn sm' data-smmapa='" + c.t + "'>" + I("map") + "VER O MAR NESSE HORÁRIO</button>"; return; }
      var m = e.target.closest("[data-smmapa]"); if(m){ var t = +m.getAttribute("data-smmapa"); closeSheet("sheetSemana"); go("mapa"); setTimeout(function(){ try{ var bt = $("mvAbrir"); if(bt && !document.querySelector("#mvBar.on")) bt.click(); CF.marVivo.definirTempo(t); }catch(er){} }, 500); }
    };
  }

  /* 8. medir peixe pela foto */
  var MD = { img: null, pts: [], ref: 8.56, fase: 0 };
  function abrirMedir(){
    MD = { img: null, pts: [], ref: MD.ref || 8.56, fase: 0 };
    var b = folha("sheetMedir", "Medir peixe pela foto",
      "<p class='fx-nota'>Tire a foto de cima, com o peixe esticado e um objeto de tamanho conhecido ao lado, na mesma altura (no chão ou na tábua).</p>" +
      "<div class='fx-sec'>Objeto de referência</div><div class='pchips' id='mdRefs'><button class='pchip on' data-mdref='8.56'>Cartão (8,56 cm)</button><button class='pchip' data-mdref='15.6'>Nota de R$ 100 (15,6 cm)</button><button class='pchip' data-mdref='x'>Outro</button></div>" +
      "<label class='btn' id='mdEscolher'>" + I("camera") + "TIRAR OU ESCOLHER FOTO<input type='file' accept='image/*' id='mdArq' hidden></label>" +
      "<div class='fx-md'><canvas id='mdCv'></canvas><div id='mdPasso' class='fx-md-passo'></div></div>" +
      "<div id='mdRes' class='fx-md-res'></div><button class='btn btn-outline sm' id='mdRefazer' style='display:none'>" + I("sync") + "MARCAR DE NOVO</button>");
    b.onclick = function(e){
      var r = e.target.closest("[data-mdref]");
      if(r){ var v = r.getAttribute("data-mdref"); if(v === "x"){ ask("Tamanho do objeto, em centímetros:", function(x){ var n = parseFloat(String(x).replace(",", ".")); if(n > 0 && n < 200){ MD.ref = n; r.textContent = "Outro (" + fmtNum(n, 1) + " cm)"; desenharMedir(); } }, { input: true }); } else MD.ref = +v; b.querySelectorAll("[data-mdref]").forEach(function(z){ z.classList.toggle("on", z === r); }); desenharMedir(); return; }
      if(e.target.closest("#mdRefazer")){ MD.pts = []; desenharMedir(); }
    };
    $("mdArq").onchange = function(e){
      var f = e.target.files && e.target.files[0]; if(!f) return;
      var u = URL.createObjectURL(f), im = new Image(); im.onload = function(){ MD.img = im; MD.pts = []; desenharMedir(); }; im.src = u;
    };
    $("mdCv").onclick = function(e){
      if(!MD.img || MD.pts.length >= 4) return;
      var cv = $("mdCv"), r = cv.getBoundingClientRect(), k = cv.width / r.width;
      MD.pts.push([(e.clientX - r.left) * k, (e.clientY - r.top) * k]); haptic(8); desenharMedir();
    };
    desenharMedir();
  }
  function desenharMedir(){
    var cv = $("mdCv"); if(!cv) return;
    var passo = $("mdPasso"), res = $("mdRes");
    if(!MD.img){ cv.style.display = "none"; passo.textContent = ""; res.innerHTML = ""; $("mdRefazer").style.display = "none"; return; }
    var im = MD.img, mx = 1400, k = Math.min(1, mx / Math.max(im.naturalWidth, im.naturalHeight));
    cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); cv.style.display = "block";
    var g = cv.getContext("2d"); g.drawImage(im, 0, 0, cv.width, cv.height);
    var lw = Math.max(3, cv.width / 220);
    var cores = ["#ffd36b", "#ffd36b", "#5fd3ff", "#5fd3ff"];
    for(var i = 0; i < MD.pts.length; i++){
      var p = MD.pts[i]; g.fillStyle = cores[i]; g.strokeStyle = "#000"; g.lineWidth = lw / 2; g.beginPath(); g.arc(p[0], p[1], lw * 2.2, 0, 7); g.fill(); g.stroke();
      if(i % 2 === 1){ var a = MD.pts[i - 1]; g.strokeStyle = "rgba(0,0,0,.6)"; g.lineWidth = lw + 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(p[0], p[1]); g.stroke(); g.strokeStyle = cores[i]; g.lineWidth = lw; g.stroke(); }
    }
    var txt = ["Toque numa ponta do objeto de referência", "Agora na outra ponta do objeto", "Toque na ponta da boca do peixe", "Agora na ponta da cauda"][MD.pts.length] || "";
    passo.textContent = txt ? (MD.pts.length + 1) + ". " + txt : "";
    $("mdRefazer").style.display = MD.pts.length ? "" : "none";
    if(MD.pts.length === 4){
      var d = function(a, b){ return Math.hypot(a[0] - b[0], a[1] - b[1]); }, ref = d(MD.pts[0], MD.pts[1]), pe = d(MD.pts[2], MD.pts[3]);
      var cm = ref > 5 ? pe / ref * MD.ref : 0;
      res.innerHTML = cm ? "<b>" + fmtNum(cm, 1) + " cm</b><span>Medida aproximada (erro de 5 a 10%). Para conferir o tamanho mínimo, use uma régua: na dúvida, solte.</span>" : "Marque pontos mais afastados.";
    }else res.innerHTML = "";
  }

  /* 9. nós e montagens */
  var NOS = [
    { id: "palomar", n: "Palomar", uso: "Anzol, girador ou isca. Simples e muito forte, bom para multifilamento.", voltas: 0, passos: ["Dobre uns 15 cm da ponta da linha e passe a dobra pelo olho do anzol.", "Com a dobra, dê um nó simples em volta da linha dupla, sem apertar.", "Passe o anzol inteiro por dentro da alça da dobra.", "Molhe a linha, puxe as duas pernas juntas para apertar e corte a sobra."] },
    { id: "clinch", n: "Clinch melhorado", uso: "Anzol, girador e snap com linha de náilon até uns 0,50 mm.", voltas: 6, passos: ["Passe a linha pelo olho do anzol e deixe uns 15 cm de ponta.", "Dê de 5 a 7 voltas com a ponta em volta da linha principal.", "Passe a ponta pelo primeiro laço, junto do olho.", "Depois passe pela alça grande que se formou.", "Molhe, aperte puxando a linha principal e corte a sobra."] },
    { id: "uni", n: "Uni", uso: "Anzol e girador; serve para qualquer tipo de linha.", voltas: 5, passos: ["Passe a linha pelo olho e volte com a ponta paralela à linha, uns 20 cm.", "Faça uma alça com a ponta, por cima das duas linhas.", "Dê de 5 a 6 voltas por dentro da alça, envolvendo as duas linhas.", "Molhe, puxe a ponta para fechar e deslize o nó até o olho. Corte a sobra."] },
    { id: "duplouni", n: "Duplo Uni", uso: "Emendar duas linhas, como a principal com o líder.", voltas: 5, duas: true, passos: ["Sobreponha as duas pontas, uns 20 cm, em sentidos opostos.", "Com a ponta de uma linha, faça um nó Uni de 4 a 6 voltas em volta da outra.", "Repita do outro lado com a outra ponta.", "Molhe e puxe as linhas principais até os nós se encostarem. Corte as sobras."] },
    { id: "alca", n: "Alça de cirurgião", uso: "Alça na ponta da linha para prender chumbo ou empate.", voltas: 2, alca: true, passos: ["Dobre a ponta da linha formando uma alça do tamanho que quiser.", "Com a linha dobrada, dê um nó simples.", "Passe a alça mais uma vez pelo mesmo nó.", "Molhe e aperte puxando a alça e as linhas para lados opostos."] }
  ];
  var MONT = [
    { n: "Chumbada corrida", uso: "Fundo e isca viva (robalo, corvina). O peixe puxa sem sentir o peso.", p: [["linha", "Linha principal"], ["oliva", "Chumbo oliva (corre solto)"], ["conta", "Miçanga (protege o nó)"], ["gir", "Girador"], ["lider", "Líder de 50 a 80 cm"], ["anzol", "Anzol"]] },
    { n: "Praia com dois anzóis", uso: "Pesca de praia e de arremesso (betara, pampo, corvina).", p: [["linha", "Linha principal"], ["gir", "Girador"], ["emp", "Empate 1 com anzol (20 a 30 cm)"], ["emp", "Empate 2 com anzol"], ["snap", "Snap"], ["pira", "Chumbo pirâmide (segura na correnteza)"]] },
    { n: "Boia", uso: "Peixe de meia-água (xerelete, robalo na pedra, carapau).", p: [["trava", "Trava de boia (regula a fundura)"], ["boia", "Boia"], ["linha", "Linha"], ["chumbinho", "Chumbo pequeno"], ["gir", "Girador"], ["lider", "Líder de 40 a 60 cm"], ["anzol", "Anzol"]] },
    { n: "Isca artificial", uso: "Robalo, anchova, espada. Linha fina e líder resistente.", p: [["linha", "Multifilamento"], ["no", "Nó de emenda (Duplo Uni)"], ["lider", "Líder de fluorcarbono de 1 a 1,5 m"], ["snap", "Snap sem girador"], ["isca", "Isca artificial"]] }
  ];
  function svgNo(n){
    var W = 300, H = 120, s = "<svg viewBox='0 0 " + W + " " + H + "' class='fx-no-svg'>", y = 60;
    if(n.duas){
      s += "<path class='ln a' d='M5 52 H200 q12 0 12 8'/><path class='ln b' d='M295 68 H100 q-12 0 -12 -8'/>";
      for(var i = 0; i < n.voltas; i++){ var x = 120 + i * 9; s += "<ellipse class='ln a v' cx='" + x + "' cy='60' rx='4' ry='14' style='animation-delay:" + (0.3 + i * 0.12) + "s'/>"; var x2 = 165 + i * 9; s += "<ellipse class='ln b v' cx='" + x2 + "' cy='60' rx='4' ry='14' style='animation-delay:" + (0.9 + i * 0.12) + "s'/>"; }
      return s + "</svg>";
    }
    if(n.alca){
      s += "<path class='ln a' d='M295 60 H170 C150 60 150 40 130 40 H60 C30 40 30 80 60 80 H130 C150 80 150 60 170 60'/>";
      for(var j = 0; j < n.voltas; j++) s += "<ellipse class='ln a v' cx='" + (150 + j * 10) + "' cy='60' rx='6' ry='16' style='animation-delay:" + (0.6 + j * 0.2) + "s'/>";
      return s + "</svg>";
    }
    s += "<path class='anz' d='M40 20 V80 C40 112 90 112 90 82 L84 90'/><circle class='anz' cx='40' cy='14' r='7'/>";
    if(n.id === "palomar"){ s += "<path class='ln a' d='M295 56 H70 C52 56 46 22 40 14 C34 6 30 30 52 40 C70 48 60 70 70 64 H295'/><path class='ln a v' d='M60 40 C80 30 90 80 60 74 C40 70 44 52 60 52' style='animation-delay:.6s'/>"; return s + "</svg>"; }
    s += "<path class='ln a' d='M295 60 H70 C52 60 46 22 40 14 C34 6 30 30 56 56'/>";
    for(var k = 0; k < n.voltas; k++) s += "<ellipse class='ln a v' cx='" + (78 + k * 12) + "' cy='60' rx='5' ry='13' style='animation-delay:" + (0.4 + k * 0.15) + "s'/>";
    s += "<path class='ln a v' d='M" + (84 + n.voltas * 12) + " 60 C" + (100 + n.voltas * 12) + " 30 60 30 58 52' style='animation-delay:" + (0.5 + n.voltas * 0.15) + "s'/>";
    return s + "</svg>";
  }
  function svgMont(m){
    var H = 40 + m.p.length * 46, s = "<svg viewBox='0 0 300 " + H + "' class='fx-mt-svg'>", y = 20;
    s += "<line class='mt-l' x1='60' y1='4' x2='60' y2='" + (H - 20) + "'/>";
    m.p.forEach(function(x){
      var t = x[0], c = "<text x='100' y='" + (y + 5) + "'>" + esc(x[1]) + "</text>";
      if(t === "oliva") s += "<ellipse class='mt-pb' cx='60' cy='" + y + "' rx='9' ry='14'/>";
      else if(t === "pira") s += "<path class='mt-pb' d='M60 " + (y - 14) + " L72 " + (y + 12) + " H48 Z'/>";
      else if(t === "chumbinho") s += "<circle class='mt-pb' cx='60' cy='" + y + "' r='6'/>";
      else if(t === "conta") s += "<circle class='mt-ct' cx='60' cy='" + y + "' r='5'/>";
      else if(t === "gir") s += "<rect class='mt-me' x='55' y='" + (y - 10) + "' width='10' height='20' rx='4'/>";
      else if(t === "snap") s += "<path class='mt-me' d='M56 " + (y - 10) + " q-4 10 4 20 q8 -10 4 -20 z'/>";
      else if(t === "boia") s += "<ellipse class='mt-bo' cx='60' cy='" + y + "' rx='11' ry='18'/><rect x='56' y='" + (y - 26) + "' width='8' height='10' fill='#ff5a4f'/>";
      else if(t === "trava") s += "<rect class='mt-ct' x='55' y='" + (y - 3) + "' width='10' height='6'/>";
      else if(t === "emp") s += "<path class='mt-l' d='M60 " + y + " q30 0 30 14'/><path class='mt-me' d='M90 " + (y + 14) + " v10 q0 8 -7 8 q-6 0 -6 -6' fill='none'/>";
      else if(t === "anzol") s += "<path class='mt-me' d='M60 " + (y - 12) + " v16 q0 10 -9 10 q-8 0 -8 -8' fill='none'/>";
      else if(t === "isca") s += "<path class='mt-is' d='M60 " + (y - 12) + " q14 8 0 30 q-14 -22 0 -30 z'/>";
      else if(t === "lider") s += "<line class='mt-ld' x1='60' y1='" + (y - 20) + "' x2='60' y2='" + (y + 20) + "'/>";
      else if(t === "no") s += "<circle class='mt-ct' cx='60' cy='" + y + "' r='4'/>";
      if(t === "emp") c = "<text x='100' y='" + (y + 18) + "'>" + esc(x[1]) + "</text>";
      s += c; y += 46;
    });
    return s + "</svg>";
  }
  function abrirNos(sel){
    var h = "<div class='pchips fx-nos-tab'><button class='pchip" + (sel !== "m" ? " on" : "") + "' data-nt='n'>Nós</button><button class='pchip" + (sel === "m" ? " on" : "") + "' data-nt='m'>Montagens</button></div>";
    if(sel === "m") h += MONT.map(function(m){ return "<div class='fx-mt'><div><b>" + esc(m.n) + "</b><span>" + esc(m.uso) + "</span></div>" + svgMont(m) + "</div>"; }).join("");
    else h += NOS.map(function(n){ return "<div class='fx-no'><b>" + esc(n.n) + "</b><span>" + esc(n.uso) + "</span>" + svgNo(n) + "<ol>" + n.passos.map(function(p){ return "<li>" + esc(p) + "</li>"; }).join("") + "</ol><button class='btn btn-outline fx-treino' data-ntr='" + NOS.indexOf(n) + "'>" + I("play", "i-xs") + "Treinar passo a passo</button></div>"; }).join("");
    h += "<p class='fx-nota'>Desenhos simplificados. Sempre molhe a linha antes de apertar o nó e teste puxando forte.</p>";
    var b = folha("sheetNos", "Nós e montagens", h);
    b.onclick = function(e){ var t = e.target.closest("[data-nt]"); if(t){ abrirNos(t.getAttribute("data-nt")); b.scrollTop = 0; return; } var r = e.target.closest("[data-ntr]"); if(r) treinoNo(+r.getAttribute("data-ntr"), 0); };
  }
  var treinoT = null;
  function treinoNo(i, k, auto){
    var n = NOS[i]; if(!n) return; clearTimeout(treinoT);
    k = Math.max(0, Math.min(n.passos.length - 1, k));
    var h = "<div class='fx-tr'><div class='fx-tr-top'><button class='pchip' data-trv='1'>" + I("left", "i-xs") + "Nós</button><b>" + esc(n.n) + "</b></div>" +
      "<div class='fx-tr-svg'>" + svgNo(n) + "</div>" +
      "<div class='fx-tr-dots'>" + n.passos.map(function(p, j){ return "<i class='" + (j < k ? "ok" : j === k ? "on" : "") + "'></i>"; }).join("") + "</div>" +
      "<div class='fx-tr-passo'><small>Passo " + (k + 1) + " de " + n.passos.length + "</small><p>" + esc(n.passos[k]) + "</p></div>" +
      "<div class='fx-tr-bt'><button class='btn btn-outline' data-trk='" + (k - 1) + "'" + (k ? "" : " disabled") + ">Anterior</button><button class='btn btn-outline' data-tra='1'>" + I(auto ? "pause" : "play", "i-xs") + (auto ? "Pausar" : "Automático") + "</button><button class='btn' data-trk='" + (k + 1) + "'>" + (k === n.passos.length - 1 ? "Concluir" : "Próximo") + "</button></div></div>";
    var b = folha("sheetNos", "Treinar: " + n.n, h);
    b.onclick = function(e){
      if(e.target.closest("[data-trv]")){ clearTimeout(treinoT); abrirNos("n"); return; }
      if(e.target.closest("[data-tra]")){ treinoNo(i, auto ? k : k, !auto); return; }
      var x = e.target.closest("[data-trk]"); if(!x) return; var nk = +x.getAttribute("data-trk");
      if(nk >= n.passos.length){ clearTimeout(treinoT); toast("Nó " + n.n + " treinado! Teste puxando forte."); haptic(20); abrirNos("n"); return; }
      haptic(6); treinoNo(i, nk, false);
    };
    if(auto){ treinoT = setTimeout(function(){ if(k < n.passos.length - 1) treinoNo(i, k + 1, true); else treinoNo(i, k, false); }, 5000); }
  }

  /* 13. comparar previsão com o mar de verdade */
  function relatos(){ return ls("cf_mar_rel2", []); }
  function fator(campo){
    var L = relatos().filter(function(r){ return num(r[campo]); }); if(L.length < 2) return null;
    var sw = 0, s = 0; L.forEach(function(r){ var w = Math.exp(-(Date.now() - r.t) / (120 * 86400000)); s += r[campo] * w; sw += w; });
    return { f: 1 + 0.25 * s / sw, n: L.length };
  }
  function abrirRelato(){
    var c = null; try{ c = CFPrev.conditions(Date.now()); }catch(e){}
    var op = function(k){ return "<div class='pchips'><button class='pchip' data-rl='" + k + ",-1'>Menor</button><button class='pchip' data-rl='" + k + ",0'>Igual</button><button class='pchip' data-rl='" + k + ",1'>Maior</button></div>"; };
    var fo = fator("onda"), fv = fator("vento"), R = {};
    var h = "<p class='fx-nota'>Compare o que a previsão diz com o que você está vendo. Com alguns relatos o app aprende se, no seu lugar, a previsão costuma exagerar ou ficar curta.</p>" +
      "<div class='fx-sec'>Ondas" + (c && num(c.onda) ? " (previsão: " + fmtNum(c.onda, 1) + " m)" : "") + "</div>" + op("onda") +
      "<div class='fx-sec'>Vento" + (c && num(c.vento) ? " (previsão: " + Math.round(c.vento) + " km/h)" : "") + "</div>" + op("vento") +
      "<button class='btn' id='rlSalvar'>" + I("check") + "SALVAR RELATO</button>" +
      "<div class='fx-box'><b>" + I("book") + "O que você já ensinou</b><p>" + (fo ? "Ondas: " + txtFator(fo) + "<br>" : "") + (fv ? "Vento: " + txtFator(fv) : "") + (!fo && !fv ? "Ainda poucos relatos (" + relatos().length + "). Faça pelo menos 2." : "") + "</p></div>";
    var b = folha("sheetRelato", "Como está o mar agora?", h, false);
    b.onclick = function(e){
      var q = e.target.closest("[data-rl]"); if(q){ var k = q.getAttribute("data-rl").split(","); R[k[0]] = +k[1]; q.parentNode.querySelectorAll(".pchip").forEach(function(z){ z.classList.toggle("on", z === q); }); return; }
      if(e.target.closest("#rlSalvar")){ if(!("onda" in R) && !("vento" in R)){ toast("Escolha menor, igual ou maior."); return; } var L = relatos(); L.push({ t: Date.now(), onda: R.onda, vento: R.vento, po: c && c.onda, pv: c && c.vento }); lsSet("cf_mar_rel2", L.slice(-60)); toast("Relato salvo. Obrigado!"); closeSheet("sheetRelato"); try{ CF.pescaMais.render(); }catch(er){} }
    };
  }
  function txtFator(x){ var p = Math.round(Math.abs(x.f - 1) * 100); return p < 6 ? "a previsão costuma acertar (" + x.n + " relatos)." : "costumam vir " + p + "% " + (x.f < 1 ? "menores" : "maiores") + " do que a previsão (" + x.n + " relatos)."; }
  function itemRelato(){
    var fo = fator("onda"), fv = fator("vento"); if(!fo && !fv) return null;
    var t = []; if(fo && Math.abs(fo.f - 1) >= 0.06) t.push("as ondas " + txtFator(fo)); if(fv && Math.abs(fv.f - 1) >= 0.06) t.push("o vento " + txtFator(fv).replace("costumam vir", "costuma vir").replace("menores", "menor").replace("maiores", "maior"));
    if(!t.length) return null;
    return { n: 0, ic: "book", tit: "Pela sua experiência", txt: "Aqui " + t.join(" E ") };
  }

  /* 12. câmeras */
  function cams(){ return ls("cf_cams", []); }
  function abrirCams(){
    var L = cams();
    var h = "<p class='fx-nota'>Guarde aqui os links das câmeras ao vivo de praia que você usa (de prefeitura, pousada ou site de surf). O app não traz câmeras prontas porque não conseguimos confirmar quais são públicas e liberadas.</p>" +
      (L.length ? L.map(function(c, i){ return "<div class='fx-cam'><button data-cam='" + i + "'>" + I("camera") + "<span><b>" + esc(c.n) + "</b><small>" + esc(c.u.replace(/^https?:\/\//, "").slice(0, 40)) + "</small></span></button><button class='fx-cam-x' data-camx='" + i + "'>" + I("trash") + "</button></div>"; }).join("") : "<div class='fx-vazio'>" + I("camera") + "<p>Nenhuma câmera guardada.</p></div>") +
      "<div class='fx-form'><input id='camN' placeholder='Nome (ex.: Praia Grande)'><input id='camU' placeholder='Link (https://...)' inputmode='url'><button class='btn sm' id='camAdd'>" + I("plus") + "GUARDAR</button></div>";
    var b = folha("sheetCams", "Câmeras de praia", h);
    b.onclick = function(e){
      var a = e.target.closest("[data-cam]"); if(a){ var c = cams()[+a.getAttribute("data-cam")]; if(c) abrirLink(c.u); return; }
      var x = e.target.closest("[data-camx]"); if(x){ var L2 = cams(); L2.splice(+x.getAttribute("data-camx"), 1); lsSet("cf_cams", L2); abrirCams(); return; }
      if(e.target.closest("#camAdd")){ var n = $("camN").value.trim(), u = $("camU").value.trim(); if(!/^https:\/\/[^\s]+\.[^\s]+/.test(u)){ toast("Cole um link que comece com https://"); return; } var L3 = cams(); L3.push({ n: (n || u.replace(/^https:\/\//, "").split("/")[0]).slice(0, 40), u: u.slice(0, 400) }); lsSet("cf_cams", L3); abrirCams(); }
    };
  }

  /* 17. preparar para ficar sem sinal */
  function abrirOffline(){
    var passos = [
      ["prev", "Previsão do tempo, maré e peixes", function(){ return CFPrev.refresh(); }],
      ["mar", "Vento, ondas e correnteza no mapa (7 dias)", function(){ return CF.marVivo.carregar(true); }],
      ["agua", "Chuva e água das praias", function(){ return CF.agua.carregar(true); }],
      ["extra", "UV e comparação de modelos", function(){ return CF.pescaMais.baixarExtra(true); }],
      ["marinha", "Avisos da Marinha", function(){ return new Promise(function(r, rej){ if(!APP || !APP.marinhaAvisos){ rej("sem"); return; } var X = CF.pescaMais._X, antes = X.marinha; CF.pescaMais.pedirMarinha(true); var n = 0, iv = setInterval(function(){ n++; if(X.marinha !== antes){ clearInterval(iv); r(); } else if(n > 50){ clearInterval(iv); rej("tempo"); } }, 400); }); }],
      ["mapa", "Mapa de Ubatuba (imagens)", function(){ var ini = Date.now(); return new Promise(function(r, rej){ try{ Offline.ubatuba(true); }catch(e){} var n = 0, iv = setInterval(function(){ n++; if(!Offline.rodando || n > 600){ clearInterval(iv); if((cfg.offlineUba || 0) >= ini) r(); else rej("erro"); } }, 500); }); }]
    ];
    var h = "<p class='fx-nota'>Use antes de ir para um lugar sem sinal (ilhas, costões, alto-mar). Baixa tudo de uma vez enquanto tem internet. Wi-Fi é melhor: o mapa ocupa alguns MB.</p><div class='fx-off'>" +
      passos.map(function(p){ return "<div id='off_" + p[0] + "'><i>" + I("download") + "</i><span>" + p[1] + "</span><em></em></div>"; }).join("") + "</div><button class='btn' id='offIr'>" + I("download") + "BAIXAR TUDO</button><p class='fx-nota' id='offFim'></p>";
    var b = folha("sheetOff", "Preparar para ficar sem sinal", h, false);
    b.onclick = function(e){
      if(!e.target.closest("#offIr")) return;
      if(!navigator.onLine){ toast("Sem internet agora."); return; }
      var bt = $("offIr"); bt.disabled = true; bt.textContent = "BAIXANDO...";
      var ok = 0, i = 0;
      var prox = function(){
        if(i >= passos.length){ bt.disabled = false; bt.innerHTML = I("check") + "PRONTO"; lsSet("cf_off_tudo", Date.now()); $("offFim").textContent = ok + " de " + passos.length + " itens salvos às " + hm(Date.now()) + ". A previsão vale por uns 7 dias."; try{ agendarAvisos(true); }catch(er){} return; }
        var p = passos[i++], el = $("off_" + p[0]); el.className = "rod"; el.querySelector("em").textContent = "baixando";
        var pr; try{ pr = Promise.resolve(p[2]()); }catch(er){ pr = Promise.reject(er); }
        var tm = new Promise(function(_, rej){ setTimeout(function(){ rej("tempo"); }, p[0] === "mapa" ? 330000 : 40000); });
        Promise.race([pr, tm]).then(function(){ ok++; el.className = "ok"; el.querySelector("i").innerHTML = I("check"); el.querySelector("em").textContent = "salvo"; }, function(){ el.className = "erro"; el.querySelector("i").innerHTML = I("alert"); el.querySelector("em").textContent = "falhou"; }).then(prox);
      };
      prox();
    };
  }

  /* 14. widget: lua e força da maré */
  function luaWidget(c, x, y, r){
    try{
      var f = LuaMapa.fase(Date.now()), E = LuaMapa.espaco(Date.now(), CFPrev.place().lon), fr = LuaEspaco.forca(E.elong, E.dist);
      c.save(); c.fillStyle = "#2a3242"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      var cs = Math.cos(2 * Math.PI * f), rx = Math.abs(cs) * r, esq = f < 0.5;
      c.fillStyle = "#fff4d6"; c.beginPath();
      c.ellipse(x, y, r, r, 0, -Math.PI / 2, Math.PI / 2, esq);
      c.ellipse(x, y, rx, r, 0, Math.PI / 2, -Math.PI / 2, esq ? cs < 0 : cs > 0);
      c.fill(); c.restore();
      return Math.round(fr.v * 100);
    }catch(e){ return null; }
  }

  /* cartão da tela inicial */
  var BOT = [
    ["saida", "anchor", "Vou sair"], ["sos", "alert", "Emergência"], ["semana", "calendar", "Semana"], ["medir", "ruler", "Medir peixe"], ["nos", "tool", "Nós e montagens"],
    ["padroes", "book", "Seus padrões"], ["relato", "wave", "Mar agora"], ["off", "download", "Sem sinal"], ["cams", "camera", "Câmeras"], ["noite", "moon", "Tela vermelha"],
    ["lugares", "trophy", "Lugares"], ["voz", "mic", "Falar pescaria"], ["foz", "route", "Tábua da foz"], ["maresca", "tide", "Maré seca"], ["safras", "calendar", "Safras"],
    ["alvo", "check", "Checklist"], ["recordes", "medal", "Recordes"], ["mes", "share", "Resumo do mês"], ["segredo", "lock", "Ponto secreto"], ["lixo", "heart", "Lixo recolhido"]
  ];
  function renderCard(){
    var home = $("screen-home"); if(!home) return;
    var card = $("fxCard");
    if(!card){
      card = document.createElement("div"); card.id = "fxCard"; card.className = "cf-card fx-card";
      var pm = $("pmCard"), hc = $("hojeCard"); if(pm && pm.nextSibling) home.insertBefore(card, pm.nextSibling); else if(hc) home.insertBefore(card, hc); else home.appendChild(card);
      card.addEventListener("click", function(e){ var b = e.target.closest("[data-fx]"); if(!b) return; haptic(8); abrir(b.getAttribute("data-fx")); });
    }
    var p = plano(), noite = false; try{ noite = modos().noite; }catch(e){}
    card.innerHTML = "<div class='fx-top'><b>" + I("tool") + "Ferramentas de pesca</b>" + (p.ativo ? "<em>" + I("boat") + "no mar · volta " + hm(p.volta) + "</em>" : "") + "</div><div class='fx-grid'>" +
      BOT.slice(0, ls("cf_fx_mais", false) ? BOT.length : 10).map(function(x){ return "<button data-fx='" + x[0] + "' class='" + (x[0] === "sos" ? "sos" : "") + (x[0] === "noite" && noite ? " on" : "") + (x[0] === "saida" && p.ativo ? " on" : "") + "'><i>" + I(x[1]) + "</i><span>" + x[2] + "</span></button>"; }).join("") + "</div><button class='fx-mais' data-fx='fxmais'>" + (ls("cf_fx_mais", false) ? "Menos ferramentas" : "Mais " + (BOT.length - 10) + " ferramentas: falar pescaria, lugares, tábua da foz…") + I("down", "i-xs " + (ls("cf_fx_mais", false) ? "gira" : "")) + "</button>";
  }
  function abrir(k){
    if(k === "saida") abrirSaida(); else if(k === "sos") abrirSos(); else if(k === "semana") abrirSemana(); else if(k === "medir") abrirMedir(); else if(k === "nos") abrirNos("n");
    else if(k === "padroes") abrirPadroes(); else if(k === "relato") abrirRelato(); else if(k === "off") abrirOffline(); else if(k === "cams") abrirCams();
    else if(k === "noite"){ alternarModo("noite"); renderCard(); }
    else if(k === "fxmais"){ lsSet("cf_fx_mais", !ls("cf_fx_mais", false)); renderCard(); }
    else if(CF.extras9) CF.extras9.abrir(k);
  }
  function wire(){
    var ae = avisosExtras;
    avisosExtras = function(){ var o = []; try{ o = ae(); }catch(e){} try{ o = o.concat(avisosPlano(), avisoRaio()); }catch(e){} return o; };
    var rh = renderHoje;
    renderHoje = function(){ rh.apply(this, arguments); try{ renderCard(); }catch(e){} };
    setTimeout(function(){ try{ renderCard(); }catch(e){} }, 1500);
    if(navigator.geolocation) try{ navigator.geolocation.getCurrentPosition(function(p){ guardarPos(p.coords.latitude, p.coords.longitude, p.coords.accuracy); }, function(){}, { maximumAge: 600000, timeout: 20000 }); }catch(e){}
  }
  return { wire: wire, abrir: abrir, abrirPadroes: abrirPadroes, iscaAgora: iscaAgora, itemRelato: itemRelato, fator: fator, padroes: padroes, luaWidget: luaWidget, sosTexto: sosTexto, renderCard: renderCard, _MD: MD, desenharMedir: desenharMedir, svgNo: svgNo };
})();
CF.ferramentas = Ferramentas;
function wireFerramentas(){ try{ Ferramentas.wire(); }catch(e){} }
