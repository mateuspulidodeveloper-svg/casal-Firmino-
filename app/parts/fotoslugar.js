/* Fotos reais das praias, rios, ilhas e da cidade (Wikimedia Commons, licenças livres, com o crédito de cada autor).
   As fotos ficam embutidas no app (window.CFLugaresFotos / CFLugaresCreditos), então funcionam sem internet. */
var FotosLugar = (function(){
  function F(){ return window.CFLugaresFotos || {}; }
  function C(){ return window.CFLugaresCreditos || {}; }
  function nrm(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  var NOMES = [["prumirim", /ilha do prumirim/], ["couves", /couves/], ["marvirado", /mar virado/], ["pontaaguda", /ponta aguda/], ["sununga", /costao da sununga/], ["lazaro", /sununga|lazaro|domingas/],
    ["itamambuca", /itamambuca/], ["enseada", /enseada|saco da ribeira|toninhas/], ["itagua", /itagua/], ["iperoig", /iperoig|cruzeiro|barra dos pescadores/], ["pereque", /pereque|vermelha do norte/],
    ["lagoinha", /lagoinha/], ["maranduba", /maranduba/], ["tabatinga", /tabatinga/], ["puruba", /puruba/], ["ubatumirim", /ubatumirim/], ["fazenda", /fazenda|picinguaba/]];
  /* chave da foto para um lugar (objeto das conquistas, praia da água turva, pesqueiro do mapa ou só o nome) */
  function chave(x){
    if(!x) return null;
    var f = F(), k = null;
    if(typeof x === "string"){ if(f[x]) return x; x = { n: x }; }
    if(x.tipo === "foz" && x.id){ k = "foz_" + x.id.replace(/^f_/, ""); if(f[k]) return k; }
    if(x.tipo === "costao" && /ilha do prumirim/i.test(x.n || "")) return f.ilhaprumirim ? "ilhaprumirim" : null;
    if(x.praia && f[x.praia]) k = x.praia;
    else if(x.id && f[x.id.replace(/^p_/, "")]) k = x.id.replace(/^p_/, "");
    if(k) return k;
    var n = nrm(x.n || x.nome || "");
    if(/ilha do prumirim/.test(n)) return f.ilhaprumirim ? "ilhaprumirim" : null;
    for(var i = 0; i < NOMES.length; i++) if(NOMES[i][1].test(n) && f[NOMES[i][0]]) return NOMES[i][0];
    return null;
  }
  function tem(x){ return !!chave(x); }
  function src(x){ var k = chave(x); return k ? F()[k] : null; }
  function credito(x){ var k = chave(x), c = k && C()[k]; return c ? "Foto: " + (c.autor || "autor desconhecido") + " · " + (c.licenca || "") : ""; }
  /* bloco com a foto e o crédito por cima, no canto */
  function html(x, cls){
    var k = chave(x); if(!k) return "";
    var c = C()[k] || {};
    return "<figure class='fl-foto " + (cls || "") + "'><img src='" + F()[k] + "' alt='" + esc(c.legenda || "") + "' loading='lazy' decoding='async'><figcaption>" + esc(credito(k)) + "</figcaption></figure>";
  }
  function cidade(){ var f = F(); return Object.keys(f).filter(function(k){ return /^cidade/.test(k); }); }
  function todas(){ return Object.keys(F()); }
  function abrirGaleria(ini){
    var ks = todas(); if(!ks.length) return;
    var c = C(), id = "sheetFotos";
    if(!$(id)){
      var o = document.createElement("div"); o.className = "cfo z2"; o.id = "fo" + id; document.body.appendChild(o);
      o.addEventListener("click", function(){ closeSheet(id); });
      var s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = id;
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Ubatuba em fotos</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body fl-gal'></div>";
      document.body.appendChild(s);
      s.querySelector("[data-close]").addEventListener("click", function(){ closeSheet(id); });
    }
    var ord = ks.filter(function(k){ return /^cidade/.test(k); }).concat(ks.filter(function(k){ return !/^cidade/.test(k) && !/^foz_/.test(k); }), ks.filter(function(k){ return /^foz_/.test(k); }));
    var b = $(id).querySelector(".sheet-body");
    b.innerHTML = ord.map(function(k){ var x = c[k] || {}; return "<div class='fl-gi' data-flk='" + k + "'>" + html(k) + "<b>" + esc(x.legenda || k) + "</b>" + (x.pagina ? "<small>" + esc(x.arquivo || "") + "</small>" : "") + "</div>"; }).join("") +
      "<p class='fx-nota'>Fotos do Wikimedia Commons, com licenças livres (Creative Commons ou domínio público). O nome de cada autor e a licença aparecem em cada foto, como as licenças pedem.</p>";
    openSheet(id);
    var alvo = ini && b.querySelector("[data-flk='" + ini + "']"); b.scrollTop = alvo ? alvo.offsetTop - 10 : 0;
  }
  /* cartão-postal da cidade na tela inicial */
  var idx = 0;
  function cartao(){
    var ks = cidade(); if(!ks.length) return;
    var hero = document.querySelector(".panel-hero"); if(!hero || $("flPostal")) return;
    var d = document.createElement("div"); d.id = "flPostal"; d.className = "fl-postal";
    hero.parentNode.insertBefore(d, hero.nextSibling);
    var c = C();
    function mostra(){
      var k = ks[idx % ks.length], x = c[k] || {};
      d.innerHTML = html(k, "fl-postal-f") + "<div class='fl-postal-t'><small>Ubatuba</small><b>" + esc(x.legenda || "") + "</b></div><button class='fl-postal-b' aria-label='Ver mais fotos'>" + I("right", "i-xs") + "</button>";
    }
    mostra();
    d.addEventListener("click", function(){ abrirGaleria(ks[idx % ks.length]); });
    setInterval(function(){ if(d.offsetParent && !document.hidden){ idx++; d.classList.add("troca"); setTimeout(function(){ mostra(); d.classList.remove("troca"); }, 350); } }, 9000);
  }
  return { chave: chave, tem: tem, src: src, credito: credito, html: html, cidade: cidade, todas: todas, abrirGaleria: abrirGaleria, cartao: cartao };
})();
CF.fotosLugar = FotosLugar;
function wireFotosLugar(){
  try{ FotosLugar.cartao(); }catch(e){}
}
