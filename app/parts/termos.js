var TERMOS_VERSAO = "1", TERMOS_DATA = "13 de dezembro de 2026";
var TERMOS_RESUMO = [
  ["gift", "O app é gratuito.", "Você não paga nada para baixar nem para usar."],
  ["info", "Ele é uma ajuda.", "Previsões e regras podem mudar. Confira sempre as fontes oficiais."],
  ["phone", "Seus dados ficam no seu celular.", "Não temos servidor e não recebemos suas pescarias, fotos ou seu nome."],
  ["check", "Pesque dentro da lei e com segurança.", "As decisões no mar são de quem pesca."]
];
var TERMOS = [
  ["Quem faz o app",
   "O Pesca CF (Casal Firmino) é um aplicativo independente, desenvolvido por Mateus Pulido em homenagem a Stefani A. Firmino e Fernando Firmino, pescadores de Ubatuba.",
   "Não é um aplicativo do governo, da Marinha, da Prefeitura nem de órgão de fiscalização."],
  ["É gratuito",
   "O app é gratuito: não tem cobrança, assinatura nem compras dentro dele.",
   "Ele pode mostrar indicações de parceiros e apoiadores da região, sempre identificadas. Isso não muda a gratuidade para quem usa."],
  ["Para que serve",
   "Reunir informações de apoio para quem pesca em Ubatuba: maré, ondas, vento, chuva, melhores horários, peixes, iscas e um resumo das regras de pesca.",
   "As previsões são estimativas feitas por modelos de computador e podem errar. Para navegar e para decisões de segurança, use a tábua de marés e os avisos da Marinha do Brasil, observe o mar e o céu e desista se o tempo piorar."],
  ["Regras de pesca",
   "O app traz um resumo da legislação para orientar, com a data em que foi conferido. As normas mudam e podem ter mudado depois dessa data.",
   "Vale sempre o texto oficial (Ministério da Pesca e Aquicultura, Ministério do Meio Ambiente, IBAMA, Fundação Florestal e Prefeitura de Ubatuba). Antes de pescar e antes de levar um peixe, confira a regra atual e se você precisa de licença."],
  ["Sua segurança",
   "Em costão, píer ou barco, use colete salva-vidas, avise alguém para onde vai e evite pescar sozinho com o mar agitado.",
   "O app não substitui a atenção e o bom senso de quem está no local."],
  ["Seus dados ficam no seu celular",
   "Não pedimos cadastro, e-mail nem senha. O nome que você digita fica só no aparelho.",
   "Pescarias, fotos, áudios, locais, caixa de iscas e ajustes ficam guardados no próprio celular. Nós não temos servidor e não recebemos essas informações.",
   "No modo em casal ou dupla, as pescarias passam direto de um celular para o outro (Bluetooth ou Wi-Fi), sem passar por nós.",
   "Se você apagar o app ou limpar os dados dele, as informações são apagadas. Faça a cópia de segurança pelo próprio app (em Ajustes) se quiser guardar.",
   "Nada é compartilhado sozinho: PDFs, cartões e mensagens só saem do celular quando você manda (por exemplo, pelo WhatsApp)."],
  ["Internet e outros serviços",
   "Para funcionar, o app busca informações em serviços públicos na internet: previsão do tempo e do mar (Open-Meteo), mapas (OpenStreetMap e Esri), fotos dos peixes (Wikimedia Commons), imagens de satélite da clorofila no mar (NASA GIBS, domínio público) e a transmissão da rádio Costa Azul FM.",
   "Nesses pedidos o celular informa o endereço de internet (IP) e o ponto do mapa consultado, como acontece ao abrir qualquer site. Esses serviços têm políticas próprias.",
   "Atualizações: ao abrir o app com internet (no máximo a cada 6 horas; dá para desligar em Ajustes), o app pergunta ao GitHub, onde o Pesca CF é publicado, se existe versão nova. A versão nova só é baixada quando você toca em Atualizar, e o próprio Android pede a sua confirmação para instalar.",
   "Contador de downloads: na mesma consulta, o app lê o número público de downloads do Pesca CF no GitHub. O seu número de pescador é a quantidade de downloads no dia em que o seu celular viu o contador pela primeira vez. Ele fica guardado só no seu celular: o app não envia nada sobre você e não existe cadastro.",
   "Tempo de pescarias passadas: quando uma pescaria é de um dia que já passou, o app pede ao Open-Meteo o tempo daquela data. Vai só a data e uma posição arredondada (cerca de 1 km), nunca o ponto exato.",
   "O app não envia seu nome, suas fotos nem suas pescarias para esses serviços."],
  ["Permissões do celular",
   "Localização: marcar o ponto da pescaria e mostrar a previsão do lugar. Câmera e fotos: guardar as fotos dos peixes. Microfone: gravar anotações de voz, só quando você aperta para gravar. Bluetooth e Wi-Fi: trocar as pescarias com a dupla. Instalar apps: só para instalar a atualização do Pesca CF que você pediu. Notificações: lembretes, avisos e os controles da rádio.",
   "Você pode negar qualquer permissão. Só a função que depende dela deixa de funcionar."],
  ["Crianças",
   "O app pode ser usado por toda a família. Crianças devem pescar sempre com um adulto por perto."],
  ["Conteúdo de terceiros",
   "As fotos de peixes e iscas são de autores do Wikimedia Commons e do iNaturalist, com licenças livres (domínio público CC0 ou Creative Commons com crédito), e aparecem com o nome do autor e a licença de cada uma. Os mapas mostram os créditos do OpenStreetMap e da Esri. O traçado dos rios vem do OpenStreetMap (licença ODbL), por meio do Overture Maps.",
   "O QR Code do app é gerado no próprio celular com a biblioteca QR Code Generator, de Kazuhiko Arase (licença MIT). QR Code é marca registrada da DENSO WAVE.",
   "Nomes e marcas de terceiros (como Costa Azul FM, Instagram e WhatsApp) pertencem aos seus donos. A rádio é a transmissão original da emissora."],
  ["Limites de responsabilidade",
   "O app é oferecido de graça, do jeito que está. Fazemos o possível para mantê-lo correto e atualizado, mas não garantimos que ele esteja sempre sem erros ou disponível.",
   "Nos limites permitidos pela lei brasileira, não respondemos por multas, perdas, acidentes ou danos que resultem de decisões tomadas com base nas informações do app."],
  ["Uso correto",
   "Não use o app para pesca ilegal nem para incomodar outras pessoas. Não copie nem venda o app ou o conteúdo dele como se fosse seu."],
  ["Mudanças nestes termos",
   "Estes termos podem ser atualizados. Quando mudarem, o app avisa e mostra a data da nova versão."],
  ["Contato",
   "Dúvidas, sugestões ou pedidos: Instagram @mateus_pulido. Estes termos seguem as leis do Brasil, incluindo o Código de Defesa do Consumidor e a Lei Geral de Proteção de Dados (LGPD)."]
];
function termosHtml(primeiraVez){
  var h = "<div class='px-title'><div><h2>Termos de uso e privacidade</h2><i>Versão " + TERMOS_VERSAO + " · " + TERMOS_DATA + "</i></div></div>";
  h += "<div class='tm-resumo'><b class='tm-rt'>O principal, em poucas palavras</b>" + TERMOS_RESUMO.map(function(r){ return "<div class='tm-ri'>" + I(r[0] === "gift" ? "heart" : r[0] === "phone" ? "lock" : r[0]) + "<div><b>" + esc(r[1]) + "</b>" + esc(r[2]) + "</div></div>"; }).join("") + "</div>";
  h += TERMOS.map(function(s, i){ return "<div class='tm-sec'><h3><span>" + (i + 1) + "</span>" + esc(s[0]) + "</h3>" + s.slice(1).map(function(p){ return "<p>" + esc(p) + "</p>"; }).join("") + "</div>"; }).join("");
  h += "<div class='tm-pe'>" + (primeiraVez ? "<button class='btn' data-termosok='1'>" + I("check") + "ENTENDI E CONCORDO</button>" : "<button class='btn btn-outline' data-termosok='1'>FECHAR</button>") + "</div>";
  return h;
}
function termosAbrir(primeiraVez){ $("termosBody").innerHTML = termosHtml(primeiraVez); openSheet("sheetTermos"); var sb = $("sheetTermos").querySelector(".sheet-body"); if(sb) sb.scrollTop = 0; }
function termosAceitar(){ try{ localStorage.setItem("cf_termos", TERMOS_VERSAO); }catch(e){} }
function termosAceitos(){ try{ return localStorage.getItem("cf_termos") === TERMOS_VERSAO; }catch(e){ return true; } }
function wireTermos(){
  document.addEventListener("click", function(e){
    if(e.target.closest("[data-termos]")){ e.preventDefault(); e.stopPropagation(); haptic(8); termosAbrir(false); return; }
    if(e.target.closest("[data-termosok]")){ e.stopPropagation(); termosAceitar(); closeSheet("sheetTermos"); return; }
    if(e.target.closest("[data-pok='w']")) termosAceitar();
  }, true);
  if(cfg && cfg.dono && !termosAceitos() && !window.__semTermos) setTimeout(function(){ if(!termosAceitos()) termosAbrir(true); }, 1500);
}
CF.termos = { abrir: termosAbrir, aceitos: termosAceitos, versao: TERMOS_VERSAO, data: TERMOS_DATA, resumo: TERMOS_RESUMO, secoes: TERMOS };
