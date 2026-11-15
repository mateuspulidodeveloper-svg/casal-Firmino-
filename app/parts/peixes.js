/* =====================================================================
   BIBLIOTECA DE PEIXES DE UBATUBA
   Cada espécie tem: nome, nome científico, raridade (1 comum, 2 menos comum, 3 raro),
   onde aparece, época, isca, tamanho comum, uma dica e o desenho (formato e cores).
   "prev" liga a espécie ao cálculo de "peixes do dia" da previsão.
   "wiki" é o título usado para buscar a foto real na Wikipédia (com crédito do autor).
   Informações gerais para conhecer o peixe; regras de tamanho mínimo e defeso mudam —
   confira sempre a regra atual antes de levar o peixe.
   ===================================================================== */
(function(){
"use strict";
var H = { praia: "Praia", costao: "Costão", pier: "Píer", barco: "Barco", mangue: "Rio / mangue" };
/* d: desenho -> f (formato), h (altura do corpo), c (costas), b (barriga), n (nadadeiras), m (marcas), r (rabo) */
var P = [
 { id: "robalo", nome: "Robalo", sci: "Centropomus undecimalis / C. parallelus", outros: "robalo-flecha, robalo-peva", r: 2, hab: ["mangue","costao","pier","praia"], prev: "robalo", wiki: "Centropomus undecimalis",
   sobre: "O troféu do litoral norte. Tem uma linha preta bem marcada ao longo do corpo e boca grande.", onde: "Boca de rio, mangue, pedras e píer, principalmente na virada da maré e com água um pouco turva.", epoca: "O ano todo; melhor no calor. Tem defeso: confira o período.", isca: "Camarão vivo, manjuba, iscas artificiais (plug e soft).", tam: "40–80 cm (peva é menor)", dica: "Arremesse rente às estruturas e trabalhe a isca a favor da correnteza.", aviso: "Tem tamanho mínimo e defeso.",
   d: { f: "fusi", h: .27, c: "#6c7c74", b: "#eef1ee", n: "#8f9a93", m: ["linha"], r: "garfo" } },
 { id: "corvina", nome: "Corvina", sci: "Micropogonias furnieri", r: 1, hab: ["praia","barco","mangue"], prev: "corvina", wiki: "Micropogonias furnieri",
   sobre: "Peixe de fundo que 'ronca' quando sai da água. Dourada nas costas, com riscas oblíquas finas.", onde: "Valas da praia, desembocaduras e fundo de areia/lama.", epoca: "Outono e inverno são os melhores.", isca: "Camarão, tatuí, lula e sardinha.", tam: "30–60 cm", dica: "Pesca de fundo parada, ao entardecer e à noite.",
   d: { f: "fusi", h: .31, c: "#a88d5d", b: "#f2ead9", n: "#c8b07e", m: ["obliquas","barbilho"], r: "reto" } },
 { id: "betara", nome: "Betara", sci: "Menticirrhus americanus / M. littoralis", outros: "papa-terra, embetara", r: 1, hab: ["praia"], prev: "betara", wiki: "Menticirrhus americanus",
   sobre: "Clássica da pesca de praia. Corpo alongado, focinho arredondado e um barbilho no queixo.", onde: "Na espuma e nas valas, perto da arrebentação.", epoca: "O ano todo, melhor de março a outubro.", isca: "Tatuí (a melhor), corrupto e camarão.", tam: "25–45 cm", dica: "Belisca de leve: ferre no segundo toque.",
   d: { f: "fusi", h: .25, c: "#868b83", b: "#f4f4f1", n: "#a2a69e", m: ["barras5","barbilho"], r: "reto" } },
 { id: "pampo", nome: "Pampo", sci: "Trachinotus carolinus / T. goodei", outros: "pampo-verdadeiro, pampo-galhudo", r: 1, hab: ["praia","costao"], prev: "pampo", wiki: "Trachinotus carolinus",
   sobre: "Prateado, alto e forte na briga. Barriga amarelada e nadadeiras amarelas.", onde: "Praias de água limpa, na espuma, em cardume.", epoca: "Primavera e verão.", isca: "Tatuí, corrupto e camarão.", tam: "25–45 cm", dica: "Pegou um? Fique no ponto, ele anda em grupo.",
   d: { f: "alto", h: .48, c: "#8fa6ad", b: "#f1e3a8", n: "#e3bd45", m: [], r: "garfo" } },
 { id: "tainha", nome: "Tainha", sci: "Mugil liza", r: 1, hab: ["mangue","praia","pier"], prev: "parati", wiki: "Mugil liza",
   sobre: "Famosa pelas 'corridas' no inverno. Cinza-azulada com listras escuras ao longo do corpo.", onde: "Canais, foz de rio, prainhas calmas.", epoca: "Maio a julho (corrida da tainha).", isca: "Massa, pão, minhoca; pesca com ceva.", tam: "40–70 cm", dica: "Linha fina e anzol pequeno; ceva constante.",
   d: { f: "fusi", h: .25, c: "#5b7184", b: "#e8edf0", n: "#8796a2", m: ["listrasH"], r: "garfo" } },
 { id: "parati", nome: "Parati", sci: "Mugil curema", r: 1, hab: ["mangue","pier","praia"], prev: "parati", wiki: "Mugil curema",
   sobre: "Parente menor da tainha, muito comum em canais e píeres.", onde: "Rios, mangue, píer e prainhas calmas.", epoca: "O ano todo.", isca: "Massa, pão, camarãozinho.", tam: "15–35 cm", dica: "Boinha pequena: ferre quando ela afundar de leve.",
   d: { f: "fusi", h: .26, c: "#6c8496", b: "#eef2f4", n: "#9aa8b2", m: ["opercDourado"], r: "garfo" } },
 { id: "carapeba", nome: "Carapeba", sci: "Diapterus rhombeus", r: 1, hab: ["mangue","praia","pier"], prev: "carapeba", wiki: "Diapterus rhombeus",
   sobre: "Prateada, de corpo alto, com nadadeiras de baixo amareladas.", onde: "Mangue, canais e praias calmas.", epoca: "O ano todo.", isca: "Camarão, minhoca, corrupto.", tam: "15–30 cm", dica: "Anzol pequeno e isca bem presa.",
   d: { f: "alto", h: .42, c: "#a3b0b6", b: "#f3f5f6", n: "#d9c56a", m: [], r: "garfo" } },
 { id: "caratinga", nome: "Caratinga", sci: "Eugerres brasilianus", r: 1, hab: ["mangue","pier"], wiki: "Eugerres brasilianus",
   sobre: "Parecida com a carapeba, mas com listras escuras ao longo do corpo.", onde: "Mangue, rios e píer.", epoca: "O ano todo.", isca: "Camarão e minhoca.", tam: "20–35 cm", dica: "Pesca leve de fundo ou de boia.",
   d: { f: "alto", h: .4, c: "#97a4a9", b: "#f2f4f5", n: "#c9b871", m: ["listrasH"], r: "garfo" } },
 { id: "xerelete", nome: "Xerelete", sci: "Caranx latus", outros: "xaréu-branco", r: 2, hab: ["costao","pier","barco"], prev: "xerelete", wiki: "Caranx latus",
   sobre: "Caçador rápido, de corpo alto, rabo bifurcado amarelado e placas ósseas perto do rabo.", onde: "Pontas de costão, píer e boca de barra com correnteza.", epoca: "Primavera e verão.", isca: "Sardinha, camarão; jig e popper.", tam: "30–60 cm", dica: "Gaivota mergulhando é sinal de cardume: lance ali.",
   d: { f: "alto", h: .42, c: "#4e6a7c", b: "#e9eef0", n: "#d8b84a", m: ["escamasRabo"], r: "garfo" } },
 { id: "espada", nome: "Espada", sci: "Trichiurus lepturus", r: 1, hab: ["pier","barco","costao"], wiki: "Trichiurus lepturus",
   sobre: "Longo como uma fita, prateado brilhante e com dentes afiados.", onde: "Píer à noite e baías, em cardume.", epoca: "Inverno e primavera.", isca: "Sardinha em tira, lula; iscas brilhantes.", tam: "50–120 cm", dica: "Use cabo de aço ou líder grosso: ele corta a linha.", aviso: "Cuidado com os dentes ao soltar o anzol.",
   d: { f: "fita", h: .1, c: "#c4ced3", b: "#eef2f4", n: "#b5c0c6", m: [], r: "ponta" } },
 { id: "pescada", nome: "Pescada", sci: "Cynoscion spp. / Macrodon atricauda", outros: "pescada-amarela, pescada-foguete", r: 1, hab: ["praia","barco","mangue"], prev: "pescada", wiki: "Cynoscion acoupa",
   sobre: "Boca grande com dois dentes caninos, corpo alongado amarelado.", onde: "Fundo de lama e areia, baías e desembocaduras.", epoca: "O ano todo.", isca: "Camarão, manjuba, lula.", tam: "30–70 cm", dica: "Melhor à noite e com maré enchendo.",
   d: { f: "fusi", h: .26, c: "#b3a072", b: "#f3eedd", n: "#cdb985", m: [], r: "ponta" } },
 { id: "bagre", nome: "Bagre", sci: "Genidens spp. / Cathorops spixii", outros: "bagre-urutu, bagre-amarelo", r: 1, hab: ["mangue","praia","pier"], prev: "bagre", wiki: "Genidens genidens",
   sobre: "Sem escamas, com barbilhos na boca e ferrões nas nadadeiras.", onde: "Fundo de lama, rios, mangue e praias.", epoca: "O ano todo, principalmente em água turva.", isca: "Camarão, sardinha, minhoca.", tam: "25–50 cm", dica: "Segure pela cabeça, por trás dos ferrões.", aviso: "Os ferrões machucam: use pano ou alicate.",
   d: { f: "bagre", h: .26, c: "#6f6a5f", b: "#e2dfd8", n: "#7d786d", m: ["barbilhos"], r: "garfo" } },
 { id: "sargo", nome: "Sargo", sci: "Archosargus probatocephalus", outros: "sargo-de-dente", r: 2, hab: ["costao","pier"], prev: "marimba", wiki: "Archosargus probatocephalus",
   sobre: "Alto, prateado, com faixas pretas verticais e dentes que parecem de gente.", onde: "Pedras, cascos de barco e pilares de píer.", epoca: "O ano todo.", isca: "Mexilhão, caranguejo, camarão.", tam: "30–50 cm", dica: "Isca rente à pedra e ferrada rápida.",
   d: { f: "alto", h: .46, c: "#9aa3a6", b: "#eceeee", n: "#5c6266", m: ["barrasV"], r: "garfo" } },
 { id: "marimba", nome: "Marimbá", sci: "Diplodus argenteus", r: 1, hab: ["costao"], prev: "marimba", wiki: "Diplodus argenteus",
   sobre: "Prateado, com uma mancha preta bem no começo do rabo.", onde: "Costão com espuma, entre as pedras.", epoca: "Outono e inverno.", isca: "Mexilhão (marisco), camarão pequeno.", tam: "20–35 cm", dica: "Ceva de marisco triturado chama o cardume.",
   d: { f: "alto", h: .44, c: "#a2abb0", b: "#f1f3f4", n: "#8f979b", m: ["manchaRabo","barrasFracas"], r: "garfo" } },
 { id: "salema", nome: "Salema", sci: "Anisotremus virginicus", outros: "frade", r: 2, hab: ["costao"], wiki: "Anisotremus virginicus",
   sobre: "Peixe de recife colorido: amarelo com listras azuis e duas faixas pretas na cabeça.", onde: "Costões de água limpa e lajes.", epoca: "O ano todo, melhor no verão.", isca: "Camarão, mexilhão.", tam: "20–35 cm", dica: "Linha fina e paciência perto das pedras.",
   d: { f: "alto", h: .45, c: "#e8b72c", b: "#f3d36a", n: "#e8b72c", m: ["salema"], r: "garfo" } },
 { id: "cavala", nome: "Cavala", sci: "Scomberomorus cavalla", r: 2, hab: ["barco","costao"], wiki: "Scomberomorus cavalla",
   sobre: "Rápida e de dentes afiados, corpo comprido azul-esverdeado e prata.", onde: "Mar aberto, ilhas e pontas de costão.", epoca: "Primavera e verão.", isca: "Sardinha viva, colher, corrico.", tam: "60–120 cm", dica: "Pesca de corrico em volta das ilhas.",
   d: { f: "fusi", h: .2, c: "#4b6a86", b: "#e7edf1", n: "#5f7d97", m: [], r: "garfo" } },
 { id: "sororoca", nome: "Sororoca", sci: "Scomberomorus brasiliensis", r: 2, hab: ["barco","costao","pier"], wiki: "Scomberomorus brasiliensis",
   sobre: "Parente da cavala, com pintas douradas nas laterais.", onde: "Baías, ilhas e pontas de costão.", epoca: "Verão e outono.", isca: "Sardinha, manjuba, colher.", tam: "40–80 cm", dica: "Use líder de aço fino: os dentes cortam.",
   d: { f: "fusi", h: .21, c: "#4f7392", b: "#eef2f5", n: "#6b8aa2", m: ["pintasDouradas"], r: "garfo" } },
 { id: "carapau", nome: "Carapau", sci: "Caranx crysos", outros: "guaracimbora", r: 1, hab: ["pier","costao","barco"], wiki: "Caranx crysos",
   sobre: "Primo do xerelete, verde-oliva nas costas com uma mancha preta na guelra.", onde: "Píer, costão e baías.", epoca: "Verão.", isca: "Sardinha, camarão, jig pequeno.", tam: "20–40 cm", dica: "Ótima isca viva para peixes maiores.",
   d: { f: "alto", h: .36, c: "#6f8361", b: "#eef0e8", n: "#b3b67a", m: ["manchaOperculo","escamasRabo"], r: "garfo" } },
 { id: "lula", nome: "Lula", sci: "Doryteuthis plei", outros: "lula-comum", r: 1, hab: ["pier","barco"], tipo: "outro", wiki: "Doryteuthis plei",
   sobre: "Não é peixe, mas é paixão em Ubatuba: as noites de lula lotam os píeres no verão.", onde: "Píer e barco, à noite, com luz.", epoca: "Verão (dezembro a março).", isca: "Zangarilho (isca artificial de lula).", tam: "15–30 cm", dica: "Luz na água e zangarilho subindo e descendo devagar.",
   d: { f: "lula", h: .3, c: "#e9b8b0", b: "#f6dcd6", n: "#d9978c", m: [], r: "" } },
 { id: "baiacu", nome: "Baiacu", sci: "Sphoeroides spp. / Lagocephalus laevigatus", r: 1, hab: ["praia","pier","mangue"], wiki: "Sphoeroides testudineus",
   sobre: "Infla quando ameaçado. Rouba isca como ninguém.", onde: "Em todo lugar: praia, píer e mangue.", epoca: "O ano todo.", isca: "Qualquer uma (infelizmente).", tam: "15–40 cm", dica: "Devolva com cuidado.", aviso: "É venenoso: não coma.",
   d: { f: "baiacu", h: .55, c: "#8e8b5c", b: "#f3f2ea", n: "#a7a370", m: ["pintasEscuras"], r: "redondo" } },
 { id: "linguado", nome: "Linguado", sci: "Paralichthys orbignyanus / P. patagonicus", r: 2, hab: ["praia","mangue","barco"], prev: "linguado", wiki: "Paralichthys orbignyanus",
   sobre: "Achatado, vive deitado na areia com os dois olhos do mesmo lado.", onde: "Fundo de areia, perto de barras e desembocaduras.", epoca: "Outono e inverno.", isca: "Peixinho vivo, camarão, soft arrastado no fundo.", tam: "30–60 cm", dica: "Recolha devagar, raspando o fundo.",
   d: { f: "chato", h: .5, c: "#8a7356", b: "#f1ede6", n: "#7d6950", m: ["ocelos"], r: "redondo" } },
 { id: "garoupa", nome: "Garoupa", sci: "Epinephelus marginatus", r: 3, hab: ["costao","barco"], prev: "garoupa", wiki: "Epinephelus marginatus",
   sobre: "Robusta, marrom com manchas claras, vive em tocas nas pedras.", onde: "Costões fundos, lajes e ilhas.", epoca: "O ano todo.", isca: "Peixe vivo, lula, sardinha.", tam: "40–100 cm", dica: "Quando ferrar, puxe firme para ela não entocar.", aviso: "Espécie ameaçada: tem regras de captura. Prefira soltar.",
   d: { f: "garoupa", h: .38, c: "#7a5a43", b: "#c9b39a", n: "#6a4c38", m: ["manchasClaras"], r: "redondo" } },
 { id: "anchova", nome: "Anchova", sci: "Pomatomus saltatrix", outros: "enchova", r: 2, hab: ["praia","costao","barco"], prev: "anchova", wiki: "Pomatomus saltatrix",
   sobre: "Caçadora voraz, azul-esverdeada, com mancha escura na base da nadadeira peitoral.", onde: "Praias de tombo, costões e barras.", epoca: "Inverno (mais comum no sul, aparece em Ubatuba com água fria).", isca: "Sardinha, colher, plug de superfície.", tam: "30–70 cm", dica: "Use líder de aço: dentes afiados.",
   d: { f: "fusi", h: .27, c: "#4b7579", b: "#edf1f1", n: "#6d8c8f", m: ["manchaPeitoral"], r: "garfo" } },
 { id: "badejo", nome: "Badejo", sci: "Mycteroperca acutirostris / M. bonaci", r: 3, hab: ["costao","barco"], wiki: "Mycteroperca acutirostris",
   sobre: "Primo da garoupa, mais alongado, cinza-oliva com manchas escuras.", onde: "Costões, ilhas e lajes.", epoca: "O ano todo.", isca: "Peixe vivo, lula.", tam: "40–90 cm", dica: "Isca viva perto do fundo e das pedras.", aviso: "Tem regras de captura: confira antes.",
   d: { f: "garoupa", h: .33, c: "#6f705c", b: "#cfcab6", n: "#5d5e4c", m: ["manchasEscuras"], r: "reto" } },
 { id: "cacao", nome: "Cação", sci: "Rhizoprionodon lalandii e outros", outros: "cação-frango", r: 2, hab: ["praia","barco"], prev: "cacao", wiki: "Rhizoprionodon lalandii",
   sobre: "Pequenos tubarões costeiros que entram nas praias atrás de cardumes.", onde: "Praias e baías, à noite.", epoca: "Verão.", isca: "Sardinha, lula, peixe em posta.", tam: "40–90 cm", dica: "Líder de aço e ferrada firme.", aviso: "Vários tubarões são protegidos por lei: na dúvida, solte.",
   d: { f: "cacao", h: .2, c: "#7d8a90", b: "#eef1f2", n: "#6f7b80", m: [], r: "tubarao" } },
 { id: "olhete", nome: "Olhete", sci: "Seriola lalandi", r: 3, hab: ["barco","costao"], wiki: "Seriola lalandi",
   sobre: "Forte e veloz, azul nas costas com uma faixa amarela ao longo do corpo e rabo amarelo.", onde: "Ilhas e parcéis, mar aberto.", epoca: "Inverno e primavera.", isca: "Peixe vivo, jig.", tam: "60–120 cm", dica: "Equipamento forte: briga muito.",
   d: { f: "fusi", h: .27, c: "#3f6587", b: "#eef2f4", n: "#e2b93d", m: ["faixaAmarela"], r: "garfo" } },
 { id: "olhodeboi", nome: "Olho-de-boi", sci: "Seriola dumerili", r: 3, hab: ["barco"], wiki: "Seriola dumerili",
   sobre: "Grande e brigador, cor âmbar com uma faixa escura atravessando o olho.", onde: "Parcéis e ilhas, mar aberto.", epoca: "Verão.", isca: "Peixe vivo, jig.", tam: "70–150 cm", dica: "Jig vertical perto de estruturas no fundo.",
   d: { f: "fusi", h: .3, c: "#8a7a4e", b: "#efe8d8", n: "#b49a5a", m: ["faixaOlho","faixaAmbar"], r: "garfo" } },
 { id: "peixegalo", nome: "Peixe-galo", sci: "Selene setapinnis / S. vomer", r: 2, hab: ["pier","barco","praia"], wiki: "Selene vomer",
   sobre: "Muito alto e fino, prateado como espelho, com perfil da cabeça reto.", onde: "Baías, píer e praias calmas.", epoca: "Verão.", isca: "Camarão, sardinha, jig pequeno.", tam: "20–40 cm", dica: "Anda em grupo perto de estruturas.",
   d: { f: "galo", h: .75, c: "#b7c3c8", b: "#eef2f4", n: "#c7d0d4", m: [], r: "garfo" } },
 { id: "enxada", nome: "Enxada", sci: "Chaetodipterus faber", outros: "paru-branco", r: 2, hab: ["pier","costao"], wiki: "Chaetodipterus faber",
   sobre: "Corpo quase redondo, prateado, com faixas pretas verticais.", onde: "Pilares de píer e naufrágios.", epoca: "Verão.", isca: "Camarão, mexilhão, água-viva (sim!).", tam: "20–50 cm", dica: "Fica em volta das estruturas: isca bem perto delas.",
   d: { f: "galo", h: .8, c: "#a7afb2", b: "#e9ecec", n: "#7c8488", m: ["barrasV"], r: "reto" } },
 { id: "prejereba", nome: "Prejereba", sci: "Lobotes surinamensis", r: 3, hab: ["pier","barco","costao"], wiki: "Lobotes surinamensis",
   sobre: "Marrom-escura e mosqueada, gosta de ficar 'boiando' perto de objetos.", onde: "Boias, píer, troncos e plataformas.", epoca: "Verão.", isca: "Camarão vivo, peixe vivo.", tam: "40–80 cm", dica: "Procure à sombra de qualquer coisa boiando.",
   d: { f: "alto", h: .45, c: "#5b4b3a", b: "#8a7a62", n: "#4a3c2e", m: ["mosqueado"], r: "redondo" } },
 { id: "roncador", nome: "Roncador", sci: "Conodon nobilis", r: 1, hab: ["praia","costao"], wiki: "Conodon nobilis",
   sobre: "Amarelado com faixas escuras verticais; também 'ronca' fora d'água.", onde: "Praias com pedras e costões.", epoca: "Verão.", isca: "Camarão, tatuí.", tam: "15–30 cm", dica: "Fundo leve perto das pedras.",
   d: { f: "alto", h: .36, c: "#b9a35e", b: "#f2ead0", n: "#c9b26a", m: ["barrasV"], r: "garfo" } },
 { id: "corcoroca", nome: "Corcoroca", sci: "Orthopristis ruber / Haemulon spp.", r: 1, hab: ["costao","pier","barco"], wiki: "Orthopristis ruber",
   sobre: "Prateada com reflexos dourados, comum em cardumes perto das pedras.", onde: "Costão, píer e lajes.", epoca: "O ano todo.", isca: "Camarão, lula.", tam: "15–30 cm", dica: "Anzol pequeno e isca no fundo.",
   d: { f: "alto", h: .36, c: "#9a9c8f", b: "#efefe8", n: "#c6b77a", m: ["listrasDouradas"], r: "garfo" } },
 { id: "miraguaia", nome: "Miraguaia", sci: "Pogonias courbina", r: 3, hab: ["praia","mangue","barco"], wiki: "Pogonias courbina",
   sobre: "Parente gigante da corvina, escura, com muitos barbilhos no queixo.", onde: "Barras, baías e fundo de lama.", epoca: "Inverno.", isca: "Siri, caranguejo, camarão grande.", tam: "50–120 cm", dica: "Isca de crustáceo e paciência.", aviso: "Peixe grande e de crescimento lento: prefira soltar.",
   d: { f: "fusi", h: .36, c: "#5d5a55", b: "#cfcac2", n: "#4e4b46", m: ["barbilhos","barras5"], r: "reto" } },
 { id: "bicuda", nome: "Bicuda", sci: "Sphyraena guachancho / S. tome", r: 2, hab: ["costao","barco","pier"], wiki: "Sphyraena guachancho",
   sobre: "Pequena barracuda: corpo comprido, boca com dentes e rabo bifurcado.", onde: "Costões, baías e píer.", epoca: "Verão.", isca: "Iscas artificiais rápidas, sardinha.", tam: "30–60 cm", dica: "Recolha rápido: ela persegue a isca.",
   d: { f: "bicuda", h: .16, c: "#6f8592", b: "#eef2f4", n: "#d1c06a", m: ["barrasFracas"], r: "garfo" } },
 { id: "agulha", nome: "Agulha", sci: "Hyporhamphus unifasciatus / Strongylura spp.", r: 1, hab: ["pier","praia","costao"], wiki: "Hyporhamphus unifasciatus",
   sobre: "Fininha e comprida, com bico de agulha; nada na superfície.", onde: "Píer e beira de praia, na superfície.", epoca: "Verão.", isca: "Pedacinho de camarão ou peixe, boia bem rasa.", tam: "20–40 cm", dica: "Ótima isca viva para robalo e anchova.",
   d: { f: "agulha", h: .1, c: "#5c8a7e", b: "#eef3f1", n: "#7ba597", m: ["linha"], r: "garfo" } },
 { id: "dourado", nome: "Dourado", sci: "Coryphaena hippurus", r: 3, hab: ["barco"], wiki: "Coryphaena hippurus",
   sobre: "Do mar aberto: verde-azulado e dourado, cabeça alta (no macho) e pintas azuis.", onde: "Alto-mar, perto de objetos boiando.", epoca: "Verão.", isca: "Corrico com iscas coloridas, sardinha.", tam: "60–130 cm", dica: "Achou um, tem mais: pare o barco e lance.",
   d: { f: "dourado", h: .3, c: "#2f9c8a", b: "#f0d94e", n: "#3a7fbf", m: ["pintasAzuis"], r: "garfo" } },
 { id: "bonito", nome: "Bonito", sci: "Euthynnus alletteratus / Katsuwonus pelamis", r: 2, hab: ["barco"], wiki: "Euthynnus alletteratus",
   sobre: "Atum pequeno: costas azul-escuras com riscos ondulados e muita força.", onde: "Mar aberto e ilhas, em cardumes caçando na superfície.", epoca: "Verão.", isca: "Colher, jig, corrico.", tam: "40–80 cm", dica: "Procure 'fervura' na água e passarinhos.",
   d: { f: "atum", h: .3, c: "#2d4f78", b: "#eef2f6", n: "#3b5e88", m: ["ondasDorso"], r: "garfo" } },
 { id: "sardinha", nome: "Sardinha", sci: "Sardinella brasiliensis", outros: "sardinha-verdadeira", r: 1, hab: ["pier","barco"], wiki: "Sardinella brasiliensis",
   sobre: "Pequena, em cardumes enormes; base da comida de quase todos os outros.", onde: "Baías e píer.", epoca: "O ano todo (tem defeso no inverno).", isca: "Sabiki (anzóis pequenos enfileirados).", tam: "15–25 cm", dica: "Ótima isca viva ou para ceva.",
   d: { f: "fusi", h: .23, c: "#3f6f7d", b: "#eef3f4", n: "#8aa3ab", m: [], r: "garfo" } },
 { id: "siri", nome: "Siri", sci: "Callinectes spp.", r: 1, hab: ["mangue","pier","praia"], tipo: "outro", wiki: "Callinectes sapidus",
   sobre: "Caranguejo nadador de patas azuladas. Bom de pegar com puçá.", onde: "Mangue, píer e beira de rio.", epoca: "O ano todo, melhor no verão.", isca: "Puçá com cabeça de peixe ou frango.", tam: "10–15 cm (carapaça)", dica: "Pegue por trás para fugir das garras.", aviso: "Fêmeas com ovos: devolva.",
   d: { f: "siri", h: .5, c: "#5c7d8f", b: "#d8dfe2", n: "#3f6fb0", m: [], r: "" } },
 { id: "polvo", nome: "Polvo", sci: "Octopus vulgaris / O. insularis", r: 2, hab: ["costao"], tipo: "outro", wiki: "Octopus insularis",
   sobre: "Esperto e camuflado, vive em tocas nas pedras.", onde: "Costões e lajes rasas.", epoca: "O ano todo.", isca: "Isca artificial de polvo, caranguejo.", tam: "30–80 cm", dica: "Tocas com conchas na porta costumam ter polvo.", aviso: "Tem tamanho mínimo e defeso.",
   d: { f: "polvo", h: .6, c: "#a0574a", b: "#c98a7a", n: "#8a4638", m: [], r: "" } }
];
var RAR = { 1: "Comum", 2: "Menos comum", 3: "Raro" };

/* ---------- ilustração de cada espécie (SVG 200 x 110) ---------- */
var seq = 0, OL = "#22313a";
function rgb(h){ var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hx(c){ return "#" + c.map(function(v){ v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
function esc(h, f){ var c = rgb(h); return hx([c[0]*f, c[1]*f, c[2]*f]); }
function clr(h, f){ var c = rgb(h); return hx([c[0] + (255-c[0])*f, c[1] + (255-c[1])*f, c[2] + (255-c[2])*f]); }

function desenho(p){
  var d = p.d, id = "pf" + (++seq), defs = "", o = "";
  var corpoG = "<linearGradient id='" + id + "c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + esc(d.c, .82) + "'/><stop offset='.42' stop-color='" + d.c + "'/><stop offset='.62' stop-color='" + clr(d.b, .1) + "'/><stop offset='1' stop-color='" + d.b + "'/></linearGradient>";
  defs += corpoG + "<clipPath id='" + id + "k'>%CORPO%</clipPath>";
  var cy = 56, L = 150, x0 = 26, h = Math.max(10, d.h * L), corpo = "", rabo = "", nad = "", olho = [x0 + 16, cy - h * .12], extra = "", depoisCorpo = "";
  var nc = d.n, F = "fill='" + nc + "' stroke='" + OL + "' stroke-width='1.6' stroke-linejoin='round'";
  function raboDe(xr, yr, tam){
    if(d.r === "garfo") return "<path d='M" + xr + " " + yr + " L" + (xr + tam) + " " + (yr - tam * .9) + " Q" + (xr + tam * .55) + " " + yr + " " + (xr + tam) + " " + (yr + tam * .9) + "Z' " + F + "/>";
    if(d.r === "reto") return "<path d='M" + xr + " " + yr + " L" + (xr + tam * .9) + " " + (yr - tam * .7) + " L" + (xr + tam * .9) + " " + (yr + tam * .7) + "Z' " + F + "/>";
    if(d.r === "redondo") return "<path d='M" + xr + " " + yr + " Q" + (xr + tam * 1.3) + " " + (yr - tam) + " " + (xr + tam * 1.1) + " " + yr + " Q" + (xr + tam * 1.3) + " " + (yr + tam) + " " + xr + " " + yr + "Z' " + F + "/>";
    if(d.r === "ponta") return "<path d='M" + xr + " " + (yr - 3) + " L" + (xr + tam) + " " + yr + " L" + xr + " " + (yr + 3) + "Z' " + F + "/>";
    return "";
  }
  if(d.f === "fusi" || d.f === "alto" || d.f === "atum" || d.f === "bicuda" || d.f === "dourado" || d.f === "garoupa" || d.f === "bagre" || d.f === "galo"){
    var xe = x0 + L * .8, hb = h / 2;
    if(d.f === "galo"){ hb = Math.min(h * .55, 44); corpo = "M" + x0 + " " + (cy - hb * .2) + " L" + (x0 + 30) + " " + (cy - hb) + " Q" + (x0 + 90) + " " + (cy - hb * .9) + " " + xe + " " + (cy - 4) + " L" + xe + " " + (cy + 4) + " Q" + (x0 + 80) + " " + (cy + hb) + " " + (x0 + 30) + " " + (cy + hb * .8) + " Q" + (x0 + 4) + " " + (cy + hb * .3) + " " + x0 + " " + (cy - hb * .2) + "Z"; olho = [x0 + 18, cy - hb * .3]; }
    else if(d.f === "dourado"){ corpo = "M" + x0 + " " + (cy - hb * .4) + " Q" + (x0 + 4) + " " + (cy - hb * 1.3) + " " + (x0 + 30) + " " + (cy - hb) + " Q" + (x0 + 90) + " " + (cy - hb * .8) + " " + xe + " " + (cy - 4) + " L" + xe + " " + (cy + 4) + " Q" + (x0 + 70) + " " + (cy + hb) + " " + (x0 + 10) + " " + (cy + hb * .5) + " Q" + (x0 - 2) + " " + cy + " " + x0 + " " + (cy - hb * .4) + "Z"; olho = [x0 + 12, cy - 2];
      nad = "<path d='M" + (x0 + 20) + " " + (cy - hb + 2) + " Q" + (x0 + 70) + " " + (cy - hb - 14) + " " + (xe - 6) + " " + (cy - 6) + " L" + (x0 + 30) + " " + (cy - hb + 6) + "Z' " + F + "/>"; }
    else{
      var bico = d.f === "bicuda" ? 10 : d.f === "garoupa" ? -2 : 0, boca = d.f === "garoupa" ? hb * .35 : hb * .15;
      corpo = "M" + (x0 - bico) + " " + (cy + boca * .3) + " Q" + (x0 + L * .18) + " " + (cy - hb * 1.08) + " " + (x0 + L * .45) + " " + (cy - hb) + " Q" + (x0 + L * .7) + " " + (cy - hb * .8) + " " + xe + " " + (cy - hb * .22) + " L" + xe + " " + (cy + hb * .22) + " Q" + (x0 + L * .65) + " " + (cy + hb * .9) + " " + (x0 + L * .4) + " " + (cy + hb) + " Q" + (x0 + L * .12) + " " + (cy + hb) + " " + (x0 - bico) + " " + (cy + boca * .3) + "Z";
      if(d.f === "garoupa") olho = [x0 + 18, cy - hb * .42];
      if(d.f === "bagre") olho = [x0 + 14, cy - hb * .2];
    }
    if(d.f !== "dourado" && d.f !== "galo"){
      var tall = d.f === "alto" || d.f === "garoupa";
      nad = "<path d='M" + (x0 + L * .32) + " " + (cy - hb * .92) + " Q" + (x0 + L * .38) + " " + (cy - hb - (tall ? 16 : 12)) + " " + (x0 + L * .5) + " " + (cy - hb * .96) + "Z' " + F + "/>" +
        "<path d='M" + (x0 + L * .52) + " " + (cy - hb * .92) + " Q" + (x0 + L * .58) + " " + (cy - hb - 10) + " " + (x0 + L * .7) + " " + (cy - hb * .65) + "Z' " + F + "/>" +
        "<path d='M" + (x0 + L * .5) + " " + (cy + hb * .9) + " Q" + (x0 + L * .58) + " " + (cy + hb + 9) + " " + (x0 + L * .66) + " " + (cy + hb * .7) + "Z' " + F + "/>";
    }else if(d.f === "galo"){ nad = "<path d='M" + (x0 + 40) + " " + (cy - hb * .95) + " Q" + (x0 + 60) + " " + (cy - hb - 18) + " " + (x0 + 70) + " " + (cy - hb * .85) + "Z' " + F + "/>"; }
    rabo = raboDe(xe - 2, cy, d.f === "atum" ? 26 : 22);
    if(d.f === "atum") nad += "<path d='M" + (xe - 30) + " " + (cy - 10) + " l4 -5 l4 4 l4 -5 l4 4 l4 -5' fill='none' stroke='" + d.n + "' stroke-width='2'/>";
    /* nadadeira peitoral */
    extra += "<path d='M" + (olho[0] + 14) + " " + (cy + 4) + " Q" + (olho[0] + 30) + " " + (cy + 2) + " " + (olho[0] + 26) + " " + (cy + 12) + "Z' fill='" + clr(nc, .2) + "' stroke='" + OL + "' stroke-width='1.2' opacity='.9'/>";
    extra += "<path d='M" + (olho[0] + 10) + " " + (cy - hb * .6) + " Q" + (olho[0] + 16) + " " + cy + " " + (olho[0] + 10) + " " + (cy + hb * .6) + "' fill='none' stroke='" + esc(d.c, .6) + "' stroke-width='1.4' opacity='.7'/>";
    if(d.m.indexOf("barbilho") >= 0) extra += "<path d='M" + (x0 + 4) + " " + (cy + 6) + " q-2 8 -6 10' stroke='" + OL + "' stroke-width='1.4' fill='none'/>";
    if(d.m.indexOf("barbilhos") >= 0) extra += "<path d='M" + (x0 + 2) + " " + (cy + 4) + " q-10 6 -14 18 M" + (x0 + 4) + " " + (cy + 6) + " q-6 8 -6 20 M" + (x0 + 2) + " " + (cy - 2) + " q-12 -2 -18 6' stroke='" + OL + "' stroke-width='1.4' fill='none'/>";
  }
  else if(d.f === "fita" || d.f === "agulha"){
    var hb2 = d.f === "fita" ? 8 : 6, xe2 = x0 + L * .95;
    corpo = "M" + (x0 + (d.f === "agulha" ? 18 : 0)) + " " + cy + " Q" + (x0 + 30) + " " + (cy - hb2) + " " + (x0 + 70) + " " + (cy - hb2) + " L" + (xe2 - 10) + " " + (cy - 3) + " L" + xe2 + " " + cy + " L" + (xe2 - 10) + " " + (cy + 3) + " L" + (x0 + 70) + " " + (cy + hb2) + " Q" + (x0 + 30) + " " + (cy + hb2) + " " + (x0 + (d.f === "agulha" ? 18 : 0)) + " " + cy + "Z";
    olho = [x0 + (d.f === "agulha" ? 26 : 10), cy - 1.5];
    if(d.f === "agulha"){ depoisCorpo = "<path d='M" + (x0 + 19) + " " + (cy - 1) + " L" + (x0 - 10) + " " + cy + " L" + (x0 + 19) + " " + (cy + 2) + "Z' fill='" + d.c + "' stroke='" + OL + "' stroke-width='1.2'/>"; rabo = raboDe(xe2 - 4, cy, 12); }
    else nad = "<path d='M" + (x0 + 14) + " " + (cy - hb2 + 1) + " Q" + (x0 + 90) + " " + (cy - hb2 - 6) + " " + (xe2 - 8) + " " + (cy - 3) + "' fill='none' stroke='" + d.n + "' stroke-width='3'/>";
  }
  else if(d.f === "chato"){
    corpo = "M" + (x0 + 6) + " " + cy + " Q" + (x0 + 20) + " " + (cy - 30) + " " + (x0 + 70) + " " + (cy - 32) + " Q" + (x0 + 112) + " " + (cy - 26) + " " + (x0 + 124) + " " + cy + " Q" + (x0 + 112) + " " + (cy + 26) + " " + (x0 + 70) + " " + (cy + 32) + " Q" + (x0 + 20) + " " + (cy + 30) + " " + (x0 + 6) + " " + cy + "Z";
    nad = "<path d='M" + (x0 + 14) + " " + (cy - 18) + " Q" + (x0 + 70) + " " + (cy - 50) + " " + (x0 + 120) + " " + (cy - 10) + " Q" + (x0 + 70) + " " + (cy - 36) + " " + (x0 + 14) + " " + (cy - 18) + "Z M" + (x0 + 18) + " " + (cy + 20) + " Q" + (x0 + 70) + " " + (cy + 50) + " " + (x0 + 120) + " " + (cy + 10) + " Q" + (x0 + 70) + " " + (cy + 36) + " " + (x0 + 18) + " " + (cy + 20) + "Z' " + F + "/>";
    rabo = raboDe(x0 + 122, cy, 22); olho = [x0 + 22, cy - 10]; extra = "<circle cx='" + (x0 + 26) + "' cy='" + (cy - 2) + "' r='3.4' fill='#fff' stroke='" + OL + "' stroke-width='1'/><circle cx='" + (x0 + 26) + "' cy='" + (cy - 2) + "' r='1.6' fill='" + OL + "'/>";
  }
  else if(d.f === "baiacu"){
    corpo = "M" + (x0 + 10) + " " + cy + " Q" + (x0 + 14) + " " + (cy - 36) + " " + (x0 + 60) + " " + (cy - 36) + " Q" + (x0 + 108) + " " + (cy - 30) + " " + (x0 + 112) + " " + cy + " Q" + (x0 + 108) + " " + (cy + 34) + " " + (x0 + 60) + " " + (cy + 38) + " Q" + (x0 + 14) + " " + (cy + 36) + " " + (x0 + 10) + " " + cy + "Z";
    rabo = raboDe(x0 + 108, cy, 20); olho = [x0 + 34, cy - 14];
    nad = "<path d='M" + (x0 + 84) + " " + (cy - 30) + " q8 -10 14 -2Z M" + (x0 + 84) + " " + (cy + 30) + " q8 10 14 2Z' " + F + "/>";
  }
  else if(d.f === "cacao"){
    var xe3 = x0 + L * .78;
    corpo = "M" + (x0 - 6) + " " + (cy + 2) + " Q" + (x0 + 10) + " " + (cy - 16) + " " + (x0 + 60) + " " + (cy - 15) + " Q" + (x0 + 100) + " " + (cy - 12) + " " + xe3 + " " + (cy - 4) + " L" + xe3 + " " + (cy + 4) + " Q" + (x0 + 90) + " " + (cy + 14) + " " + (x0 + 50) + " " + (cy + 14) + " Q" + (x0 + 10) + " " + (cy + 13) + " " + (x0 - 6) + " " + (cy + 2) + "Z";
    nad = "<path d='M" + (x0 + 46) + " " + (cy - 14) + " L" + (x0 + 58) + " " + (cy - 38) + " L" + (x0 + 70) + " " + (cy - 14) + "Z M" + (x0 + 40) + " " + (cy + 12) + " L" + (x0 + 30) + " " + (cy + 30) + " L" + (x0 + 56) + " " + (cy + 13) + "Z' " + F + "/>";
    rabo = "<path d='M" + (xe3 - 2) + " " + cy + " L" + (xe3 + 34) + " " + (cy - 30) + " Q" + (xe3 + 20) + " " + cy + " " + (xe3 + 24) + " " + (cy + 16) + "Z' " + F + "/>";
    olho = [x0 + 10, cy - 4]; extra = "<path d='M" + (x0 + 22) + " " + (cy - 6) + " v10 M" + (x0 + 26) + " " + (cy - 6) + " v10 M" + (x0 + 30) + " " + (cy - 6) + " v10' stroke='" + OL + "' stroke-width='1' opacity='.5'/>";
  }
  else if(d.f === "lula"){
    corpo = "M" + (x0 + 20) + " " + cy + " Q" + (x0 + 40) + " " + (cy - 16) + " " + (x0 + 110) + " " + (cy - 12) + " L" + (x0 + 140) + " " + cy + " L" + (x0 + 110) + " " + (cy + 12) + " Q" + (x0 + 40) + " " + (cy + 16) + " " + (x0 + 20) + " " + cy + "Z";
    nad = "<path d='M" + (x0 + 112) + " " + (cy - 12) + " L" + (x0 + 146) + " " + (cy - 24) + " L" + (x0 + 140) + " " + cy + " L" + (x0 + 146) + " " + (cy + 24) + " L" + (x0 + 112) + " " + (cy + 12) + "Z' " + F + "/>";
    var t = ""; for(var i=0;i<6;i++) t += "M" + (x0 + 22) + " " + (cy - 6 + i * 2.4) + " Q" + (x0 - 2) + " " + (cy - 14 + i * 6) + " " + (x0 - 18) + " " + (cy - 18 + i * 7.5) + " ";
    depoisCorpo = "<path d='" + t + "' fill='none' stroke='" + esc(d.c, .8) + "' stroke-width='3' stroke-linecap='round'/>"; olho = [x0 + 30, cy - 4];
    extra = ""; for(var j=0;j<14;j++) extra += "<circle cx='" + (x0 + 40 + (j * 37) % 90) + "' cy='" + (cy - 8 + (j * 13) % 16) + "' r='1.6' fill='" + esc(d.c, .7) + "' opacity='.7'/>";
  }
  else if(d.f === "polvo"){
    corpo = "M" + (x0 + 70) + " " + (cy - 40) + " Q" + (x0 + 104) + " " + (cy - 40) + " " + (x0 + 104) + " " + (cy - 10) + " Q" + (x0 + 104) + " " + (cy + 6) + " " + (x0 + 70) + " " + (cy + 8) + " Q" + (x0 + 36) + " " + (cy + 6) + " " + (x0 + 36) + " " + (cy - 10) + " Q" + (x0 + 36) + " " + (cy - 40) + " " + (x0 + 70) + " " + (cy - 40) + "Z";
    var b = ""; for(var k=0;k<6;k++){ var xs = x0 + 44 + k * 10; b += "M" + xs + " " + (cy + 4) + " Q" + (xs - 20 + k * 8) + " " + (cy + 30) + " " + (xs - 30 + k * 12) + " " + (cy + 44) + " "; }
    depoisCorpo = "<path d='" + b + "' fill='none' stroke='" + OL + "' stroke-width='9' stroke-linecap='round'/><path d='" + b + "' fill='none' stroke='" + d.c + "' stroke-width='6.4' stroke-linecap='round'/>";
    olho = [x0 + 58, cy - 8]; extra = "<circle cx='" + (x0 + 82) + "' cy='" + (cy - 8) + "' r='3' fill='#fff' stroke='" + OL + "' stroke-width='1'/><circle cx='" + (x0 + 82) + "' cy='" + (cy - 8) + "' r='1.5' fill='" + OL + "'/>";
  }
  else if(d.f === "siri"){
    corpo = "M" + (x0 + 30) + " " + cy + " L" + (x0 + 74) + " " + (cy - 18) + " L" + (x0 + 118) + " " + cy + " Q" + (x0 + 110) + " " + (cy + 22) + " " + (x0 + 74) + " " + (cy + 22) + " Q" + (x0 + 38) + " " + (cy + 22) + " " + (x0 + 30) + " " + cy + "Z";
    var pt = "";
    [[-1,0],[1,0]].forEach(function(s){ for(var q=0;q<3;q++){ var xa = x0 + 74 + s[0] * (20 + q * 12); pt += "M" + xa + " " + (cy + 14) + " l" + (s[0] * 14) + " 16 "; } });
    depoisCorpo = "<path d='" + pt + "' stroke='" + OL + "' stroke-width='5' stroke-linecap='round'/><path d='" + pt + "' stroke='" + d.n + "' stroke-width='3' stroke-linecap='round'/>" +
      "<path d='M" + (x0 + 40) + " " + (cy - 2) + " Q" + (x0 + 18) + " " + (cy - 14) + " " + (x0 + 14) + " " + (cy - 30) + " M" + (x0 + 108) + " " + (cy - 2) + " Q" + (x0 + 130) + " " + (cy - 14) + " " + (x0 + 134) + " " + (cy - 30) + "' stroke='" + OL + "' stroke-width='6' fill='none' stroke-linecap='round'/><path d='M" + (x0 + 40) + " " + (cy - 2) + " Q" + (x0 + 18) + " " + (cy - 14) + " " + (x0 + 14) + " " + (cy - 30) + " M" + (x0 + 108) + " " + (cy - 2) + " Q" + (x0 + 130) + " " + (cy - 14) + " " + (x0 + 134) + " " + (cy - 30) + "' stroke='" + d.n + "' stroke-width='3.6' fill='none' stroke-linecap='round'/>" +
      "<path d='M" + (x0 + 8) + " " + (cy - 38) + " l8 10 l6 -12Z M" + (x0 + 140) + " " + (cy - 38) + " l-8 10 l-6 -12Z' fill='" + d.n + "' stroke='" + OL + "' stroke-width='1.4'/>";
    olho = [x0 + 66, cy - 12]; extra = "<circle cx='" + (x0 + 82) + "' cy='" + (cy - 12) + "' r='2.2' fill='" + OL + "'/>";
  }
  /* marcas do corpo (dentro do corpo, cortadas pelo contorno) */
  var mk = "", cc = esc(d.c, .55);
  d.m.forEach(function(m){
    if(m === "linha") mk += "<path d='M" + (x0 + 14) + " " + (cy - 2) + " Q" + (x0 + 70) + " " + (cy - 8) + " " + (x0 + 128) + " " + (cy - 1) + "' stroke='#1d2226' stroke-width='2.4' fill='none'/>";
    if(m === "obliquas" || m === "barrasFracas") for(var i=0;i<9;i++) mk += "<path d='M" + (x0 + 30 + i * 11) + " " + (cy - 30) + " l-8 " + (m === "obliquas" ? 26 : 34) + "' stroke='" + cc + "' stroke-width='" + (m === "obliquas" ? 1.6 : 3) + "' opacity='.45'/>";
    if(m === "barras5") for(var j=0;j<5;j++) mk += "<path d='M" + (x0 + 34 + j * 18) + " " + (cy - 30) + " l-6 28' stroke='" + cc + "' stroke-width='5' opacity='.55'/>";
    if(m === "barrasV") for(var k=0;k<6;k++) mk += "<path d='M" + (x0 + 24 + k * 15) + " " + (cy - 60) + " v120' stroke='#2a2e30' stroke-width='5.4' opacity='.75'/>";
    if(m === "listrasH") for(var l=0;l<4;l++) mk += "<path d='M" + (x0 + 10) + " " + (cy - 14 + l * 6) + " L" + (x0 + 130) + " " + (cy - 12 + l * 6) + "' stroke='" + cc + "' stroke-width='1.6' opacity='.5'/>";
    if(m === "listrasDouradas") for(var l2=0;l2<5;l2++) mk += "<path d='M" + (x0 + 10) + " " + (cy - 16 + l2 * 7) + " L" + (x0 + 130) + " " + (cy - 12 + l2 * 7) + "' stroke='#d6b64e' stroke-width='1.6' opacity='.75'/>";
    if(m === "manchaRabo") mk += "<ellipse cx='" + (x0 + 112) + "' cy='" + cy + "' rx='6' ry='9' fill='#141618'/>";
    if(m === "manchaOperculo") mk += "<ellipse cx='" + (x0 + 30) + "' cy='" + (cy - 10) + "' rx='3.4' ry='4.4' fill='#141618'/>";
    if(m === "opercDourado") mk += "<ellipse cx='" + (x0 + 28) + "' cy='" + (cy - 4) + "' rx='5' ry='6' fill='#e0b84a' opacity='.8'/>";
    if(m === "manchaPeitoral") mk += "<ellipse cx='" + (x0 + 40) + "' cy='" + (cy + 4) + "' rx='3.4' ry='4.2' fill='#141618'/>";
    if(m === "pintasDouradas") for(var s=0;s<14;s++) mk += "<ellipse cx='" + (x0 + 30 + (s * 29) % 95) + "' cy='" + (cy - 10 + (s * 11) % 18) + "' rx='3.6' ry='2.4' fill='#e4be4c'/>";
    if(m === "pintasAzuis") for(var s2=0;s2<16;s2++) mk += "<circle cx='" + (x0 + 26 + (s2 * 31) % 100) + "' cy='" + (cy - 14 + (s2 * 13) % 24) + "' r='1.8' fill='#2b6fc0'/>";
    if(m === "pintasEscuras") for(var s3=0;s3<16;s3++) mk += "<circle cx='" + (x0 + 24 + (s3 * 23) % 80) + "' cy='" + (cy - 26 + (s3 * 17) % 26) + "' r='3.2' fill='#3c3a28' opacity='.7'/>";
    if(m === "ocelos") for(var s4=0;s4<5;s4++) mk += "<circle cx='" + (x0 + 46 + (s4 * 27) % 64) + "' cy='" + (cy - 14 + (s4 * 19) % 28) + "' r='4.4' fill='#3e3226' stroke='#d8c7a8' stroke-width='1.4'/>";
    if(m === "manchasClaras") for(var s5=0;s5<14;s5++) mk += "<ellipse cx='" + (x0 + 24 + (s5 * 31) % 96) + "' cy='" + (cy - 20 + (s5 * 17) % 38) + "' rx='5' ry='3.6' fill='#d9c5a6' opacity='.7'/>";
    if(m === "manchasEscuras" || m === "mosqueado") for(var s6=0;s6<14;s6++) mk += "<ellipse cx='" + (x0 + 24 + (s6 * 31) % 96) + "' cy='" + (cy - 18 + (s6 * 17) % 34) + "' rx='5.4' ry='4' fill='#2e2a20' opacity='.45'/>";
    if(m === "faixaAmarela" || m === "faixaAmbar") mk += "<path d='M" + (x0 + 6) + " " + (cy - 3) + " Q" + (x0 + 70) + " " + (cy - 8) + " " + (x0 + 128) + " " + (cy - 1) + "' stroke='" + (m === "faixaAmarela" ? "#e8c23e" : "#c99a3d") + "' stroke-width='5' fill='none' opacity='.85'/>";
    if(m === "faixaOlho") mk += "<path d='M" + (x0 + 30) + " " + (cy - 30) + " L" + (x0 + 6) + " " + (cy + 4) + "' stroke='#2b261c' stroke-width='5' opacity='.7'/>";
    if(m === "ondasDorso") for(var w=0;w<6;w++) mk += "<path d='M" + (x0 + 50 + w * 10) + " " + (cy - 24) + " q4 6 0 12 q-4 6 0 12' stroke='#16263c' stroke-width='2' fill='none'/>";
    if(m === "salema") mk += "<path d='M" + x0 + " " + (cy - 16) + " L" + (x0 + 130) + " " + (cy - 12) + " M" + x0 + " " + (cy - 6) + " L" + (x0 + 130) + " " + (cy - 4) + " M" + x0 + " " + (cy + 4) + " L" + (x0 + 130) + " " + (cy + 4) + " M" + x0 + " " + (cy + 14) + " L" + (x0 + 130) + " " + (cy + 12) + "' stroke='#3a6fb0' stroke-width='2.4'/><path d='M" + (x0 + 12) + " " + (cy - 40) + " v80 M" + (x0 + 30) + " " + (cy - 40) + " v80' stroke='#141618' stroke-width='5'/>";
    if(m === "escamasRabo") mk += "<path d='M" + (x0 + 96) + " " + (cy - 1) + " L" + (x0 + 122) + " " + (cy - 1) + "' stroke='" + esc(d.c, .6) + "' stroke-width='3' stroke-dasharray='3 2'/>";
  });
  defs = defs.replace("%CORPO%", "<path d='" + corpo + "'/>");
  o += nad + rabo + depoisCorpo;
  o += "<path d='" + corpo + "' fill='url(#" + id + "c)' stroke='" + OL + "' stroke-width='1.9' stroke-linejoin='round'/>";
  o += "<g clip-path='url(#" + id + "k)'>" + mk + "<path d='M" + (x0) + " " + (cy - 40) + " Q" + (x0 + 80) + " " + (cy - 46) + " " + (x0 + 150) + " " + (cy - 24) + "' stroke='#fff' stroke-width='3' fill='none' opacity='.18'/></g>";
  o += extra;
  if(d.f !== "siri" && d.f !== "polvo" && d.f !== "chato") o += "<circle cx='" + olho[0] + "' cy='" + olho[1] + "' r='4.4' fill='#fff' stroke='" + OL + "' stroke-width='1.2'/><circle cx='" + (olho[0] - .6) + "' cy='" + olho[1] + "' r='2.3' fill='" + OL + "'/><circle cx='" + (olho[0] + .6) + "' cy='" + (olho[1] - 1.2) + "' r='.9' fill='#fff'/>";
  return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='-6 0 206 112' class='peixe-svg'><defs>" + defs + "</defs><g transform='translate(" + (d.f === "polvo" || d.f === "siri" ? 0 : 6) + " 0)'>" + o + "</g></svg>";
}

var porId = {};
P.forEach(function(p){ porId[p.id] = p; });
function nrm(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\(.*?\)/g, "").trim(); }
var porNome = {};
P.forEach(function(p){
  porNome[nrm(p.nome)] = p;
  (p.outros || "").split(",").forEach(function(o){ if(o.trim()) porNome[nrm(o)] = p; });
});
/* aceita nomes antigos/variantes ("Betara (papa-terra)", "Xerelete / Xaréu", "Marimbá / Sargo", "Enchova") */
var EXTRA = { "betara / papa-terra": "betara", "papa-terra": "betara", "xerelete / xareu": "xerelete", "xareu": "xerelete", "marimba / sargo": "marimba", "parati / tainha": "tainha", "enchova": "anchova", "olho de boi": "olhodeboi", "peixe galo": "peixegalo", "robalo-flecha": "robalo", "robalo-peva": "robalo" };
function achar(nome, pid){
  if(pid && porId[pid]) return porId[pid];
  var n = nrm(nome);
  if(porNome[n]) return porNome[n];
  if(EXTRA[n]) return porId[EXTRA[n]];
  var cru = String(nome || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  if(EXTRA[cru]) return porId[EXTRA[cru]];
  return null;
}
var cacheDes = {};
window.CFPeixes = {
  lista: P, porId: porId, HAB: H, RAR: RAR, achar: achar,
  /* foto padronizada do peixe (sem fundo, cabeça para a esquerda); se faltar, usa o desenho */
  desenho: function(id){
    var p = porId[id]; if(!p) return "";
    var f = window.CFPeixesFotos && CFPeixesFotos[id];
    return f ? "<img class='peixe-svg peixe-foto' src='" + f + "' alt='" + p.nome + "' draggable='false'>" : desenho(p);
  },
  credito: function(id){ var c = window.CFPeixesCreditos && CFPeixesCreditos[id]; return c || null; },
  /* mais espécies (peixes_mais.js) e informações extras de cada uma (meses, cozinha, grupo, parecidos, regras) */
  mais: function(novos, info){
    (novos || []).forEach(function(p){
      if(porId[p.id]) return;
      P.push(p); porId[p.id] = p; porNome[nrm(p.nome)] = p;
      (p.outros || "").split(",").forEach(function(o){ if(o.trim()) porNome[nrm(o)] = p; });
    });
    Object.keys(info || {}).forEach(function(id){
      var p = porId[id], x = info[id]; if(!p) return;
      for(var k in x){
        if(k === "apelidos"){ p.outros = (p.outros ? p.outros + ", " : "") + x[k]; x[k].split(",").forEach(function(o){ if(o.trim()) porNome[nrm(o)] = p; }); }
        else p[k] = x[k];
      }
    });
  }
};
})();
