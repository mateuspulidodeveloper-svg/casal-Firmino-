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
function abrirPromo(){
  var o = $("cfPromo");
  if(!o){
    o = document.createElement("div"); o.id = "cfPromo";
    o.innerHTML = "<div class='pr-card' role='dialog' aria-label='Instagram do Casal Firmino'>" +
      "<button class='pr-x' data-pr='fechar' aria-label='Fechar'>" + I("close") + "</button>" +
      "<div class='pr-logo'>" + logoCasal() + "</div>" +
      "<small class='pr-kick'>Um app feito por amor à pesca</small>" +
      "<h2><span>Casal</span> Firmino</h2>" +
      "<p>" + TEXTO_CASAL + "</p>" +
      "<button class='pr-ig' data-pr='casal'>" + igIcone() + "<span><b>Seguir @" + IG_CASAL.user + "</b><small>pescarias, dicas e o mar de Ubatuba</small></span></button>" +
      "<div class='pr-pe'><button data-pr='jasigo'>Já sigo</button><button data-pr='depois'>Agora não</button></div>" +
      "</div>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      var b = e.target.closest("[data-pr]"), p = promoEstado();
      if(!b){ if(e.target === o) fecharPromo(); return; }
      var a = b.getAttribute("data-pr");
      if(a === "casal"){ p.clicou = Date.now(); promoSalvar(p); abrirLink(IG_CASAL.url); fecharPromo(); }
      else if(a === "dev"){ abrirLink(IG_DEV.url); }
      else if(a === "jasigo"){ p.segue = Date.now(); promoSalvar(p); fecharPromo(); toast("Valeu! Boas pescarias."); }
      else fecharPromo();
    });
  }
  var p = promoEstado(); p.ult = Date.now(); p.vezes = (p.vezes || 0) + 1; promoSalvar(p);
  requestAnimationFrame(function(){ o.classList.add("show"); });
  haptic(12);
}
function fecharPromo(){ var o = $("cfPromo"); if(!o || !o.classList.contains("show")) return; o.classList.remove("show"); setTimeout(abrirPromoRadio, 450); }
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
/* os 3 avisos da abertura (Instagram do casal, rádio e desenvolvedor) terminaram */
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
    "<button class='btn sm sb-ind sb-apk' data-sb='apk'>" + I("share") + "ENVIAR O APP PARA UM AMIGO</button>" +
    "<small class='sb-apk-nota'>Manda o próprio app do seu celular (arquivo de instalação) pelo WhatsApp, Bluetooth ou Quick Share.</small>" +
    "<button class='btn btn-outline sm sb-ind' data-sb='indicar'>" + I("chat") + "MANDAR UM CONVITE POR MENSAGEM</button>" +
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
    CF.stories.gerar("mar", { detalhe: "simples" }).then(function(d){ enviarFotos([d], t + "\n\nBaixe: " + "https://mateuspulidodeveloper-svg.github.io/casal-Firmino-/", true); }, function(){ indicarTexto(t); });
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
  if(!APP || !APP.compartilharApp){ indicarApp(); return; }
  if(apkOcupado) return;
  var t = "Esse é o app *Pesca CF*, de pesca de Ubatuba. É de graça. Toque no arquivo para instalar (se pedir, permita instalar apps desta fonte).";
  var r = "";
  try{ r = APP.compartilharApp(t, modo || "") || ""; }catch(e){ r = "err"; }
  if(r.indexOf("err:split") === 0){ toast("Este celular instalou o app em partes. Mande o link de download."); indicarApp(); return; }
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
    b.addEventListener("click", function(){ haptic(10); if(CF.stories) CF.stories.menu(); else enviarApk(); });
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
  if(sb){ renderSobre(); sb.addEventListener("click", function(e){ var b = e.target.closest("[data-sb]"); if(!b) return; var a = b.getAttribute("data-sb"); if(a === "casal") abrirLink(IG_CASAL.url); else if(a === "dev") abrirLink(IG_DEV.url); else if(a === "radio") abrirLink(IG_RADIO.url); else if(a === "uba") abrirUba(); else if(a === "apk") enviarApk(); else indicarApp(); }); }
  agendarPromo();
}
CF._exp = { prepararDia: prepararDia, paginasDoDia: paginasDoDia, pgLivroCapa: pgLivroCapa, pgLivroFim: pgLivroFim, creditosProntos: creditosProntos, slidesRetro: slidesRetro, dadosAno: dadosAno, fontesProntas: fontesProntas };
