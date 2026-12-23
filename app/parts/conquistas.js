/* Conquistas: lugares de pesca para desbloquear (praias, costões e ilhas, fozes de rio com peixe),
   níveis, fichas, desafios da estação, rota da semana, conquistas do casal, cartões, selos,
   recordes pessoais e resumo do mês. Tudo calculado a partir das pescarias registradas. */
var Conquistas = (function(){
  var KV = "cf_conq_vistos", KD = "cf_conq_des", KM = "cf_conq_mapa";
  function num(x){ return typeof x === "number" && isFinite(x); }
  function ls(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var MESES_L = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var NIVEL = [{ n: "Não visitado", c: "#56656b" }, { n: "Bronze", c: "#c98b4f", d: "Você pescou aqui" }, { n: "Prata", c: "#cfd8dc", d: "Pegou peixe aqui" }, { n: "Ouro", c: "#f2c45a", d: "Pegou 3 espécies aqui" }];
  var TIPO = { praia: { n: "Praia", ic: "wave" }, costao: { n: "Costão e ilha", ic: "fish" }, foz: { n: "Foz de rio", ic: "route" } };

  /* Fozes com peixe. Lista sugerida, a conferir com quem pesca na região.
     Rios dentro do Parque Estadual da Serra do Mar (Núcleo Picinguaba) ficam fora. */
  var FOZES = [
    { id: "grande", rio: "Rio Grande", n: "Foz do Rio Grande", praia: "iperoig", peixes: ["robalo", "carapeba", "tainha", "parati", "bagre"], cuidado: "Foz no centro, com barcos passando. Depois de chuva forte a água do rio fica poluída: nesses dias prefira soltar o peixe." },
    { id: "indaia", rio: "Rio Indaiá", n: "Foz do Rio Indaiá", praia: "pereque", peixes: ["robalo", "carapeba", "tainha", "parati"], cuidado: "A boca muda de lugar com as chuvas. Cuidado com o fundo mole na beira." },
    { id: "acarau", rio: "Rio Acaraú", n: "Foz do Rio Acaraú", praia: "itagua", peixes: ["robalo", "carapeba", "parati", "bagre"], cuidado: "Perto do píer e dos barcos de passeio: atenção ao lançar." },
    { id: "itamambuca", rio: "Rio Itamambuca", n: "Foz do Rio Itamambuca", praia: "itamambuca", peixes: ["robalo", "tainha", "parati", "carapeba"], cuidado: "Correnteza forte na boca na maré vazante e ondas de surfe por perto. Não entre na água funda." },
    { id: "puruba", rio: "Rio Puruba", n: "Foz do Rio Puruba", praia: "puruba", peixes: ["robalo", "carapeba", "tainha", "caratinga"], cuidado: "Mangue e restinga preservados: não corte galhos, leve o lixo de volta e respeite os moradores." },
    { id: "ubatumirim", rio: "Rio Ubatumirim e Iriri", n: "Foz do Rio Ubatumirim", praia: "ubatumirim", peixes: ["robalo", "carapeba", "tainha", "parati"], cuidado: "Comunidade tradicional de pescadores: peça licença e não atrapalhe as redes e canoas." },
    { id: "maranduba", rio: "Rio Maranduba", n: "Foz do Rio Maranduba", praia: "maranduba", peixes: ["robalo", "carapeba", "parati"], cuidado: "Praia cheia no verão: pesque cedo ou no fim da tarde." },
    { id: "tabatinga", rio: "Rio Tabatinga", n: "Foz do Rio Tabatinga", praia: "tabatinga", peixes: ["robalo", "carapeba", "tainha"], cuidado: "Divisa com Caraguatatuba. Barra estreita: cuidado com a correnteza." }
  ];
  var LUG = null;
  function peixeOk(p){ try{ var lg = LEGAL_PEIXES[p.id]; if(lg && (lg.n === "proibido" || lg.n === "ameacado")) return false; }catch(e){} return p.tipo !== "outro" && p.r <= 2; }
  function especiesHab(h, max){ return CFPeixes.lista.filter(function(p){ return p.hab.indexOf(h) >= 0 && peixeOk(p); }).sort(function(a, b){ return a.r - b.r; }).slice(0, max).map(function(p){ return p.id; }); }
  function lugares(){
    if(LUG) return LUG;
    var out = [];
    try{
      PRAIAS_AGUA.forEach(function(P){ out.push({ id: "p_" + P.id, tipo: "praia", n: P.n, reg: P.reg, la: P.la, lo: P.lo, raio: 1300, praia: P.id, peixes: especiesHab("praia", 8), cuidado: "Fique de olho nas ondas e nas valas: a correnteza de retorno puxa para fora." }); });
      LUGARES_UBA.filter(function(l){ return l.t === "pesqueiro"; }).forEach(function(l, i){
        var ids = []; String(l.peixes || "").split(",").forEach(function(x){ var a = CFPeixes.achar(x.replace(/\(.*\)/, "").trim()); if(a && peixeOk(a) && ids.indexOf(a.id) < 0) ids.push(a.id); });
        especiesHab("costao", 8).forEach(function(id){ if(ids.length < 8 && ids.indexOf(id) < 0) ids.push(id); });
        out.push({ id: "c_" + i, tipo: "costao", n: l.n, la: l.lat, lo: l.lon, raio: (l.r || 500) + 400, peixes: ids, cuidado: l.dica || "Pedra molhada escorrega: use calçado com sola de borracha e nunca dê as costas para o mar.", ilha: /ilha/i.test(l.n) });
      });
      FOZES.forEach(function(f){
        var r = (RIOS_UBA.r || []).filter(function(x){ return x.n === f.rio || (x.ns || []).indexOf(f.rio) >= 0 || (f.rio.indexOf(x.n) === 0 && x.n); }).sort(function(a, b){ return b.km - a.km; })[0];
        if(!r){ var P = PRAIAS_AGUA.filter(function(x){ return x.id === f.praia; })[0]; r = P ? { foz: [P.la, P.lo] } : null; }
        if(!r) return;
        out.push({ id: "f_" + f.id, tipo: "foz", n: f.n, rio: f.rio, la: r.foz[0], lo: r.foz[1], raio: 700, praia: f.praia, peixes: f.peixes, cuidado: f.cuidado });
      });
    }catch(e){}
    LUG = out; return out;
  }

  /* quem desbloqueou o quê */
  function regsPesca(){ try{ return listRegs().filter(function(r){ return r.tipo !== "ponto" && !r.apagado && num(r.lat) && num(r.lon); }); }catch(e){ return []; } }
  function lugarDe(r){
    var best = null, bs = 1e9;
    lugares().forEach(function(L){ var d = distM(r.lat, r.lon, L.la, L.lo), s = d / L.raio * (L.tipo === "foz" ? 0.7 : L.tipo === "costao" ? 0.85 : 1); if(d <= L.raio && s < bs){ bs = s; best = L; } });
    return best;
  }
  function pidDe(c){ try{ var a = CFPeixes.achar(c.esp, c.pid); return a ? a.id : null; }catch(e){ return null; } }
  function juntos(r){ return (r.pessoas || []).length >= 2; }
  function estado(){
    var E = {}; lugares().forEach(function(L){ E[L.id] = { L: L, vis: 0, peixes: {}, qtd: 0, ini: null, juntos: false, regs: [] }; });
    regsPesca().forEach(function(r){
      var L = lugarDe(r); if(!L) return;
      var e = E[L.id]; e.vis++; e.regs.push(r.id); if(!e.ini || (r.data || "") < e.ini) e.ini = r.data || "";
      if(juntos(r)) e.juntos = true;
      (r.capturas || []).forEach(function(c){ var p = pidDe(c); e.qtd += +c.qtd || 1; if(p) e.peixes[p] = (e.peixes[p] || 0) + (+c.qtd || 1); });
    });
    Object.keys(E).forEach(function(k){ var e = E[k], ns = Object.keys(e.peixes).length; e.nivel = !e.vis ? 0 : ns >= 3 ? 3 : e.qtd > 0 ? 2 : 1; });
    return E;
  }
  function resumo(E){
    E = E || estado(); var t = 0, n = [0, 0, 0, 0], porTipo = {};
    Object.keys(E).forEach(function(k){ var e = E[k]; t++; n[e.nivel]++; var pt = porTipo[e.L.tipo] || (porTipo[e.L.tipo] = { t: 0, d: 0 }); pt.t++; if(e.nivel) pt.d++; });
    return { total: t, desbl: t - n[0], n: n, porTipo: porTipo };
  }

  /* medalhas */
  function medalha(nv, tipo, tam, juntosC){
    var c = NIVEL[nv].c, tr = nv ? "" : " stroke-dasharray='3 3'";
    return "<span class='cq-med n" + nv + "' style='width:" + tam + "px;height:" + tam + "px'><svg viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='" + (nv ? c : "rgba(20,30,34,.85)") + "' fill-opacity='" + (nv ? 0.95 : 1) + "' stroke='" + (nv ? "rgba(0,0,0,.35)" : "#7a8b91") + "' stroke-width='2'" + tr + "/>" + (nv ? "<circle cx='20' cy='20' r='12.5' fill='none' stroke='rgba(255,255,255,.45)' stroke-width='1.2'/>" : "") + "</svg>" + I(nv ? TIPO[tipo].ic : "lock") + (juntosC ? "<b class='cq-cor'>" + I("heart") + "</b>" : "") + "</span>";
  }

  /* desafios */
  var TODOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  var DESAFIOS = [
    { id: "tainhafoz", n: "Safra da tainha", txt: "Pegue uma tainha ou um parati numa foz de rio", meses: [5, 6, 7, 8], tipo: "foz", peixes: ["tainha", "parati"], meta: 1 },
    { id: "nortelimpo", n: "Verão no Norte", txt: "Pesque numa praia da região Norte", meses: [12, 1, 2, 3], tipo: "praia", reg: "Norte", meta: 1 },
    { id: "costaoinv", n: "Costão de inverno", txt: "Pegue sargo, marimbá ou salema num costão", meses: [6, 7, 8, 9], tipo: "costao", peixes: ["sargo", "marimba", "salema"], meta: 1 },
    { id: "corvina", n: "Corvina do outono", txt: "Pegue uma corvina na praia", meses: [3, 4, 5, 6], tipo: "praia", peixes: ["corvina"], meta: 1 },
    { id: "anchova", n: "Anchova do frio", txt: "Pegue uma anchova", meses: [6, 7, 8, 9], peixes: ["anchova"], meta: 1 },
    { id: "pampo", n: "Pampo do verão", txt: "Pegue um pampo na praia", meses: [11, 12, 1, 2, 3], tipo: "praia", peixes: ["pampo"], meta: 1 },
    { id: "robalofoz", n: "Robalo na boca do rio", txt: "Pegue um robalo numa foz neste mês", meses: TODOS, tipo: "foz", peixes: ["robalo"], meta: 1 },
    { id: "explorador", n: "Explorador do mês", txt: "Pesque em 2 lugares onde você nunca tinha pescado", meses: TODOS, novos: 2 },
    { id: "guardiao", n: "Guardião", txt: "Solte 5 peixes neste mês", meses: TODOS, soltos: 5 },
    { id: "madruga", n: "Madrugador", txt: "Comece uma pescaria antes das 6h", meses: TODOS, antes: 6, meta: 1 },
    { id: "variedade", n: "Três de uma vez", txt: "Pegue 3 espécies diferentes na mesma saída", meses: TODOS, especies: 3 }
  ];
  function janela(d, agora){
    var m = agora.getMonth() + 1, y = agora.getFullYear();
    if(d.meses.length === 12) return { ini: new Date(y, m - 1, 1).getTime(), fim: new Date(y, m, 1).getTime(), chave: y + "-" + m };
    var k = m, voltas = 0; while(d.meses.indexOf(((k + 10) % 12) + 1) >= 0 && voltas < 12){ k = ((k + 10) % 12) + 1; voltas++; }
    var anoIni = k > m ? y - 1 : y, ini = new Date(anoIni, k - 1, 1).getTime();
    var f = m, v2 = 0; while(d.meses.indexOf((f % 12) + 1) >= 0 && v2 < 12){ f = (f % 12) + 1; v2++; }
    var anoFim = f < m ? y + 1 : y;
    return { ini: ini, fim: new Date(anoFim, f, 1).getTime(), chave: anoIni + "-" + k };
  }
  function tsReg(r){ var t = new Date((r.data || "1970-01-01") + "T" + (r.hora || "12:00")).getTime(); return isFinite(t) ? t : 0; }
  function progresso(d, E, agora){
    agora = agora || new Date(); var J = janela(d, agora), regs = regsPesca().filter(function(r){ var t = tsReg(r); return t >= J.ini && t < J.fim; }), v = 0, meta = d.meta || d.novos || d.soltos || d.especies || 1;
    if(d.novos){
      var antes = {}; regsPesca().forEach(function(r){ if(tsReg(r) < J.ini){ var L = lugarDe(r); if(L) antes[L.id] = 1; } });
      var novos = {}; regs.forEach(function(r){ var L = lugarDe(r); if(L && !antes[L.id]) novos[L.id] = 1; }); v = Object.keys(novos).length;
    } else if(d.soltos){ regs.forEach(function(r){ (r.capturas || []).forEach(function(c){ if(c.solto) v += +c.qtd || 1; }); }); }
    else if(d.especies){ regs.forEach(function(r){ var s = {}; (r.capturas || []).forEach(function(c){ var p = pidDe(c) || c.esp; if(p) s[p] = 1; }); v = Math.max(v, Object.keys(s).length); }); }
    else if(d.antes){ regs.forEach(function(r){ var h = +(String(r.hora || "").split(":")[0]); if(r.hora && h < d.antes) v++; }); }
    else regs.forEach(function(r){
      var L = lugarDe(r);
      if(d.tipo && (!L || L.tipo !== d.tipo)) return;
      if(d.reg && (!L || L.reg !== d.reg)) return;
      if(!d.peixes){ v++; return; }
      (r.capturas || []).forEach(function(c){ if(d.peixes.indexOf(pidDe(c)) >= 0) v += +c.qtd || 1; });
    });
    return { v: Math.min(v, meta), meta: meta, ok: v >= meta, J: J, fimTxt: new Date(J.fim - 86400000).getDate() + "/" + (new Date(J.fim - 86400000).getMonth() + 1) };
  }
  function desafiosAtivos(){ var m = new Date().getMonth() + 1; return DESAFIOS.filter(function(d){ return d.meses.indexOf(m) >= 0; }); }

  /* rota da semana */
  function rota(E){
    E = E || estado();
    var cand = Object.keys(E).map(function(k){ return E[k]; }).filter(function(e){ return e.nivel === 0; });
    if(!cand.length) cand = Object.keys(E).map(function(k){ return E[k]; }).filter(function(e){ return e.nivel < 3; });
    if(!cand.length || !window.CFPrev) return null;
    var best = null, idxP = {}; PRAIAS_AGUA.forEach(function(P, i){ idxP[P.id] = i; });
    for(var d = 0; d < 6; d++) [6, 16].forEach(function(h){
      var t = new Date(); t.setDate(t.getDate() + d); t.setHours(h, 0, 0, 0); var ms = t.getTime(); if(ms < Date.now()) return;
      var c = null; try{ c = CFPrev.conditions(ms); }catch(e){} if(!c || !num(c.nota)) return;
      cand.forEach(function(e){
        var L = e.L, s = c.nota, mot = [];
        try{
          if(L.praia && CF.agua && CF.agua._A.dados){ var x = CF.agua.avaliar(idxP[L.praia], ms); if(x){ if(L.tipo === "foz"){ if(x.nv === 1){ s += 6; mot.push("água meio turva, boa para robalo"); } else if(x.nv === 2) s -= 12; } else { s -= x.risco * 0.25; if(x.nv === 0) mot.push("água limpa"); } } }
          if(L.tipo === "costao" && CF.marVivo){ var o = CF.marVivo.amostra("ondas", L.la, L.lo, CF.marVivo.posTempoEm(ms)); if(o && num(o.v)){ if(o.v > 1.4){ s -= 25; } else if(o.v < 0.9){ s += 5; mot.push("mar calmo no costão"); } } }
        }catch(er){}
        if(L.ilha) s -= 4;
        if(!best || s > best.s) best = { e: e, t: ms, s: Math.round(Math.max(0, Math.min(100, s))), mot: mot, c: c };
      });
    });
    return best;
  }
  function quandoTxt(ms){ var d = new Date(ms), h = new Date(); h.setHours(0, 0, 0, 0); var dd = Math.round((new Date(ms).setHours(0, 0, 0, 0) - h.getTime()) / 86400000); return (dd === 0 ? "hoje" : dd === 1 ? "amanhã" : ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d.getDay()]) + " às " + d.getHours() + "h"; }

  /* cartões de imagem */
  function cartao(e, tituloTop){
    return new Promise(function(ok){
      var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var x = cv.getContext("2d");
      var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0b3a46"); g.addColorStop(0.55, "#082a33"); g.addColorStop(1, "#04161c"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.globalAlpha = 0.12; x.strokeStyle = "#43c5b0"; x.lineWidth = 3; for(var k = 0; k < 8; k++){ x.beginPath(); for(var i = 0; i <= W; i += 20){ var y = 980 + k * 42 + Math.sin(i / 70 + k) * 12; if(i) x.lineTo(i, y); else x.moveTo(i, y); } x.stroke(); } x.globalAlpha = 1;
      var nv = e.nivel || 1, cor = NIVEL[nv].c;
      x.fillStyle = "rgba(255,255,255,.55)"; x.font = "700 34px sans-serif"; x.textAlign = "center"; x.fillText((tituloTop || (nv === 1 ? "LUGAR DESBLOQUEADO" : "NÍVEL " + NIVEL[nv].n.toUpperCase())), W / 2, 150);
      x.save(); x.translate(W / 2, 400); x.beginPath(); x.arc(0, 0, 175, 0, Math.PI * 2); x.fillStyle = cor; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 40; x.fill(); x.shadowBlur = 0;
      x.lineWidth = 8; x.strokeStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.arc(0, 0, 135, 0, Math.PI * 2); x.stroke();
      x.fillStyle = "rgba(0,0,0,.55)"; x.font = "900 70px sans-serif"; x.textBaseline = "middle"; x.fillText(NIVEL[nv].n.toUpperCase(), 0, 0); x.restore();
      x.textBaseline = "alphabetic"; x.fillStyle = "#fff"; x.font = "900 76px sans-serif";
      var nome = e.L.n.split(" e ")[0].split(" (")[0], lin = [], pal = nome.split(" "), cur = "";
      pal.forEach(function(p){ var t2 = cur ? cur + " " + p : p; if(x.measureText(t2).width > 920 && cur){ lin.push(cur); cur = p; } else cur = t2; }); lin.push(cur);
      lin.slice(0, 2).forEach(function(l, i){ x.fillText(l, W / 2, 700 + i * 86); });
      var y0 = 700 + Math.min(2, lin.length) * 86 + 10;
      x.fillStyle = "#7fe3cf"; x.font = "700 40px sans-serif"; x.fillText(TIPO[e.L.tipo].n + (e.L.reg ? " · " + e.L.reg : ""), W / 2, y0);
      var esp = Object.keys(e.peixes || {}).map(function(p){ return CFPeixes.porId[p] ? CFPeixes.porId[p].nome : p; });
      x.fillStyle = "rgba(255,255,255,.88)"; x.font = "600 40px sans-serif";
      if(esp.length) x.fillText(esp.slice(0, 4).join(" · "), W / 2, y0 + 80);
      var c = null; try{ c = CFPrev.conditions(Date.now()); }catch(er){}
      var dt = new Date(), info = dt.getDate() + " de " + MESES_L[dt.getMonth()] + " de " + dt.getFullYear() + (c && c.mare ? " · maré " + c.mare : "");
      x.fillStyle = "rgba(255,255,255,.6)"; x.font = "500 34px sans-serif"; x.fillText(info, W / 2, y0 + 140);
      if(e.juntos){ x.fillStyle = "#ff8fa3"; x.font = "800 36px sans-serif"; x.fillText("Desbloqueado pelo casal", W / 2, y0 + 200); }
      x.fillStyle = "#f2c45a"; x.font = "900 44px serif"; x.fillText("Pesca CF", W / 2, H - 110);
      x.fillStyle = "rgba(255,255,255,.55)"; x.font = "500 28px sans-serif"; x.fillText("Casal Firmino · Ubatuba", W / 2, H - 66);
      ok(cv.toDataURL("image/jpeg", 0.9));
    });
  }
  function compartilharLugar(e){
    if(CF.stories){ CF.stories.abrir("lugar", { e: e }); return; }
    cartao(e).then(function(img){
      var txt = (e.nivel === 1 ? "Desbloqueei " : "Cheguei no nível " + NIVEL[e.nivel].n.toLowerCase() + " em ") + e.L.n.split(" e ")[0] + " no app Pesca CF!";
      try{ enviarFotos([img], txt, false); }catch(er){ toast("Não consegui compartilhar."); }
    });
  }

  /* comemoração */
  var fila = [];
  function comemorar(){
    if(!fila.length || $("cqFesta")) return;
    var cel = $("cfCelebra"), aberta = document.querySelector(".cfs.show,.cfs.on,.cfs.open");
    if((cel && cel.classList.contains("show")) || aberta){ clearTimeout(comemorar.t); comemorar.t = setTimeout(comemorar, 1500); return; }
    fila.sort(function(a, b){ return b.nivel - a.nivel; });
    var e = fila.shift(), resto = fila.length; fila = [];
    if(resto) setTimeout(function(){ toast("E mais " + resto + " lugar" + (resto > 1 ? "es" : "") + " subiu de nível. Veja em Lugares."); }, 2500);
    var sub = e.nivel === 1 ? "Lugar desbloqueado!" : "Subiu para " + NIVEL[e.nivel].n.toLowerCase() + "!";
    var d = document.createElement("div"); d.id = "cqFesta"; d.className = "cq-festa";
    d.innerHTML = "<div class='cq-fbox'><div class='cq-raios'></div>" + medalha(e.nivel, e.L.tipo, 110, e.juntos) + "<small>" + sub + "</small><b>" + esc(e.L.n.split(" e ")[0]) + "</b><p>" + esc(NIVEL[e.nivel].d || "") + (e.juntos ? " · com a dupla" : "") + "</p>" +
      "<div class='cq-fbt'><button class='btn btn-outline' data-cqf='ver'>Ver ficha</button><button class='btn' data-cqf='comp'>" + I("share", "i-xs") + "Compartilhar</button></div><button class='cq-fx' data-cqf='x'>" + I("close") + "</button></div>";
    document.body.appendChild(d); haptic(30);
    d.addEventListener("click", function(ev){
      var b = ev.target.closest("[data-cqf]"); if(!b && ev.target !== d) return;
      var a = b ? b.getAttribute("data-cqf") : "x"; d.parentNode.removeChild(d);
      if(a === "ver") ficha(e.L.id); else if(a === "comp") compartilharLugar(e);
    });
  }
  var salvouEm = 0;
  document.addEventListener("click", function(ev){ if(ev.target.closest && ev.target.closest("#fSave")) salvouEm = Date.now(); }, true);
  function verificar(){
    var E = estado(), vis = ls(KV, null), novo = !vis;
    vis = vis || {};
    var porId = {}; try{ listRegs().forEach(function(r){ porId[r.id] = r; }); }catch(er){}
    var acabouDeSalvar = Date.now() - salvouEm < 20000;
    var meuRecente = function(e){ return acabouDeSalvar && e.regs.some(function(id){ var r = porId[id]; return r && (!r.autor || !cfg.dono || r.autor === cfg.dono); }); };
    Object.keys(E).forEach(function(k){ var e = E[k]; if(e.nivel > (vis[k] || 0)){ if(!novo){ if(meuRecente(e)) fila.push(e); else toast((e.nivel === 1 ? "Lugar desbloqueado: " : "Novo nível em ") + e.L.n.split(" e ")[0]); } vis[k] = e.nivel; } });
    lsSet(KV, vis);
    var des = ls(KD, {}), mudou = false;
    desafiosAtivos().forEach(function(d){ var p = progresso(d, E); var ch = d.id + "@" + p.J.chave; if(p.ok && !des[ch]){ des[ch] = Date.now(); mudou = true; if(!novo) toast("Desafio cumprido: " + d.n + "!"); } });
    if(mudou) lsSet(KD, des);
    renderCard(E); desenharMapa(E);
    if(fila.length) setTimeout(comemorar, 600);
  }

  /* selos e recordes */
  function selos(E){
    E = E || estado(); var R = resumo(E), soltos = 0, juntosN = 0, lixo = 0;
    regsPesca().forEach(function(r){ (r.capturas || []).forEach(function(c){ if(c.solto) soltos += +c.qtd || 1; }); });
    Object.keys(E).forEach(function(k){ if(E[k].juntos) juntosN++; });
    try{ lixo = CF.extras9 ? CF.extras9.lixoTotal() : 0; }catch(e){}
    var mk = function(n, v, metas, ic, txt){ var nv = metas.filter(function(m){ return v >= m; }).length; return { n: n, v: v, metas: metas, nv: nv, ic: ic, txt: txt, prox: metas[nv] || null }; };
    return [mk("Desbravador", R.desbl, [3, 10, 20], "map", "lugares desbloqueados"), mk("Guardião", soltos, [5, 20, 50], "heart", "peixes soltos"),
      mk("Casal no mar", juntosN, [1, 5, 10], "heart", "lugares desbloqueados juntos"), mk("Praia limpa", lixo, [10, 50, 150], "check", "itens de lixo recolhidos"),
      mk("Rio e mar", R.porTipo.foz ? R.porTipo.foz.d : 0, [1, 4, 8], "route", "fozes de rio desbloqueadas")];
  }
  function semanaDe(t){ var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); }
  function recordes(){
    var regs = (function(){ try{ return listRegs().filter(function(r){ return r.tipo !== "ponto" && !r.apagado; }); }catch(e){ return []; } })();
    var maior = {}, mes = {}, semanas = {};
    regs.forEach(function(r){
      var t = tsReg(r); if(t) semanas[semanaDe(t)] = 1;
      var k = (r.data || "").slice(0, 7); if(k) mes[k] = (mes[k] || 0) + totalPeixes(r);
      (r.capturas || []).forEach(function(c){
        var p = pidDe(c), nm = p && CFPeixes.porId[p] ? CFPeixes.porId[p].nome : c.esp; if(!nm) return;
        var m = maior[nm] || (maior[nm] = { tam: null, peso: null, qtd: 0, rTam: null, rPeso: null });
        m.qtd += +c.qtd || 1;
        if(num(c.tam) && (m.tam === null || c.tam > m.tam)){ m.tam = c.tam; m.rTam = r; }
        if(num(c.peso) && (m.peso === null || c.peso > m.peso)){ m.peso = c.peso; m.rPeso = r; }
      });
    });
    var ws = Object.keys(semanas).map(Number).sort(function(a, b){ return a - b; }), seq = 0, melhorSeq = 0, ant = null;
    ws.forEach(function(w){ seq = ant !== null && Math.round((w - ant) / (7 * 86400000)) === 1 ? seq + 1 : 1; melhorSeq = Math.max(melhorSeq, seq); ant = w; });
    var atual = 0; if(ws.length){ var hoje = semanaDe(Date.now()), ult = ws[ws.length - 1]; var gap = Math.round((hoje - ult) / (7 * 86400000)); atual = gap <= 1 ? seq : 0; }
    var mm = Object.keys(mes).sort(function(a, b){ return mes[b] - mes[a]; })[0];
    return { maior: maior, mesTop: mm ? { k: mm, v: mes[mm] } : null, seqAtual: atual, seqMelhor: melhorSeq, saidas: regs.length };
  }
  function abrirRecordes(){
    var R = recordes(), h = "";
    h += "<div class='cq-rec-top'><div><b>" + R.saidas + "</b><span>saídas</span></div><div><b>" + R.seqAtual + "</b><span>semanas seguidas agora</span></div><div><b>" + R.seqMelhor + "</b><span>melhor sequência</span></div></div>";
    if(R.mesTop){ var p = R.mesTop.k.split("-"); h += "<div class='fx-box ok'><b>" + I("trophy") + "Mês mais forte</b><p>" + MESES_L[+p[1] - 1] + " de " + p[0] + ": " + R.mesTop.v + " peixes</p></div>"; }
    var ks = Object.keys(R.maior).sort(function(a, b){ return (R.maior[b].tam || 0) - (R.maior[a].tam || 0); });
    h += "<div class='fl-sec'>Seu maior peixe de cada espécie</div>";
    h += ks.length ? "<div class='cq-rec'>" + ks.map(function(k){ var m = R.maior[k], r = m.rTam || m.rPeso; return "<button data-cqrv='" + (r ? esc(r.id) : "") + "'><b>" + esc(k) + "</b><span>" + (num(m.tam) ? fmtNum(m.tam, 0) + " cm" : "") + (num(m.tam) && num(m.peso) ? " · " : "") + (num(m.peso) ? fmtNum(m.peso, 1) + " kg" : "") + (!num(m.tam) && !num(m.peso) ? "sem medida" : "") + "</span><em>" + m.qtd + " no total</em></button>"; }).join("") + "</div>" : "<p class='fx-nota'>Registre seus peixes com o tamanho (cm) ou o peso para aparecerem aqui.</p>";
    h += "<p class='fx-nota'>A sequência conta semanas (domingo a sábado) com pelo menos uma pescaria registrada.</p>";
    var b = folhaCq("sheetCqRec", "Seus recordes", h);
    b.onclick = function(e){ var x = e.target.closest("[data-cqrv]"); if(x && x.getAttribute("data-cqrv")){ closeSheet("sheetCqRec"); var id = x.getAttribute("data-cqrv"); setTimeout(function(){ try{ openView(id); }catch(er){} }, 250); } };
  }

  /* resumo do mês */
  function dadosMes(ano, mes){
    var ini = new Date(ano, mes, 1).getTime(), fim = new Date(ano, mes + 1, 1).getTime();
    var regs = regsPesca().concat([]).filter(function(r){ var t = tsReg(r); return t >= ini && t < fim; });
    try{ regs = listRegs().filter(function(r){ var t = tsReg(r); return r.tipo !== "ponto" && !r.apagado && t >= ini && t < fim; }); }catch(e){}
    var peixes = 0, esp = {}, melhor = null, soltos = 0;
    regs.forEach(function(r){ var n = totalPeixes(r); peixes += n; if(!melhor || n > totalPeixes(melhor)) melhor = r; (r.capturas || []).forEach(function(c){ var p = pidDe(c), nm = p && CFPeixes.porId[p] ? CFPeixes.porId[p].nome : c.esp; if(nm) esp[nm] = (esp[nm] || 0) + (+c.qtd || 1); if(c.solto) soltos += +c.qtd || 1; }); });
    var antes = {}; regsPesca().forEach(function(r){ if(tsReg(r) < ini){ var L = lugarDe(r); if(L) antes[L.id] = 1; } });
    var novos = {}; regs.forEach(function(r){ if(!num(r.lat)) return; var L = lugarDe(r); if(L && !antes[L.id]) novos[L.id] = L.n.split(" e ")[0]; });
    return { ano: ano, mes: mes, saidas: regs.length, peixes: peixes, esp: esp, melhor: melhor, soltos: soltos, novos: Object.keys(novos).map(function(k){ return novos[k]; }) };
  }
  function cartaoMes(D){
    var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; var x = cv.getContext("2d");
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0d4552"); g.addColorStop(1, "#04161c"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,.6)"; x.font = "700 36px sans-serif"; x.fillText("RESUMO DO MÊS", W / 2, 130);
    x.fillStyle = "#fff"; x.font = "900 96px sans-serif"; x.fillText(MESES_L[D.mes].replace(/^./, function(c){ return c.toUpperCase(); }) + " " + D.ano, W / 2, 245);
    var box = function(cx, cy, v, t){ x.fillStyle = "rgba(255,255,255,.07)"; x.beginPath(); if(x.roundRect) x.roundRect(cx - 230, cy - 120, 460, 220, 36); else x.rect(cx - 230, cy - 120, 460, 220); x.fill(); x.fillStyle = "#f2c45a"; x.font = "900 110px sans-serif"; x.fillText(String(v), cx, cy + 20); x.fillStyle = "rgba(255,255,255,.75)"; x.font = "600 36px sans-serif"; x.fillText(t, cx, cy + 75); };
    box(290, 470, D.saidas, D.saidas === 1 ? "pescaria" : "pescarias"); box(790, 470, D.peixes, D.peixes === 1 ? "peixe" : "peixes");
    box(290, 730, Object.keys(D.esp).length, "espécies"); box(790, 730, D.novos.length, D.novos.length === 1 ? "lugar novo" : "lugares novos");
    x.fillStyle = "#7fe3cf"; x.font = "700 40px sans-serif";
    var y = 920, top = Object.keys(D.esp).sort(function(a, b){ return D.esp[b] - D.esp[a]; }).slice(0, 3);
    if(top.length){ x.fillText("Mais pegos: " + top.join(", "), W / 2, y); y += 70; }
    if(D.melhor && totalPeixes(D.melhor)){ var p = (D.melhor.data || "").split("-"); x.fillStyle = "rgba(255,255,255,.85)"; x.font = "600 38px sans-serif"; x.fillText("Melhor dia: " + (p[2] || "") + "/" + (p[1] || "") + (D.melhor.local ? " em " + D.melhor.local.slice(0, 28) : "") + " · " + totalPeixes(D.melhor) + " peixes", W / 2, y); y += 66; }
    if(D.soltos){ x.fillStyle = "#9be7a8"; x.fillText(D.soltos + " peixe" + (D.soltos > 1 ? "s" : "") + " devolvido" + (D.soltos > 1 ? "s" : "") + " ao mar", W / 2, y); }
    x.fillStyle = "#f2c45a"; x.font = "900 44px serif"; x.fillText("Pesca CF", W / 2, H - 110);
    x.fillStyle = "rgba(255,255,255,.55)"; x.font = "500 28px sans-serif"; x.fillText("Casal Firmino · Ubatuba", W / 2, H - 66);
    return cv.toDataURL("image/jpeg", 0.9);
  }
  function abrirMes(ano, mes){
    var hoje = new Date(); if(ano === undefined){ ano = hoje.getFullYear(); mes = hoje.getMonth(); if(hoje.getDate() <= 5){ mes--; if(mes < 0){ mes = 11; ano--; } } }
    var D = dadosMes(ano, mes), img = cartaoMes(D);
    var h = "<div class='cq-mes-nav'><button class='pchip' data-cqm='-1'>" + I("left", "i-xs") + "</button><b>" + MESES_L[mes] + " de " + ano + "</b><button class='pchip' data-cqm='1'>" + I("right", "i-xs") + "</button></div>";
    h += "<img class='cq-mes-img' src='" + img + "' alt='Resumo do mês'>";
    h += "<div class='cq-fbt'><button class='btn' data-cqm='comp'>" + I("share", "i-xs") + "Compartilhar</button></div>";
    var b = folhaCq("sheetCqMes", "Resumo do mês", h);
    b.onclick = function(e){
      var x = e.target.closest("[data-cqm]"); if(!x) return; var v = x.getAttribute("data-cqm");
      if(v === "comp"){ try{ enviarFotos([img], "Meu mês de pesca: " + D.saidas + " pescarias e " + D.peixes + " peixes (app Pesca CF).", false); }catch(er){} return; }
      var m = mes + (+v), a = ano; if(m < 0){ m = 11; a--; } if(m > 11){ m = 0; a++; } abrirMes(a, m);
    };
  }

  /* folhas */
  function folhaCq(id, titulo, corpo){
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
  function nomeP(id){ var p = CFPeixes.porId[id]; return p ? p.nome : id; }
  function infoEspecie(id){
    var p = CFPeixes.porId[id]; if(!p) return null; var sp = null;
    try{ var lista = CFPrev.species(); sp = lista.filter(function(s){ return s.id === (p.prev || p.id); })[0]; }catch(e){}
    if(!sp) return { nome: p.nome };
    var mares = sp.tide ? Object.keys(sp.tide).sort(function(a, b){ return sp.tide[b] - sp.tide[a]; })[0] : null;
    return { nome: p.nome, mare: mares, meses: sp.meses ? sp.meses.map(function(m){ return MESES[m]; }) : null, isca: sp.how && sp.how.isca };
  }
  function ficha(id){
    var E = estado(), e = E[id]; if(!e) return; var L = e.L;
    var h = "<div class='cq-fic-top'>" + medalha(e.nivel, L.tipo, 64, e.juntos) + "<div><small>" + TIPO[L.tipo].n + (L.reg ? " · " + L.reg : "") + "</small><b>" + esc(L.n) + "</b><span>" + (e.nivel ? NIVEL[e.nivel].n + " · " + e.vis + " pescaria" + (e.vis > 1 ? "s" : "") + " · " + e.qtd + " peixe" + (e.qtd === 1 ? "" : "s") : "Ainda não desbloqueado: registre uma pescaria aqui (com o local no mapa)") + "</span></div></div>";
    if(e.juntos) h += "<p class='cq-casal'>" + I("heart", "i-xs") + "Desbloqueado pelo casal</p>";
    h += "<div class='fl-sec'>Peixes deste lugar</div><div class='cq-col'>" + L.peixes.map(function(pid){ var pego = !!e.peixes[pid]; return "<div class='cq-pe" + (pego ? " ok" : "") + "'>" + CFPeixes.desenho(pid) + "<span>" + esc(nomeP(pid)) + "</span>" + (pego ? "<em>" + e.peixes[pid] + "</em>" : "") + "</div>"; }).join("") + "</div>";
    var nPeg = L.peixes.filter(function(p){ return e.peixes[p]; }).length;
    h += "<p class='fx-nota'>" + nPeg + " de " + L.peixes.length + " espécies pegas aqui. As que faltam aparecem escuras.</p>";
    var dicas = L.peixes.slice(0, 3).map(infoEspecie).filter(function(x){ return x && (x.mare || x.isca); });
    if(dicas.length){
      h += "<div class='fl-sec'>Como pescar aqui</div>";
      h += dicas.map(function(x){ return "<div class='cq-dica'><b>" + esc(x.nome) + "</b><span>" + (x.mare ? "maré " + esc(x.mare) : "") + (x.meses ? " · melhor em " + esc(x.meses.join(", ")) : "") + "</span>" + (x.isca ? "<span>Isca: " + esc(x.isca) + "</span>" : "") + "</div>"; }).join("");
    }
    if(L.tipo === "foz" && CF.extras9 && CF.extras9.tabuaFozHtml) h += CF.extras9.tabuaFozHtml(L);
    h += "<div class='fl-sec'>Cuidado</div><p class='cq-cui'>" + I("alert", "i-xs") + esc(L.cuidado) + "</p>";
    if(L.tipo === "foz") h += "<p class='fx-nota'>Lista de fozes sugerida pelo app, a conferir com quem pesca na região. Rios dentro do Parque Estadual da Serra do Mar não entram no jogo: lá a pesca é proibida. Confira também a piracema e as regras de pesca em água doce.</p>";
    h += "<div class='cq-fbt'><button class='btn btn-outline' data-cqa='mapa'>" + I("map", "i-xs") + "Ver no mapa</button><button class='btn btn-outline' data-cqa='prev'>" + I("wave", "i-xs") + "Previsão daqui</button>" + (e.nivel ? "<button class='btn' data-cqa='comp'>" + I("share", "i-xs") + "Cartão</button>" : "") + "</div>";
    var b = folhaCq("sheetCqFic", TIPO[L.tipo].n, h);
    b.onclick = function(ev){
      var x = ev.target.closest("[data-cqa]"); if(!x) return; var a = x.getAttribute("data-cqa");
      if(a === "comp") compartilharLugar(e);
      else if(a === "prev"){ try{ CFPrev.setPlace(L.la, L.lo, L.n.split(" e ")[0]); }catch(er){} closeSheet("sheetCqFic"); go("home"); toast("Previsão para " + L.n.split(" e ")[0]); }
      else if(a === "mapa"){ closeSheet("sheetCqFic"); verNoMapa(L); }
    };
  }
  function verNoMapa(L){
    lsSet(KM, true); go("mapa");
    var n = 0; (function t(){ if(!MapC.map){ if(++n < 30) setTimeout(t, 200); return; } desenharMapa(); MapC.map.setView([L.la, L.lo], 14); })();
  }
  function abrir(aba){
    var E = estado(), R = resumo(E), h = "";
    h += "<div class='cq-prog'><div><b>" + R.desbl + "</b><span>de " + R.total + " lugares</span></div><i><em style='width:" + Math.round(R.desbl / R.total * 100) + "%'></em></i><div class='cq-nv'>" + [3, 2, 1].map(function(n){ return "<span>" + medalha(n, "praia", 20) + R.n[n] + "</span>"; }).join("") + "</div></div>";
    var rt = rota(E);
    if(rt) h += "<button class='cq-rota' data-cqid='" + rt.e.L.id + "'>" + I("route") + "<span><small>Rota da semana</small><b>" + esc(rt.e.L.n.split(" e ")[0]) + "</b><em>" + quandoTxt(rt.t) + " · nota " + rt.s + (rt.mot.length ? " · " + esc(rt.mot[0]) : "") + "</em></span>" + I("right", "i-xs") + "</button>";
    var ds = desafiosAtivos();
    h += "<div class='fl-sec'>Desafios da estação</div><div class='cq-des'>" + ds.map(function(d){ var p = progresso(d, E); return "<div class='" + (p.ok ? "ok" : "") + "'><b>" + (p.ok ? I("check", "i-xs") : "") + esc(d.n) + "</b><span>" + esc(d.txt) + "</span><i><em style='width:" + Math.round(p.v / p.meta * 100) + "%'></em></i><small>" + p.v + "/" + p.meta + " · até " + p.fimTxt + "</small></div>"; }).join("") + "</div>";
    var S = selos(E);
    h += "<div class='fl-sec'>Selos</div><div class='cq-selos'>" + S.map(function(s){ return "<div class='n" + s.nv + "'><i>" + I(s.ic) + "</i><b>" + esc(s.n) + "</b><span>" + s.v + " " + esc(s.txt) + "</span><small>" + (s.prox ? "próximo: " + s.prox : "completo") + "</small></div>"; }).join("") + "</div>";
    ["foz", "costao", "praia"].forEach(function(tp){
      var ls2 = Object.keys(E).map(function(k){ return E[k]; }).filter(function(e){ return e.L.tipo === tp; }).sort(function(a, b){ return b.nivel - a.nivel; });
      var pt = R.porTipo[tp] || { d: 0, t: 0 };
      h += "<div class='fl-sec'>" + (tp === "foz" ? "Fozes de rio com peixe" : tp === "costao" ? "Costões e ilhas" : "Praias") + " · " + pt.d + "/" + pt.t + "</div><div class='cq-grade'>" +
        ls2.map(function(e){ return "<button data-cqid='" + e.L.id + "' class='n" + e.nivel + "'>" + medalha(e.nivel, e.L.tipo, 44, e.juntos) + "<span>" + esc(e.L.n.split(" e ")[0].replace(/^Foz do /, "").split(" (")[0]) + "</span></button>"; }).join("") + "</div>";
    });
    h += "<div class='cq-fbt'><button class='btn btn-outline' data-cqx='rec'>" + I("trophy", "i-xs") + "Recordes</button><button class='btn btn-outline' data-cqx='mes'>" + I("calendar", "i-xs") + "Resumo do mês</button><button class='btn btn-outline' data-cqx='mapa'>" + I("map", "i-xs") + "Mapa</button></div>";
    h += "<p class='fx-nota'>Um lugar é desbloqueado quando você registra uma pescaria com o ponto no mapa perto dele. Bronze: pescou lá. Prata: pegou peixe. Ouro: pegou 3 espécies diferentes. O coração mostra os lugares desbloqueados pelo casal junto.</p>";
    var b = folhaCq("sheetCq", "Seus lugares de pesca", h);
    b.onclick = function(ev){
      var x = ev.target.closest("[data-cqid]"); if(x){ ficha(x.getAttribute("data-cqid")); return; }
      var y = ev.target.closest("[data-cqx]"); if(!y) return; var a = y.getAttribute("data-cqx");
      if(a === "rec") abrirRecordes(); else if(a === "mes") abrirMes(); else if(a === "mapa"){ closeSheet("sheetCq"); lsSet(KM, true); go("mapa"); setTimeout(function(){ desenharMapa(); try{ MapC.map.setView([-23.45, -45.06], 11); }catch(er){} }, 500); }
    };
  }

  /* cartão da tela inicial */
  function renderCard(E){
    var home = $("screen-home"); if(!home) return;
    var card = $("cqCard");
    if(!card){
      card = document.createElement("div"); card.id = "cqCard"; card.className = "cf-card cq-card";
      var fx = $("fxCard"), hc = $("hojeCard"); if(fx && fx.nextSibling) home.insertBefore(card, fx.nextSibling); else if(hc) home.insertBefore(card, hc); else home.appendChild(card);
      card.addEventListener("click", function(ev){ var x = ev.target.closest("[data-cqid]"); haptic(8); if(x) ficha(x.getAttribute("data-cqid")); else abrir(); });
    }
    E = E || estado(); var R = resumo(E), ds = desafiosAtivos(), d0 = null, p0 = null;
    for(var i = 0; i < ds.length; i++){ var p = progresso(ds[i], E); if(!p.ok){ d0 = ds[i]; p0 = p; break; } }
    var rt = null; try{ rt = rota(E); }catch(er){}
    card.innerHTML = "<div class='cq-ct'><b>" + I("trophy") + "Seus lugares de pesca</b><em>" + R.desbl + "/" + R.total + "</em></div>" +
      "<div class='cq-barra'><i style='width:" + Math.round(R.desbl / R.total * 100) + "%'></i></div>" +
      (rt ? "<div class='cq-ln' data-cqid='" + rt.e.L.id + "'>" + I("route", "i-xs") + "<span>Rota da semana: <b>" + esc(rt.e.L.n.split(" e ")[0]) + "</b> " + quandoTxt(rt.t) + "</span></div>" : "") +
      (d0 ? "<div class='cq-ln'>" + I("flag", "i-xs") + "<span>Desafio: <b>" + esc(d0.n) + "</b> " + p0.v + "/" + p0.meta + "</span></div>" : "");
  }

  /* mapa */
  var camada = null;
  function mapaLigado(){ return ls(KM, true) !== false; }
  function desenharMapa(E){
    var m = typeof MapC !== "undefined" ? MapC.map : null; if(!m) return;
    if(camada){ m.removeLayer(camada); camada = null; }
    if(!mapaLigado()) return;
    E = E || estado(); camada = L.layerGroup().addTo(m);
    Object.keys(E).forEach(function(k){
      var e = E[k];
      L.marker([e.L.la, e.L.lo], { zIndexOffset: -80, icon: L.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 15], html: "<div class='cq-mk" + (e.nivel ? "" : " off") + "'>" + medalha(e.nivel, e.L.tipo, 30, e.juntos) + "</div>" }) })
        .on("click", function(){ ficha(e.L.id); }).addTo(camada);
    });
  }
  function ligarMenu(){
    var menu = $("mapLayMenu"); if(!menu || $("cqSw")) return;
    var ult = menu.querySelector("[data-lay='baixar']");
    var b = document.createElement("button"); b.setAttribute("data-cqmapa", "1"); b.innerHTML = I("trophy") + "<span>Lugares para desbloquear</span><i class='mm-sw' id='cqSw'></i>";
    menu.insertBefore(b, ult);
    var sw = function(){ $("cqSw").classList.toggle("on", mapaLigado()); }; sw();
    menu.addEventListener("click", function(e){ if(!e.target.closest("[data-cqmapa]")) return; e.stopPropagation(); lsSet(KM, !mapaLigado()); sw(); desenharMapa(); }, true);
  }

  function wire(){
    ligarMenu();
    var ra = refreshAll;
    refreshAll = function(){ var r = ra.apply(this, arguments); try{ setTimeout(verificar, 50); }catch(e){} return r; };
    document.addEventListener("cf:aba", function(e){ if(e.detail === "tabMapa") setTimeout(function(){ desenharMapa(); }, 300); });
    var n = 0; (function t(){ if(typeof MapC === "undefined" || !MapC.map){ if(++n < 60) setTimeout(t, 500); return; } desenharMapa(); })();
    setTimeout(verificar, 1500);
  }
  return { wire: wire, abrir: abrir, ficha: ficha, lugares: lugares, estado: estado, resumo: resumo, rota: rota, progresso: progresso, desafiosAtivos: desafiosAtivos, DESAFIOS: DESAFIOS,
    selos: selos, recordes: recordes, abrirRecordes: abrirRecordes, abrirMes: abrirMes, dadosMes: dadosMes, cartao: cartao, verificar: verificar, lugarDe: lugarDe, FOZES: FOZES, medalha: medalha, janela: janela, renderCard: renderCard };
})();
CF.conquistas = Conquistas;
function wireConquistas(){ try{ Conquistas.wire(); }catch(e){} }
