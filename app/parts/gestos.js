/* ===== Gestos e experiência de uso: deslizar entre abas, puxar para atualizar, deslizar pescarias,
   trocar o dia no cartão, segurar para ajuda, toque duplo, ficha e fotos, atalhos do "+", menu "Mais",
   busca única, dicas de primeira vez, modo sol forte e memória de onde o usuário estava ===== */
var Gestos = (function(){
  var ORD = ["home", "diario", "peixes", "mapa"];
  var CLIQUE_BLOQ = 0;
  function agora(){ return Date.now(); }
  function semMov(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
  function lsG(k, d){ try{ var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } }
  function lsS(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  /* engole o clique que vem logo depois de um gesto (para não abrir o que estava embaixo do dedo) */
  document.addEventListener("click", function(e){ if(agora() - CLIQUE_BLOQ < 450){ e.stopPropagation(); e.preventDefault(); } }, true);
  function bloqueiaClique(){ CLIQUE_BLOQ = agora(); }

  /* o dedo começou em algo que já rola de lado, num campo, num gráfico ou no mapa? */
  function temDono(el, raiz){
    for(var e = el; e && e !== raiz && e !== document.body; e = e.parentElement){
      var t = e.tagName;
      if(t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || t === "CANVAS" || t === "VIDEO") return true;
      if(e.hasAttribute && (e.hasAttribute("data-nosw") || e.hasAttribute("contenteditable"))) return true;
      if(e.classList && (e.classList.contains("leaflet-container") || e.classList.contains("time-slider") || e.classList.contains("rec"))) return true;
      if(e.scrollWidth > e.clientWidth + 4){ var ov = getComputedStyle(e).overflowX; if(ov === "auto" || ov === "scroll") return true; }
    }
    return false;
  }
  /* acompanha um toque e decide o eixo (de lado ou de cima para baixo) */
  function toque(el, o){
    var x0, y0, t0, eixo, ativo = false, dx = 0, dy = 0;
    el.addEventListener("touchstart", function(e){
      if(e.touches.length !== 1){ ativo = false; return; }
      if(o.pode && !o.pode(e)){ ativo = false; return; }
      ativo = true; eixo = ""; dx = dy = 0; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = agora();
      if(o.ini) o.ini(e);
    }, { passive: true });
    el.addEventListener("touchmove", function(e){
      if(!ativo || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - x0; dy = e.touches[0].clientY - y0;
      if(!eixo && Math.abs(dx) + Math.abs(dy) > 10) eixo = Math.abs(dx) > Math.abs(dy) * 1.3 ? "x" : "y";
      if(eixo && o.move) o.move(eixo, dx, dy, e);
    }, { passive: true });
    var fim = function(){ if(!ativo) return; ativo = false; if(o.fim) o.fim(eixo, dx, dy, agora() - t0); };
    el.addEventListener("touchend", fim, { passive: true });
    el.addEventListener("touchcancel", function(){ if(!ativo) return; ativo = false; if(o.fim) o.fim("", 0, 0, 0); }, { passive: true });
  }
  function telaAtual(){ try{ return screen; }catch(e){ return "home"; } }
  function abertoPorCima(){ try{ return sheetStack.length > 0 || document.querySelector("#cfPhotoView.show,#cfConfirm.show,.alb-zoom.show,#sheetAlbum.show"); }catch(e){ return false; } }

  /* ---------- 1: deslizar entre as abas de baixo ---------- */
  function animaEntrada(nome, dir){
    if(semMov()) return;
    var s = document.getElementById("screen-" + nome); if(!s) return;
    s.classList.remove("gs-de-dir", "gs-de-esq"); void s.offsetWidth; s.classList.add(dir > 0 ? "gs-de-dir" : "gs-de-esq");
    setTimeout(function(){ s.classList.remove("gs-de-dir", "gs-de-esq"); }, 320);
  }
  function irVizinha(dir){
    var i = ORD.indexOf(telaAtual()); if(i < 0) return false;
    var j = i + dir; if(j < 0 || j >= ORD.length) return false;
    haptic(8); go(ORD[j]); animaEntrada(ORD[j], dir); return true;
  }
  function abas(){
    var app = document.getElementById("app"); if(!app) return;
    toque(app, {
      pode: function(e){ var s = telaAtual(); if(s === "mapa" || ORD.indexOf(s) < 0 || abertoPorCima()) return false; var t = e.target; if(!t.closest || !t.closest(".screen.active")) return false; if(t.closest("#uiResumo,.panel-hero")) return false; return !temDono(t, app); },
      fim: function(eixo, dx, dy, dt){ if(eixo === "x" && Math.abs(dx) > 80 && Math.abs(dy) < Math.abs(dx) * 0.6 && dt < 800){ if(irVizinha(dx < 0 ? 1 : -1)) bloqueiaClique(); } }
    });
  }

  /* ---------- 2: puxar para baixo na tela Hoje para atualizar ---------- */
  function puxar(){
    var home = document.getElementById("screen-home"); if(!home) return;
    var ind = document.createElement("div"); ind.id = "gsPuxa"; ind.innerHTML = "<span class='gs-boia'>" + I("sync") + "</span><small>Puxe para atualizar</small>";
    document.body.appendChild(ind);
    var pode = false, girando = false;
    var pos = function(){ var h = document.getElementById("header"); return h ? h.getBoundingClientRect().bottom : 90; };
    toque(home, {
      pode: function(e){ pode = home.scrollTop <= 0 && !girando && !abertoPorCima() && !(e.target.closest && e.target.closest(".leaflet-container,.time-slider,canvas")); return pode; },
      ini: function(){ ind.style.top = pos() + "px"; },
      move: function(eixo, dx, dy){
        if(eixo !== "y" || dy <= 0 || home.scrollTop > 0){ ind.classList.remove("on"); return; }
        var p = Math.min(1, dy / 110);
        ind.classList.add("on"); ind.classList.toggle("pronto", p >= 1);
        ind.style.transform = "translate(-50%," + Math.round(Math.min(dy, 140) * 0.5) + "px)";
        ind.querySelector(".gs-boia").style.transform = "rotate(" + Math.round(p * 300) + "deg)";
        ind.querySelector("small").textContent = p >= 1 ? "Solte para atualizar" : "Puxe para atualizar";
      },
      fim: function(eixo, dx, dy){
        if(eixo === "y" && dy >= 110 && home.scrollTop <= 0){
          girando = true; haptic(15); ind.classList.add("gira"); ind.querySelector("small").textContent = "Atualizando a previsão...";
          var b = document.getElementById("btnAtualizar"); if(b) b.click();
          var t0 = agora(), espera = setInterval(function(){
            if(agora() - t0 < 900 || (b && b.classList.contains("girando") && agora() - t0 < 20000)) return;
            clearInterval(espera); girando = false; ind.classList.remove("on", "gira", "pronto"); ind.style.transform = "";
          }, 200);
        }else{ ind.classList.remove("on", "pronto"); ind.style.transform = ""; }
      }
    });
  }

  /* ---------- 3: deslizar uma pescaria no diário (esquerda apaga com desfazer, direita favorita) ---------- */
  function apagarReg(id){
    var r = regs[id]; if(!r) return;
    var copia = JSON.parse(JSON.stringify(r)), tomb = { id: r.id, apagado: true, tipo: r.tipo, ts: r.ts, data: r.data };
    saveLocal(tomb).then(function(){
      /* apagou várias seguidas: o DESFAZER do último aviso traz todas de volta, não só a última */
      if(Date.now() - lote.t > 5000) lote.l = [];
      lote.l.push(copia); lote.t = Date.now();
      var meu = lote.l.slice(), n = meu.length;
      toast(n > 1 ? n + " registros apagados." : (r.tipo === "pesca" ? "Pescaria apagada" : "Registro apagado") + ".", "DESFAZER", function(){
        lote.l = []; lote.t = 0;
        meu.reduce(function(pr, c){ return pr.then(function(){ return saveLocal(c); }); }, Promise.resolve()).then(function(){ toast(n > 1 ? n + " registros de volta ao diário." : "De volta ao diário."); });
      });
    });
  }
  var lote = { l: [], t: 0 };
  function favReg(id){
    var r = regs[id]; if(!r) return;
    var c = JSON.parse(JSON.stringify(r)); c.fav = !c.fav;
    saveLocal(c).then(function(){ toast(c.fav ? "Marcada como favorita." : "Tirada das favoritas."); });
  }
  function diario(){
    var lista = document.getElementById("diaryList"); if(!lista) return;
    var card = null, fundo = null, larg = 1;
    var limpa = function(volta){
      if(!card) return; var c = card, f = fundo; card = null; fundo = null;
      c.style.transition = "transform .22s ease"; c.style.transform = volta || "";
      setTimeout(function(){ c.style.transition = ""; if(!volta) c.style.transform = ""; if(f && f.parentNode) f.parentNode.removeChild(f); }, 240);
    };
    toque(lista, {
      pode: function(e){ return !!(e.target.closest && e.target.closest("[data-rec]")) && !abertoPorCima(); },
      ini: function(e){ card = e.target.closest("[data-rec]"); larg = card.offsetWidth || 1; },
      move: function(eixo, dx){
        if(!card || eixo !== "x") return;
        if(!fundo){
          fundo = document.createElement("div"); fundo.className = "gs-fundo";
          fundo.innerHTML = "<span class='gs-fav'>" + I("star") + "Favoritar</span><span class='gs-del'>Apagar" + I("trash") + "</span>";
          fundo.style.top = card.offsetTop + "px"; fundo.style.left = card.offsetLeft + "px"; fundo.style.width = card.offsetWidth + "px"; fundo.style.height = card.offsetHeight + "px";
          card.parentNode.insertBefore(fundo, card);
        }
        var lim = Math.max(-larg, Math.min(larg, dx));
        card.style.transform = "translateX(" + lim + "px)";
        fundo.classList.toggle("del", dx < 0); fundo.classList.toggle("fav", dx > 0);
        fundo.classList.toggle("pronto", Math.abs(dx) > Math.min(110, larg * 0.32));
      },
      fim: function(eixo, dx){
        if(!card) return;
        if(eixo !== "x"){ limpa(); return; }
        bloqueiaClique();
        var id = card.getAttribute("data-rec"), passou = Math.abs(dx) > Math.min(110, larg * 0.32);
        if(!passou){ limpa(); return; }
        haptic(20);
        if(dx < 0){ var c = card; c.style.transition = "transform .2s ease, opacity .2s"; c.style.transform = "translateX(-110%)"; c.style.opacity = "0"; card = null; setTimeout(function(){ if(fundo && fundo.parentNode) fundo.parentNode.removeChild(fundo); fundo = null; apagarReg(id); }, 210); }
        else { limpa(); favReg(id); }
      }
    });
  }

  /* ---------- 4: deslizar no cartão principal troca o dia da previsão ---------- */
  function trocaDia(dir){
    var a = document.querySelector("#daySelector .chip.active"); if(!a) return false;
    var alvo = dir > 0 ? a.nextElementSibling : a.previousElementSibling; if(!alvo) return false;
    haptic(8); alvo.click();
    try{ alvo.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }catch(e){}
    var h = document.querySelector("#screen-home .panel-hero");
    if(h && !semMov()){ h.classList.remove("gs-de-dir", "gs-de-esq"); void h.offsetWidth; h.classList.add(dir > 0 ? "gs-de-dir" : "gs-de-esq"); setTimeout(function(){ h.classList.remove("gs-de-dir", "gs-de-esq"); }, 320); }
    return true;
  }
  function dias(){
    var home = document.getElementById("screen-home"); if(!home) return;
    toque(home, {
      pode: function(e){ return !!(e.target.closest && e.target.closest("#uiResumo,.panel-hero")) && !abertoPorCima(); },
      fim: function(eixo, dx, dy, dt){ if(eixo === "x" && Math.abs(dx) > 60 && dt < 900){ if(trocaDia(dx < 0 ? 1 : -1)) bloqueiaClique(); } }
    });
  }

  /* ---------- 5: segurar um cartão abre a explicação dele ---------- */
  function segurarAjuda(){
    var tm = null, x0 = 0, y0 = 0, alvo = null;
    var para = function(){ if(tm){ clearTimeout(tm); tm = null; } if(alvo){ alvo.classList.remove("gs-aperta"); alvo = null; } };
    var ajudaDe = function(el){
      var tela = el.closest(".screen"); if(!tela) return null;
      for(var e = el; e && e !== tela; e = e.parentElement){ var b = e.querySelector && e.querySelector(".ajuda[data-ajuda]"); if(b) return { b: b, c: e }; }
      return null;
    };
    document.addEventListener("pointerdown", function(e){
      para();
      if(e.pointerType === "mouse" && e.button !== 0) return;
      var t = e.target; if(!t.closest || !t.closest(".screen.active") || telaAtual() === "mapa" || abertoPorCima()) return;
      if(t.closest(".ajuda,input,textarea,select,canvas,.leaflet-container,.time-slider,[data-rec],.pxc,#cfNav")) return;
      var a = ajudaDe(t); if(!a) return;
      x0 = e.clientX; y0 = e.clientY;
      var cartao = t.closest(".hero-item,.cf-card,.panel-hero,#uiResumo,.section,.card,[class*='-card']") || a.c;
      tm = setTimeout(function(){ tm = null; if(alvo) alvo.classList.remove("gs-aperta"); alvo = null; haptic(18); a.b.click(); bloqueiaClique(); }, 560);
      alvo = cartao; setTimeout(function(){ if(tm && alvo) alvo.classList.add("gs-aperta"); }, 160);
    }, true);
    document.addEventListener("pointermove", function(e){ if(tm && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 10) para(); }, true);
    ["pointerup", "pointercancel"].forEach(function(n){ document.addEventListener(n, para, true); });
    document.addEventListener("scroll", para, true);
  }

  /* ---------- 6: toque duplo num peixe vira meta (com coração) ---------- */
  function metaDe(pid){ try{ return listMetas().filter(function(m){ return m.k === "especie" && m.pid === pid && !m.feita; })[0] || null; }catch(e){ return null; } }
  function coracao(el){
    var r = el.getBoundingClientRect(), c = document.createElement("div"); c.className = "gs-cor"; c.innerHTML = I("heart");
    c.style.left = (r.left + r.width / 2) + "px"; c.style.top = (r.top + r.height / 2) + "px";
    document.body.appendChild(c); setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); }, 900);
  }
  function alternaMeta(pid, el){
    var p = CFPeixes.porId[pid]; if(!p) return;
    var m = metaDe(pid);
    if(m){
      var cp = JSON.parse(JSON.stringify(m));
      saveLocal({ id: m.id, tipo: "meta", apagado: true }).then(function(){ toast("Meta de " + p.nome.toLowerCase() + " tirada.", "DESFAZER", function(){ saveLocal(cp).then(function(){ if(telaAtual() === "peixes") renderPeixes(); }); }); if(telaAtual() === "peixes") renderPeixes(); });
      return;
    }
    if(el) coracao(el); haptic(20);
    var r = { id: newId("m"), tipo: "meta", k: "especie", pid: pid, n: 1, periodo: "sempre", quem: "casal", ts: Date.now(), autor: cfg.dono || "" };
    saveLocal(r).then(function(){ toast("Meta criada: pegar " + (/a$/.test(p.nome) ? "uma " : "um ") + p.nome.toLowerCase() + ".", "DESFAZER", function(){ saveLocal({ id: r.id, tipo: "meta", apagado: true }).then(function(){ if(telaAtual() === "peixes") renderPeixes(); }); }); if(telaAtual() === "peixes") renderPeixes(); try{ checkMetas(); }catch(e){} });
  }
  function toqueDuplo(){
    var tela = document.getElementById("screen-peixes"); if(!tela) return;
    var esp = null, tm = null;
    tela.addEventListener("click", function(e){
      var c = e.target.closest && e.target.closest("#pxGrid .pxc[data-px]"); if(!c) return;
      e.stopPropagation(); e.preventDefault();
      var pid = c.getAttribute("data-px");
      if(tm && esp === pid){ clearTimeout(tm); tm = null; esp = null; alternaMeta(pid, c); return; }
      if(tm) clearTimeout(tm);
      esp = pid; tm = setTimeout(function(){ tm = null; esp = null; openPeixe(pid); }, 260);
    }, true);
  }

  /* ---------- 7: deslizar na ficha do peixe vai para o anterior ou o próximo ---------- */
  function fichaVizinha(dir){
    var atual = pxAtual; if(!atual) return false;
    var l = [].slice.call(document.querySelectorAll("#pxGrid [data-px]")).map(function(x){ return x.getAttribute("data-px"); });
    if(l.indexOf(atual) < 0) l = CFPeixes.lista.map(function(p){ return p.id; });
    var i = l.indexOf(atual), j = i + dir; if(i < 0 || j < 0 || j >= l.length) return false;
    haptic(8); openPeixe(l[j]);
    var b = document.querySelector("#sheetPeixe .sheet-body");
    if(b){ b.scrollTop = 0; if(!semMov()){ b.classList.remove("gs-de-dir", "gs-de-esq"); void b.offsetWidth; b.classList.add(dir > 0 ? "gs-de-dir" : "gs-de-esq"); setTimeout(function(){ b.classList.remove("gs-de-dir", "gs-de-esq"); }, 320); } }
    return true;
  }
  function ficha(){
    var s = document.getElementById("sheetPeixe"); if(!s) return;
    toque(s, {
      pode: function(e){ return s.classList.contains("show") && !(e.target.closest && e.target.closest(".sheet-handle,.sheet-head")) && !temDono(e.target, s); },
      fim: function(eixo, dx, dy, dt){ if(eixo === "x" && Math.abs(dx) > 80 && dt < 800){ if(fichaVizinha(dx < 0 ? 1 : -1)) bloqueiaClique(); } }
    });
  }

  /* ---------- 8: fotos com pinça, toque duplo para aproximar e arrastar a foto aproximada ---------- */
  function fotos(){
    var v = document.getElementById("cfPhotoView"), img = document.getElementById("cfPhotoImg"); if(!v || !img) return;
    var Z = { s: 1, x: 0, y: 0 }, d0 = 0, s0 = 1, p0 = null, ultToque = 0, tmFecha = null;
    var aplica = function(anim){ img.style.transition = anim ? "transform .22s ease" : "none"; img.style.transform = Z.s > 1 ? "translate(" + Z.x + "px," + Z.y + "px) scale(" + Z.s + ")" : ""; window.__pvZ = Z.s; };
    var zera = function(anim){ Z.s = 1; Z.x = 0; Z.y = 0; aplica(anim); };
    window.__pvZera = function(){ zera(false); };
    var dist = function(t){ var a = t[0], b = t[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };
    v.addEventListener("touchstart", function(e){
      if(e.touches.length === 2){ d0 = dist(e.touches); s0 = Z.s; window.__pvPinca = true; }
      else if(e.touches.length === 1){ window.__pvPinca = false; p0 = { x: e.touches[0].clientX - Z.x, y: e.touches[0].clientY - Z.y }; }
    }, { passive: true });
    v.addEventListener("touchmove", function(e){
      if(e.touches.length === 2 && d0){ Z.s = Math.max(1, Math.min(4, s0 * dist(e.touches) / d0)); if(Z.s === 1){ Z.x = Z.y = 0; } aplica(false); }
      else if(e.touches.length === 1 && Z.s > 1 && p0){ Z.x = e.touches[0].clientX - p0.x; Z.y = e.touches[0].clientY - p0.y; aplica(false); }
    }, { passive: true });
    v.addEventListener("touchend", function(e){ if(e.touches.length < 2) d0 = 0; if(Z.s < 1.05) zera(true); }, { passive: true });
    /* toque na foto: um toque fecha (como antes), dois aproximam ou voltam */
    v.addEventListener("click", function(e){
      if(e.target !== img) return;
      e.stopPropagation();
      var t = agora();
      if(t - ultToque < 300){ clearTimeout(tmFecha); ultToque = 0; if(Z.s > 1) zera(true); else { var r = img.getBoundingClientRect(); Z.s = 2.5; Z.x = (r.left + r.width / 2 - e.clientX) * 1.5; Z.y = (r.top + r.height / 2 - e.clientY) * 1.5; aplica(true); } return; }
      ultToque = t;
      tmFecha = setTimeout(function(){ if(Z.s > 1){ zera(true); return; } try{ pvParaVideo(); }catch(er){} v.classList.remove("show"); }, 300);
    }, true);
    new MutationObserver(function(){ zera(false); }).observe(img, { attributes: true, attributeFilter: ["src"] });
  }

  /* ---------- 9: segurar o "+" abre atalhos rápidos ---------- */
  function novoComPeixe(escapou){
    var ab = pescaAberta();
    if(ab){ vivoPeixe(); }
    else { fillForm(novoReg(), true); setTimeout(function(){ try{ openCatch(-1); }catch(e){} }, 380); }
    if(escapou) setTimeout(function(){ var c = document.getElementById("cEscapou"); if(c && !c.checked){ c.click(); } }, ab ? 380 : 760);
  }
  function atalhos(){
    var ab = pescaAberta(), l = [];
    l.push({ a: "peixe", html: "<div class='pk-row'>" + I("fish") + "<b>Peguei um peixe</b></div>" });
    l.push({ a: "escapou", html: "<div class='pk-row'>" + I("release") + "<b>Escapou um peixe</b></div>" });
    if(ab){ l.push({ a: "nota", html: "<div class='pk-row'>" + I("edit") + "<b>Anotação na pescaria</b></div>" }); l.push({ a: "fim", html: "<div class='pk-row'>" + I("check") + "<b>Finalizar a pescaria</b></div>" }); }
    else l.push({ a: "vivo", html: "<div class='pk-row'>" + I("play") + "<b>Começar pescaria ao vivo</b></div>" });
    l.push({ a: "nova", html: "<div class='pk-row'>" + I("plus") + "<b>Registro completo</b></div>" });
    pickList("Atalhos rápidos", l, function(it){
      if(!it || !it.a) return;
      setTimeout(function(){
        if(it.a === "peixe") novoComPeixe(false);
        else if(it.a === "escapou") novoComPeixe(true);
        else if(it.a === "vivo") comecarPescaria();
        else if(it.a === "nota") vivoNota();
        else if(it.a === "fim") finalizarPescaria();
        else openForm(null);
      }, 250);
    });
  }
  function maisLongo(){
    var b = document.getElementById("navAdd"); if(!b) return;
    var tm = null, x0 = 0, y0 = 0;
    b.addEventListener("pointerdown", function(e){ x0 = e.clientX; y0 = e.clientY; b.classList.add("gs-aperta"); tm = setTimeout(function(){ tm = null; b.classList.remove("gs-aperta"); haptic(25); bloqueiaClique(); atalhos(); }, 480); });
    var para = function(){ if(tm){ clearTimeout(tm); tm = null; } b.classList.remove("gs-aperta"); };
    b.addEventListener("pointermove", function(e){ if(Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) para(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function(n){ b.addEventListener(n, para); });
    b.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  }

  /* ---------- 10: na pescaria ao vivo, botões grandes de +1 peixe ---------- */
  function rapidosDe(r){
    var l = [], vistos = {};
    (r.capturas || []).slice().reverse().forEach(function(c){ if(c.esp && !vistos[c.esp]){ vistos[c.esp] = 1; l.push(c.esp); } });
    try{ especiesFrequentes().forEach(function(n){ if(n && !vistos[n]){ vistos[n] = 1; l.push(n); } }); }catch(e){}
    return l.slice(0, 3);
  }
  function rapidosHtml(r){
    var l = rapidosDe(r); if(!l.length) return "";
    return "<div class='gs-rapido'><small>Toque para somar um peixe agora</small><div>" + l.map(function(n){ return "<button data-gs1='" + esc(n) + "'><b>+1</b><span>" + esc(n) + "</span></button>"; }).join("") + "</div></div>";
  }
  function somaUm(esp, el){
    var ab = pescaAberta(); if(!ab) return;
    var r = copiaReg(regs[ab.id] || ab), ult = (r.capturas || []).filter(function(c){ return c.esp === esp; }).slice(-1)[0];
    var c = { cid: newId("c"), esp: esp, qtd: 1, hora: hm(new Date()), quem: (ult && ult.quem) || cfg.dono || "" };
    var pid = pidDe(c); if(pid) c.pid = pid;
    var antes = colecaoPids(r.id);
    r.capturas = (r.capturas || []).concat([c]);
    if(el){ el.classList.remove("gs-pulo"); void el.offsetWidth; el.classList.add("gs-pulo"); }
    haptic(25);
    salvarVivo(r).then(function(){ if(pid && !antes[pid]) celebrar(r, [pid]); else toast("+1 " + esp.toLowerCase() + " às " + c.hora + ".", "DESFAZER", function(){ var x = copiaReg(regs[r.id] || r); x.capturas = (x.capturas || []).filter(function(y){ return y.cid !== c.cid; }); salvarVivo(x); }); setTimeout(checkMetas, 2500); });
  }
  function aoVivo(){
    var antes = vivoCardHtml;
    vivoCardHtml = function(r){ var h = antes(r), k = h.indexOf("<div class='vv-acoes'>"); return k < 0 ? h + rapidosHtml(r) : h.slice(0, k) + rapidosHtml(r) + h.slice(k); };
    document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest("[data-gs1]"); if(b){ e.stopPropagation(); somaUm(b.getAttribute("data-gs1"), b); } });
  }

  /* ---------- 12: rascunho sempre guardado, também se o app fechar no meio ---------- */
  function rascunho(){
    var f = document.getElementById("sheetForm"); if(!f) return;
    ["input", "change"].forEach(function(n){ f.addEventListener(n, function(){ if(F) saveDraft(); }); });
    var agoraJa = function(){ if(!F || !f.classList.contains("show")) return; try{ collectForm(); localStorage.setItem(DRAFT_KEY, JSON.stringify({ t: Date.now(), r: F })); }catch(e){} };
    document.addEventListener("visibilitychange", function(){ if(document.hidden) agoraJa(); });
    window.addEventListener("pagehide", agoraJa);
  }

  /* ---------- 13: esqueleto enquanto a previsão carrega ---------- */
  function esqueleto(){
    var home = document.getElementById("screen-home"); if(!home) return;
    var pronto = function(){ var st = estado(); return !!(st.weather && st.weather.hourly); };
    if(pronto()) return;
    home.classList.add("gs-carrega");
    var n = 0, t = setInterval(function(){ if(pronto() || ++n > 120){ clearInterval(t); home.classList.remove("gs-carrega"); } }, 250);
  }

  /* ---------- 14: sem internet: diz de quando são os dados e atualiza sozinho quando a conexão volta ---------- */
  function estado(){ try{ return CFPrev.state || {}; }catch(e){ return {}; } }
  function semInternet(){
    var dot = document.getElementById("statusDot"), txt = document.getElementById("statusText"); if(!dot || !txt) return;
    var olha = function(){ var off = dot.classList.contains("off") && /sem internet|sem resposta|demorando/i.test(txt.textContent); document.body.classList.toggle("gs-offline", off); faixaOff(off, txt.textContent); };
    if(window.MutationObserver){ var mo = new MutationObserver(olha); mo.observe(dot, { attributes: true, attributeFilter: ["class"] }); mo.observe(txt, { childList: true, characterData: true, subtree: true }); }
    window.addEventListener("online", function(){
      if(!document.body.classList.contains("gs-offline")) return;
      toast("Internet de volta. Atualizando a previsão...");
      try{ Promise.resolve(CFPrev.refresh()).then(function(){ try{ CFPrev.render(); }catch(e){} }); }catch(e){}
    });
    olha();
  }
  function faixaOff(on, q){
    var f = document.getElementById("gsOff");
    if(!on){ if(f) f.classList.remove("on"); return; }
    if(!f){ f = document.createElement("div"); f.id = "gsOff"; f.setAttribute("role", "status"); document.body.appendChild(f); }
    f.innerHTML = I("wifi", "i-xs") + "<span>" + esc(String(q || "Sem internet. Mostrando o que está salvo.").replace(/\.$/, "")) + ". Atualiza sozinho quando a conexão voltar.</span>";
    f.classList.add("on");
  }

  /* ---------- 15: lembrar onde o usuário estava ---------- */
  var KM = "cf_onde";
  function guardaOnde(){
    try{ lsS(KM, { t: Date.now(), tela: telaAtual(), df: diaryFiltro, dp: diaryPeixe, dv: diaryView, pt: pxTab, pf: pxFiltro, tab: (document.querySelector("#tabbar .tabbtn.active") || {}).getAttribute ? document.querySelector("#tabbar .tabbtn.active").getAttribute("data-tab") : "" }); }catch(e){}
  }
  function voltaOnde(){
    var o = lsG(KM, null); if(!o || Date.now() - o.t > 12 * 3600e3) return;
    try{ if(o.df) diaryFiltro = o.df; if(o.dp !== undefined) diaryPeixe = o.dp; if(o.dv) diaryView = o.dv; if(o.pt) pxTab = o.pt; if(o.pf) pxFiltro = o.pf; }catch(e){}
    if(o.tab){ var tb = document.querySelector("#tabbar [data-tab='" + o.tab + "']"); if(tb && !tb.classList.contains("active")) setTimeout(function(){ tb.click(); }, 600); }
    if(window.__acao || window.__semTour) return;
    if(o.tela && o.tela !== "home" && ORD.indexOf(o.tela) >= 0) setTimeout(function(){ if(telaAtual() === "home") go(o.tela); }, 900);
  }

  /* ---------- 16: busca única (peixe, isca, lugar e pescaria) ---------- */
  function norm(t){ return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function busca(q){
    var n = norm(q).trim(), R = { px: [], is: [], lu: [], pe: [] }; if(n.length < 2) return R;
    CFPeixes.lista.forEach(function(p){ if(norm(p.nome + " " + (p.outros || "")).indexOf(n) >= 0) R.px.push(p); });
    if(window.CFIscas) CFIscas.lista.forEach(function(x){ if(norm(x.nome).indexOf(n) >= 0) R.is.push(x); });
    try{ knownPlaces().forEach(function(g){ if(norm(g.nome).indexOf(n) >= 0) R.lu.push(g); }); }catch(e){}
    listRegs().forEach(function(r){ var t = [r.titulo, r.local, r.obs, r.iscas, (r.capturas || []).map(function(c){ return c.esp; }).join(" ")].join(" "); if(norm(t).indexOf(n) >= 0) R.pe.push(r); });
    R.pe.sort(function(a, b){ return (b.ts || 0) - (a.ts || 0); });
    return R;
  }
  function buscaHtml(q){
    var R = busca(q), h = "", sec = function(t, l, f){ if(!l.length) return; h += "<div class='gs-bsec'>" + t + " <em>" + l.length + "</em></div>" + l.slice(0, 8).map(f).join(""); };
    sec("Peixes", R.px, function(p){ return "<button data-gsb='px:" + p.id + "'>" + I("fish") + "<span><b>" + esc(p.nome) + "</b><small>" + esc(CFPeixes.RAR[p.r] || "") + "</small></span></button>"; });
    sec("Iscas", R.is, function(x){ return "<button data-gsb='is:" + x.id + "'>" + I("worm") + "<span><b>" + esc(x.nome) + "</b><small>caixa de iscas</small></span></button>"; });
    sec("Lugares", R.lu, function(g){ return "<button data-gsb='lu:" + g.id + "'>" + I("pin") + "<span><b>" + esc(g.nome) + "</b><small>" + g.regs.length + " registro" + (g.regs.length === 1 ? "" : "s") + "</small></span></button>"; });
    sec("Pescarias", R.pe, function(r){ return "<button data-gsb='pe:" + r.id + "'>" + I("book") + "<span><b>" + esc(r.titulo || "Pescaria") + "</b><small>" + esc(brDate(r.data)) + (r.local ? " · " + esc(r.local) : "") + "</small></span></button>"; });
    return h || (norm(q).trim().length < 2 ? "<p class='gs-bvazio'>Digite pelo menos 2 letras: um peixe, uma isca, um lugar ou algo que você anotou.</p>" : "<p class='gs-bvazio'>Nada encontrado para \"" + esc(q) + "\".</p>");
  }
  function abrirBusca(){
    var s = document.getElementById("sheetBusca");
    if(!s){
      var o = document.createElement("div"); o.className = "cfo z2"; o.id = "foBusca"; document.body.appendChild(o);
      o.addEventListener("click", function(){ closeSheet("sheetBusca"); });
      s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = "sheetBusca";
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Buscar no app</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body'><div class='gs-bcampo'>" + I("search") + "<input id='gsBusca' type='search' placeholder='Peixe, isca, lugar ou pescaria' autocomplete='off'></div><div id='gsBres'></div></div>";
      document.body.appendChild(s);
      var inp = s.querySelector("#gsBusca"), res = s.querySelector("#gsBres");
      inp.addEventListener("input", function(){ res.innerHTML = buscaHtml(inp.value); });
      res.addEventListener("click", function(e){
        var b = e.target.closest("[data-gsb]"); if(!b) return; haptic(8);
        var k = b.getAttribute("data-gsb").split(":"), t = k[0], id = k.slice(1).join(":");
        closeSheet("sheetBusca");
        setTimeout(function(){
          if(t === "px") openPeixe(id);
          else if(t === "pe") openView(id);
          else if(t === "is"){ try{ openIsca(id); }catch(er){} }
          else if(t === "lu"){ var g = knownPlaces().filter(function(x){ return x.id === id; })[0]; go("mapa"); if(g) setTimeout(function(){ try{ MapC.map.setView([g.lat, g.lon], 15); }catch(er){} }, 400); }
        }, 250);
      });
    }
    openSheet("sheetBusca");
    var i = document.getElementById("gsBusca"); i.value = ""; document.getElementById("gsBres").innerHTML = buscaHtml("");
    setTimeout(function(){ try{ i.focus(); }catch(e){} }, 300);
  }

  /* ---------- 17: dica de gesto na primeira vez em cada tela ---------- */
  var DICAS = {
    home: "Deslize o cartão do tempo para trocar o dia. Puxe a tela para baixo para atualizar. Segure um cartão para ver o que ele quer dizer.",
    diario: "Deslize uma pescaria: para a esquerda apaga (dá para desfazer), para a direita favorita.",
    peixes: "Toque duas vezes num peixe para criar a meta de pegá-lo. Dentro da ficha, deslize para ir ao próximo.",
    nav: "Deslize para os lados para trocar de aba. Segure o + para os atalhos rápidos."
  };
  function dica(k){
    if(window.__semTour || window.__semPromo || window.__semDicas) return;
    var vistas = lsG("cf_dicas", {}); if(vistas[k] || !DICAS[k]) return;
    vistas[k] = Date.now(); lsS("cf_dicas", vistas);
    var d = document.getElementById("gsDica"); if(d) d.parentNode.removeChild(d);
    d = document.createElement("div"); d.id = "gsDica"; d.setAttribute("role", "status"); d.setAttribute("data-k", k);
    d.innerHTML = "<span class='gs-mao'>" + I("sparkle") + "</span><p>" + DICAS[k] + "</p><button aria-label='Entendi'>Entendi</button>";
    document.body.appendChild(d);
    var some = function(){ d.classList.remove("on"); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 300); };
    d.querySelector("button").addEventListener("click", some);
    requestAnimationFrame(function(){ d.classList.add("on"); });
    setTimeout(some, 9000);
  }

  /* ---------- 18: ao salvar, a pescaria "voa" até o Diário ---------- */
  function voaDiario(){
    var alvo = document.querySelector("#cfNav [data-go='diario']"); if(!alvo || semMov()) return;
    var r = alvo.getBoundingClientRect(), v = document.createElement("div"); v.className = "gs-voa"; v.innerHTML = I("fish");
    v.style.left = (innerWidth / 2) + "px"; v.style.top = (innerHeight / 2) + "px";
    document.body.appendChild(v);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ v.style.transform = "translate(" + (r.left + r.width / 2 - innerWidth / 2) + "px," + (r.top + r.height / 2 - innerHeight / 2) + "px) scale(.35)"; v.style.opacity = ".2"; }); });
    setTimeout(function(){ if(v.parentNode) v.parentNode.removeChild(v); alvo.classList.remove("gs-pulo"); void alvo.offsetWidth; alvo.classList.add("gs-pulo"); }, 650);
  }

  /* ---------- 19: modo sol forte ---------- */
  function solForte(){ var m = lsG("cf_sol", "0"), h = new Date().getHours(); return m === "1" || (m === "auto" && h >= 8 && h < 17); }
  function aplicaSol(){ document.documentElement.classList.toggle("sol-forte", solForte()); }
  function trocaSol(){
    var m = lsG("cf_sol", "0"), prox = m === "0" ? "1" : m === "1" ? "auto" : "0"; lsS("cf_sol", prox); aplicaSol();
    toast(prox === "1" ? "Modo sol forte ligado." : prox === "auto" ? "Sol forte automático: das 8h às 17h." : "Modo sol forte desligado.");
    return prox;
  }
  function solTxt(){ var m = lsG("cf_sol", "0"); return m === "1" ? "ligado" : m === "auto" ? "automático (8h às 17h)" : "desligado"; }

  /* ---------- 20: menu "Mais" embaixo, ao alcance do polegar ---------- */
  function maisMenu(){
    var nav = document.getElementById("cfNav"); if(!nav || document.getElementById("navMais")) return;
    var b = document.createElement("button"); b.id = "navMais"; b.type = "button"; b.setAttribute("aria-label", "Mais opções");
    b.innerHTML = "<svg class='i' viewBox='0 0 24 24'><circle cx='5' cy='12' r='1.9' fill='currentColor' stroke='none'/><circle cx='12' cy='12' r='1.9' fill='currentColor' stroke='none'/><circle cx='19' cy='12' r='1.9' fill='currentColor' stroke='none'/></svg>Mais<i class='gs-ponto'></i>";
    nav.appendChild(b);
    document.body.classList.add("gs-menu-baixo");
    b.addEventListener("click", function(){ haptic(8); abrirMais(); });
    /* o ponto amarelo de versão nova, que antes ficava na engrenagem, aparece também aqui */
    var aj = document.getElementById("btnAjustes");
    var copia = function(){ b.classList.toggle("tem-nova", !!(aj && aj.classList.contains("tem-atu"))); };
    if(aj && window.MutationObserver){ new MutationObserver(copia).observe(aj, { attributes: true, childList: true, subtree: true }); copia(); }
  }
  function abrirMais(){
    var s = document.getElementById("sheetMais");
    if(!s){
      var o = document.createElement("div"); o.className = "cfo"; o.id = "foMais"; document.body.appendChild(o);
      o.addEventListener("click", function(){ closeSheet("sheetMais"); });
      s = document.createElement("div"); s.className = "cfs"; s.id = "sheetMais";
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Mais</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body' id='gsMaisB'></div>";
      document.body.appendChild(s);
      s.addEventListener("click", function(e){
        var x = e.target.closest("[data-gsm]"); if(!x) return; var a = x.getAttribute("data-gsm"); haptic(8);
        if(a === "sol"){ trocaSol(); montaMais(); return; }
        closeSheet("sheetMais");
        setTimeout(function(){
          if(a.indexOf("st:") === 0){ try{ var t = a.slice(3); if(t === "menu") CF.stories.menu(); else if(t === "surpresa") CF.stories.surpresa(); else CF.stories.abrir(t, CF.stories.sortear(t)); }catch(er){} }
          else if(a === "busca") abrirBusca();
          else if(a === "ajuda"){ try{ CF.ajuda.central(""); }catch(er){} }
          else { var alvo = document.getElementById(a); if(alvo) alvo.click(); }
        }, 220);
      });
    }
    montaMais(); openSheet("sheetMais");
  }
  function montaMais(){
    var el = document.getElementById("gsMaisB"); if(!el) return;
    /* o botão de compartilhar abria a central de posts: agora ela tem a seção própria logo abaixo */
    var temSt = !!(window.CF && CF.stories && CF.stories.menu);
    var hb = [].slice.call(document.querySelectorAll("#header .hdr-actions > .hdr-btn")).filter(function(x){ return x.id && x.id !== "hdrMais" && !(temSt && x.id === "btnEnviarApp"); });
    var nome = { btnAtualizar: "Atualizar a previsão", btnEnviarApp: "Compartilhar o app", btnNos: "Nós dois", btnAjustes: "Ajustes" };
    var h = "";
    if(temSt){
      var nM = 0; try{ nM = Object.keys(CF.stories.M).length; }catch(e){}
      var rap = [["sabia", "sparkle", "Você sabia?"], ["conheca", "fish", "Conheça o peixe"], ["quiz", "search", "Qual é esse peixe?"], ["mito", "info", "Verdade ou mito"]].filter(function(x){ try{ return CF.stories.M[x[0]].pode(); }catch(e){ return false; } });
      h += "<div class='gs-stsec'><div class='gs-stt'><span class='gs-stic'>" + I("layers") + "</span><span><b>Posts e stories</b><small>" + (nM ? nM + " modelos prontos" : "Modelos prontos") + " para Instagram e WhatsApp</small></span></div>" +
        "<div class='gs-stbts'><button class='gs-stpri' data-gsm='st:menu'>" + I("share") + "<span>Abrir os modelos</span></button><button class='gs-stsur' data-gsm='st:surpresa'>" + I("sync") + "<span>Post surpresa</span></button></div>" +
        (rap.length ? "<div class='gs-strap'><small>Sorteia o conteúdo, mesmo modelo:</small><div>" + rap.map(function(x){ return "<button data-gsm='st:" + x[0] + "'>" + I(x[1], "i-xs") + "<span>" + x[2] + "</span></button>"; }).join("") + "</div></div>" : "") + "</div>";
      h += "<div class='gs-msub'>Ferramentas</div>";
    }
    h += "<div class='gs-mgrade'><button data-gsm='busca'>" + I("search") + "<span>Buscar</span></button>" +
      hb.map(function(x){ var sv = x.querySelector("svg"); return "<button data-gsm='" + x.id + "'" + (x.id === "btnAjustes" && document.getElementById("navMais").classList.contains("tem-nova") ? " class='nova'" : "") + ">" + (sv ? sv.outerHTML : "") + "<span>" + esc(nome[x.id] || x.getAttribute("aria-label") || "") + "</span></button>"; }).join("") +
      "<button data-gsm='ajuda'>" + I("info") + "<span>Ajuda e cores</span></button></div>";
    h += "<button class='gs-msol' data-gsm='sol'>" + I("sun") + "<span><b>Modo sol forte</b><small>" + solTxt() + " · letras maiores e mais contraste para ler na praia</small></span><em>trocar</em></button>";
    el.innerHTML = h;
  }

  /* ---------- 23: cabeçalho que encolhe: o logo também diminui (o resto já some ao rolar) ---------- */

  /* ---------- cabeçalho organizado: marca e selo em cima; embaixo uma linha com o status e o Instagram ---------- */
  /* letra grande do celular: se o nome do app não cabe ao lado do selo, o selo fica só com a bandeira */
  function aperto(){
    var b = document.querySelector("#header .brand-linha .brand"); if(!b) return;
    document.body.classList.remove("hdr-aperto");
    if(b.scrollWidth > b.clientWidth + 1) document.body.classList.add("hdr-aperto");
  }
  function cabecalho(){
    aperto(); window.addEventListener("resize", aperto); setTimeout(aperto, 1200); try{ document.fonts.ready.then(aperto); }catch(e){}
    var h = document.getElementById("header"); if(!h || h.querySelector(".hdr-rodape")) return;
    var up = h.querySelector(".updated"), ig = h.querySelector(".couple-names .cn-ig"), acts = h.querySelector(".hdr-actions");
    var rod = document.createElement("div"); rod.className = "hdr-rodape";
    if(up){ h.insertBefore(rod, up); rod.appendChild(up); }
    else h.appendChild(rod);
    if(up){
      up.setAttribute("role", "button"); up.setAttribute("aria-label", "Atualizar a previsão");
      if(!up.querySelector(".gs-atu")) up.insertAdjacentHTML("beforeend", "<span class='gs-atu'>" + I("sync", "i-xs") + "</span>");
      up.addEventListener("click", function(){ var b = document.getElementById("btnAtualizar"); if(b){ haptic(8); b.click(); } });
    }
    if(ig){
      var a = document.createElement("button"); a.type = "button"; a.className = "hdr-ig"; a.setAttribute("aria-label", "Instagram do casal");
      a.innerHTML = ig.innerHTML; ig.parentNode.removeChild(ig); rod.appendChild(a);
      a.addEventListener("click", function(e){ e.stopPropagation(); try{ CF.abrirPromo(); }catch(er){} });
    }
    /* o indicador do outro celular sai do canto (onde agora fica o selo) e vai para esta linha */
    if(acts && document.body.classList.contains("gs-menu-baixo")) rod.appendChild(acts);
  }

  /* ---------- 22: seções que abrem e fecham na ficha do peixe e nos Ajustes (mesmo padrão do álbum) ---------- */
  var KS = "cf_secoes";
  function secEstado(){ return lsG(KS, {}); }
  function secGuarda(k, ab){ var e = secEstado(); e[k] = ab ? 1 : 0; lsS(KS, e); }
  function testeAuto(){ try{ return !!navigator.webdriver && !window.__secFechadas; }catch(e){ return false; } }
  var FICHA_ABERTAS = { "Figurinhas deste peixe": 1, "Conhecer": 1 };
  function secoesFicha(){
    var b = document.querySelector("#sheetPeixe .sheet-body"); if(!b || b.querySelector(":scope > details.gs-sec")) return;
    var est = secEstado(), kids = [].slice.call(b.children), atual = null;
    kids.forEach(function(el){
      if(el.classList.contains("sec-t")){
        var nome = el.textContent.trim(), k = "px:" + nome, ab = testeAuto() || (est[k] !== undefined ? !!est[k] : !!FICHA_ABERTAS[nome]);
        atual = document.createElement("details"); atual.className = "alb-sec gs-sec"; atual.setAttribute("data-gsk", k); if(ab) atual.open = true;
        var sm = document.createElement("summary"); var ic = el.querySelector("svg"); sm.innerHTML = (ic ? ic.outerHTML : "") + "<b>" + esc(nome) + "</b><s class='alb-sec-s'>" + I("down", "i-xs") + "</s>";
        var aj = el.querySelector(".ajuda"); if(aj) sm.insertBefore(aj, sm.querySelector(".alb-sec-s"));
        atual.appendChild(sm); var corpo = document.createElement("div"); corpo.className = "alb-sec-c"; atual.appendChild(corpo);
        b.insertBefore(atual, el); el.parentNode.removeChild(el); return;
      }
      /* os botões do fim da ficha ficam sempre à vista, fora das seções */
      if(el.classList.contains("px-btns")){ atual = null; return; }
      if(atual) atual.querySelector(".alb-sec-c").appendChild(el);
    });
  }
  function secoesAjustes(){
    var tela = document.getElementById("screen-ajustes"); if(!tela) return;
    var est = secEstado();
    [].slice.call(tela.querySelectorAll(":scope > .cf-card")).forEach(function(c){
      var h = c.querySelector(":scope > h3"); if(!h || c.hasAttribute("data-gsk")) return;
      var k = "aj:" + h.textContent.replace(/\?/g, "").trim();
      c.setAttribute("data-gsk", k); c.classList.add("gs-dobra");
      var fechado = testeAuto() ? false : est[k] !== undefined ? !est[k] : !(c.id === "atuCard" && c.querySelector(".tem-atu,.atu-nova"));
      c.classList.toggle("gs-fechado", fechado);
      if(!h.querySelector(".gs-seta")) h.insertAdjacentHTML("beforeend", "<s class='gs-seta'>" + I("down", "i-xs") + "</s>");
      h.setAttribute("role", "button"); h.setAttribute("tabindex", "0");
      h.addEventListener("click", function(e){ if(e.target.closest(".ajuda,button:not(h3),a,input")) return; var f = !c.classList.contains("gs-fechado"); c.classList.toggle("gs-fechado", f); secGuarda(k, !f); haptic(6); });
    });
  }
  /* quem chama algo de dentro de um cartão fechado (ex.: atalho para "Sincronizar") encontra ele aberto */
  function abreCartaoDe(el){ var c = el && el.closest && el.closest(".gs-dobra.gs-fechado"); if(c) c.classList.remove("gs-fechado"); }
  document.addEventListener("toggle", function(e){ var d = e.target; if(d && d.classList && d.classList.contains("gs-sec")) secGuarda(d.getAttribute("data-gsk"), d.open); }, true);

  function depoisDeIr(n, de){
    guardaOnde();
    /* a dica de uma tela não fica aberta por cima de outra */
    var dv = document.getElementById("gsDica"); if(dv && dv.getAttribute("data-k") !== "nav" && dv.getAttribute("data-k") !== n) dv.parentNode.removeChild(dv);
    if(n === "home" || n === "diario" || n === "peixes") setTimeout(function(){ dica(n); }, 700);
    if(n === "ajustes") setTimeout(secoesAjustes, 60);
  }
  /* ---------- botões só com ícone ganham nome para o leitor de tela (TalkBack) ---------- */
  var NOME_IC = { close: "Fechar", star: "Favorita", minus: "Diminuir", plus: "Aumentar", filter: "Filtros", down: "Recolher", trash: "Apagar", share: "Compartilhar",
    edit: "Editar", left: "Voltar", right: "Avançar", search: "Buscar", gps: "Minha localização", play: "Tocar", pause: "Pausar", stop: "Parar", info: "Informações",
    check: "Confirmar", camera: "Foto", download: "Baixar", upload: "Enviar", sync: "Sincronizar", gear: "Ajustes", expand: "Expandir", heart: "Curtir", chat: "Mensagem",
    msg: "Mensagem", calendar: "Calendário", map: "Mapa", layers: "Camadas do mapa", copy: "Copiar", save: "Salvar", mic: "Gravar áudio", image: "Imagem", list: "Lista",
    grid: "Grade", home: "Início", tela: "Tela cheia", "tela-sai": "Sair da tela cheia", bell: "Avisos", user: "Perfil", users: "Pessoas", pin: "Marcar no mapa", ruler: "Medir" };
  function nomeia(raiz){
    (raiz || document).querySelectorAll("button:not([aria-label]):not([title]), [role=button]:not([aria-label]):not([title])").forEach(function(b){
      if((b.textContent || "").trim()) return;
      var u = b.querySelector("use"), ic = u ? String(u.getAttribute("href") || u.getAttribute("xlink:href") || "").replace("#i-", "") : "";
      var n = NOME_IC[ic] || (b.classList.contains("close") || b.classList.contains("v-close") || b.classList.contains("cq-fx") ? "Fechar" : "");
      if(n) b.setAttribute("aria-label", n);
    });
    (raiz || document).querySelectorAll(".leaflet-marker-icon:not([aria-label])").forEach(function(m){ m.setAttribute("aria-label", m.getAttribute("title") || "Marcador no mapa"); });
  }
  function acessivel(){
    nomeia(document);
    var t = null; new MutationObserver(function(){ if(t) return; t = setTimeout(function(){ t = null; nomeia(document); }, 400); }).observe(document.body, { childList: true, subtree: true });
  }

  function wire(){
    aplicaSol(); setInterval(aplicaSol, 10 * 60e3);
    try{ acessivel(); }catch(e){}
    abas(); puxar(); diario(); dias(); segurarAjuda(); toqueDuplo(); ficha(); fotos(); maisLongo(); aoVivo();
    rascunho(); esqueleto(); semInternet(); maisMenu(); try{ cabecalho(); }catch(e){}
    var opAntes = openPeixe; openPeixe = function(id){ opAntes(id); try{ secoesFicha(); }catch(e){} };
    secoesAjustes();
    var sivAntes = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function(){ try{ abreCartaoDe(this); }catch(e){} return sivAntes.apply(this, arguments); };
    var goAntes = go;
    go = function(n){ var de = telaAtual(); goAntes(n); depoisDeIr(n, de); };
    CF.go = go;
    ["diaryChips", "diaryFish", "diaryView", "pxTabs", "pxChips", "tabbar"].forEach(function(id){ var e = document.getElementById(id); if(e) e.addEventListener("click", function(){ setTimeout(guardaOnde, 50); }); });
    voltaOnde();
    setTimeout(function(){ dica("home"); setTimeout(function(){ dica("nav"); }, 9500); }, 6500);
    try{ if(pescaAberta()) vivoUI(); }catch(e){}
  }
  return { wire: wire, abrirBusca: abrirBusca, abrirMais: abrirMais, voaDiario: voaDiario, trocaSol: trocaSol, irVizinha: irVizinha, trocaDia: trocaDia, alternaMeta: alternaMeta, somaUm: somaUm, atalhos: atalhos, apagarReg: apagarReg };
})();
CF.gestos = Gestos;
