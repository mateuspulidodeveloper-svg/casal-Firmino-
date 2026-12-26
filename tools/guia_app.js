/* Guia completo do app (PDF A4) — como o Pesca CF funciona por dentro e por fora.
   Uso: CF_ASSETS=.../assets2.json CF_TELAS=<pasta com as capturas> CF_CAPS=<pasta com c_player.png> node tools/guia_app.js */
const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const T = (process.env.CF_TELAS || ".") + "/", C = (process.env.CF_CAPS || ".") + "/";
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/PescaCF_Guia_Completo_do_App.pdf";
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
const tela = (n) => b64(T + n + ".png");
const CA = b64("/home/user/casal-Firmino-/app/parts/radio_logo.png");
const logo = (w, r) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${r === undefined ? w * .24 : r}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const cel = (src, w) => `<div class="cel" style="width:${w}px;height:${Math.round(w * 2.164)}px"><img src="${src}"></div>`;
const ic = (d) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  sol: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  livro: ic('<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>'),
  mais: ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  peixe: ic('<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>'),
  mapa: ic('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  eng: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  radio: ic('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8 17 3"/><circle cx="8" cy="14" r="2.5"/><path d="M14 12h4M14 16h4"/>'),
  nuvem: ic('<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z"/>'),
  onda: ic('<path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M6 9c1-3 4-5 8-4"/>'),
  lua: ic('<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>'),
  cel: ic('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'),
  escudo: ic('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  sino: ic('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
  bt: ic('<path d="m7 7 10 10-5 4V3l5 4L7 17"/>'),
  globo: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  fala: ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
  relogio: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  termo: ic('<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>'),
  vento: ic('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>'),
  chuva: ic('<path d="M7 14h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 5a4.5 4.5 0 0 0 1 9z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>'),
  baro: ic('<circle cx="12" cy="13" r="8"/><path d="M12 13l4-4M8 5.5 7 3M16 5.5 17 3"/>'),
  lampada: ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
  ok: ic('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
  x: ic('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>'),
};
const FONT = A.fonts;
let pg = 0;
const pagina = (sec, titulo, corpo, cls) => { pg++; return `<section class="pg ${cls || ""}"><div class="topo"><span class="sec">${sec}</span><span class="marca">PESCA CF · Guia completo do app</span><span class="num">${String(pg).padStart(2, "0")}</span></div>${titulo ? `<h1>${titulo}</h1>` : ""}${corpo}<div class="rod">Casal Firmino · Ubatuba · app gratuito</div></section>`; };
const fale = (t) => `<div class="fale"><div class="fale-t">${I.fala} Para falar na reunião</div><p>${t}</p></div>`;
const regra = (titulo, t, cor) => `<div class="regra ${cor || ""}"><div class="regra-t">${titulo}</div>${t}</div>`;
const chip = (t, c) => `<span class="chip ${c || ""}">${t}</span>`;

/* ---------- organograma das telas (HTML) ---------- */
const no = (icon, nome, sub, itens, cor) => `<div class="no ${cor || ""}"><div class="no-h">${icon}<div><b>${nome}</b><small>${sub}</small></div></div><ul>${itens.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;
const organograma = `
<div class="org">
  <div class="org-raiz">${logo(54)}<div><b>Pesca CF</b><small>Abrir o app &rarr; abertura &rarr; boas-vindas (só na 1ª vez) &rarr; tela Hoje</small></div></div>
  <div class="org-tronco"></div>
  <div class="org-barra"><span>Menu de baixo (sempre visível)</span></div>
  <div class="org-linha">
    ${no(I.sol, "Hoje", "previsão", ["Cartão do momento", "7 dias + régua de horário", "Aba <b>Mar e clima</b>: maré do dia, curva, coeficiente, tudo do tempo", "Aba <b>Agenda</b>: pesca, tatuí e corrupto agora e a próxima hora boa", "Aba <b>Peixes</b>: 14 espécies com nota da hora", "Sugestão de pesca"], "c1")}
    ${no(I.livro, "Diário", "suas pescarias", ["Lista, fotos e paisagem", "Busca e favoritos", "Livro do mês / do ano (PDF)", "Memória do dia em PDF", "Retrospectiva do ano"], "c2")}
    ${no(I.mais, "Botão +", "registrar", ["Pescaria ao vivo: começa agora e vai somando", "Registro rápido de uma pescaria", "Marcar ponto no mapa", "Peixe pescado com foto"], "c3")}
    ${no(I.peixe, "Peixes", "coleção", ["Coleção de 68 peixes + medalhas", "Ficha de cada peixe com <b>Pesca legal</b>", "Metas e desafio da semana", "Iscas (9) + caixa de iscas", "Equipamentos e gastos"], "c4")}
    ${no(I.mapa, "Mapa", "lugares", ["Pontos de pesca salvos", "Satélite ou mapa de ruas", "Mapa sem internet (baixar)", "Mapa de calor e caminho", "Filtros e lista de lugares"], "c5")}
  </div>
  <div class="org-baixo">
    ${no(I.eng, "Ajustes", "engrenagem no topo", ["Perfil: sozinho(a) ou em dupla", "Conectar celulares (Bluetooth / Wi-Fi)", "Cópia de segurança", "Lembretes, widget, modos de tela", "Rádio liga/desliga", "Sobre, Termos e Pesca legal"], "c6")}
    ${no(I.radio, "Rádio", "botão flutuante", ["Costa Azul FM 103.1 ao vivo", "Toque abre o player", "Continua com a tela apagada", "Pausar/Parar na notificação"], "c7")}
    ${no(I.escudo, "Janelas de apoio", "abrem por cima", ["Termos de uso e privacidade", "Pesca legal em Ubatuba", "Ajuda \"?\" em cada quadro", "Compartilhar e WhatsApp"], "c8")}
  </div>
</div>`;

/* ---------- integração (SVG) ---------- */
const caixa = (x, y, w, h, t, s, cor) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${cor[0]}" stroke="${cor[1]}" stroke-width="1.6"/><text x="${x + w / 2}" y="${y + (s ? h / 2 - 2 : h / 2 + 5)}" text-anchor="middle" class="sv-t" fill="${cor[2] || "#12333c"}">${t}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="sv-s" fill="${cor[2] || "#3d5d66"}">${s}</text>` : ""}</g>`;
const seta = (d, cor, tr) => `<path d="${d}" fill="none" stroke="${cor || "#7c9aa2"}" stroke-width="1.8" ${tr ? 'stroke-dasharray="5 4"' : ""} marker-end="url(#ponta${cor === "#c9963a" ? "O" : cor === "#2a8c80" ? "V" : ""})"/>`;
const AZ = ["#e5f1f8", "#3d86b8"], VE = ["#dff2ee", "#2a8c80"], OU = ["#fbf0d9", "#c9963a"], ES = ["#123f4b", "#0c2c35", "#ffffff"], CI = ["#eef0f1", "#8aa0a6"];
const integracao = `<svg viewBox="0 0 714 600" class="sv">
<defs>
<marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#7c9aa2"/></marker>
<marker id="pontaO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#c9963a"/></marker>
<marker id="pontaV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#2a8c80"/></marker>
</defs>
<text x="0" y="14" class="sv-c">DE ONDE VEM</text><text x="262" y="14" class="sv-c">O CÉREBRO</text><text x="530" y="14" class="sv-c">ONDE APARECE</text>
${caixa(0, 30, 180, 52, "Open-Meteo · Clima", "vento, chuva, pressão, sol", AZ)}
${caixa(0, 96, 180, 52, "Open-Meteo · Mar", "ondas, maré, água, corrente", AZ)}
${caixa(0, 162, 180, 52, "Lua e sol", "calculado no próprio celular", CI)}
${caixa(222, 50, 250, 144, "", "", ES)}
<text x="347" y="80" text-anchor="middle" class="sv-t" fill="#f4d58e">Motor da previsão</text>
<text x="347" y="102" text-anchor="middle" class="sv-s" fill="#cfe7e3">maré calibrada para Ubatuba</text>
<text x="347" y="120" text-anchor="middle" class="sv-s" fill="#cfe7e3">nota da pesca + solunar</text>
<text x="347" y="138" text-anchor="middle" class="sv-s" fill="#cfe7e3">tatuí e corrupto</text>
<text x="347" y="156" text-anchor="middle" class="sv-s" fill="#cfe7e3">nota de 14 peixes</text>
<text x="347" y="174" text-anchor="middle" class="sv-s" fill="#cfe7e3">alertas de mudança de tempo</text>
${seta("M180 56 C200 56 205 90 220 92")}${seta("M180 122 L220 122")}${seta("M180 188 C200 188 205 156 220 152")}
${caixa(530, 26, 184, 36, "Tela Hoje", "", VE)}${caixa(530, 68, 184, 36, "Agenda de pesca", "", VE)}${caixa(530, 110, 184, 36, "Peixes do dia", "", VE)}
${caixa(530, 152, 184, 36, "Lembretes no celular", "", VE)}${caixa(530, 194, 184, 36, "Widget da tela inicial", "", VE)}
${seta("M472 80 L528 44", "#2a8c80")}${seta("M472 98 L528 86", "#2a8c80")}${seta("M472 122 L528 128", "#2a8c80")}${seta("M472 150 L528 170", "#2a8c80")}${seta("M472 172 L528 210", "#2a8c80")}
<line x1="0" y1="262" x2="714" y2="262" stroke="#d8cfbd" stroke-dasharray="3 5"/>
<text x="0" y="290" class="sv-c">O QUE A PESSOA FAZ</text>
${caixa(0, 306, 196, 60, "Pescaria ao vivo (+)", "peixes, fotos, vídeos, voz", OU)}
${caixa(259, 306, 196, 60, "Diário", "guarda tudo + o mar do dia", OU)}
${caixa(518, 306, 196, 60, "Memória em PDF", "o dia vira um livrinho", OU)}
${seta("M196 336 L257 336", "#c9963a")}${seta("M455 336 L516 336", "#c9963a")}
${seta("M347 194 C347 240 360 270 357 304", "#c9963a", 1)}
<text x="364" y="252" class="sv-s" fill="#a8741f">salva vento, maré e ondas</text><text x="364" y="266" class="sv-s" fill="#a8741f">do momento em cada registro</text>
${caixa(0, 412, 160, 52, "Mapa", "pontos, calor, caminho", VE)}
${caixa(184, 412, 160, 52, "Coleção", "medalhas e metas", VE)}
${caixa(368, 412, 160, 52, "Caixa de iscas", "avisa quando acaba", VE)}
${caixa(552, 412, 162, 52, "Retrospectiva", "o ano em números", VE)}
${seta("M300 366 C220 380 100 392 82 410", "#2a8c80")}${seta("M330 366 L270 410", "#2a8c80")}${seta("M384 366 L440 410", "#2a8c80")}${seta("M414 366 C520 380 620 392 632 410", "#2a8c80")}
<line x1="0" y1="494" x2="714" y2="494" stroke="#d8cfbd" stroke-dasharray="3 5"/>
${caixa(0, 516, 250, 62, "Este celular", "banco de dados guardado no aparelho", CI)}
${caixa(464, 516, 250, 62, "Celular da dupla", "recebe e devolve as novidades", CI)}
<path d="M252 538 L462 538" stroke="#3d86b8" stroke-width="2" marker-end="url(#ponta)"/><path d="M462 556 L252 556" stroke="#3d86b8" stroke-width="2" marker-end="url(#ponta)"/>
<text x="357" y="530" text-anchor="middle" class="sv-s" fill="#3d86b8">Bluetooth ou Wi-Fi, sem internet</text>
<text x="357" y="574" text-anchor="middle" class="sv-s" fill="#3d86b8">(modo dupla, opcional)</text>
</svg>`;

/* ---------- por dentro e por fora (SVG) ---------- */
const arquitetura = `<svg viewBox="0 0 714 430" class="sv">
<defs><marker id="pa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#3d86b8"/></marker></defs>
<rect x="0" y="0" width="400" height="430" rx="22" fill="#0f3a45"/>
<text x="22" y="32" class="sv-c" fill="#9fd8ce">DENTRO DO CELULAR</text>
<rect x="22" y="48" width="356" height="132" rx="14" fill="#16505e" stroke="#2a8c80"/>
<text x="40" y="74" class="sv-t" fill="#f4d58e">As telas (página do app)</text>
<text x="40" y="96" class="sv-s" fill="#d7ece8">Tudo o que a pessoa vê e toca: previsão, diário,</text>
<text x="40" y="113" class="sv-s" fill="#d7ece8">mapa, peixes, rádio. Os cálculos da maré e das</text>
<text x="40" y="130" class="sv-s" fill="#d7ece8">notas são feitos aqui, no próprio aparelho.</text>
<text x="40" y="156" class="sv-s" fill="#9fd8ce">HTML + JavaScript dentro de um navegador interno</text>
<rect x="22" y="196" width="170" height="104" rx="14" fill="#16505e" stroke="#2a8c80"/>
<text x="38" y="222" class="sv-t" fill="#f4d58e">Parte Android</text>
<text x="38" y="243" class="sv-s" fill="#d7ece8">notificações, rádio</text>
<text x="38" y="260" class="sv-s" fill="#d7ece8">em segundo plano,</text>
<text x="38" y="277" class="sv-s" fill="#d7ece8">widget, Bluetooth</text>
<rect x="208" y="196" width="170" height="104" rx="14" fill="#16505e" stroke="#2a8c80"/>
<text x="224" y="222" class="sv-t" fill="#f4d58e">Memória do app</text>
<text x="224" y="243" class="sv-s" fill="#d7ece8">pescarias, fotos,</text>
<text x="224" y="260" class="sv-s" fill="#d7ece8">pontos, ajustes e a</text>
<text x="224" y="277" class="sv-s" fill="#d7ece8">última previsão</text>
<rect x="22" y="316" width="356" height="92" rx="14" fill="none" stroke="#e9b949" stroke-dasharray="5 4"/>
<text x="40" y="342" class="sv-t" fill="#f4d58e">Nada vai para servidor nosso</text>
<text x="40" y="364" class="sv-s" fill="#d7ece8">Não existe cadastro, login nem banco de dados na</text>
<text x="40" y="381" class="sv-s" fill="#d7ece8">internet. Apagou o app, apagou os dados. Para não</text>
<text x="40" y="398" class="sv-s" fill="#d7ece8">perder, há a cópia de segurança nos Ajustes.</text>
<text x="556" y="20" text-anchor="middle" class="sv-c">FORA (INTERNET)</text>
${[["Open-Meteo", "previsão do tempo e do mar", 34], ["OpenStreetMap / Esri", "desenho do mapa e satélite", 110], ["Wikimedia Commons", "fotos reais dos peixes", 186], ["Costa Azul FM", "transmissão da rádio ao vivo", 262]].map(([t, s, y]) => `<rect x="436" y="${y}" width="278" height="60" rx="12" fill="#e5f1f8" stroke="#3d86b8"/><text x="575" y="${y + 26}" text-anchor="middle" class="sv-t">${t}</text><text x="575" y="${y + 45}" text-anchor="middle" class="sv-s" fill="#3d5d66">${s}</text><path d="M434 ${y + 30} L404 ${y + 30}" stroke="#3d86b8" stroke-width="1.8" marker-end="url(#pa)"/>`).join("")}
<rect x="436" y="342" width="278" height="66" rx="12" fill="#fbf0d9" stroke="#c9963a"/>
<text x="575" y="366" text-anchor="middle" class="sv-t">O app só pede, não envia dados</text>
<text x="575" y="384" text-anchor="middle" class="sv-s" fill="#3d5d66">Esses serviços veem o endereço de internet</text>
<text x="575" y="400" text-anchor="middle" class="sv-s" fill="#3d5d66">e o ponto do mapa, como em qualquer site</text>
</svg>`;

/* ---------- curva da maré ilustrativa ---------- */
const curva = (() => { let d = ""; for (let i = 0; i <= 120; i++) { const x = i * 5.5, h = i / 120 * 24; const y = 90 - 55 * Math.cos(2 * Math.PI * (h - 3.3) / 12.42) - 12 * Math.cos(2 * Math.PI * (h - 9) / 23.9); d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); } return d; })();
const mareSvg = `<svg viewBox="0 0 660 190" class="sv"><rect width="660" height="190" rx="14" fill="#0f3a45"/><g transform="translate(0,10)">
<path d="${curva} L660 180 L0 180z" fill="#1d6b78" opacity=".55"/><path d="${curva}" fill="none" stroke="#7fe0d0" stroke-width="3"/>
<circle cx="76" cy="28" r="6" fill="#f4d58e"/><text x="86" y="24" class="sv-s" fill="#f4d58e">preamar (cheia)</text>
<circle cx="236" cy="152" r="6" fill="#e07a5f"/><text x="246" y="160" class="sv-s" fill="#ffd2c4">baixamar (seca)</text>
<text x="420" y="34" class="sv-s" fill="#cfe7e3">duas cheias e duas secas por dia,</text><text x="420" y="51" class="sv-s" fill="#cfe7e3">cerca de 6 horas cada subida ou descida</text>
<text x="10" y="176" class="sv-s" fill="#9fd8ce">00h</text><text x="320" y="176" class="sv-s" fill="#9fd8ce">12h</text><text x="630" y="176" class="sv-s" fill="#9fd8ce">24h</text></g></svg>`;

/* ---------- barras da nota ---------- */
const barra = (nome, p, cor, txt) => `<div class="bar"><div class="bar-n">${nome}<b>${p}%</b></div><div class="bar-f"><i style="width:${p * 2.4}%;background:${cor}"></i></div><div class="bar-x">${txt}</div></div>`;

const css = `${FONT}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Arial,sans-serif;color:#16323b;font-size:14px;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#f8f4eb;padding:62px 40px 50px}
.topo{position:absolute;top:0;left:0;right:0;height:40px;display:flex;align-items:center;gap:12px;padding:0 40px;background:#0f3a45;color:#cfe7e3;font-size:10px;letter-spacing:.12em}
.topo .sec{background:#e9b949;color:#0f3a45;font-weight:800;padding:3px 9px;border-radius:20px;letter-spacing:.08em}
.topo .marca{flex:1;font-weight:600}.topo .num{font-family:"CF Cinzel";font-size:15px;color:#f4d58e;letter-spacing:0}
.rod{position:absolute;bottom:18px;left:40px;right:40px;border-top:1px solid #e1d8c6;padding-top:7px;font-size:9.5px;color:#8a8170;letter-spacing:.08em}
h1{font-family:"CF Playfair",serif;font-style:italic;font-size:31px;line-height:1.12;color:#0f3a45;margin:6px 0 6px}
h1 + .lead{margin-bottom:16px}
.lead{font-size:15.4px;color:#3d5d66;max-width:640px}
h2{font-size:17px;color:#0f3a45;margin:16px 0 7px;display:flex;align-items:center;gap:8px}
h2 .ic{width:20px;height:20px;color:#2a8c80}
p{margin:0 0 8px}
b{color:#0f3a45}
.ic{width:22px;height:22px;flex:none}
.logo{overflow:hidden;flex:none;box-shadow:0 10px 30px rgba(0,0,0,.25)}
.cel{border-radius:26px;padding:6px;background:#0b1f25;box-shadow:0 14px 34px rgba(10,40,50,.28);flex:none}
.cel img{width:100%;height:100%;border-radius:21px;display:block;object-fit:cover;object-position:top}
.cols{display:flex;gap:22px;align-items:flex-start}.cols > .tx{flex:1;min-width:0}
.fale{background:#0f3a45;color:#e6f3f0;border-radius:14px;padding:12px 16px;margin:14px 0 0}
.fale-t{display:flex;align-items:center;gap:7px;font-size:10px;font-weight:800;letter-spacing:.14em;color:#f4d58e;text-transform:uppercase;margin-bottom:4px}
.fale-t .ic{width:16px;height:16px}
.fale p{margin:0;font-size:14.2px;line-height:1.5}.fale b{color:#f4d58e}
.regra{background:#fff;border:1px solid #e3dac8;border-left:5px solid #2a8c80;border-radius:10px;padding:10px 14px;margin:0 0 10px}
.regra.ouro{border-left-color:#c9963a}.regra.azul{border-left-color:#3d86b8}.regra.verm{border-left-color:#c8553d}
.regra-t{font-weight:800;color:#0f3a45;font-size:14.4px;margin-bottom:4px}
.regra p:last-child{margin:0}
.chip{display:inline-block;font-size:11.5px;font-weight:800;padding:2px 9px;border-radius:20px;background:#dff2ee;color:#1f6f66;margin:0 4px 4px 0}
.chip.ouro{background:#fbf0d9;color:#93641a}.chip.verm{background:#fbe1da;color:#a2402a}.chip.azul{background:#e5f1f8;color:#2b6a95}.chip.cinza{background:#eceae4;color:#6b665b}
table{border-collapse:collapse;width:100%;font-size:13.2px;margin:4px 0 10px;background:#fff;border-radius:10px;overflow:hidden}
th{background:#0f3a45;color:#f4d58e;text-align:left;padding:7px 10px;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase}
td{padding:6px 10px;border-top:1px solid #eee6d6;vertical-align:top}
tr:nth-child(even) td{background:#fcfaf5}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.card{background:#fff;border:1px solid #e3dac8;border-radius:12px;padding:11px 13px}
.card h3{font-size:14.2px;color:#0f3a45;display:flex;gap:7px;align-items:center;margin-bottom:4px}
.card h3 .ic{width:18px;height:18px;color:#c9963a}
.card p{font-size:13.2px;margin:0;color:#3d5d66}
.num-g{font-family:"CF Cinzel";font-size:30px;color:#c9963a;line-height:1}
.sv{width:100%;display:block}.sv-t{font:700 13px Inter}.sv-s{font:500 11px Inter}.sv-c{font:800 10px Inter;letter-spacing:.14em;fill:#8a8170}
.org{margin-top:6px}
.org-raiz{display:flex;align-items:center;gap:14px;background:#0f3a45;color:#fff;border-radius:16px;padding:12px 18px;width:520px;margin:0 auto}
.org-raiz b{font-size:17px;color:#f4d58e;display:block}.org-raiz small{color:#cfe7e3;font-size:11.5px}
.org-tronco{width:2px;height:14px;background:#7c9aa2;margin:0 auto}
.org-barra{border-top:2px solid #7c9aa2;margin:0 56px;position:relative;height:16px}
.org-barra span{position:absolute;left:50%;top:-10px;transform:translateX(-50%);background:#f8f4eb;padding:0 10px;font-size:10px;font-weight:800;color:#8a8170;letter-spacing:.12em;text-transform:uppercase}
.org-linha{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.org-baixo{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.no{background:#fff;border:1px solid #e3dac8;border-radius:12px;overflow:hidden;position:relative}
.org-linha .no:before{content:"";position:absolute;top:-16px;left:50%;width:2px;height:16px;background:#7c9aa2}
.org-linha .no{overflow:visible}
.no-h{display:flex;gap:7px;align-items:center;padding:8px 9px;color:#fff;border-radius:11px 11px 0 0}
.no-h .ic{width:19px;height:19px}.no-h b{display:block;font-size:13px;color:#fff}.no-h small{display:block;font-size:9.5px;opacity:.85;letter-spacing:.04em}
.no ul{list-style:none;padding:7px 9px 9px;font-size:10.6px;line-height:1.38;color:#2f4c55}
.no li{padding:3px 0 3px 11px;position:relative;border-bottom:1px dashed #efe7d8}.no li:last-child{border:0}
.no li:before{content:"";position:absolute;left:1px;top:9px;width:5px;height:5px;border-radius:50%;background:#c9963a}
.c1 .no-h{background:#2a8c80}.c2 .no-h{background:#3d86b8}.c3 .no-h{background:#c9963a}.c4 .no-h{background:#1f6f66}.c5 .no-h{background:#4b7f52}.c6 .no-h{background:#56656b}.c7 .no-h{background:#1a5fa0}.c8 .no-h{background:#8a5a2b}
.bar{display:grid;grid-template-columns:150px 1fr;gap:4px 12px;align-items:center;margin-bottom:9px}
.bar-n{font-weight:700;display:flex;justify-content:space-between}.bar-n b{color:#c9963a}
.bar-f{height:12px;background:#ebe4d4;border-radius:8px;overflow:hidden}.bar-f i{display:block;height:100%;border-radius:8px}
.bar-x{grid-column:2;font-size:11.5px;color:#5a6f75;margin-top:-3px}
.escala{display:flex;gap:6px;margin:6px 0 10px}.escala div{flex:1;border-radius:9px;padding:7px 8px;color:#fff;font-size:11px}.escala b{display:block;color:#fff;font-size:13px}
.fx{display:flex;gap:10px;align-items:center}
.capa{background:radial-gradient(120% 80% at 70% 20%,#17566a 0%,#0c3440 50%,#061a20 100%);color:#fff;padding:0}
.capa .rod,.capa .topo{display:none}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;color:#f0c867}
.sumario{columns:2;column-gap:28px;margin-top:8px}
.sumario div{break-inside:avoid;display:flex;gap:10px;padding:7px 0;border-bottom:1px solid #e3dac8;font-size:14px}
.sumario span{font-family:"CF Cinzel";color:#c9963a;width:26px}
.faq{break-inside:avoid;margin-bottom:9px}.faq b{display:block;font-size:14.4px;margin-bottom:2px}.faq p{margin:0;color:#3d5d66}
.glos{display:grid;grid-template-columns:1fr 1fr;gap:6px 22px}.glos div{padding:6px 0;border-bottom:1px solid #e3dac8}.glos b{display:block}
.pass{display:flex;gap:0;margin:8px 0 6px}.pass div{flex:1;background:#fff;border:1px solid #e3dac8;padding:10px;position:relative;font-size:12.4px;color:#3d5d66}
.pass div:first-child{border-radius:12px 0 0 12px}.pass div:last-child{border-radius:0 12px 12px 0}
.pass div + div{border-left:0}
.pass span{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#2a8c80;color:#fff;font-weight:800;align-items:center;justify-content:center;font-size:11px;margin-bottom:5px}
.pass b{display:block;font-size:13.4px;margin-bottom:2px}
`;

const p = [];
/* 1 capa */
p.push(`<section class="pg capa">
<svg viewBox="0 0 794 300" style="position:absolute;left:0;bottom:0;width:100%;opacity:.55"><path d="M0 120 C120 80 240 160 400 120 S660 80 794 120 V300 H0z" fill="#0e4a57"/><path d="M0 170 C140 130 260 210 420 170 S680 130 794 170 V300 H0z" fill="#0a3944"/><path d="M0 220 C160 190 300 250 440 220 S690 190 794 220 V300 H0z" fill="#072a33"/></svg>
<div style="position:absolute;left:60px;right:60px;top:110px">
<div class="fx" style="gap:26px">${logo(150, 36)}<div class="wm" style="font-size:66px"><span class="c">CASAL</span><span class="f">Firmino</span></div></div>
<div style="margin-top:70px;font-size:12px;letter-spacing:.3em;color:#9fd8ce;font-weight:700">GUIA COMPLETO DO APP</div>
<div style="font-family:'CF Playfair';font-style:italic;font-size:46px;line-height:1.1;color:#fff;margin-top:10px">Como o Pesca CF funciona,<br>por dentro e por fora</div>
<p style="font-size:16px;color:#cfe7e3;margin-top:22px;max-width:560px;line-height:1.55">Todas as telas e como elas se ligam, de onde vem a previsão, as regras da maré, da pressão, das notas de pesca, das iscas, a rádio, a privacidade e a parte técnica, explicado do zero.</p>
<div style="display:flex;gap:10px;margin-top:26px">${["Versão 4.9", "Android", "Gratuito", "Ubatuba, SP"].map((t) => `<span style="border:1px solid #2f7a80;color:#f4d58e;border-radius:20px;padding:5px 14px;font-size:12px;font-weight:700">${t}</span>`).join("")}</div>
</div>
<div style="position:absolute;left:60px;bottom:46px;color:#9fd8ce;font-size:12px">Material de apoio para apresentação · dezembro de 2026<br><span style="color:#f4d58e">Desenvolvido por Mateus Pulido · @mateus_pulido</span></div>
</section>`);
pg++;

/* 2 sumário + em 1 minuto */
p.push(pagina("INÍCIO", "O app em um minuto", `
<p class="lead">O <b>Pesca CF</b> (dentro do app aparece como <b>Casal Firmino</b>) é um aplicativo gratuito para quem pesca em Ubatuba. Ele junta num lugar só a previsão do mar, a maré, a melhor hora para pescar, um diário das pescarias, um mapa dos pontos, uma coleção de peixes e a rádio local ao vivo.</p>
<div class="grid3" style="margin:14px 0 6px">
<div class="card"><div class="num-g">7</div><h3>dias de previsão</h3><p>hora a hora, com régua de 20 em 20 minutos</p></div>
<div class="card"><div class="num-g">14</div><h3>peixes com nota</h3><p>cada um com suas condições ideais</p></div>
<div class="card"><div class="num-g">68</div><h3>peixes na coleção</h3><p>com foto, dica, cozinha e regra legal</p></div>
<div class="card"><div class="num-g">9</div><h3>iscas explicadas</h3><p>como pegar, guardar e quando o mar ajuda</p></div>
<div class="card"><div class="num-g">0</div><h3>cadastros</h3><p>não pede e-mail, senha nem telefone</p></div>
<div class="card"><div class="num-g">R$0</div><h3>para usar</h3><p>sem assinatura, sem compra dentro do app</p></div>
</div>
<h2>O que tem neste guia</h2>
<div class="sumario">
${[["03", "Organograma: todas as telas"], ["04", "Como as telas se integram"], ["05", "Por dentro e por fora"], ["06", "O caminho da previsão"], ["07", "O que vem de cada serviço"], ["08", "Tela Hoje, peça por peça"], ["09", "Pressão, chuva, vento e ondas"], ["10", "A nota da pesca e o solunar"], ["11", "A maré: como é calculada"], ["12", "Tatuí e corrupto"], ["13", "Peixes do dia e sugestão"], ["14", "Avisos, lembretes e widget"], ["15", "Diário, mapa e coleção"], ["16", "Modo dupla: dois celulares"], ["17", "A rádio dentro do app"], ["18", "Peixes, iscas e pesca legal"], ["19", "Privacidade e termos"], ["20", "A parte técnica"], ["21", "Perguntas da reunião"], ["22", "Glossário"]].map(([n, t]) => `<div><span>${n}</span>${t}</div>`).join("")}
</div>
${fale("É um app <b>de Ubatuba, para quem pesca em Ubatuba</b>. Abre e já mostra se o mar está bom, a que horas a maré seca e qual peixe está mais fácil agora. É gratuito, não pede cadastro e tudo o que a pessoa registra fica só no celular dela.")}
`));

/* 3 organograma */
p.push(pagina("MAPA DO APP", "Organograma: todas as telas", `
<p class="lead">O app tem cinco áreas no menu de baixo, os Ajustes no topo, a rádio como botão flutuante e janelas de apoio que abrem por cima de qualquer tela.</p>
${organograma}
${fale("Pensa no app como <b>cinco gavetas</b>: <b>Hoje</b> (como está o mar), <b>Diário</b> (o que eu pesquei), <b>+</b> (registrar agora), <b>Peixes</b> (conhecer e colecionar) e <b>Mapa</b> (onde eu pesco). A rádio fica flutuando em cima de tudo.")}
`));

/* 4 integração */
p.push(pagina("MAPA DO APP", "Como as telas se integram", `
<p class="lead">As telas não são separadas: a previsão alimenta a agenda, os avisos e o widget, e cada pescaria registrada guarda o mar daquele momento e espalha a informação pelo diário, mapa, coleção e PDF.</p>
${integracao}
${fale("O coração do app é um <b>motor de previsão</b> que roda no próprio celular. Ele pega os dados do tempo e do mar, ajusta a maré para Ubatuba e transforma número em resposta simples: <b>boa, regular ou fraca</b>. Quando a pessoa registra uma pescaria, o app grava junto como estava o mar, e com o tempo ela vê em que condições pesca melhor.")}
`));

/* 5 arquitetura */
p.push(pagina("POR DENTRO", "Por dentro e por fora", `
<p class="lead">O que roda no celular e o que vem da internet. A regra principal: <b>o app busca informação, mas não manda os dados da pessoa para lugar nenhum</b>.</p>
${arquitetura}
<div class="grid2" style="margin-top:14px">
<div class="card"><h3>${I.cel}Sem internet</h3><p>A última previsão fica salva, então o app abre e mostra os dados guardados com o aviso "Previsão salva às ...". O diário, a coleção e o mapa baixado funcionam sem sinal, na praia ou no barco.</p></div>
<div class="card"><h3>${I.relogio}Atualiza sozinho</h3><p>Quando a pessoa volta para o app e a previsão tem mais de 30 minutos, ele atualiza sem precisar tocar em nada. Também atualiza quando a internet volta.</p></div>
</div>
${fale("Nós <b>não temos servidor</b>. Não existe uma central guardando informação de ninguém. O app pergunta a previsão para um serviço meteorológico público, faz as contas no celular e guarda tudo lá mesmo.")}
`));

/* 6 caminho previsão */
p.push(pagina("PREVISÃO", "O caminho da previsão", `
<p class="lead">Do toque no ícone até aparecer "Pesca às 07:00 — BOA". Tudo acontece em poucos segundos.</p>
<div class="pass">
<div><span>1</span><b>Abrir</b>O app mostra na hora a previsão salva da última vez.</div>
<div><span>2</span><b>Perguntar</b>Faz 2 a 3 consultas ao Open-Meteo para o ponto de Ubatuba.</div>
<div><span>3</span><b>Guardar</b>Salva a resposta no celular, para usar sem internet.</div>
<div><span>4</span><b>Calcular</b>Acha as marés, ajusta para Ubatuba, calcula lua e notas.</div>
<div><span>5</span><b>Mostrar</b>Preenche a tela Hoje, a agenda, os peixes e o widget.</div>
</div>
<h2>${I.globo}As consultas</h2>
<table><tr><th>Consulta</th><th>O que traz</th><th>Detalhe</th></tr>
<tr><td><b>Clima</b><br><small>api.open-meteo.com</small></td><td>temperatura, sensação, umidade, chuva e chance de chuva, pressão, nuvens, visibilidade, vento, rajada, nascer e pôr do sol</td><td>hora a hora, 7 dias</td></tr>
<tr><td><b>Mar</b><br><small>marine-api.open-meteo.com</small></td><td>altura, direção e período das ondas e do swell, temperatura da água, correnteza, <b>nível do mar</b> (base da maré)</td><td>hora a hora, 7 dias</td></tr>
<tr><td><b>Ondas de mar aberto</b><br><small>modelo europeu ECMWF</small></td><td>altura, direção e período das ondas em mar aberto</td><td>é a medida usada na maioria das previsões de onda; pode trocar nos Ajustes</td></tr>
</table>
<h2>${I.escudo}Se algo falhar</h2>
<div class="grid2">
${regra("Demorou?", "<p>Cada consulta espera até 20 segundos. Se não vier, tenta de novo depois de 1,5 s, esperando até 25 s.</p>")}
${regra("Só uma respondeu?", "<p>O app mostra o que chegou e avisa: \"Mar sem resposta agora. Clima atualizado às ...\".</p>", "ouro")}
${regra("Sem internet?", "<p>Usa a última previsão salva e diz de que horário ela é.</p>", "azul")}
${regra("Ponto da previsão", "<p>Ubatuba, SP: latitude −23,433 e longitude −45,083, no mar em frente à cidade.</p>", "verm")}
</div>
${fale("A previsão vem do <b>Open-Meteo</b>, um serviço público e gratuito que junta os grandes modelos meteorológicos do mundo, como o europeu (ECMWF). O app não inventa número: ele <b>interpreta</b> esses dados para a pesca.")}
`));

/* 7 o que vem de cada serviço — dados -> onde aparecem */
p.push(pagina("PREVISÃO", "Cada dado e onde ele é usado", `
<p class="lead">Nenhum número fica solto: cada informação recebida alimenta alguma parte do app.</p>
<table><tr><th>Dado</th><th>Aparece em</th><th>Também entra em</th></tr>
<tr><td>${chip("Vento", "azul")} velocidade e direção</td><td>Cartão Hoje, Mar e clima</td><td>nota da pesca, nota dos peixes, sugestão de local, alerta de vento forte</td></tr>
<tr><td>${chip("Chuva", "azul")} chance em %</td><td>Cartão Hoje ("Chance de chuva" a partir de 50%)</td><td>nota da pesca, tatuí e corrupto, cor da água dos peixes, alerta de chuva</td></tr>
<tr><td>${chip("Ondas", "azul")} altura e período</td><td>Cartão Hoje, Mar e clima, menor onda do dia</td><td>nota da pesca, tatuí, corrupto, peixes do dia, sugestão de local, alerta de mar grosso</td></tr>
<tr><td>${chip("Nível do mar")}</td><td>Maré no cartão, curva, horários</td><td>maré baixa do dia, coeficiente, corrupto, aviso "a maré virou", fase da maré dos peixes</td></tr>
<tr><td>${chip("Água")} temperatura</td><td>Cartão Hoje, Mar e clima</td><td>nota dos peixes (cada espécie tem sua faixa)</td></tr>
<tr><td>${chip("Pressão", "ouro")} em hPa</td><td>Cartão Hoje com seta subindo/caindo</td><td>serve de leitura para o pescador (ver página 9)</td></tr>
<tr><td>${chip("Sol", "ouro")} nascer e pôr</td><td>Mar e clima</td><td>período do dia dos peixes (amanhecer, dia, entardecer, noite)</td></tr>
<tr><td>${chip("Lua", "cinza")} calculada no celular</td><td>Fase, idade e iluminação</td><td>solunar e nota da pesca</td></tr>
<tr><td>${chip("Swell e correnteza", "cinza")}</td><td>Mar e clima</td><td>informação para quem vai de barco</td></tr>
<tr><td>${chip("Temperatura, umidade, nuvens, visibilidade", "cinza")}</td><td>Cartão Hoje e Mar e clima</td><td>informação de conforto e segurança</td></tr>
</table>
<div class="grid2">
<div class="card"><h3>${I.lua}A lua não vem da internet</h3><p>O app calcula a fase da lua a partir de uma lua nova conhecida (6 de janeiro de 2000) e do ciclo de 29,53 dias. Funciona mesmo offline.</p></div>
<div class="card"><h3>${I.relogio}A régua de 20 minutos</h3><p>A previsão vem de hora em hora; o app suaviza a curva entre as horas para mostrar valores a cada 20 minutos.</p></div>
</div>
`));

/* 8 tela hoje */
p.push(pagina("TELAS", "A tela Hoje, peça por peça", `
<div class="cols">
${cel(tela("01_inicio"), 250)}
<div class="tx">
<h2>${I.sol}1. Cartão do momento</h2>
<p>Temperatura, "Tempo estável" ou "Chance de chuva", vento, <b>maré agora</b> (com seta subindo/descendo e destaque verde quando está boa para corrupto), <b>maré mais baixa do dia</b>, chance de chuva, <b>pressão</b> com tendência e temperatura da água.</p>
<h2>${I.relogio}2. Dias e régua de horário</h2>
<p>Escolhe o dia (hoje e mais 6) e arrasta a régua. Botões "−20 min", "Agora" e "+20 min". A régua é colorida pela nota da pesca: verde é melhor, vermelho é pior. Todo o resto da tela muda junto com o horário escolhido.</p>
<h2>${I.onda}3. Três abas</h2>
<p><b>Mar e clima</b>: maré do dia, curva, coeficiente e todos os dados.<br><b>Agenda</b>: pesca, tatuí e corrupto agora e a próxima hora boa.<br><b>Peixes</b>: os 14 peixes ordenados pela nota daquele horário.</p>
<h2>${I.lampada}4. Ajuda em cada quadro</h2>
<p>O botão "?" explica em linguagem simples o que é preamar, coeficiente, solunar etc.</p>
</div></div>
<div class="cols" style="margin-top:14px;gap:14px">${cel(tela("02_agora"), 160)}${cel(tela("04_mare"), 160)}${cel(tela("03_peixesdia"), 160)}<div class="tx" style="font-size:11.6px;color:#3d5d66"><b>Agenda</b>, <b>maré</b> e <b>peixes do dia</b>: as três abas da tela Hoje.<br><br>Os números da captura são de uma previsão de exemplo.</div></div>
`));

/* 9 pressão chuva vento ondas */
p.push(pagina("REGRAS", "Pressão, chuva, vento e ondas", `
<p class="lead">As regras de leitura de cada dado, exatamente como estão programadas.</p>
<h2>${I.baro}Pressão atmosférica</h2>
${regra("Como o app mostra", "<p>Valor em <b>hPa</b> ao nível do mar (o normal fica perto de 1013). Embaixo, uma seta compara a pressão de <b>3 horas antes</b> com a de <b>3 horas depois</b> do horário escolhido:</p><p>" + chip("▲ subindo: subiu 1 hPa ou mais") + chip("▼ caindo: caiu 1 hPa ou mais", "verm") + chip("estável: mudou menos de 1 hPa", "cinza") + "</p>", "ouro")}
${regra("Como o pescador costuma ler", "<p>Pressão <b>estável ou subindo devagar</b> costuma vir com tempo firme. Pressão <b>caindo rápido</b> costuma anunciar frente fria, vento sul e mar mexido. Muitos pescadores sentem diferença no peixe nessas viradas.</p><p style='color:#8a8170;font-size:11.5px'>Importante: no app a pressão é <b>informação para o pescador</b>. Ela não entra na nota automática, que usa só dados com efeito mais direto (lua, ondas, vento e chuva).</p>")}
<div class="grid2">
<div>
<h2>${I.chuva}Chuva</h2>
${regra("Leituras", "<p>A partir de <b>50%</b>: o cartão diz \"Chance de chuva\".<br>Até <b>20%</b>: conta como tempo seco na nota.<br>A partir de <b>70%</b>: tatuí fica ruim, corrupto perde um nível e, numa pescaria aberta, vem o alerta de chuva.</p>", "azul")}
</div>
<div>
<h2>${I.vento}Vento</h2>
${regra("Leituras", "<p>Até <b>12 km/h</b>: vento ótimo para a nota.<br>Até <b>15 km/h</b>: aparece \"vento fraco\" como motivo.<br>A partir de <b>30 km/h</b>: nota mínima e alerta de vento forte.</p>", "azul")}
</div></div>
<h2>${I.onda}Ondas</h2>
<table><tr><th>Altura</th><th>O que significa no app</th></tr>
<tr><td>até 0,3 m</td><td>bom para cavar tatuí (limite ajustável nos Ajustes)</td></tr>
<tr><td>até 0,7 m</td><td>nota máxima de mar; sugestão de pesca na <b>praia</b> (se o vento estiver até 18 km/h)</td></tr>
<tr><td>até 0,8 m</td><td>aparece o motivo "mar calmo"</td></tr>
<tr><td>até 0,9 m</td><td>ainda dá corrupto bom (com a maré seca)</td></tr>
<tr><td>até 1,4 m</td><td>sugestão de <b>costão ou píer</b></td></tr>
<tr><td>1,6 m ou mais</td><td>nota mínima de mar; sugestão de canal, rio ou área abrigada</td></tr>
<tr><td>1,8 m ou mais</td><td>alerta de <b>mar grosso</b> durante uma pescaria aberta</td></tr>
</table>
`));

/* 10 nota da pesca */
p.push(pagina("REGRAS", "A nota da pesca e o solunar", `
<p class="lead">Para cada hora o app dá uma nota de 0 a 100 juntando quatro fatores com pesos diferentes. É essa nota que pinta a régua de horário e decide a "próxima hora boa".</p>
<div style="margin:12px 0 6px">
${barra("Solunar (lua + hora)", 35, "#c9963a", "fase e luz da lua, mais o amanhecer e o entardecer")}
${barra("Ondas", 25, "#3d86b8", "100 pontos até 0,7 m · cai até 20 pontos em 1,6 m")}
${barra("Vento", 20, "#2a8c80", "100 pontos até 12 km/h · cai até 20 pontos em 30 km/h")}
${barra("Chuva", 20, "#56656b", "100 pontos até 20% · cai até 20 pontos em 70%")}
</div>
<div class="escala">
<div style="background:#2a8c80"><b>ÓTIMA</b>75 a 100</div><div style="background:#5aa98a"><b>BOA</b>55 a 74</div><div style="background:#c9963a"><b>REGULAR</b>35 a 54</div><div style="background:#a4544a"><b>FRACA</b>abaixo de 35</div>
</div>
<p>Junto com a nota, o app mostra os <b>motivos</b>: "atividade solunar alta", "mar calmo (0,6 m)", "vento fraco (9 km/h)", "baixa chance de chuva".</p>
<h2>${I.lua}Solunar: a parte da lua</h2>
<div class="grid2">
${regra("Como é calculado (0 a 100)", "<p><b>até 30 pontos</b> pela luz da lua (cheia = 30)<br><b>até 50 pontos</b> pela proximidade da lua nova ou cheia (nos 3 dias em volta)<br><b>mais 6 pontos</b> nos horários de 5h a 7h e de 17h a 19h</p>", "ouro")}
${regra("Níveis", "<p>" + chip("MUITO ALTA: 75+", "ouro") + chip("ALTA: 50 a 74") + chip("MODERADA: 25 a 49", "azul") + chip("BAIXA: até 24", "cinza") + "</p><p>É a ideia da \"tábua solunar\" que muitos pescadores usam: lua nova e cheia, amanhecer e entardecer costumam ter mais peixe ativo.</p>")}
</div>
<h2>${I.relogio}Próxima hora boa</h2>
<p>O app olha as próximas horas em ordem e mostra a <b>primeira</b> com nota BOA ou ÓTIMA. Se não houver nenhuma nos 7 dias, mostra a de nota mais alta.</p>
${fale("A nota não é mágica: é uma <b>conta transparente</b>. Lua e hora do dia pesam 35%, ondas 25%, vento 20% e chuva 20%. O app sempre mostra o porquê da nota, então o pescador concorda ou discorda com base no que ele conhece.")}
`));

/* 11 maré */
p.push(pagina("REGRAS", "A maré: como é calculada", `
<p class="lead">A maré é o ponto mais trabalhado do app. O modelo do Open-Meteo dá o nível do mar de hora em hora; o app transforma isso nos horários e alturas da tábua de maré de Ubatuba.</p>
${mareSvg}
<div class="pass" style="margin-top:12px">
<div><span>1</span><b>Achar os picos</b>Procura onde a curva vira (cheia e seca) e passa uma parábola pelos 3 pontos para achar o minuto exato.</div>
<div><span>2</span><b>Limpar</b>Ignora oscilações menores que 4 cm, que não são maré de verdade.</div>
<div><span>3</span><b>Calibrar</b>Converte para a escala da tábua da Marinha em Ubatuba.</div>
<div><span>4</span><b>Suavizar</b>Desenha a curva entre as horas sem "dentes", para ler minuto a minuto.</div>
</div>
${regra("A calibração de Ubatuba", "<p><b>altura = 1,02 × modelo + 0,67 m</b>, com o horário <b>40 minutos depois</b> do modelo. Foi conferida em 19 horários de maré de Ubatuba (16 a 19/11/2026): erro médio de <b>5 cm</b>, e em 18 de 19 horários a maré subia ou descia igual.</p>", "ouro")}
<div class="grid2">
${regra("Coeficiente de maré (20 a 120)", "<p>Mede a força da maré do dia pela diferença entre a cheia e a seca: <b>90 × variação − 2</b>. Conferido com 8 dias de marés de Ubatuba, erro médio de 3 pontos.</p><p>" + chip("até 44: fraca") + chip("45 a 69: média", "azul") + chip("70 a 89: forte", "ouro") + chip("90+: muito forte", "verm") + "</p>")}
${regra("Subindo ou descendo", "<p>Compara 15 min antes e 15 min depois: \"enchendo 12 cm/h\", \"vazando 8 cm/h\" ou \"parada (virando)\" quando muda menos de 2 cm/h.</p><p>Também mostra a <b>maré mais baixa do dia</b>, inclusive se ela cai na madrugada seguinte.</p>", "azul")}
</div>
${fale("A maré foi <b>calibrada para Ubatuba</b> comparando com a tábua de referência. A diferença média ficou em uns 5 centímetros. Mesmo assim, para navegação vale sempre a <b>tábua oficial da Marinha</b>; o app é para planejar a pescaria.")}
`));

/* 12 tatuí e corrupto */
p.push(pagina("REGRAS", "Tatuí e corrupto: quando dá isca", `
<p class="lead">Duas iscas naturais que dependem do mar e da maré. O app avisa a hora certa de ir buscar.</p>
<div class="cols">${cel(tela("10_isca"), 200)}<div class="tx">
<h2>${I.onda}Tatuí (na beira da praia)</h2>
<table><tr><th>Condição</th><th>Resultado</th></tr>
<tr><td>chance de chuva 70% ou mais</td><td>${chip("RUIM", "verm")} mar sujo e areia instável</td></tr>
<tr><td>ondas até 0,3 m e até 1h30 da maré baixa</td><td>${chip("ÓTIMO")} areia bem exposta</td></tr>
<tr><td>ondas até 0,3 m</td><td>${chip("BOM")} mar bom para cavar</td></tr>
<tr><td>ondas até 0,45 m</td><td>${chip("QUASE BOM", "ouro")}</td></tr>
<tr><td>ondas acima disso</td><td>${chip("AGITADO", "verm")}</td></tr>
</table>
<p style="font-size:11.6px;color:#5a6f75">O limite de 0,3 m pode ser mudado nos Ajustes. A "próxima hora boa" só procura de dia (6h às 18h).</p>
</div></div>
<h2>${I.peixe}Corrupto (na areia, com maré seca)</h2>
<table><tr><th>Maré seca (escala da tábua)</th><th>Ondas</th><th>Resultado</th></tr>
<tr><td>até 0,30 m</td><td>até 0,9 m</td><td>${chip("BOA")} areia bem exposta</td></tr>
<tr><td>até 0,50 m</td><td>até 1,3 m</td><td>${chip("RAZOÁVEL", "ouro")}</td></tr>
<tr><td>acima disso</td><td>ou mar agitado</td><td>${chip("FRACA", "verm")}</td></tr>
</table>
<div class="grid2">
${regra("A janela", "<p>Conta como hora boa de <b>1h30 antes até 1h depois</b> da maré seca. Fora disso, o app mostra a próxima maré seca e se ela será boa.</p>")}
${regra("Ajustes", "<p>Chuva de 70% ou mais rebaixa \"boa\" para \"razoável\". O limite de 0,30 m também é ajustável. Se nenhuma maré da semana servir, mostra a mais seca.</p>", "ouro")}
</div>
`));

/* 13 peixes do dia */
p.push(pagina("REGRAS", "Peixes do dia e sugestão de pesca", `
<div class="cols">${cel(tela("03_peixesdia"), 200)}<div class="tx">
<p class="lead">14 peixes da região recebem uma nota de 0 a 100 para cada horário. Cada espécie tem sua "ficha de preferências", escrita a partir do conhecimento de pesca local.</p>
<h2>${I.peixe}Os 9 fatores de cada peixe</h2>
<p>${["Fase da maré (enchendo, vazando, cheia, seca)", "Altura das ondas", "Cor da água (pela chuva)", "Luz: amanhecer, dia, entardecer, noite", "Temperatura da água", "Época do ano", "Força do vento", "Direção do vento: NE, SE, Sul ou terral", "Correnteza"].map((t) => chip(t, "azul")).join("")}</p>
<p>Cada fator vale de 0 a 1 conforme está perto da faixa ideal do peixe, e cada peixe dá pesos diferentes para cada fator.</p>
<p>${chip("64+ boa chance")}${chip("40 a 63 média", "ouro")}${chip("abaixo de 40 difícil", "verm")}</p>
</div></div>
${regra("Exemplo real: a Corvina", "<p>Gosta de <b>maré enchendo</b> (nota 1,0) e preamar (0,95), menos de baixamar (0,45). Prefere <b>entardecer e noite</b>, ondas entre 0,8 e 1,8 m, água de 19 a 25 °C, <b>vento sul</b> e água mais turva. Melhor de abril a setembro; pior de dezembro a fevereiro. O peso maior é a maré (2,2), depois as ondas (2,0).</p><p>Na tela, cada peixe mostra até 4 motivos, como: \"A maré enchendo empurra a água para as valas da praia e a corvina vem junto\".</p>", "ouro")}
<p style="font-size:12px"><b>Os 14:</b> Corvina, Betara/Papa-terra, Pampo, Robalo, Parati/Tainha, Xerelete/Xaréu, Marimbá/Sargo, Anchova, Carapeba, Garoupa, Cação, Linguado, Pescada e Bagre.</p>
<h2>${I.mapa}Sugestão de pesca (onde ir)</h2>
<table><tr><th>Mar</th><th>Local</th><th>Iscas e peixes</th></tr>
<tr><td>ondas até 0,7 m e vento até 18 km/h</td><td><b>Praia</b>, surfcasting leve</td><td>tatuí, corrupto, camarão · corvina, robalo, parati, xerelete</td></tr>
<tr><td>ondas até 1,4 m</td><td><b>Costão ou píer</b>, pesca de fundo</td><td>camarão, lula, marisco · sargo, garoupa, xerelete, cocoroca</td></tr>
<tr><td>acima de 1,4 m</td><td><b>Canal, rio ou área abrigada</b></td><td>minhoca, camarão, artificial · tainha, carapeba, robalo</td></tr>
</table>
`));

/* 14 avisos */
p.push(pagina("AVISOS", "Avisos, lembretes e widget", `
<p class="lead">O app avisa mesmo fechado. Os avisos são agendados no próprio Android, sem depender de internet ou de servidor.</p>
<div class="grid2">
<div class="card"><h3>${I.sino}Lembrete de pesca e de isca</h3><p>Avisa quando a maré e o mar ficarem bons para pescar ou para pegar tatuí e corrupto. Liga no sininho da caixa de iscas ou nos Ajustes.</p></div>
<div class="card"><h3>${I.onda}"A maré virou"</h3><p>Durante uma pescaria aberta, avisa na hora da cheia ou da seca: "Boa hora para mudar a isca ou o ponto".</p></div>
<div class="card"><h3>${I.nuvem}"Atenção: o tempo vai mudar"</h3><p>Olha as próximas 8 horas. Se vier <b>vento de 30 km/h ou mais</b>, <b>chuva de 70% ou mais</b> ou <b>ondas de 1,8 m ou mais</b>, avisa 1 hora antes: "Pensem em voltar com calma".</p></div>
<div class="card"><h3>${I.relogio}Hora de voltar</h3><p>Combina a hora da volta (daqui a 2, 3 ou 4 horas) e avisa 15 minutos antes. Pode mandar a hora e o local por WhatsApp para quem ficou em casa.</p></div>
<div class="card"><h3>${I.cel}Widget na tela inicial</h3><p>Dois tamanhos: "mar de hoje" (resumo do mar) e "maré e começar" (atalho para abrir uma pescaria).</p></div>
<div class="card"><h3>${I.lampada}Planejadas e lembranças</h3><p>Avisa de pescarias planejadas e mostra uma lembrança do dia (o que foi pescado na mesma data em outro ano).</p></div>
</div>
<h2>${I.sol}Modos para usar no mar</h2>
<p>${["Sol forte (mais contraste)", "Tela vermelha à noite (não ofusca)", "Tela sempre ligada", "Economia de bateria", "Anotação por voz", "Caminho da pescaria no mapa"].map((t) => chip(t)).join("")}</p>
${fale("O app <b>cuida de quem está no mar</b>: avisa quando o tempo vai virar, quando a maré mudou e quando é hora de voltar, e ainda manda a localização para a família pelo WhatsApp.")}
`));

/* 15 diário mapa coleção */
p.push(pagina("TELAS", "Diário, mapa e coleção", `
<div class="cols" style="gap:16px">${cel(tela("07_diario"), 158)}${cel(tela("06_mapa"), 158)}${cel(tela("08_biblioteca"), 158)}<div class="tx" style="font-size:11.4px;color:#5a6f75">Diário, mapa e coleção de peixes.<br><br>O mapa da captura aparece sem desenho porque foi tirado sem internet.</div></div>
<div class="grid3" style="margin-top:16px">
<div class="card"><h3>${I.livro}Diário</h3><p>Cada pescaria guarda local, pessoas, peixes, iscas, fotos, vídeos, nota, gasto e <b>o mar do momento</b>. Busca, favoritos e vistas de lista, fotos e paisagem.</p></div>
<div class="card"><h3>${I.mapa}Mapa</h3><p>Pontos salvos com filtros. Satélite ou ruas. <b>Baixa o mapa</b> para usar sem sinal, respeitando a regra do OpenStreetMap (até 250 pedaços por vez, devagar). Mapa de calor e caminho percorrido.</p></div>
<div class="card"><h3>${I.peixe}Coleção</h3><p>68 peixes para "desbloquear" ao registrar. Medalhas (como "Mestre da praia"), metas, desafio da semana, raridade (comum, menos comum, raro).</p></div>
</div>
<h2>${I.mais}Pescaria ao vivo</h2>
<p>Toca no <b>+</b>, começa a pescaria e vai somando peixes, fotos, vídeos e anotações por voz durante o dia. No fim, "finalizar" fecha tudo no diário.</p>
<h2>${I.livro}Memória em PDF e livro do mês</h2>
<p>O dia vira um <b>PDF bonito</b>, feito no próprio celular e sem internet: capa, quem estava, o mar do dia, mapa, peixes, linha do tempo e página final. Também dá para juntar o mês ou o ano num livro só. Há ainda a <b>retrospectiva do ano</b>, o <b>painel de gastos</b>, a <b>lista do que levar</b> e os <b>equipamentos</b>.</p>
${fale("Além da previsão, o app é um <b>caderno de pesca</b>. A pessoa registra, o app guarda o mar daquele dia e, no fim, ela tem um livro das pescarias dela. Isso cria carinho pelo app e faz a pessoa voltar.")}
`));

/* 16 dupla */
p.push(pagina("DUPLA", "Modo dupla: dois celulares juntos", `
<p class="lead">Nasceu para o casal: quando duas pessoas pescam juntas, os dois celulares trocam as pescarias, fotos e pontos <b>sem internet</b>, direto de um aparelho para o outro.</p>
<div class="grid2">
<div class="card"><h3>${I.bt}Bluetooth (sem parear)</h3><p>Cada celular anuncia que é da dupla com um código do grupo. Quando um encontra o outro, conectam e trocam as novidades. Não precisa ir nas configurações do Bluetooth.</p></div>
<div class="card"><h3>${I.globo}Wi-Fi (mesma rede)</h3><p>Na mesma rede de casa ou no roteador do celular, os dois se acham sozinhos e trocam os dados pela rede local, sem passar pela internet.</p></div>
</div>
<h2>${I.relogio}Como decide o que vale</h2>
<div class="pass">
<div><span>1</span><b>Cada registro tem data</b>Toda pescaria, ponto ou foto guarda quando foi mudado pela última vez.</div>
<div><span>2</span><b>Comparam listas</b>Os celulares trocam só a lista do que cada um tem.</div>
<div><span>3</span><b>Mandam o que falta</b>Só vai o que é novo ou mais recente, inclusive fotos.</div>
<div><span>4</span><b>O mais novo vence</b>Se os dois mexeram, fica a versão mais recente. Apagar também é sincronizado.</div>
</div>
${regra("Código da dupla", "<p>Os dois celulares usam o mesmo código do casal (Ajustes > Conectar celulares). Sem o código, um celular estranho não entra na troca. Há diagnóstico e registro de conexão para ajudar se não conectar.</p>", "ouro")}
${regra("Sozinho(a) também funciona", "<p>Na primeira tela a pessoa escolhe <b>Sozinho(a)</b> ou <b>Em casal ou dupla</b>. No modo sozinho a sincronização fica escondida e o app funciona igual.</p>", "azul")}
${fale("Os dados de uma dupla <b>passam de um celular para o outro direto</b>, por Bluetooth ou Wi-Fi, como um envio de arquivo. Não passam por nenhum servidor.")}
`));

/* 17 rádio */
p.push(pagina("RÁDIO", "A rádio dentro do app", `
<div class="cols">${cel(b64(C + "c_player.png"), 200)}<div class="tx">
<div class="fx" style="margin-bottom:10px"><img src="${CA}" style="width:62px;height:62px;border-radius:50%"><div><b style="font-size:17px">Costa Azul FM 103.1</b><br><span style="color:#5a6f75">ao vivo, dentro do app de pesca</span></div></div>
<h2>${I.radio}Como funciona para o ouvinte</h2>
<p>Um <b>botão redondo flutuante</b> com a logo da rádio fica sobre as telas. Dá para arrastar para onde quiser. Um toque abre o player com <b>play/pausa, volume e status</b>. Quando está tocando, o botão mostra "AO VIVO".</p>
<h2>${I.cel}Com o app minimizado</h2>
<p>Ao dar play, o app liga um <b>serviço do Android</b> que mantém a rádio tocando com a tela apagada e mostra uma <b>notificação com Pausar e Parar</b>. Se a transmissão cair, <b>reconecta sozinho</b>.</p>
<h2>${I.eng}Controle</h2>
<p>A rádio pode ser <b>ligada ou desligada</b> nos Ajustes. Um texto abaixo do player diz se o celular permite tocar em segundo plano (por exemplo, quando as notificações estão bloqueadas).</p>
</div></div>
<p style="margin-top:12px">${chip("Sem custo para a rádio e o ouvinte")}${chip("Link oficial: radiocostaazulfm.com", "azul")}${chip("Só com autorização por escrito da Costa Azul", "ouro")}</p>
</div>
<h2>${I.lampada}Ideias para conversar com a rádio</h2>
<div class="grid2">
${regra("Boletim do pescador", "<p>A rádio lê no ar a maré seca do dia, o vento e a hora boa, citando o app como fonte: \"veja no Pesca CF\".</p>", "ouro")}
${regra("Divulgação cruzada", "<p>O app leva o ouvinte para a 103.1; a rádio leva o pescador para o app. Os dois ganham público em Ubatuba.</p>")}
${regra("Avisos de tempo", "<p>Em dia de frente fria ou mar grosso, a rádio reforça o alerta que o app já mostra para quem está no mar.</p>", "azul")}
${regra("Eventos e torneios", "<p>Torneios de pesca e eventos da rádio podem ganhar destaque no app, sempre identificados como parceria.</p>", "verm")}
</div>
${fale("Quem abre o app para ver a maré <b>já encontra a rádio</b>. É um público que está na praia, no barco ou no costão, e que pode ouvir a 103.1 enquanto pesca, <b>com a tela desligada</b>. Para a rádio é um canal novo, sem custo e feito em Ubatuba.")}
`));

/* 18 peixes iscas legal */
p.push(pagina("CONTEÚDO", "Peixes, iscas e pesca legal", `
<div class="cols" style="gap:14px">${cel(tela("09_peixe"), 168)}${cel(tela("11_legal"), 168)}<div class="tx">
<h2 style="margin-top:0">${I.peixe}Ficha de cada peixe</h2>
<p>Foto real, nome científico, onde aparece em Ubatuba, época, isca, tamanho, dica, <b>como diferenciar dos parecidos</b>, cuidados (espinho, ferrão, dentes) e como limpar e preparar.</p>
<h2>${I.escudo}Pesca legal</h2>
<p>Cada peixe e isca tem um quadro com <b>tamanho mínimo</b>, <b>defeso</b>, se é <b>espécie ameaçada</b> e se precisa de <b>licença</b>.</p>
</div></div>
<table style="margin-top:14px"><tr><th>Tema</th><th>O que o app informa</th><th>Fonte</th></tr>
<tr><td>Tamanho mínimo</td><td>robalo-flecha 50 cm, robalo-peva 30, corvina 25, tainha 35, anchova 35, linguado 35, garoupa 47 e outros</td><td>IN MMA 53/2005</td></tr>
<tr><td>Proibidos e ameaçados</td><td>mero (proibido); miraguaia, pargo-verdadeiro, badejo-mira na lista de 2026</td><td>Portarias MMA 2026</td></tr>
<tr><td>Licença</td><td>vara com molinete ou carretilha precisa; linha de mão ou caniço simples não. Aposentados e idosos não pagam, mas emitem</td><td>gov.br</td></tr>
<tr><td>Cota amadora</td><td>15 kg + 1 exemplar no mar; peixe amador não pode ser vendido</td><td>norma federal</td></tr>
<tr><td>Defesos</td><td>mexilhão (1º/set ao fim do ano em SP), camarão, sardinha</td><td>IBAMA</td></tr>
<tr><td>Ubatuba</td><td>entorno da Ilha Anchieta; pesca com compressor proibida na APA Marinha</td><td>APA Litoral Norte</td></tr>
</table>
<div class="grid3" style="margin-bottom:10px">
<div class="card"><h3>${I.peixe}9 iscas</h3><p>Camarão, tatuí, corrupto, sardinha, lula, minhoca-da-praia, marisco, siri e artificiais: como pegar, guardar e que peixe pega.</p></div>
<div class="card"><h3>${I.escudo}Peixes protegidos</h3><p>Ameaçados e proibidos aparecem marcados como \"protegido: soltar\", com orientação de manejo.</p></div>
<div class="card"><h3>${I.x}Peixes de cuidado</h3><p>Espinho, ferrão, veneno ou dentes: o app ensina como pegar na mão e soltar com segurança.</p></div>
</div>
${regra("Sempre com data e \"confira\"", "<p>Tudo o que não foi confirmado em fonte oficial aparece como <b>\"confira\"</b>. A tela mostra a data da última revisão (dezembro de 2026) e lembra: <b>regra oficial vale mais que o app</b>.</p>", "verm")}
`));

/* 19 privacidade */
p.push(pagina("CONFIANÇA", "Privacidade e termos de uso", `
<div class="cols">${cel(tela("14_boasvindas"), 180)}<div class="tx">
<p class="lead" style="margin-bottom:10px">Os termos foram escritos em linguagem simples, com letra grande, pensando também em quem tem mais idade.</p>
<h2>${I.ok}O resumo em 4 pontos</h2>
${regra("1. É gratuito", "<p>Sem cobrança, assinatura ou compra no app.</p>")}
${regra("2. É uma ajuda", "<p>Confira sempre as regras oficiais e a Marinha.</p>", "ouro")}
${regra("3. Seus dados ficam no seu celular", "<p>Sem cadastro, sem servidor.</p>", "azul")}
${regra("4. Pesque dentro da lei e com segurança", "<p>O mar manda; na dúvida, não saia.</p>", "verm")}
</div></div>
<h2>${I.cel}Permissões pedidas (todas podem ser negadas)</h2>
<table><tr><th>Permissão</th><th>Para quê</th></tr>
<tr><td>Localização</td><td>marcar o ponto da pescaria e o caminho no mapa</td></tr>
<tr><td>Câmera e microfone</td><td>fotos, vídeos e anotação por voz (o microfone só quando a pessoa grava)</td></tr>
<tr><td>Bluetooth e Wi-Fi</td><td>trocar dados com o celular da dupla</td></tr>
<tr><td>Notificações</td><td>lembretes, avisos de tempo e controle da rádio</td></tr>
</table>
<p style="font-size:12px;color:#5a6f75">Onde ler: na tela de boas-vindas (ao tocar em Começar, a pessoa concorda), em Ajustes > Sobre o app e no site, na página <b>termos.html</b>. Quem já usava o app vê os termos uma vez, com o botão "ENTENDI E CONCORDO".</p>
<h2>${I.x}O que o app não faz</h2>
<div class="grid3" style="gap:8px">
${["Não pede cadastro, e-mail, CPF ou telefone", "Não mostra anúncios nem vende nada", "Não tem rastreador nem medição de uso", "Não manda fotos ou pescarias para a internet", "Não divulga os pontos de pesca de ninguém", "Não substitui a Marinha nem a lei de pesca"].map((t) => `<div class="fx" style="background:#fff;border:1px solid #e3dac8;border-radius:10px;padding:7px 10px;font-size:12.6px;line-height:1.3;gap:7px"><span style="color:#a4544a">${I.x}</span>${t}</div>`).join("")}
</div>
${fale("Não temos <b>como saber quem usa o app</b>, porque não coletamos nada. Isso é uma escolha: a pessoa tem privacidade total. O retorno vem do boca a boca e do Instagram.")}
`));

/* 20 técnica */
p.push(pagina("TÉCNICA", "A parte técnica, para quem perguntar", `
<p class="lead">Um resumo para responder perguntas técnicas sem entrar em código.</p>
<table><tr><th>Item</th><th>Como é</th></tr>
<tr><td>Sistema</td><td><b>Android</b> (celulares Samsung, Motorola, Xiaomi etc.). Não há versão para iPhone.</td></tr>
<tr><td>Como foi feito</td><td>As telas são uma página HTML/JavaScript dentro do app (WebView). A parte nativa em Java cuida da rádio em segundo plano, dos alarmes, do widget, do Bluetooth, do Wi-Fi local, da câmera e dos arquivos. Montado no Sketchware Pro.</td></tr>
<tr><td>Nome e versão</td><td>Na lista de apps: <b>Pesca CF</b>. Dentro: Casal Firmino. Versão 4.9. Pacote com.casal.firmino.</td></tr>
<tr><td>Instalação</td><td>Pelo site do app (arquivo APK). Atualizar instala por cima sem perder nada.</td></tr>
<tr><td>Dados</td><td>Banco de dados do próprio navegador interno (IndexedDB) + ajustes locais. Fotos reduzidas antes de guardar para ocupar menos espaço.</td></tr>
<tr><td>Internet</td><td>Open-Meteo (previsão), OpenStreetMap e Esri (mapa), Wikimedia Commons (fotos dos peixes, com crédito do autor) e a transmissão da Costa Azul.</td></tr>
<tr><td>Testes</td><td>Mais de 120 testes automáticos simulam o app num celular (previsão, maré, sincronização, rádio, pesca legal) antes de cada versão.</td></tr>
<tr><td>Código</td><td>Guardado no GitHub, com o site publicado pelo GitHub Pages.</td></tr>
</table>
<h2>${I.relogio}Como o app cresceu</h2>
<div class="pass" style="margin-bottom:14px">
<div><span>1</span><b>Começo</b>Previsão, maré e diário do casal, com troca entre os dois celulares.</div>
<div><span>2</span><b>v2.9 a 3.0</b>Segurança no mar, coleção, metas, gastos, ajudas e mapa offline.</div>
<div><span>3</span><b>v4.0</b>Versão pública, aberta a todos, com o Instagram do casal.</div>
<div><span>4</span><b>v4.6 a 4.8</b>Rádio Costa Azul ao vivo dentro do app.</div>
<div><span>5</span><b>v4.9</b>Nova logo, nome Pesca CF, pesca legal, termos e rádio com tela apagada.</div>
</div>
<div class="grid3"><div class="card"><h3>${I.ok}Leve</h3><p>Sem anúncios, sem rastreadores e sem bibliotecas de propaganda.</p></div>
<div class="card"><h3>${I.cel}Funciona offline</h3><p>Diário, coleção, mapa baixado e última previsão.</p></div>
<div class="card"><h3>${I.escudo}Créditos</h3><p>Fotos com licença livre e autor citado; mapas e previsão com atribuição.</p></div>
</div>
`));

/* 21 faq */
p.push(pagina("REUNIÃO", "Perguntas que podem aparecer", `
<div style="columns:2;column-gap:26px;margin-top:6px">
${[
  ["Quanto custa para a rádio?", "Nada. A proposta é sem custo: a rádio entra como parceira dentro de um app gratuito feito em Ubatuba."],
  ["E para o ouvinte?", "Também nada. Sem assinatura e sem compra. Usa só a internet do celular para ouvir."],
  ["Quantas pessoas usam?", "Não medimos, porque o app não coleta dados. Podemos acompanhar pelo Instagram, pelos downloads no site e pelo retorno das pessoas."],
  ["A previsão é confiável?", "Vem dos mesmos modelos meteorológicos que os grandes apps usam. A maré foi calibrada para Ubatuba, com erro médio de uns 5 cm. Mesmo assim, é uma ajuda: para navegar, vale a Marinha."],
  ["A rádio toca com a tela desligada?", "Sim. Ao dar play, o Android mantém a rádio tocando e mostra os botões Pausar e Parar na notificação."],
  ["Precisa de internet?", "Para atualizar a previsão e ouvir a rádio, sim. O diário, a coleção, a última previsão e o mapa baixado funcionam sem sinal."],
  ["Tem no iPhone?", "Não. Hoje é só Android, instalado pelo site."],
  ["A logo da rádio pode aparecer?", "Sim, no botão e no player, com link para o site da rádio. Só com autorização por escrito da Costa Azul."],
  ["Dá para tirar a rádio depois?", "Sim. Pode ser desligada nos Ajustes pelo usuário, e removida numa próxima versão se a parceria acabar."],
  ["Quem está por trás?", "Mateus Pulido, desenvolvedor, em homenagem ao casal Stefani e Fernando Firmino, pescadores de Ubatuba."],
  ["O app vende alguma coisa?", "Não. Os termos permitem mostrar parceiros e apoiadores locais identificados, como a própria rádio."],
  ["Como a pessoa instala?", "Entra no site do app, toca em baixar, abre o arquivo e permite a instalação. O site tem o passo a passo com imagens."],
  ["E se a previsão errar?", "Previsão é estimativa e o mar muda. Os termos deixam isso claro e o app sempre mostra o horário da última atualização."],
  ["E se a regra de pesca mudar?", "A tela de pesca legal tem data de revisão e sempre manda conferir a fonte oficial. A cada versão ela é revista."],
].map(([q, r]) => `<div class="faq"><b>${q}</b><p>${r}</p></div>`).join("")}
</div>
${fale("Em uma frase: <b>o Pesca CF é o companheiro do pescador de Ubatuba</b>. Mostra a hora boa, guarda as pescarias e, com a Costa Azul, leva a rádio da cidade para dentro do mar.")}
`));

/* 22 glossário */
p.push(pagina("GLOSSÁRIO", "Palavras do app", `
<div class="glos" style="margin-top:6px">
${[
  ["Preamar", "maré cheia, o ponto mais alto da água"], ["Baixamar", "maré seca, quando a areia fica mais exposta"],
  ["Enchente / vazante", "maré subindo / maré descendo"], ["Coeficiente de maré", "força da maré do dia, de 20 (bem fraca) a 120 (a maior do ano)"],
  ["Tábua de maré", "horários e alturas oficiais das marés, publicada pela Marinha"], ["hPa", "unidade da pressão do ar; o normal fica perto de 1013"],
  ["Frente fria", "massa de ar frio que chega com queda de pressão, vento sul e mar mexido"], ["Swell", "ondulação que vem de longe, de tempestades em alto-mar"],
  ["Período da onda", "tempo entre uma onda e outra; período longo traz onda mais forte"], ["Solunar", "ideia de que lua e sol influenciam a atividade dos peixes"],
  ["Lua nova / cheia", "as fases com maré mais forte e, para muitos, peixe mais ativo"], ["Terral", "vento que sopra da terra para o mar"],
  ["Defeso", "período em que a pesca de uma espécie é proibida para proteger a reprodução"], ["Tamanho mínimo", "abaixo dele, o peixe tem que voltar vivo para a água"],
  ["Surfcasting", "pesca de praia com arremesso longo, além da arrebentação"], ["Open-Meteo", "serviço público e gratuito de previsão do tempo e do mar"],
  ["Widget", "quadrinho do app na tela inicial do celular"], ["APK", "arquivo de instalação de app Android"],
  ["Segundo plano", "app funcionando com outro app aberto ou com a tela apagada"], ["Sincronizar", "deixar os dois celulares da dupla com as mesmas informações"],
].map(([t, d]) => `<div><b>${t}</b>${d}</div>`).join("")}
</div>
<div style="margin-top:22px;background:#0f3a45;border-radius:18px;padding:20px 22px;display:flex;gap:18px;align-items:center;color:#fff">
${logo(78, 20)}<div><div style="font-family:'CF Playfair';font-style:italic;font-size:22px;color:#f4d58e">Pesca CF · Casal Firmino</div>
<div style="color:#cfe7e3;font-size:12.6px;margin-top:4px">App gratuito de pesca de Ubatuba · Instagram do casal <b style="color:#fff">@firminocasal</b> · Desenvolvedor <b style="color:#fff">@mateus_pulido</b><br>Site: mateuspulidodeveloper-svg.github.io/casal-Firmino-</div></div></div>
`));

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${p.join("")}</body></html>`;
(async () => {
  const b = await chromium.launch(); const pgx = await b.newPage();
  await pgx.setContent(html, { waitUntil: "load" }); await pgx.evaluate(() => document.fonts.ready);
  if (process.env.CF_PREVIA) { fs.writeFileSync(process.env.CF_PREVIA, html); }
  await pgx.pdf({ path: OUT, format: "A4", printBackground: true, preferCSSPageSize: true });
  const sobra = await pgx.evaluate(() => [...document.querySelectorAll(".pg")].map((s, i) => { const r = s.querySelector(".rod"); const last = [...s.children].filter((c) => !c.classList.contains("rod") && !c.classList.contains("topo")).pop(); return last && r && last.getBoundingClientRect().bottom > r.getBoundingClientRect().top - 4 ? i + 1 : 0; }).filter(Boolean));
  console.log("páginas:", p.length, "| estourou:", sobra.join(",") || "nenhuma"); await b.close();
})();
