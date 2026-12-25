/* ===== Clima da semana: visão da semana inteira (botão Semana ao lado dos dias) e widgets ===== */
var Semana = (function(){
  var DN = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], DC = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
  var modo = false, aba = "dias", CACHE = { k: "", v: null };
  var p2 = function(n){ return (n < 10 ? "0" : "") + n; };
  var hmS = function(ms){ var d = new Date(ms); return p2(d.getHours()) + ":" + p2(d.getMinutes()); };
  var hS = function(ms){ return p2(new Date(ms).getHours()) + "h"; };
  var iso = function(ms){ var d = new Date(ms); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); };
  var corNota = function(n){ return n == null || !isFinite(n) ? "#7b9aa3" : n >= 75 ? "#3fd28a" : n >= 55 ? "#5fd6c2" : n >= 35 ? "#f2c45a" : "#ff6b6b"; };
  var num1 = function(v){ return String(Math.round(v * 10) / 10).replace(".", ","); };
  var sul = function(g){ return g != null && g >= 135 && g <= 250; };

  /* ---------- dados de cada dia ---------- */
  function dados(){
    var st = window.CFPrev && CFPrev.state, W = st && st.weather;
    if(!W || !W.daily || !W.daily.time || !W.hourly) return null;
    var M = st.marine || null, k = (st.atualizadoEm || "") + "|" + W.daily.time[0] + "|" + iso(Date.now()) + "|" + new Date().getHours() + "|" + (CFPrev.place().nome || "");
    if(CACHE.k === k && CACHE.v) return CACHE.v;
    var D = W.daily, H = W.hourly, MH = M && M.hourly, MD = M && M.daily, mt = MH && MH.time || [];
    var mares = []; try{ mares = CFPrev.mares() || []; }catch(e){}
    var fer = []; try{ fer = CF.feriados ? CF.feriados.blocos() : []; }catch(e){}
    var agora = Date.now(), dias = [], b0 = D.time.indexOf(iso(agora));
    if(b0 < 0){ if(agora < new Date(D.time[0] + "T00:00:00").getTime()) b0 = 0; else return null; }
    for(var i = b0; i < Math.min(b0 + 7, D.time.length); i++){
      var r = i - b0, d0 = new Date(D.time[i] + "T00:00:00").getTime(), dt = new Date(d0), di = { i: r, ix: i, d0: d0, iso: D.time[i], dow: dt.getDay() };
      di.nome = r === 0 ? "hoje" : r === 1 ? "amanhã" : DN[di.dow];
      di.curto = r === 0 ? "HOJE" : DC[di.dow];
      di.data = p2(dt.getDate()) + "/" + p2(dt.getMonth() + 1);
      di.tmax = D.temperature_2m_max ? D.temperature_2m_max[i] : null;
      di.tmin = D.temperature_2m_min ? D.temperature_2m_min[i] : null;
      di.mm = D.precipitation_sum ? D.precipitation_sum[i] || 0 : 0;
      di.ventoMax = D.wind_speed_10m_max ? D.wind_speed_10m_max[i] : null;
      di.nascer = D.sunrise && D.sunrise[i] ? new Date(D.sunrise[i]).getTime() : null;
      di.por = D.sunset && D.sunset[i] ? new Date(D.sunset[i]).getTime() : null;
      var prob = 0, nuv = 0, nn = 0, vMax = -1, vDir = null, pMin = 9999, pMax = 0, agua = 0, na = 0, ondaH = 0, melhor = null;
      for(var h = 0; h < H.time.length; h++){
        if(H.time[h].slice(0, 10) !== di.iso) continue;
        var hr = +H.time[h].slice(11, 13), ms = new Date(H.time[h]).getTime();
        var pp = H.precipitation_probability ? H.precipitation_probability[h] : null; if(pp != null && pp > prob) prob = pp;
        if(hr >= 7 && hr <= 17 && H.cloud_cover && H.cloud_cover[h] != null){ nuv += H.cloud_cover[h]; nn++; }
        var vv = H.wind_speed_10m ? H.wind_speed_10m[h] : null; if(vv != null && vv > vMax){ vMax = vv; vDir = H.wind_direction_10m ? H.wind_direction_10m[h] : null; }
        var pr = H.pressure_msl ? H.pressure_msl[h] : null; if(pr != null){ pMin = Math.min(pMin, pr); pMax = Math.max(pMax, pr); }
        var mi = mt.indexOf(H.time[h]);
        if(mi >= 0){ var sst = MH.sea_surface_temperature ? MH.sea_surface_temperature[mi] : null; if(sst != null){ agua += sst; na++; } var oh = MH.wave_height ? MH.wave_height[mi] : null; if(oh != null && oh > ondaH) ondaH = oh; }
        if(hr >= 5 && hr <= 20 && ms >= agora - 3600000){
          var C = {}; try{ C = CFPrev.conditions(ms) || {}; }catch(e){}
          if(isFinite(C.nota) && (!melhor || C.nota > melhor.nota)) melhor = { t: ms, nota: Math.round(C.nota), txt: C.notaTxt || "", mare: C.mare || "" };
        }
      }
      di.prob = prob; di.nuvem = nn ? nuv / nn : null; di.ventoDir = vDir; if(di.ventoMax == null && vMax >= 0) di.ventoMax = vMax;
      di.pMin = pMin < 9999 ? pMin : null; di.pMax = pMax || null;
      di.agua = na ? agua / na : null;
      di.onda = MD && MD.wave_height_max && MD.wave_height_max[i] != null ? MD.wave_height_max[i] : (ondaH || null);
      di.ondaDir = MD && MD.wave_direction_dominant ? MD.wave_direction_dominant[i] : null;
      di.melhor = melhor; di.nota = melhor ? melhor.nota : null;
      di.icone = di.mm >= 5 || prob >= 75 ? "chuva" : di.mm >= 1 || prob >= 45 ? "pancadas" : di.nuvem != null && di.nuvem >= 70 ? "nublado" : di.nuvem != null && di.nuvem >= 35 ? "parcial" : "sol";
      di.ceu = { chuva: "chuva", pancadas: "pancadas de chuva", nublado: "nublado", parcial: "sol entre nuvens", sol: "sol" }[di.icone];
      var lu = CFPrev.moon(new Date(d0 + 12 * 3600000)); di.lua = lu.name; di.luaIlum = lu.illum; di.luaIdade = lu.age;
      di.mareForte = lu.age < 2 || lu.age > 28 || (lu.age > 13.3 && lu.age < 16.5); di.mareFase = lu.age < 7 || lu.age > 22 ? "lua nova" : "lua cheia";
      di.preamares = mares.filter(function(m){ return m.tipo === "alta" && iso(m.t) === di.iso; }).map(function(m){ return m.t; });
      di.baixamares = mares.filter(function(m){ return m.tipo === "baixa" && iso(m.t) === di.iso; }).map(function(m){ return m.t; });
      di.feriado = null; di.emenda = false;
      fer.forEach(function(b){ (b.fer || []).forEach(function(t){ if(iso(t) === di.iso) di.feriado = b.n; }); if(b.ponte && iso(b.ponte) === di.iso) di.emenda = b.n; });
      di.defeso = [];
      try{
        var m1 = dt.getMonth() + 1, m0 = new Date(d0 - 86400000).getMonth() + 1;
        if(typeof LEGAL_ISCAS !== "undefined") Object.keys(LEGAL_ISCAS).forEach(function(kk){ var L = LEGAL_ISCAS[kk]; if(!L.meses) return;
          var nm = ((window.CFIscas && CFIscas.lista || []).filter(function(x){ return x.id === kk; })[0] || {}).nome || kk;
          if(L.meses.indexOf(m1) >= 0 && L.meses.indexOf(m0) < 0) di.defeso.push({ k: kk, txt: "Começa o defeso do " + nm.toLowerCase(), comeca: true });
          else if(L.meses.indexOf(m0) >= 0 && L.meses.indexOf(m1) < 0) di.defeso.push({ k: kk, txt: "Termina o defeso do " + nm.toLowerCase(), comeca: false });
        });
      }catch(e){}
      di.marGrosso = (di.onda != null && di.onda >= 1.5) || (di.ventoMax != null && di.ventoMax >= 32);
      dias.push(di);
    }
    /* frente fria: queda forte da temperatura com vento sul, ou pressão subindo depois de cair */
    dias.forEach(function(di, i){
      if(!i) return; var a = dias[i - 1];
      var queda = a.tmax != null && di.tmax != null ? a.tmax - di.tmax : 0, quedaMin = a.tmin != null && di.tmin != null ? a.tmin - di.tmin : 0;
      di.frente = (Math.max(queda, quedaMin) >= 3 && sul(di.ventoDir) && di.ventoMax >= 15) || Math.max(queda, quedaMin) >= 5;
      di.queda = Math.round(Math.max(queda, quedaMin));
    });
    var lo = Math.min.apply(null, dias.map(function(d){ return d.tmin; }).filter(isFinite)), hi = Math.max.apply(null, dias.map(function(d){ return d.tmax; }).filter(isFinite));
    var melhor = null; dias.forEach(function(d){ if(d.nota != null && (!melhor || d.nota > melhor.nota)) melhor = d; });
    var V = { dias: dias, lo: lo, hi: hi, melhor: melhor, agoraT: null };
    try{ V.agoraT = (CFPrev.conditions(Date.now()) || {}).temp; }catch(e){}
    V.frente = dias.filter(function(d){ return d.frente; })[0] || null;
    V.fds = fimDeSemana(dias);
    V.frase = frase(V);
    CACHE = { k: k, v: V };
    return V;
  }

  function fimDeSemana(dias){
    var sab = dias.filter(function(d){ return d.dow === 6; })[0], dom = dias.filter(function(d){ return d.dow === 0 && (!sab || d.i > sab.i); })[0];
    if(!sab && !dom) return null;
    return { sab: sab || null, dom: dom || null };
  }

  function lista(ns){ return ns.length <= 1 ? ns.join("") : ns.slice(0, -1).join(", ") + " e " + ns[ns.length - 1]; }

  function frase(V){
    var ds = V.dias, out = [];
    if(!ds.length) return "";
    var quente = ds.slice().sort(function(a, b){ return b.tmax - a.tmax; })[0];
    if(V.frente){
      var antes = ds.filter(function(d){ return d.i < V.frente.i; }), quenteAntes = antes.length && Math.max.apply(null, antes.map(function(d){ return d.tmax; }));
      if(antes.length && quenteAntes >= 27) out.push("Calor até " + (V.frente.i === 1 ? "hoje" : DN[ds[V.frente.i - 1].dow]) + " (" + Math.round(quenteAntes) + "°).");
      out.push("Frente fria " + (V.frente.i === 1 ? "chega amanhã" : "chega " + (V.frente.dow === 0 || V.frente.dow === 6 ? "no " : "na ") + DN[V.frente.dow]) + (sul(V.frente.ventoDir) ? " com vento sul" : "") + (V.frente.prob >= 45 ? " e chuva" : "") + ", " + V.frente.queda + "° mais frio.");
    }else if(quente.tmax >= 30) out.push("Semana quente, até " + Math.round(quente.tmax) + "° " + (quente.i === 0 ? "hoje" : (quente.dow === 0 || quente.dow === 6 ? "no " : "na ") + DN[quente.dow]) + ".");
    else if(V.hi <= 22) out.push("Semana fresca, entre " + Math.round(V.lo) + "° e " + Math.round(V.hi) + "°.");
    else out.push("Temperatura entre " + Math.round(V.lo) + "° e " + Math.round(V.hi) + "°.");
    var chuvosos = ds.filter(function(d){ return d.icone === "chuva"; }).map(function(d){ return d.nome; });
    if(chuvosos.length >= 5) out.push("Semana de muita chuva.");
    else if(chuvosos.length) out.push("Chuva " + (chuvosos.length === 1 && (chuvosos[0] === "hoje" || chuvosos[0] === "amanhã") ? chuvosos[0] : (ds.filter(function(d){ return d.icone === "chuva"; })[0].dow % 6 === 0 ? "no " : "na ") + lista(chuvosos)) + ".");
    else if(!V.frente) out.push("Sem chuva forte na previsão.");
    if(V.melhor && V.melhor.melhor) out.push("Melhor dia para pescar: " + V.melhor.nome + ", por volta das " + hS(V.melhor.melhor.t) + " (nota " + V.melhor.nota + ").");
    var f = V.fds;
    if(f){ var fs = [f.sab, f.dom].filter(Boolean);
      if(fs.some(function(d){ return d.marGrosso; })) out.push("Fim de semana com mar grosso: cuidado no costão.");
      else if(fs.length && fs.every(function(d){ return d.nota >= 55; })) out.push("Fim de semana bom para pescar.");
      else if(fs.length && fs.every(function(d){ return d.icone === "chuva"; })) out.push("Fim de semana chuvoso.");
    }
    return out.join(" ");
  }

  /* ---------- ícones ---------- */
  function svgCeu(t, cls){
    var sol = "<circle cx='12' cy='12' r='4.2' fill='#ffcf5c'/><g stroke='#ffcf5c' stroke-width='1.8' stroke-linecap='round'><path d='M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4'/></g>";
    var nuvem = function(x, y, cor){ return "<path transform='translate(" + x + " " + y + ")' d='M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 9.2 4.4 4.4 0 0 0 7 18z' fill='" + cor + "'/>"; };
    var gotas = "<g stroke='#6cc4ff' stroke-width='1.8' stroke-linecap='round'><path d='M9 19.5l-1 2.5M13 19.5l-1 2.5M17 19.5l-1 2.5'/></g>";
    var b = t === "sol" ? sol : t === "parcial" ? "<g transform='translate(-3 -3) scale(.85)'>" + sol + "</g>" + nuvem(1, 1, "#d6e6ea") : t === "nublado" ? nuvem(-2, -3, "#8ea8b0") + nuvem(1, 0, "#d6e6ea") : t === "pancadas" ? "<g transform='translate(-3 -4) scale(.8)'>" + sol + "</g>" + nuvem(1, -2, "#c4d6db") + gotas : nuvem(0, -2, "#9fb6bd") + gotas;
    return "<svg class='sm-ceu " + (cls || "") + "' viewBox='0 0 24 24'>" + b + "</svg>";
  }
  function svgLua(ilum, idade, s){
    var r = 9, cr = idade < 14.77, x = Math.abs(r * (1 - 2 * ilum)), sw = ilum > 0.5 ? 1 : 0;
    var lit = "M0 " + (-r) + " A" + r + " " + r + " 0 0 1 0 " + r + " A" + x.toFixed(2) + " " + r + " 0 0 " + sw + " 0 " + (-r) + "Z";
    return "<svg class='sm-lua' viewBox='-11 -11 22 22' width='" + (s || 22) + "' height='" + (s || 22) + "'><circle r='" + r + "' fill='#24404a'/><path d='" + lit + "' fill='#f3ecd2' transform='scale(" + (cr ? 1 : -1) + " 1)'/></svg>";
  }
  function seta(g, cor){ if(g == null) return ""; return "<svg class='sm-seta' viewBox='0 0 24 24' style='transform:rotate(" + Math.round(g + 180) + "deg)'><path d='M12 3l5 9h-3.5v9h-3v-9H7z' fill='" + (cor || "#8fd9cb") + "'/></svg>"; }

  /* ---------- tela ---------- */
  function chip(wrap){
    if(!wrap) return;
    var c = document.createElement("div");
    c.className = "chip chip-semana" + (modo ? " active" : "");
    c.innerHTML = "<svg class='i i-xs'><use href='#i-calendar'/></svg>SEMANA";
    c.setAttribute("data-semana", "1");
    c.addEventListener("click", function(){ entrar(); });
    wrap.appendChild(c);
    var q = document.createElement("button"); q.className = "ajuda sm-chip-aj"; q.setAttribute("data-ajuda", "dias"); q.setAttribute("aria-label", "Ajuda"); q.textContent = "?"; wrap.appendChild(q);
    if(modo) wrap.querySelectorAll(".chip[data-day]").forEach(function(x){ x.classList.remove("active"); });
  }
  function box(){
    var el = document.getElementById("semanaView");
    if(!el){
      var ds = document.getElementById("daySelector"); if(!ds) return null;
      el = document.createElement("div"); el.id = "semanaView"; el.className = "sm-view";
      ds.parentNode.insertBefore(el, ds.nextSibling);
      el.addEventListener("click", clique);
    }
    return el;
  }
  function entrar(a){
    modo = true; if(a) aba = a;
    document.body.classList.add("cf-semana");
    try{ buildDays(); }catch(e){}
    try{ var w = document.getElementById("daySelector"), ch = w && w.querySelector(".chip-semana"); if(ch) w.scrollTo({ left: ch.offsetLeft - w.clientWidth + ch.offsetWidth + 16, behavior: "smooth" }); }catch(e){}
    render();
    try{ haptic && haptic(8); }catch(e){}
  }
  function sair(){
    if(!modo) return; modo = false;
    document.body.classList.remove("cf-semana");
    var el = document.getElementById("semanaView"); if(el) el.innerHTML = "";
  }
  function irDia(i){
    sair();
    var c = document.querySelector("#daySelector .chip[data-day='" + i + "']"); if(c) c.click();
    var ts = document.getElementById("timeSlider"); if(ts) ts.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function clique(e){
    var t = e.target.closest("[data-sma]"); if(t){ aba = t.getAttribute("data-sma"); render(); return; }
    var d = e.target.closest("[data-sd]"); if(d){ irDia(+d.getAttribute("data-sd")); return; }
    var w = e.target.closest("[data-smw]"); if(w){ fixar(w.getAttribute("data-smw")); return; }
    if(e.target.closest("[data-smx]")) sair();
  }

  function render(){
    var el = box(); if(!el) return;
    if(!modo){ el.innerHTML = ""; return; }
    var V = dados();
    if(!V){ el.innerHTML = "<div class='sm-card'><p class='sm-vazio'>A previsão da semana aparece depois que o app baixar os dados.</p></div>"; return; }
    var h = "<div class='sm-card'>";
    h += "<div class='sm-top'><div><div class='sm-k'>" + I("calendar") + "Semana em " + esc(CFPrev.place().nome || "Ubatuba") + "<button class='ajuda' data-ajuda='sem_geral' aria-label='Ajuda'>?</button></div><p class='sm-frase'>" + esc(V.frase) + "</p></div></div>";
    if(V.frente) h += "<button class='sm-alerta' data-sd='" + V.frente.ix + "'>" + I("wind") + "<div><b>Frente fria " + (V.frente.i === 1 ? "amanhã" : (V.frente.dow % 6 === 0 ? "no " : "na ") + DN[V.frente.dow]) + "</b><span>Queda de " + V.frente.queda + "°" + (sul(V.frente.ventoDir) ? ", vento sul até " + Math.round(V.frente.ventoMax) + " km/h" : "") + (V.frente.prob >= 45 ? ", chuva " + V.frente.prob + "%" : "") + ". O mar costuma virar rápido.</span></div></button>";
    var abas = [["dias", "Dias"], ["graf", "Gráfico"], ["mar", "Mar"], ["lua", "Lua e sol"], ["fds", "Fim de semana"]];
    h += "<div class='sm-abas'>" + abas.map(function(a){ return "<button class='" + (aba === a[0] ? "on" : "") + "' data-sma='" + a[0] + "'>" + a[1] + "</button>"; }).join("") + "<button class='ajuda sm-aj' data-ajuda='sem_" + aba + "' aria-label='O que quer dizer cada parte'>?</button></div>";
    h += ({ dias: abaDias, graf: abaGraf, mar: abaMar, lua: abaLua, fds: abaFds }[aba] || abaDias)(V);
    h += "<div class='sm-pe'><span>Toque num dia para ver hora a hora</span><button data-smx='1'>Voltar para o dia</button></div></div>";
    el.innerHTML = h;
  }

  function badges(d){
    var b = [];
    if(d.frente) b.push("<span class='sm-b fr'>Frente fria</span>");
    if(d.feriado) b.push("<span class='sm-b fe'>" + esc(d.feriado) + "</span>");
    else if(d.emenda) b.push("<span class='sm-b fe'>Emenda de feriado</span>");
    d.defeso.forEach(function(x){ b.push("<span class='sm-b de'>" + esc(x.txt) + "</span>"); });
    if(d.mareForte) b.push("<span class='sm-b lu'>Maré forte · perto da " + d.mareFase + "</span>");
    if(d.marGrosso) b.push("<span class='sm-b mg'>Mar grosso</span>");
    return b.length ? "<div class='sm-bs'>" + b.join("") + "</div>" : "";
  }
  function abaDias(V){
    var rng = Math.max(1, V.hi - V.lo), h = "<div class='sm-dias'>";
    V.dias.forEach(function(d){
      var a = (d.tmin - V.lo) / rng * 100, b = (d.tmax - V.lo) / rng * 100, best = V.melhor === d;
      var ponto = d.i === 0 && isFinite(V.agoraT) ? "<i class='sm-agora' style='left:" + Math.max(0, Math.min(100, (V.agoraT - V.lo) / rng * 100)).toFixed(1) + "%'></i>" : "";
      h += "<button class='sm-dia" + (best ? " best" : "") + (d.frente ? " frente" : "") + "' data-sd='" + d.ix + "'>";
      h += "<div class='sm-dn'><b>" + (d.i === 0 ? "Hoje" : d.i === 1 ? "Amanhã" : DN[d.dow].charAt(0).toUpperCase() + DN[d.dow].slice(1)) + "</b><small>" + d.data + "</small></div>";
      h += "<div class='sm-ic'>" + svgCeu(d.icone) + "<small class='" + (d.prob >= 45 ? "on" : "") + "'>" + (d.prob >= 20 ? d.prob + "%" : "") + "</small></div>";
      h += "<span class='sm-tmin'>" + Math.round(d.tmin) + "°</span><div class='sm-barra'><i style='left:" + a.toFixed(1) + "%;width:" + Math.max(4, b - a).toFixed(1) + "%;background:linear-gradient(90deg," + corT(d.tmin) + "," + corT(d.tmax) + ")'></i>" + ponto + "</div><span class='sm-tmax'>" + Math.round(d.tmax) + "°</span>";
      h += "<span class='sm-nota' style='--c:" + corNota(d.nota) + "'>" + (best ? "<svg viewBox='0 0 24 24' class='sm-coroa'><path d='M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z' fill='#f2c45a'/></svg>" : "") + (d.nota != null ? d.nota : "--") + "</span>";
      h += "</button>" + badges(d);
    });
    h += "</div><div class='sm-leg'><span><i class='sm-agora'></i>agora</span><span><b style='color:#3fd28a'>82</b> melhor nota de pesca do dia</span><span>Barra: da mínima à máxima, cor da temperatura</span></div>";
    return h;
  }
  function corT(t){ var s = [[14, [90, 150, 230]], [20, [95, 200, 210]], [25, [240, 205, 90]], [30, [250, 150, 70]], [35, [235, 85, 70]]], i = 0; if(t <= s[0][0]) return "rgb(" + s[0][1] + ")"; for(i = 0; i < s.length - 1 && t > s[i + 1][0]; i++); if(i >= s.length - 1) return "rgb(" + s[s.length - 1][1] + ")"; var f = (t - s[i][0]) / (s[i + 1][0] - s[i][0]), c = s[i][1].map(function(v, k){ return Math.round(v + (s[i + 1][1][k] - v) * f); }); return "rgb(" + c + ")"; }

  function abaGraf(V){
    var W = 340, Hh = 200, x0 = 26, x1 = W - 14, yT = 26, yB = 120, n = V.dias.length, lo = Math.floor(V.lo - 1), hi = Math.ceil(V.hi + 1);
    var px = function(i){ return x0 + (n === 1 ? 0 : i * (x1 - x0) / (n - 1)); }, py = function(t){ return yB - (t - lo) / Math.max(1, hi - lo) * (yB - yT); };
    var lmax = V.dias.map(function(d, i){ return px(i).toFixed(1) + "," + py(d.tmax).toFixed(1); }), lmin = V.dias.map(function(d, i){ return px(i).toFixed(1) + "," + py(d.tmin).toFixed(1); });
    var s = "<svg class='sm-graf' viewBox='0 0 " + W + " " + Hh + "'><defs><linearGradient id='smA' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ff9b6b' stop-opacity='.45'/><stop offset='1' stop-color='#5fb3ff' stop-opacity='.25'/></linearGradient></defs>";
    for(var g = Math.ceil(lo / 5) * 5; g <= hi; g += 5) s += "<line x1='" + x0 + "' x2='" + x1 + "' y1='" + py(g).toFixed(1) + "' y2='" + py(g).toFixed(1) + "' stroke='rgba(255,255,255,.07)'/><text x='" + (x0 - 6) + "' y='" + (py(g) + 3).toFixed(1) + "' class='ax' text-anchor='end'>" + g + "°</text>";
    s += "<polygon points='" + lmax.concat(lmin.slice().reverse()).join(" ") + "' fill='url(#smA)'/>";
    s += "<polyline points='" + lmax.join(" ") + "' fill='none' stroke='#ff9b6b' stroke-width='2.4' stroke-linejoin='round'/><polyline points='" + lmin.join(" ") + "' fill='none' stroke='#5fb3ff' stroke-width='2.4' stroke-linejoin='round'/>";
    V.dias.forEach(function(d, i){
      var x = px(i);
      s += "<circle cx='" + x.toFixed(1) + "' cy='" + py(d.tmax).toFixed(1) + "' r='3.2' fill='#ff9b6b'/><text x='" + x.toFixed(1) + "' y='" + (py(d.tmax) - 7).toFixed(1) + "' class='vmax' text-anchor='middle'>" + Math.round(d.tmax) + "°</text>";
      s += "<circle cx='" + x.toFixed(1) + "' cy='" + py(d.tmin).toFixed(1) + "' r='3.2' fill='#5fb3ff'/><text x='" + x.toFixed(1) + "' y='" + (py(d.tmin) + 13).toFixed(1) + "' class='vmin' text-anchor='middle'>" + Math.round(d.tmin) + "°</text>";
      var ch = d.prob / 100 * 36;
      s += "<rect x='" + (x - 8).toFixed(1) + "' y='" + (172 - ch).toFixed(1) + "' width='16' height='" + Math.max(1.5, ch).toFixed(1) + "' rx='3' fill='" + (d.prob >= 45 ? "#4ea8ff" : "rgba(110,180,255,.45)") + "'/>";
      s += "<text x='" + x.toFixed(1) + "' y='" + (168 - ch).toFixed(1) + "' class='vch' text-anchor='middle'>" + (d.prob >= 10 ? d.prob + "%" : "") + "</text>";
      s += "<text x='" + x.toFixed(1) + "' y='190' class='dx' text-anchor='middle'>" + d.curto + "</text>";
      s += "<rect x='" + (x - 20).toFixed(1) + "' y='0' width='40' height='" + Hh + "' fill='transparent' data-sd='" + d.ix + "'/>";
    });
    s += "</svg>";
    return s + "<div class='sm-leg'><span><i style='background:#ff9b6b'></i>máxima</span><span><i style='background:#5fb3ff'></i>mínima</span><span><i style='background:#4ea8ff;border-radius:2px'></i>chance de chuva</span></div>";
  }

  function abaMar(V){
    var h = "<div class='sm-mar'><div class='sm-mh'><span></span><span>Ondas</span><span>Vento</span><span>Água</span></div>";
    var omax = Math.max(1.5, Math.max.apply(null, V.dias.map(function(d){ return d.onda || 0; })));
    V.dias.forEach(function(d){
      h += "<button class='sm-mr" + (d.marGrosso ? " grosso" : "") + "' data-sd='" + d.ix + "'><span class='sm-mn'><b>" + d.curto + "</b><small>" + d.data + "</small></span>";
      h += "<span class='sm-oc'><span class='sm-ob'><i style='width:" + ((d.onda || 0) / omax * 100).toFixed(0) + "%'></i></span><b>" + (d.onda != null ? num1(d.onda) + " m" : "--") + "</b>" + seta(d.ondaDir, "#7fd3ff") + "</span>";
      h += "<span class='sm-vc'>" + seta(d.ventoDir, sul(d.ventoDir) ? "#ff9b6b" : "#8fd9cb") + "<b>" + (d.ventoMax != null ? Math.round(d.ventoMax) : "--") + "</b><small>km/h</small></span>";
      h += "<span class='sm-ag'>" + (d.agua != null ? Math.round(d.agua) + "°" : "--") + "</span></button>";
    });
    h += "</div><div class='sm-leg'><span><i style='background:#E0645A'></i>mar grosso: onda de 1,5 m ou vento forte</span><span>Setas: para onde vão a onda e o vento. Laranja: vento sul.</span></div>";
    return h;
  }

  function abaLua(V){
    var h = "<div class='sm-lua-l'>";
    V.dias.forEach(function(d){
      var dour = d.nascer && d.por ? hmS(d.nascer) + "–" + hmS(d.nascer + 1800000) + " e " + hmS(d.por - 1800000) + "–" + hmS(d.por) : "--";
      h += "<button class='sm-lr" + (d.mareForte ? " forte" : "") + "' data-sd='" + d.ix + "'><span class='sm-mn'><b>" + d.curto + "</b><small>" + d.data + "</small></span>";
      h += "<span class='sm-lf'>" + svgLua(d.luaIlum, d.luaIdade, 26) + "<span><b>" + esc(d.lua.replace(/^Lua /, "")) + "</b><small>" + Math.round(d.luaIlum * 100) + "% iluminada" + (d.mareForte ? " · maré forte (perto da " + d.mareFase + ")" : "") + "</small></span></span>";
      h += "<span class='sm-mt'><small>Preamar</small><b>" + (d.preamares.length ? d.preamares.map(hmS).join(" · ") : "--") + "</b><small>Baixa " + (d.baixamares.length ? d.baixamares.map(hmS).join(" · ") : "--") + "</small></span>";
      h += "<span class='sm-sol'><small>" + I("sun") + (d.nascer ? hmS(d.nascer) : "--") + " – " + (d.por ? hmS(d.por) : "--") + "</small><small class='dour'>Hora dourada " + dour + "</small></span></button>";
    });
    h += "</div><div class='sm-leg'><span>Lua nova e cheia dão maré forte (sizígia): mais corrente e mais comida na água.</span><span>Hora dourada: meia hora no nascer e no pôr do sol. É quando sai a figurinha única Hora dourada.</span></div>";
    return h;
  }

  function cartaoFds(d, outro){
    if(!d) return "<div class='sm-fc vazio'><b>Fora da previsão</b><p>Ainda não há previsão para este dia.</p></div>";
    var melhorQue = outro && d.nota != null && outro.nota != null && d.nota > outro.nota;
    var h = "<button class='sm-fc" + (melhorQue ? " best" : "") + "' data-sd='" + d.ix + "'>";
    h += "<div class='sm-fh'><b>" + (d.dow === 6 ? "Sábado" : "Domingo") + "</b><small>" + d.data + "</small>" + (melhorQue ? "<span class='sm-b ok'>Melhor</span>" : "") + "</div>";
    h += "<div class='sm-fi'>" + svgCeu(d.icone, "g") + "<div><b>" + Math.round(d.tmin) + "° – " + Math.round(d.tmax) + "°</b><small>" + d.ceu + (d.prob >= 20 ? " · chuva " + d.prob + "%" : "") + "</small></div></div>";
    h += "<div class='sm-fn' style='--c:" + corNota(d.nota) + "'><b>" + (d.nota != null ? d.nota : "--") + "</b><span>nota de pesca" + (d.melhor ? "<br>melhor às " + hS(d.melhor.t) : "") + "</span></div>";
    h += "<ul><li>Ondas <b>" + (d.onda != null ? num1(d.onda) + " m" : "--") + "</b></li><li>Vento <b>" + (d.ventoMax != null ? Math.round(d.ventoMax) + " km/h" : "--") + "</b></li><li>Água <b>" + (d.agua != null ? Math.round(d.agua) + "°" : "--") + "</b></li><li>Preamar <b>" + (d.preamares[0] ? hmS(d.preamares[0]) : "--") + "</b></li><li>Lua <b>" + esc(d.lua.replace(/^Lua /, "")) + "</b></li></ul>";
    return h + badges(d) + "</button>";
  }
  function abaFds(V){
    var f = V.fds; if(!f) return "<p class='sm-vazio'>O fim de semana ainda não entrou na previsão.</p>";
    var h = "<div class='sm-fds'>" + cartaoFds(f.sab, f.dom) + cartaoFds(f.dom, f.sab) + "</div>", v = "";
    if(f.sab && f.dom && f.sab.nota != null && f.dom.nota != null){
      var m = f.sab.nota >= f.dom.nota ? f.sab : f.dom, o = m === f.sab ? f.dom : f.sab;
      v = Math.abs(f.sab.nota - f.dom.nota) < 5 ? "Os dois dias estão parecidos para pescar." : (m.dow === 6 ? "Sábado" : "Domingo") + " está melhor: nota " + m.nota + " contra " + o.nota + (m.melhor ? ", com a melhor hora às " + hS(m.melhor.t) : "") + ".";
      if(m.marGrosso) v += " Mesmo assim o mar estará grosso: prefira píer ou praia abrigada.";
    }
    return h + (v ? "<p class='sm-veredito'>" + esc(v) + "</p>" : "");
  }

  /* ---------- widgets (imagem desenhada aqui e mostrada pelo Android) ---------- */
  var FNT = "Inter, Roboto, 'Segoe UI', sans-serif";
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function tx(c, t, x, y, sz, cor, peso, al, max){ c.font = (peso || 700) + " " + sz + "px " + FNT; while(max && sz > 9 && c.measureText(t).width > max){ sz -= 1; c.font = (peso || 700) + " " + sz + "px " + FNT; } c.fillStyle = cor; c.textAlign = al || "left"; c.fillText(t, x, y); }
  /* aparência dos widgets: tema (escuro, claro, transparente) e cantos (do celular, retos, bem redondos) */
  function wcfg(){ var o = {}; try{ o = JSON.parse(localStorage.getItem("cf_wtema") || "{}") || {}; }catch(e){} return { tema: o.tema || "escuro", cantos: o.cantos || "sistema" }; }
  var ZK = 2.6; /* pixels da imagem por dp do widget (muda a cada desenho) */
  function raioPx(W, H){
    var w = wcfg(); if(w.cantos === "reto") return 0;
    var dp = w.cantos === "redondo" ? 28 : 16;
    if(w.cantos === "sistema"){ try{ if(APP && APP.widgetRaio) dp = +APP.widgetRaio() || 16; }catch(e){} }
    return Math.min(Math.min(W, H) * 0.3, dp * ZK);
  }
  function fundo(c, W, H){
    rr(c, 0, 0, W, H, raioPx(W, H)); c.clip();
    if(wcfg().tema === "transp"){ c.fillStyle = "rgba(4,18,24,.38)"; c.fillRect(0, 0, W, H); return; }
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0f3b4a"); g.addColorStop(.55, "#0a2733"); g.addColorStop(1, "#061820"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var s = c.createRadialGradient(W * .88, 30, 8, W * .88, 30, Math.max(W, H) * .5); s.addColorStop(0, "rgba(255,190,110,.25)"); s.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = s; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(120,220,205,.07)"; c.lineWidth = 3;
    for(var k = 0; k < 3; k++){ c.beginPath(); for(var x = 0; x <= W; x += 10){ var y = H - 18 - k * 14 + Math.sin(x / 60 + k) * 5; if(x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  }
  function ceuC(c, t, x, y, s){
    c.save(); c.translate(x, y); c.scale(s / 24, s / 24);
    var sol = function(){ c.fillStyle = "#ffcf5c"; c.beginPath(); c.arc(12, 12, 4.4, 0, 7); c.fill(); c.strokeStyle = "#ffcf5c"; c.lineWidth = 1.8; c.lineCap = "round"; for(var a = 0; a < 8; a++){ var an = a * Math.PI / 4; c.beginPath(); c.moveTo(12 + Math.cos(an) * 6.6, 12 + Math.sin(an) * 6.6); c.lineTo(12 + Math.cos(an) * 8.8, 12 + Math.sin(an) * 8.8); c.stroke(); } };
    var nuvem = function(dx, dy, cor){ c.save(); c.translate(dx, dy); c.fillStyle = cor; c.beginPath(); c.arc(9, 13.5, 4.2, 0, 7); c.arc(13.5, 11, 5.4, 0, 7); c.arc(17.2, 14, 3.8, 0, 7); c.fill(); c.fillRect(8, 13.5, 10, 4.3); c.restore(); };
    var gotas = function(){ c.strokeStyle = "#6cc4ff"; c.lineWidth = 1.8; c.lineCap = "round"; [9, 13, 17].forEach(function(gx){ c.beginPath(); c.moveTo(gx, 19.5); c.lineTo(gx - 1, 22); c.stroke(); }); };
    if(t === "sol") sol();
    else if(t === "parcial"){ c.save(); c.translate(-3, -3); c.scale(.85, .85); sol(); c.restore(); nuvem(1, 1, "#d6e6ea"); }
    else if(t === "nublado"){ nuvem(-2, -3, "#8ea8b0"); nuvem(1, 0, "#d6e6ea"); }
    else if(t === "pancadas"){ c.save(); c.translate(-3, -4); c.scale(.8, .8); sol(); c.restore(); nuvem(1, -2, "#c4d6db"); gotas(); }
    else { nuvem(0, -2, "#9fb6bd"); gotas(); }
    c.restore();
  }
  function anel(c, x, y, r, n, lw){
    c.lineWidth = lw; c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    if(isFinite(n)){ c.strokeStyle = corNota(n); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.03, n / 100)); c.stroke(); }
    tx(c, isFinite(n) ? String(Math.round(n)) : "--", x, y + r * 0.36, r * 0.95, "#fff", 900, "center");
  }
  function semDados(c, W, H, k){ tx(c, "Pesca CF", 24 * k, 50 * k, 26 * k, "#e8f4f2", 800); tx(c, "Abra o app com internet para ver a semana", 24 * k, 86 * k, 17 * k, "rgba(220,240,238,.65)", 600, "left", W - 48 * k); }

  function desenharHoje(W, H){
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var c = cv.getContext("2d"); fundo(c, W, H);
    var V = dados(), k = Math.min(W, H) / 440; if(!V){ semDados(c, W, H, k); return cv; }
    var C = {}; try{ C = CFPrev.conditions(Date.now()) || {}; }catch(e){}
    var d0 = V.dias[0], d1 = V.dias[1], pd = 28 * k;
    tx(c, (CFPrev.place().nome || "Ubatuba").slice(0, 22), pd, 48 * k, 22 * k, "rgba(220,240,238,.8)", 800, "left", W * 0.62);
    ceuC(c, d0.icone, pd - 4 * k, 66 * k, 70 * k);
    tx(c, isFinite(C.temp) ? Math.round(C.temp) + "°" : Math.round(d0.tmax) + "°", pd + 76 * k, 124 * k, 64 * k, "#fff", 900);
    tx(c, Math.round(d0.tmin) + "° – " + Math.round(d0.tmax) + "°", pd, 168 * k, 22 * k, "rgba(220,240,238,.75)", 700);
    anel(c, W - pd - 52 * k, 106 * k, 44 * k, C.nota, 11 * k);
    tx(c, "PESCA", W - pd - 52 * k, 178 * k, 14 * k, "rgba(143,214,203,.85)", 800, "center");
    var y = Math.max(206 * k, H - 200 * k);
    var livre = y - 200 * k, nl = Math.min(5, Math.floor(livre / (58 * k)));
    for(var q = 0; q < nl && V.dias[q + 2]; q++){
      var dq = V.dias[q + 2], yy = 206 * k + q * 58 * k;
      c.fillStyle = "rgba(255,255,255,.045)"; rr(c, pd - 8 * k, yy, W - 2 * pd + 16 * k, 50 * k, 16 * k); c.fill();
      tx(c, dq.curto, pd + 6 * k, yy + 33 * k, 18 * k, "#fff", 800);
      ceuC(c, dq.icone, pd + 64 * k, yy + 5 * k, 40 * k);
      tx(c, Math.round(dq.tmin) + "° – " + Math.round(dq.tmax) + "°", pd + 116 * k, yy + 33 * k, 20 * k, "rgba(232,244,242,.9)", 700, "left", W - pd * 2 - 200 * k);
      var cq = corNota(dq.nota); tx(c, dq.nota != null ? String(dq.nota) : "--", W - pd - 6 * k, yy + 33 * k, 20 * k, cq, 900, "right");
      if(dq.frente){ c.fillStyle = "#ff9b6b"; c.beginPath(); c.arc(W - pd - 52 * k, yy + 26 * k, 5 * k, 0, 7); c.fill(); }
    }
    if(d1){
      rr(c, pd - 8 * k, y, W - 2 * pd + 16 * k, H - y - pd + 6 * k, 22 * k); c.fillStyle = "rgba(255,255,255,.06)"; c.fill();
      tx(c, "AMANHÃ", pd + 8 * k, y + 36 * k, 15 * k, "rgba(143,214,203,.85)", 800);
      ceuC(c, d1.icone, pd + 4 * k, y + 48 * k, 58 * k);
      tx(c, Math.round(d1.tmin) + "° – " + Math.round(d1.tmax) + "°", pd + 72 * k, y + 88 * k, 30 * k, "#fff", 800, "left", W - pd * 2 - 160 * k);
      tx(c, d1.prob >= 20 ? "chuva " + d1.prob + "%" : d1.ceu, pd + 72 * k, y + 116 * k, 18 * k, d1.prob >= 45 ? "#7fc4ff" : "rgba(220,240,238,.65)", 700, "left", W - pd * 2 - 160 * k);
      var nc = corNota(d1.nota); rr(c, W - pd - 92 * k, y + 60 * k, 84 * k, 50 * k, 25 * k); c.fillStyle = nc; c.globalAlpha = .18; c.fill(); c.globalAlpha = 1;
      tx(c, d1.nota != null ? String(d1.nota) : "--", W - pd - 50 * k, y + 96 * k, 28 * k, nc, 900, "center");
      if(H - y > 170 * k) tx(c, d1.frente ? "Frente fria chegando" : d1.marGrosso ? "Mar grosso amanhã" : d1.preamares[0] ? "Preamar " + hmS(d1.preamares[0]) : "", pd + 8 * k, y + 152 * k, 18 * k, d1.frente || d1.marGrosso ? "#ffb08a" : "rgba(220,240,238,.6)", 700, "left", W - pd * 2);
    }
    return cv;
  }

  function desenharSemana(W, H){
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var c = cv.getContext("2d"); fundo(c, W, H);
    var V = dados(), k = Math.min(W / 880, H / 400); if(!V){ semDados(c, W, H, Math.min(W / 880, H / 440) * 1.4); return cv; }
    var pd = 26 * k, top = 22 * k;
    tx(c, "SEMANA · " + (CFPrev.place().nome || "Ubatuba").toUpperCase().slice(0, 22), pd, top + 22 * k, 18 * k, "rgba(143,214,203,.9)", 800, "left", W * 0.5);
    var lin = V.melhor ? "Melhor dia: " + V.melhor.nome + " " + hS(V.melhor.melhor.t) : "";
    if(V.frente) lin = "Frente fria " + (V.frente.i === 1 ? "amanhã" : (V.frente.dow % 6 ? "na " : "no ") + DN[V.frente.dow]);
    tx(c, lin, W - pd, top + 22 * k, 18 * k, V.frente ? "#ffb08a" : "#ffd58a", 800, "right", W * 0.46);
    var n = V.dias.length, gx = 8 * k, cw = (W - 2 * pd - (n - 1) * gx) / n, y0 = top + 40 * k, ch = H - y0 - pd * 0.8, kk = Math.min(cw / 108, ch / 300, k * 1.25);
    var rng = Math.max(1, V.hi - V.lo), mostraBarra = ch > 230 * kk;
    ZONAS = { dir: "h", z: V.dias.map(function(d, i){ var x = pd + i * (cw + gx); return [x / W, (x + cw) / W, "dia:" + isoDia(d)]; }) };
    V.dias.forEach(function(d, i){
      var x = pd + i * (cw + gx), mx = x + cw / 2, best = V.melhor === d;
      rr(c, x, y0, cw, ch, 18 * kk); c.fillStyle = best ? "rgba(242,196,90,.12)" : "rgba(255,255,255,.055)"; c.fill();
      if(best){ c.strokeStyle = "rgba(242,196,90,.75)"; c.lineWidth = 2.5 * kk; c.stroke(); }
      if(d.frente){ c.fillStyle = "rgba(255,155,107,.85)"; rr(c, x + 10 * kk, y0 + 6 * kk, cw - 20 * kk, 5 * kk, 2.5 * kk); c.fill(); }
      var cy = y0 + 14 * kk, esp = (ch - 28 * kk);
      tx(c, d.curto, mx, cy + 22 * kk, 19 * kk, best ? "#f2c45a" : "#fff", 800, "center");
      ceuC(c, d.icone, mx - 24 * kk, cy + 30 * kk, 48 * kk);
      tx(c, d.prob >= 30 ? d.prob + "%" : "", mx, cy + 94 * kk, 15 * kk, "#7fc4ff", 800, "center");
      var yT = cy + 122 * kk;
      tx(c, Math.round(d.tmax) + "°", mx, yT, 26 * kk, "#fff", 800, "center");
      if(mostraBarra){
        var bt = yT + 10 * kk, bb = y0 + ch - 92 * kk, bh = Math.max(20 * kk, bb - bt), a = bt + (1 - (d.tmax - V.lo) / rng) * bh, b = bt + (1 - (d.tmin - V.lo) / rng) * bh;
        c.fillStyle = "rgba(255,255,255,.08)"; rr(c, mx - 4 * kk, bt, 8 * kk, bh, 4 * kk); c.fill();
        var gg = c.createLinearGradient(0, a, 0, b); gg.addColorStop(0, corT(d.tmax)); gg.addColorStop(1, corT(d.tmin)); c.fillStyle = gg; rr(c, mx - 4 * kk, a, 8 * kk, Math.max(8 * kk, b - a), 4 * kk); c.fill();
        tx(c, Math.round(d.tmin) + "°", mx, bb + 30 * kk, 21 * kk, "rgba(220,240,238,.6)", 700, "center");
      }else tx(c, Math.round(d.tmin) + "°", mx, yT + 28 * kk, 21 * kk, "rgba(220,240,238,.6)", 700, "center");
      var ny = y0 + ch - 26 * kk, nc = corNota(d.nota);
      rr(c, mx - 26 * kk, ny - 22 * kk, 52 * kk, 32 * kk, 16 * kk); c.fillStyle = nc; c.globalAlpha = .2; c.fill(); c.globalAlpha = 1;
      tx(c, d.nota != null ? String(d.nota) : "--", mx, ny, 20 * kk, nc, 900, "center");
      if(best){ c.save(); c.translate(mx - 12 * kk, y0 - 12 * kk); c.scale(kk, kk); c.fillStyle = "#f2c45a"; c.beginPath(); c.moveTo(0, 6); c.lineTo(6, 11); c.lineTo(12, 2); c.lineTo(18, 11); c.lineTo(24, 6); c.lineTo(21, 20); c.lineTo(3, 20); c.closePath(); c.fill(); c.restore(); }
    });
    return cv;
  }

  function proxBoa(){
    var j = []; try{ j = (CFPrev.janelas() || []).filter(function(x){ return x.tipo === "pesca" && x.fim > Date.now(); }); }catch(e){}
    return j[0] || null;
  }
  function desenharMelhor(W, H){
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var c = cv.getContext("2d"); fundo(c, W, H);
    var V = dados(), k = Math.min(W / 660, H / 440); if(!V){ semDados(c, W, H, k * 1.3); return cv; }
    var j = proxBoa(), pd = 30 * k, d = null;
    if(j) d = V.dias.filter(function(x){ return x.iso === iso(j.ini); })[0];
    tx(c, "PRÓXIMA BOA PESCARIA", pd, 50 * k, 19 * k, "rgba(143,214,203,.9)", 800, "left", W - 2 * pd);
    if(!j){
      tx(c, "Nenhuma hora boa", pd, 120 * k, 38 * k, "#fff", 900, "left", W - 2 * pd);
      tx(c, "na previsão dos próximos dias", pd, 158 * k, 22 * k, "rgba(220,240,238,.7)", 700, "left", W - 2 * pd);
    }else{
      var agoraJa = j.ini <= Date.now(), quando = agoraJa ? "Agora" : d ? d.nome.charAt(0).toUpperCase() + d.nome.slice(1) : "";
      tx(c, quando, pd, 116 * k, 46 * k, "#fff", 900, "left", W - 2 * pd - 150 * k);
      tx(c, (agoraJa ? "até " : hS(j.ini) + " às ") + hS(j.fim), pd, 164 * k, 34 * k, "#ffd58a", 800, "left", W - 2 * pd - 150 * k);
      anel(c, W - pd - 64 * k, 112 * k, 54 * k, j.nota, 13 * k);
      var C = {}; try{ C = CFPrev.conditions(Math.max(Date.now(), j.ini)) || {}; }catch(e){}
      var itens = [["MARÉ", C.mare ? C.mare.charAt(0).toUpperCase() + C.mare.slice(1) : "--"], ["LUA", String(C.lua || (d && d.lua) || "--").replace(/^Lua /, "")], ["ONDAS", C.onda != null ? num1(C.onda) + " m" : "--"], ["VENTO", C.vento != null ? Math.round(C.vento) + " km/h" : "--"]];
      var by = 196 * k, bh = Math.min(92 * k, H - by - 80 * k), nb = W > 600 * k * 1.3 ? 4 : 3, bw = (W - 2 * pd - (nb - 1) * 12 * k) / nb;
      if(bh > 50 * k) itens.slice(0, nb).forEach(function(it, i){
        var x = pd + i * (bw + 12 * k); rr(c, x, by, bw, bh, 18 * k); c.fillStyle = "rgba(255,255,255,.06)"; c.fill();
        tx(c, it[0], x + 16 * k, by + 30 * k, 14 * k, "rgba(143,214,203,.85)", 800);
        tx(c, it[1], x + 16 * k, by + 66 * k, 24 * k, "#fff", 800, "left", bw - 28 * k);
      });
      if(j.motivo && H - by - bh > 60 * k) tx(c, j.motivo.charAt(0).toUpperCase() + j.motivo.slice(1), pd, by + bh + 40 * k, 19 * k, "rgba(220,240,238,.7)", 700, "left", W - 2 * pd);
    }
    if(V.melhor && V.melhor.melhor) tx(c, "Melhor da semana: " + V.melhor.nome + " " + hS(V.melhor.melhor.t) + " · nota " + V.melhor.nota, pd, H - 26 * k, 18 * k, "rgba(242,196,90,.85)", 800, "left", W - 2 * pd);
    return cv;
  }

  var BASE = { hoje: [440, 440], semana: [880, 440], melhor: [660, 440] };
  var ZONAS = null;
  function isoDia(d){ if(d && d.iso) return d.iso; try{ return CFPrev.state.weather.daily.time[d.ix]; }catch(e){ return ""; } }
  function desenhar(tipo, wdp, hdp){
    var b = BASE[tipo] || BASE.semana, W = b[0], H = b[1];
    if(wdp > 40 && hdp > 40){ var r = (hdp - 8) / (wdp - 8); if(tipo === "hoje"){ W = 440; H = Math.round(Math.max(300, Math.min(900, 440 * r))); if(r < 0.68){ H = 440; W = Math.round(Math.min(1100, 440 / r)); } } else { W = b[0]; H = Math.round(Math.max(200, Math.min(1400, W * r))); } }
    if(wdp > 40) ZK = W / Math.max(40, wdp - 8);
    return (tipo === "hoje" ? desenharHoje : tipo === "melhor" ? desenharMelhor : desenharSemana)(W, H);
  }
  /* acabamento: tema claro (inverte as cores e mantém os tons) */
  function acabamento(cv){
    if(!cv || wcfg().tema !== "claro") return cv;
    try{
      var o = document.createElement("canvas"); o.width = cv.width; o.height = cv.height; var c = o.getContext("2d");
      c.filter = "invert(0.94) hue-rotate(180deg) saturate(1.15)"; c.drawImage(cv, 0, 0);
      if(c.filter === "none" || c.filter === undefined) return cv;
      return o;
    }catch(e){ return cv; }
  }
  /* previsão velha (mais de um dia sem baixar): faixa discreta no pé da imagem */
  function faixaVelha(cv, T){
    try{
      var st = CFPrev.state, at = st && st.atualizadoEm; if(!at) return cv;
      var dias = (T - at) / 86400000; if(dias < 1) return cv;
      var c = cv.getContext("2d"), W = cv.width, H = cv.height, h = Math.max(22, Math.round(H * 0.085));
      c.save(); c.fillStyle = "rgba(3,14,19,.82)"; c.fillRect(0, H - h, W, h);
      var d = new Date(at), txt = "Previsão de " + DN[d.getDay()] + " " + String(d.getHours()).padStart(2, "0") + "h · abra o app com internet";
      c.font = "700 " + Math.round(h * 0.46) + "px " + FNT; c.fillStyle = dias > 3 ? "#ffcf8a" : "rgba(220,240,238,.85)"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(txt, W / 2, H - h / 2, W - 20); c.restore();
    }catch(e){}
    return cv;
  }
  CF.wtema = { raio: raioPx, cfg: wcfg, acab: acabamento, zk: function(v){ ZK = v; } };
  var ult = 0;
  function atualizarWidgets(forcar){
    try{ if(!APP || !APP.widgetS || !APP.widgetSTams) return; }catch(e){ return; }
    if(!forcar && Date.now() - ult < 4 * 60000) return; ult = Date.now();
    var tam = ""; try{ tam = String(APP.widgetSTams()); }catch(e){ return; }
    tam.split(";").forEach(function(p){
      var kv = p.split("="), t = kv[0], wh = (kv[1] || "0,0").split(","), w = +wh[0], h = +wh[1];
      if(!t || !(w > 0)) return;
      try{ APP.widgetS(t, acabamento(desenhar(t, w, h)).toDataURL("image/png").split(",")[1]); }catch(e){}
    });
  }
  function fixar(t){
    var nome = { hoje: "Pesca CF · Hoje e amanhã", semana: "Pesca CF · Clima da semana", melhor: "Pesca CF · Próxima boa pescaria" }[t];
    if(!APP || !APP.widgetSFixar){ toast("Na tela inicial do celular: segure num espaço vazio > Widgets > " + nome + "."); return; }
    var r = ""; try{ r = APP.widgetSFixar(t); }catch(e){}
    if(r !== "ok") toast("Segure num espaço vazio da tela inicial > Widgets > " + nome + ".");
    setTimeout(function(){ atualizarWidgets(true); gerarQuadros(true); }, 2500);
  }

  /* ---------- quadros: imagens futuras para o widget seguir certo sem abrir o app ---------- */
  function comRelogio(T, fn){
    var R = Date;
    function F(){ if(!(this instanceof F)) return new R(T).toString(); if(!arguments.length) return new R(T); return new (Function.prototype.bind.apply(R, [null].concat([].slice.call(arguments))))(); }
    F.now = function(){ return T; }; F.UTC = R.UTC; F.parse = R.parse; F.prototype = R.prototype;
    window.Date = F;
    try{ return fn(); } finally { window.Date = R; CACHE.k = ""; }
  }
  function tempos(tipo){
    var st = window.CFPrev && CFPrev.state, H = st && st.weather && st.weather.hourly; if(!H || !H.time || !H.time.length) return [];
    var fimP = new Date(H.time[H.time.length - 1]).getTime(), h = 3600000, b = new Date(); b.setMinutes(0, 0, 0); b = b.getTime();
    var passos = tipo === "semana" ? [[24, 3], [999, 6]] : [[12, 1], [36, 2], [72, 4], [999, 8]], out = [], t = b;
    while(t <= fimP){
      var dh = (t - b) / h, hr = new Date(t).getHours();
      /* de madrugada (1h às 4h), depois das primeiras 12 horas, uma imagem só: poupa memória */
      if(!(dh >= 12 && hr >= 1 && hr <= 4)) out.push(t);
      var p = passos.filter(function(x){ return dh < x[0]; })[0] || passos[passos.length - 1]; t += p[1] * h;
    }
    return out;
  }
  function imagem(cv){ var u = cv.toDataURL("image/webp", 0.78); if(u.indexOf("data:image/webp") !== 0) u = cv.toDataURL("image/png"); return u.split(",")[1]; }
  function desenharTipo(t, w, h){ ZONAS = null; if(t === "r") return typeof desenharWidget === "function" ? desenharWidget() : null; return desenhar(t, w, h); }
  /* texto para o leitor de tela do Android e áreas de toque de cada imagem (feito com o relógio do quadro) */
  function num(v){ return isFinite(v) ? String(Math.round(v)) : "--"; }
  function notaTxt(n){ return !isFinite(n) ? "" : n >= 75 ? "ótima" : n >= 55 ? "boa" : n >= 35 ? "regular" : "fraca"; }
  function infoQuadro(t){
    var desc = "", z = "";
    try{
      var V = dados(), C = {}; try{ C = CFPrev.conditions(Date.now()) || {}; }catch(e){}
      var lugar = CFPrev.place().nome || "Ubatuba";
      if(t === "hoje" && V){
        var d0 = V.dias[0], d1 = V.dias[1];
        desc = "Hoje em " + lugar + ": " + num(isFinite(C.temp) ? C.temp : d0.tmax) + " graus, mínima " + num(d0.tmin) + " e máxima " + num(d0.tmax) + ". Nota de pesca " + num(C.nota) + ", " + notaTxt(C.nota) + "." + (d1 ? " Amanhã: " + num(d1.tmin) + " a " + num(d1.tmax) + " graus, chuva " + (d1.prob || 0) + " por cento." : "");
        z = "v:0,0.55,dia:" + isoDia(d0) + (d1 ? "|0.55,1,dia:" + isoDia(d1) : "");
      } else if(t === "semana" && V){
        desc = "Semana em " + lugar + ". " + V.dias.map(function(d){ return d.nome + ": " + num(d.tmin) + " a " + num(d.tmax) + " graus" + (d.prob >= 30 ? ", chuva " + d.prob + " por cento" : "") + (isFinite(d.nota) ? ", nota " + d.nota : ""); }).join(". ") + "." + (V.dias.some(function(d){ return d.frente; }) ? " Frente fria chegando." : "");
        if(ZONAS) z = ZONAS.dir + ":" + ZONAS.z.map(function(q){ return q[0].toFixed(3) + "," + q[1].toFixed(3) + "," + q[2]; }).join("|");
      } else if(t === "melhor"){
        var J = []; try{ J = CFPrev.janelas() || []; }catch(e){}
        var j = J.filter(function(x){ return x.tipo === "pesca" && x.fim > Date.now(); })[0];
        desc = j ? "Próxima boa pescaria em " + lugar + ": " + hS(j.ini) + " até " + hS(j.fim) + ", nota " + j.nota + "." : "Sem hora boa de pesca nos próximos dias em " + lugar + ".";
        z = j ? "h:0,1,hora:" + j.ini : "h:0,1,semana";
      } else if(t === "r"){
        desc = "Mar agora em " + lugar + ": nota de pesca " + num(C.nota) + ", " + notaTxt(C.nota) + (C.mare ? ", maré " + String(C.mare.fase || C.mare.txt || C.mare).toString().toLowerCase() : "") + (isFinite(C.onda) ? ", ondas " + String(Math.round(C.onda * 10) / 10).replace(".", ",") + " metro" : "") + (isFinite(C.vento) ? ", vento " + num(C.vento) + " quilômetros por hora" : "") + ".";
        z = "h:0,0.34,hoje|0.34,1,mare";
      }
    }catch(e){}
    return (desc || "Pesca CF").replace(/[\r\n]+/g, " ") + "\n" + z;
  }
  var GQ = { tok: 0, ult: 0 };
  /* o que o Android precisa: tipo -> tamanho (dp) e lugares ("" = o mesmo lugar do app) */
  function pedidos(){
    var out = [];
    try{
      if(APP.widgetPedidos){ var P = JSON.parse(String(APP.widgetPedidos()) || "{}"); Object.keys(P).forEach(function(t){ var x = P[t]; if(x) out.push({ t: t, w: x.w, h: x.h, lug: x.lug && x.lug.length ? x.lug : [""] }); }); return out; }
    }catch(e){}
    var tam = ""; try{ tam = String(APP.widgetSTams()); }catch(e){ return out; }
    tam.split(";").forEach(function(p){ var kv = p.split("="), t = kv[0], wh = (kv[1] || "0,0").split(","), w = +wh[0], h = +wh[1]; if(t && w > 0) out.push({ t: t, w: w, h: h, lug: [""] }); });
    return out;
  }
  /* desenha as imagens futuras de cada widget do lugar atual; lugar = chave da pasta ("" = lugar do app) */
  function gerarQuadros(forcar, lugar){
    lugar = lugar || "";
    try{ if(!APP || !APP.widgetQuadro || !APP.widgetSTams) return Promise.resolve(0); }catch(e){ return Promise.resolve(0); }
    if(!forcar && Date.now() - GQ.ult < 30 * 60000) return Promise.resolve(0);
    var ped = pedidos(), fila = [], outros = false;
    ped.forEach(function(q){ if(q.w > 0 && q.t.charAt(0) !== "_" && q.lug.indexOf(lugar) >= 0) fila.push({ t: q.t + (lugar ? "@" + lugar : ""), base: q.t, w: q.w, h: q.h, ts: tempos(q.t), k: 0 }); if(q.lug.some(function(l){ return l && l !== lugar; })) outros = true; });
    try{ enviarDados(lugar); }catch(e){}
    if(!lugar && outros && !window.__cfFundo){ try{ if(APP.fundoAgendar) APP.fundoAgendar("lugares"); }catch(e){} }
    if(!fila.length) return Promise.resolve(0);
    if(!lugar) GQ.ult = Date.now();
    var tok = ++GQ.tok, qi = 0, total = 0;
    try{ APP.widgetQuadroIni(fila[0].t); }catch(e){}
    return new Promise(function(fim){
      (function passo(){
        if(tok !== GQ.tok) return fim(total);
        var q = fila[qi]; if(!q) return fim(total);
        if(q.k >= q.ts.length){ try{ APP.widgetQuadroFim(q.t); }catch(e){} qi++; if(fila[qi]) try{ APP.widgetQuadroIni(fila[qi].t); }catch(e){} return setTimeout(passo, 60); }
        var T = q.ts[q.k++];
        try{
          var inf = "", cv = comRelogio(T, function(){ var x = desenharTipo(q.base, q.w, q.h); inf = infoQuadro(q.base); return x; });
          if(cv){ cv = faixaVelha(acabamento(cv), T); APP.widgetQuadro(q.t, String(T), imagem(cv)); total++; if(APP.widgetQuadroInfo) APP.widgetQuadroInfo(q.t, String(T), inf); }
        }catch(e){}
        setTimeout(passo, document.hidden ? 15 : 45);
      })();
    });
  }

  /* dados para os widgets de texto (maré, alerta, contagem) e a lista de lugares para escolher */
  function enviarDados(lugar){
    if(!APP || !APP.widgetDados) return;
    var agora = Date.now(), fimJ = agora + 8 * 86400000, D = { lugar: CFPrev.place().nome || "Ubatuba", em: agora, mares: [], janelas: [], alertas: [] };
    try{ (CFPrev.mares() || []).forEach(function(m){ if(m.t > agora - 12 * 3600000 && m.t < fimJ) D.mares.push([m.t, /alta|high|pre/i.test(m.tipo) ? "alta" : "baixa", Math.round((m.nivel || 0) * 100) / 100]); }); }catch(e){}
    try{ (CFPrev.janelas() || []).forEach(function(j){ if(j.tipo === "pesca" && j.fim > agora) D.janelas.push([j.ini, j.fim, j.nota]); }); }catch(e){}
    try{
      var V = dados();
      if(V) V.dias.forEach(function(d){
        var iso = isoDia(d); if(!iso) return; var ini = new Date(iso + "T00:00:00").getTime(), fimD = ini + 86400000;
        if(d.frente) D.alertas.push([ini - 12 * 3600000, fimD, 3, "Frente fria " + (d.i === 0 ? "hoje" : d.i === 1 ? "amanhã" : (d.dow % 6 ? "na " : "no ") + DN[d.dow]), "Temperatura cai " + Math.round(d.queda || 0) + "°, vento sul. O mar costuma virar rápido."]);
        else if(d.marGrosso) D.alertas.push([ini - 6 * 3600000, fimD, 2, "Mar grosso " + (d.i === 0 ? "hoje" : d.i === 1 ? "amanhã" : (d.dow % 6 ? "na " : "no ") + DN[d.dow]), "Ondas de " + (d.onda != null ? d.onda.toFixed(1).replace(".", ",") : "--") + " m e vento até " + Math.round(d.ventoMax || 0) + " km/h. Evite costão e barco pequeno."]);
        (d.defeso || []).forEach(function(x){ D.alertas.push([ini - 2 * 86400000, fimD, 1, (x.comeca ? "Defeso começa " : "Defeso termina ") + (d.i === 0 ? "hoje" : d.i === 1 ? "amanhã" : (d.dow % 6 ? "na " : "no ") + DN[d.dow]), x.txt + (x.comeca ? ". Confira as regras no app." : ".")]); });
      });
    }catch(e){}
    try{ APP.widgetDados(lugar || "", JSON.stringify(D)); }catch(e){}
    if(!lugar && APP.widgetLugares){
      var L = [{ k: "", nome: "Mesmo lugar do app (" + D.lugar + ")" }, { k: "ubatuba", nome: "Ubatuba, SP", lat: -23.433, lon: -45.083 }];
      try{ (CF.lugaresConhecidos ? CF.lugaresConhecidos() : []).slice(0, 25).forEach(function(g){ var k = chaveLugar(g.nome); if(k && !L.some(function(x){ return x.k === k; })) L.push({ k: k, nome: g.nome, lat: g.lat, lon: g.lon }); }); }catch(e){}
      try{ APP.widgetLugares(JSON.stringify(L)); }catch(e){}
    }
  }
  function chaveLugar(n){ return String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30); }
  function lugarPorChave(k){ try{ var L = JSON.parse(String(APP.widgetLugaresLer ? APP.widgetLugaresLer() : "[]")); return L.filter(function(x){ return x.k === k; })[0] || null; }catch(e){ return null; } }

  /* toque no widget: abre o app no lugar certo (dia, hora, maré) */
  function acao(a){
    var ps = String(a || "").split(";"), lug = null, alvo = "";
    ps.forEach(function(p){ if(p.indexOf("lugar:") === 0) lug = p.slice(6); else if(p) alvo = p; });
    var seguir = function(){
      go("home");
      if(alvo === "semana"){ setTimeout(function(){ entrar(); var v = document.getElementById("daySelector"); if(v) v.scrollIntoView({ block: "start" }); }, 200); return true; }
      if(alvo === "mare"){ setTimeout(function(){ var b = document.querySelector("#screen-home .ajuda[data-ajuda='mare']"); if(b) b.scrollIntoView({ block: "start", behavior: "smooth" }); }, 400); return true; }
      var dia = "", hora = null;
      if(alvo.indexOf("dia:") === 0) dia = alvo.slice(4);
      if(alvo.indexOf("hora:") === 0){ hora = +alvo.slice(5); var dd = new Date(hora); dia = dd.getFullYear() + "-" + String(dd.getMonth() + 1).padStart(2, "0") + "-" + String(dd.getDate()).padStart(2, "0"); }
      if(!dia) return true;
      setTimeout(function(){
        try{
          sair();
          var T = CFPrev.state.weather.daily.time, ix = T.indexOf(dia), b0 = 0; if(ix < 0) return;
          if(hora !== null && CFPrev.irPara && CFPrev.irPara(hora)){} else { var ch = document.querySelector("#daySelector [data-day='" + ix + "']"); if(ch) ch.click(); }
          var v = document.getElementById("daySelector"); if(v) v.scrollIntoView({ block: "start" });
        }catch(e){}
      }, 300);
      return true;
    };
    if(lug){
      var L = lugarPorChave(lug), P = CFPrev.place();
      if(L && L.lat !== undefined && (Math.abs(L.lat - P.lat) > 1e-4 || Math.abs(L.lon - P.lon) > 1e-4)){ CFPrev.setPlace(L.lat, L.lon, L.nome).then(seguir); toast("Previsão para " + L.nome); return true; }
    }
    return seguir();
  }
  /* bloco dos widgets nos Ajustes */
  function ajustes(){
    var b = document.getElementById("wgAdd"); if(!b) return;
    var card = b.closest(".cf-card"); if(!card || document.getElementById("wsBox")) return;
    var d = document.createElement("div"); d.id = "wsBox"; d.className = "ws-box";
    d.innerHTML = "<h4>Widgets do clima</h4><div class='note' style='font-style:normal;margin:0 0 8px;font-size:11px;'>Escolha o tamanho. Atualizam sempre que o app baixa a previsão.</div>" +
      [["hoje", "Hoje e amanhã", "pequeno 2×2"], ["semana", "Clima da semana", "largo 4×2"], ["melhor", "Próxima boa pescaria", "médio 3×2"]].map(function(w){
        return "<div class='ws-it'><div class='ws-img ws-" + w[0] + "' data-wsi='" + w[0] + "'></div><div class='ws-t'><b>" + w[1] + "</b><small>" + w[2] + "</small><button class='btn sm btn-outline' data-smw='" + w[0] + "'>" + I("widget") + "COLOCAR</button></div></div>";
      }).join("");
    var W0 = wcfg(), op = function(k, l){ return l.map(function(x){ return "<button class='pchip" + (W0[k] === x[0] ? " on" : "") + "' data-wt='" + k + "' data-wv='" + x[0] + "'>" + x[1] + "</button>"; }).join(""); };
    d.innerHTML += "<h4 style='margin-top:14px'>Widgets pequenos</h4><div class='note' style='font-style:normal;margin:0 0 8px;font-size:11px;'>Só texto: crescem com a letra do celular e são lidos pelo leitor de tela.</div>" +
      [["mare", "Maré", "próxima maré e se está enchendo ou vazando · 1×1 ou 2×1", "tide"], ["alerta", "Alerta do mar", "frente fria, mar grosso ou defeso chegando · 4×1", "alert"], ["conta", "Contagem para a hora boa", "faltam 2h10 para a próxima hora boa · 3×1", "clock"], ["radio", "Rádio Costa Azul", "só o botão de tocar · 1×1", "play"]].map(function(w){
        return "<div class='ws-it ws-txt'><div class='ws-ic'>" + I(w[3]) + "</div><div class='ws-t'><b>" + w[1] + "</b><small>" + w[2] + "</small><button class='btn sm btn-outline' data-smt='" + w[0] + "'>" + I("widget") + "COLOCAR</button></div></div>";
      }).join("") +
      "<h4 style='margin-top:14px'>Aparência dos widgets</h4><div class='ws-op'><small>Fundo</small><div class='pchips'>" + op("tema", [["escuro", "Escuro"], ["claro", "Claro"], ["transp", "Transparente"]]) + "</div></div>" +
      "<div class='ws-op'><small>Cantos</small><div class='pchips'>" + op("cantos", [["sistema", "Iguais ao celular"], ["reto", "Retos"], ["redondo", "Bem redondos"]]) + "</div></div>" +
      "<div class='note' style='font-style:normal;margin:6px 0 0;font-size:11px;'>Segure o widget na tela inicial para escolher outro lugar (um ponto salvo ou Ubatuba). Tocar em um dia do widget abre aquele dia no app.</div>";
    card.appendChild(d);
    d.addEventListener("click", function(e){
      var w = e.target.closest("[data-smw]"); if(w) fixar(w.getAttribute("data-smw"));
      var t = e.target.closest("[data-smt]"); if(t){ var r = ""; try{ r = APP && APP.widgetTFixar ? String(APP.widgetTFixar(t.getAttribute("data-smt"))) : ""; }catch(er){} if(r !== "ok") toast("Segure num espaço vazio da tela inicial > Widgets > Pesca CF."); setTimeout(function(){ gerarQuadros(true); }, 2500); }
      var o = e.target.closest("[data-wt]");
      if(o){
        var c = wcfg(); c[o.getAttribute("data-wt")] = o.getAttribute("data-wv");
        try{ localStorage.setItem("cf_wtema", JSON.stringify(c)); }catch(er){}
        [].forEach.call(d.querySelectorAll("[data-wt='" + o.getAttribute("data-wt") + "']"), function(b){ b.classList.toggle("on", b === o); });
        previas(); haptic(8);
        try{ if(typeof atualizarWidget === "function") atualizarWidget(true); }catch(er){}
        atualizarWidgets(true); setTimeout(function(){ gerarQuadros(true); }, 600);
        toast("Os widgets vão mudar em alguns segundos.");
      }
    });
  }
  /* aberto escondido pelo Android (CfFundo): baixa a previsão, desenha os widgets e fecha */
  function modoFundo(){
    var fim = function(m){ try{ APP.fundoFim(String(m || "ok")); }catch(e){} };
    var dorme = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
    var carga = new Promise(function(r){ var n = 0; (function v(){ if(window.__cfCarga || n++ > 60) r(window.__cfCarga); else setTimeout(v, 200); })(); });
    Promise.race([carga.then(function(c){ return c; }), dorme(120000)]).then(function(){ return dorme(800); }).then(function(){
      if(!CFPrev.state || !CFPrev.state.weather) return "sem";
      CACHE.k = "";
      try{ atualizarWidgets(true); }catch(e){}
      try{ if(typeof atualizarWidget === "function") atualizarWidget(true); }catch(e){}
      return gerarQuadros(true, "");
    }).then(function(){
      var L = []; try{ L = JSON.parse(String(APP.fundoLugares() || "[]")); }catch(e){}
      return L.reduce(function(p, g){
        return p.then(function(){ return CFPrev.comLugar(g.lat, g.lon, g.nome, function(){ CACHE.k = ""; return gerarQuadros(true, g.k); }); }).catch(function(){});
      }, Promise.resolve());
    }).then(function(){ fim("ok"); }, function(e){ fim("err:" + (e && e.message || e)); });
  }
  function previas(){
    document.querySelectorAll("[data-wsi]").forEach(function(el){
      var t = el.getAttribute("data-wsi"), b = BASE[t];
      try{ var cv = acabamento(desenhar(t, b[0] / 2.2, b[1] / 2.2)); el.innerHTML = ""; cv.className = "ws-cv"; el.appendChild(cv); }catch(e){}
    });
  }

  function wire(){
    var ant = CF.aoPrev;
    var prevK = "";
    CF.aoPrev = function(){ try{ if(ant) ant.apply(this, arguments); }catch(e){} CACHE.k = ""; try{ atualizarWidgets(false); }catch(e){} if(modo) render(); try{ var aj = document.getElementById("screen-ajustes"); if(aj && aj.classList.contains("active")) previas(); }catch(e){}
      var st = CFPrev.state, k = (st && st.atualizadoEm || "") + "|" + (CFPrev.place().nome || "");
      if(!window.__cfFundo) setTimeout(function(){ gerarQuadros(k !== prevK); prevK = k; }, 5000); };
    if(window.__cfFundo){ modoFundo(); return; }
    document.addEventListener("visibilitychange", function(){ if(!document.hidden) setTimeout(function(){ atualizarWidgets(false); gerarQuadros(false); }, 2000); });
    ajustes();
    /* as prévias só são desenhadas quando a pessoa chega nelas, nos Ajustes */
    var wb = document.getElementById("wsBox");
    if(wb && window.IntersectionObserver) new IntersectionObserver(function(en){ if(en.some(function(x){ return x.isIntersecting; })) previas(); }).observe(wb);
    else setTimeout(previas, 2500);
    setTimeout(function(){ atualizarWidgets(true); }, 6000);
  }

  return { wire: wire, acao: acao, enviarDados: enviarDados, previas: previas, chaveLugar: chaveLugar, quadros: gerarQuadros, tempos: tempos, comRelogio: comRelogio, dados: dados, entrar: entrar, sair: sair, chip: chip, render: render, desenhar: desenhar, atualizar: atualizarWidgets, ativo: function(){ return modo; }, frase: function(){ var V = dados(); return V ? V.frase : ""; } };
})();
CF.semana = Semana;
function wireSemana(){ try{ Semana.wire(); }catch(e){ console.log(e); } }
