/* UI 2: comportamentos do design novo (resumo da tela inicial, folhas que se puxam, carregamento, toques, etapas, álbum, aparência) */
var UI2 = (function(){
  var AP_KEY = "cf_ui_ap";
  function ap(){ try{ return JSON.parse(localStorage.getItem(AP_KEY) || "{}") || {}; }catch(e){ return {}; } }
  function salvaAp(a){ try{ localStorage.setItem(AP_KEY, JSON.stringify(a)); }catch(e){} }
  function aplicarAp(){
    var a = ap(), h = document.documentElement;
    h.classList.toggle("ui-claro", a.tema === "claro");
    h.style.zoom = a.texto === "g" ? "1.1" : a.texto === "gg" ? "1.2" : ""; h.classList.toggle("ui-txt", !!a.texto);
    document.body.classList.toggle("ui-calmo", a.mov === "calmo");
  }

  /* ---------- resumo no topo da tela inicial ---------- */
  var ARC = 264;
  function resumoHtml(){
    return "<div class='ui-gauge'><svg viewBox='0 0 112 112'><path d='M24 88 A44 44 0 1 1 88 88' stroke='rgba(255,255,255,.12)' stroke-width='10' fill='none' stroke-linecap='round'/><path id='uiArc' d='M24 88 A44 44 0 1 1 88 88' stroke='#43C5B0' stroke-width='10' fill='none' stroke-linecap='round' stroke-dasharray='" + ARC + "' stroke-dashoffset='" + ARC + "' style='transition:stroke-dashoffset 1s cubic-bezier(.2,.9,.25,1),stroke .4s'/></svg><div class='v' id='uiNota'>--</div><div class='l'>agora</div><div class='q' id='uiNotaQ'></div></div>" +
      "<div class='ui-res-l'><div class='rt' id='uiResT'>Lendo o mar…</div><div class='ui-res-i'>" + I("tide") + "<span id='uiMare'>--</span></div><div class='ui-res-i'>" + I("clock") + "<span id='uiHora'>--</span></div></div>";
  }
  function corNota(s){ return s >= 75 ? "#3fd28a" : s >= 55 ? "#5fd6c2" : s >= 35 ? "#f2c45a" : "#ff6b6b"; }
  function txtNota(s){ return s >= 75 ? "Ótima" : s >= 55 ? "Boa" : s >= 35 ? "Regular" : "Fraca"; }
  function hm(ms){ var d = new Date(ms); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function hh(ms){ var d = new Date(ms); return d.getHours() + "h" + (d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : ""); }
  function atualizarResumo(){
    var el = document.getElementById("uiResumo"); if(!el) return false;
    var agora = Date.now(), cd = null; try{ cd = CFPrev.conditions(agora); }catch(e){}
    if(!cd || cd.nota === null || cd.nota === undefined || !isFinite(cd.nota)) return false;
    var s = Math.round(cd.nota), arc = document.getElementById("uiArc");
    document.getElementById("uiNota").textContent = s; var q = document.getElementById("uiNotaQ"); q.textContent = txtNota(s); q.style.color = corNota(s);
    arc.setAttribute("stroke", corNota(s)); arc.style.strokeDashoffset = String(ARC * (1 - s / 100));
    document.getElementById("uiResT").textContent = s >= 75 ? "Mar ótimo para pescar" : s >= 55 ? "Dá pra pescar agora" : s >= 35 ? "Pesca regular agora" : "Melhor esperar";
    var M = []; try{ M = CFPrev.mares() || []; }catch(e){}
    var prox = M.filter(function(m){ return m.t > agora; })[0];
    document.getElementById("uiMare").innerHTML = prox ? "Próxima " + (prox.tipo === "alta" ? "cheia" : "seca") + " <b>" + hm(prox.t) + "</b>" + (isFinite(prox.nivel) ? " · " + String(Math.round(prox.nivel * 100) / 100).replace(".", ",") + " m" : "") : "Maré sem dados";
    var J = []; try{ J = CFPrev.janelas() || []; }catch(e){}
    var fimDia = new Date(); fimDia.setHours(23, 59, 0, 0);
    var j = J.filter(function(x){ return x.tipo === "pesca" && x.fim > agora && x.ini < fimDia.getTime(); }).sort(function(a, b){ return b.nota - a.nota; })[0];
    document.getElementById("uiHora").innerHTML = j ? (j.ini <= agora ? "Boa hora <b>agora até " + hh(j.fim) + "</b>" : "Melhor hora <b>" + hh(j.ini) + " às " + hh(j.fim) + "</b>") : "Sem janela boa até o fim do dia";
    return true;
  }
  function montarResumo(){
    var home = document.getElementById("screen-home"), hero = home && home.querySelector(".panel-hero"); if(!hero || document.getElementById("uiResumo")) return;
    var d = document.createElement("div"); d.className = "ui-resumo"; d.id = "uiResumo"; d.innerHTML = resumoHtml(); home.insertBefore(d, hero);
    d.addEventListener("click", function(){ try{ var t = document.querySelector('[data-tab="tabAgora"]'); if(t){ t.click(); t.scrollIntoView({ behavior: "smooth", block: "start" }); } }catch(e){} });
    /* detalhes do tempo recolhidos num botão */
    var b = document.createElement("button"); b.className = "ui-mais"; b.innerHTML = "<span>Detalhes do tempo</span>" + I("down");
    hero.appendChild(b); if(ap().hero !== "aberto") hero.classList.add("ui-fechado");
    b.addEventListener("click", function(e){ e.stopPropagation(); var f = hero.classList.toggle("ui-fechado"), a = ap(); a.hero = f ? "" : "aberto"; salvaAp(a); haptic(6); });
    var n = 0; (function tenta(){ if(atualizarResumo() || ++n > 120) return; setTimeout(tenta, 1000); })();
    setInterval(atualizarResumo, 60000);
    document.addEventListener("visibilitychange", function(){ if(!document.hidden) atualizarResumo(); });
  }

  /* ---------- folhas: puxar para fechar ---------- */
  function folhas(){
    Array.prototype.forEach.call(document.querySelectorAll(".cfs"), function(s){
      var y0 = null, dy = 0, t0 = 0;
      var ini = function(e){ if(e.target.closest("button, input, textarea, select, a")) return; var p = e.touches ? e.touches[0] : e; y0 = p.clientY; dy = 0; t0 = Date.now(); s.classList.add("ui-puxando"); };
      var mov = function(e){ if(y0 === null) return; var p = e.touches ? e.touches[0] : e; dy = p.clientY - y0; s.style.transform = "translateY(" + (dy > 0 ? dy : dy * 0.15) + "px)"; if(e.cancelable) e.preventDefault(); };
      var fim = function(){ if(y0 === null) return; y0 = null; s.classList.remove("ui-puxando"); var vel = dy / Math.max(1, Date.now() - t0); s.style.transform = ""; if(dy > 120 || (dy > 40 && vel > 0.6)){ haptic(8); closeSheet(s.id); } };
      [s.querySelector(".sheet-handle"), s.querySelector(".sheet-head")].forEach(function(h){ if(!h) return; h.addEventListener("touchstart", ini, { passive: true }); h.addEventListener("touchmove", mov, { passive: false }); h.addEventListener("touchend", fim); h.addEventListener("touchcancel", fim); });
      var corpo = s.querySelector(".sheet-body"); if(corpo) corpo.addEventListener("scroll", function(){ s.classList.toggle("ui-rolada", corpo.scrollTop > 4); }, { passive: true });
    });
  }

  /* ---------- troca de tela e de aba com movimento ---------- */
  function movimento(){
    var obs = new MutationObserver(function(ms){ ms.forEach(function(m){ var el = m.target; if(m.attributeName !== "class" || !el.classList) return;
      var ativo = el.classList.contains("active") || (el.classList.contains("tab-panel") && el.style.display !== "none");
      if(ativo && !el._uiAtivo){ if(el.classList.contains("screen")) document.body.classList.remove("ui-rolou"); el.classList.remove("ui-entra"); void el.offsetWidth; el.classList.add("ui-entra"); } el._uiAtivo = ativo; }); });
    Array.prototype.forEach.call(document.querySelectorAll(".screen, .tab-panel"), function(el){ el._uiAtivo = el.classList.contains("active"); obs.observe(el, { attributes: true, attributeFilter: ["class"] }); });
    /* cabeçalho encolhe ao rolar */
    document.addEventListener("scroll", function(e){ var t = e.target; if(!t.classList || !t.classList.contains("screen")) return; document.body.classList.toggle("ui-rolou", t.scrollTop > 40); }, true);
    document.addEventListener("click", function(e){ var b = e.target.closest("#cfNav [data-go], .tabbtn"); if(b){ haptic(6); document.body.classList.remove("ui-rolou"); } }, true);
  }

  /* ---------- carregando ---------- */
  var VAZIOS = /^(--|--°|--:--|--:00|-- ?km\/h|--%|Avaliando[^]*|Carregando[^]*|Atualizando[^]*)$/;
  function esqueletos(){
    var sel = ".hero-temp, .hero-item .val, #heroDesc, #tsHour, #tsMeta, .agenda-badge, .agenda-row-sub, .stat-mini .val";
    var n = 0, t = setInterval(function(){
      var algum = false;
      Array.prototype.forEach.call(document.querySelectorAll(sel), function(el){ var v = (el.textContent || "").trim(), vazio = VAZIOS.test(v); el.classList.toggle("ui-sk", vazio); if(vazio) algum = true; });
      if((!algum && n > 3) || ++n > 180){ clearInterval(t); Array.prototype.forEach.call(document.querySelectorAll(".ui-sk"), function(el){ el.classList.remove("ui-sk"); }); }
    }, 500);
  }

  /* ---------- estados vazios com um botão ---------- */
  function vazios(){
    var obs = new MutationObserver(function(){ Array.prototype.forEach.call(document.querySelectorAll(".empty-big"), function(el){
      if(el.querySelector(".ui-vazio-bt")) return; var tx = el.textContent || "";
      if(/O diário está vazio|A história começa agora/.test(tx)){ var b = document.createElement("button"); b.className = "ui-vazio-bt"; b.innerHTML = I("plus") + "Registrar a primeira pescaria"; b.addEventListener("click", function(){ var a = document.getElementById("navAdd"); if(a) a.click(); }); el.appendChild(b); }
      else if(/Nenhum peixe/.test(tx)){ var b2 = document.createElement("button"); b2.className = "ui-vazio-bt"; b2.innerHTML = I("filter") + "Ver todos os peixes"; b2.addEventListener("click", function(){ var c = document.querySelector("#pxChips [data-pxf='todos'], #pxChips button"); if(c) c.click(); var q = document.getElementById("pxBusca"); if(q && q.value){ q.value = ""; q.dispatchEvent(new Event("input")); } }); el.appendChild(b2); }
    }); });
    ["diaryList", "nosBody", "pxGrid"].forEach(function(id){ var el = document.getElementById(id); if(el) obs.observe(el, { childList: true }); });
  }

  /* ---------- toques: confirmação ao salvar ---------- */
  var TK = "<svg class='ui-tk' viewBox='0 0 24 24'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>";
  function confirmacao(){
    var orig = toast;
    toast = function(msg, acao, fn){
      orig(msg, acao, fn);
      if(/^(Salv|Guardad|Pronto|Copiad|Registrad|Pescaria salva|Atualizad)/i.test(String(msg))){ var t = document.getElementById("cfToast"); if(t && !t.querySelector(".ui-tk")) t.insertAdjacentHTML("afterbegin", TK); haptic(10); }
      if(/^(Pescaria salva|Salva|Salvo)/i.test(String(msg))) ok();
    };
    CF.toast = toast;
  }
  function ok(){ var d = document.createElement("div"); d.className = "ui-ok"; d.innerHTML = "<svg viewBox='0 0 24 24'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg>"; document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 1200); }

  /* ---------- maré: arrastar o dedo mostra hora e nível ---------- */
  function mare(){
    var cv = document.getElementById("tideCurveCanvas"); if(!cv) return; var box = cv.parentNode, d = document.createElement("div"); d.className = "ui-dica"; d.innerHTML = "<span></span><i></i>"; box.appendChild(d);
    var ativo = false, mostra = function(x){
      var g = cv._tide; if(!g) return; var f = (x - g.X0) / (g.X1 - g.X0); if(f < 0 || f > 1){ d.style.display = "none"; return; }
      var t = g.ini + f * (g.fim - g.ini), v = null; try{ v = nivelEm(t); }catch(e){}
      d.style.display = "block"; d.style.left = x + "px"; d.querySelector("span").textContent = hm(t) + (v !== null && isFinite(v) ? " · " + String(Math.round(v * 100) / 100).replace(".", ",") + " m" : "");
      var mn = g.mn, mx = g.mx; if(v !== null && mn !== undefined){ d.querySelector("i").style.display = "block"; d.querySelector("i").style.top = (g.Y(v) - 6) + "px"; } else d.querySelector("i").style.display = "none";
    };
    var px = function(e){ var p = e.touches ? e.touches[0] : e, r = cv.getBoundingClientRect(); return p.clientX - r.left; };
    cv.addEventListener("touchstart", function(e){ ativo = true; mostra(px(e)); }, { passive: true });
    cv.addEventListener("touchmove", function(e){ if(ativo) mostra(px(e)); }, { passive: true });
    cv.addEventListener("pointermove", function(e){ if(e.pointerType === "mouse" && e.buttons) mostra(px(e)); });
    var some = function(){ ativo = false; setTimeout(function(){ d.style.display = "none"; }, 1400); };
    cv.addEventListener("touchend", some); cv.addEventListener("mouseleave", some);
  }

  /* ---------- formulário em etapas ---------- */
  function etapas(){
    var f = document.getElementById("sheetForm"); if(!f) return; var corpo = f.querySelector(".sheet-body"); if(!corpo) return;
    var secs = [["Peixes", function(){ return corpo.querySelector(".sec-t.first"); }, function(){ return !!(window.F && F.capturas && F.capturas.length); }],
      ["Fotos", function(){ return document.getElementById("fFotosTit"); }, function(){ return !!(window.F && ((F.fotos && F.fotos.length) || (F.paisagem && F.paisagem.length))); }],
      ["Onde e quando", function(){ var l = corpo.querySelectorAll(".sec-t"); for(var i = 0; i < l.length; i++) if(/Onde e quando/.test(l[i].textContent)) return l[i]; return null; }, function(){ var l = document.getElementById("fLocal"); return !!(l && l.value.trim()); }],
      ["Detalhes", function(){ return document.getElementById("fMais"); }, function(){ var n = document.querySelectorAll("#fNota .on, #fNota [class*='on']").length; return n > 0; }]];
    var bar = document.createElement("div"); bar.className = "ui-etapas"; bar.innerHTML = secs.map(function(s, i){ return "<button type='button' data-uie='" + i + "'><b>" + (i + 1) + "</b>" + s[0] + "</button>"; }).join("");
    corpo.insertBefore(bar, corpo.firstChild);
    bar.addEventListener("click", function(e){ var b = e.target.closest("[data-uie]"); if(!b) return; var alvo = secs[+b.getAttribute("data-uie")][1](); if(alvo){ if(alvo.tagName === "DETAILS") alvo.open = true; corpo.scrollTo({ top: alvo.offsetTop - bar.offsetHeight - 6, behavior: "smooth" }); haptic(6); } });
    var marca = function(){
      var bs = bar.querySelectorAll("button"), at = 0;
      secs.forEach(function(s, i){ var el = s[1](); if(el && el.offsetTop - bar.offsetHeight - 30 <= corpo.scrollTop) at = i; var okk = false; try{ okk = s[2](); }catch(e){} bs[i].classList.toggle("ok", okk); bs[i].querySelector("b").innerHTML = okk ? "<svg class='i' style='width:13px;height:13px;stroke-width:3'><use href='#i-check'/></svg>" : String(i + 1); });
      Array.prototype.forEach.call(bs, function(b, i){ b.classList.toggle("at", i === at); });
    };
    corpo.addEventListener("scroll", marca, { passive: true }); f.addEventListener("input", marca); f.addEventListener("click", function(){ setTimeout(marca, 60); });
    new MutationObserver(marca).observe(f, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- coleção como álbum ---------- */
  function album(){
    var g = document.getElementById("pxGrid"); if(!g) return;
    g.addEventListener("pointerdown", function(e){ var c = e.target.closest(".pxc"); if(!c) return; c.classList.remove("ui-vira"); void c.offsetWidth; c.classList.add("ui-vira"); });
    var novos = function(){
      var prim = {}, lim = Date.now() - 7 * 86400000;
      try{ listRegs().slice().reverse().forEach(function(r){ (r.capturas || []).forEach(function(c){ var id = pidDe(c); if(id && !prim[id]) prim[id] = r.ts || new Date(r.data).getTime() || 0; }); }); }catch(e){}
      Array.prototype.forEach.call(g.querySelectorAll(".pxc[data-px]"), function(c){ var id = c.getAttribute("data-px"); if(prim[id] && prim[id] >= lim && !c.classList.contains("lock") && !c.querySelector(".ui-tag")){ c.classList.add("ui-novo"); c.insertAdjacentHTML("beforeend", "<span class='ui-tag'>NOVO</span>"); } });
    };
    new MutationObserver(novos).observe(g, { childList: true }); novos();
  }

  /* ---------- mapa: créditos que recolhem ---------- */
  function mapa(){ document.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest(".leaflet-control-attribution"); if(a && !a.classList.contains("ui-ab")){ a.classList.add("ui-ab"); e.preventDefault(); setTimeout(function(){ a.classList.remove("ui-ab"); }, 6000); } }, true); }

  /* ---------- aparência nos ajustes ---------- */
  function ajustes(){
    var tela = document.getElementById("screen-ajustes"); if(!tela || document.getElementById("uiAp")) return;
    var card = document.createElement("div"); card.className = "cf-card ui-ap"; card.id = "uiAp";
    var desenha = function(){
      var a = ap(), g = function(rot, k, ops){ return "<div class='st-rot'>" + rot + "</div><div class='st-chips'>" + ops.map(function(o){ return "<button class='pchip" + ((a[k] || "") === o[0] ? " on" : "") + "' data-uiap='" + k + ":" + o[0] + "'>" + o[1] + "</button>"; }).join("") + "</div>"; };
      card.innerHTML = "<h3>Aparência</h3>" + g("Tema", "tema", [["", "Escuro"], ["claro", "Claro (beta)"]]) + g("Tamanho do texto", "texto", [["", "Normal"], ["g", "Grande"], ["gg", "Maior"]]) + g("Animações", "mov", [["", "Completas"], ["calmo", "Reduzidas"]]) + "<div class='note' style='font-style:normal'>O tema claro inverte as cores do app e mantém fotos e desenhos como são.</div>";
    };
    desenha();
    var primeiro = tela.querySelector(".cf-card"); if(primeiro && primeiro.nextSibling) tela.insertBefore(card, primeiro.nextSibling); else tela.appendChild(card);
    card.addEventListener("click", function(e){ var b = e.target.closest("[data-uiap]"); if(!b) return; var kv = b.getAttribute("data-uiap").split(":"), a = ap(); a[kv[0]] = kv[1]; salvaAp(a); aplicarAp(); desenha(); haptic(8); });
  }

  function wire(){
    aplicarAp();
    var passos = [montarResumo, folhas, movimento, esqueletos, vazios, confirmacao, mare, etapas, album, mapa, ajustes];
    passos.forEach(function(f){ try{ f(); }catch(e){ try{ console.warn("ui2", e); }catch(x){} } });
  }
  return { wire: wire, ok: ok, resumo: atualizarResumo, ap: ap, aplicar: aplicarAp };
})();
CF.ui = UI2;
function wireUi2(){ try{ UI2.wire(); }catch(e){} }
