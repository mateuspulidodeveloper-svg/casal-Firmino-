var BarraTempo = (function(){
  var PASSO = 20 * 60000, DS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function p2(n){ return String(n).padStart(2, "0"); }
  function V(){ return CF.marVivo; }
  function inicioDia(t){ var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function fim(){
    try{ var tt = V()._D.dados.tempos; if(tt && tt.length) return new Date(tt[tt.length - 1]).getTime(); }catch(e){}
    try{ var w = CFPrev._t.state.weather.hourly.time; return new Date(w[w.length - 1]).getTime(); }catch(e){}
    return Date.now() + 6 * 86400000;
  }
  function agoraArred(){ return Math.floor(Date.now() / PASSO) * PASSO; }
  function atual(){ var t = V() ? V().tempo() : Date.now(); return V() && V()._D.t ? t : agoraArred(); }
  function definir(t){
    var a = inicioDia(Date.now()), b = fim();
    t = Math.max(a, Math.min(b, Math.round(t / PASSO) * PASSO));
    V().definirTempo(Math.abs(t - agoraArred()) < PASSO / 2 ? null : t);
  }
  function cor(n){ try{ return CFPrev.cor(n === undefined ? null : n); }catch(e){ return "#3a4a52"; } }
  var CACHE = {};
  function qualidade(dia){
    var k = dia + "|" + (CFPrev._t && CFPrev._t.state && CFPrev._t.state.weather ? CFPrev._t.state.weather.hourly.time[0] : "");
    if(CACHE[k]) return CACHE[k];
    var st = [];
    for(var h = 0; h < 24; h++){ var c = null; try{ c = CFPrev.conditions(dia + h * 3600000); }catch(e){} var col = cor(c && typeof c.nota === "number" ? c.nota : null); st.push(col + " " + (h / 24 * 100).toFixed(2) + "%, " + col + " " + ((h + 1) / 24 * 100).toFixed(2) + "%"); }
    return (CACHE[k] = "linear-gradient(90deg," + st.join(",") + ")");
  }
  function meta(t){
    var c = null, p = []; try{ c = CFPrev.conditions(t); }catch(e){}
    if(c && typeof c.temp === "number") p.push(Math.round(c.temp) + "°");
    var nv = null; try{ nv = CFPrev.nivel(t); }catch(e){}
    if(nv !== null && nv !== undefined) p.push("maré " + fmtNum(nv, 2) + " m");
    if(c && typeof c.chuva === "number") p.push(I("rain", "i-xs") + Math.round(c.chuva) + "%");
    return { txt: p.join(" · "), c: c };
  }

  function Barra(op){
    var el = document.createElement("div"); el.className = "bt" + (op.classe ? " " + op.classe : "");
    el.innerHTML = "<div class='bt-dias'></div>" +
      "<div class='bt-ler'><button class='bt-diab' data-btdia='1'><span>Hoje</span>" + I("down", "i-xs") + "</button><b class='bt-h'>--:--</b><em class='bt-sel'></em><span class='bt-meta'></span></div>" +
      "<div class='bt-trilha'><div class='bt-q'></div><div class='bt-ticks'>" + Array.apply(null, Array(25)).map(function(_, i){ return "<i class='" + (i % 6 === 0 ? "alta" : "") + "' style='left:" + (i / 24 * 100) + "%'></i>"; }).join("") + "</div><div class='bt-agora'></div><div class='bt-pol'></div></div>" +
      "<div class='bt-base'><span>00h</span><div class='bt-ctrl'><button data-bt='-1' aria-label='20 minutos antes'>−20</button><button data-bt='0'>Agora</button><button data-bt='1' aria-label='20 minutos depois'>+20</button><button data-bt='play' class='bt-play' aria-label='Ver passar'>" + I("play") + "</button></div><span>23h</span></div>";
    var B = { el: el, play: 0 };
    var dias = el.querySelector(".bt-dias"), tr = el.querySelector(".bt-trilha");
    function diaSel(){ return inicioDia(atual()); }
    function montarDias(){
      var a = inicioDia(Date.now()), b = fim(), h = "", sel = diaSel();
      for(var d = a, i = 0; d <= b && i < 8; d += 86400000, i++){
        var dt = new Date(d + 3600000), x = inicioDia(dt.getTime());
        h += "<button data-btd='" + x + "' class='" + (x === sel ? "on" : "") + "'><b>" + (i === 0 ? "Hoje" : i === 1 ? "Amanhã" : DS[dt.getDay()]) + "</b><small>" + p2(dt.getDate()) + "/" + p2(dt.getMonth() + 1) + "</small></button>";
        d = x;
      }
      dias.innerHTML = h;
    }
    B.atualizar = function(){
      var t = atual(), d = new Date(t), dia = inicioDia(t);
      if(!dias.firstChild || +dias.getAttribute("data-a") !== inicioDia(Date.now()) || dias.getAttribute("data-f") !== String(fim())){ montarDias(); dias.setAttribute("data-a", inicioDia(Date.now())); dias.setAttribute("data-f", String(fim())); }
      [].forEach.call(dias.children, function(b){ var on = +b.getAttribute("data-btd") === dia; if(on !== b.classList.contains("on")){ b.classList.toggle("on", on); if(on && b.scrollIntoView) try{ dias.scrollTo({ left: b.offsetLeft - 40, behavior: "smooth" }); }catch(e){} } });
      var ds = (function(){ var ch = dias.querySelector("[data-btd='" + dia + "'] b"); if(ch) return ch.textContent === "Hoje" || ch.textContent === "Amanhã" ? ch.textContent : ch.textContent + " " + p2(d.getDate()); return DS[d.getDay()] + " " + p2(d.getDate()); })();
      el.querySelector(".bt-diab span").textContent = ds;
      el.querySelector(".bt-h").textContent = p2(d.getHours()) + ":" + p2(d.getMinutes());
      var m = meta(t), sel = el.querySelector(".bt-sel");
      el.querySelector(".bt-meta").innerHTML = m.txt;
      if(m.c && typeof m.c.nota === "number"){ sel.textContent = m.c.notaTxt || ""; sel.style.background = cor(m.c.nota); sel.style.display = ""; } else sel.style.display = "none";
      el.querySelector(".bt-q").style.background = qualidade(dia);
      el.querySelector(".bt-pol").style.left = ((t - dia) / 86400000 * 100) + "%";
      var ag = el.querySelector(".bt-agora");
      if(dia === inicioDia(Date.now())){ ag.style.display = "block"; ag.style.left = ((Date.now() - dia) / 86400000 * 100) + "%"; } else ag.style.display = "none";
      el.querySelector("[data-bt='0']").classList.toggle("on", !V()._D.t);
      el.querySelector(".bt-play").innerHTML = I(B.play ? "pause" : "play");
    };
    function deX(x){ var r = tr.getBoundingClientRect(), f = Math.max(0, Math.min(1, (x - r.left) / r.width)); return diaSel() + Math.min(f * 86400000, 86400000 - PASSO); }
    var arr = false;
    tr.addEventListener("pointerdown", function(e){ arr = true; CF._btMov = true; parar(); tr.classList.add("arr"); try{ tr.setPointerCapture(e.pointerId); }catch(er){} definir(deX(e.clientX)); e.stopPropagation(); });
    tr.addEventListener("pointermove", function(e){ if(!arr) return; var t = deX(e.clientX); if(Math.abs(t - atual()) >= PASSO / 2) definir(t); e.stopPropagation(); });
    var solta = function(){ if(!arr) return; arr = false; CF._btMov = false; tr.classList.remove("arr"); haptic && haptic(6); try{ V().definirTempo(V()._D.t); }catch(er){} };
    tr.addEventListener("pointerup", solta); tr.addEventListener("pointercancel", solta);
    function parar(){ if(B.play){ clearInterval(B.play); B.play = 0; B.atualizar(); } }
    el.addEventListener("click", function(e){
      if(e.target.closest("[data-btdia]")){ el.classList.toggle("dias"); haptic && haptic(5); return; }
      var d = e.target.closest("[data-btd]");
      if(d){ el.classList.remove("dias"); parar(); var dd = +d.getAttribute("data-btd"), h = new Date(atual()).getHours(), alvo = dd + h * 3600000; if(dd === inicioDia(Date.now()) && alvo < Date.now()) alvo = Date.now(); definir(alvo); haptic && haptic(6); return; }
      var b = e.target.closest("[data-bt]"); if(!b) return;
      var k = b.getAttribute("data-bt");
      if(k === "play"){
        if(B.play){ parar(); return; }
        B.play = setInterval(function(){ var t = atual() + PASSO; if(t > fim()){ parar(); return; } definir(t); }, 380);
        B.atualizar(); return;
      }
      parar();
      if(k === "0") V().definirTempo(null); else definir(atual() + (+k) * PASSO);
    });
    ["touchstart", "mousedown", "pointerdown", "dblclick", "wheel"].forEach(function(ev){ el.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
    B.parar = parar;
    if(V()) V().ouvir(function(){ if(el.offsetParent) B.atualizar(); });
    setInterval(function(){ if(el.offsetParent && !V()._D.t) B.atualizar(); }, 60000);
    return B;
  }
  var lista = [];
  function trocar(idLinha, classe){
    var lin = $(idLinha); if(!lin || lin.__bt) return null;
    var B = Barra({ classe: classe }); lin.__bt = B;
    var bar = lin.closest(".mv-bar"), wrap = bar ? bar.parentNode : null;
    if(wrap){ B.el.classList.add("bt-dock"); wrap.appendChild(B.el); } else lin.parentNode.insertBefore(B.el, lin);
    lista.push(B); setTimeout(B.atualizar, 50);
    return B;
  }
  function wire(){
    if(!V()) return;
    var lin = $("mvHora") && $("mvHora").closest(".mv-lin");
    if(lin){ lin.id = lin.id || "mvHoraLin"; lin.classList.add("bt-velha"); trocar(lin.id, "bt-mv"); }
    var st = $("mvSetas"), bar = $("mvBar");
    if(st && bar && !$("mvMais")){
      var mb = document.createElement("button"); mb.id = "mvMais"; mb.className = "mv-chip"; st.parentNode.insertBefore(mb, st.nextSibling);
      var aplica = function(){ var on = false; try{ on = localStorage.getItem("cf_mv_mais") === "1"; }catch(e){} bar.classList.toggle("mais", on); mb.textContent = on ? "Menos" : "Mais"; };
      mb.addEventListener("click", function(e){ e.stopPropagation(); var on = !bar.classList.contains("mais"); try{ localStorage.setItem("cf_mv_mais", on ? "1" : "0"); }catch(er){} aplica(); });
      aplica();
    }
    var la = $("atHoraLin"); if(la){ la.classList.add("bt-velha", "bt-some"); trocar("atHoraLin", "bt-at"); }
    ["mvBar", "atBar"].forEach(function(id){
      var bar = $(id), tabs = bar && bar.querySelector(".mv-tabs"); if(!tabs || bar.querySelector(".bt-rec")) return;
      var k = "cf_rec_" + id, rb = document.createElement("button"); rb.className = "bt-rec"; rb.setAttribute("aria-label", "Recolher o painel");
      var ap = function(){ var on = false; try{ on = localStorage.getItem(k) === "1"; }catch(e){} bar.classList.toggle("rec", on); rb.innerHTML = I("down", "i-xs"); rb.classList.toggle("on", on); };
      rb.addEventListener("click", function(e){ e.stopPropagation(); var on = !bar.classList.contains("rec"); try{ localStorage.setItem(k, on ? "1" : "0"); }catch(er){} ap(); haptic && haptic(5); });
      var x = tabs.querySelector(".mv-x"); tabs.insertBefore(rb, x); ap();
    });
    /* mapa em tela cheia: some painel, barra de horário, cabeçalho e menu; as camadas continuam ligadas */
    var fabs = document.querySelector("#screen-mapa .map-fabs");
    if(fabs && !$("mapTela")){
      var tb = document.createElement("button"); tb.id = "mapTela"; tb.className = "map-fab"; tb.title = "Mapa em tela cheia"; tb.setAttribute("aria-label", "Mapa em tela cheia");
      tb.innerHTML = I("tela"); fabs.insertBefore(tb, fabs.firstChild);
      var sai = document.createElement("button"); sai.id = "mapTelaSai"; sai.className = "map-tela-sai"; sai.innerHTML = I("tela-sai", "i-xs") + "<span>Sair da tela cheia</span>";
      fabs.parentNode.appendChild(sai);
      var telaCheia = function(on){
        document.body.classList.toggle("mapa-limpo", on);
        tb.innerHTML = I(on ? "tela-sai" : "tela"); tb.title = on ? "Sair da tela cheia" : "Mapa em tela cheia";
        try{ if(CF.agua && CF.agua.posCard) CF.agua.posCard(); }catch(e){}
        setTimeout(function(){ try{ MapC.map.invalidateSize(); }catch(e){} }, 60);
        setTimeout(function(){ try{ MapC.map.invalidateSize(); }catch(e){} }, 320);
        haptic && haptic(6);
      };
      tb.addEventListener("click", function(e){ e.stopPropagation(); telaCheia(!document.body.classList.contains("mapa-limpo")); });
      sai.addEventListener("click", function(e){ e.stopPropagation(); telaCheia(false); });
      document.addEventListener("cf:aba", function(e){ if(e.detail !== "tabMapa" && document.body.classList.contains("mapa-limpo")) telaCheia(false); });
      CF.mapaTela = telaCheia;
    }
    var obs = new MutationObserver(function(){
      lista.forEach(function(B){ if(B.el.offsetParent) B.atualizar(); else { B.parar(); B.el.classList.remove("dias"); } });
      var on = ["mvBar", "atBar"].some(function(id){ var e = $(id); return e && e.classList.contains("on"); });
      document.body.classList.toggle("mapa-foco", on);
      try{ if(CF.agua && CF.agua.posCard) CF.agua.posCard(); }catch(e){}
      setTimeout(function(){ try{ MapC.map.invalidateSize(); }catch(e){} }, 260);
    });
    ["mvBar", "atBar"].forEach(function(id){ var e = $(id); if(e) obs.observe(e, { attributes: true, attributeFilter: ["class"] }); });
  }
  return { wire: wire, Barra: Barra, _lista: lista };
})();
function wireBarraTempo(){ try{ BarraTempo.wire(); }catch(e){} }
