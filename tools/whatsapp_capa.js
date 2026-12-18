const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/whatsapp/";
const RAIZ = "/home/user/casal-Firmino-/";
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
const CA = b64(RAIZ + "app/parts/radio_logo.png");
const ICONE = b64(RAIZ + "docs/logo/PescaCF_icone_1024.png");
const BAND = fs.readFileSync(RAIZ + "app/parts/bandeira_ubatuba.svg", "utf8").replace("<svg ", "<svg class='band' ");
const MP = A.mp.replace("class='mp'", "class='mpl'");
const LOGO_CF = A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ");
const IG = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>';
const marca = (q, w) => q === "cf" ? `<span class="mc" style="width:${w}px;height:${w}px;border-radius:${w * .26}px">${LOGO_CF}</span>`
  : q === "mp" ? `<span class="mc mcmp" style="width:${w}px;height:${w}px;border-radius:${w * .26}px">${MP}</span>`
  : `<span class="mc" style="width:${w}px;height:${w}px;border-radius:50%"><img src="${CA}"></span>`;
const luz = (x, y, r, c) => `<div class="luz" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;background:radial-gradient(circle,${c} 0%,transparent 68%)"></div>`;
const card = (q, papel, nome, handle) => `<div class="pc">${marca(q, 150)}<small>${papel}</small><b>${nome}</b><em>${IG}${handle}</em></div>`;

const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7;background:#000}
.capa{width:1920px;height:1080px;position:relative;overflow:hidden;background:linear-gradient(155deg,#0f4250 0%,#0a2a34 52%,#051419 100%)}
.luz{position:absolute;border-radius:50%;pointer-events:none}
.topo{position:absolute;left:0;right:0;top:150px;text-align:center}
.k{display:inline-flex;align-items:center;gap:16px;font-size:24px;font-weight:800;letter-spacing:6px;text-transform:uppercase;color:#5fd6c2}
.band{width:58px;height:auto;display:block;border-radius:4px;box-shadow:0 0 0 2px rgba(255,255,255,.3),0 8px 20px rgba(0,0,0,.3)}
.trio{position:absolute;left:0;right:0;top:225px;display:flex;justify-content:center;align-items:center;gap:38px}
.pc{width:400px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:36px 20px 32px;border-radius:34px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15)}
.mc{display:inline-flex;flex:0 0 auto;overflow:hidden;align-items:center;justify-content:center;box-shadow:0 20px 50px rgba(0,0,0,.45),0 0 0 3px rgba(255,255,255,.35)}
.mc img{width:100%;height:100%;object-fit:cover;display:block}
.mcmp{background:linear-gradient(150deg,#123a45,#061a20)}
.mcmp .mpl{width:74%;height:auto}
.pc small{display:block;margin-top:22px;font-size:17px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#9fd8ce}
.pc b{display:block;font-size:36px;line-height:1.1;margin-top:8px}
.pc em{display:inline-flex;align-items:center;gap:9px;margin-top:16px;font-style:normal;font-size:21px;font-weight:800;padding:8px 16px;border-radius:22px;background:rgba(255,255,255,.1)}
.pc em svg{width:22px;height:22px}
.mais{width:52px;height:52px;border-radius:50%;background:#f2c45a;color:#1d1503;font-size:38px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(0,0,0,.4);flex:0 0 auto}
.lado{position:absolute;top:720px;width:560px}
.lado.e{left:110px}.lado.d{right:110px;text-align:right}
.lado h2{font-family:"CF Playfair",serif;font-weight:700;font-size:50px;line-height:1.05}
.lado h2 em{font-style:italic;color:#f2c45a}
.lado p{font-size:24px;line-height:1.4;color:rgba(232,243,245,.8);margin-top:10px}
.guia{position:absolute;left:50%;bottom:-200px;width:560px;height:560px;margin-left:-280px;border-radius:50%;border:4px dashed #ff5b5b;background:rgba(255,91,91,.18);display:flex;align-items:flex-start;justify-content:center;padding-top:120px;font-size:24px;font-weight:800;color:#fff;text-align:center;z-index:20}
.sim{position:absolute;left:50%;bottom:-190px;width:540px;height:540px;margin-left:-270px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 12px #0b141a;z-index:20}
.sim img{width:100%;height:100%;display:block}
`;

const capa = (extra) => `<div class="capa">
  ${luz(960, 420, 760, "rgba(95,214,194,.16)")}${luz(220, 980, 420, "rgba(47,155,230,.2)")}${luz(1720, 980, 420, "rgba(242,196,90,.13)")}
  <div class="topo"><span class="k">${BAND}Uma parceria de Ubatuba${BAND}</span></div>
  <div class="trio">
    ${card("cf", "Inspiração", "Casal Firmino", "@firminocasal")}
    <span class="mais">+</span>
    ${card("mp", "Criação do app", "Mateus Pulido", "@mateus_pulido")}
    <span class="mais">+</span>
    ${card("ca", "Rádio parceira", "Costa Azul FM", "@costaazulfm")}
  </div>
  <div class="lado e"><h2>Pesca <em>CF</em></h2><p>O app de pesca de Ubatuba:<br>maré, vento e a hora boa de pescar.</p></div>
  <div class="lado d"><h2>Costa Azul <em>103.1</em></h2><p>A rádio da nossa região ao vivo<br>no app, grátis para Android.</p></div>
  ${extra || ""}
</div>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const variantes = [
    ["PescaCF_capa_WhatsApp.png", ""],
    ["previa_area_da_foto.png", `<div class="guia">Área da foto<br>de perfil</div>`],
    ["previa_com_icone.png", `<div class="sim"><img src="${ICONE}"></div>`],
  ];
  for (const [nome, extra] of variantes) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${capa(extra)}</body></html>`, { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await (await p.$(".capa")).screenshot({ path: OUT + nome });
  }
  await b.close(); console.log("ok");
})();
