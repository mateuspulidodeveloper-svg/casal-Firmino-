/* Filtros do mapa: pesqueiros por tipo e peixe, "só bom agora", limites de alerta por tipo de barco,
   camadas juntas (vento e direção da chuva por cima da chuva) e combinações salvas. */
var Filtros = (function(){
  var K = "cf_filtros1", KC = "cf_filtros_combos";
  var F = { tipo: "todos", bom: 0, perfil: "barco", pers: { at: { rajada: 25, onda: 1.5 }, pe: { rajada: 35, onda: 2.0 } }, ventoChuva: true, dirChuva: true };
  try{ var f0 = JSON.parse(localStorage.getItem(K) || "{}"); Object.keys(F).forEach(function(k){ if(f0[k] !== undefined && typeof f0[k] === typeof F[k]) F[k] = f0[k]; }); }catch(e){}
  function salvar(){ try{ localStorage.setItem(K, JSON.stringify(F)); }catch(e){} }
  function num(x){ return typeof x === "number" && isFinite(x); }
  function norm(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  var PERFIS = {
    caiaque: { n: "Caiaque e SUP", at: { rajada: 18, onda: 0.8 }, pe: { rajada: 25, onda: 1.2 } },
    barco: { n: "Barco pequeno", at: { rajada: 25, onda: 1.5 }, pe: { rajada: 35, onda: 2.0 } },
    lancha: { n: "Lancha", at: { rajada: 35, onda: 2.0 }, pe: { rajada: 45, onda: 2.8 } },
    costao: { n: "Costão e praia", at: { rajada: 30, onda: 1.3 }, pe: { rajada: 45, onda: 1.9 } }
  };
  function perfil(){ return F.perfil === "pers" ? { n: "Seus limites", at: F.pers.at, pe: F.pers.pe } : PERFIS[F.perfil] || PERFIS.barco; }
  function aplicarPerfil(){
    var mv = CF.marVivo; if(!mv || !mv.PERIGO) return;
    var p = perfil();
    mv.ATENCAO.rajada = p.at.rajada; mv.ATENCAO.onda = p.at.onda; mv.PERIGO.rajada = p.pe.rajada; mv.PERIGO.onda = p.pe.onda;
    if(mv.TXT_ALERTA){
      var quem = F.perfil === "caiaque" ? "caiaque e SUP" : F.perfil === "lancha" ? "lancha" : F.perfil === "costao" ? "pesca no costão e na praia" : F.perfil === "pers" ? "o seu barco" : "barco pequeno e caiaque";
      mv.TXT_ALERTA.pe = "Mar perigoso para " + quem + ": ";
      mv.TXT_ALERTA.at = F.perfil === "costao" ? "Atenção no costão: " : F.perfil === "caiaque" ? "Atenção para caiaque e SUP: " : "Atenção no mar aberto: ";
    }
  }

  /* 10 e 11: pesqueiros por tipo, por peixe e só os bons agora */
  function notaAqui(la, lo){ try{ var n = CF.mapaMais && CF.mapaMais.nota(la, lo); return n ? n.s : null; }catch(e){ return null; } }
  function passaLugar(l){
    if(F.tipo !== "todos" && l.t !== F.tipo) return false;
    var esp = MapC && MapC.f ? MapC.f.esp : "";
    if(esp){ if(!l.peixes) return false; var e = norm(esp).split(" ")[0]; if(norm(l.peixes).indexOf(e) < 0) return false; }
    if(F.bom && l.t !== "servico"){ var s = notaAqui(l.lat, l.lon); if(s !== null && s < F.bom) return false; }
    return true;
  }
  function ligarMapC(){
    if(typeof MapC === "undefined" || MapC._filtros) return;
    MapC._filtros = 1;
    var p0 = MapC.passa, n0 = MapC.nFiltros;
    MapC.passa = function(r){
      if(!p0.call(this, r)) return false;
      if(r.tipo === "ponto" && F.bom && num(r.lat)){ var s = notaAqui(r.lat, r.lon); if(s !== null && s < F.bom) return false; }
      return true;
    };
    MapC.nFiltros = function(){ return n0.call(this) + (F.tipo !== "todos" ? 1 : 0) + (F.bom ? 1 : 0); };
  }
  function redesenhar(){
    try{ if(CF.mapaMais && CF.mapaMais.desenhar) CF.mapaMais.desenhar(); }catch(e){}
    try{ if(MapC.map) MapC.render(); }catch(e){}
  }

  /* 13: camadas juntas no modo chuva */
  function seta(ang, cor, tam){
    return "<svg viewBox='-12 -12 24 24' width='" + tam + "' height='" + tam + "' style='transform:rotate(" + ang + "deg)'><path d='M0,-10 L6,4 L0,1 L-6,4 Z' fill='" + cor + "' stroke='rgba(0,0,0,.6)' stroke-width='1.2'/></svg>";
  }
  function extrasChuva(G){
    try{
      if(!G || G.modo !== "chuva" || !G.setas || !G.mapa) return;
      var mv = CF.marVivo, m = G.mapa, b = m.getBounds();
      if(F.ventoChuva){
        var la0 = b.getSouth(), la1 = b.getNorth(), lo0 = b.getWest(), lo1 = b.getEast(), n = 5, pt = mv.posTempoEm ? mv.posTempoEm(mv.tempo()) : undefined;
        for(var j = 0; j < n; j++) for(var i = 0; i < n; i++){
          var la = la0 + (la1 - la0) * (j + 0.5) / n, lo = lo0 + (lo1 - lo0) * (i + 0.5) / n, v = mv.amostra("vento", la, lo, pt);
          if(!v || !num(v.v) || !num(v.d)) continue;
          L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: "", iconSize: [40, 34], iconAnchor: [20, 17],
            html: "<div class='fl-vento'>" + seta(v.d + 180, "rgba(235,245,250,.85)", 18) + "<b>" + Math.round(v.v) + "</b></div>" }) }).addTo(G.setas);
        }
      }
      if(F.dirChuva && CF.chuvaDir && CF.chuvaDir.REG){
        if(!CF.chuvaDir._C.dados){ CF.chuvaDir.carregar(false).then(function(){ try{ G.desenharSetas(); }catch(e){} }, function(){}); return; }
        CF.chuvaDir.REG.forEach(function(R, k){
          var x = CF.chuvaDir.medir(k, mv.tempo()); if(!x || !num(x.de)) return;
          var chove = x.agora >= 0.3, eta = x.chega ? (x.chega.min >= 60 ? Math.floor(x.chega.min / 60) + "h" + (x.chega.min % 60 ? ("0" + x.chega.min % 60).slice(-2) : "") : x.chega.min + " min") : "";
          var la = R.la, lo = R.lo + 0.05;
          L.marker([la, lo], { interactive: false, keyboard: false, zIndexOffset: 400, icon: L.divIcon({ className: "", iconSize: [96, 70], iconAnchor: [48, 30],
            html: "<div class='fl-chuva" + (chove ? " forte" : "") + "'>" + seta(x.de + 180, "#7cc4ff", 40) + "<b>" + R.id + ": " + (eta ? "chega ~" + eta : chove ? "chovendo" : x.prox >= 0.5 ? "chuva perto" : "sem chuva") + "</b><small>indo a " + Math.round(x.kmh) + " km/h</small></div>" }) }).addTo(G.setas);
        });
      }
    }catch(e){}
  }
  function ligarGR(){
    var mv = CF.marVivo, G = mv && mv.GR; if(!G || G._filtros) return !!G;
    G._filtros = 1;
    var d0 = G.desenharSetas;
    G.desenharSetas = function(){ d0.apply(G, arguments); extrasChuva(G); };
    return true;
  }

  /* 15: combinações salvas */
  function combos(){ try{ var c = JSON.parse(localStorage.getItem(KC) || "[]"); return Array.isArray(c) ? c : []; }catch(e){ return []; } }
  function salvarCombos(c){ try{ localStorage.setItem(KC, JSON.stringify(c.slice(-12))); }catch(e){} }
  function estadoAtual(){
    var md = ""; try{ md = localStorage.getItem("cf_mar_modo") || ""; }catch(e){}
    var ag = CF.agua && CF.agua._A ? CF.agua._A : null;
    return { mv: md, agua: !!(ag && ag.on), af: ag ? JSON.parse(JSON.stringify(ag.f)) : null, mf: JSON.parse(JSON.stringify(MapC.f || {})), mm: CF.mapaMais ? JSON.parse(JSON.stringify(CF.mapaMais._op)) : null, fl: { tipo: F.tipo, bom: F.bom, perfil: F.perfil, ventoChuva: F.ventoChuva, dirChuva: F.dirChuva },
      c: MapC.map ? [MapC.map.getCenter().lat, MapC.map.getCenter().lng, MapC.map.getZoom()] : null };
  }
  function descrever(e){
    var p = [];
    var nm = { vento: "vento", ondas: "ondas", corr: "correnteza", agua: "temperatura da água", dagua: "água esfriando", chuva: "chuva" };
    if(e.agua) p.push("água turva"); else if(e.mv) p.push(nm[e.mv] || e.mv);
    if(e.fl && e.fl.tipo !== "todos") p.push(e.fl.tipo === "pesqueiro" ? "costões e ilhas" : e.fl.tipo === "praia" ? "praias" : "marinas");
    if(e.mf && e.mf.esp) p.push(e.mf.esp);
    if(e.fl && e.fl.bom) p.push(e.fl.bom >= 75 ? "só ótimos" : "só bons");
    if(e.fl && e.fl.perfil && PERFIS[e.fl.perfil]) p.push(PERFIS[e.fl.perfil].n.toLowerCase());
    return p.join(" · ") || "mapa simples";
  }
  function aplicarCombo(e){
    try{
      if(e.fl){ Object.keys(e.fl).forEach(function(k){ F[k] = e.fl[k]; }); salvar(); aplicarPerfil(); }
      if(e.mf) MapC.f = Object.assign({ tipo: "todos", pessoa: "", ano: "", esp: "", fav: false, spots: true, cluster: true }, e.mf);
      if(e.mm && CF.mapaMais){ Object.keys(e.mm).forEach(function(k){ CF.mapaMais._op[k] = e.mm[k]; }); if(CF.mapaMais.salvar) CF.mapaMais.salvar(); }
      if(e.af && CF.agua){ var af = CF.agua._A.f; Object.keys(e.af).forEach(function(k){ af[k] = e.af[k]; }); try{ localStorage.setItem("cf_agua_f", JSON.stringify(af)); }catch(er){} }
      var abrirModos = function(){
        if(e.agua){ if(CF.agua && !CF.agua._A.on) CF.agua.abrir(); }
        else {
          if(CF.agua && CF.agua._A.on) CF.agua.fechar();
          var bar = $("mvBar");
          if(e.mv){ var bt = bar && bar.querySelector("[data-mv='" + e.mv + "']"); if(bt && !(bar.classList.contains("on") && localStorage.getItem("cf_mar_modo") === e.mv)) bt.click(); }
          else if(CF.marVivo) CF.marVivo.fecharGrande();
        }
        if(e.c && MapC.map) MapC.map.setView([e.c[0], e.c[1]], e.c[2]);
        redesenhar();
      };
      var sm = $("screen-mapa");
      if(sm && !sm.classList.contains("active")){ go("mapa"); setTimeout(abrirModos, 450); } else abrirModos();
    }catch(er){}
  }

  /* folha de filtros do mapa */
  function chip(attr, txt, on){ return "<button class='pchip" + (on ? " on" : "") + "' data-fl='" + attr + "'>" + txt + "</button>"; }
  function htmlFolha(){
    var p = perfil(), h = "<div class='fl-box' id='flBox'>";
    h += "<div class='fl-sec'>Pesqueiros de Ubatuba no mapa</div><div class='fl-row'>" + chip("tipo:todos", "Todos", F.tipo === "todos") + chip("tipo:pesqueiro", "Costão e ilha", F.tipo === "pesqueiro") + chip("tipo:praia", "Praia", F.tipo === "praia") + chip("tipo:servico", "Marinas e rampas", F.tipo === "servico") + "</div>";
    h += "<p class='fl-nota'>O filtro de peixe (lá em cima) também vale para os pesqueiros: mostra só onde aquele peixe costuma dar.</p>";
    h += "<div class='fl-sec'>Só lugares bons agora</div><div class='fl-row'>" + chip("bom:0", "Todos", !F.bom) + chip("bom:55", "Boa ou melhor", F.bom === 55) + chip("bom:75", "Só ótima", F.bom === 75) + "</div>";
    h += "<p class='fl-nota'>Usa a nota do mar em cada lugar (vento, ondas, chuva e a nota de pesca) no horário escolhido no mapa. Vale para os pesqueiros e para os seus pontos salvos.</p>";
    h += "<div class='fl-sec'>Avisos de mar para o seu barco</div><div class='fl-row'>" + Object.keys(PERFIS).map(function(k){ return chip("perfil:" + k, PERFIS[k].n, F.perfil === k); }).join("") + chip("perfil:pers", "Meus limites", F.perfil === "pers") + "</div>";
    h += "<div class='fl-lim'><span><i class='at'></i>Atenção: rajada " + p.at.rajada + " km/h ou onda " + fmtNum(p.at.onda, 1) + " m</span><span><i class='pe'></i>Perigo: rajada " + p.pe.rajada + " km/h ou onda " + fmtNum(p.pe.onda, 1) + " m</span></div>";
    if(F.perfil === "pers") h += "<div class='fl-pers'>" + [["at", "rajada", "Atenção · rajada (km/h)", 10, 60, 1], ["at", "onda", "Atenção · onda (m)", 0.3, 3.5, 0.1], ["pe", "rajada", "Perigo · rajada (km/h)", 10, 70, 1], ["pe", "onda", "Perigo · onda (m)", 0.5, 4.5, 0.1]].map(function(c){
      return "<label><span>" + c[2] + "</span><input type='number' inputmode='decimal' data-flp='" + c[0] + ":" + c[1] + "' min='" + c[3] + "' max='" + c[4] + "' step='" + c[5] + "' value='" + F.pers[c[0]][c[1]] + "'></label>"; }).join("") + "</div>";
    h += "<div class='fl-sec'>Camadas juntas (modo Chuva)</div>";
    h += "<div class='set-row'><div>Setas do vento por cima da chuva</div><label class='switch'><input type='checkbox' data-flt='ventoChuva'" + (F.ventoChuva ? " checked" : "") + "><i></i></label></div>";
    h += "<div class='set-row'><div>Para onde a chuva vai (Norte, Centro e Sul)</div><label class='switch'><input type='checkbox' data-flt='dirChuva'" + (F.dirChuva ? " checked" : "") + "><i></i></label></div>";
    var cs = combos();
    h += "<div class='fl-sec'>Combinações salvas</div>";
    h += cs.length ? "<div class='fl-combos'>" + cs.map(function(c, i){ return "<div class='fl-combo'><button data-flc='" + i + "'><b>" + esc(c.n) + "</b><small>" + esc(descrever(c.e)) + "</small></button><button class='fl-del' data-fld='" + i + "' aria-label='Apagar'>" + I("close", "i-xs") + "</button></div>"; }).join("") + "</div>" : "<p class='fl-nota'>Guarde o jeito que o mapa está agora (camada do mar, água turva, filtros e o lugar do mapa) para voltar com um toque. Ex.: \"Costão de manhã\".</p>";
    h += "<button class='btn btn-outline fl-salvar' data-fl='salvarCombo'>" + I("plus", "i-xs") + "Salvar o mapa como está</button>";
    return h + "</div>";
  }
  function montarFolha(){
    var corpo = document.querySelector("#sheetMapFilter .sheet-body"); if(!corpo) return;
    var box = $("flBox"); if(box) box.parentNode.removeChild(box);
    corpo.insertAdjacentHTML("beforeend", htmlFolha());
  }
  function opcoesPeixe(){
    try{
      var sel = $("mfEsp"); if(!sel) return;
      var tem = {}; [].forEach.call(sel.options, function(o){ tem[norm(o.value)] = 1; });
      var nomes = []; LUGARES_UBA.forEach(function(l){ String(l.peixes || "").split(",").forEach(function(p){ var n = p.replace(/\(.*\)/, "").trim(); if(n) nomes.push(n.charAt(0).toUpperCase() + n.slice(1)); }); });
      var vistos = {}; nomes.sort().forEach(function(n){ if(tem[norm(n)] || vistos[n]) return; vistos[n] = 1; var o = document.createElement("option"); o.value = n; o.textContent = n + " (pesqueiros)"; if(MapC.f.esp === n) o.selected = true; sel.appendChild(o); });
    }catch(e){}
  }
  function cliqueFolha(e){
    var c = e.target.closest("[data-fl],[data-flc],[data-fld]"); if(!c || !$("flBox") || !$("flBox").contains(c)) return;
    if(c.hasAttribute("data-flc")){ var cb = combos()[+c.getAttribute("data-flc")]; if(cb){ closeSheet("sheetMapFilter"); aplicarCombo(cb.e); toast("Mapa: " + cb.n); } return; }
    if(c.hasAttribute("data-fld")){ var l = combos(), i = +c.getAttribute("data-fld"), nm = l[i] && l[i].n; var vc = l.splice(i, 1)[0]; salvarCombos(l); montarFolha(); toast("Combinação \"" + nm + "\" apagada.", "DESFAZER", function(){ var l2 = combos(); l2.splice(i, 0, vc); salvarCombos(l2); montarFolha(); }); return; }
    var kv = c.getAttribute("data-fl").split(":"), k = kv[0], v = kv[1];
    if(k === "salvarCombo"){
      ask("Nome para esta combinação", function(nome){
        nome = String(nome || "").trim().slice(0, 40); if(!nome) return;
        var l = combos(); l.push({ n: nome, e: estadoAtual() }); salvarCombos(l); montarFolha(); toast("Combinação salva.");
      }, { input: true, yes: "Salvar", no: "Cancelar" });
      return;
    }
    if(k === "tipo") F.tipo = v;
    else if(k === "bom") F.bom = +v;
    else if(k === "perfil"){ F.perfil = v; aplicarPerfil(); try{ if(CF.marVivo && CF.marVivo.GR) CF.marVivo.GR.desenharSetas(); }catch(er){} }
    salvar(); haptic(6); montarFolha(); redesenhar();
  }
  function mudouCampo(e){
    var t = e.target; if(!$("flBox") || !$("flBox").contains(t)) return;
    if(t.hasAttribute("data-flt")){ F[t.getAttribute("data-flt")] = t.checked; salvar(); try{ CF.marVivo.GR.desenharSetas(); }catch(er){} return; }
    if(t.hasAttribute("data-flp")){
      var q = t.getAttribute("data-flp").split(":"), v = parseFloat(String(t.value).replace(",", "."));
      if(!isFinite(v)) return; F.pers[q[0]][q[1]] = v;
      if(F.pers.pe.rajada < F.pers.at.rajada) F.pers.pe.rajada = F.pers.at.rajada;
      if(F.pers.pe.onda < F.pers.at.onda) F.pers.pe.onda = F.pers.at.onda;
      salvar(); aplicarPerfil();
      var lim = document.querySelector("#flBox .fl-lim"); if(lim){ var p = perfil(); lim.innerHTML = "<span><i class='at'></i>Atenção: rajada " + p.at.rajada + " km/h ou onda " + fmtNum(p.at.onda, 1) + " m</span><span><i class='pe'></i>Perigo: rajada " + p.pe.rajada + " km/h ou onda " + fmtNum(p.pe.onda, 1) + " m</span>"; }
    }
  }

  function wire(){
    aplicarPerfil();
    ligarMapC();
    var n = 0; (function t(){ if(!ligarGR() && ++n < 40) setTimeout(t, 250); })();
    var fb = $("mapFilterBtn");
    if(fb) fb.addEventListener("click", function(){ setTimeout(function(){ opcoesPeixe(); montarFolha(); }, 0); });
    var sh = $("sheetMapFilter");
    if(sh){ sh.addEventListener("click", cliqueFolha); sh.addEventListener("change", mudouCampo); }
    var ap = $("mfApply"); if(ap) ap.addEventListener("click", function(){ setTimeout(redesenhar, 30); });
    var cl = $("mfClear"); if(cl) cl.addEventListener("click", function(){ F.tipo = "todos"; F.bom = 0; salvar(); setTimeout(redesenhar, 30); });
    var ult = 0;
    try{ CF.marVivo.ouvir(function(){ if(!F.bom || Date.now() - ult < 600) return; ult = Date.now(); redesenhar(); }); }catch(e){}
  }
  return { wire: wire, passaLugar: passaLugar, perfil: perfil, aplicarPerfil: aplicarPerfil, combos: combos, aplicarCombo: aplicarCombo, estadoAtual: estadoAtual, descrever: descrever, PERFIS: PERFIS, _F: F, extrasChuva: extrasChuva };
})();
CF.filtros = Filtros;
function wireFiltros(){ try{ Filtros.wire(); }catch(e){} }
