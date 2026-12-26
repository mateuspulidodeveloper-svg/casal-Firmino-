# Casal Firmino 🎣❤️

App de pescaria e diário do casal **Stefani A. Firmino & Fernando Firmino** (Sketchware Pro, Android).

## O que o app faz

- **Pesca** — previsão de maré, vento, ondas e os peixes que estão dando, hora a hora (o app original). Agora dá para trocar o local da previsão (toque em "Ubatuba, SP ▾").
- **Mapa** — todos os registros no mapa, com cores por tipo (pescaria, família, passeio, data especial). Botão **+** registra no ponto escolhido. O mapa guarda no celular os pedaços já vistos, então funciona sem internet nos lugares que vocês já abriram.
- **Registrar (+)** — pescaria ou momento em família / passeio / data especial, com:
  local (GPS ou no mapa), quem estava (o casal e a família), peixes (espécie, quantidade, peso, tamanho, quem pegou, se foi devolvido), iscas, nota de 1 a 5 estrelas, fotos (câmera ou galeria) e anotações. As condições do mar (maré, ondas, vento, água, lua) são preenchidas sozinhas.
- **Diário** — linha do tempo por mês, busca, filtros e "Neste dia, em outros anos".
- **Nós** — contador de dias juntos, placar do casal (quem pescou mais), recordes, peixes mais pescados, melhores pontos e a maré/lua que mais deu peixe para vocês.
- **Sincronizar os dois celulares** — quando os celulares estão perto (**Bluetooth**) ou na mesma rede **Wi-Fi** (inclusive roteador de um dos celulares), os registros e fotos de um aparecem no outro sozinhos, sem internet. Basta um registrar. Edições e exclusões também viajam. Opção para continuar sincronizando com o app fechado.
- **Novidades da versão 4.7**
  - A rádio agora toca num **serviço nativo do Android** (`android/java/CfRadio.java`): continua com o app em segundo plano e com a tela apagada. Notificação com Pausar/Tocar e Parar, controles na tela de bloqueio e nos fones (MediaSession), pausa em ligações (foco de áudio), mantém o Wi-Fi acordado e reconecta sozinha se o sinal cair. Ao reabrir o app, o botão já mostra se a rádio está tocando. No navegador continua como antes.
- **Novidades da versão 4.6 (teste)**
  - **Rádio Costa Azul FM 103.1 ao vivo** (com o logo da rádio) (transmissão `https://cast2.hoost.com.br:8490/stream`, a mesma do projeto da rádio): botão flutuante azul que dá para arrastar (fica do lado e na altura onde a pessoa soltar). Toque abre o player com play/pausa, volume, equalizador animado, status ("Ao vivo", "Conectando…", "Sinal caiu, reconectando…") e link para o site da rádio. Continua tocando ao trocar de tela, ao minimizar o player e com o app em segundo plano. Reconecta sozinha quando o sinal cai. Liga/desliga em Ajustes > Na pescaria > "Rádio Costa Azul (teste)". Código em `app/parts/extras8.js`.
- **Novidades da versão 4.5**
  - PDFs com o **logotipo escrito** "CASAL Firmino" (Cinzel + Playfair dourado, com fio e ponto dourados) no lugar do ícone do app: capa do livro, última página do dia e página final do livro. Créditos sem repetir o logotipo.
  - Dois pop-ups ao abrir o app: primeiro o do **Casal Firmino** (em destaque); ao fechar, aparece o do **desenvolvedor** com o logotipo MP animado, "Mantenha o app em dia" e botão dourado "Seguir @mateus_pulido" para atualizações e novidades.
- **Novidades da versão 4.4**
  - Mapa travado na região de Ubatuba (de Tabatinga a Picinguaba, com a Ilha Anchieta): não sai da região nem afasta além da cidade.
  - Pop-up do Instagram no meio da tela.
  - Créditos em tudo o que é exportado: logo do Casal Firmino + "Siga @firminocasal no Instagram" e logotipo MP + "App por Mateus Pulido · @mateus_pulido". PDF do dia (logo na capa, créditos na última página), livro do mês/ano (logo na capa e página final de créditos, que antes faltava), cartão da pescaria e todas as telas da retrospectiva.
- **Novidades da versão 4.3**
  - Tela inicial começa pelo mar e clima: quadro com os 6 números, dias, horário e as abas. A aba **Mar e clima** (antiga Detalhes, com a maré) é a primeira e já abre selecionada; depois Agenda e Peixes.
  - O cartão do dia (saudação, desafio, peixes da estação, Registrar / Começar agora) foi para o fim da tela. A pescaria em andamento continua no topo.
- **Novidades da versão 4.2**
  - Sem a paisagem (praia com varas) em todo o app: na boas-vindas, comemoração, cartão, PDF e retrospectiva entra o logo do app.
  - Quadro principal com 6 números: Vento, Maré, Maré baixa, Chuva, **Pressão** (hPa, subindo/caindo/estável comparando 3 h antes e depois) e **Água** (temperatura do mar).
  - Splash mais profissional: fundo liso, logo com entrada suave, nome, linha dourada, "Maré · Vento · Pesca" e barra de carregamento; a marca MP fica pequena e discreta no rodapé ("por MP").
  - Pop-up do Instagram aparece **toda vez que o app abre**, logo depois da splash (espera se houver outra janela). @firminocasal em destaque; @mateus_pulido só numa linha pequena no rodapé. Nos Ajustes o cartão Sobre continua grande.
- **Novidades da versão 4.1 (perfil neutro)**
  - Boas-vindas pergunta "Como você vai pescar?": **Sozinho(a)** ou **Em casal ou dupla**, com o nome da pessoa (e de quem pesca junto). Pode mudar depois em Ajustes > Quem pesca.
  - Cada instalação tem o próprio **código da dupla** (6 letras/números, aleatório). Antes todos usavam "FIRMINO", e celulares de desconhecidos poderiam trocar dados entre si. Para parear, digita-se o mesmo código nos dois celulares.
  - Sozinho(a): sem sincronização, sem placar, contador ou bilhetes; "Nós dois" vira "Meus números" (ícone de troféu) e os textos falam com uma pessoa só.
  - Placar, desafio da semana, retrospectiva, PDF e "quem pegou" usam os nomes escolhidos. Quem já usava o app (Stefani e Fernando) continua em casal, com o mesmo código.
- **Novidades da versão 4.0 (versão pública)**
  - Sem personagens: no lugar deles, ilustrações do mar (duas varas na praia, boias, peixe saltando, sol e lua); avatares viram a inicial do nome. O cartão "Personagens do casal" saiu dos Ajustes.
  - **Splash** de abertura: logo do Casal Firmino, nome e "feito por" com o logotipo **MP** (vetorizado do original, dourado, sem fundo): o contorno se desenha, o dourado preenche, passa um brilho e uma onda balança. Some sozinha em ~4 s (só CSS, não trava) e tocar pula.
  - **Instagram**: cartão "Sobre o Casal Firmino" nos Ajustes (homenagem ao casal, botão em destaque para @firminocasal, @mateus_pulido para novidades e "Indicar o app"); "@firminocasal" no cabeçalho; pop-up de divulgação a partir da 2ª abertura, no máximo a cada 3 dias, depois de ~45 s de uso e nunca no meio de uma pescaria ("Já sigo" pausa por 45 dias). O cartão da pescaria, o texto compartilhado e o PDF levam "@firminocasal".
  - Ponte Android: `abrirLink(url)` abre o app do Instagram (ou o navegador).
- **Novidades da versão 3.7**
  - No quadro principal, "Ondas" virou **Maré**: altura no horário escolhido e se está subindo ou descendo; fica destacado com "boa p/ corrupto" quando a maré está boa para iscas da areia. A barra de horário também mostra a maré no lugar da onda. As ondas continuam na agenda e em Detalhes.
- **Novidades da versão 3.6**
  - **Coeficiente de maré** no painel da maré, com barras dos 7 dias (toque para ir ao dia) e explicação. Estimado pela variação do dia: coef ≈ 90 × variação − 2; conferido com as marés de Ubatuba de 16 a 23/11, diferença média de ~3 pontos. Aparece também na avaliação do corrupto.
- **Novidades da versão 3.5**
  - Maré calibrada para Ubatuba com 19 horários de maré conferidos (16 a 19/11/2026): altura = 1,02 × modelo + 0,67 m, com o modelo 40 min adiantado. Erro médio de 5 cm (antes 9 cm); subindo/descendo bate em 18 de 19.
- **Novidades da versão 3.4**
  - Ondas do **mar aberto** (modelo europeu ECMWF, 25 km), a medida usada na maioria das previsões de onda: em 16/11 deu 1,04–1,20 m contra 1,2 m observado (antes 0,90–1,00 m). Opção "Perto da costa" em Ajustes > Na pescaria.
- **Novidades da versão 3.3**
  - Agenda com **tatuí** e **corrupto** separados. Tatuí depende das ondas; corrupto depende da maré seca (escala da tábua, padrão até 0,3 m) com mar até 0,9 m, de 1h30 antes a 1 h depois da baixamar.
  - A agenda usa a onda e a maré do horário escolhido (de 20 em 20 min), e a "próxima" busca só de dia. Se nada ficar bom na semana, mostra o melhor momento (mar mais calmo / maré mais seca) em vez de repetir o horário atual.
  - Gráfico: anel dourado na baixamar boa para corrupto. Aba Iscas e lembretes também separam tatuí e corrupto. Ajuste "Maré seca boa para corrupto" (0,1 a 0,5 m) em Ajustes > Na pescaria.
- **Novidades da versão 3.2**
  - Maré **ajustada com a tábua oficial da Marinha** (Porto de São Sebastião, novembro de 2025, 83 marés comparadas com o modelo do mesmo período). O modelo acertava o tamanho da maré, mas usava outro zero e adiantava a baixamar ~35 min e a preamar ~12 min. Agora as alturas ficam na escala da tábua (0,0 a 1,3 m; nível médio 0,64 m) e os horários são corrigidos. Erro médio depois do ajuste: ~10 cm e 20–30 min.
  - Ajustes > Na pescaria: escolher "Tábua da Marinha" (padrão) ou "Nível médio".
- **Correções da versão 3.1.1**
  - O aviso vermelho "Tempo esgotado - usando último cache" aparecia mesmo com a previsão atualizada (um relógio de 12 s sempre trocava o aviso). Agora mostra "Atualizado às HH:MM", e só avisa se a previsão realmente não chegou.
  - Previsão baixa com mais paciência (20 s, e tenta de novo), clima e mar separados (um falhar não derruba o outro) e atualiza sozinha ao voltar para o app ou quando a internet volta, se tiver mais de 30 min.
  - Maré: "Maré mais baixa" considera a baixamar logo depois da meia-noite (ou logo antes), para bater com a curva; a lista mostra essas viradas vizinhas mais apagadas.
- **Novidades da versão 3.1**
  - Personagens com expressão serena na maior parte do tempo e um sorriso leve, de boca fechada, de vez em quando. Sorriso aberto só comemorando, com peixe na mão ou quando alguém toca neles.
  - Stefani sempre com o cabelo cacheado (saíram liso, rabo e curtinho; a cor continua livre).
  - Animações: sobrancelhas que levantam, peso do corpo trocando de pé, pulinhos ao comemorar, entrada suave dos personagens. Tocar num personagem mostra um balão com uma dica (próxima maré, tatuí) ou uma frase.
  - Correção: o ícone de "mudar o cabelo" aparecia gigante nos Ajustes.
- **Novidades da versão 3.0**
  - **Maré do dia** refeita: hora da preamar e da baixamar com minutos (antes era arredondada para a hora cheia, com até 30 min de erro), altura com 2 casas, sem "marés falsas" do modelo. Gráfico nítido com horas, noite, faixa boa para tatuí, "agora" e o horário escolhido (toque no gráfico para escolher). Resumo: maré mais baixa, mais alta, menor onda e se está enchendo ou vazando (cm/h).
  - Botões **?** discretos explicando maré, gráfico, horário, ondas do tatuí e conexão. A ajuda avisa que a altura aqui é do nível médio do mar (a tábua da Marinha usa outro zero): compare os horários, não as alturas.
  - Dia e horário de **20 em 20 minutos** (− 20 min, Agora, + 20 min), com os valores calculados entre as horas.
  - No topo, entre ondas e chuva: **maré mais baixa do dia** (hora e altura). Embaixo das ondas: a menor onda do dia.
  - Tatuí e corrupto: bom com ondas **até 0,3 m** (padrão), ajustável em Ajustes > Na pescaria (0,2 a 0,6 m).
  - Botão de **atualizar clima e mar** no cabeçalho.
  - Menu **Conectar os celulares** (toque no ícone do casal): situação, lista do que falta com botão para arrumar, sincronizar, procurar de novo, IP, registro.
  - Bluetooth mais confiável: métodos novos do Android 13+, vigia contra envio travado, busca renovada a cada 9 min, espera entre tentativas que cresce, troca para Wi-Fi depois de falhas e reinício da busca se nada for achado em 3 min.
- **Novidades da versão 2.9**
  - **68 espécies na coleção** (28 novas, com foto sem fundo): porquinho, peixe-voador, coió, peixe-porco, cabrinha, trilha, peixe-rei, maria-luísa, guaivira, palombeta, ubarana, budião, manjuba, pargo, namorado, cioba, caranha, dentão, xaréu, atum, cherne, agulhão-vela, raia-manteiga, raia-viola, moreia, mangangá, niquim e mero.
  - Coleção: grupos "Cuidado ao pegar" e "Protegidos" (com como manusear e soltar), filtro "Da estação", meses em que cada peixe aparece mais, "Como diferenciar" os parecidos, "Na cozinha", regras em destaque, busca por nomes caiçaras e **medalhas**.
  - Tela Hoje: peixes da estação, bilhete do outro, próxima pescaria planejada, desafio da semana com placar, lembrança do dia e aviso de trocar a linha; atalhos "O que levar", "Planejar" e "Bilhete".
  - Pescaria em andamento: anotação por voz, aviso quando a maré virar, alerta de mudança de tempo, hora de volta (manda onde estão no WhatsApp e avisa se passar da hora), caminho gravado no mapa e no PDF, tela sempre ligada, modo sol forte e tela vermelha para a noite.
  - Antes de sair: lista do que levar (com as iscas da caixa), pescaria planejada (aviso na véspera com a previsão) e equipamentos (qual pega mais peixe, hora de trocar a linha).
  - Mapa de calor (todas, nesta maré, nesta época). Painel de gastos por tipo. Retrospectiva do ano em telas, para mandar no WhatsApp. Cópia de segurança automática toda semana. Widget pequeno com a próxima maré e "começar pescaria". Modo economia.
- **Novidades da versão 2.8**
  - **Memória do dia em PDF** (botão "Memória PDF" na pescaria): capa com a foto escolhida, quem estava (com foto ou personagem), "o dia e o mar" (frase do momento, mosaico da paisagem, nota da pesca, maré, ondas, vento, água, lua, tempo e o mapa do lugar), peixes do dia (foto da espécie ao lado da foto de vocês, peso, tamanho, isca, quem pegou, selo de espécie nova), linha do tempo (início, peixes, anotações e fim, com os momentos; vídeos aparecem com a capa e o selo "vídeo") e a página de vocês (dias juntos, nº da pescaria, coleção e espécies novas).
  - Antes de gerar: escolher as fotos que entram, a foto da capa e o formato (A4 para guardar e imprimir, ou tela cheia para o celular). Salva em Downloads ou vai direto para o WhatsApp.
  - **Livro de pesca** (botão "Livro" no diário): este mês, mês passado, este ano, ano passado ou tudo, num PDF só, com capa, índice, cada pescaria e os números do período.
  - O cartão "Consultar o tempo" da 2.7 saiu; a previsão voltou a ser como antes.
- **Novidades da versão 2.7**
  - Sem tela de abertura: o app abre direto, com um esmaecer rápido. Os painéis não usam mais desfoque, que pesava no celular.
  - **Coleção**: a foto da espécie fica sempre em destaque (para reconhecer o peixe). As fotos de vocês ficam dentro da ficha ("Fotos de vocês"), e a grade mostra quantas fotos tem de cada peixe.
  - **Tour de boas-vindas** ao escolher de quem é o celular (dá para ver de novo em Ajustes > Como usar).
  - **O dia e a paisagem**: fotos e vídeos do lugar, do céu e do mar, o tempo e uma frase sobre o momento. No celular da Stefani a seção vem em destaque logo depois dos peixes. Aparece na ficha da pescaria, no novo modo "Paisagens" do diário e como botão na pescaria ao vivo.
  - **Efeitos**: vibração em todos os toques (efeitos nativos do Android), brilho no ponto do toque, transição entre telas, ícones da barra que "saltam".
- **Novidades da versão 2.6**
  - **Vídeos** nas pescarias e em cada peixe (da galeria ou filmando na hora, até 2 minutos). Aparecem com o selo de "play" e tocam no visualizador. Passam para o outro celular pelo Wi-Fi (pelo Bluetooth vai só a capa; o vídeo segue quando estiverem no mesmo Wi-Fi).
  - **Pescaria em aberto (ao vivo)**: "COMEÇAR AGORA" na tela Hoje. Durante o dia, somem peixes, fotos, vídeos e anotações com hora, até tocar em "Finalizar". O botão + vira atalho para a pescaria em andamento; nas outras telas aparece um aviso de "pescaria em andamento". Se os dois celulares somarem coisas ao mesmo tempo, tudo se junta.
  - **Cadastro de pessoas**: Stefani, Fernando e quem pesca junto, com nome, apelido e foto de perfil. A miniatura da foto aparece quando a pessoa entra numa pescaria. Vai para o outro celular.
  - **Abertura nova**: amanhecer em Ubatuba (serra, ilha, sol nascendo, canoa com o casal pescando, pássaros e ondas) enquanto o app carrega, com transição suave para o app.
  - **Título estilizado** "Casal Firmino" (fontes Cinzel e Playfair Display, embutidas).
  - **Fundo mais calmo e cinematográfico**: menos peixes e bolhas, sem saltos, movimento lento e vinheta nas bordas.
  - **Personagens**: barba e bigode do Fernando numa peça só; os dois ficam sérios a maior parte do tempo e sorriem de vez em quando; sem coração no Fernando.
  - Fotos dos peixes e iscas sem créditos na tela.
- **Novidades da versão 2.5**
  - **Caixa de iscas** (aba Iscas, na tela Peixes): camarão, tatuí, corrupto, sardinha, lula, minhoca-da-praia, marisco, siri e iscas artificiais, cada uma com foto real sem fundo, como conseguir, como guardar, dica e os peixes que ela pega. Botões + e − para dizer quanto vocês têm (dúzia, unidade, kg), aviso de "acabando" e ao registrar uma pescaria o app oferece tirar a isca usada. A caixa vai para o celular do outro.
  - **Lembretes de maré**: o celular avisa antes da hora boa para pescar, da hora boa para pegar tatuí e corrupto e (opcional) antes de cada maré, mesmo com o app fechado. Nada de aviso de madrugada: vira um aviso na véspera às 20h. Voltam sozinhos depois de reiniciar o celular.
  - **Widget da tela inicial**: nota da pesca, maré (com a curva das próximas horas), ondas, temperatura da água, vento, lua e a próxima hora boa.
  - **Mapa**: tocar em qualquer lugar mostra um alfinete com "salvar ponto aqui", "registrar pescaria aqui" e "ver previsão daqui"; segurar o dedo abre direto o cadastro do ponto.
  - **Ícone e abertura novos**: anzol dourado e peixe sobre o mar; a abertura anima o anzol, o peixe e as ondas.
  - **Personagens**: rosto da Stefani mais fino; movimentos mais suaves (piscar, olhar para os lados, inclinar a cabeça, a vara balança e dá umas fisgadas, aceno no tchau) e um pulinho com coração quando vocês tocam neles.
  - Tela Hoje mostra a caixa de iscas e o próximo lembrete; a ficha de cada peixe mostra as iscas que pegam ele (e quanto tem na caixa).
- **Novidades da versão 2.4**
  - Fotos reais das 40 espécies, já dentro do app (funcionam sem internet): cada peixe recortado sem fundo, virado para a esquerda, endireitado e com a cor acertada, todos no mesmo tamanho de quadro. A ficha mostra autor e licença (Wikimedia Commons); quando não havia boa foto da espécie exata, usa uma muito parecida e avisa.
  - Personagens em vector art feitos a partir das fotos do casal, com pequenos movimentos: piscam os olhos, respiram e o cabelo balança.
  - Só o cabelo da Stefani é personalizável (uma ou várias cores, degradê ou mechas, corte). O resto dos dois personagens segue as fotos.
- **Novidades da versão 2.3**
  - **Peixes de Ubatuba** (aba nova): coleção com 40 espécies para desbloquear. Cada uma tem desenho próprio, nome científico, onde aparece em Ubatuba, época, isca, tamanho comum, dica, cuidados (tamanho mínimo, defeso, espécies protegidas), "como pescar" e a nota de agora pela previsão do mar. Bloqueadas aparecem como silhueta; ao pescar, a foto de vocês vira a capa e a ficha mostra quantos pegaram, o maior, a primeira vez e as fotos.
  - **Metas** do casal ou de cada um (pescar uma espécie, total de peixes, espécies diferentes, peixe pesado/grande, ir pescar N vezes; sem prazo, no mês ou no ano), com barra de progresso, ideias prontas e comemoração ao cumprir. Vão para o outro celular.
  - Registrar ficou mais simples: a pescaria começa pelos peixes; o peixe é escolhido numa grade com desenhos e busca (ou nome escrito à mão); detalhes (título, modalidade, isca, equipamento, tempo, mar, anotações) ficam recolhidos em "Mais detalhes". Peixe novo na coleção ganha comemoração.
  - Diário com filtro por peixe e modo **Fotos** (galeria): ache rápido a foto ou a pescaria de um peixe. Na foto aberta há "Ver pescaria".
  - Tela **Hoje**: saudação, peixes que estão bons agora, metas em andamento, última pescaria e botão de registrar. "Nós" foi para o coração no topo.
  - Apagar pescaria ou meta tem **Desfazer**.
  - Personagens refeitos com traço mais profissional: olhos com íris, sombreado nas roupas e no rosto, vara com molinete. O cabelo cacheado da Stefani virou uma massa de cachos com volume, e cada cacho recebe a cor certa (degradê pela altura, mechas seguindo os fios), com um balanço leve.
- **Novidades da versão 2.2**
  - App só de pescarias (saíram família, passeio e datas especiais; registros antigos desses tipos viram pescaria).
  - Mapa com **satélite** (Esri) e satélite com nomes. Na primeira vez com internet o app baixa sozinho o mapa de Ubatuba (Tabatinga a Camburi) para usar sem sinal; dá para baixar qualquer outra área pelo botão de camadas. O download respeita o limite do OpenStreetMap (até 250 partes de zoom alto por vez).
  - Lista de peixes conferida para Ubatuba (robalo, corvina, betara, pampo, tainha, parati, carapeba, xerelete, espada, pescada, bagre, sargo, marimbá, salema, caratinga, cavala, sororoca, carapau, lula...). Saíram os de água doce de outras regiões (tilápia, tambaqui, pacu, traíra, tucunaré) e as iscas (tatuí, corrupto). O nome do peixe agora é um campo livre: toca num nome sugerido ou escreve qualquer um.
  - Compartilhar no **WhatsApp** com fotos: cartão da pescaria (foto, peixes, estrelas e os personagens) + fotos do dia e dos peixes; também "outros apps" e "salvar na galeria" (pasta Casal Firmino). Cada foto aberta também tem botão de enviar.
  - **Personagens do casal** (baseados nos bonecos e fotos enviados) em várias poses de pesca: pescando, mostrando o peixe, comemorando, sentados no cooler, acenando e juntos com coração. Aparecem na boas-vindas, no diário vazio, no placar, no contador do casal, na sincronização, na comemoração ao salvar peixe e no cartão. Os avatares viraram as cabeças dos personagens.
  - Perfil de cada um (Ajustes > Personagens do casal): Stefani pode trocar a cor do cabelo com **uma ou várias cores juntas** (degradê ou mechas), corte, óculos, pele, boné/chapéu/viseira, roupas, sardas, piercing e colar; Fernando tem barba, boné, óculos etc. O visual vai para o celular do outro.
  - Ícone novo com os dois personagens no mar ao pôr do sol (gerado por `node tools/icon.js`).
- **Novidades da versão 2.1**
  - Fotos para **cada peixe** pescado (além das fotos do dia). Tocar no peixe edita; as fotos aparecem no detalhe, no "Mural das capturas" e viajam na sincronização.
  - Peixe com quantidade (+/−), quem pegou, peso, tamanho, isca, hora, observação e "devolvido ao mar". As espécies mais pescadas por vocês aparecem primeiro.
  - Registro com hora de início e fim (tempo pescando), clima, equipamento, gastos, favorito, tipo de momento (aniversário, viagem, trilha...), "lugares salvos" para escolher o local num toque, botão **Repetir** (mesmo lugar e turma) e rascunho automático (se fechar sem salvar, dá para continuar depois).
  - Mapa organizado: marcadores próximos se juntam num grupo com a contagem; filtros por tipo, pessoa, ano, peixe e favoritos; lista de **lugares** com busca e ordenação (mais visitados, mais peixes, recentes); ficha de cada lugar; **pontos de pesca salvos** (sem precisar de registro), que também vão para o outro celular.
  - Ícones desenhados (SVG estilizado por CSS) no lugar de todos os emojis.
- **Cópia de segurança** — salva tudo (registros + fotos) num arquivo `.json` em Downloads, para enviar ao Drive/WhatsApp e restaurar depois.

## Site para baixar o app (GitHub Pages)

O site fica em `docs/` (página em `docs/index.html`, imagens em `docs/site/`, versão web do app em `docs/app/`, gerada pelo `tools/build.py`).

1. **Ligar o site:** no GitHub, *Settings → Pages → Build and deployment → Deploy from a branch*, escolha o branch do app e a pasta **/docs**. O endereço fica `https://mateuspulidodeveloper-svg.github.io/casal-Firmino-/`.
2. **Publicar uma versão do APK:** troque `docs/download/CasalFirmino.apk` pelo APK novo e atualize `docs/download/versao.json` (versão, tamanho em bytes, data e SHA-256). O APK precisa ser exportado e assinado **do mesmo jeito** que o anterior, senão não instala por cima. (Também dá para publicar como *Release* no GitHub com um `.apk` anexado: se a release for mais nova, o site usa ela.)
3. O botão **Baixar o app** do site mostra a versão, o tamanho e a data, e baixa direto do repositório.

## Como instalar no Sketchware Pro

**Opção 1 — restaurar o backup (recomendado):**
1. Copie `dist/CasalFirmino.swb` para o celular.
2. No Sketchware Pro: menu ⋮ → **Restaurar projeto** (Restore) → escolha o arquivo.
3. Abra o projeto e gere o APK. Instale nos **dois** celulares.

**Opção 2 — colar no seu projeto atual:**
1. Na tela `main`, mantenha o WebView `webview1` e o View Binding ligado.
2. Cole o conteúdo de `dist/CasalFirmino_onCreate.java` no bloco **add source directly** do `onCreate`.
3. Adicione as permissões de `sketchware/permission.json` (Bluetooth, localização, Wi-Fi, câmera, notificações).
4. Opcional (sincronizar com o app fechado): adicione `android/java/CfServico.java` em Java personalizado e o conteúdo de `android/app_components.txt` no AndroidManifest (componentes do app).

## Primeiro uso

1. Em cada celular escolha de quem ele é (Stefani ou Fernando).
2. Aceite as permissões (Localização, Dispositivos por perto/Bluetooth, Câmera, Notificações).
3. Deixe Bluetooth e Localização ligados. Pronto: com os dois apps abertos e perto, o selo no topo mostra "Fernando perto" / "Stefani perto" e os registros se igualam.
   Se não achar: **Ajustes → Diagnóstico** mostra o que falta, e **PELO IP** conecta direto pela rede.

O "código do casal" (padrão `FIRMINO`) precisa ser o mesmo nos dois celulares.

## Para quem for mexer no código

```
app/casal.html        app original (previsão) com os pontos de encaixe
app/parts/            novas telas: cf.css, screens.html, sheets.html, cf.js (diário, mapa, sync), expose.js
app/peixes_fotos/     fotos recortadas dos peixes (.webp), escolhas.json e creditos.json
app/iscas_fotos/      fotos recortadas das iscas (python3 tools/fotos_peixes.py --iscas tatui ...)
app/parts/iscas.js    catálogo de iscas; extras.js: caixa de iscas, lembretes e widget; extras2.js: pescaria ao vivo e pessoas; extras3.js: paisagem, tour e efeitos; memoria.js: memória e livro em PDF; extras4.js e extras5.js: ideias da 2.9; extras6.js: ajudas, atualizar, limite do tatuí e menu de conexão (3.0); extras7.js: Instagram, pop-up, Sobre e splash (4.0); mp.svg: logotipo MP; peixes_mais.js: espécies novas e informações extras; logo.svg: ícone
app/fonts/            fontes do título (Cinzel, Playfair Display — licença OFL)
app/vendor/           Leaflet 1.9.4 (embutido para funcionar sem internet)
android/onCreate.java ponte Android: Bluetooth (GATT), Wi-Fi (UDP + TCP), fotos, arquivos, notificações
android/java/         CfServico (serviço em primeiro plano), CfAviso (lembretes agendados), CfWidget (widget)
android/res/          layout e configuração do widget (vão para files/resource do projeto Sketchware)
sketchware/           arquivos do projeto Sketchware (tela, permissões, ícone)
tools/fotos_peixes.py baixa e padroniza as fotos dos peixes (python3 tools/fotos_peixes.py tainha robalo ...)
tools/build.py        gera dist/ (HTML, código onCreate e o .swb criptografado)
tests/sync_test.js    teste com dois "celulares" sincronizando (Playwright)
tests/prev_test.js    teste da previsão com maré de mentira conhecida (horários, 20 min, tatuí, conexão)
```

```
python3 tools/build.py          # gera dist/
python3 tools/verify_swb.py     # confere o .swb
node tests/sync_test.js         # testa app + sincronização
node tests/prev_test.js         # testa maré e previsão (sem internet)
tools/javacheck/check.sh android-all.jar   # compila a ponte Java contra a API do Android
```
