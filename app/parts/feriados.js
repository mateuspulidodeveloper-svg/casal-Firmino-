/* Feriados de Ubatuba: calendário (nacionais, SP e município), feriadão com ponte, previsão de cada dia,
   melhor dia, praia cheia, temporada de verão, lembrete 2 dias antes. Sem internet: as datas são calculadas aqui. */
var Feriados = (function(){
  var DIA = 86400000;
  var SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var SEMF = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function d0(ms){ var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dt(y, m, d){ return new Date(y, m - 1, d).getTime(); }
  function soma(ms, n){ var d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); }
  /* Páscoa (algoritmo de Meeus/Jones/Butcher) */
  function pascoa(y){
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return dt(y, mes, dia);
  }
  function doAno(y){
    var p = pascoa(y);
    return [
      { t: dt(y, 1, 1), n: "Confraternização Universal", k: "nacional" },
      { t: soma(p, -48), n: "Carnaval", k: "facultativo", car: true },
      { t: soma(p, -47), n: "Carnaval", k: "facultativo", car: true },
      { t: soma(p, -2), n: "Sexta-feira Santa", k: "nacional" },
      { t: dt(y, 4, 21), n: "Tiradentes", k: "nacional" },
      { t: dt(y, 5, 1), n: "Dia do Trabalho", k: "nacional" },
      { t: soma(p, 60), n: "Corpus Christi", k: "facultativo" },
      { t: dt(y, 7, 9), n: "Revolução Constitucionalista", k: "estadual" },
      { t: dt(y, 9, 7), n: "Independência", k: "nacional" },
      { t: dt(y, 10, 12), n: "Nossa Senhora Aparecida", k: "nacional" },
      { t: dt(y, 10, 28), n: "Aniversário de Ubatuba", k: "municipal" },
      { t: dt(y, 11, 2), n: "Finados", k: "nacional" },
      { t: dt(y, 11, 15), n: "Proclamação da República", k: "nacional" },
      { t: dt(y, 11, 20), n: "Consciência Negra", k: "nacional" },
      { t: dt(y, 12, 25), n: "Natal", k: "nacional" }
    ];
  }
  var ROT = { nacional: "feriado nacional", estadual: "feriado em SP", municipal: "feriado em Ubatuba", facultativo: "ponto facultativo" };
  /* o feriadão: o dia, o fim de semana colado e a ponte (feriado na terça ou na quinta) */
  function bloco(f){
    var w = new Date(f.t).getDay(), ini = f.t, fim = f.t, ponte = null;
    if(w === 1) ini = soma(f.t, -2);
    else if(w === 5) fim = soma(f.t, 2);
    else if(w === 2){ ini = soma(f.t, -3); ponte = soma(f.t, -1); }
    else if(w === 4){ fim = soma(f.t, 3); ponte = soma(f.t, 1); }
    else if(w === 6) fim = soma(f.t, 1);
    else if(w === 0) ini = soma(f.t, -1);
    if(f.car) ponte = null;
    return { n: f.n, k: f.k, ini: ini, fim: fim, ponte: ponte, fer: [f.t] };
  }
  var CACHE = { y: 0, l: null };
  function blocos(){
    var y = new Date().getFullYear(); if(CACHE.y === y && CACHE.l) return CACHE.l;
    var l = doAno(y - 1).concat(doAno(y), doAno(y + 1)).map(bloco).sort(function(a, b){ return a.ini - b.ini; }), out = [];
    l.forEach(function(b){
      var u = out[out.length - 1];
      if(u && b.ini <= soma(u.fim, 1) && (u.n === b.n || b.ini <= u.fim)){ u.fim = Math.max(u.fim, b.fim); u.fer = u.fer.concat(b.fer); if(u.n !== b.n) u.n += " e " + b.n; if(b.ponte && !u.ponte) u.ponte = b.ponte; }
      else out.push({ n: b.n, k: b.k, ini: b.ini, fim: b.fim, ponte: b.ponte, fer: b.fer.slice() });
    });
    out.forEach(function(b){ b.dias = []; for(var t = b.ini; t <= b.fim; t = soma(t, 1)) b.dias.push(t); });
    CACHE.y = y; CACHE.l = out; return out;
  }
  function proximos(qtd){ var hoje = d0(Date.now()); return blocos().filter(function(b){ return b.fim >= hoje; }).slice(0, qtd || 8); }
  function proximo(){ return proximos(1)[0] || null; }
  function emDias(b){ return Math.round((b.ini - d0(Date.now())) / DIA); }
  function emFeriado(ms){ var t = d0(ms); return blocos().filter(function(b){ return t >= b.ini && t <= b.fim; })[0] || null; }
  function temporada(ms){
    var d = new Date(ms), m = d.getMonth() + 1, di = d.getDate();
    if((m === 12 && di >= 20) || m === 1) return "alta";
    if(m === 2 || m === 3 || (m === 12 && di < 20)) return "verao";
    return "";
  }
  /* 0 a 1: quanto as praias da cidade estão cheias nesse dia */
  function lotacao(ms){
    var b = emFeriado(ms), tp = temporada(ms), w = new Date(ms).getDay(), fds = w === 0 || w === 6;
    var v = b ? 1 : tp === "alta" ? (fds ? 1 : 0.7) : tp === "verao" ? (fds ? 0.6 : 0.2) : fds ? 0.3 : 0;
    return v;
  }
  function dataTxt(ms){ var d = new Date(ms); return SEM[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1); }
  function periodo(b){ return b.ini === b.fim ? SEMF[new Date(b.ini).getDay()] + ", " + dataTxt(b.ini).split(" ")[1] : dataTxt(b.ini) + " a " + dataTxt(b.fim); }
  function quandoTxt(b){ var n = emDias(b); return n <= 0 ? "é agora" : n === 1 ? "começa amanhã" : "em " + n + " dias"; }

  /* ---------- previsão do feriado, dia a dia ---------- */
  function previsao(b){
    var R = CF.stories && CF.stories._resumoDia, hoje = d0(Date.now()), maxD = 0;
    try{ maxD = CFPrev._t.state.weather.daily.time.length - 1; }catch(e){}
    var dias = b.dias.filter(function(t){ return t >= hoje; }).map(function(t){
      var off = Math.round((t - hoje) / DIA), r = off <= maxD && R ? R(off) : null, ag = null;
      try{ if(r && CF.agua && CF.agua.avaliarTodas){ var L = CF.agua.avaliarTodas(t + 12 * 3600000); if(L && L.length) ag = { limpas: L.filter(function(x){ return x.nv === 0; }).length, total: L.length }; } }catch(e){}
      return { t: t, off: off, r: r, ag: ag, ponte: b.ponte === t, fer: b.fer.indexOf(t) >= 0 };
    });
    var bi = -1, bn = -1; dias.forEach(function(x, i){ if(x.r && x.r.nota !== null && x.r.nota > bn){ bn = x.r.nota; bi = i; } });
    return { b: b, dias: dias, bi: bi, sem: dias.filter(function(x){ return !x.r; }).length, maxD: maxD };
  }

  /* ---------- tela do feriado ---------- */
  var F = { sel: 0 };
  function cor(s){ return s >= 75 ? "#3fd28a" : s >= 55 ? "#5fd6c2" : s >= 35 ? "#f2c45a" : "#ff6b6b"; }
  function nb(v, c){ return v === null || v === undefined || !isFinite(v) ? "--" : fmtNum(v, c || 0); }
  function folha(){
    if($("sheetFeriado")) return;
    var o = document.createElement("div"); o.className = "cfo z2"; o.id = "foFeriado"; document.body.appendChild(o);
    var s = document.createElement("div"); s.className = "cfs z2"; s.id = "sheetFeriado";
    s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Feriados e temporada</div><button class='close' data-close><svg class='i'><use href='#i-close'/></svg></button></div><div class='sheet-body' id='ferCorpo'></div>";
    document.body.appendChild(s);
    o.addEventListener("click", function(){ closeSheet("sheetFeriado"); });
    s.addEventListener("click", function(e){
      var b = e.target.closest("[data-fsel]"); if(b){ haptic(6); F.sel = +b.getAttribute("data-fsel"); render(); return; }
      if(e.target.closest("[data-fstory]")){ haptic(8); closeSheet("sheetFeriado"); setTimeout(function(){ CF.stories.abrir("feriado", { fi: F.sel }); }, 200); return; }
      if(e.target.closest("[data-fmapa]")){ closeSheet("sheetFeriado"); try{ CF.go("mapa"); setTimeout(function(){ if(CF.agua && CF.agua.abrir) CF.agua.abrir(); }, 300); }catch(er){} }
    });
    s.addEventListener("change", function(e){ if(e.target.id === "ferAv"){ try{ localStorage.setItem("cf_fer_av", e.target.checked ? "1" : "0"); agendarAvisos(true); }catch(er){} haptic(6); } });
  }
  function avisoLigado(){ try{ return localStorage.getItem("cf_fer_av") !== "0"; }catch(e){ return true; } }
  function render(){
    var L = proximos(8), b = L[F.sel] || L[0]; if(!b) return;
    var P = previsao(b), h = "";
    h += "<div class='fer-chips'>" + L.map(function(x, i){ return "<button class='pchip" + (x === b ? " on" : "") + "' data-fsel='" + i + "'>" + esc(x.n.split(" e ")[0]) + "<small>" + dataTxt(x.ini) + "</small></button>"; }).join("") + "</div>";
    h += "<div class='fer-topo'><div class='fer-cont'><b>" + (emDias(b) > 0 ? emDias(b) : "0") + "</b><span>" + (emDias(b) === 1 ? "dia" : "dias") + "</span></div><div><small>" + esc(ROT[b.k] || "feriado") + "</small><h3>" + esc(b.n) + "</h3><p>" + esc(periodo(b)) + " · " + quandoTxt(b) + "</p>" +
      (b.ponte ? "<em class='fer-ponte'>Ponte na " + SEMF[new Date(b.ponte).getDay()] + "</em>" : "") + (b.k === "municipal" ? "<em class='fer-ponte'>Confira o decreto da prefeitura</em>" : "") + "</div></div>";
    if(P.dias.length){
      if(P.bi >= 0){ var mb = P.dias[P.bi]; h += "<div class='fer-melhor'>" + I("star") + "<span>Melhor dia para pescar: <b>" + SEMF[new Date(mb.t).getDay()] + " " + new Date(mb.t).getDate() + "/" + (new Date(mb.t).getMonth() + 1) + "</b>" + (mb.r.notaH ? ", por volta das " + new Date(mb.r.notaH).getHours() + "h" : "") + "</span></div>"; }
      h += "<div class='fer-dias'>" + P.dias.map(function(x, i){
        var d = new Date(x.t), r = x.r;
        if(!r) return "<div class='fer-dia sem'><b>" + SEM[d.getDay()] + "</b><small>" + d.getDate() + "/" + (d.getMonth() + 1) + "</small><p>Previsão sai " + Math.max(1, x.off - P.maxD) + " dia" + (x.off - P.maxD > 1 ? "s" : "") + " antes</p></div>";
        var al = (r.mares || []).filter(function(m){ return m.tipo === "alta"; }).map(function(m){ var q = new Date(m.t); return q.getHours() + "h" + (q.getMinutes() ? String(q.getMinutes()).padStart(2, "0") : ""); });
        return "<div class='fer-dia" + (i === P.bi ? " melhor" : "") + "'><b>" + SEM[d.getDay()] + "</b><small>" + d.getDate() + "/" + (d.getMonth() + 1) + (x.ponte ? " · ponte" : "") + "</small>" +
          "<div class='fer-nota' style='--c:" + (r.nota !== null ? cor(r.nota) : "#56656b") + "'>" + (r.nota !== null ? Math.round(r.nota) : "--") + "</div>" +
          "<ul><li>" + I("rain", "i-xs") + nb(r.chuva) + " mm</li><li>" + I("wave", "i-xs") + nb(r.oMax, 1) + " m</li><li>" + I("wind", "i-xs") + nb(r.vMax) + " km/h</li><li>" + I("tide", "i-xs") + (al.join(" · ") || "--") + "</li>" +
          (x.ag ? "<li>" + I("drop", "i-xs") + x.ag.limpas + "/" + x.ag.total + " limpas</li>" : "") + "</ul></div>";
      }).join("") + "</div>";
    }
    h += "<div class='fer-box'><b>" + I("users", "i-xs") + "Praia cheia</b><ul>" +
      "<li>Vá cedo: das 5h às 8h o mar e a areia estão vazios e a água ainda está limpa.</li>" +
      "<li>Costões e pontas de praia lotam menos que o meio da praia.</li>" +
      "<li>Perto de píer e marina tem muito barco no feriado: a água fica mais escura.</li>" +
      "<li>A água das praias do centro turva mais com muita gente; o app já soma isso na água turva.</li></ul>" +
      "<button class='btn sm btn-outline' data-fmapa='1'>" + I("map") + "Ver a água das praias</button></div>";
    var tp = temporada(b.ini);
    if(tp) h += "<div class='fer-box'><b>" + I("sun", "i-xs") + (tp === "alta" ? "Alta temporada" : "Temporada de verão") + "</b><ul>" +
      "<li>Raio no fim da tarde é comum no verão: saia do mar e do costão ao primeiro trovão.</li>" +
      "<li>Calor forte: água, chapéu e protetor; leve gelo para o peixe.</li>" +
      "<li>Com mar quente aparece água-viva: marque no mapa da água para lembrar onde estava.</li>" +
      "<li>Trânsito na Rio-Santos e na Oswaldo Cruz: saia bem cedo.</li></ul></div>";
    h += "<div class='fer-box'><b>" + I("check", "i-xs") + "Antes de pescar</b><p>Confira o defeso e o tamanho mínimo dos peixes.</p><button class='btn sm btn-outline' data-legal='1'>" + I("check") + "Pesca legal em Ubatuba</button></div>";
    h += "<div class='set-row'><div>Lembrar 2 dias antes<small>Aviso no celular com a previsão do feriado.</small></div><label class='switch'><input type='checkbox' id='ferAv'" + (avisoLigado() ? " checked" : "") + "><i></i></label></div>";
    h += "<button class='btn' data-fstory='1'>" + I("share") + "Post do feriado para o story</button>";
    h += "<p class='note' style='font-style:normal;font-size:11px'>Feriados nacionais, de SP e de Ubatuba. Carnaval e Corpus Christi são ponto facultativo. A previsão do tempo cobre até " + (P.maxD + 1) + " dias.</p>";
    $("ferCorpo").innerHTML = h;
  }
  function abrir(i){ folha(); F.sel = i || 0; render(); openSheet("sheetFeriado"); }

  /* ---------- faixa na tela inicial ---------- */
  function faixa(){
    var home = $("screen-home"); if(!home) return;
    var el = $("ferFaixa"), b = proximo(), n = b ? emDias(b) : 99, tp = temporada(Date.now());
    if(!b || n > 30){ if(el) el.remove(); return; }
    if(!el){ el = document.createElement("button"); el.id = "ferFaixa"; el.className = "fer-faixa"; var ref = $("uiResumo") || home.querySelector(".panel-hero"); if(ref) ref.parentNode.insertBefore(el, ref.nextSibling); else home.insertBefore(el, home.firstChild); el.addEventListener("click", function(){ haptic(8); abrir(0); }); }
    el.innerHTML = "<i>" + I("calendar") + "</i><span><small>" + (n <= 0 ? "Feriado agora" : "Feriado " + quandoTxt(b)) + (tp === "alta" ? " · alta temporada" : "") + "</small><b>" + esc(b.n) + "</b><em>" + esc(periodo(b)) + (b.ponte ? " · ponte" : "") + "</em></span>" + (n > 0 ? "<strong>" + n + "<small>" + (n === 1 ? "dia" : "dias") + "</small></strong>" : "") + I("right", "i-xs");
  }

  /* ---------- aviso 2 dias antes ---------- */
  function avisos(){
    if(!avisoLigado()) return [];
    var out = [], agora = Date.now();
    proximos(4).forEach(function(b){
      var t = soma(b.ini, -2) + 19 * 3600000; if(t <= agora + 60000 || t > agora + 40 * DIA) return;
      out.push({ id: "fer" + b.ini, t: t, titulo: "Feriado chegando: " + b.n, texto: periodo(b) + ". Abra o Pesca CF para ver o melhor dia para pescar e a água das praias." });
    });
    return out;
  }

  function wire(){ faixa(); setInterval(faixa, 30 * 60000); document.addEventListener("visibilitychange", function(){ if(!document.hidden) faixa(); }); }
  return { wire: wire, blocos: blocos, proximos: proximos, proximo: proximo, emDias: emDias, emFeriado: emFeriado, temporada: temporada, lotacao: lotacao, previsao: previsao, periodo: periodo, quandoTxt: quandoTxt, dataTxt: dataTxt, abrir: abrir, avisos: avisos, ROT: ROT };
})();
CF.feriados = Feriados;
function wireFeriados(){ try{ Feriados.wire(); }catch(e){} }
