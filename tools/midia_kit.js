const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync("/tmp/claude-0/s/505179071426/scratchpad/story/assets.json", "utf8"));
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/";
fs.mkdirSync(OUT, { recursive: true });
const ig = `<svg class="igi" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>`;
const logo = (w) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${w * .24}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const mp = A.mp.replace("class='mp'", "class='mpl'");
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${w * 2.164}px;${extra || ""}"><img src="${A.img[img]}"></div>`;
const ic = (d) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  mare: ic('<path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M12 3v6M9 6l3 3 3-3"/>'),
  isca: ic('<path d="M12 3v9a4 4 0 1 1-4-4"/><circle cx="12" cy="3" r="1"/>'),
  peixe: ic('<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>'),
  diario: ic('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'),
  mapa: ic('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  pop: ic('<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  sol: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  pdf: ic('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 14h6M10 17h4"/>'),
  loja: ic('<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v11H4z"/><path d="M9 20v-6h6v6"/>'),
  alvo: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
  relogio: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  estrela: ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  ig: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor"/>'),
};
const css = `${A.fonts}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;
  background:radial-gradient(110% 90% at 70% 30%,#124654 0%,#0a2a34 50%,#05151b 100%)}
.s.claro{background:linear-gradient(160deg,#f7f1e5,#ece2cf);color:#16323b}
.ondas{position:absolute;left:0;right:0;bottom:0;height:300px;opacity:.5}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.08em}
.claro .wm .c{color:#2a8c80}.claro .wm .f{background-image:linear-gradient(100deg,#c9963a,#a8741f 50%,#c9963a)}
.topo{position:absolute;top:56px;left:90px;right:90px;display:flex;justify-content:space-between;align-items:center;font-size:20px;letter-spacing:4px;text-transform:uppercase;color:rgba(200,225,230,.55)}
.claro .topo{color:#7b8c8f}
.topo .wm{font-size:44px;text-transform:none;letter-spacing:0}
.k{display:inline-block;font-size:20px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#43C5B0;margin-bottom:18px}
.claro .k{color:#2a8c80}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:76px;line-height:1.06;letter-spacing:-.5px}
h1 em{font-style:italic;color:#f2c45a}.claro h1 em{color:#b8862f}
h2{font-family:"CF Playfair",serif;font-weight:700;font-size:64px;line-height:1.08}
h2 em{font-style:italic;color:#f2c45a}.claro h2 em{color:#b8862f}
p.l{font-size:27px;line-height:1.5;color:rgba(228,240,242,.82);margin-top:22px}
.claro p.l{color:#4b6166}
.cel{position:absolute;border-radius:46px;padding:10px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:37px;display:block}
.cel::before{content:"";position:absolute;top:20px;left:50%;width:76px;height:20px;border-radius:12px;background:#05090b;transform:translateX(-50%)}
.logo{overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.5)}
.ic{width:44px;height:44px}
.cards{display:grid;gap:22px}
.card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:26px;padding:34px 32px 32px}
.claro .card{background:rgba(255,255,255,.75);border-color:rgba(22,50,59,.1);box-shadow:0 10px 30px rgba(22,50,59,.08)}
.card .ic{color:#43C5B0;margin-bottom:14px}.claro .card .ic{color:#2a8c80}
.card b{display:block;font-size:30px;margin-bottom:10px}
.card span{display:block;font-size:22px;line-height:1.45;color:rgba(228,240,242,.72)}
.claro .card span{color:#5f7479}
.card .tag{display:inline-block;margin-top:14px;font-size:15px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#1d1503;background:#e9b949;padding:6px 12px;border-radius:20px}
.rod{position:absolute;bottom:44px;left:90px;right:90px;display:flex;justify-content:space-between;font-size:17px;color:rgba(200,225,230,.45)}
.claro .rod{color:#8a9a9d}
.igi{width:30px;height:30px;vertical-align:-6px;margin-right:8px}
.mpl{width:120px;height:auto}
.pill{display:inline-flex;align-items:center;gap:14px;font-size:30px;font-weight:800;padding:20px 30px;border-radius:22px}
`;
const ondas = `<svg class="ondas" viewBox="0 0 1920 300" preserveAspectRatio="none"><path d="M0 90 C320 50 560 130 960 90 S1600 50 1920 90 V300 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 160 C360 120 640 200 1000 160 S1660 120 1920 170 V300 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 230 C380 190 680 270 1060 230 S1700 190 1920 240 V300 H0Z" fill="#43C5B0" opacity=".1"/></svg>`;
const topo = (n, claro) => `<div class="topo">${wm(44)}<span>Apresentação para parceiros · ${n}/9</span></div>`;
const rod = `<div class="rod"><span>Casal Firmino · o app de pesca de Ubatuba</span><span>${ig}@firminocasal · ${ig}@mateus_pulido</span></div>`;
const exp = (n) => "data:image/jpeg;base64," + fs.readFileSync("/home/user/casal-Firmino-/docs/telas/exportacoes/" + n).toString("base64");
const EX = [[exp("final.jpg"), "Página do PDF da pescaria", 330], [exp("card.jpg"), "Cartão para o WhatsApp", 330], [exp("retro2.jpg"), "Retrospectiva (story)", 330]];
const S = [];
/* 1 capa */
S.push(`<div class="s">${ondas}
  <div style="position:absolute;left:130px;top:190px;width:760px">
    ${logo(150)}
    <div style="margin-top:56px">${wm(150)}</div>
    <div class="k" style="margin-top:46px">Apresentação para parceiros</div>
    <p class="l" style="font-size:34px;margin-top:0">O app gratuito de maré, clima e pesca de Ubatuba.<br>Um espaço para a sua marca estar no bolso de quem pesca.</p>
  </div>
  ${cel("s_home", 400, "right:560px;top:170px;transform:rotate(-4deg)")}
  ${cel("s_mare", 400, "right:120px;top:110px;transform:rotate(3deg)")}
  <div class="rod"><span>Ubatuba · SP · 2026</span><span>${ig}@firminocasal</span></div></div>`);
/* 2 o que é */
S.push(`<div class="s">${ondas}${topo(2)}
  <div style="position:absolute;left:90px;top:200px;width:980px">
    <div class="k">O app</div>
    <h1>Tudo o que o pescador<br>olha <em>antes de sair de casa</em></h1>
    <p class="l">O Casal Firmino reúne num só lugar a maré, as ondas, o vento, a chuva, a pressão e a temperatura da água de Ubatuba, além das melhores horas para pescar e para pegar isca. É gratuito para Android.</p>
    <div class="cards" style="grid-template-columns:1fr 1fr 1fr;margin-top:44px">
      <div class="card">${I.mare}<b>Maré e clima</b><span>Maré alta e baixa com horário, gráfico e coeficiente.</span></div>
      <div class="card">${I.isca}<b>Isca de praia</b><span>Melhor maré para corrupto e mar calmo para tatuí.</span></div>
      <div class="card">${I.diario}<b>Diário</b><span>Pescarias com fotos, mapa, PDF e retrospectiva.</span></div>
    </div>
  </div>
  ${cel("s_home", 420, "right:170px;top:150px")}${rod}</div>`);
/* 3 funções em telas */
S.push(`<div class="s">${topo(3)}
  <div style="position:absolute;left:90px;top:170px"><div class="k">Por dentro</div><h2>Feito para usar <em>todo dia</em> de pesca</h2></div>
  ${["s_home|Mar e clima agora", "s_mare|Maré do dia e coeficiente", "s_agenda|Agenda de pesca e iscas", "s_peixes|68 peixes de Ubatuba"].map((t, i) => { const [im, lb] = t.split("|"); return cel(im, 270, `left:${150 + i * 430}px;top:330px`) + `<div style="position:absolute;left:${150 + i * 430}px;top:${330 + 270 * 2.164 + 26}px;width:270px;text-align:center;font-size:24px;font-weight:700">${lb}</div>`; }).join("")}
  </div>`);
/* 4 público */
S.push(`<div class="s claro">${topo(4, 1)}
  <div style="position:absolute;left:90px;top:260px;width:820px">
    <div class="k">Quem usa</div>
    <h1>Um público <em>exato</em>:<br>quem pesca em Ubatuba</h1>
    <p class="l">O mapa do app é travado na região de Ubatuba e toda a previsão é calculada para o mar da cidade. Quem abre o Casal Firmino está pescando ou indo pescar aqui.</p>
  </div>
  <div class="cards" style="position:absolute;right:90px;top:250px;width:900px;grid-template-columns:1fr 1fr">
    <div class="card">${I.sol}<b>Pescadores locais</b><span>Praia, costão, píer, barco e rio. Abrem o app antes de cada saída.</span></div>
    <div class="card">${I.peixe}<b>Turistas que pescam</b><span>Visitantes que querem saber a maré e onde dá peixe.</span></div>
    <div class="card">${I.isca}<b>Quem pega isca</b><span>Tatuí, corrupto e camarão: dependem da maré certa.</span></div>
    <div class="card">${I.diario}<b>Casais, famílias e amigos</b><span>Pescam juntos e trocam as pescarias entre os celulares.</span></div>
  </div>${rod.replace('class="rod"', 'class="rod"')}</div>`);
/* 5 história */
S.push(`<div class="s">${ondas}${topo(5)}
  <div style="position:absolute;left:90px;top:220px;width:1000px">
    <div class="k">A história</div>
    <h1>Nasceu da paixão<br>de um <em>casal de pescadores</em></h1>
    <p class="l">Stefani e Fernando Firmino pescam juntos em Ubatuba. Foi essa paixão pelo mar e pelas marés que deu origem ao app e ao seu nome. O Casal Firmino é gratuito e cresce pelo Instagram do casal e pelo boca a boca dos pescadores.</p>
    <div style="display:flex;gap:22px;margin-top:46px">
      <div class="pill" style="background:linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888);color:#fff">${ig.replace('class="igi"', 'class="igi" style="width:40px;height:40px;margin:0"')}@firminocasal</div>
      <div class="pill" style="background:rgba(255,255,255,.06);border:1px solid rgba(233,185,73,.4);color:#f4d58e">${mp.replace("class='mpl'", "class='mpl' style='width:64px'")}@mateus_pulido</div>
    </div>
  </div>
  <div style="position:absolute;right:170px;top:250px;display:flex;flex-direction:column;align-items:center">${logo(300)}<div style="margin-top:50px">${wm(110)}</div></div>${rod}</div>`);
/* 6 alcance orgânico */
S.push(`<div class="s claro">${topo(6, 1)}
  <div style="position:absolute;left:90px;top:150px;width:1740px">
    <div class="k">Como a marca circula</div>
    <h2>O app <em>se espalha sozinho</em></h2>
    <div class="cards" style="grid-template-columns:repeat(4,1fr);margin-top:50px">
      <div class="card">${I.pop}<b>Toda abertura</b><span>Ao abrir o app aparece o convite do Casal Firmino: espaço visto em todo uso.</span></div>
      <div class="card">${I.pdf}<b>PDFs e cartões</b><span>Cada pescaria vira PDF ou cartão para WhatsApp, sempre com a assinatura do app.</span></div>
      <div class="card">${I.estrela}<b>Retrospectiva</b><span>Resumo do ano em formato de story, feito para postar no Instagram.</span></div>
      <div class="card">${I.ig}<b>Instagram</b><span>Stories e posts do @firminocasal mostrando o app em uso, no mar de Ubatuba.</span></div>
    </div>
    <div style="display:flex;gap:40px;margin-top:44px;align-items:flex-end;justify-content:center">
      ${EX.map(([im, lb, h]) => `<div style="text-align:center"><img src="${im}" style="height:${h}px;border-radius:16px;box-shadow:0 18px 40px rgba(22,50,59,.25)"><div style="font-size:19px;color:#5f7479;margin-top:12px;font-weight:600">${lb}</div></div>`).join("")}
    </div>
  </div>${rod}</div>`);
/* 7 formatos */
S.push(`<div class="s">${topo(7)}
  <div style="position:absolute;left:90px;top:170px;width:1740px">
    <div class="k">Formatos para a sua marca</div>
    <h2>Onde a sua empresa <em>aparece</em></h2>
    <div class="cards" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:minmax(300px,auto);margin-top:44px">
      <div class="card">${I.pop}<b>Parceiro na abertura</b><span>Sua marca junto do convite que aparece toda vez que o app abre.</span><i class="tag">Mais visto</i></div>
      <div class="card">${I.mare}<b>"Maré oferecida por…"</b><span>Patrocínio do painel de maré e clima, a tela mais usada do app.</span><i class="tag">Destaque</i></div>
      <div class="card">${I.mapa}<b>Ponto no mapa</b><span>Sua loja, marina, pesqueiro ou pousada marcada no mapa de Ubatuba.</span></div>
      <div class="card">${I.loja}<b>Onde comprar isca</b><span>Indicação da sua loja na caixa de iscas e na lista "O que levar".</span></div>
      <div class="card">${I.pdf}<b>Assinatura nos PDFs</b><span>Sua marca nas memórias de pesca e cartões que os usuários compartilham.</span></div>
      <div class="card">${I.ig}<b>Stories no Instagram</b><span>Divulgação nos stories do @firminocasal, com o app em uso.</span></div>
    </div>
  </div></div>`);
/* 8 por que anunciar */
S.push(`<div class="s claro">${topo(8, 1)}
  <div style="position:absolute;left:90px;top:200px;width:900px">
    <div class="k">Por que anunciar</div>
    <h1>A sua marca <em>na hora</em><br>em que a pessoa decide pescar</h1>
    <p class="l">Quem confere a maré está prestes a sair: precisa de isca, equipamento, barco, combustível, comida e lugar para ficar. É nesse momento que a sua empresa aparece.</p>
  </div>
  <div class="cards" style="position:absolute;right:90px;top:220px;width:780px;grid-template-columns:1fr">
    <div class="card">${I.alvo}<b>Público certo</b><span>Só gente que pesca em Ubatuba, sem desperdício.</span></div>
    <div class="card">${I.relogio}<b>Momento certo</b><span>Antes de cada saída para o mar, todos os dias.</span></div>
    <div class="card">${I.estrela}<b>Parceiro fundador</b><span>Empresas que entram agora, no lançamento, têm condições especiais.</span></div>
  </div>${rod}</div>`);
/* 9 contato */
S.push(`<div class="s">${ondas}
  <div style="position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;text-align:center">
    ${logo(170)}
    <div style="margin-top:44px">${wm(120)}</div>
    <h2 style="margin-top:46px">Vamos divulgar a sua empresa<br>para <em>quem pesca em Ubatuba</em>?</h2>
    <p class="l" style="margin-top:20px">Pacotes e valores sob consulta. Fale com a gente:</p>
    <div style="display:flex;gap:26px;margin-top:40px">
      <div class="pill" style="background:linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888);color:#fff">${ig.replace('class="igi"', 'class="igi" style="width:40px;height:40px;margin:0"')}@firminocasal</div>
      <div class="pill" style="background:linear-gradient(135deg,#f8e6b8,#e9b949 50%,#d4943a);color:#1d1503">${ig.replace('class="igi"', 'class="igi" style="width:40px;height:40px;margin:0"')}@mateus_pulido</div>
    </div>
  </div>
  <div class="rod" style="justify-content:center;gap:14px;align-items:center">app desenvolvido por ${mp.replace("class='mpl'", "class='mpl' style='width:54px'")} Mateus Pulido</div></div>`);
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${S.join("")}</body></html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  await p.pdf({ path: OUT + "CasalFirmino_Apresentacao_Parceiros.pdf", width: "1920px", height: "1080px", printBackground: true, preferCSSPageSize: true });
  const sl = await p.$$(".s");
  for (let i = 0; i < sl.length; i++) await sl[i].screenshot({ path: "/tmp/claude-0/s/505179071426/scratchpad/midia/p" + (i + 1) + ".png" });
  await b.close(); console.log("ok", S.length);
})();
