const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/whatsapp/";
const MP = fs.readFileSync("/home/user/casal-Firmino-/app/parts/mp.svg", "utf8")
  .replace(/<animate[^>]*\/>/g, "").replace("<svg ", "<svg class='mpl' ");
const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
.f{width:1080px;height:1080px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center}
.escuro{background:radial-gradient(circle at 50% 38%,#16596a 0%,#0c3440 45%,#051419 100%)}
.claro{background:radial-gradient(circle at 50% 38%,#ffffff 0%,#f6efe1 55%,#eadcc0 100%)}
.anel{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;border:3px solid rgba(95,214,194,.28);box-shadow:0 0 0 18px rgba(95,214,194,.06) inset}
.claro .anel{border-color:rgba(42,140,128,.3)}
.mpl{width:600px;height:auto;position:relative;filter:drop-shadow(0 26px 50px rgba(0,0,0,.45))}
.claro .mpl{filter:drop-shadow(0 20px 40px rgba(120,80,20,.25))}
.mp-contorno,.mp-luz{display:none}
.guia{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 2000px rgba(0,0,0,.55);z-index:5}
`;
const tela = (cls, guia) => `<div class="f ${cls}"><div class="anel"></div>${MP}${guia ? '<div class="guia"></div>' : ""}</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  for (const [nome, cls, g] of [["MateusPulido_perfil_WhatsApp.png", "escuro"], ["MateusPulido_perfil_WhatsApp_claro.png", "claro"], ["previa_perfil_redondo.png", "escuro", 1]]) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${tela(cls, g)}</body></html>`, { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await (await p.$(".f")).screenshot({ path: OUT + nome });
  }
  await b.close(); console.log("ok");
})();
