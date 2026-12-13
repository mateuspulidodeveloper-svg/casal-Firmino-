const fs = require("fs"), http = require("http"); const { chromium, devices } = require("playwright");
const path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "..", "dist", "casal-firmino.html"));
/* som de teste no lugar da transmissão (30 s de tom de 440 Hz em WAV) */
const WAV = (() => { const n = 22050 * 30, b = Buffer.alloc(44 + n * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(22050, 24); b.writeUInt32LE(44100, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(6000 * Math.sin(2 * Math.PI * 440 * i / 22050)), 44 + i * 2); return b; })();
const OUT = path.join(__dirname, "..", "docs", "telas") + "/";
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(HTML); }).listen(0);
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const c = await b.newContext({ ...devices["Pixel 7"], timezoneId: "America/Sao_Paulo" });
  let radioNoAr = true;
  await c.route(/cast2\.hoost\.com\.br/, (r) => radioNoAr ? r.fulfill({ status: 200, contentType: "audio/wav", body: WAV }) : r.abort());
  await c.route(/openstreetmap|arcgis|open-meteo/, (r) => r.abort());
  await c.addInitScript(() => { window.__semSplash = 1; window.__semPromo = 1; localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Ana", modo: "solo", tourVisto: true, dicaVista: true })); });
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("http://127.0.0.1:" + srv.address().port + "/"); await p.waitForTimeout(1500);
  const ok = (v, t) => console.log((v ? "OK   " : "FALHA") + " " + t);
  ok(await p.isVisible("#cfRadioFab"), "botão flutuante da rádio aparece");
  await p.screenshot({ path: OUT + "v46_radio_botao.png" });
  await p.tap("#cfRadioFab"); await p.waitForTimeout(500);
  ok(await p.isVisible("#cfRadioCard.show"), "toque no botão abre o player");
  await p.tap("#rdPlay"); await p.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 10000 }).catch(() => {});
  ok(await p.evaluate(() => CF.radio.estado === "tocando" && !CF.radio.audio.paused), "play: rádio tocando (" + await p.textContent("#rdStatus") + ")");
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + "v46_radio_player.png" });
  await p.fill("#rdVol", "0.4"); await p.dispatchEvent("#rdVol", "input");
  ok(await p.evaluate(() => Math.abs(CF.radio.audio.volume - 0.4) < 0.01 && localStorage.getItem("cf_radio_vol") === "0.4"), "volume muda e fica guardado");
  await p.tap("#rdFechar"); await p.waitForTimeout(400);
  ok(!(await p.isVisible("#cfRadioCard.show")) && await p.evaluate(() => !CF.radio.audio.paused), "minimizar: player fecha e a rádio continua tocando");
  await p.screenshot({ path: OUT + "v46_radio_tocando.png" });
  await p.evaluate(() => CF.go("diario")); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !CF.radio.audio.paused), "trocar de tela não para a rádio");
  /* sinal cai */
  radioNoAr = false;
  await p.evaluate(() => CF.radio.audio.dispatchEvent(new Event("error"))); await p.waitForTimeout(300);
  ok(await p.evaluate(() => CF.radio.estado === "reconectando"), "sinal caiu: mostra 'reconectando' e tenta de novo");
  radioNoAr = true;
  await p.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 12000 }).catch(() => {});
  ok(await p.evaluate(() => CF.radio.estado === "tocando"), "voltou sozinha quando o sinal voltou");
  /* arrastar para o outro lado */
  const bx = await p.$eval("#cfRadioFab", (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(bx.x, bx.y); await p.mouse.down(); await p.mouse.move(bx.x + 150, bx.y - 120, { steps: 6 }); await p.mouse.move(380, bx.y - 200, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById("cfRadioFab").getAttribute("data-lado") === "d" && JSON.parse(localStorage.getItem("cf_radio_pos")).lado === "d"), "arrastar: botão vai para a direita e lembra o lugar");
  /* pausar */
  await p.tap("#cfRadioFab"); await p.waitForTimeout(300); await p.tap("#rdPlay"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => CF.radio.estado === "parado" && CF.radio.audio.paused), "pausa para a rádio");
  /* desligar nos Ajustes */
  await p.tap("#rdFechar"); await p.evaluate(() => CF.go("ajustes")); await p.waitForTimeout(500);
  await p.$eval("#swRadio", (e) => e.scrollIntoView({ block: "center" })); await p.screenshot({ path: OUT + "v46_radio_ajuste.png" });
  await p.evaluate(() => { const s = document.getElementById("swRadio"); s.checked = false; s.dispatchEvent(new Event("change", { bubbles: true })); }); await p.waitForTimeout(300);
  ok(!(await p.isVisible("#cfRadioFab")), "desligar nos Ajustes esconde o botão");
  /* app instalado: a rádio vai para o serviço nativo (toca com o app em segundo plano) */
  const c3 = await b.newContext({ ...devices["Pixel 7"] });
  await c3.route(/openstreetmap|arcgis|open-meteo|cast2/, (r) => r.abort());
  await c3.addInitScript(() => {
    window.__semSplash = 1; window.__semPromo = 1;
    localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Ana", modo: "solo", tourVisto: true, dicaVista: true }));
    window.__chamadas = []; window.__estadoNativo = "tocando";
    window.CFApp = { radioTocar: (u, t) => { __chamadas.push(["tocar", u, t]); setTimeout(() => CF.radioNativo("carregando"), 50); setTimeout(() => CF.radioNativo("tocando"), 150); return "ok"; },
      radioParar: () => { __chamadas.push(["parar"]); setTimeout(() => CF.radioNativo("parado"), 50); }, radioVolume: (v) => __chamadas.push(["volume", v]), radioEstado: () => window.__estadoNativo, vibrar: () => {} };
  });
  const n = await c3.newPage(); n.on("pageerror", (e) => errs.push("nativo: " + e.message));
  await n.goto("http://127.0.0.1:" + srv.address().port + "/"); await n.waitForTimeout(1500);
  ok(await n.evaluate(() => CF.radio.estado === "tocando"), "app reaberto com a rádio tocando no serviço: o botão já mostra 'ao vivo'");
  await n.evaluate(() => { CF.radioPausar(); }); await n.waitForTimeout(200);
  await n.tap("#cfRadioFab"); await n.waitForTimeout(400); await n.tap("#rdPlay"); await n.waitForTimeout(400);
  const ch = await n.evaluate(() => window.__chamadas);
  ok(ch.some((x) => x[0] === "tocar" && x[1] === "https://cast2.hoost.com.br:8490/stream" && /103\.1/.test(x[2])) && await n.evaluate(() => CF.radio.estado === "tocando" && !CF.radio.audio), "play no app instalado usa o serviço nativo (link e nome certos, sem tocar pelo navegador)");
  await n.tap("#rdPlay"); await n.waitForTimeout(300);
  ok(await n.evaluate(() => window.__chamadas.some((x) => x[0] === "parar") && CF.radio.estado === "parado"), "pausar no app instalado para o serviço");
  /* serviço nativo travado em "conectando": depois de 15 s toca direto na página e mostra o erro */
  const c4 = await b.newContext({ ...devices["Pixel 7"] });
  await c4.route(/openstreetmap|arcgis|open-meteo/, (r) => r.abort());
  await c4.route(/cast2\.hoost\.com\.br/, (r) => r.fulfill({ status: 200, contentType: "audio/wav", body: WAV }));
  await c4.addInitScript(() => {
    window.__semSplash = 1; window.__semPromo = 1;
    localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Ana", modo: "solo", tourVisto: true, dicaVista: true }));
    window.__chamadas = [];
    window.CFApp = { radioTocar: () => { __chamadas.push(["tocar"]); setTimeout(() => CF.radioNativo("carregando"), 50); return "ok"; },
      radioParar: () => { __chamadas.push(["parar"]); setTimeout(() => CF.radioNativo("parado"), 50); }, radioErro: () => "player 1/-1004",
      radioVolume: () => {}, radioEstado: () => "parado", vibrar: () => {} };
  });
  const t = await c4.newPage(); t.on("pageerror", (e) => errs.push("travado: " + e.message));
  await t.goto("http://127.0.0.1:" + srv.address().port + "/"); await t.waitForTimeout(1200);
  await t.tap("#cfRadioFab"); await t.waitForTimeout(400); await t.tap("#rdPlay");
  await t.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 25000 }).catch(() => {});
  ok(await t.evaluate(() => CF.radio.estado === "tocando" && CF.radio.modoWeb && CF.radio.audio && !CF.radio.audio.paused && /1004/.test(CF.radio.erroNativo) && __chamadas.some((x) => x[0] === "parar")),
    "serviço travado: depois de 15 s toca direto no app e guarda o erro (" + await t.evaluate(() => CF.radio.erroNativo) + ")");
  console.log("erros:", errs.join(" | ") || "nenhum");
  await b.close(); srv.close();
})();
