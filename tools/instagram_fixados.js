const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const RAIZ = "/home/user/casal-Firmino-/";
const OUT = RAIZ + "docs/midia-kit/instagram/fixados/";
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
const CA = b64(RAIZ + "app/parts/radio_logo.png");
const PR = RAIZ + "docs/midia-kit/prints/";
const BAND = fs.readFileSync(RAIZ + "app/parts/bandeira_ubatuba.svg", "utf8").replace("<svg ", "<svg class='band' ");
const QR = fs.readFileSync(RAIZ + "docs/midia-kit/qr/PescaCF_QR_download.svg", "utf8").replace(/<\?xml[^>]*>/, "").replace("<svg ", "<svg class='qr' ");
const MP = A.mp.replace("class='mp'", "class='mpl'");
const LOGO_CF = A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ");
const marca = (q, w) => q === "cf" ? `<span class="mc" style="width:${w}px;height:${w}px;border-radius:${w * .26}px">${LOGO_CF}</span>`
  : q === "mp" ? `<span class="mc mcmp" style="width:${w}px;height:${w}px;border-radius:${w * .26}px">${MP}</span>`
  : `<span class="mc" style="width:${w}px;height:${w}px;border-radius:50%"><img src="${CA}"></span>`;
const luz = (x, y, r, c) => `<div class="luz" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;background:radial-gradient(circle,${c} 0%,transparent 68%)"></div>`;
const cel = (f, w, st) => `<div class="cel" style="width:${w}px;height:${Math.round(w * 2.164)}px;${st}"><img src="${b64(PR + f)}"></div>`;
const seta = (dir) => `<div class="seta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${dir === "e" ? 180 : 0}deg)"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div>`;

const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7;background:#000}
.p{width:1080px;height:1350px;position:relative;overflow:hidden;background:linear-gradient(155deg,#0f4250 0%,#0a2a34 55%,#051419 100%)}
.luz{position:absolute;border-radius:50%;pointer-events:none}
.k{display:inline-flex;align-items:center;gap:14px;font-size:26px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#5fd6c2}
.band{width:56px;height:auto;display:block;border-radius:4px;box-shadow:0 0 0 2px rgba(255,255,255,.3)}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:118px;line-height:.98;letter-spacing:-1.5px}
h1 em{font-style:italic;color:#f2c45a}
.sub{font-size:36px;line-height:1.35;color:rgba(232,243,245,.86)}
.seta{width:190px;height:190px;border-radius:50%;background:linear-gradient(145deg,#f8dc8c,#e0a83e);color:#1d1503;display:flex;align-items:center;justify-content:center;box-shadow:0 30px 70px rgba(0,0,0,.5),0 0 0 14px rgba(242,196,90,.18),0 0 0 30px rgba(242,196,90,.07)}
.seta svg{width:110px;height:110px}
.cel{position:absolute;border-radius:50px;padding:12px;background:linear-gradient(145deg,#3a4d55,#0b1317);box-shadow:0 50px 100px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.12)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:39px;display:block}
.cel::before{content:"";position:absolute;top:22px;left:50%;width:76px;height:20px;border-radius:12px;background:#05090b;transform:translateX(-50%);z-index:2}
.fade{position:absolute;left:0;right:0;bottom:0;height:520px;background:linear-gradient(transparent,#051419 70%);z-index:4}
.pill{display:inline-flex;align-items:center;gap:14px;padding:14px 28px 14px 14px;border-radius:50px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:30px;font-weight:800}
.mc{display:inline-flex;flex:0 0 auto;overflow:hidden;align-items:center;justify-content:center;box-shadow:0 0 0 2px rgba(255,255,255,.3)}
.mc img{width:100%;height:100%;object-fit:cover;display:block}
.mcmp{background:linear-gradient(150deg,#123a45,#061a20)}
.mcmp .mpl{width:74%;height:auto}
.qrbox{background:#fff;border-radius:34px;padding:24px;box-shadow:0 40px 90px rgba(0,0,0,.5)}
.qr{width:100%;height:auto;display:block}
.trio{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:700;color:rgba(232,243,245,.8)}
.mais{color:#f2c45a;font-weight:900;font-size:30px}
.z{position:absolute;z-index:5}
.p.q{height:1080px}
.q .seta{width:150px;height:150px}.q .seta svg{width:86px;height:86px}
.q .sub{font-size:31px}
`;

const esquerda = `<div class="p">
  ${luz(540, 560, 620, "rgba(242,196,90,.16)")}${luz(150, 1180, 480, "rgba(95,214,194,.16)")}
  <div class="z" style="left:80px;top:100px;right:80px">
    <span class="k">${BAND}A inspiração do app</span>
    <h1 style="margin-top:30px;font-size:108px">Feito em<br>homenagem ao<br><em>Casal Firmino</em></h1>
    <div class="sub" style="margin-top:26px">Stefani e Fernando, casal de<br>pescadores de Ubatuba.</div>
  </div>
  <div class="z" style="left:80px;top:790px">${marca("cf", 300)}</div>
  <div class="z" style="right:90px;top:800px;display:flex;flex-direction:column;align-items:center;gap:26px;text-align:center">
    ${seta("d")}
    <div class="sub" style="font-weight:700;color:#fff">Conheça o app<br>no post ao lado</div>
  </div>
  <div class="z" style="left:80px;bottom:80px;display:flex;align-items:center;gap:12px;font-size:28px;font-weight:800;color:#9fd8ce">
    <svg viewBox="0 0 24 24" width="34" height="34"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>@firminocasal</div>
</div>`;

const direita = `<div class="p" style="background:linear-gradient(150deg,#2f9be6 0%,#1767b0 45%,#0a2f5c 100%)">
  ${luz(800, 760, 600, "rgba(255,255,255,.18)")}${luz(120, 160, 380, "rgba(255,224,138,.15)")}
  ${cel("15_radio_tocando.png", 400, "left:600px;top:560px;transform:rotate(6deg);z-index:2")}
  <div class="z" style="left:80px;top:100px;right:80px">
    <span class="k" style="color:#d6eeff"><img src="${CA}" style="width:62px;height:62px;border-radius:50%;box-shadow:0 0 0 3px rgba(255,255,255,.6)">Costa Azul FM 103.1</span>
    <h1 style="margin-top:30px;font-size:108px">Ouça a<br>Costa Azul<br><em style="color:#ffe08a">direto no app</em></h1>
    <div class="sub" style="margin-top:26px;color:#e3f2ff">A rádio de Ubatuba ao vivo,<br>até com o celular bloqueado.</div>
  </div>
  <div class="z" style="left:90px;top:860px;display:flex;flex-direction:column;align-items:center;gap:26px;text-align:center">
    ${seta("e")}
    <div class="sub" style="font-weight:700;color:#fff">Baixe o app<br>no post ao lado</div>
  </div>
  <div class="fade" style="height:200px;background:linear-gradient(transparent,rgba(10,47,92,.95))"></div>
  <div class="z" style="left:80px;bottom:80px;display:flex;align-items:center;gap:12px;font-size:28px;font-weight:800;color:#d6eeff">
    <svg viewBox="0 0 24 24" width="34" height="34"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>@costaazulfm</div>
</div>`;

const quad = (h, troca) => troca.reduce((t, [a, b]) => t.split(a).join(b), h.replace('<div class="p"', '<div class="p q"'));
const esquerdaQ = quad(esquerda, [
  ['top:100px;right:80px">', 'top:76px;right:80px">'], ['font-size:108px', 'font-size:94px'],
  ['margin-top:30px;', 'margin-top:24px;'], ['margin-top:26px">', 'margin-top:20px">'],
  ['left:80px;top:790px">', 'left:80px;top:600px;transform:scale(.7);transform-origin:top left">'],
  ['right:90px;top:800px;', 'right:90px;top:640px;'], ['bottom:80px;', 'bottom:60px;'],
  ['luz(150, 1180, 480', 'luz(150, 980, 420'],
]);
const direitaQ = quad(direita, [
  ['top:100px;right:80px">', 'top:76px;right:80px">'], ['font-size:108px', 'font-size:94px'],
  ['margin-top:30px;', 'margin-top:24px;'], ['margin-top:26px;', 'margin-top:20px;'],
  ['width:400px;height:866px;left:600px;top:560px;', 'width:360px;height:779px;left:640px;top:450px;'],
  ['left:90px;top:860px;', 'left:110px;top:650px;'], ['bottom:80px;', 'bottom:60px;'],
]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const [nome, html] of [["fixado_esquerda.png", esquerda], ["fixado_direita.png", direita], ["fixado_esquerda_quadrado.png", esquerdaQ], ["fixado_direita_quadrado.png", direitaQ]]) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`, { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await (await p.$(".p")).screenshot({ path: OUT + nome });
  }
  await b.close(); console.log("ok");
})();
