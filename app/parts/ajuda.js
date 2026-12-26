/* ===== Sistema de ajuda: o que cada número, barra e cor quer dizer, em cada parte do app ===== */
var Ajuda = (function(){
  var cor = function(c, t){ return "<span class='aj-cor'><i style='background:" + c + "'></i><span>" + t + "</span></span>"; };
  var grad = function(g, a, b){ return "<span class='aj-grad'><i style='background:" + g + "'></i><small>" + a + "</small><small>" + b + "</small></span>"; };
  var NOTA = "<div class='aj-cores'>" + cor("#3fd28a", "<b>75 a 100</b> ótima") + cor("#5fd6c2", "<b>55 a 74</b> boa") + cor("#f2c45a", "<b>35 a 54</b> regular") + cor("#ff6b6b", "<b>0 a 34</b> fraca") + "</div>";
  var TEMP = grad("linear-gradient(90deg,rgb(90,150,230),rgb(95,200,210),rgb(240,205,90),rgb(250,150,70),rgb(235,85,70))", "14° ou menos", "35° ou mais");

  /* [título, texto, área] */
  var T = {
    nota: ["Nota de pesca (0 a 100)",
      "<p>É a chance de o peixe estar comendo, calculada a cada hora com 4 coisas:</p><ul>" +
      "<li><b>Lua e hora do dia</b> (35%): os horários em que a lua passa por cima ou por baixo, e o nascer e o pôr dela, deixam o peixe mais ativo.</li>" +
      "<li><b>Ondas</b> (25%): até 0,7 m vale nota cheia; 1,6 m ou mais derruba a nota.</li>" +
      "<li><b>Vento</b> (20%): até 12 km/h é o melhor; 30 km/h ou mais é ruim.</li>" +
      "<li><b>Chuva</b> (20%): chance de até 20% é ótimo; 70% ou mais é ruim.</li></ul>" +
      "<p>A cor mostra a faixa da nota em todo o app (mostrador, barra de horas, semana e widgets):</p>" + NOTA +
      "<p class='aj-obs'>É uma estimativa: ajuda a escolher a hora, não garante peixe.</p>", "Tela Hoje"],
    hero: ["Cartão do tempo",
      "<p>Mostra o horário escolhido na barra de horas (ou agora).</p><ul>" +
      "<li><b>Número grande:</b> temperatura do ar.</li>" +
      "<li><b>Tempo estável / Chance de chuva:</b> aparece “Chance de chuva” quando a chance passa de 50%.</li>" +
      "<li><b>Vento:</b> velocidade em km/h.</li>" +
      "<li><b>Maré:</b> altura da água agora e se está <b>subindo</b> (enchendo) ou <b>descendo</b> (vazando).</li>" +
      "<li><b>Quadro destacado:</b> a próxima maré baixa (ou alta), com a hora e a altura.</li>" +
      "<li><b>Chuva:</b> chance de chover naquela hora. O app cruza a chance do serviço de previsão com a quantidade de chuva que os modelos marcam (de 15 em 15 minutos) e com os modelos europeu e americano. Quando algum deles já marca chuva, a chance sobe. Mesmo assim, pancada isolada na serra pode escapar de qualquer previsão.</li>" +
      "<li><b>Pressão:</b> em hPa. Pressão caindo costuma vir antes de frente fria; o texto embaixo diz se está estável, subindo ou caindo.</li>" +
      "<li><b>Água:</b> temperatura do mar.</li></ul>" +
      "<p>Toque no nome do lugar para ver a previsão de outro ponto.</p>", "Tela Hoje"],
    faixas: ["Avisos no topo",
      "<p>As faixas coloridas embaixo do mostrador avisam o que vem pela frente:</p><div class='aj-cores'>" +
      cor("#f2c45a", "<b>Dourada:</b> feriado, alta temporada (praia cheia) ou temporada de peixe") +
      cor("#ff9b6b", "<b>Laranja:</b> defeso começando ou acontecendo") +
      cor("#43C5B0", "<b>Verde-água:</b> Ubatuba de pescador (dica, festa ou ditado do dia)") + "</div>" +
      "<p>Toque na faixa para ver os detalhes.</p>", "Tela Hoje"],
    dias: ["Dias e botão Semana",
      "<p>Os botões <b>HOJE, SEG, TER…</b> escolhem o dia da previsão. A barra embaixo escolhe a hora.</p>" +
      "<p>O botão dourado <b>SEMANA</b> mostra os 7 dias juntos. Tocar num dia dentro da semana volta para a previsão hora a hora daquele dia.</p>", "Tela Hoje"],
    sem_geral: ["Clima da semana",
      "<p><b>Frase no topo:</b> resumo da semana montado pelo app com a previsão: calor, frente fria, chuva, melhor dia para pescar e como fica o fim de semana.</p>" +
      "<p><b>Faixa laranja de frente fria:</b> aparece quando a temperatura cai 3° ou mais de um dia para o outro com vento sul, ou 5° ou mais com qualquer vento. Nesses dias o mar costuma virar rápido.</p>" +
      "<p>Use as abas para ver os dias, o gráfico, o mar, a lua e o sol, e o fim de semana.</p>", "Semana"],
    sem_dias: ["Aba Dias: como ler cada linha",
      "<p><b>Ícone:</b> sol, sol entre nuvens, nublado, pancadas ou chuva. O número azul embaixo é a maior chance de chuva do dia.</p>" +
      "<p><b>Barra colorida:</b> vai da mínima (número da esquerda) até a máxima (número da direita). A régua é a semana inteira: quanto mais para a esquerda, mais frio em comparação com os outros dias; quanto mais para a direita, mais quente. A cor também é a temperatura:</p>" + TEMP +
      "<p><b>Bolinha branca:</b> a temperatura de agora (só no dia de hoje).</p>" +
      "<p><b>Número no fim da linha:</b> a melhor nota de pesca do dia, com a cor da faixa:</p>" + NOTA +
      "<p><b>Coroa dourada:</b> o melhor dia da semana para pescar.</p>" +
      "<p><b>Etiquetas:</b></p><div class='aj-cores'>" + cor("#ffb08a", "Frente fria") + cor("#f2c45a", "Feriado ou emenda") + cor("#ff8a80", "Defeso começando ou terminando, ou mar grosso") + cor("#d9d2ff", "Maré forte (perto da lua nova ou cheia)") + "</div>", "Semana"],
    sem_graf: ["Aba Gráfico",
      "<div class='aj-cores'>" + cor("#ff9b6b", "<b>Linha laranja:</b> temperatura máxima de cada dia") + cor("#5fb3ff", "<b>Linha azul:</b> temperatura mínima") + cor("#4ea8ff", "<b>Colunas azuis:</b> chance de chuva (coluna mais alta e mais forte = mais chance; acima de 45% fica em azul forte)") + "</div>" +
      "<p>A área pintada entre as linhas mostra a variação do dia: área estreita é dia com pouca diferença entre a madrugada e a tarde.</p><p>Toque num dia para abrir a previsão hora a hora.</p>", "Semana"],
    sem_mar: ["Aba Mar",
      "<p><b>Ondas:</b> a maior onda do dia em mar aberto. A barra compara com a maior da semana.</p><div class='aj-cores'>" +
      cor("linear-gradient(90deg,#2f8fb8,#7fd3ff)", "Barra azul: mar normal") + cor("linear-gradient(90deg,#c9705f,#ff8a80)", "Barra e linha vermelhas: <b>mar grosso</b>, onda de 1,5 m ou mais, ou vento de 32 km/h ou mais") + "</div>" +
      "<p><b>Setas:</b> mostram para onde a onda e o vento <b>vão</b>. A seta do vento fica <b style='color:#ff9b6b'>laranja</b> quando é vento sul (vento de frente fria, que vira o mar).</p>" +
      "<p><b>Vento:</b> a rajada mais forte prevista para o dia. <b>Água:</b> temperatura média do mar.</p>", "Semana"],
    sem_lua: ["Aba Lua e sol",
      "<p><b>Lua desenhada:</b> a parte clara é a parte iluminada da lua naquele dia.</p>" +
      "<p><b>Maré forte</b> (fundo lilás): de 2 a 3 dias em volta da lua nova e da lua cheia, quando sol e lua puxam a água juntos. A maré sobe e seca mais, a correnteza aumenta e o peixe costuma se mexer mais.</p>" +
      "<p><b>Preamar:</b> hora da maré cheia. <b>Baixa:</b> hora da maré seca.</p>" +
      "<p><b>Hora dourada:</b> a meia hora depois do nascer e a meia hora antes do pôr do sol. Boa hora de pesca e é quando sai a figurinha única <b>Hora dourada</b>.</p>", "Semana"],
    sem_fds: ["Aba Fim de semana",
      "<p>Sábado e domingo lado a lado. O número grande é a melhor nota de pesca do dia e a hora em que ela acontece.</p>" +
      "<p>O cartão com borda verde e a etiqueta <b>Melhor</b> é o dia mais indicado. A frase embaixo explica a diferença e avisa se o mar vai estar grosso.</p>", "Semana"],
    agenda: ["Agenda de pesca",
      "<p>Resume <b>agora</b> e o <b>próximo horário bom</b> para três coisas: pescar, pegar tatuí e pegar corrupto.</p><div class='aj-cores'>" +
      cor("#3fd28a", "<b>ÓTIMA / BOA:</b> vale ir") + cor("#f2c45a", "<b>REGULAR:</b> dá, mas não é o melhor") + cor("#ff6b6b", "<b>FRACA:</b> melhor esperar") + "</div>" +
      "<p>Tatuí depende de onda baixa; corrupto depende de maré bem seca. Os limites podem ser mudados em Ajustes.</p>", "Tela Hoje"],
    peixes_dia: ["Peixes do dia",
      "<p>Os peixes com mais chance de morder agora, pela época do ano, pela maré, pelo mar e pela hora. O número (0 a 100) é a chance de cada espécie, com as mesmas cores da nota de pesca:</p>" + NOTA, "Tela Hoje"],
    atmosfera: ["Atmosfera",
      "<ul><li><b>Temp.:</b> temperatura do ar. <b>Sensação:</b> como o corpo sente, com vento e umidade.</li>" +
      "<li><b>Umidade:</b> quanto vapor de água tem no ar.</li>" +
      "<li><b>Pressão:</b> caindo rápido costuma anunciar frente fria e chuva; subindo, tempo firmando.</li>" +
      "<li><b>Nuvens:</b> quanto do céu está coberto.</li>" +
      "<li><b>Visibilidade:</b> até onde se enxerga (neblina e chuva diminuem).</li></ul>", "Tela Hoje"],
    vento: ["Vento",
      "<ul><li><b>Vel.:</b> velocidade média. <b>Rajadas:</b> picos mais fortes.</li>" +
      "<li><b>Direção:</b> de onde o vento <b>vem</b> (N, NE, E/L, SE, S, SW, W, NW) e o ângulo.</li></ul>" +
      "<p>Em Ubatuba: <b>terral</b> (vem da serra, de oeste/noroeste) deixa a beira lisa; <b>nordeste</b> e <b>leste</b> vêm do mar e mexem a beira; <b>vento sul</b> chega com frente fria e vira o mar. Mais em Ubatuba de pescador &gt; Mar e vento.</p>", "Tela Hoje"],
    mar_sec: ["Mar",
      "<ul><li><b>Ondas:</b> altura média das ondas em mar aberto. <b>Direção:</b> de onde vêm. <b>Período:</b> segundos entre uma onda e outra (mais tempo = onda mais forte).</li>" +
      "<li><b>Swell:</b> a ondulação que vem de longe, gerada por tempestades no alto-mar. Swell de sul ou sudeste com período longo é o que mais bate nas praias abertas.</li></ul>", "Tela Hoje"],
    oceano: ["Oceano",
      "<ul><li><b>Temp. mar:</b> temperatura da água na superfície. Água fria de repente no verão (ressurgência) costuma espantar o peixe da beira.</li>" +
      "<li><b>Corrente:</b> velocidade da correnteza no mar aberto. <b>Dir. corrente:</b> para onde ela vai.</li></ul>", "Tela Hoje"],
    sollua: ["Sol e lua",
      "<p>Hora do nascer e do pôr do sol, fase da lua, quanto dela está iluminado e a idade da lua (dias desde a lua nova: 0 = nova, uns 15 = cheia).</p>", "Tela Hoje"],
    solunar: ["Atividade solunar",
      "<p>Estimativa pela posição da lua e do sol. Os períodos mais fortes são quando a lua está bem em cima ou bem embaixo, e no nascer e pôr dela. É uma das partes da nota de pesca.</p>" +
      "<div class='aj-cores'>" + cor("#3fd28a", "MUITO ALTA / ALTA") + cor("#f2c45a", "MODERADA") + cor("#ff6b6b", "BAIXA") + "</div><p class='aj-obs'>É uma estimativa astronômica: não garante peixe.</p>", "Tela Hoje"],
    antes: ["Antes de sair para pescar",
      "<p>Alertas e dicas para o dia, calculados com a previsão: frente fria, vento, maré grande, mar perigoso, água turva, melhor pesqueiro agora e outros.</p><div class='aj-cores'>" +
      cor("#ff6b6b", "<b>Ícone vermelho:</b> alerta, atenção à segurança") + cor("#f2c45a", "<b>Amarelo:</b> cuidado") + cor("#43C5B0", "<b>Verde-água:</b> dica boa") + "</div><p>O número no canto diz quantos alertas tem. Toque em <b>Ver tudo</b> para a lista completa.</p>", "Tela Hoje"],
    ferramentas: ["Ferramentas de pesca",
      "<p>Atalhos para usar na pescaria: <b>Vou sair</b> (avisa a hora de volta), <b>Emergência</b> (telefones e o que fazer), <b>Semana</b>, <b>Medir peixe</b>, nós e montagens, câmeras das praias, mapa sem sinal e <b>Tela vermelha</b> (luz que não ofusca à noite).</p><p>O botão vermelho é o de emergência.</p>", "Tela Hoje"],
    lugares: ["Seus lugares de pesca",
      "<p>Os pesqueiros conhecidos de Ubatuba. Pescar num lugar desbloqueia o lugar (e uma medalha). O número mostra quantos vocês já desbloquearam.</p><p><b>Rota da semana</b> sugere um lugar com a melhor hora, e o <b>Desafio</b> propõe uma meta para a região.</p><p>No mapa, os lugares ainda não desbloqueados aparecem cinza com cadeado.</p>", "Tela Hoje"],
    desafio: ["Desafio da semana e peixes da estação",
      "<p><b>Desafio da semana:</b> uma meta nova a cada semana. O número mostra quanto falta (ex.: 0/2). Cumprir dá pontos no álbum.</p>" +
      "<p><b>Peixes da estação:</b> as espécies que mais aparecem neste mês. A etiqueta <b>falta</b> quer dizer que ainda não está na coleção de vocês.</p>", "Tela Hoje"],
    caicara: ["Ubatuba de pescador",
      "<p>Temporadas (tainha e lula), ventos e ditados, fala caiçara, iscas e montagens, receitas, respeito ao mar e as medalhas de Ubatuba.</p><p>Na aba <b>Mar e vento</b>, o vento de agora aparece destacado; os ditados mostram ao lado o que a previsão diz hoje.</p>", "Tela Hoje"],
    mapa: ["Mapa: o que é cada marcador",
      "<div class='aj-cores'>" +
      cor("#43C5B0", "<b>Verde-água com vara:</b> pescaria de vocês") + cor("#c9a24b", "<b>Dourado com bandeira:</b> ponto salvo") +
      cor("conic-gradient(#43C5B0 0 50%,#c9a24b 0)", "<b>Círculo com número:</b> várias marcações juntas (aproxime para separar)") +
      cor("#2a8fd6", "<b>Azul com onda:</b> praia") + cor("#c9963a", "<b>Laranja com peixe:</b> pesqueiro conhecido") + cor("#6c5ce7", "<b>Roxo com barco:</b> marina, rampa ou serviço") +
      cor("#5f7078", "<b>Cinza com cadeado:</b> lugar de pesca ainda não desbloqueado") + cor("#3aa0ff", "<b>Ponto azul:</b> onde você está") +
      cor("rgba(255,77,77,.5)", "<b>Área vermelha tracejada:</b> pesca proibida") + "</div>" +
      "<p>Os botões <b>Vento e ondas</b> e <b>Água turva</b> abrem camadas com as cores do mar (cada uma tem o seu <b>?</b>).</p>", "Mapa"],
    marvivo: ["Vento e ondas no mapa",
      "<p>As setinhas andam para onde vão o vento, as ondas ou a correnteza. A cor é a força, de acordo com a barra de legenda embaixo:</p>" +
      "<p><b>Vento</b> (0 a 40 km/h)</p>" + grad("linear-gradient(90deg,#5fd6c2,#a8e66a,#f2d35a,#ff9f43,#ff4d6d)", "fraco", "forte") +
      "<p><b>Ondas</b> (0 a 2,5 m)</p>" + grad("linear-gradient(90deg,#8fd3ff,#43c5b0,#f2d35a,#ff9f43,#ff4d6d)", "calmo", "grosso") +
      "<p><b>Correnteza</b> (0 a 1,5 km/h)</p>" + grad("linear-gradient(90deg,#5a8dff,#4fd2ff,#b6f3ff,#ffffff)", "fraca", "forte") +
      "<p><b>Água</b> (18 a 30 °C)</p>" + grad("linear-gradient(90deg,#2b4cd6,#2bb3e6,#43c5b0,#f2d35a,#ff6b3d)", "fria", "quente") +
      "<p><b>Água mudando:</b> quanto a água esfriou (azul) ou esquentou (laranja) nas últimas 24 h. Esfriar de repente no verão é sinal de água fria subindo.</p>" +
      "<p><b>Chuva:</b> azul claro é pouca chuva; azul escuro e roxo, chuva forte.</p><p>A barra de horas mostra o mar nas próximas 24 horas.</p>", "Mapa"],
    aguaturva: ["Água turva no mapa",
      "<p>Estimativa de como está a visibilidade da água em cada praia, pela chuva dos últimos dias nos rios, pelas ondas e pelo vento.</p><div class='aj-cores'>" +
      cor("#3fd28a", "<b>Limpa:</b> boa para isca artificial e para ver o fundo") + cor("#f2c45a", "<b>Meio turva:</b> boa para robalo e pesca de fundo com camarão") + cor("#b9773c", "<b>Suja:</b> pouca visibilidade; prefira isca natural com cheiro") + "</div>" +
      "<p>A mancha marrom que sai dos rios mostra a água barrenta da chuva. Na aba <b>Rios</b>, o número em cada rio é a chuva acumulada (mm).</p>", "Mapa"],
    colecao: ["Coleção de peixes",
      "<p>O anel mostra quantas espécies de Ubatuba vocês já pescaram. As etiquetas separam por raridade:</p><div class='aj-cores'>" +
      cor("#9fb3b8", "<b>Comuns</b>") + cor("#5fd39a", "<b>Menos comuns</b>") + cor("#5fb3ff", "<b>Raros</b>") + "</div><p>O botão dourado mostra o nível do álbum.</p>", "Peixes e álbum"],
    grade_peixes: ["Grade de peixes",
      "<ul><li><b>Silhueta escura com cadeado:</b> ainda não pescado.</li><li><b>Número no canto:</b> quantos já foram pegos.</li><li><b>Câmera:</b> quantas fotos dele vocês têm.</li></ul><div class='aj-cores'>" +
      cor("#e0645a", "<b>Selo vermelho com !:</b> cuidado ao pegar (espinho, ferrão, dente ou veneno)") + cor("#43C5B0", "<b>Selo verde com coração:</b> protegido, deve ser solto") + "</div><p>Embaixo do nome aparece a raridade. Toque no peixe para ver a ficha completa.</p>", "Peixes e álbum"],
    medalhas: ["Medalhas",
      "<p>Conquistas por espécies, lugares e jeitos de pescar. O número mostra o progresso (ex.: 0/31). Medalha colorida já foi ganha; cinza ainda falta.</p>", "Peixes e álbum"],
    diario: ["Diário de pesca",
      "<p>Cada cartão é uma pescaria. As etiquetas mostram o tipo de lugar, os peixes, se teve <b>causo</b>, se recolheram lixo e se é favorita.</p><p>Use <b>Lista</b>, <b>Fotos</b> ou <b>Livro</b> para ver de jeitos diferentes, e os filtros para achar uma pescaria.</p>", "Diário"],
    widgets: ["Widgets na tela inicial",
      "<p><b>Mar de hoje + rádio:</b> nota de pesca agora (anel colorido), maré, ondas, vento, lua e a curva da maré, com o play da Costa Azul FM.</p>" +
      "<p><b>Hoje e amanhã:</b> temperatura, nota de pesca e o dia seguinte.</p>" +
      "<p><b>Clima da semana:</b> uma coluna por dia com o tempo, a máxima (em cima), a mínima (embaixo) e a barra colorida da temperatura; o número no pé é a melhor nota de pesca. Coroa e borda dourada: melhor dia. Risco laranja no topo: frente fria.</p>" +
      "<p><b>Próxima boa pescaria:</b> quando e até que horas, a nota e o mar nessa hora.</p>" + NOTA +
      "<p><b>Funcionam sem abrir o app:</b> quando o app baixa a previsão, ele já prepara as imagens das próximas horas e dias, e o widget troca sozinho conforme o relógio. A previsão cobre uns 7 dias; depois disso o widget pede para abrir o app com internet.</p>", "Ajustes"],
    cores: ["Cores do app",
      "<p><b>Nota de pesca</b> (mostrador, barra de horas, semana, widgets, peixes do dia):</p>" + NOTA +
      "<p><b>Temperatura</b> (barras da semana e dos widgets):</p>" + TEMP +
      "<p><b>Maré:</b></p><div class='aj-cores'>" + cor("#43C5B0", "preamar (maré cheia)") + cor("#f2c45a", "baixamar (maré seca); anel dourado: boa para corrupto") + "</div>" +
      "<p><b>Água turva:</b></p><div class='aj-cores'>" + cor("#3fd28a", "limpa") + cor("#f2c45a", "meio turva") + cor("#b9773c", "suja") + "</div>" +
      "<p><b>Raridade dos peixes:</b></p><div class='aj-cores'>" + cor("#9fb3b8", "comum") + cor("#5fd39a", "menos comum / incomum") + cor("#5fb3ff", "raro") + cor("#c792ff", "épica") + cor("#ffd36a", "única") + "</div>" +
      "<p><b>Avisos:</b></p><div class='aj-cores'>" + cor("#ff6b6b", "perigo, proibido, mar grosso") + cor("#ff9b6b", "frente fria, defeso") + cor("#f2c45a", "feriado, temporada, melhor dia (coroa)") + cor("#d9d2ff", "lua e maré forte") + "</div>", "Geral"]
  };
  var AREAS = ["Geral", "Tela Hoje", "Semana", "Mapa", "Peixes e álbum", "Diário", "Ajustes"];

  /* onde colocar cada botão de ajuda: [seletor, chave, texto que o elemento precisa ter] */
  var PONTOS = [
    ["#uiResumo .ui-res-l .rt", "nota"],
    [".panel-hero .hero-top", "hero"],
    ["#screen-home .agenda-title", "agenda"],
    ["#screen-home .section-title", "peixes_dia", "Peixes do dia"],
    ["#screen-home .section-title", "atmosfera", "Atmosfera"],
    ["#screen-home .section-title", "vento", "Vento"],
    ["#screen-home .section-title", "mar_sec", "Mar"],
    ["#screen-home .section-title", "oceano", "Oceano"],
    ["#screen-home .section-title", "sollua", "Sol e Lua"],
    ["#screen-home .section-title", "solunar", "Atividade solunar"],
    [".pm-top > b", "antes"],
    [".fx-top > b", "ferramentas"],
    [".cq-ct > b", "lugares"],
    [".desafio .ds-t small", "desafio"],
    [".est .est-t", "desafio"],
    ["#ccFaixa", "faixas", null, "canto"],
    ["#sheetCaicara .sheet-head .title", "caicara"],
    ["#mapChips", "mapa", null, "fim"],
    ["#mvBar .mv-tabs", "marvivo", null, "fim"],
    ["#atBar .mv-tabs", "aguaturva", null, "fim"],
    ["#pxProg", "colecao", null, "canto"],
    ["#pxChips", "grade_peixes", null, "fim"],
    ["#pxMedalhas .md-top", "medalhas"],
    ["#diaryChips", "diario", null, "fim"],
    ["#screen-ajustes h3", "widgets", "Widget na tela inicial"]
  ];

  function botao(k){ var b = document.createElement("button"); b.className = "ajuda aj-auto"; b.setAttribute("data-ajuda", k); b.setAttribute("aria-label", "Ajuda"); b.textContent = "?"; return b; }
  function aplicar(){
    PONTOS.forEach(function(p){
      var l; try{ l = document.querySelectorAll(p[0]); }catch(e){ return; }
      for(var i = 0; i < l.length; i++){
        var el = l[i];
        if(p[2] && el.textContent.trim().indexOf(p[2]) !== 0) continue;
        if(p[2] === "Mar" && el.textContent.trim().length > 4) continue;
        if(el.querySelector(".ajuda[data-ajuda='" + p[1] + "']")) continue;
        var b = botao(p[1]);
        if(p[3] === "canto") b.classList.add("aj-canto");
        el.appendChild(b);
      }
    });
  }
  var tm = null;
  function observar(){ var mo = new MutationObserver(function(){ if(tm) return; tm = setTimeout(function(){ tm = null; aplicar(); }, 300); }); mo.observe(document.body, { childList: true, subtree: true }); }

  /* central de ajuda */
  function central(busca){
    var s = document.getElementById("sheetAjuda");
    if(!s){
      s = document.createElement("div"); s.className = "sheet"; s.id = "sheetAjuda";
      s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Ajuda: o que cada coisa quer dizer</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body' id='ajBody'></div>";
      document.body.appendChild(s);
      s.addEventListener("click", function(e){
        var t = e.target.closest("[data-ajt]"); if(t){ var k = t.getAttribute("data-ajt"), d = document.getElementById("ajDet-" + k); if(d) d.classList.toggle("on"); return; }
      });
      s.addEventListener("input", function(e){ if(e.target.id === "ajBusca") lista(e.target.value); });
    }
    document.getElementById("ajBody").innerHTML = "<div class='aj-busca'>" + I("search") + "<input id='ajBusca' placeholder='Buscar: maré, nota, barra, cor, widget...' value='" + esc(busca || "") + "'></div><div id='ajLista'></div>";
    lista(busca || "");
    openSheet("sheetAjuda");
  }
  function lista(q){
    var el = document.getElementById("ajLista"); if(!el) return;
    var n = norm(q || ""), h = "";
    AREAS.forEach(function(a){
      var ks = Object.keys(AJUDAS).filter(function(k){ var x = AJUDAS[k]; return (x[2] || "Geral") === a && (!n || norm(x[0] + " " + x[1].replace(/<[^>]+>/g, " ")).indexOf(n) >= 0); });
      if(!ks.length) return;
      h += "<div class='aj-area'>" + esc(a) + "</div>";
      ks.forEach(function(k){ var x = AJUDAS[k]; h += "<div class='aj-top'><button data-ajt='" + k + "'>" + esc(x[0]) + I("down", "i-xs") + "</button><div class='aj-det" + (n ? " on" : "") + "' id='ajDet-" + k + "'>" + x[1] + "</div></div>"; });
    });
    el.innerHTML = h || "<p class='note'>Nada encontrado.</p>";
  }

  function wire(){
    Object.keys(T).forEach(function(k){ AJUDAS[k] = T[k]; });
    var areaAntiga = { mare: "Tela Hoje", grafico: "Tela Hoje", horario: "Tela Hoje", coef: "Tela Hoje", ondas: "Ajustes", corrupto: "Ajustes", isca: "Ajustes", conexao: "Ajustes" };
    Object.keys(areaAntiga).forEach(function(k){ if(AJUDAS[k] && !AJUDAS[k][2]) AJUDAS[k][2] = areaAntiga[k]; });
    /* toda janela de ajuda ganha o atalho para a central */
    var antes = abrirAjuda;
    abrirAjuda = function(k, el){
      antes(k, el);
      var b = document.querySelector("#cfAjuda .aj-b"); if(b && !b.querySelector(".aj-mais")) b.insertAdjacentHTML("beforeend", "<button class='aj-mais' data-ajmais='1'>" + I("book", "i-xs") + "Toda a ajuda e as cores do app</button>");
    };
    document.addEventListener("click", function(e){ if(e.target.closest && e.target.closest("[data-ajmais]")){ fecharAjuda(); central(""); } });
    /* card nos Ajustes */
    var aj = document.getElementById("screen-ajustes");
    if(aj && !document.getElementById("ajCard")){
      var c = document.createElement("div"); c.className = "cf-card aj-card"; c.id = "ajCard";
      c.innerHTML = "<h3>" + I("info") + "Ajuda</h3><div class='note' style='font-style:normal;margin:0 0 10px;font-size:12px;'>O que cada número, barra e cor quer dizer em cada parte do app. Em qualquer tela, toque no <b class='aj-q'>?</b> ao lado de um título.</div><div class='btn-row'><button class='btn sm' data-ajcentral='1'>" + I("book") + "ABRIR A AJUDA</button><button class='btn sm btn-outline' data-ajcor='1'>" + I("palette") + "CORES DO APP</button></div>";
      var alvo = aj.querySelector(".cf-card"); if(alvo) alvo.parentNode.insertBefore(c, alvo); else aj.appendChild(c);
      c.addEventListener("click", function(e){ if(e.target.closest("[data-ajcentral]")) central(""); if(e.target.closest("[data-ajcor]")) central("Cores do app"); });
    }
    aplicar(); observar();
  }
  return { wire: wire, central: central, aplicar: aplicar, T: T };
})();
CF.ajuda = Ajuda;
function wireAjuda(){ try{ Ajuda.wire(); }catch(e){ console.log(e); } }
