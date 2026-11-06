/* =====================================================================
   ISCAS — catálogo com foto real (sem fundo, mesmo padrão dos peixes),
   como conseguir, como guardar, que peixes pega e a unidade usada no
   controle da "caixa de iscas" do casal.
   Fotos: window.CFIscasFotos (app/iscas_fotos, embutidas pelo build) ou,
   para sardinha, lula e siri, a mesma foto da coleção de peixes.
   ===================================================================== */
(function(){
"use strict";
var L = [
 { id: "camarao", nome: "Camarão", sci: "Litopenaeus schmitti e outros", tipo: "natural", un: "dúzia", uns: ["dúzia", "unid.", "kg"], passo: 1,
   como: "Lojas de pesca e peixarias (vivo é o melhor). Também se pega com puçá à noite em canais e mangues.",
   guardar: "Vivo: balde com água do mar e aerador, à sombra. Morto: no gelo, sem água doce. Para guardar, congele em saquinhos com um pouco de água do mar.",
   peixes: ["robalo", "corvina", "pescada", "betara", "sargo", "carapeba", "caratinga", "parati", "roncador"],
   dica: "Inteiro e vivo para robalo. Descascado e em pedaços para peixe pequeno." },
 { id: "tatui", nome: "Tatuí", sci: "Emerita brasiliensis", tipo: "natural", un: "unid.", uns: ["unid.", "dúzia"], passo: 1, praia: true,
   como: "Na faixa onde a onda vai e volta. Quando a água recua, aparecem pequenos \"V\" na areia: cave rápido com a mão ou com a tatuzeira (peneira).",
   guardar: "Num balde com areia molhada, à sombra; aguenta o dia. Congela bem inteiro, em saquinho.",
   peixes: ["betara", "pampo", "corvina", "roncador", "carapeba", "sargo"],
   dica: "Os de casca mole (trocando a casca) são os melhores. Melhor com mar calmo e maré baixando." },
 { id: "corrupto", nome: "Corrupto", sci: "Callichirus major", tipo: "natural", un: "unid.", uns: ["unid.", "dúzia"], passo: 1, praia: true,
   como: "Na areia firme da maré baixa, procure os furinhos. Com a bomba de corrupto (sugador de PVC) puxe a areia do buraco e despeje numa peneira.",
   guardar: "Pote com areia molhada e um pouco de água do mar, à sombra. Vivo dura 1 a 2 dias; morre rápido no calor.",
   peixes: ["betara", "pampo", "corvina", "robalo", "sargo", "carapeba"],
   dica: "Isca de praia número 1 para betara e pampo. Prenda com linha elástica para não soltar no arremesso." },
 { id: "sardinha", nome: "Sardinha", sci: "Sardinella brasiliensis", tipo: "natural", un: "unid.", uns: ["unid.", "kg"], passo: 1, foto: "sardinha",
   como: "Peixaria (fresca) ou com sabiki no píer e no costão quando os cardumes passam.",
   guardar: "No gelo. Filés levemente salgados ficam mais firmes no anzol.",
   peixes: ["anchova", "espada", "bicuda", "cacao", "olhete", "cavala", "garoupa"],
   dica: "Filé ou posta com a pele para fora, para brilhar na água." },
 { id: "lula", nome: "Lula", sci: "Doryteuthis plei", tipo: "natural", un: "unid.", uns: ["unid.", "kg"], passo: 1, foto: "lula",
   como: "Peixaria, ou à noite com zangarelho e luz, no píer ou no barco.",
   guardar: "No gelo ou congelada. Aguenta bem no anzol.",
   peixes: ["corvina", "pescada", "cacao", "sargo", "garoupa", "badejo", "espada"],
   dica: "Corte em tiras finas: não sai fácil do anzol e dura vários arremessos." },
 { id: "minhoca", nome: "Minhoca-da-praia", sci: "Poliquetas (Diopatra e outras)", tipo: "natural", un: "unid.", uns: ["unid.", "pacote"], passo: 1, praia: true,
   como: "Na areia da maré baixa, cavando perto dos tubinhos que ficam para fora. Também vendida em lojas de pesca.",
   guardar: "Em jornal ou areia úmida, dentro do isopor. Nada de sol.",
   peixes: ["betara", "pampo", "corvina", "carapeba", "sargo", "parati"],
   dica: "Pedaço pequeno, cobrindo bem a ponta do anzol." },
 { id: "mexilhao", nome: "Marisco (mexilhão)", sci: "Perna perna", tipo: "natural", un: "unid.", uns: ["unid.", "dúzia", "kg"], passo: 1,
   como: "Nos costões, na maré baixa. Tire só o que for usar e respeite o defeso do mexilhão (em geral de setembro a dezembro; confira a regra do ano).",
   guardar: "Na casca, em pano úmido no isopor. Aberto, amarre no anzol com linha elástica.",
   peixes: ["sargo", "salema", "marimba", "pampo", "corcoroca", "badejo"],
   dica: "Ótimo na pesca de costão, perto das pedras." },
 { id: "siri", nome: "Siri", sci: "Callinectes spp.", tipo: "natural", un: "unid.", uns: ["unid."], passo: 1, foto: "siri",
   como: "Com puçá ou jereré com isca de peixe, em canais, mangue e píer.",
   guardar: "Vivo em caixa com pano úmido, à sombra.",
   peixes: ["robalo", "garoupa", "sargo", "badejo", "corvina", "miraguaia"],
   dica: "Siri pequeno inteiro (ou pedaços) para robalo e garoupa grandes." },
 { id: "artificial", nome: "Iscas artificiais", sci: "Plugs, jigs, shads e colheres", tipo: "artificial", un: "unid.", uns: ["unid."], passo: 1,
   como: "Lojas de pesca. Monte uma caixa com cores claras (água limpa) e escuras ou chamativas (água turva).",
   guardar: "Depois da pesca, lave com água doce e seque. Troque garatéias e anzóis enferrujados.",
   peixes: ["robalo", "anchova", "bicuda", "olhete", "xerelete", "espada", "cavala", "bonito"],
   dica: "Shad ou camarão de silicone para robalo; jig e colher para anchova e bicuda." }
];
var porId = {}; L.forEach(function(x){ porId[x.id] = x; });
function foto(id){
  var x = porId[id]; if(!x) return null;
  var F = window.CFIscasFotos || {}, P = window.CFPeixesFotos || {};
  return F[id] || (x.foto ? P[x.foto] : null) || null;
}
function credito(id){
  var x = porId[id]; if(!x) return null;
  var C = window.CFIscasCreditos || {}, P = window.CFPeixesCreditos || {};
  return C[id] || (x.foto ? P[x.foto] : null) || null;
}
var VERME = "<svg viewBox='0 0 120 60' class='isca-svg'><path d='M10 40 C30 10 45 55 62 30 S95 15 110 22' fill='none' stroke='#d58a6a' stroke-width='9' stroke-linecap='round'/><circle cx='108' cy='22' r='2' fill='#2a1a12'/></svg>";
/* acha a isca do catálogo pelo nome escrito ("camarão vivo" -> camarao) */
function deTexto(t){
  var n = String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if(!n) return null;
  var chaves = { camarao: ["camarao"], tatui: ["tatui"], corrupto: ["corrupto"], sardinha: ["sardinha", "manjuba"], lula: ["lula"], minhoca: ["minhoca", "poliqueta"], mexilhao: ["marisco", "mexilhao"], siri: ["siri", "caranguejo"], artificial: ["artificial", "plug", "jig", "shad", "colher", "isca de silicone"] };
  for(var k in chaves) for(var i=0;i<chaves[k].length;i++) if(n.indexOf(chaves[k][i]) >= 0) return k;
  return null;
}
window.CFIscas = {
  lista: L, porId: porId, foto: foto, credito: credito, deTexto: deTexto,
  desenho: function(id){ var f = foto(id); return f ? "<img class='isca-foto' alt='' src='" + f + "'>" : VERME; }
};
})();
