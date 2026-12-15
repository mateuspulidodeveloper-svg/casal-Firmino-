/* =====================================================================
   v5.0 — Ubatuba: selo com a bandeira oficial do município e curiosidades
   (o app é feito em Ubatuba, para o caiçara de Ubatuba).
   Bandeira: arquivo "Bandeira de Ubatuba.svg" do Wikimedia Commons, domínio público (PD-Brazil-Gov).
   ===================================================================== */
var BANDEIRA_UBA = "__CF_BANDEIRA_SVG__";
var UBA_FATOS = [
  ["O nome", "Ubatuba vem do tupi. A tradução mais conhecida é \"lugar de muitas canoas\": ubá era a canoa dos indígenas."],
  ["Mais de 100 praias", "São mais de cem praias no município, de enseadas calmas para a família a ondas para o surfe."],
  ["Trópico de Capricórnio", "A linha do Trópico de Capricórnio passa por Ubatuba, e um monumento marca o ponto na cidade."],
  ["Canoa caiçara", "A canoa caiçara tradicional é feita de um tronco só, escavado à mão. Ainda dá para ver nas praias da cidade."],
  ["Cerco flutuante", "O cerco flutuante é uma pesca tradicional caiçara: uma rede fixa perto da costa onde o cardume entra e fica."],
  ["Ilha Anchieta", "A Ilha Anchieta é um parque estadual. Já foi presídio e hoje é lugar de trilhas, mergulho e história."],
  ["Serra do Mar", "Boa parte do município está dentro do Parque Estadual da Serra do Mar: é a mata que desce até o mar."],
  ["Tartarugas marinhas", "O Projeto Tamar tem base em Ubatuba, cuidando das tartarugas marinhas que vivem no nosso litoral."],
  ["São Pedro Pescador", "A festa de São Pedro Pescador, padroeiro dos pescadores, é uma das tradições caiçaras mais queridas da cidade."],
  ["Capital do Surfe", "Ubatuba é conhecida como Capital do Surfe, com picos famosos como Itamambuca, Vermelha e Félix."],
  ["Fandango caiçara", "O fandango, com viola, rabeca e tamanco batido, é a música e a dança do povo caiçara do litoral."],
  ["Caiçara", "Caiçara é o povo do litoral: vive da pesca, da roça e do mar, e passa o saber de pai para filho."]
];
function bandeiraUba(cls){ return BANDEIRA_UBA.replace("<svg ", "<svg class='uba-bd " + (cls || "") + "' role='img' aria-label='Bandeira de Ubatuba' "); }
function ubaIndice(){ var d = new Date(); return (Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000)) % UBA_FATOS.length; }
var ubaAtual = -1;
function ubaFatoHtml(i){ var f = UBA_FATOS[(i + UBA_FATOS.length) % UBA_FATOS.length]; return "<b>" + f[0] + "</b><span>" + f[1] + "</span>"; }
/* cartão "Você sabia?" no fim da aba Agora: uma curiosidade por dia, toque para a próxima */
function ubaCartao(){
  var t = $("tabAgora"); if(!t || $("ubaSabia")) return;
  ubaAtual = ubaIndice();
  var d = document.createElement("div"); d.id = "ubaSabia"; d.className = "uba-sabia";
  d.innerHTML = "<div class='uba-cab'>" + bandeiraUba() + "<div><small>Você sabia?</small><em>Ubatuba, terra caiçara</em></div><button id='ubaProx' aria-label='Próxima curiosidade'>" + I("right") + "</button></div><p id='ubaTxt'>" + ubaFatoHtml(ubaAtual) + "</p>";
  t.appendChild(d);
  d.addEventListener("click", function(e){
    if(e.target.closest("#ubaProx")){ ubaAtual++; var p = $("ubaTxt"); if(p){ p.classList.remove("uba-in"); void p.offsetWidth; p.innerHTML = ubaFatoHtml(ubaAtual); p.classList.add("uba-in"); } haptic(8); return; }
    abrirUba();
  });
}
/* selo no cabeçalho: bandeira + "Ubatuba"; toque abre o cartão da cidade */
function ubaSelo(){
  var h = $("header"); if(!h || $("ubaSelo")) return;
  var s = document.createElement("button"); s.id = "ubaSelo"; s.className = "uba-selo"; s.setAttribute("aria-label", "Feito em Ubatuba");
  s.innerHTML = bandeiraUba() + "<span>Feito em Ubatuba</span>";
  h.appendChild(s);
  s.addEventListener("click", abrirUba);
}
function abrirUba(){
  var o = $("cfUba");
  if(!o){
    o = document.createElement("div"); o.id = "cfUba"; o.className = "cf-promo";
    o.innerHTML = "<div class='pr-card uba-card' role='dialog' aria-label='Feito em Ubatuba'>" +
      "<button class='pr-x' data-uba='fechar' aria-label='Fechar'>" + I("close") + "</button>" +
      "<div class='uba-bd-g'>" + bandeiraUba() + "</div>" +
      "<small class='pr-kick'>Feito em Ubatuba · SP</small>" +
      "<h2 class='uba-tit'>Para o caiçara de Ubatuba</h2>" +
      "<p>O Pesca CF nasceu aqui, de quem pesca nestas praias. Maré, vento, ondas e lua calculados para o nosso litoral, para o pescador, o marisqueiro e a família que vive do mar.</p>" +
      "<div class='uba-fato' id='ubaFatoG'>" + ubaFatoHtml(ubaAtual < 0 ? ubaIndice() : ubaAtual) + "</div>" +
      "<div class='pr-pe'><button data-uba='prox'>Outra curiosidade</button><button data-uba='fechar'>Fechar</button></div>" +
      "<p class='uba-cred'>Bandeira oficial do município de Ubatuba (domínio público).</p>" +
      "</div>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      var b = e.target.closest("[data-uba]");
      if(!b){ if(e.target === o) o.classList.remove("show"); return; }
      if(b.getAttribute("data-uba") === "prox"){ ubaAtual = (ubaAtual < 0 ? ubaIndice() : ubaAtual) + 1; $("ubaFatoG").innerHTML = ubaFatoHtml(ubaAtual); var p = $("ubaTxt"); if(p) p.innerHTML = ubaFatoHtml(ubaAtual); return; }
      o.classList.remove("show");
    });
  } else { var g = $("ubaFatoG"); if(g) g.innerHTML = ubaFatoHtml(ubaAtual < 0 ? ubaIndice() : ubaAtual); }
  requestAnimationFrame(function(){ o.classList.add("show"); });
  haptic(10);
}
CF.abrirUba = abrirUba;
function wireUbatuba(){ ubaSelo(); ubaCartao(); }
