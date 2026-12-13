/* =====================================================================
   v4.9 — Pesca legal em Ubatuba
   Aviso em cada peixe e isca: tamanho mínimo, defeso, espécie ameaçada
   (captura proibida) e se precisa de licença. Mais uma tela com as regras
   gerais (licença, cota, áreas proibidas em Ubatuba) e as fontes.
   Só entra aqui o que foi conferido em fonte oficial ou em norma citada;
   o resto fica como "confira". Conferido em dezembro de 2026.
   ===================================================================== */
var LEGAL_DATA = "dezembro de 2026";
var LEGAL_NIVEL = {
  proibido: { t: "Captura proibida", ic: "alert" },
  ameacado: { t: "Espécie ameaçada: solte", ic: "heart" },
  cuidado: { t: "Atenção: confira antes de levar", ic: "alert" },
  defeso: { t: "Tem defeso", ic: "calendar" },
  tamanho: { t: "Tem tamanho mínimo", ic: "ruler" },
  geral: { t: "Regras gerais", ic: "info" }
};
var IN53 = "IN MMA 53/2005";
var LISTA26 = "lista nacional de espécies ameaçadas de 2026 (Portarias MMA 1.666 e 1.667)";
var LEGAL_PEIXES = {
  robalo: { n: "tamanho", min: "Robalo-flecha: 50 cm · robalo-peva: 30 cm", fonte: IN53 },
  corvina: { n: "tamanho", min: "25 cm", fonte: IN53 },
  tainha: { n: "tamanho", min: "35 cm", fonte: IN53, obs: "Na safra (inverno) a tainha tem regras próprias de cota e período para a pesca comercial. Para o amador valem a licença e a cota." },
  parati: { n: "tamanho", min: "20 cm", fonte: "regra de tamanho mínimo do Sudeste e Sul" },
  anchova: { n: "tamanho", min: "35 cm", fonte: IN53 },
  linguado: { n: "tamanho", min: "35 cm", fonte: IN53 },
  garoupa: { n: "cuidado", min: "47 cm", fonte: IN53, obs: "A garoupa-verdadeira já esteve na lista de espécies ameaçadas. Confira se ela está na " + LISTA26 + " antes de levar. Na dúvida, solte." },
  badejo: { n: "cuidado", min: "Badejo-quadrado: 45 cm · badejo-de-areia: 30 cm", fonte: IN53, obs: "O badejo-mira entrou na " + LISTA26 + ": esse não pode levar. Sem ter certeza da espécie, solte." },
  miraguaia: { n: "ameacado", obs: "A miraguaia (Pogonias courbina) entrou na " + LISTA26 + ". Capturar, transportar e vender é proibido: solte na hora." },
  mero: { n: "proibido", obs: "Pesca proibida no Brasil há mais de 20 anos: o mero é criticamente ameaçado. Não tire da água; corte a linha perto da boca." },
  pargo: { n: "ameacado", obs: "O pargo-verdadeiro passou para 'Em Perigo' na " + LISTA26 + " e ganhou um plano de recuperação. Na dúvida, solte e confira as regras do plano." },
  budiao: { n: "ameacado", obs: "O budião-azul é ameaçado e tem plano de recuperação (2026): solte. Outros budiões também podem estar na lista." },
  cacao: { n: "cuidado", obs: "Vários tubarões são ameaçados e de captura proibida, como o tubarão-martelo. Sem identificar a espécie com certeza, solte." },
  raiaviola: { n: "ameacado", obs: "Raia-viola é espécie ameaçada: solte, de preferência sem tirar da água." },
  raiamanteiga: { n: "cuidado", obs: "Várias raias estão na lista de espécies ameaçadas. Na dúvida, solte." },
  cherne: { n: "cuidado", obs: "O cherne já esteve na lista de espécies ameaçadas. Confira a " + LISTA26 + " antes de levar. Na dúvida, solte." },
  bagre: { n: "cuidado", fonte: IN53, obs: "O bagre-branco (Genidens barbus) tem regras próprias na " + IN53 + " e já esteve na lista de ameaçados: confira antes de levar." },
  sardinha: { n: "defeso", obs: "A sardinha-verdadeira tem defeso para a pesca comercial. Para isca, compre de quem vende de forma legal." },
  siri: { n: "geral", obs: "Boa prática: devolva as fêmeas com ovas (a 'esponja' alaranjada embaixo)." },
  polvo: { n: "geral", obs: "Não confirmamos tamanho mínimo nem defeso do polvo para a pesca amadora em SP. Valem a licença e a cota; devolva os pequenos." }
};
var LEGAL_ISCAS = {
  camarao: { n: "defeso", meses: [1, 2, 3, 4, 5], obs: "O camarão (sete-barbas, branco e rosa) tem defeso no Sudeste e Sul, do fim do verão ao outono. As datas mudam: em 2025 foi de 28 de janeiro a 30 de abril. Nesse período não pegue camarão no mar; compre isca de quem vende de forma legal.", fonte: "IN IBAMA 189/2008 e avisos anuais" },
  mexilhao: { n: "defeso", meses: [9, 10, 11, 12], obs: "Defeso do mexilhão (Perna perna) em SP: de 1º de setembro até o fim do ano. Nesse período é proibido tirar do costão, transportar e vender.", fonte: "IN IBAMA 105/2006" },
  sardinha: { n: "defeso", obs: "A sardinha-verdadeira tem defeso para a pesca comercial. Compre isca de quem vende de forma legal." },
  tatui: { n: "geral", obs: "Não encontramos regra específica para a coleta de tatuí. Pegue só o que vai usar e devolva os pequenos e as fêmeas com ovos (laranja)." },
  corrupto: { n: "geral", obs: "Não encontramos regra específica para o corrupto. Pegue só o necessário, tampe os buracos e evite áreas de parque." },
  minhoca: { n: "geral", obs: "Não encontramos regra específica para a minhoca-da-praia. Pegue só o necessário." },
  siri: { n: "geral", obs: "Devolva as fêmeas com ovas (a 'esponja' alaranjada embaixo)." },
  lula: { n: "geral", obs: "Sem regra específica confirmada para a lula na pesca amadora." },
  artificial: { n: "geral", obs: "Isca artificial não tem restrição. Se usar vara com molinete ou carretilha, precisa da licença." }
};
var LEGAL_LICENCA = "Licença: com vara e molinete/carretilha, de barco ou com mais equipamento, precisa da Licença de Pesca Amadora (gov.br). Só com linha de mão ou caniço simples, é dispensado.";
var LEGAL_COTA = "Cota da pesca amadora no mar: até 15 kg + 1 peixe por pessoa, e não pode vender.";

function legalEmDefeso(r){ return !!(r && r.meses && r.meses.indexOf(new Date().getMonth() + 1) >= 0); }
function legalBloco(tipo, id){
  var r = (tipo === "isca" ? LEGAL_ISCAS : LEGAL_PEIXES)[id] || { n: "geral", obs: tipo === "isca" ? "Sem regra específica confirmada para esta isca." : "Sem regra específica confirmada para esta espécie." };
  var nv = LEGAL_NIVEL[r.n] || LEGAL_NIVEL.geral, agora = legalEmDefeso(r);
  var h = "<div class='lg-bloco lg-" + r.n + (agora ? " lg-agora" : "") + "'>" +
    "<div class='lg-cab'>" + I(nv.ic) + "<b>Pesca legal · " + (agora ? "em defeso agora" : nv.t) + "</b></div>";
  if(r.min) h += "<div class='lg-min'><span>Tamanho mínimo</span><b>" + esc(r.min) + "</b></div>";
  if(r.obs) h += "<p>" + esc(r.obs) + "</p>";
  if(r.n !== "proibido" && r.n !== "ameacado") h += "<p class='lg-lic'>" + esc(LEGAL_LICENCA) + "</p>";
  h += "<div class='lg-pe'><small>" + (r.fonte ? "Fonte: " + esc(r.fonte) + " · " : "") + "conferido em " + LEGAL_DATA + ". As regras mudam.</small><button data-legal='1'>Regras de Ubatuba</button></div></div>";
  return h;
}
function legalHtml(){
  var sec = function(ic, t, txt){ return "<div class='lg-sec'>" + I(ic) + "<div><b>" + t + "</b>" + txt + "</div></div>"; };
  var lista = function(n){ return Object.keys(LEGAL_PEIXES).filter(function(k){ return LEGAL_PEIXES[k].n === n && CFPeixes.porId[k]; }).map(function(k){ return "<button class='chip' data-lgpx='" + k + "'>" + esc(CFPeixes.porId[k].nome) + "</button>"; }).join(""); };
  var tam = Object.keys(LEGAL_PEIXES).filter(function(k){ return LEGAL_PEIXES[k].min && CFPeixes.porId[k]; }).map(function(k){ return "<div class='lg-linha' data-lgpx='" + k + "'><span>" + esc(CFPeixes.porId[k].nome) + "</span><b>" + esc(LEGAL_PEIXES[k].min) + "</b></div>"; }).join("");
  var h = "<div class='px-title'><div><h2>Pesca legal em Ubatuba</h2><i>Licença, tamanhos, defesos e o que é proibido</i></div></div>";
  h += sec("check", "Precisa de licença?", "Para pescar com <b style='display:inline'>vara e molinete ou carretilha</b>, de barco ou com mais equipamento, sim: é a Licença de Pesca Amadora, emitida no gov.br (serviço \"Solicitar licença de pescador amador\"). Quem pesca <b style='display:inline'>só com linha de mão ou caniço simples</b> (vara sem molinete) é dispensado. Aposentados, homens com mais de 65 e mulheres com mais de 60 anos não pagam a taxa, mas precisam emitir a licença.");
  h += sec("box", "Quanto pode levar", "Na pesca amadora no mar: até <b style='display:inline'>15 kg + 1 exemplar</b> por pescador. O pescado amador não pode ser vendido.");
  h += sec("ruler", "Tamanho mínimo", "Peixe menor que o mínimo volta para a água, vivo. Tamanhos da " + IN53 + " (Sudeste e Sul):<div class='lg-tab'>" + tam + "</div>");
  h += sec("heart", "Espécies ameaçadas: solte", "Com a " + LISTA26 + ", é proibido capturar, transportar e vender as espécies ameaçadas (as proibições valem cerca de 180 dias depois de 28/04/2026). Se fisgar, solte na hora.<div class='lg-chips'>" + lista("proibido") + lista("ameacado") + "</div><small>Confira também: " + Object.keys(LEGAL_PEIXES).filter(function(k){ return LEGAL_PEIXES[k].n === "cuidado" && CFPeixes.porId[k]; }).map(function(k){ return CFPeixes.porId[k].nome; }).join(", ") + ".</small>");
  h += sec("calendar", "Defesos de isca", "<b style='display:inline'>Mexilhão</b>: 1º de setembro até o fim do ano (SP)" + (legalEmDefeso(LEGAL_ISCAS.mexilhao) ? " · <em class='lg-ja'>em defeso agora</em>" : "") + ".<br><b style='display:inline'>Camarão</b>: fim do verão ao outono; as datas mudam a cada ano (em 2025: 28/jan a 30/abr).<br><b style='display:inline'>Sardinha</b>: defeso da pesca comercial: compre isca legal.");
  h += sec("pin", "Lugares proibidos em Ubatuba", "<b style='display:inline'>Entorno da Ilha Anchieta</b>: área de exclusão de pesca (Parque Estadual Ilha Anchieta e APA Marinha do Litoral Norte). Na <b style='display:inline'>APA Marinha do Litoral Norte</b>, que cobre o mar de Ubatuba, é proibido pescar com compressor de ar, em qualquer modalidade. Respeite as placas e as regras dos parques.");
  h += sec("alert", "Fiscalização", "Polícia Militar Ambiental, Fundação Florestal e IBAMA fiscalizam o litoral norte. Pesca irregular dá multa e apreensão do material e do pescado.");
  h += "<div class='lg-aviso'>Este guia resume as regras para ajudar, conferido em " + LEGAL_DATA + ". Ele não substitui a lei: as normas mudam, e vale sempre o texto oficial do Ministério da Pesca, do Ministério do Meio Ambiente e da Fundação Florestal.</div>";
  return h;
}
function legalAbrir(){ $("legalBody").innerHTML = legalHtml(); openSheet("sheetLegal"); }
function legalAplicarGrupos(){
  /* espécies ameaçadas entram no filtro "Protegidos" */
  Object.keys(LEGAL_PEIXES).forEach(function(k){
    var r = LEGAL_PEIXES[k], p = CFPeixes.porId[k]; if(!p) return;
    if((r.n === "proibido" || r.n === "ameacado") && p.grupo !== "protegido"){ p.grupo = "protegido"; if(!p.manejo) p.manejo = "Devolva logo, sem tirar da água se possível."; }
  });
}
function wireLegal(){
  legalAplicarGrupos();
  document.addEventListener("click", function(e){
    var b = e.target.closest("[data-legal]"); if(b){ e.preventDefault(); e.stopPropagation(); haptic(8); legalAbrir(); return; }
    var p = e.target.closest("[data-lgpx]"); if(p && $("sheetLegal").contains(p)){ e.stopPropagation(); openPeixe(p.getAttribute("data-lgpx")); }
  }, true);
}
CF.openPeixe = openPeixe; CF.openIsca = openIsca;
CF.legal = { peixes: LEGAL_PEIXES, iscas: LEGAL_ISCAS, bloco: legalBloco, abrir: legalAbrir, emDefeso: legalEmDefeso };
