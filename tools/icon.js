/* Gera o ícone do app (sketchware/icon.png): os dois personagens sobre o mar de Ubatuba ao pôr do sol,
   com a vara de pesca e um coração. Desenha em SVG com os mesmos personagens do app e fotografa no Chromium.
   Uso: node tools/icon.js   (depois o build.py coloca o ícone no .swb) */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const RAIZ = path.join(__dirname, "..");
const chars = fs.readFileSync(path.join(RAIZ, "app", "parts", "personagens.js"), "utf8");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await p.setContent("<body style='margin:0;background:transparent'><div id='i'></div><script>" + chars + "</script></body>");
  await p.evaluate(() => {
    const cab = (n) => CFChar.cabeca(n).replace("<svg ", "<svg width='230' height='230' overflow='visible' ");
    const ste = cab("Stefani").replace("<svg ", "<svg x='52' y='140' "), fer = cab("Fernando").replace("<svg ", "<svg x='232' y='150' ");
    let ondas = "";
    for (let k = 0; k < 3; k++) {
      let d = "M0 " + (352 + k * 36);
      for (let x = 0; x <= 512; x += 16) d += " L" + x + " " + (352 + k * 36 + Math.sin(x / 34 + k * 1.3) * 7).toFixed(1);
      d += " L512 512 L0 512Z";
      ondas += "<path d='" + d + "' fill='" + ["#1b8aa0", "#14718a", "#0d5468"][k] + "'/>";
    }
    document.getElementById("i").innerHTML =
      "<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512' viewBox='0 0 512 512'>" +
      "<defs><linearGradient id='ceu' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ff9a4d'/><stop offset='.45' stop-color='#ffcf7a'/><stop offset='.62' stop-color='#7fd3d6'/></linearGradient>" +
      "<clipPath id='c'><circle cx='256' cy='256' r='248'/></clipPath></defs>" +
      "<g clip-path='url(#c)'><rect width='512' height='512' fill='url(#ceu)'/>" +
      "<circle cx='256' cy='330' r='92' fill='#fff1c9' opacity='.9'/>" + ondas +
      /* vara e linha com anzol */
      "<path d='M40 470 Q150 120 430 70' stroke='#3b2416' stroke-width='11' fill='none' stroke-linecap='round'/><path d='M40 470 Q150 120 430 70' stroke='#c7a26a' stroke-width='5' fill='none' stroke-linecap='round'/>" +
      "<path d='M430 70 Q470 190 452 300' stroke='#ffffff' stroke-width='3' fill='none'/>" +
      "<path d='M452 300 q0 18 -14 18 q-10 0 -12 -10' stroke='#3b2416' stroke-width='5' fill='none' stroke-linecap='round'/>" +
      ste + fer + "<path d='M0 372 Q64 356 128 372 T256 372 T384 372 T512 372 L512 512 L0 512Z' fill='#14718a'/><path d='M0 410 Q64 396 128 410 T256 410 T384 410 T512 410 L512 512 L0 512Z' fill='#0d5468'/>" +
      "<path transform='translate(256 118) scale(4.2)' d='M0 6 C-14 -4 -10 -16 0 -9 C10 -16 14 -4 0 6Z' fill='#F0567A' stroke='#3b2416' stroke-width='.8'/>" +
      "</g><circle cx='256' cy='256' r='248' fill='none' stroke='#0b222b' stroke-width='10'/></svg>";
  });
  const el = await p.$("#i svg");
  await el.screenshot({ path: path.join(RAIZ, "sketchware", "icon512.png"), omitBackground: true });
  await b.close();
  console.log("ok");
})();
