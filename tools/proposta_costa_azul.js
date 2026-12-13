const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const D = (process.env.CF_CAPS || ".") + "/";
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/";
const b64 = (f, t) => "data:" + t + ";base64," + fs.readFileSync(f).toString("base64");
const IMG = { home: A.img.s_home, mare: A.img.s_mare, agenda: A.img.s_agenda, peixes: A.img.s_peixes, player: b64(D + "c_player.png", "image/png"), tocando: b64(D + "c_tocando.png", "image/png") };
const CA = b64("/home/user/casal-Firmino-/app/parts/radio_logo.png", "image/png");
const ig = `<svg class="igi" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>`;
const logo = (w) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${w * .24}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const ca = (w) => `<img src="${CA}" style="width:${w}px;height:${w}px;border-radius:50%;box-shadow:0 30px 70px rgba(0,0,0,.45);display:block">`;
const mp = A.mp.replace("class='mp'", "class='mpl'");
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${w * 2.164}px;${extra || ""}"><img src="${IMG[img]}"></div>`;
const ic = (d) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  ouvinte: ic('<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'),
  marca: ic('<circle cx="12" cy="12" r="9"/><path d="M8 12a4 4 0 0 1 8 0"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
  link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  zero: ic('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'),
  coracao: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  escudo: ic('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  sinal: ic('<path d="M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'),
  tela: ic('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'),
  liga: ic('<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>'),
  mare: ic('<path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>'),
  isca: ic('<path d="M12 3v9a4 4 0 1 1-4-4"/><circle cx="12" cy="3" r="1"/>'),
  peixe: ic('<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/>'),
};
const css = `${A.fonts}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;background:radial-gradient(110% 90% at 70% 30%,#124654 0%,#0a2c37 50%,#05151b 100%)}
.s.azul{background:radial-gradient(110% 90% at 30% 20%,#1f6fb8 0%,#0f3f73 45%,#071a30 100%)}
.s.claro{background:linear-gradient(160deg,#f7f1e5,#ece2cf);color:#16323b}
.ondas{position:absolute;left:0;right:0;bottom:0;height:300px;opacity:.5}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.08em}
.claro .wm .c{color:#2a8c80}.claro .wm .f{background-image:linear-gradient(100deg,#c9963a,#a8741f 50%,#c9963a)}
.topo{position:absolute;top:56px;left:90px;right:90px;display:flex;justify-content:space-between;align-items:center;font-size:20px;letter-spacing:4px;text-transform:uppercase;color:rgba(200,225,230,.55)}
.claro .topo{color:#7b8c8f}
.topo .wm{font-size:44px;text-transform:none;letter-spacing:0}
.topo .par{display:flex;align-items:center;gap:18px}
.k{display:inline-block;font-size:20px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#43C5B0;margin-bottom:18px}
.azul .k{color:#8cd3ff}.claro .k{color:#2a8c80}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:74px;line-height:1.06;letter-spacing:-.5px}
h1 em,h2 em{font-style:italic;color:#f2c45a}
.azul h1 em,.azul h2 em{color:#8cd3ff}.claro h1 em,.claro h2 em{color:#b8862f}
h2{font-family:"CF Playfair",serif;font-weight:700;font-size:62px;line-height:1.08}
p.l{font-size:27px;line-height:1.5;color:rgba(228,240,242,.84);margin-top:22px}
.claro p.l{color:#4b6166}
.cel{position:absolute;border-radius:46px;padding:10px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:37px;display:block}
.cel::before{content:"";position:absolute;top:20px;left:50%;width:76px;height:20px;border-radius:12px;background:#05090b;transform:translateX(-50%)}
.logo{overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.5)}
.ic{width:44px;height:44px}
.cards{display:grid;gap:20px}
.card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:26px;padding:30px 30px 28px}
.claro .card{background:rgba(255,255,255,.78);border-color:rgba(22,50,59,.1);box-shadow:0 10px 30px rgba(22,50,59,.08)}
.card .ic{color:#43C5B0;margin-bottom:12px}.azul .card .ic{color:#8cd3ff}.claro .card .ic{color:#2a8c80}
.card b{display:block;font-size:29px;margin-bottom:8px}
.card span{display:block;font-size:21px;line-height:1.45;color:rgba(228,240,242,.75)}
.claro .card span{color:#5f7479}
.rod{position:absolute;bottom:44px;left:90px;right:90px;display:flex;justify-content:space-between;font-size:17px;color:rgba(200,225,230,.5)}
.claro .rod{color:#8a9a9d}
.igi{width:30px;height:30px;vertical-align:-6px;margin-right:8px}
.mpl{width:120px;height:auto}
.pill{display:inline-flex;align-items:center;gap:14px;font-size:30px;font-weight:800;padding:20px 30px;border-radius:22px}
.x{font-family:"CF Playfair",serif;font-size:80px;color:rgba(255,255,255,.5);font-style:italic}
.num{flex:0 0 66px;height:66px;border-radius:50%;background:#8cd3ff;color:#0b2446;font-weight:900;font-size:32px;display:flex;align-items:center;justify-content:center}
.passo{display:flex;gap:22px;align-items:flex-start;margin-bottom:30px}
.passo b{display:block;font-size:31px}.passo span{font-size:23px;color:rgba(220,235,255,.8)}
.lista{list-style:none;margin-top:30px}
.lista li{display:flex;gap:16px;align-items:flex-start;font-size:27px;line-height:1.45;margin-bottom:20px}
.lista li::before{content:"";flex:0 0 14px;height:14px;border-radius:50%;background:#2a8c80;margin-top:13px}
`;
const ondas = `<svg class="ondas" viewBox="0 0 1920 300" preserveAspectRatio="none"><path d="M0 90 C320 50 560 130 960 90 S1600 50 1920 90 V300 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 160 C360 120 640 200 1000 160 S1660 120 1920 170 V300 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 230 C380 190 680 270 1060 230 S1700 190 1920 240 V300 H0Z" fill="#43C5B0" opacity=".1"/></svg>`;
const topo = (n) => `<div class="topo"><div class="par">${wm(44)}<span style="font-size:30px;opacity:.6">×</span><img src="${CA}" style="width:56px;height:56px;border-radius:50%"></div><span>Proposta para a Costa Azul FM · ${n}/8</span></div>`;
const rod = `<div class="rod"><span>Casal Firmino · o app de pesca de Ubatuba</span><span>${ig}@firminocasal · ${ig}@mateus_pulido</span></div>`;
const S = [];
/* 1 capa */
S.push(`<div class="s">${ondas}
  <div style="position:absolute;left:0;right:0;top:150px;display:flex;align-items:center;justify-content:center;gap:70px">
    <div style="display:flex;flex-direction:column;align-items:center;gap:36px">${logo(230)}${wm(96)}</div>
    <span class="x">×</span>
    <div style="display:flex;flex-direction:column;align-items:center;gap:30px">${ca(270)}<div style="font-size:30px;font-weight:800;letter-spacing:3px">COSTA AZUL FM 103.1</div></div>
  </div>
  <div style="position:absolute;left:0;right:0;top:700px;text-align:center">
    <div class="k">Proposta de parceria</div>
    <h1>A Costa Azul tocando<br>no <em>app dos pescadores de Ubatuba</em></h1>
  </div>
  <div class="rod"><span>Ubatuba · SP · 2026</span><span>Gratuito para a rádio e para os ouvintes</span></div></div>`);
/* 2 o app */
S.push(`<div class="s">${ondas}${topo(2)}
  <div style="position:absolute;left:90px;top:190px;width:1000px">
    <div class="k">O aplicativo</div>
    <h1>Casal Firmino:<br>o app de pesca <em>de Ubatuba</em></h1>
    <p class="l">Um aplicativo gratuito, feito para quem pesca em Ubatuba. Ele reúne num só lugar a maré, as ondas, o vento, a chuva e a temperatura da água, as melhores horas para pescar e para pegar isca, os peixes da região e o diário de pescarias.</p>
    <div class="cards" style="grid-template-columns:1fr 1fr 1fr;margin-top:40px">
      <div class="card">${I.mare}<b>Maré e clima</b><span>Maré com horário e coeficiente, gráfico do dia.</span></div>
      <div class="card">${I.isca}<b>Isca de praia</b><span>Melhor hora para tatuí e corrupto.</span></div>
      <div class="card">${I.peixe}<b>68 peixes</b><span>Fotos, época e isca certa de cada um.</span></div>
    </div>
  </div>
  ${cel("home", 400, "right:340px;top:170px;transform:rotate(-4deg)")}${cel("mare", 400, "right:70px;top:120px;transform:rotate(3deg)")}${rod}</div>`);
/* 3 por que existe */
S.push(`<div class="s claro">${topo(3)}
  <div style="position:absolute;left:90px;top:200px;width:820px">
    <div class="k">Nosso propósito</div>
    <h1>Feito por amor à pesca,<br><em>sem fins lucrativos</em></h1>
    <p class="l">O nome é uma homenagem a Stefani e Fernando Firmino, casal de pescadores de Ubatuba. O app é gratuito e não cobra nada de ninguém. A ideia é simples: criar um produto útil para os pescadores da nossa cidade.</p>
  </div>
  <div class="cards" style="position:absolute;right:90px;top:210px;width:860px;grid-template-columns:1fr">
    <div class="card">${I.coracao}<b>Gratuito para sempre</b><span>Os pescadores baixam e usam sem pagar nada.</span></div>
    <div class="card">${I.zero}<b>Sem custo para a rádio</b><span>Não pedimos pagamento, mensalidade nem contrapartida financeira da Costa Azul.</span></div>
    <div class="card">${I.escudo}<b>Respeito à marca</b><span>Logo, nome e sinal da rádio usados exatamente como são, com os devidos créditos.</span></div>
  </div>${rod}</div>`);
/* 4 a ideia */
S.push(`<div class="s azul">${topo(4)}
  <div style="position:absolute;left:90px;top:200px;width:900px">
    <div class="k">A ideia</div>
    <h1>A Costa Azul <em>no bolso</em><br>de quem está pescando</h1>
    <p class="l">Dentro do app aparece um botão flutuante com o logo da Costa Azul. Com um toque, o pescador ouve a rádio ao vivo na praia, no costão ou no barco, sem sair do app e sem procurar sintonia.</p>
    <p class="l" style="margin-top:18px">A rádio continua tocando com o app minimizado e com a tela apagada, como num app de rádio de verdade.</p>
  </div>
  ${cel("tocando", 400, "right:400px;top:150px;transform:rotate(-4deg)")}${cel("player", 400, "right:90px;top:110px;transform:rotate(3deg)")}${rod}</div>`);
/* 5 como funciona */
S.push(`<div class="s azul">${topo(5)}
  <div style="position:absolute;left:90px;top:180px;width:860px">
    <div class="k">Como funciona</div>
    <h2 style="margin-bottom:46px">Simples para o <em>ouvinte</em></h2>
    <div class="passo"><div class="num">1</div><div><b>Toca no logo da Costa Azul</b><span>O botão fica sempre à mão, em qualquer tela do app. Dá para arrastar para onde preferir.</span></div></div>
    <div class="passo"><div class="num">2</div><div><b>Aperta o play</b><span>A rádio toca ao vivo, com o volume no app e o status "Ao vivo".</span></div></div>
    <div class="passo"><div class="num">3</div><div><b>Continua pescando</b><span>Pode minimizar ou apagar a tela: a rádio segue, com controles na notificação e na tela de bloqueio.</span></div></div>
  </div>
  <div class="cards" style="position:absolute;right:90px;top:200px;width:780px;grid-template-columns:1fr 1fr">
    <div class="card">${I.sinal}<b>Reconecta sozinha</b><span>Se o sinal do celular cair na praia, volta a tocar sozinha.</span></div>
    <div class="card">${I.tela}<b>Tela apagada</b><span>Toca em segundo plano, como os apps de rádio.</span></div>
    <div class="card">${I.link}<b>Site da rádio</b><span>Botão que leva ao site oficial da Costa Azul.</span></div>
    <div class="card">${I.marca}<b>Sinal oficial</b><span>Usa o link de transmissão que a rádio já tem, sem alterar o áudio.</span></div>
  </div>${rod}</div>`);
/* 6 o que a costa azul ganha */
S.push(`<div class="s">${topo(6)}
  <div style="position:absolute;left:90px;top:170px;width:1740px">
    <div class="k">Para a Costa Azul</div>
    <h2>O que a rádio <em>ganha</em></h2>
    <div class="cards" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:minmax(270px,auto);margin-top:44px">
      <div class="card">${I.ouvinte}<b>Novos ouvintes</b><span>Pescadores de praia, costão e barco, que muitas vezes estão longe de um rádio, inclusive de madrugada.</span></div>
      <div class="card">${I.marca}<b>Marca sempre visível</b><span>O logo da Costa Azul fica no botão flutuante, visto toda vez que o app é aberto.</span></div>
      <div class="card">${I.link}<b>Visitas ao site</b><span>O player leva direto ao site oficial da rádio.</span></div>
      <div class="card">${I.zero}<b>Custo zero</b><span>Não há pagamento, mensalidade nem trabalho técnico para a rádio: o app usa o link de transmissão que já existe.</span></div>
      <div class="card">${I.mare}<b>Público local</b><span>O app é focado em Ubatuba: quem ouve pelo app está na região da rádio.</span></div>
      <div class="card">${I.coracao}<b>Parceria com a comunidade</b><span>A Costa Azul ligada a um projeto gratuito para os pescadores da cidade.</span></div>
    </div>
  </div></div>`);
/* 7 compromissos e pedido */
S.push(`<div class="s claro">${topo(7)}
  <div style="position:absolute;left:90px;top:180px;width:860px">
    <div class="k">Nossos compromissos</div>
    <h2>Transparência <em>total</em></h2>
    <ul class="lista">
      <li>O app é gratuito e não tem interesse em cobrar da rádio nem dos ouvintes.</li>
      <li>O sinal é tocado ao vivo, sem gravar, cortar ou inserir nada no áudio.</li>
      <li>O nome e o logo da Costa Azul aparecem como são, com os créditos.</li>
      <li>Se a rádio quiser, o recurso é desligado ou removido a qualquer momento.</li>
    </ul>
  </div>
  <div style="position:absolute;right:90px;top:200px;width:820px">
    <div class="card" style="padding:44px 44px 40px">
      <div class="k" style="margin-bottom:10px">O que pedimos</div>
      <h2 style="font-size:48px;margin-bottom:22px">A autorização da Costa Azul</h2>
      <ul class="lista" style="margin-top:0">
        <li>Permissão para tocar o sinal da rádio dentro do app.</li>
        <li>Permissão para usar o nome e o logo da Costa Azul FM 103.1.</li>
        <li style="color:#5f7479">Se a rádio quiser: comentar sobre o app na programação ou nas redes, para mais pescadores conhecerem.</li>
      </ul>
    </div>
  </div>${rod}</div>`);
/* 8 contato */
S.push(`<div class="s">${ondas}
  <div style="position:absolute;left:0;right:0;top:120px;display:flex;flex-direction:column;align-items:center;text-align:center">
    <div style="display:flex;align-items:center;gap:50px">${logo(150)}<span class="x" style="font-size:64px">×</span>${ca(170)}</div>
    <h2 style="margin-top:56px">Vamos levar a Costa Azul<br>para <em>quem pesca em Ubatuba</em>?</h2>
    <p class="l" style="margin-top:20px;max-width:1100px">Ficamos à disposição para mostrar o app funcionando, tirar dúvidas e ajustar o que a rádio preferir.</p>
    <div style="display:flex;gap:26px;margin-top:44px">
      <div class="pill" style="background:linear-gradient(135deg,#f8e6b8,#e9b949 50%,#d4943a);color:#1d1503">${ig.replace('class="igi"', 'class="igi" style="width:40px;height:40px;margin:0"')}Mateus Pulido · @mateus_pulido</div>
      <div class="pill" style="background:linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888);color:#fff">${ig.replace('class="igi"', 'class="igi" style="width:40px;height:40px;margin:0"')}@firminocasal</div>
    </div>
    <div style="margin-top:34px;font-size:24px;color:rgba(228,240,242,.7)">Site do app: mateuspulidodeveloper-svg.github.io/casal-Firmino-</div>
  </div>
  <div class="rod" style="justify-content:center;gap:14px;align-items:center">app desenvolvido por ${mp.replace("class='mpl'", "class='mpl' style='width:54px'")} Mateus Pulido</div></div>`);
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${S.join("")}</body></html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  await p.pdf({ path: OUT + "CasalFirmino_Proposta_CostaAzul.pdf", width: "1920px", height: "1080px", printBackground: true, preferCSSPageSize: true });
  const sl = await p.$$(".s");
  for (let i = 0; i < sl.length; i++) await sl[i].screenshot({ path: D + "p" + (i + 1) + ".png" });
  await b.close(); console.log("ok", S.length);
})();
