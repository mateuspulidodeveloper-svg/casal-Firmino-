/* ===== Ubatuba de pescador: fala caiçara, temporadas, mar e vento, cozinha, respeito ao mar e conquistas locais ===== */
var Caicara = (function(){
  var DIA = 864e5;
  var MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var BRACA = 1.8; /* braça de pescador: a abertura dos braços, perto de 1,8 m */

  /* ---------- 2. dicionário caiçara ---------- */
  var DIC = [
    ["Braça", "Medida de pescador: a abertura dos dois braços, perto de 1,8 m. \"Tá dando cinco braças\" quer dizer uns 9 metros de fundo."],
    ["Caiçara", "Morador tradicional do litoral entre o Rio, São Paulo e o Paraná, que vive da pesca, da roça e do mar. Ubatuba é terra caiçara."],
    ["Canoa de voga", "Canoa caiçara feita de um tronco só, tocada a remo. Ainda se vê nas praias do norte de Ubatuba."],
    ["Cardume", "Grupo grande de peixes nadando junto. Na tainha, o cardume grande também é chamado de manta."],
    ["Cerco", "Armadilha fixa de rede armada no mar, perto do costão. O peixe entra e não acha a saída. É uma pesca tradicional do litoral norte."],
    ["Corrupto", "Bichinho que vive enterrado na areia da maré baixa. Isca boa para betara, corvina e pampo."],
    ["Enchente", "Maré subindo. \"Maré enchendo, peixe comendo\", dizem os antigos."],
    ["Espinhel", "Linha comprida com vários anzóis pendurados, deixada no fundo ou à deriva."],
    ["Estofo", "Parada da maré na virada, quando a água quase não corre. Muita gente pesca nessa hora e logo depois."],
    ["Ferrar", "Dar o puxão para cravar o anzol na boca do peixe."],
    ["Lanço", "Cada vez que se cerca o peixe com a rede e se puxa. \"Lanço de tainha\" é o cerco do cardume na praia."],
    ["Linha de mão", "Pesca sem vara: a linha fica enrolada num carretel de mão ou numa garrafa. Muito usada no costão e na canoa."],
    ["Manta", "Cardume grande de tainha, que escurece a água quando passa."],
    ["Mar grosso", "Mar agitado, de onda grande. Bom para alguns peixes de praia, perigoso no costão."],
    ["Maré de lua", "Maré grande, da lua cheia e da lua nova: sobe e desce mais e a água corre forte."],
    ["Maré morta", "Maré pequena, do quarto crescente e do quarto minguante: a água mexe pouco."],
    ["Parati", "Tainha jovem. Anda em cardume na beira, nos canais e na boca dos rios."],
    ["Pesqueiro", "Ponto bom de pesca que o pescador conhece e, muitas vezes, guarda em segredo."],
    ["Picaré", "Rede pequena puxada por duas pessoas na beira da praia, para pegar camarão e isca."],
    ["Puçá", "Rede em forma de saco, presa num aro com cabo. Serve para siri, camarão e para tirar o peixe da água."],
    ["Rebojo", "Água que gira ou volta contra a corrente, atrás de pedras e pontas. Lugar onde o peixe espera comida."],
    ["Ressaca", "Mar muito forte, que sobe na areia e bate alto no costão. Dia de não pescar na pedra."],
    ["Rodada", "Pescar deixando a isca descer com a correnteza, sem chumbo ou com pouco chumbo."],
    ["Tarrafa", "Rede redonda com chumbo na borda, jogada aberta sobre o cardume."],
    ["Terral", "Vento que sopra da terra para o mar, geralmente de madrugada. Deixa o mar liso na beira."],
    ["Vala", "Parte mais funda da praia, entre bancos de areia. É por onde o peixe anda e onde a água volta para o mar."],
    ["Vazante", "Maré descendo."],
    ["Vigia", "Pescador que fica no alto do morro ou do costão olhando o mar e avisa quando a tainha chega, para a turma armar o lanço."],
    ["Viração", "Vento que vem do mar para a terra, de tarde, nos dias quentes."],
    ["Zangarilho", "Isca artificial de lula, com uma coroa de agulhas sem farpa. Usada à noite, perto da luz."]
  ];

  /* ---------- 1. nomes que o pescador usa (somados aos que a ficha já tem) ---------- */
  var APELIDOS = { anchova: "enchova", corcoroca: "cocoroca", lula: "calamar", tainha: "tainhota (a média)", pescada: "pescadinha", espada: "peixe-espada", parati: "tainha pequena" };

  /* ---------- 5, 6, 8. temporadas e festas ---------- */
  var TEMP = [
    { id: "tainha", nome: "Temporada da tainha", ini: [5, 1], fim: [7, 31], peixes: ["tainha", "parati"], cor: "#7fb6d9",
      txt: "Com o frio, os cardumes de tainha sobem do Sul para desovar e passam pela costa de Ubatuba. É a época do vigia no morro e do lanço de praia.",
      itens: ["A tainha costuma chegar logo depois de uma frente fria, com vento sul e água mais fria.",
        "O vigia, lá no alto, vê a manta escurecendo a água e avisa a turma da praia.",
        "Na beira, o parati e a tainha pegam na boca de rio e no canal, com isca de pão, massa ou camarão.",
        "Tamanho mínimo e licença valem também na temporada. Veja \"Pesca legal\"."] },
    { id: "lula", nome: "Temporada da lula", ini: [12, 1], fim: [3, 31], peixes: ["lula"], cor: "#c7a6ff",
      txt: "No verão a lula se junta perto da costa para desovar. Pesca de noite, com luz na água e zangarilho.",
      itens: ["Melhor em noite escura, sem lua: a luz do barco ou do píer junta a lula.",
        "Use zangarilho pequeno, com linha fina e movimentos curtos, subindo e descendo.",
        "A lula solta tinta quando sai da água: puxe para o lado de fora do barco.",
        "Frite rapidinho, 1 a 2 minutos, para não ficar borrachuda."] }
  ];
  var FESTAS = [
    { id: "saopedro", nome: "Dia de São Pedro, o Dia do Pescador", m: 6, d: 29,
      txt: "São Pedro é o padroeiro dos pescadores e 29 de junho é o Dia do Pescador. Em Ubatuba tem festa de São Pedro Pescador, com procissão de barcos enfeitados no mar. Confira a programação do ano com a prefeitura." }
  ];

  /* ---------- 10. ventos de Ubatuba ---------- */
  var VENTOS = [
    { k: "sul", dirs: ["S", "SSW", "SW", "SSE"], nome: "Vento sul (frente fria)", cor: "#7fb6d9",
      txt: "Chega com a frente fria: o céu fecha, a temperatura cai e o mar vira. Antes da frente o peixe costuma comer bem; depois, o mar fica grosso por um ou dois dias.",
      dica: "Saia do costão quando o vento virar para o sul. No inverno, é ele que traz a tainha." },
    { k: "ne", dirs: ["NE", "ENE", "NNE"], nome: "Nordeste", cor: "#f2c45a",
      txt: "O vento do tempo bom no verão. De manhã é fraco; à tarde fica firme e encrespa o mar.",
      dica: "Pesque cedo. À tarde, procure praias e costões protegidos do nordeste." },
    { k: "leste", dirs: ["E", "ESE", "SE"], nome: "Leste e sudeste", cor: "#5fd6c2",
      txt: "Vento do mar. Traz ondulação para dentro das enseadas e pode sujar a água nas praias abertas.",
      dica: "Bom para praia de tombo com isca de fundo; atenção à onda no costão." },
    { k: "terral", dirs: ["N", "NNW", "NW", "WNW", "W", "WSW"], nome: "Terral (vento da terra)", cor: "#9ff5e4",
      txt: "Sopra da serra para o mar, geralmente de madrugada e cedo. Deixa a beira lisa e a água clara.",
      dica: "Hora boa para costão, píer e canoa. Cuidado: de barco, o terral empurra para fora." }
  ];
  function ventoDe(dir){ var d = String(dir || "").split(" ")[0]; return VENTOS.filter(function(v){ return v.dirs.indexOf(d) >= 0; })[0] || null; }

  /* ---------- 11. o que os antigos dizem x o que o mar mostra hoje ---------- */
  function condAgora(){ try{ return CFPrev.conditions(Date.now()) || {}; }catch(e){ return {}; } }
  function mareDeLua(cd){ return /Nova|Cheia/.test(cd.lua || ""); }
  function mareMorta(cd){ return /Quarto/.test(cd.lua || ""); }
  var DITOS = [
    { d: "Maré enchendo, peixe comendo.", ver: function(cd){ var m = cd.mare; if(!m) return ""; return m === "enchente" ? "Agora a maré está enchendo." : m === "vazante" ? "Agora a maré está vazando; a próxima enchente vem depois da seca." : m === "preamar" ? "Agora é maré cheia, perto da virada." : "Agora é maré seca, perto da virada."; } },
    { d: "Na virada da maré o peixe pega.", ver: function(){ var M = []; try{ M = CFPrev.mares() || []; }catch(e){} var p = M.filter(function(m){ return m.t > Date.now(); })[0]; if(!p) return ""; var h = new Date(p.t); return "Próxima virada: " + (p.tipo === "alta" ? "cheia" : "seca") + " às " + h.getHours() + "h" + String(h.getMinutes()).padStart(2, "0") + "."; } },
    { d: "Maré de lua, peixe na beira.", ver: function(cd){ if(!cd.lua) return ""; return mareDeLua(cd) ? "Hoje é " + cd.lua.toLowerCase() + ": maré de lua, a água corre forte." : mareMorta(cd) ? "Hoje é " + cd.lua.toLowerCase() + ": maré morta, a água mexe pouco." : "Hoje é " + cd.lua.toLowerCase() + ": maré média."; } },
    { d: "Vento sul, tainha na praia.", ver: function(cd){ var v = ventoDe(cd.ventoDir); if(!v) return ""; return v.k === "sul" ? "O vento está do sul agora." : "O vento agora é " + v.nome.toLowerCase() + "."; } },
    { d: "Antes da chuva, o peixe come.", ver: function(cd){ if(!isFinite(cd.chuva)) return ""; return cd.chuva >= 60 ? "Chance alta de chuva nas próximas horas (" + Math.round(cd.chuva) + "%)." : "Pouca chance de chuva agora (" + Math.round(cd.chuva) + "%)."; } },
    { d: "Água suja, robalo come.", ver: function(){ return "Veja no mapa, em Água turva, onde o rio sujou o mar."; } },
    { d: "Mar liso de terral, peixe no costão.", ver: function(cd){ var v = ventoDe(cd.ventoDir); return v && v.k === "terral" ? "Agora está soprando terral." : isFinite(cd.onda) ? "Ondas de " + fmtNum(cd.onda, 1) + " m agora." : ""; } }
  ];

  /* ---------- 4. frase do dia, com jeito de pescador ---------- */
  function fraseDia(){
    var cd = condAgora(), n = cd.nota, m = new Date().getMonth() + 1, v = ventoDe(cd.ventoDir), f = [];
    if(v && v.k === "sul" && isFinite(cd.vento) && cd.vento >= 20) f.push("Vento sul entrou: mar virando, cuidado no costão.");
    if(isFinite(cd.onda) && cd.onda >= 2) f.push("Mar grosso hoje: costão é lugar de olhar, não de pescar.");
    if(mareDeLua(cd)) f.push("Maré de lua: a água corre forte, bom pra robalo na virada.");
    if(m >= 5 && m <= 7) f.push("Época de tainha: fica de olho no vigia.");
    if((m === 12 || m <= 3) && /Nova/.test(cd.lua || "")) f.push("Noite escura de verão: dia de lula na luz.");
    if(v && v.k === "terral") f.push("Terral soprando: beira lisa, bom pro costão cedo.");
    if(isFinite(n)) f.push(n >= 75 ? "Hoje o mar tá pra peixe." : n >= 55 ? "Dá pra molhar a linha." : n >= 35 ? "Dia de paciência na pesca." : "Melhor remendar a rede hoje.");
    return f[0] || "Olhe o mar antes de sair de casa.";
  }

  /* ---------- 9. água fria do verão ---------- */
  var RESSURGENCIA = "No verão, quando o nordeste sopra firme por vários dias, a água de baixo, mais fria, sobe perto da costa. Em Ubatuba isso faz a água da praia gelar de repente. O peixe de beira some e vai para o fundo ou para longe; quando o vento para e a água esquenta, ele volta.";

  /* ---------- 13. iscas da região e 14. montagens ---------- */
  var MONT = [
    { id: "praia", nome: "Praia de tombo e vala", peixes: "betara, pampo, corvina", itens: [["linha", "Linha 0,30 a 0,40 mm"], ["gir", "Girador"], ["ramal", "2 anzóis em ramais curtos"], ["isca", "Tatuí ou corrupto"], ["pir", "Chumbada pirâmide"]],
      dica: "Arremesse na vala, depois da primeira onda. A chumbada pirâmide segura no fundo com a correnteza." },
    { id: "costao", nome: "Costão com correnteza", peixes: "sargo, garoupa, badejo, salema", itens: [["linha", "Linha 0,40 a 0,50 mm"], ["oliva", "Chumbada oliva correndo na linha"], ["gir", "Girador"], ["lider", "Líder de 40 a 60 cm"], ["anzol", "Anzol forte"]],
      dica: "A chumbada corre na linha: o peixe pega sem sentir o peso. Chumbada leve enrosca menos na pedra." },
    { id: "robalo", nome: "Robalo no camarão vivo", peixes: "robalo, pescada", itens: [["linha", "Linha 0,30 mm"], ["boia", "Boia anteninha"], ["chumbinho", "Chumbinho"], ["lider", "Líder grosso (o robalo corta)"], ["anzol", "Anzol pelo chifre do camarão"]],
      dica: "Regule a boia para o camarão ficar a meia água. Deixe correr com a maré rente às pedras e ao píer." },
    { id: "lula", nome: "Lula à noite", peixes: "lula", itens: [["linha", "Linha fina, de mão ou vara leve"], ["gir", "Girador pequeno"], ["luz", "Luz na água (lanterna ou bastão)"], ["zang", "Zangarilho"]],
      dica: "Desça perto da luz e dê puxadas curtas. Sentiu peso, recolha sem parar." }
  ];
  function montSvg(m){
    var y = 14, h = "<svg viewBox='0 0 250 " + (40 + m.itens.length * 38) + "' class='cc-mont-svg' aria-hidden='true'><line x1='42' y1='0' x2='42' y2='14' class='cc-l'/>";
    m.itens.forEach(function(it, i){
      var t = it[0], cy = y + 18;
      if(t === "linha"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/>"; }
      else if(t === "gir"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (cy - 6) + "' class='cc-l'/><ellipse cx='42' cy='" + (cy - 2) + "' rx='3.5' ry='5' class='cc-m'/><ellipse cx='42' cy='" + (cy + 7) + "' rx='3.5' ry='5' class='cc-m'/><line x1='42' y1='" + (cy + 12) + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/>"; }
      else if(t === "ramal"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/>" + [8, 24].map(function(o){ return "<path d='M42 " + (y + o) + " l14 4' class='cc-l'/><path d='M56 " + (y + o + 4) + " v6 a4 4 0 0 1 -8 0' class='cc-a'/>"; }).join(""); }
      else if(t === "isca"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/><ellipse cx='56' cy='" + (cy - 2) + "' rx='7' ry='4' class='cc-i'/>"; }
      else if(t === "pir"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (cy - 6) + "' class='cc-l'/><path d='M42 " + (cy - 6) + " l9 18 h-18 z' class='cc-c'/>"; }
      else if(t === "oliva"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/><ellipse cx='42' cy='" + cy + "' rx='5.5' ry='10' class='cc-c'/>"; }
      else if(t === "lider"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l cc-ld'/>"; }
      else if(t === "anzol"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 14) + "' class='cc-l'/><path d='M42 " + (y + 14) + " v12 a7 7 0 0 1 -14 0 l3 -3' class='cc-a'/>"; }
      else if(t === "boia"){ h += "<line x1='42' y1='" + (y - 6) + "' x2='42' y2='" + (y + 2) + "' class='cc-b2'/><path d='M42 " + (y + 2) + " c7 6 7 18 0 24 c-7 -6 -7 -18 0 -24 z' class='cc-b'/><line x1='42' y1='" + (y + 26) + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/>"; }
      else if(t === "chumbinho"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/><circle cx='42' cy='" + cy + "' r='4' class='cc-c'/>"; }
      else if(t === "luz"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 36) + "' class='cc-l'/><circle cx='70' cy='" + cy + "' r='6' class='cc-luz'/><circle cx='70' cy='" + cy + "' r='13' class='cc-luz2'/>"; }
      else if(t === "zang"){ h += "<line x1='42' y1='" + y + "' x2='42' y2='" + (y + 6) + "' class='cc-l'/><rect x='38' y='" + (y + 6) + "' width='8' height='18' rx='4' class='cc-i'/>" + [-6, -3, 0, 3, 6].map(function(o){ return "<path d='M" + (42 + o) + " " + (y + 24) + " q" + (o * .4) + " 6 " + (o * .9) + " 8' class='cc-a'/>"; }).join(""); }
      h += "<text x='" + (t === "luz" ? 86 : 64) + "' y='" + (cy + 4) + "' class='cc-t'>" + esc(it[1]) + "</text>";
      y += 38;
    });
    return h.replace(/<text x='(\d+)'/g, "<text x='$1'") + "</svg>";
  }

  /* ---------- 15. cozinha caiçara ---------- */
  var RECEITAS = [
    { id: "azul", nome: "Azul-marinho", peixes: ["cavala", "robalo", "olhete", "sororoca", "badejo", "garoupa", "corvina", "pescada"],
      txt: "O prato mais caiçara do litoral norte: peixe cozido com banana verde. A banana verde na panela de ferro deixa o caldo azulado, daí o nome.",
      passos: ["Tempere as postas com sal, alho e limão.", "Na panela (de ferro, se tiver), refogue cebola, tomate, pimentão e coentro.", "Ponha bananas-nanicas verdes descascadas e água até cobrir. Cozinhe até a banana amolecer.", "Junte o peixe e cozinhe de 10 a 15 minutos, sem mexer muito.", "Amasse parte da banana com o caldo e um pouco de farinha de mandioca: é o pirão."] },
    { id: "tainharech", nome: "Tainha assada recheada", peixes: ["tainha"],
      txt: "O prato da temporada de inverno, na brasa ou no forno.",
      passos: ["Escame e limpe a tainha, abrindo pelas costas ou pela barriga.", "Tempere por dentro e por fora com sal, limão e alho.", "Recheie com farofa de cebola, tomate, ovo cozido e cheiro-verde.", "Feche com palitos ou costure com linha.", "Asse na brasa ou no forno até a pele dourar (perto de 1 hora, conforme o tamanho)."] },
    { id: "folha", nome: "Peixe na folha de bananeira", peixes: ["pampo", "carapeba", "sargo", "corvina", "betara", "caratinga", "salema"],
      txt: "Jeito antigo de assar o peixe inteiro na brasa, sem grelha.",
      passos: ["Limpe o peixe inteiro e faça uns cortes no lombo.", "Tempere com sal, limão, alho e cebolinha.", "Passe a folha de bananeira rapidinho no fogo para amolecer.", "Enrole o peixe na folha e amarre.", "Deixe na brasa de 20 a 30 minutos, virando uma vez."] },
    { id: "lulafrita", nome: "Lula frita", peixes: ["lula"],
      txt: "Petisco da temporada de verão.",
      passos: ["Limpe a lula (veja em \"Como limpar\") e corte em anéis.", "Tempere com sal e limão.", "Passe na farinha de trigo ou no fubá.", "Frite em óleo bem quente, de 1 a 2 minutos. Mais que isso fica borrachuda."] },
    { id: "miuda", nome: "Peixe miúdo frito", peixes: ["sardinha", "manjuba", "parati", "xerelete", "carapau", "palombeta"],
      txt: "Inteirinho e crocante, de comer com a mão.",
      passos: ["Limpe tirando a barriga (a manjuba pode ir inteira).", "Tempere com sal e limão.", "Passe no fubá.", "Frite em óleo quente até ficar dourado e crocante."] },
    { id: "pirao", nome: "Caldo e pirão de peixe", peixes: ["corvina", "pescada", "badejo", "garoupa", "cavala", "robalo", "olhete"],
      txt: "Aproveita a cabeça e o espinhaço que sobram do filé.",
      passos: ["Cozinhe a cabeça e o espinhaço com cebola, tomate, alho e coentro.", "Coe o caldo e tire as lascas de carne.", "Volte o caldo ao fogo e jogue farinha de mandioca aos poucos, mexendo sempre.", "Quando engrossar, junte as lascas de peixe."] }
  ];

  /* ---------- 16. limpar e guardar ---------- */
  var LIMPAR = [
    { t: "Logo que pegou", p: ["Se vai levar, mate na hora com uma pancada firme na cabeça e corte embaixo das guelras para sangrar: a carne fica mais clara e dura mais.", "Ponha no gelo, na sombra. Peixe no sol ou no balde de água estraga rápido."] },
    { t: "Peixe de escama", p: ["Escame do rabo para a cabeça, com a faca ou uma colher.", "Abra a barriga do ânus até a cabeça e tire as vísceras e as guelras.", "Lave com água do mar ou água limpa e tire a película preta de dentro da barriga."] },
    { t: "Tainha para assar", p: ["Depois de escamar, abra pelas costas, rente à espinha, sem separar as metades.", "Tire as vísceras e lave bem. A ova pode ser guardada à parte."] },
    { t: "Lula", p: ["Puxe a cabeça: as vísceras saem junto.", "Tire de dentro do corpo a pena, que parece um plástico transparente.", "Tire a pele escura, que sai fácil com os dedos.", "Corte os tentáculos logo acima dos olhos e tire o bico duro do meio deles."] },
    { t: "Filé (robalo, pescada, corvina)", p: ["Corte atrás da cabeça até a espinha.", "Corra a faca rente à espinha até o rabo, dos dois lados.", "Tire a pele deitando a faca entre a pele e a carne."] },
    { t: "Bagre, mangangá e outros com ferrão", p: ["Segure com pano grosso e alicate: o ferrão fere e dói muito.", "Corte os ferrões com alicate antes de limpar.", "Se furar: água quente (sem queimar) e procure atendimento."] },
    { t: "Baiacu: não limpe para comer", p: ["O baiacu tem veneno forte na pele, no fígado e nas ovas. Pode matar, mesmo bem limpo.", "Devolva ao mar com cuidado: ele morde."] },
    { t: "Guardar", p: ["Na geladeira: limpo, seco e coberto, até 2 dias.", "No freezer: em saquinhos sem ar, até 3 meses. Escreva a data e o peixe.", "Descongele na geladeira, nunca fora dela."] }
  ];

  /* ---------- 17. áreas protegidas ---------- */
  var AREAS = [
    { n: "Parque Estadual da Ilha Anchieta", t: "Ilha e entorno protegidos. A pesca é proibida na área marcada no mapa em volta da ilha." },
    { n: "Estação Ecológica Tupinambás", t: "Ilhas e ilhotes do litoral norte protegidos pelo ICMBio. Pesca proibida no entorno de cada ilha da estação. Confira o limite oficial antes de ancorar." },
    { n: "Parque Estadual da Serra do Mar, Núcleo Picinguaba", t: "Protege a mata, o mangue, praias e costões do norte de Ubatuba. Dentro do parque valem as regras do plano de manejo: pergunte na base do núcleo." },
    { n: "APA Marinha do Litoral Norte", t: "Cobre o mar de Ubatuba. A pesca amadora é permitida, com licença, tamanho mínimo e cota. Algumas redes e artes são proibidas." }
  ];

  /* ---------- 18. tartaruga ---------- */
  var TARTARUGA = ["Calma: não puxe pela linha. Puxar arranca o anzol por dentro.",
    "Se o anzol está na boca, à vista, e sai fácil, tire com alicate.",
    "Se ela engoliu o anzol, não tente tirar. Corte a linha o mais perto possível da boca.",
    "Para trazer para perto, segure pelas laterais do casco. Nunca pelas nadadeiras ou pela cabeça.",
    "Se estiver enrolada em linha ou rede, corte com cuidado tudo o que prende.",
    "Devolva devagar na água. Se estiver machucada ou fraca, avise o Projeto Tamar, que tem base em Ubatuba, ou a Polícia Ambiental.",
    "Tartaruga marinha é protegida: nunca leve."];

  /* ---------- 20. segurança ---------- */
  var FONES = [["185", "Salvamar (Marinha): emergência no mar"], ["193", "Bombeiros"], ["192", "SAMU"], ["199", "Defesa Civil"], ["190", "Polícia"]];
  var SEG = [
    { t: "Costão", p: ["Nunca pesque sozinho no costão.", "Pedra escura e molhada escorrega: use calçado com solado de borracha.", "Fique de frente para o mar e conte as séries de onda antes de descer.", "Mar grosso ou ressaca: não suba na pedra."] },
    { t: "Barco e canoa", p: ["Colete salva-vidas vestido, não guardado.", "Avise alguém aonde vai e a hora que volta.", "Celular no saco estanque.", "Veja a previsão de vento: o terral empurra para fora e o vento sul vira o mar rápido."] },
    { t: "Raio e calor", p: ["Ouviu trovão, saia da água, do costão e do píer. Vara de pesca atrai raio.", "No verão, água, chapéu e protetor solar."] }
  ];

  /* ---------- 21. medalhas locais, 23. regiões ---------- */
  function regsPesca(){ var L = []; try{ L = listRegs().filter(function(r){ return r.tipo === "pesca"; }); }catch(e){} return L; }
  function horaDe(r, c){ return parseInt(String((c && c.hora) || r.hora || "12").split(":")[0], 10); }
  function mesDe(r){ return +String(r.data || "").slice(5, 7); }
  function regiao(r){
    if(!hasLL(r)) return null;
    if(r.lat > -23.25 || r.lat < -23.70 || r.lon < -45.35 || r.lon > -44.70) return null;
    return r.lon > -45.03 ? "norte" : r.lon > -45.10 ? "centro" : "sul";
  }
  var REG = { norte: "Norte (do Félix a Picinguaba)", centro: "Centro (Perequê-Açu, Centro, Itaguá, Tenório)", sul: "Sul (do Saco da Ribeira a Maranduba e Lagoinha)" };
  function regioes(){ var o = {}; regsPesca().forEach(function(r){ var g = regiao(r); if(g) o[g] = (o[g] || 0) + 1; }); return o; }
  function tem(r, pids, fn){ return (r.capturas || []).some(function(c){ var p = pidDe(c); return p && pids.indexOf(p) >= 0 && (!fn || fn(c)); }); }
  var MEDS = [
    { id: "uba_vigia", nome: "Vigia da tainha", txt: "pegar tainha ou parati de maio a julho", fn: function(R){ var n = R.filter(function(r){ var m = mesDe(r); return m >= 5 && m <= 7 && tem(r, ["tainha", "parati"]); }).length; return [n, 1]; } },
    { id: "uba_lula", nome: "Noite da lula", txt: "pegar lula depois das 18h", fn: function(R){ var n = R.filter(function(r){ return tem(r, ["lula"], function(c){ var h = horaDe(r, c); return h >= 18 || h < 5; }); }).length; return [n, 1]; } },
    { id: "uba_maredelua", nome: "Maré de lua", txt: "3 pescarias com peixe na lua cheia ou nova", fn: function(R){ return [R.filter(function(r){ return totalPeixes(r) > 0 && /Nova|Cheia/.test((r.cond || {}).lua || ""); }).length, 3]; } },
    { id: "uba_costao", nome: "Pé no costão", txt: "5 pescarias no costão", fn: function(R){ return [R.filter(function(r){ return r.modo === "costao"; }).length, 5]; } },
    { id: "uba_pier", nome: "Pescador de píer", txt: "5 pescarias no píer", fn: function(R){ return [R.filter(function(r){ return r.modo === "pier"; }).length, 5]; } },
    { id: "uba_foz", nome: "Boca de rio", txt: "3 pescarias em rio ou canal", fn: function(R){ return [R.filter(function(r){ return r.modo === "rio"; }).length, 3]; } },
    { id: "uba_regioes", nome: "Os três cantos de Ubatuba", txt: "pescar no norte, no centro e no sul", fn: function(){ return [Object.keys(regioes()).length, 3]; } },
    { id: "uba_saopedro", nome: "Dia do Pescador", txt: "pescar em 29 de junho", fn: function(R){ return [R.filter(function(r){ return String(r.data || "").slice(5) === "06-29"; }).length, 1]; } },
    { id: "uba_marlimpo", nome: "Mar limpo", txt: "recolher linha ou lixo em 3 pescarias", fn: function(R){ return [R.filter(function(r){ return r.limpo; }).length, 3]; } }
  ];
  function medalhasLocais(){ var R = regsPesca(); return MEDS.map(function(m){ var v = [0, 1]; try{ v = m.fn(R); }catch(e){} return { m: m, ok: v[0] >= v[1], prog: Math.min(v[0], v[1]) + "/" + v[1] }; }); }

  /* ---------- 25. ano de vocês ---------- */
  function anoAlvo(){ var d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); }
  function anoResumo(ano){
    var R = regsPesca().filter(function(r){ return String(r.data || "").slice(0, 4) === String(ano); });
    if(!R.length) return null;
    var maior = null, locais = {}, luas = {}, esp = {}, peixes = 0;
    R.forEach(function(r){
      var n = totalPeixes(r); peixes += n;
      if(r.local) locais[r.local] = (locais[r.local] || 0) + 1;
      var lu = ((r.cond || {}).lua || "").replace(/^Lua /, ""); if(lu && n) luas[lu] = (luas[lu] || 0) + n;
      (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) esp[p] = 1;
        var val = +c.peso ? +c.peso * 1000 : (+c.tam || 0); if(val && (!maior || val > maior.v)) maior = { v: val, c: c, r: r }; });
    });
    var top = function(o){ return Object.keys(o).sort(function(a, b){ return o[b] - o[a]; })[0] || ""; };
    return { ano: ano, saidas: R.length, peixes: peixes, especies: Object.keys(esp).length, maior: maior, local: top(locais), lua: top(luas) };
  }

  /* ---------- 24. causos ---------- */
  function causos(){ return regsPesca().filter(function(r){ return (r.causo || "").trim(); }).sort(function(a, b){ return String(b.data).localeCompare(String(a.data)); }); }

  /* ---------- datas ---------- */
  function dataEm(ano, md){ return new Date(ano, md[0] - 1, md[1]).getTime(); }
  function janela(T, agora){
    agora = agora || Date.now(); var y = new Date(agora).getFullYear(), cands = [];
    [y - 1, y, y + 1].forEach(function(a){ var i = dataEm(a, T.ini), f = dataEm(T.fim[0] < T.ini[0] ? a + 1 : a, T.fim) + DIA - 1; cands.push([i, f]); });
    var ab = cands.filter(function(c){ return agora >= c[0] && agora <= c[1]; })[0];
    if(ab) return { aberta: true, ini: ab[0], fim: ab[1], resta: Math.ceil((ab[1] - agora) / DIA) };
    var pr = cands.filter(function(c){ return c[0] > agora; })[0];
    return { aberta: false, ini: pr[0], fim: pr[1], falta: Math.ceil((pr[0] - agora) / DIA) };
  }
  function festaProx(F){ var a = new Date(), y = a.getFullYear(), t = new Date(y, F.m - 1, F.d).getTime(); var h0 = new Date(); h0.setHours(0, 0, 0, 0); if(t < h0.getTime()) t = new Date(y + 1, F.m - 1, F.d).getTime(); return { t: t, falta: Math.round((t - h0.getTime()) / DIA) }; }
  function defesosPerto(){
    var out = [], m = new Date().getMonth() + 1, d = new Date().getDate();
    if(typeof LEGAL_ISCAS === "undefined") return out;
    Object.keys(LEGAL_ISCAS).forEach(function(k){ var L = LEGAL_ISCAS[k]; if(!L.meses) return;
      var nome = (CFIscas.lista.filter(function(x){ return x.id === k; })[0] || {}).nome || k;
      if(L.meses.indexOf(m) >= 0) out.push({ k: k, nome: nome, agora: true, L: L });
      else { var prox = m % 12 + 1; if(L.meses[0] === prox && d >= 10) out.push({ k: k, nome: nome, agora: false, L: L, mes: prox }); } });
    return out;
  }

  /* ---------- faixa na tela Hoje ---------- */
  function destaque(){
    var t0 = janela(TEMP[0]), t1 = janela(TEMP[1]), dp = defesosPerto().filter(function(x){ return !x.agora; })[0], fs = festaProx(FESTAS[0]), mz = new Date().getMonth();
    if(dp) return { cor: "#ff9b6b", ic: "calendar", k: "Defeso perto de começar", b: "Defeso do " + dp.nome.toLowerCase() + " em " + MES[dp.mes - 1], e: "Toque para ver as regras", abre: "resp" };
    if(fs.falta <= 20) return { cor: "#f2c45a", ic: "flag", k: fs.falta === 0 ? "Hoje" : "Faltam " + fs.falta + (fs.falta === 1 ? " dia" : " dias"), b: FESTAS[0].nome, e: "Festa de São Pedro Pescador", abre: "temp" };
    var T = [[TEMP[0], t0], [TEMP[1], t1]].filter(function(x){ return x[1].aberta || x[1].falta <= 25; })[0];
    if(T) return { cor: T[0].cor, ic: T[0].id === "lula" ? "moon" : "fish", k: T[1].aberta ? "Temporada aberta" : "Faltam " + T[1].falta + " dias", b: T[0].nome, e: T[1].aberta ? "até " + new Date(T[1].fim).getDate() + " de " + MES[new Date(T[1].fim).getMonth()] : "começa em " + MES[new Date(T[1].ini).getMonth()], abre: "temp" };
    if((mz === 11 && new Date().getDate() >= 15) || mz === 0){ var A = anoResumo(anoAlvo()); if(A) return { cor: "#ffd36a", ic: "trophy", k: "O ano de vocês", b: A.saidas + " pescarias e " + A.peixes + " peixes em " + A.ano, e: "Veja o peixe do ano", abre: "voces" }; }
    return { cor: "#5fd6c2", ic: "chat", k: "Fala de pescador", b: fraseDia(), e: "Ubatuba de pescador", abre: "temp" };
  }
  function faixa(){
    var home = $("screen-home"); if(!home) return;
    var el = $("ccFaixa"), D = destaque();
    if(!el){ el = document.createElement("button"); el.id = "ccFaixa"; el.className = "cc-faixa"; var ref = $("ferFaixa") || $("uiResumo") || home.querySelector(".panel-hero"); if(ref) ref.parentNode.insertBefore(el, ref.nextSibling); else home.insertBefore(el, home.firstChild);
      el.addEventListener("click", function(){ haptic(8); abrir(el.getAttribute("data-abre") || "temp"); }); }
    el.setAttribute("data-abre", D.abre); el.style.setProperty("--c", D.cor);
    el.innerHTML = "<i>" + I(D.ic) + "</i><span><small>" + esc(D.k) + "</small><b>" + esc(D.b) + "</b><em>" + esc(D.e) + "</em></span>" + I("right", "i-xs");
  }

  /* ---------- tela Ubatuba de pescador ---------- */
  var ABAS = [["temp", "Temporadas", "calendar"], ["mar", "Mar e vento", "wind"], ["fala", "Fala caiçara", "chat"], ["isca", "Iscas e montagens", "worm"], ["coz", "Cozinha", "flame"], ["resp", "Respeito e segurança", "shield"], ["voces", "Vocês", "trophy"]];
  var S = { aba: "temp", busca: "", rec: "" };
  function folha(){
    if($("sheetCaicara")) return;
    var o = document.createElement("div"); o.className = "cfo z2"; o.id = "foCaicara"; document.body.appendChild(o);
    var s = document.createElement("div"); s.className = "cfs z2"; s.id = "sheetCaicara";
    s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Ubatuba de pescador</div><button class='close' data-close><svg class='i'><use href='#i-close'/></svg></button></div><div class='cc-abas' id='ccAbas'></div><div class='sheet-body' id='ccCorpo'></div>";
    document.body.appendChild(s);
    o.addEventListener("click", function(){ closeSheet("sheetCaicara"); });
    s.addEventListener("click", function(e){
      var a = e.target.closest("[data-cca]"); if(a){ haptic(6); S.aba = a.getAttribute("data-cca"); render(); $("ccCorpo").scrollTop = 0; return; }
      var r = e.target.closest("[data-ccrec]"); if(r){ haptic(6); var id = r.getAttribute("data-ccrec"); S.rec = S.rec === id ? "" : id; render(); return; }
      var p = e.target.closest("[data-ccpx]"); if(p){ haptic(6); var pid = p.getAttribute("data-ccpx"); closeSheet("sheetCaicara"); setTimeout(function(){ try{ CF.go("peixes"); openPeixe(pid); }catch(er){} }, 220); return; }
      var v = e.target.closest("[data-ccreg]"); if(v){ closeSheet("sheetCaicara"); setTimeout(function(){ openView(v.getAttribute("data-ccreg")); }, 220); return; }
      if(e.target.closest("[data-ccmapa]")){ closeSheet("sheetCaicara"); try{ CF.go("mapa"); }catch(er){} return; }
      var f = e.target.closest("[data-ccfone]"); if(f){ var n = f.getAttribute("data-ccfone"); try{ if(window.APP && APP.abrirLink) APP.abrirLink("tel:" + n); else location.href = "tel:" + n; }catch(er){} }
    });
    s.addEventListener("input", function(e){
      if(e.target.id === "ccBusca"){ S.busca = e.target.value; var L = $("ccDicL"); if(L) L.innerHTML = dicHtml(); }
      if(e.target.id === "ccBraca"){ var m = num(e.target.value); $("ccBracaR").textContent = isFinite(m) && m > 0 ? "≈ " + fmtNum(m / BRACA, 1) + " braças" : ""; }
    });
  }
  function abrir(aba){ folha(); if(aba) S.aba = aba; render(); openSheet("sheetCaicara"); }
  function sec(ic, t, corpo, cls){ return "<div class='cc-box" + (cls ? " " + cls : "") + "'><div class='cc-bt'>" + I(ic, "i-xs") + "<b>" + t + "</b></div>" + corpo + "</div>"; }
  function lista(L){ return "<ul class='cc-ul'>" + L.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  function chipsPeixe(ids){ return "<div class='cc-pxs'>" + ids.filter(function(id){ return CFPeixes.porId[id]; }).map(function(id){ return "<button data-ccpx='" + id + "'>" + CFPeixes.desenho(id) + "<span>" + esc(CFPeixes.porId[id].nome) + "</span></button>"; }).join("") + "</div>"; }
  function dataCurta(t){ var d = new Date(t); return d.getDate() + " de " + MES[d.getMonth()]; }
  function dicHtml(){
    var q = norm(S.busca || ""), L = DIC.filter(function(x){ return !q || norm(x[0] + " " + x[1]).indexOf(q) >= 0; });
    return L.length ? L.map(function(x){ return "<div class='cc-dic'><b>" + esc(x[0]) + "</b><p>" + esc(x[1]) + "</p></div>"; }).join("") : "<p class='note'>Nenhuma palavra encontrada.</p>";
  }
  function corpo(){
    var h = "", cd = condAgora();
    if(S.aba === "temp"){
      TEMP.forEach(function(T){ var j = janela(T);
        h += "<div class='cc-temp' style='--c:" + T.cor + "'><div class='cc-temp-t'><div class='cc-cont'><b>" + (j.aberta ? j.resta : j.falta) + "</b><span>" + (j.aberta ? "dias até o fim" : "dias para começar") + "</span></div><div><small>" + (j.aberta ? "TEMPORADA ABERTA" : "PRÓXIMA TEMPORADA") + "</small><h3>" + esc(T.nome) + "</h3><p>" + dataCurta(j.ini) + " a " + dataCurta(j.fim) + "</p></div></div><p class='cc-p'>" + esc(T.txt) + "</p>" + lista(T.itens) + chipsPeixe(T.peixes) + "</div>"; });
      FESTAS.forEach(function(F){ var x = festaProx(F); h += sec("flag", esc(F.nome), "<p class='cc-p'><b>" + (x.falta === 0 ? "É hoje!" : "Faltam " + x.falta + (x.falta === 1 ? " dia" : " dias") + " (29 de junho)") + "</b></p><p class='cc-p'>" + esc(F.txt) + "</p>"); });
      var D = defesosPerto();
      h += sec("calendar", "Defesos de isca", (D.length ? D.map(function(x){ return "<p class='cc-p'><b>" + esc(x.nome) + ":</b> " + (x.agora ? "em defeso agora." : "o defeso começa em " + MES[x.mes - 1] + ".") + " " + esc(x.L.obs) + "</p>"; }).join("") : "<p class='cc-p'>Nenhum defeso de isca agora nem começando no mês que vem.</p>") + "<button class='btn sm btn-outline' data-legal='1'>" + I("check") + "Pesca legal em Ubatuba</button>");
    }
    else if(S.aba === "mar"){
      var v = ventoDe(cd.ventoDir);
      h += "<div class='cc-frase'>" + I("chat") + "<div><small>FALA DE PESCADOR</small><b>" + esc(fraseDia()) + "</b></div></div>";
      h += sec("wind", "Os ventos de Ubatuba" + (v ? " · agora: " + esc(v.nome.toLowerCase()) : ""), VENTOS.map(function(x){ return "<div class='cc-vento" + (v && v.k === x.k ? " on" : "") + "' style='--c:" + x.cor + "'><b>" + esc(x.nome) + (v && v.k === x.k ? " <em>agora" + (isFinite(cd.vento) ? ", " + fmtNum(cd.vento) + " km/h" : "") + "</em>" : "") + "</b><p>" + esc(x.txt) + "</p><small>" + esc(x.dica) + "</small></div>"; }).join(""));
      h += sec("thermo", "Água fria no verão", "<p class='cc-p'>" + esc(RESSURGENCIA) + "</p>" + (isFinite(cd.agua) ? "<p class='cc-p'><b>Água agora: " + fmtNum(cd.agua, 1) + " °C</b>" + (cd.agua < 21 && new Date().getMonth() <= 2 ? " · está fria para o verão: pode ser a água do fundo subindo." : "") + "</p>" : ""));
      h += sec("sparkle", "O que os antigos dizem", DITOS.map(function(x){ var r = ""; try{ r = x.ver(cd); }catch(e){} return "<div class='cc-dito'><b>“" + esc(x.d) + "”</b>" + (r ? "<small>" + I("wave", "i-xs") + esc(r) + "</small>" : "") + "</div>"; }).join("") + "<p class='note' style='font-size:11px'>Sabedoria antiga ao lado do que a previsão mostra hoje. Nem sempre os dois concordam: é parte da graça.</p>");
      h += sec("ruler", "Metros em braças", "<div class='cc-braca'><input id='ccBraca' type='number' inputmode='decimal' placeholder='metros'><span id='ccBracaR'></span></div><p class='cc-p'>1 braça ≈ 1,8 m. 5 braças ≈ 9 m · 10 braças ≈ 18 m · 20 braças ≈ 36 m.</p>");
    }
    else if(S.aba === "fala"){
      h += "<div class='cc-busca'>" + I("search", "i-xs") + "<input id='ccBusca' placeholder='Procurar palavra' value='" + esc(S.busca) + "'></div><div id='ccDicL'>" + dicHtml() + "</div>";
      h += sec("fish", "Nomes que o pescador usa", "<p class='cc-p'>Na lista de peixes dá para procurar pelo nome de Ubatuba: parati, betara, peva, enchova, cocoroca, calamar…</p>" + Object.keys(APELIDOS).filter(function(k){ return CFPeixes.porId[k]; }).map(function(k){ return "<p class='cc-p'><b>" + esc(CFPeixes.porId[k].nome) + "</b>: " + esc(CFPeixes.porId[k].outros || APELIDOS[k]) + "</p>"; }).join(""));
    }
    else if(S.aba === "isca"){
      h += sec("worm", "Iscas da região", CFIscas.lista.filter(function(x){ return x.tipo === "natural"; }).map(function(x){ var L = (typeof LEGAL_ISCAS !== "undefined" && LEGAL_ISCAS[x.id]) || null;
        return "<div class='cc-isca'><div class='cc-isca-t'>" + CFIscas.desenho(x.id) + "<b>" + esc(x.nome) + "</b>" + (L && legalEmDefeso(L) ? "<em class='lg-ja'>em defeso agora</em>" : "") + "</div>" + (x.como ? "<p class='cc-p'><b>Onde e como:</b> " + esc(x.como) + "</p>" : "") + (x.guardar ? "<p class='cc-p'><b>Guardar:</b> " + esc(x.guardar) + "</p>" : "") + (L ? "<p class='cc-p cc-regra'>" + I("check", "i-xs") + esc(L.obs) + "</p>" : "") + "</div>"; }).join(""));
      h += sec("rod", "Montagens que funcionam aqui", MONT.map(function(m){ return "<div class='cc-mont'><div class='cc-mont-d'>" + montSvg(m) + "</div><div><b>" + esc(m.nome) + "</b><small>" + esc(m.peixes) + "</small><p>" + esc(m.dica) + "</p></div></div>"; }).join(""));
    }
    else if(S.aba === "coz"){
      h += sec("flame", "Receitas caiçaras", RECEITAS.map(function(r){ var on = S.rec === r.id; return "<div class='cc-rec" + (on ? " on" : "") + "'><button data-ccrec='" + r.id + "'><b>" + esc(r.nome) + "</b><small>" + esc(r.txt) + "</small>" + I(on ? "minus" : "plus", "i-xs") + "</button>" + (on ? "<ol>" + r.passos.map(function(p){ return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>" + chipsPeixe(r.peixes) : "") + "</div>"; }).join(""));
      h += sec("tool", "Como limpar e guardar", LIMPAR.map(function(x){ return "<div class='cc-limp'><b>" + esc(x.t) + "</b>" + lista(x.p) + "</div>"; }).join(""));
    }
    else if(S.aba === "resp"){
      h += sec("shield", "Áreas protegidas", AREAS.map(function(a){ return "<p class='cc-p'><b>" + esc(a.n) + ".</b> " + esc(a.t) + "</p>"; }).join("") + "<div class='cc-btns'><button class='btn sm btn-outline' data-ccmapa='1'>" + I("map") + "Ver no mapa</button><button class='btn sm btn-outline' data-legal='1'>" + I("check") + "Pesca legal</button></div><p class='note' style='font-size:11px'>Limites aproximados. Na dúvida, confira com a Fundação Florestal e o ICMBio.</p>");
      h += sec("heart", "Fisgou uma tartaruga?", "<ol class='cc-ol'>" + TARTARUGA.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>", "cc-tart");
      var nL = regsPesca().filter(function(r){ return r.limpo; }).length;
      h += sec("leaf", "Mar limpo", "<p class='cc-p'>Linha de pesca no costão prende ave, tartaruga e peixe por anos. Recolha a sua e a que achar.</p><p class='cc-p'>Ao registrar a pescaria, marque <b>\"Recolhi linha ou lixo\"</b>. " + (nL ? "Vocês já fizeram isso em " + nL + (nL === 1 ? " pescaria." : " pescarias.") : "Três vezes rende a medalha Mar limpo.") + "</p>");
      h += sec("alert", "Segurança no mar", "<div class='cc-fones'>" + FONES.map(function(f){ return "<button data-ccfone='" + f[0] + "'><b>" + f[0] + "</b><span>" + esc(f[1]) + "</span></button>"; }).join("") + "</div>" + SEG.map(function(x){ return "<div class='cc-limp'><b>" + esc(x.t) + "</b>" + lista(x.p) + "</div>"; }).join(""));
    }
    else if(S.aba === "voces"){
      var M = medalhasLocais(), ok = M.filter(function(x){ return x.ok; }).length;
      h += sec("medal", "Medalhas de Ubatuba · " + ok + " de " + M.length, "<div class='cc-meds'>" + M.map(function(x){ return "<div class='cc-med" + (x.ok ? " ok" : "") + "'><i>" + I("medal") + "</i><b>" + esc(x.m.nome) + "</b><small>" + esc(x.m.txt) + "</small><em>" + x.prog + "</em></div>"; }).join("") + "</div>");
      var G = regioes();
      h += sec("map", "Os três cantos de Ubatuba", ["norte", "centro", "sul"].map(function(k){ return "<div class='cc-reg" + (G[k] ? " ok" : "") + "'>" + I(G[k] ? "check" : "pin", "i-xs") + "<span>" + esc(REG[k]) + "</span><b>" + (G[k] || 0) + "</b></div>"; }).join("") + "<p class='note' style='font-size:11px'>Conta as pescarias registradas com local no mapa.</p>");
      var A = anoResumo(anoAlvo());
      h += sec("trophy", "O ano de vocês" + (A ? " · " + A.ano : ""), A ? "<div class='cc-ano'><div><b>" + A.saidas + "</b><small>pescarias</small></div><div><b>" + A.peixes + "</b><small>peixes</small></div><div><b>" + A.especies + "</b><small>espécies</small></div></div>" +
        (A.maior ? "<p class='cc-p'><b>Peixe do ano:</b> " + esc(nomePeixe(A.maior.c)) + (+A.maior.c.peso ? ", " + fmtNum(+A.maior.c.peso, 2) + " kg" : "") + (+A.maior.c.tam ? ", " + fmtNum(+A.maior.c.tam) + " cm" : "") + (A.maior.c.quem ? ", de " + esc(A.maior.c.quem) : "") + " · " + brDate(A.maior.r.data) + "</p>" : "") +
        (A.local ? "<p class='cc-p'><b>Ponto preferido:</b> " + esc(A.local) + "</p>" : "") + (A.lua ? "<p class='cc-p'><b>Lua que mais deu peixe:</b> " + esc(A.lua.toLowerCase()) + "</p>" : "") : "<p class='cc-p'>Registre as pescarias do ano para ver o peixe do ano, o ponto preferido e a lua que mais deu peixe.</p>");
      var C = causos();
      h += sec("book", "Causos de pescador", C.length ? C.slice(0, 12).map(function(r){ return "<button class='cc-causo' data-ccreg='" + r.id + "'><small>" + brDate(r.data) + (r.local ? " · " + esc(r.local) : "") + "</small><p>“" + esc(String(r.causo).slice(0, 220)) + (String(r.causo).length > 220 ? "…" : "") + "”</p></button>"; }).join("") : "<p class='cc-p'>Toda pescaria tem uma história. Ao registrar, escreva o causo do dia no campo \"Causo de pescador\".</p>");
    }
    return h;
  }
  function render(){
    $("ccAbas").innerHTML = ABAS.map(function(a){ return "<button class='" + (S.aba === a[0] ? "on" : "") + "' data-cca='" + a[0] + "'>" + I(a[2], "i-xs") + a[1] + "</button>"; }).join("");
    $("ccCorpo").innerHTML = corpo();
  }

  /* ---------- ganchos no resto do app ---------- */
  /* registro: causo e mar limpo */
  function viewExtra(r){
    var h = "";
    if(r.tipo === "ponto") h += fichaPonto(r);
    if((r.causo || "").trim()) h += "<div class='sec-t'>" + I("book") + "Causo de pescador</div><div class='v-obs cc-v-causo'>“" + esc(r.causo) + "”</div>";
    if(r.limpo) h += "<div class='cc-v-limpo'>" + I("leaf", "i-xs") + "Recolheram linha ou lixo nesta pescaria</div>";
    return h;
  }
  /* 12. ficha do ponto, montada com as pescarias perto dele */
  var TIPO_PONTO = { praia: "Praia", costao: "Costão", pier: "Píer", rio: "Rio / canal", barco: "Barco", pesqueiro: "Pesqueiro", caiaque: "Caiaque" };
  var CUIDADO = { costao: "Pedra escorregadia e onda que lava o costão: nunca sozinho, calçado de borracha e olho nas séries.", praia: "Cuidado com a vala e a corrente de retorno ao entrar na água.", pier: "Cuidado com barcos e hélices; não pesque na rampa.", rio: "Lama funda e maré que sobe rápido no mangue. Leve repelente.", barco: "Colete vestido e avise alguém da saída." };
  function dist(a, b){ var dx = (a.lon - b.lon) * 111.32 * Math.cos(a.lat * Math.PI / 180), dy = (a.lat - b.lat) * 110.6; return Math.sqrt(dx * dx + dy * dy); }
  function fichaPonto(p){
    var R = regsPesca().filter(function(r){ return (hasLL(r) && hasLL(p) && dist(r, p) <= 0.4) || (r.local && p.titulo && norm(r.local) === norm(p.titulo)); });
    var modos = {}, mares = {}, luas = {}, esp = {}, n = 0;
    R.forEach(function(r){ if(r.modo) modos[r.modo] = (modos[r.modo] || 0) + 1; var k = totalPeixes(r); n += k; var cd = r.cond || {};
      if(k){ if(cd.mare) mares[cd.mare] = (mares[cd.mare] || 0) + k; if(cd.lua) luas[cd.lua.replace(/^Lua /, "")] = (luas[cd.lua.replace(/^Lua /, "")] || 0) + k; }
      (r.capturas || []).forEach(function(c){ var pid = pidDe(c); if(pid) esp[pid] = (esp[pid] || 0) + (+c.qtd || 1); }); });
    var top = function(o){ return Object.keys(o).sort(function(a, b){ return o[b] - o[a]; }); };
    var md = top(modos)[0], MR = { enchente: "maré enchendo", vazante: "maré vazando", preamar: "maré cheia", baixamar: "maré seca" };
    var h = "<div class='sec-t'>" + I("pin") + "Ficha do ponto</div><div class='cc-ponto'>";
    h += "<div><small>Tipo</small><b>" + esc(md ? TIPO_PONTO[md] || md : "ainda sem pescarias") + "</b></div>";
    h += "<div><small>Pescarias aqui</small><b>" + R.length + (n ? " · " + n + " peixes" : "") + "</b></div>";
    if(top(mares)[0]) h += "<div><small>Melhor maré</small><b>" + esc(MR[top(mares)[0]] || top(mares)[0]) + "</b></div>";
    if(top(luas)[0]) h += "<div><small>Melhor lua</small><b>" + esc(top(luas)[0].toLowerCase()) + "</b></div>";
    h += "</div>";
    if(top(esp).length) h += "<div class='cc-pxs'>" + top(esp).slice(0, 6).map(function(id){ return "<span>" + CFPeixes.desenho(id) + "<span>" + esc(CFPeixes.porId[id].nome) + " ×" + esp[id] + "</span></span>"; }).join("") + "</div>";
    if(md && CUIDADO[md]) h += "<div class='cc-cuid'>" + I("alert", "i-xs") + esc(CUIDADO[md]) + "</div>";
    if(!R.length) h += "<p class='note' style='font-style:normal;font-size:12px'>Quando registrarem pescarias neste ponto (até 400 m dele ou com o mesmo nome), a ficha mostra o tipo, a maré e a lua que mais deram peixe.</p>";
    return h;
  }
  /* ficha do peixe: nome de Ubatuba, receitas caiçaras e cuidados ao limpar */
  function peixeExtra(p){
    var h = "", R = RECEITAS.filter(function(r){ return r.peixes.indexOf(p.id) >= 0; }), T = TEMP.filter(function(t){ return t.peixes.indexOf(p.id) >= 0; });
    T.forEach(function(t){ var j = janela(t); h += "<button class='cc-px-temp' data-ccabre='temp' style='--c:" + t.cor + "'>" + I("calendar", "i-xs") + "<span><b>" + esc(t.nome) + "</b>" + (j.aberta ? "aberta até " + dataCurta(j.fim) : "começa em " + dataCurta(j.ini)) + "</span>" + I("right", "i-xs") + "</button>"; });
    if(R.length) h += "<div class='sec-t'>" + I("flame") + "Cozinha caiçara</div><div class='cc-px-rec'>" + R.map(function(r){ return "<button data-ccabre='coz' data-ccr='" + r.id + "'><b>" + esc(r.nome) + "</b><small>" + esc(r.txt) + "</small></button>"; }).join("") + "</div>";
    return h;
  }
  function nomeUba(p){ return p.outros ? "<div class='cc-px-nome'>" + I("chat", "i-xs") + "Em Ubatuba também chamam de <b>" + esc(p.outros) + "</b></div>" : ""; }

  /* 22. edições de figurinha de Ubatuba */
  function edicoes(r, c){
    var o = [], md = String(r.data || "").slice(5), m = +md.slice(0, 2), pid = pidDe(c);
    if(md >= "06-22" && md <= "07-06") o.push("saopedro");
    if(m >= 5 && m <= 7 && (pid === "tainha" || pid === "parati")) o.push("tainha");
    return o;
  }

  function wire(){
    try{ if(CFPeixes.MEDALHAS && !CFPeixes.MEDALHAS.some(function(m){ return m.id === "uba_vigia"; })) CFPeixes.MEDALHAS = CFPeixes.MEDALHAS.concat(MEDS); }catch(e){}
    CFPeixes.lista.forEach(function(p){ if(!p.outros) return; var vis = {}; p.outros = p.outros.split(/,\s*/).filter(function(x){ var k = norm(x); if(!k || vis[k]) return false; vis[k] = 1; return true; }).join(", "); });
    Object.keys(APELIDOS).forEach(function(k){ var p = CFPeixes.porId[k]; if(!p) return; var a = APELIDOS[k]; if(norm(p.outros || "").indexOf(norm(a.split(" (")[0])) < 0) p.outros = (p.outros ? p.outros + ", " : "") + a; });
    document.addEventListener("click", function(e){
      var b = e.target.closest("[data-ccabre]"); if(!b) return; e.preventDefault(); haptic(8);
      var r = b.getAttribute("data-ccr"); if(r) S.rec = r;
      try{ closeSheet("sheetPeixe"); }catch(er){} setTimeout(function(){ abrir(b.getAttribute("data-ccabre")); }, 200);
    });
    faixa(); setInterval(faixa, 30 * 60000);
    document.addEventListener("visibilitychange", function(){ if(!document.hidden) faixa(); });
    var n = 0; (function tenta(){ faixa(); if(++n < 6) setTimeout(tenta, 5000); })();
  }
  return { wire: wire, abrir: abrir, faixa: faixa, fraseDia: fraseDia, viewExtra: viewExtra, fichaPonto: fichaPonto, peixeExtra: peixeExtra, nomeUba: nomeUba, edicoes: edicoes, medalhasLocais: medalhasLocais, MEDS: MEDS, regiao: regiao, anoResumo: anoResumo, janela: janela, TEMP: TEMP, DIC: DIC, bracas: function(m){ return m / BRACA; } };
})();
CF.caicara = Caicara;
function wireCaicara(){ try{ Caicara.wire(); }catch(e){ console.log(e); } }
