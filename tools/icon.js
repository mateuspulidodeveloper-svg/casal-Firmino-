/* Gera o ícone do app a partir de app/parts/logo.svg (anzol dourado e peixe sobre o mar):
   sketchware/icon512.png (512 px) e sketchware/icon.png (192 px, usado no .swb).
   Uso: node tools/icon.js   (depois o build.py coloca o ícone no .swb) */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const RAIZ = path.join(__dirname, "..");
const logo = fs.readFileSync(path.join(RAIZ, "app", "parts", "logo.svg"), "utf8");

(async () => {
  const b = await chromium.launch();
  for (const [tam, nome] of [[512, "icon512.png"], [192, "icon.png"]]) {
    const p = await b.newPage({ viewport: { width: tam, height: tam }, deviceScaleFactor: 1 });
    await p.setContent("<body style='margin:0;background:transparent'><div id='i' style='width:" + tam + "px;height:" + tam + "px'>" + logo.replace("<svg ", "<svg width='" + tam + "' height='" + tam + "' ") + "</div></body>");
    const el = await p.$("#i svg");
    await el.screenshot({ path: path.join(RAIZ, "sketchware", nome), omitBackground: true });
    await p.close();
  }
  await b.close();
  console.log("ok");
})();
