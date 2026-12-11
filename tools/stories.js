const fs = require("fs"); const { chromium } = require("playwright");
const D = process.env.STORY_TMP || "/tmp/stories/"; /* gerado por tools/stories_telas.js */
const OUT = "/home/user/casal-Firmino-/docs/stories/";
fs.mkdirSync(OUT, { recursive: true });
const A = JSON.parse(fs.readFileSync(D + "assets.json", "utf8"));
const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,Roboto,Arial,sans-serif;color:#fff;
  background:radial-gradient(120% 70% at 50% 18%,#14505f 0%,#0a2c37 45%,#04141a 100%);position:relative}
.ondas{position:absolute;left:0;right:0;bottom:0;height:520px;opacity:.55}
.marca{position:absolute;top:200px;left:0;right:0;text-align:center;line-height:1}
.marca .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:26px;letter-spacing:16px;color:#9fd8ce;margin-left:16px}
.marca .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;font-size:74px;margin-top:6px;
  background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 35%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.tit{position:absolute;top:380px;left:80px;right:80px;text-align:center}
.kick{display:inline-block;font-size:26px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#0b222b;background:#43C5B0;padding:12px 26px;border-radius:40px;margin-bottom:28px}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:86px;line-height:1.05;letter-spacing:-.5px}
h1 em{font-style:italic;color:#f2c45a}
.sub{margin-top:26px;font-size:34px;line-height:1.4;color:rgba(228,240,242,.82);font-weight:500}
.cel{position:absolute;left:50%;width:560px;height:1212px;transform:translateX(-50%);border-radius:78px;padding:16px;
  background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 60px 120px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.08),inset 0 0 0 2px rgba(255,255,255,.05)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:64px;display:block}
.cel::before{content:"";position:absolute;top:30px;left:50%;width:120px;height:32px;border-radius:20px;background:#05090b;transform:translateX(-50%);z-index:2}
.pe{position:absolute;bottom:250px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:18px}
.cta{font-size:34px;font-weight:900;letter-spacing:2px;color:#0b222b;background:linear-gradient(135deg,#f8e6b8,#e9b949 55%,#d4943a);padding:24px 54px;border-radius:60px;box-shadow:0 18px 40px rgba(233,185,73,.35)}
.ig{font-size:30px;font-weight:700;color:#fff;opacity:.9;display:flex;align-items:center;gap:12px}
.ig svg{width:36px;height:36px}
.fade{position:absolute;left:0;right:0;bottom:0;height:640px;background:linear-gradient(180deg,rgba(4,20,26,0),rgba(4,20,26,.96) 55%)}
.mp{width:70px;height:auto}
`;
const ondas = `<svg class="ondas" viewBox="0 0 1080 520" preserveAspectRatio="none"><path d="M0 120 C180 80 300 160 540 120 S900 80 1080 120 V520 H0Z" fill="#43C5B0" opacity=".10"/><path d="M0 200 C200 160 360 240 560 200 S920 160 1080 210 V520 H0Z" fill="#43C5B0" opacity=".10"/><path d="M0 290 C220 250 380 330 600 290 S940 250 1080 300 V520 H0Z" fill="#43C5B0" opacity=".12"/></svg>`;
const igSvg = `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>`;
const marca = `<div class="marca"><div class="c">CASAL</div><div class="f">Firmino</div></div>`;
const pe = (txt) => `<div class="fade"></div><div class="pe"><div class="cta">${txt || "BAIXE GRÁTIS · LINK NA BIO"}</div><div class="ig">${igSvg}@firminocasal</div></div>`;
const tela = (img, top) => `<div class="cel" style="top:${top}px"><img src="${A.img[img]}"></div>`;
const slides = [
  ["01_capa", `${ondas}${marca}<div class="tit"><div class="kick">App grátis</div><h1>O app de pesca<br>de <em>Ubatuba</em></h1><div class="sub">Maré, ondas, vento e a melhor hora para pescar, tudo num lugar só.</div></div>${tela("s_home", 815)}${pe()}`],
  ["02_mare", `${ondas}${marca}<div class="tit"><div class="kick">Maré</div><h1>Maré certa,<br><em>na hora certa</em></h1><div class="sub">Maré alta e baixa com horário, gráfico do dia e coeficiente da semana.</div></div>${tela("s_mare", 815)}${pe()}`],
  ["03_isca", `${ondas}${marca}<div class="tit"><div class="kick">Isca de praia</div><h1>Tatuí e corrupto<br><em>sem chute</em></h1><div class="sub">O app mostra a maré mais seca e o mar mais calmo da semana.</div></div>${tela("s_agenda", 815)}${pe()}`],
  ["04_peixes", `${ondas}${marca}<div class="tit"><div class="kick">68 espécies</div><h1>Conheça os peixes<br><em>de Ubatuba</em></h1><div class="sub">Foto, onde dá, época, isca certa e as regras de cada um.</div></div>${tela("s_peixes", 815)}${pe()}`],
  ["05_diario", `${ondas}${marca}<div class="tit"><div class="kick">Diário de pesca</div><h1>Sozinho<br>ou <em>em dupla</em></h1><div class="sub">Guarde suas pescarias com fotos, mapa e PDF. Em dupla, os celulares trocam tudo.</div></div>${tela("s_boasvindas", 815)}${pe()}`],
  ["06_baixe", `${ondas}<div style="position:absolute;top:280px;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center">
      <div style="width:300px;height:300px;border-radius:72px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.55)">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>
      <div class="marca" style="position:static;margin-top:64px"><div class="c">CASAL</div><div class="f" style="font-size:120px">Firmino</div></div>
      <div class="sub" style="margin-top:34px;padding:0 120px">Feito com amor à pesca, inspirado em Stefani e Fernando, casal de pescadores de Ubatuba.</div>
      <div class="cta" style="margin-top:80px;font-size:44px;padding:30px 70px">BAIXE GRÁTIS</div>
      <div class="ig" style="margin-top:28px;font-size:34px;opacity:.75">link na bio</div>
      <div class="ig" style="margin-top:60px;font-size:44px;color:#f4a0c0">${igSvg}Siga @firminocasal</div></div>
    <div class="pe" style="bottom:250px;opacity:.55"><div class="ig" style="font-size:24px;font-weight:600;gap:10px">app por ${A.mp} · @mateus_pulido</div></div>`],
];
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
  for (const [nome, corpo] of slides) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${corpo}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + "story_" + nome + ".png" });
  }
  await b.close(); console.log("ok", slides.length);
})();
