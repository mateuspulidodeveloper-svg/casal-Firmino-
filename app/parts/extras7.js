var IG_CASAL = { user: "firminocasal", url: "https://www.instagram.com/firminocasal/" };
var IG_RADIO = { user: "costaazulfm", url: "https://www.instagram.com/costaazulfm/" };
var IG_DEV = { user: "mateus_pulido", url: "https://www.instagram.com/mateus_pulido/" };
var LOGO_CF = "__CF_LOGO_SVG__", LOGO_MP = "__CF_MP_SVG__";
var nLogo = 0;
function copiaSvg(svgTxt, cls){ var k = "c" + (++nLogo) + "_"; return svgTxt.replace(/id="(\w+)"/g, 'id="' + k + '$1"').replace(/url\(#(\w+)\)/g, "url(#" + k + "$1)").replace("<svg ", "<svg class='" + (cls || "") + "' "); }
function logoCasal(cls){ return copiaSvg(LOGO_CF, cls); }
function logoMP(cls){ return copiaSvg(LOGO_MP, "mp-logo " + (cls || "")); }

function abrirLink(url){
  haptic(10);
  if(APP && APP.abrirLink){ try{ APP.abrirLink(url); return; }catch(e){} }
  try{ window.open(url, "_blank", "noopener"); }catch(e){ location.href = url; }
}
function igIcone(){ return "<svg class='i ig-i' viewBox='0 0 24 24'><rect x='3' y='3' width='18' height='18' rx='5' fill='none' stroke='currentColor' stroke-width='2'/><circle cx='12' cy='12' r='4.2' fill='none' stroke='currentColor' stroke-width='2'/><circle cx='17.4' cy='6.6' r='1.3' fill='currentColor' stroke='none'/></svg>"; }

var TEXTO_CASAL = "Stefani e Fernando Firmino são um casal de pescadores de Ubatuba. Foi a paixão dos dois pelo mar, pelas marés e pelas pescarias juntos que deu origem a este app. Ele é gratuito, feito para quem também ama pescar.";

(function(){
  var s = document.getElementById("cfSplash"); if(!s) return;
  var tirar = function(){ if(!s.parentNode) return; s.classList.add("sai"); setTimeout(function(){ if(s.parentNode) s.parentNode.removeChild(s); }, 450); };
  s.addEventListener("click", tirar);
  setTimeout(tirar, 4200);
})();

function promoEstado(){ try{ return JSON.parse(localStorage.getItem("cf_promo") || "{}") || {}; }catch(e){ return {}; } }
function promoSalvar(p){ try{ localStorage.setItem("cf_promo", JSON.stringify(p)); }catch(e){} }
/* abertura: um aviso só com as 3 parcerias (o casal, a rádio e o desenvolvedor), cada uma com o seu jeito e o seu Instagram */
function abrirPromo(){
  var o = $("cfPromo");
  if(!o){
    var logoR = (CF.radio && CF.radio.logo) || "";
    var ig = function(k, u, cls){ return "<button class='pj-ig " + (cls || "") + "' data-pr='" + k + "'>" + igIcone() + "<span>@" + u + "</span></button>"; };
    o = document.createElement("div"); o.id = "cfPromo";
    o.innerHTML = "<div class='pr-card pj-card' role='dialog' aria-label='Quem faz o Pesca CF'>" +
      "<button class='pr-x' data-pr='fechar' aria-label='Fechar'>" + I("close") + "</button>" +
      "<small class='pr-kick pj-kick'>Feito em Ubatuba</small>" +
      "<h2 class='pj-tit'>Quem faz o <span>Pesca CF</span></h2>" +
      "<div class='pj-sec pj-casal'><div class='pj-topo'><div class='pj-logo'>" + logoCasal() + "</div><div><small>A inspiração</small><b><span>Casal</span> Firmino</b></div></div>" +
        "<p>Stefani e Fernando, casal de pescadores de Ubatuba. A paixão dos dois pelo mar, pelas marés e pelas pescarias juntos deu origem ao app.</p>" +
        "<div class='pj-bts'>" + ig("casal", IG_CASAL.user) + "</div></div>" +
      "<div class='pj-sec pj-radio'><div class='pj-topo'><div class='pj-logo pj-lr'>" + (logoR ? "<img src='" + logoR + "' alt=''>" : "") + "</div><div><small>A rádio parceira</small><b>Costa Azul <em>FM 103.1</em></b></div></div>" +
        "<p>A rádio de Ubatuba e região apoia o app. Ouça ao vivo enquanto confere a maré, até com o app fechado, pelo widget.</p>" +
        "<div class='pj-bts'><button class='pj-ouvir' data-pr='ouvir'><svg viewBox='0 0 24 24'><path d='M8 5v14l11-7z' fill='currentColor'/></svg><span>Ouvir</span></button>" + ig("radio", IG_RADIO.user) + "</div></div>" +
      "<div class='pj-sec pj-dev'><div class='pj-topo'><div class='pj-logo pj-lm'>" + logoMP() + "</div><div><small>Quem desenvolve</small><b>Mateus Pulido</b></div></div>" +
        "<p>É quem cria e cuida do app. No Instagram dele saem os avisos de versão nova, com as novas funções e correções.</p>" +
        "<div class='pj-bts'>" + ig("dev", IG_DEV.user) + "</div></div>" +
      "<div class='pr-pe'><button data-pr='fechar'>Fechar</button></div>" +
      "</div>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      var b = e.target.closest("[data-pr]");
      if(!b){ if(e.target === o) fecharPromo(); return; }
      var a = b.getAttribute("data-pr");
      if(a === "casal") abrirLink(IG_CASAL.url);
      else if(a === "radio") abrirLink(IG_RADIO.url);
      else if(a === "dev") abrirLink(IG_DEV.url);
      else if(a === "ouvir"){ fecharPromo(); if(CF.radioOuvir) CF.radioOuvir(); }
      else fecharPromo();
    });
  }
  var lr = o.querySelector(".pj-lr"); if(lr && !lr.firstChild && CF.radio && CF.radio.logo) lr.innerHTML = "<img src='" + CF.radio.logo + "' alt=''>";
  var p = promoEstado(); p.ult = Date.now(); p.vezes = (p.vezes || 0) + 1; promoSalvar(p);
  requestAnimationFrame(function(){ o.classList.add("show"); });
  haptic(12);
}
function fecharPromo(){ var o = $("cfPromo"); if(!o || !o.classList.contains("show")) return; o.classList.remove("show"); promosFim(); }
function abrirPromoRadio(){
  var o = $("cfPromoRadio");
  if(!o){
    var logo = (CF.radio && CF.radio.logo) || "";
    o = document.createElement("div"); o.id = "cfPromoRadio"; o.className = "cf-promo";
    o.innerHTML = "<div class='pr-card prr-card' role='dialog' aria-label='Apoio Costa Azul FM'>" +
      "<button class='pr-x' data-prr='fechar' aria-label='Fechar'>" + I("close") + "</button>" +
      "<div class='prr-logo'><span class='prr-anel'></span><img src='" + logo + "' alt='Costa Azul FM 103.1'></div>" +
      "<small class='pr-kick'>Apoio · rádio parceira</small>" +
      "<h2 class='prr-tit'>Costa Azul <em>FM 103.1</em></h2>" +
      "<p>A rádio de Ubatuba e região apoia o Pesca CF. Ouça ao vivo aqui no app, enquanto confere a maré, ou direto do widget na tela inicial do celular, com o app fechado.</p>" +
      "<button class='prr-ouvir' data-prr='ouvir'><span class='prr-play'><svg viewBox='0 0 24 24'><path d='M8 5v14l11-7z' fill='currentColor'/></svg></span><span><b>Ouvir agora</b><small>ao vivo · Ubatuba e região</small></span></button>" +
      "<button class='pr-ig' data-prr='ig'>" + igIcone() + "<span><b>Seguir @" + IG_RADIO.user + "</b><small>programação, promoções e notícias da região</small></span></button>" +
      "<div class='pr-pe'><button data-prr='fechar'>Fechar</button></div>" +
      "</div>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      var b = e.target.closest("[data-prr]");
      if(!b){ if(e.target === o) fecharPromoRadio(); return; }
      var a = b.getAttribute("data-prr");
      if(a === "ig"){ abrirLink(IG_RADIO.url); fecharPromoRadio(); }
      else if(a === "ouvir"){ fecharPromoRadio(true); if(CF.radioOuvir) CF.radioOuvir(); }
      else fecharPromoRadio();
    });
  }
  requestAnimationFrame(function(){ o.classList.add("show"); });
}
function fecharPromoRadio(semDev){ var o = $("cfPromoRadio"); if(!o || !o.classList.contains("show")) return; o.classList.remove("show"); if(!semDev) setTimeout(abrirPromoDev, 450); else promosFim(); }
CF.abrirPromoRadio = abrirPromoRadio;
function abrirPromoDev(){
  var o = $("cfPromoDev");
  if(!o){
    o = document.createElement("div"); o.id = "cfPromoDev"; o.className = "cf-promo";
    o.innerHTML = "<div class='pr-card pd-card' role='dialog' aria-label='Novidades do app'>" +
      "<button class='pr-x' data-pd='fechar' aria-label='Fechar'>" + I("close") + "</button>" +
      "<div class='pd-logo'>" + logoMP() + "</div>" +
      "<small class='pr-kick'>Novidades e atualizações</small>" +
      "<h2 class='pd-tit'>Mantenha o app em dia</h2>" +
      "<p>Sou o Mateus Pulido, quem desenvolve o Casal Firmino. É no meu Instagram que aviso quando sai versão nova, com novas funções e correções. Siga para não perder nenhuma atualização.</p>" +
      "<button class='pr-ig pd-ig' data-pd='dev'>" + igIcone() + "<span><b>Seguir @" + IG_DEV.user + "</b><small>atualizações e novidades do app</small></span></button>" +
      "<div class='pr-pe'><button data-pd='fechar'>Fechar</button></div>" +
      "</div>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      var b = e.target.closest("[data-pd]");
      if(!b){ if(e.target === o) fecharPromoDev(); return; }
      if(b.getAttribute("data-pd") === "dev") abrirLink(IG_DEV.url);
      fecharPromoDev();
    });
  }
  var lg = o.querySelector(".pd-logo"); if(lg) lg.innerHTML = logoMP();
  requestAnimationFrame(function(){ o.classList.add("show"); });
}
function fecharPromoDev(){ var o = $("cfPromoDev"); if(o) o.classList.remove("show"); promosFim(); }
/* o aviso da abertura (as 3 parcerias) terminou */
var promosAcabaram = false;
function promosFim(){ promosAcabaram = true; }
CF.abrirPromoDev = abrirPromoDev;
CF.abrirPromo = abrirPromo;
function agendarPromo(){
  if(window.__semTour || window.__semPromo){ promosFim(); return; }
  var p = promoEstado(); p.n = (p.n || 0) + 1; promoSalvar(p);
  var tentativas = 0;
  var tenta = function(){
    tentativas++;
    var ocupado = false;
    try{ ocupado = !!document.querySelector("#cfSplash, .cfs.show, #cfConfirm.show, #cfWelcome.show, #cfCelebra.show, #cfPhotoView.show, #cfTour.on") || document.hidden; }catch(e){}
    if(ocupado){ if(tentativas < 120) setTimeout(tenta, 1500); else promosFim(); return; }
    abrirPromo();
  };
  setTimeout(tenta, 3400);
}

function renderSobre(){
  var el = $("sobreCasal"); if(!el) return;
  el.innerHTML = "<div class='sb-topo'>" + logoCasal("sb-logo") + "<div><small>Sobre o app</small><h3><span>Casal</span> Firmino</h3></div></div>" +
    "<p class='sb-txt'>" + TEXTO_CASAL + "</p>" +
    "<button class='pr-ig' data-sb='casal'>" + igIcone() + "<span><b>@" + IG_CASAL.user + "</b><small>Siga o casal no Instagram</small></span></button>" +
    "<div class='pr-dev sb-dev'>" + logoMP() + "<div><b>Desenvolvido por Mateus Pulido</b><small>Novidades e atualizações do app</small></div><button data-sb='dev'>@" + IG_DEV.user + "</button></div>" +
    "<div class='sb-apoio'><img src='" + ((CF.radio && CF.radio.logo) || "") + "' alt=''><div><small>Apoio</small><b>Costa Azul FM 103.1</b><span>A rádio de Ubatuba e região</span></div><button data-sb='radio'>@" + IG_RADIO.user + "</button></div>" +
    "<div class='sb-links'><button data-termos='1'>" + I("info") + "Termos de uso e privacidade</button><button data-legal='1'>" + I("check") + "Pesca legal em Ubatuba</button></div>" +
    "<button class='sb-uba' data-sb='uba'>" + bandeiraUba() + "<span><b>Feito em Ubatuba, para o caiçara</b><small>Toque para conhecer curiosidades da cidade</small></span></button>" +
    "<p class='sb-grat'>Gratuito · seus dados ficam só no seu celular</p>";
}
function indicarApp(){
  var t = "Conheci o app *Casal Firmino*: maré, ondas, vento e os melhores horários para pescar e pegar isca em Ubatuba. É de graça!\n\nSiga o casal que inspirou o app: instagram.com/" + IG_CASAL.user + "\nNovidades do app: instagram.com/" + IG_DEV.user;
  /* com a previsão baixada, a mensagem vai com a imagem do mar de hoje: quem recebe já vê para que serve */
  var ok = false; try{ ok = !!(CF.stories && CFPrev._t.state.weather && APP && APP.compartilharFotos); }catch(e){}
  if(ok){
    toast("Montando a prévia do mar de hoje…");
    CF.stories.gerar("mar", { detalhe: "simples" }).then(function(d){ enviarFotos([d], t + "\n\nQuer o app? Me chama que eu te mando o arquivo.", true); }, function(){ indicarTexto(t); });
    return;
  }
  indicarTexto(t);
}
function indicarTexto(t){
  if(APP && APP.whatsTexto){ try{ var r = APP.whatsTexto(t); if(r && r.indexOf("ok") === 0) return; }catch(e){} }
  if(APP && APP.shareText){ try{ APP.shareText(t); return; }catch(e){} }
  if(navigator.share){ navigator.share({ text: t }).catch(function(){}); return; }
  try{ navigator.clipboard.writeText(t); toast("Texto copiado. Cole no WhatsApp."); }catch(e){ toast(t); }
}

var apkOcupado = false;
function enviarApk(modo){
  if(!APP || !APP.compartilharApp){ toast("Para enviar o arquivo do app, use o app instalado no celular."); return; }
  if(apkOcupado) return;
  var t = "Esse é o app *Pesca CF*, de pesca de Ubatuba. É de graça. Toque no arquivo para instalar (se pedir, permita instalar apps desta fonte).";
  var r = "";
  try{ r = APP.compartilharApp(t, modo || "") || ""; }catch(e){ r = "err"; }
  if(r.indexOf("err:split") === 0){ toast("Este celular instalou o app em partes e não consegue enviar o arquivo. Peça o arquivo a quem te mandou o app."); return; }
  if(r.indexOf("ok") !== 0){ toast("Não consegui preparar o app."); return; }
  apkOcupado = true;
  toast("Preparando o app para enviar...");
  setTimeout(function(){ apkOcupado = false; }, 20000);
}
CF.apkPronto = function(r){
  apkOcupado = false;
  if(r === "ok") return;
  if(String(r).indexOf("perm") >= 0) toast("Permita o acesso ao armazenamento e toque de novo.");
  else toast("Não consegui preparar o app. Tente de novo.");
};

function elasticoCompartilhar(b){
  var tentativas = 0;
  function livre(){ return promosAcabaram && !document.querySelector("#cfSplash, .cfs.show, #cfConfirm.show, #cfWelcome.show, #cfTour.on, #cfPromo.show, #cfPromoRadio.show, #cfPromoDev.show, #cfCelebra.show") && !document.hidden && telaAtivaHome(); }
  function telaAtivaHome(){ var h = document.getElementById("screen-home"); return !h || h.classList.contains("active") || h.offsetParent !== null; }
  (function esperar(){
    if(promosAcabaram && ++tentativas > 240) return;
    if(!livre()){ setTimeout(esperar, 500); return; }
    setTimeout(function(){
      b.classList.add("ea-grande", "ea-entra");
      setTimeout(function(){ b.classList.remove("ea-entra"); }, 700);
      setTimeout(function(){
        b.classList.remove("ea-grande"); b.classList.add("ea-mola");
        setTimeout(function(){ b.classList.remove("ea-mola"); }, 900);
      }, 2800);
    }, 600);
  })();
}

function botoesInicio(){
  var at = $("btnAtualizar");
  if(at && !$("btnEnviarApp")){
    var b = document.createElement("button"); b.className = "hdr-btn"; b.id = "btnEnviarApp"; b.setAttribute("aria-label", "Compartilhar"); b.innerHTML = I("share") + "<span class='ea-txt'>Compartilhar</span>";
    at.parentNode.insertBefore(b, at.nextSibling);
    b.addEventListener("click", function(){ haptic(10); if(CF.stories) CF.stories.menu(); });
    elasticoCompartilhar(b);
  }
  var sc = $("screen-home");
  if(sc && !$("homeAtuApp")){
    var d = document.createElement("button"); d.id = "homeAtuApp"; d.className = "home-atu-app";
    d.innerHTML = logoMP() + "<span>Atualizar o app <small>novidades no Instagram @" + IG_DEV.user + "</small></span>" + I("right", "i-xs");
    sc.appendChild(d);
    d.addEventListener("click", function(){ abrirLink(IG_DEV.url); });
  }
}

function wireExtras7(){
  botoesInicio();
  var bi = $("bIcone"); if(bi && !bi.firstChild) bi.innerHTML = logoCasal("b-logo");
  var cn = document.querySelector("#header .couple-names");
  if(cn && !cn.querySelector(".ig-i")){ cn.insertAdjacentHTML("beforeend", " <span class='cn-ig'>" + igIcone() + "@" + IG_CASAL.user + "</span>"); cn.setAttribute("role", "button"); cn.addEventListener("click", abrirPromo); }
  var sb = $("sobreCasal");
  if(sb){ renderSobre(); sb.addEventListener("click", function(e){ var b = e.target.closest("[data-sb]"); if(!b) return; var a = b.getAttribute("data-sb"); if(a === "casal") abrirLink(IG_CASAL.url); else if(a === "dev") abrirLink(IG_DEV.url); else if(a === "radio") abrirLink(IG_RADIO.url); else if(a === "uba") abrirUba(); }); }
  agendarPromo();
}
CF._exp = { prepararDia: prepararDia, paginasDoDia: paginasDoDia, pgLivroCapa: pgLivroCapa, pgLivroFim: pgLivroFim, creditosProntos: creditosProntos, slidesRetro: slidesRetro, dadosAno: dadosAno, fontesProntas: fontesProntas };

/* ===== Atualização pelo GitHub =====
   Uma vez por dia (com internet, se ligado em Ajustes) olha o último lançamento do repositório.
   Versão nova: mostra as novidades; baixa só quando a pessoa toca em Atualizar; o Android pede a confirmação final.
   O app procura primeiro "PescaCF-atualizacao.apk" (assim o contador do GitHub separa atualizações de downloads do site). */
var ATU = { repo: "mateuspulidodeveloper-svg/casal-Firmino-", info: null, baixando: false };
function atuLigada(){ try{ return localStorage.getItem("cf_atu_auto") !== "0"; }catch(e){ return true; } }
function atuVersaoApp(){ try{ if(APP && APP.versaoApp){ var v = String(APP.versaoApp() || ""); if(v) return v.split("|")[0]; } }catch(e){} return ""; }
function atuComparar(a, b){
  var x = String(a || "").replace(/^v/i, "").split(/[.\-]/).map(function(n){ return parseInt(n, 10) || 0; }), y = String(b || "").replace(/^v/i, "").split(/[.\-]/).map(function(n){ return parseInt(n, 10) || 0; });
  for(var i = 0; i < Math.max(x.length, y.length); i++){ var d = (x[i] || 0) - (y[i] || 0); if(d) return d > 0 ? 1 : -1; }
  return 0;
}
function atuMb(b){ return b ? (Math.round(b / 104857.6) / 10).toString().replace(".", ",") + " MB" : ""; }
/* ---- contador de downloads do GitHub e o número de cada pessoa (fica só neste celular) ---- */
function dlLer(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }
function dlGravar(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function dlFmt(n){ return Number(n || 0).toLocaleString("pt-BR"); }
var DL_FAIXAS = [[10, "Top 10", "Pioneiro do Pesca CF", "#f2c45a"], [50, "Primeiros 50", "Fundador do Pesca CF", "#f2c45a"], [100, "Primeiros 100", "Dos primeiros do Pesca CF", "#e0a84a"],
  [500, "Primeiros 500", "Da primeira turma", "#43c5b0"], [1000, "Primeiros 1.000", "Da primeira turma", "#43c5b0"], [1e12, "", "Pescador do Pesca CF", "#8fb8c8"]];
function dlFaixa(n){ for(var i = 0; i < DL_FAIXAS.length; i++) if(n <= DL_FAIXAS[i][0]) return { sel: DL_FAIXAS[i][1], nome: DL_FAIXAS[i][2], cor: DL_FAIXAS[i][3] }; return null; }
function dlContar(rels){
  var site = 0, app = 0, ultimo = null;
  (rels || []).forEach(function(r){
    if(!r || r.draft) return;
    if(!ultimo && !r.prerelease) ultimo = r;
    (r.assets || []).forEach(function(a){ if(!/\.apk$/i.test(a.name || "")) return; if(/atualiza/i.test(a.name)) app += a.download_count || 0; else site += a.download_count || 0; });
  });
  return { site: site, app: app, ultimo: ultimo };
}
function dlRegistrar(c){
  dlGravar("cf_dl", { site: c.site, app: c.app, t: Date.now(), rel: !!c.ultimo });
  var eu = dlLer("cf_dl_num");
  /* o número é a quantidade de downloads no momento em que este celular viu o contador pela primeira vez */
  if(!eu && c.ultimo && atuVersaoApp()){
    eu = { n: Math.max(1, c.site), t: Date.now(), v: atuVersaoApp() }; dlGravar("cf_dl_num", eu);
    var f = dlFaixa(eu.n);
    try{ Ofertas.oferecer({ k: "app", grande: eu.n <= 100, chave: "dlnum", ic: "star", cor: f.cor, sub: "Seu número no Pesca CF", tit: "Pescador nº " + dlFmt(eu.n), txt: "Você chegou ao app quando ele tinha " + dlFmt(eu.n) + (eu.n === 1 ? " download" : " downloads") + (f.sel ? ": está entre os " + f.sel.toLowerCase().replace("top ", "") + (f.sel.indexOf("Top") === 0 ? " primeiros" : "") : "") + ". Esse número fica guardado no seu celular.",
      bts: [{ t: "Postar meu número", ic: "share", f: function(){ CF.stories.abrir("numero"); } }, { t: "Indicar o app", ic: "chat", f: function(){ CF.qrApp(); } }] }) || toast("Você é o pescador nº " + dlFmt(eu.n) + " do Pesca CF!"); }catch(e){}
  }
  atuAjustes();
}
CF.downloads = { total: function(){ return dlLer("cf_dl"); }, eu: function(){ return dlLer("cf_dl_num"); }, faixa: dlFaixa, fmt: dlFmt, atualizar: function(){ return atuChecar(true, true); } };

var ATU_INTERVALO = 6 * 3600e3;
function atuChecar(manual, soContador, quieto){
  if(!navigator.onLine){ if(manual) toast("Sem internet agora."); return Promise.resolve(null); }
  if(!manual){ if(!atuLigada()) return Promise.resolve(null); var ult = +(localStorage.getItem("cf_atu_ult") || 0); if(Date.now() - ult < ATU_INTERVALO) return Promise.resolve(null); }
  if(!soContador) try{ localStorage.setItem("cf_atu_ult", String(Date.now())); }catch(e){}
  if(manual && !soContador) toast("Procurando atualização…");
  if(!soContador){ ATU.procurando = true; atuAjustes(); }
  return fetch("https://api.github.com/repos/" + ATU.repo + "/releases?per_page=100", { headers: { Accept: "application/vnd.github+json" } }).then(function(r){ if(r.status === 404) return []; if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function(rels){
    var c = dlContar(rels), j = c.ultimo;
    ATU.procurando = false;
    var vj = j ? String(j.tag_name || j.name || "").replace(/^v/i, "") : "", va = atuVersaoApp();
    var temApk = !!(j && (j.assets || []).some(function(x){ return /\.apk$/i.test(x.name || ""); }));
    dlGravar("cf_atu_res", { t: Date.now(), est: !j ? "sem" : !(va && atuComparar(vj, va) > 0) ? "ok" : temApk ? "nova" : "semapk", v: vj, data: j && j.published_at || "" });
    dlRegistrar(c);
    if(soContador){ if(manual && !quieto) toast(j ? "Contador atualizado: " + dlFmt(c.site) + " downloads." : "O contador começa no primeiro lançamento do app."); return null; }
    if(!j){ if(manual) toast("Ainda não há versão publicada."); return null; }
    var as = (j.assets || []).filter(function(a){ return /\.apk$/i.test(a.name || ""); });
    var a = as.filter(function(x){ return /atualiza/i.test(x.name); })[0] || as.filter(function(x){ return x.name === "PescaCF.apk"; })[0] || as[0];
    var v = String(j.tag_name || j.name || "").replace(/^v/i, ""), atual = atuVersaoApp();
    var info = { v: v, nome: "Pesca CF " + v, novidades: String(j.body || "").split(/\r?\n/).map(function(l){ return l.replace(/^[\s*\-#•]+/, "").trim(); }).filter(Boolean).slice(0, 6), url: a ? a.browser_download_url : "", tam: a ? a.size : 0, pagina: j.html_url };
    ATU.info = a ? info : null;
    if(!a && atual && atuComparar(v, atual) > 0){ if(manual) toast("A versão " + v + " está sendo publicada e o arquivo ainda não está disponível. Tente de novo em alguns minutos."); atuAjustes(); return null; }
    if(!a || !atual || atuComparar(v, atual) <= 0){ if(manual) toast(atual ? "Você já tem a versão mais nova (" + atual + ")." : "Atualizar pelo app só funciona no app instalado."); atuAjustes(); return null; }
    atuAjustes();
    if(!manual && localStorage.getItem("cf_atu_pular") === v) return info;
    atuMostrar(info);
    return info;
  }).catch(function(e){ ATU.procurando = false; if(soContador){ atuAjustes(); return null; } var r0 = dlLer("cf_atu_res") || {}; r0.erro = Date.now(); dlGravar("cf_atu_res", r0); atuAjustes(); if(manual) toast("Não consegui procurar agora (" + (e && e.message || e) + ")."); return null; });
}
function atuBaixada(){ try{ return APP && APP.atualizacaoBaixada ? String(APP.atualizacaoBaixada() || "") : ""; }catch(e){ return ""; } }
function atuMostrar(info){
  if(document.querySelector("#cfPromo.show,#cfPromoRadio.show,#cfPromoDev.show,#cfWelcome,#cfTour.on")){ clearTimeout(ATU.espera); ATU.espera = setTimeout(function(){ atuMostrar(info); }, 1500); return; }
  var el = $("atuBox"); if(el) el.remove();
  var pronta = atuBaixada() === info.v;
  el = document.createElement("div"); el.id = "atuBox"; el.className = "cq-festa of-festa";
  el.innerHTML = "<div class='cq-fbox of-box'><div class='of-arte'><div class='of-logo'>" + logoCasal("ce-logo") + "</div></div><small>Atualização disponível</small><b>" + esc(info.nome) + "</b>" +
    (info.novidades.length ? "<ul class='atu-nov'>" + info.novidades.map(function(n){ return "<li>" + I("check", "i-xs") + esc(n) + "</li>"; }).join("") + "</ul>" : "") +
    "<p class='atu-txt'>Você tem a " + esc(atuVersaoApp()) + ". " + (pronta ? "A versão nova já está baixada. " : info.tam ? "Download de " + atuMb(info.tam) + ". " : "") + "Toque uma vez: o app baixa e já abre a instalação. Suas pescarias, fotos e o álbum continuam no celular.</p>" +
    "<div class='atu-barra' hidden><i></i><span></span></div>" +
    "<div class='of-bts'><button class='btn' data-atu='" + (pronta ? "instalar" : "baixar") + "'>" + I(pronta ? "check" : "download", "i-xs") + (pronta ? "Instalar agora" : "Atualizar agora") + "</button><button class='btn btn-ghost' data-atu='depois'>Depois</button></div>" +
    "<button class='of-nao' data-atu='pular'>Pular esta versão</button><button class='cq-fx' data-atu='depois' aria-label='Fechar'>" + I("close") + "</button></div>";
  document.body.appendChild(el); haptic(30);
  el.addEventListener("click", function(e){
    var b = e.target.closest("[data-atu]"); if(!b) return; var a = b.getAttribute("data-atu");
    if(a === "depois"){ if(ATU.baixando) toast("Baixando… pode continuar usando o app. Quando terminar, a instalação abre sozinha."); el.remove(); return; }
    if(a === "pular"){ try{ localStorage.setItem("cf_atu_pular", info.v); }catch(er){} el.remove(); toast("Ok, aviso de novo só na próxima versão."); return; }
    if(a === "baixar") atuBaixar(info);
    if(a === "instalar") atuInstalar();
  });
}
function atuBaixar(info){
  if(!APP || !APP.baixarAtualizacao){ abrirLink(info.pagina || ("https://github.com/" + ATU.repo + "/releases/latest")); return; }
  if(ATU.baixando) return;
  if(!info.url){ toast("O arquivo da versão " + info.v + " ainda não está no GitHub. Tente de novo em alguns minutos."); return; }
  var r = ""; try{ r = String(APP.baixarAtualizacao(info.url, info.v)); }catch(e){ r = "err:" + e.message; }
  if(r.indexOf("ok") !== 0){ toast("Não consegui baixar (" + r.replace(/^err:/, "") + ")."); return; }
  ATU.baixando = true; ATU.tam = info.tam;
  try{ localStorage.setItem("cf_atu_nov", JSON.stringify({ v: info.v, n: info.novidades })); }catch(e){}
  dlGravar("cf_atu_dl", { v: info.v, t: Date.now(), ok: false });
  var bx = document.querySelector("#atuBox .atu-barra"); if(bx) bx.hidden = false;
  var bt = document.querySelector("#atuBox [data-atu=baixar],#atuBox [data-atu=instalar]"); if(bt){ bt.disabled = true; bt.innerHTML = "Baixando…"; }
}
/* sem permissão de instalar: abre o ajuste do Android e continua sozinho quando a pessoa liga e volta */
function atuEsperarPerm(){
  clearInterval(ATU.perm); var ini = Date.now();
  var tx = document.querySelector("#atuBox .atu-txt"); if(tx) tx.innerHTML = "<b>Falta só um passo:</b> ligue <b>Permitir desta fonte</b> para o Pesca CF e volte. A instalação continua sozinha.";
  ATU.perm = setInterval(function(){
    var ok = false; try{ ok = APP.podeInstalar && String(APP.podeInstalar()) === "1"; }catch(e){}
    if(ok){ clearInterval(ATU.perm); ATU.perm = 0; atuInstalar(); }
    else if(Date.now() - ini > 5 * 60000){ clearInterval(ATU.perm); ATU.perm = 0; }
  }, 1000);
}
function atuInstalar(){
  var r = ""; try{ r = String(APP.instalarAtualizacao()); }catch(e){ r = "err"; }
  if(r === "perm"){ atuEsperarPerm(); if(!$("atuBox")) toast("Ligue \"Permitir desta fonte\" e volte: a instalação continua sozinha."); return; }
  if(r.indexOf("ok") === 0){ var bt = document.querySelector("#atuBox [data-atu=instalar]"); if(bt){ bt.disabled = false; bt.innerHTML = I("check", "i-xs") + "Abrir a instalação de novo"; } return; }
  if(ATU.info && atuComparar(ATU.info.v, atuVersaoApp()) > 0){ toast("O arquivo sumiu da pasta Downloads. Baixando de novo…"); atuBaixar(ATU.info); }
  else toast("Não consegui abrir o instalador. O arquivo está na pasta Downloads.");
}
CF.atu = {
  checar: atuChecar,
  prog: function(pc, lido){ var bx = document.querySelector("#atuBox .atu-barra"); if(!bx) return; var p = pc >= 0 ? pc : Math.min(99, Math.round(lido / Math.max(1, ATU.tam || 1) * 100)); bx.querySelector("i").style.width = p + "%"; bx.querySelector("span").textContent = p + "%" + (ATU.tam ? " de " + atuMb(ATU.tam) : ""); },
  baixou: function(r){
    ATU.baixando = false;
    if(r.indexOf("ok") !== 0){ toast("Download não deu certo: " + r.replace(/^err:/, "") + ". Tente de novo mais tarde."); var bt0 = document.querySelector("#atuBox [data-atu=baixar],#atuBox [data-atu=instalar]"); if(bt0){ bt0.disabled = false; bt0.setAttribute("data-atu", "baixar"); bt0.innerHTML = I("download", "i-xs") + "Tentar de novo"; } return; }
    haptic(40); CF.atu.prog(100, 0);
    var dd = dlLer("cf_atu_dl"); if(dd){ dd.ok = true; dd.t = Date.now(); dlGravar("cf_atu_dl", dd); } atuAjustes();
    var bt = document.querySelector("#atuBox [data-atu=baixar],#atuBox [data-atu=instalar]");
    if(bt){ bt.disabled = false; bt.setAttribute("data-atu", "instalar"); bt.innerHTML = I("check", "i-xs") + "Instalar agora"; }
    atuInstalar();
  },
  _comparar: atuComparar, _mostrar: atuMostrar, _info: function(){ return ATU.info; }
};
function atuQuando(t){
  if(!t) return "";
  var d = new Date(t), h = new Date(), on = new Date(h); on.setDate(h.getDate() - 1);
  var hm = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if(d.toDateString() === h.toDateString()) return "hoje às " + hm;
  if(d.toDateString() === on.toDateString()) return "ontem às " + hm;
  return d.toLocaleDateString("pt-BR") + " às " + hm;
}
function atuMarcarBotao(){
  var b = $("btnAjustes"), i = ATU.info, v = atuVersaoApp(), nova = !!(i && v && atuComparar(i.v, v) > 0);
  if(b) b.classList.toggle("tem-atu", nova);
}
function atuAjustes(){
  atuMarcarBotao();
  var el = $("atuAjustes"); if(!el) return;
  var v = atuVersaoApp(), i = ATU.info, R = dlLer("cf_atu_res") || {}, DLd = dlLer("cf_atu_dl");
  var nova = !!(i && v && atuComparar(i.v, v) > 0) || (!i && R.est === "nova" && v && atuComparar(R.v, v) > 0);
  var vn = i ? i.v : R.v;
  var est, cls, ic, sub;
  if(ATU.procurando){ est = "Procurando atualização…"; cls = "busca"; ic = "sync"; sub = "Conferindo no GitHub."; }
  else if(!v){ est = "Versão do navegador"; cls = "neutro"; ic = "info"; sub = "A atualização funciona no app instalado no celular."; }
  else if(nova){ est = "Nova versão " + vn + " disponível"; cls = "nova"; ic = "download"; sub = "Toque em Atualizar: o app baixa e já abre a instalação."; }
  else if(R.est === "semapk"){ est = "Versão " + R.v + " a caminho"; cls = "neutro"; ic = "sync"; sub = "Ela foi anunciada, mas o arquivo ainda não está disponível. Tente de novo em alguns minutos."; }
  else if(R.est === "ok"){ est = "Você está na versão mais nova"; cls = "ok"; ic = "check"; sub = "Pesca CF " + v + "."; }
  else if(R.est === "sem"){ est = "Você está com a versão " + v; cls = "neutro"; ic = "check"; sub = "Ainda não há atualização publicada."; }
  else { est = "Ainda não procurou"; cls = "neutro"; ic = "info"; sub = "Toque em Procurar atualização com a internet ligada."; }
  var linhas = [];
  linhas.push(["Versão instalada", v ? "Pesca CF " + esc(v) : "—"]);
  linhas.push(["Última verificação", R.t ? atuQuando(R.t) + (R.erro && R.erro > R.t ? " (a última tentativa falhou)" : "") : (R.erro ? "não deu certo " + atuQuando(R.erro) : "ainda não procurou")]);
  if(vn) linhas.push(["Versão mais nova publicada", esc(vn) + (R.data ? " · " + new Date(R.data).toLocaleDateString("pt-BR") : "")]);
  linhas.push(["Último download", DLd ? "versão " + esc(DLd.v) + " · " + atuQuando(DLd.t) + (DLd.ok ? "" : " (não terminou)") : "nenhum pelo app"]);
  var h = "<div class='atu-est " + cls + "'>" + I(ic) + "<div><b>" + esc(est) + "</b><small>" + esc(sub) + "</small></div></div>" +
    "<button class='btn atu-bt" + (nova ? "" : " btn-outline") + "' data-atuaj='checar'" + (ATU.procurando ? " disabled" : "") + ">" + I(nova ? "download" : "sync", "i-xs") + (nova ? "Atualizar agora" : ATU.procurando ? "Procurando…" : "Procurar atualização") + "</button>" +
    "<div class='atu-info'>" + linhas.map(function(l){ return "<div><span>" + l[0] + "</span><b>" + l[1] + "</b></div>"; }).join("") + "</div>" +
    "<div class='set-row'><div>Procurar sozinho<small>Ao abrir o app, com internet (no máximo a cada 6 horas). Mostra as novidades e pergunta antes de baixar.</small></div><label class='switch'><input type='checkbox' id='swAtu'" + (atuLigada() ? " checked" : "") + "><i></i></label></div>";
  var T = dlLer("cf_dl"), eu = dlLer("cf_dl_num"), f = eu && dlFaixa(eu.n);
  if(T && (T.site > 0 || T.rel)){
    h += "<div class='atu-sep'>Downloads</div><div class='dl-card'><div class='dl-tot'>" + I("download") + "<div><b>" + dlFmt(T.site) + "</b><small>" + (T.site === 1 ? "download" : "downloads") + " do Pesca CF</small></div></div>" +
      (eu ? "<div class='dl-eu' style='--dl:" + f.cor + "'><small>Seu número</small><b>nº " + dlFmt(eu.n) + "</b>" + (f.sel ? "<span>" + esc(f.sel) + "</span>" : "") + "</div>" : "") + "</div>" +
      "<div class='dl-obs'>" + (T.app ? "Mais " + dlFmt(T.app) + (T.app === 1 ? " atualização feita" : " atualizações feitas") + " pelo app. " : "") + "Contado pelo GitHub " + atuQuando(T.t) + " (o GitHub pode levar algumas horas para somar um download novo)." + (eu ? " Seu número fica só neste celular: é quantos downloads o app tinha quando você chegou." : "") + "</div>" +
      (eu ? "<div class='dl-bts'><button class='btn sm' data-dlaj='post'>" + I("share", "i-xs") + "Postar meu número</button></div>" : "");
  } else h += "<div class='atu-sep'>Downloads</div><div class='dl-obs dl-vazio'>" + I("download", "i-xs") + "O contador de downloads e o seu número de pescador aparecem aqui depois que a primeira versão for publicada no GitHub.</div>";
  el.innerHTML = h;
}
document.addEventListener("click", function(e){
  var d = e.target.closest && e.target.closest("[data-dlaj]");
  if(d){ haptic(8); if(d.getAttribute("data-dlaj") === "post") CF.stories.abrir("numero"); else atuChecar(true, true); return; }
  var b = e.target.closest && e.target.closest("[data-atuaj]"); if(!b) return; haptic(8); if(ATU.info && atuComparar(ATU.info.v, atuVersaoApp()) > 0 && atuVersaoApp()) atuMostrar(ATU.info); else atuChecar(true);
});
document.addEventListener("change", function(e){ if(e.target && e.target.id === "swAtu"){ try{ localStorage.setItem("cf_atu_auto", e.target.checked ? "1" : "0"); }catch(er){} toast(e.target.checked ? "Vou procurar atualização ao abrir o app." : "Busca automática desligada. Dá para procurar aqui quando quiser."); } });
/* depois de instalar: avisa que atualizou e mostra o que mudou */
(function(){
  var v = atuVersaoApp(); if(!v) return;
  var ant = ""; try{ ant = localStorage.getItem("cf_atu_ver") || ""; localStorage.setItem("cf_atu_ver", v); }catch(e){}
  if(!ant || atuComparar(v, ant) <= 0) return;
  var nv = dlLer("cf_atu_nov"), l = nv && nv.v === v ? nv.n : [];
  setTimeout(function(){ try{ Ofertas.oferecer({ k: "app", chave: "atualizou:" + v, ic: "check", cor: "#43c5b0", sub: "App atualizado", tit: "Pesca CF " + v, txt: l.length ? "Novidades: " + l.slice(0, 3).join(" · ") : "Você está com a versão mais nova. Tudo o que estava no app continua aqui.", bts: [{ t: "Ver no Ajustes", ic: "settings", f: function(){ try{ go("ajustes"); }catch(e){} } }] }) || toast("Pesca CF atualizado para " + v + "."); }catch(e){ toast("Pesca CF atualizado para " + v + "."); } }, 2500);
})();
setTimeout(atuAjustes, 1500);
/* o contador do GitHub muda o tempo todo: ao abrir os Ajustes, atualiza se a última contagem tiver mais de 10 minutos */
function dlTalvez(){ var T = dlLer("cf_dl"); if(navigator.onLine && (!T || Date.now() - T.t > 10 * 60000) && !ATU.contando){ ATU.contando = true; atuChecar(true, true, true).then(function(){ ATU.contando = false; }, function(){ ATU.contando = false; }); } }
(function(){ var goA = go; go = function(n){ var r = goA.apply(this, arguments); if(n === "ajustes") setTimeout(dlTalvez, 400); return r; }; CF.go = go; })();
setTimeout(function(){ atuChecar(false); }, 6000);
window.addEventListener("online", function(){ setTimeout(function(){ atuChecar(false); }, 5000); });
document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible" && !ATU.perm) setTimeout(function(){ atuChecar(false); }, 3000); });

/* ===== QR Code do app: o outro celular aponta a câmera e cai no link fixo de download (sempre a versão mais nova) ===== */
var LINK_APP = "https://github.com/" + ATU.repo + "/releases/latest/download/PescaCF.apk";
function qrSvg(texto, cor){
  var q = qrcode(0, "M"); q.addData(texto); q.make();
  var n = q.getModuleCount(), m = 4, t = n + m * 2, d = "";
  for(var y = 0; y < n; y++) for(var x = 0; x < n; x++) if(q.isDark(y, x)) d += "M" + (x + m) + " " + (y + m) + "h1v1h-1z";
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + t + " " + t + "' shape-rendering='crispEdges' role='img' aria-label='QR Code para baixar o Pesca CF'><rect width='" + t + "' height='" + t + "' fill='#fff'/><path d='" + d + "' fill='" + (cor || "#06222a") + "'/></svg>";
}
function mostrarQrApp(){
  var el = $("qrApp"); if(el) el.remove();
  el = document.createElement("div"); el.id = "qrApp"; el.className = "qr-tela"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "QR Code do app");
  el.innerHTML = "<div class='qr-box'><div class='qr-topo'>" + logoCasal("qr-logo") + "<div><small>Baixar o app</small><b>Pesca CF</b></div></div>" +
    "<div class='qr-cod'>" + qrSvg(LINK_APP) + "</div>" +
    "<p class='qr-dica'><b>Aponte a câmera do outro celular para o código.</b> Abre o link e baixa sempre a versão mais nova. O outro celular precisa de internet.</p>" +
    "<div class='qr-link'>" + esc(LINK_APP.replace("https://", "")) + "</div>" +
    "<div class='qr-bts'><button class='btn btn-outline' data-qr='copiar'>" + I("copy", "i-xs") + "Copiar link</button><button class='btn' data-qr='x'>Pronto</button></div>" +
    "<div class='qr-nota'>Depois de baixar, toque no arquivo para instalar. Se o celular pedir, permita instalar apps desta fonte.</div></div>";
  document.body.appendChild(el); haptic(20);
  var brilho = false; try{ if(APP && APP.brilhoMax){ APP.brilhoMax(true); brilho = true; } }catch(e){}
  var fecha = function(){ el.remove(); if(brilho) try{ APP.brilhoMax(false); }catch(e){} };
  el.addEventListener("click", function(e){
    var b = e.target.closest("[data-qr]"); if(!b){ if(e.target === el) fecha(); return; }
    if(b.getAttribute("data-qr") === "copiar"){ try{ if(APP && APP.copiar) APP.copiar(LINK_APP); else navigator.clipboard.writeText(LINK_APP); toast("Link copiado."); }catch(er){ toast(LINK_APP); } return; }
    fecha();
  });
}
CF.qrApp = mostrarQrApp; CF.linkApp = LINK_APP;
