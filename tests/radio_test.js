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
  await c.addInitScript(() => { window.__semSplash = 1; window.__semPromo = 1; window.__semTermos = 1; localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Ana", modo: "solo", tourVisto: true, dicaVista: true })); });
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
  /* app instalado: o som sai da página e o serviço fica de "vigia" (app acordado + notificação) */
  const c3 = await b.newContext({ ...devices["Pixel 7"] });
  await c3.route(/openstreetmap|arcgis|open-meteo/, (r) => r.abort());
  await c3.route(/cast2\.hoost\.com\.br/, (r) => r.fulfill({ status: 200, contentType: "audio/wav", body: WAV }));
  await c3.addInitScript(() => {
    window.__semSplash = 1; window.__semPromo = 1; window.__semTermos = 1;
    window.__semTermos = 1; localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Ana", modo: "solo", tourVisto: true, dicaVista: true }));
    window.__chamadas = []; window.__vigiaResp = "ok";
    window.CFApp = { radioVigiar: (t) => { __chamadas.push(["vigiar", t]); return window.__vigiaResp; },
      radioParar: () => { __chamadas.push(["parar"]); }, radioEstado: () => window.__estNativo || "parado", vibrar: () => {},
      irParaFundo: () => { __chamadas.push(["fundo"]); }, acaoPendente: () => { var x = window.__acao || ""; window.__acao = ""; return x; } };
  });
  const n = await c3.newPage(); n.on("pageerror", (e) => errs.push("nativo: " + e.message));
  await n.goto("http://127.0.0.1:" + srv.address().port + "/"); await n.waitForTimeout(1200);
  await n.tap("#cfRadioFab"); await n.waitForTimeout(400); await n.tap("#rdPlay");
  await n.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 10000 }).catch(() => {});
  ok(await n.evaluate(() => CF.radio.estado === "tocando" && !CF.radio.audio.paused && CF.radio.vigiaOk && __chamadas.some((x) => x[0] === "vigiar" && /103\.1/.test(x[1]))), "app instalado: toca pela página e liga o serviço vigia (app acordado + notificação)");
  ok(/minimizado/.test(await n.textContent("#rdNota")), "player avisa que continua tocando minimizado");
  await n.evaluate(() => CF.radioVigia("parado")); await n.waitForTimeout(300);
  ok(await n.evaluate(() => CF.radio.estado === "parado" && CF.radio.audio.paused && !CF.radio.vigiaOk), "Parar na notificação para a rádio no app");
  await n.evaluate(() => { window.__vigiaResp = "err:servico fora do manifesto"; }); await n.tap("#rdPlay");
  await n.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 10000 }).catch(() => {});
  ok(await n.evaluate(() => CF.radio.estado === "tocando" && !CF.radio.vigiaOk) && /manifesto/.test(await n.textContent("#rdNota")), "sem serviço: toca mesmo assim e mostra o motivo (" + await n.textContent("#rdNota") + ")");
  await n.tap("#rdPlay"); await n.waitForTimeout(300);
  ok(await n.evaluate(() => CF.radio.estado === "parado"), "pausar no app instalado");
  /* Pausar na notificação: o serviço avisa "pausado" com o pedido "pausar"; a notificação continua (não chama parar) */
  await n.evaluate(() => { window.__vigiaResp = "ok"; __chamadas.length = 0; }); await n.tap("#rdPlay");
  await n.waitForFunction(() => CF.radio.estado === "tocando" && CF.radio.vigiaOk, null, { timeout: 10000 }).catch(() => {});
  await n.evaluate(() => CF.radioVigia("pausado", "pausar")); await n.waitForTimeout(300);
  ok(await n.evaluate(() => CF.radio.estado === "parado" && CF.radio.audio.paused && !__chamadas.some((x) => x[0] === "parar")), "Pausar na notificação cala o som e deixa a notificação com Tocar");
  /* Tocar na notificação/widget depois da pausa: o serviço pede "tocar" e a página volta a tocar */
  await n.evaluate(() => CF.radioVigia("carregando", "tocar"));
  await n.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 10000 }).catch(() => {});
  ok(await n.evaluate(() => CF.radio.estado === "tocando" && !CF.radio.audio.paused && CF.radio.vigiaOk), "Tocar na notificação volta a tocar sem abrir o app");
  /* segunda garantia: se o aviso de pausa não chegar, a conferência de 2 em 2 s cala o som */
  await n.evaluate(() => { window.__estNativo = "tocando"; }); await n.waitForTimeout(2300);
  await n.evaluate(() => { window.__estNativo = "pausado"; }); await n.waitForTimeout(2500);
  ok(await n.evaluate(() => CF.radio.estado === "parado" && CF.radio.audio.paused), "conferência: serviço pausado sem aviso também cala a página");
  await n.evaluate(() => { window.__estNativo = "parado"; __chamadas.length = 0; });
  /* play do widget: o app abre com cf_acao=radio, toca e volta sozinho para a tela inicial */
  await n.evaluate(() => { window.__acao = "radio"; CF.acaoPendente(); });
  await n.waitForFunction(() => __chamadas.some((x) => x[0] === "fundo"), null, { timeout: 10000 }).catch(() => {});
  ok(await n.evaluate(() => CF.radio.estado === "tocando" && __chamadas.some((x) => x[0] === "vigiar") && __chamadas.some((x) => x[0] === "fundo")), "play do widget: toca e o app volta para a tela inicial");
  /* sem permissão de notificação: não some da tela (a pessoa precisa responder o Android) */
  await n.evaluate(() => CF.radioPausar()); await n.waitForTimeout(300);
  await n.evaluate(() => { window.__vigiaResp = "ok:sem notificacao"; __chamadas.length = 0; window.__acao = "radio"; CF.acaoPendente(); });
  await n.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 10000 }).catch(() => {}); await n.waitForTimeout(1500);
  ok(await n.evaluate(() => CF.radio.estado === "tocando" && !__chamadas.some((x) => x[0] === "fundo")), "play do widget sem permissão de notificação fica aberto");
  await n.evaluate(() => CF.radioPausar()); await n.waitForTimeout(300);
  /* cartão de apoio da Costa Azul na abertura: "Ouvir agora" toca, abre o player e não chama o cartão seguinte por cima */
  await n.evaluate(() => { __chamadas.length = 0; CF.abrirPromoRadio(); }); await n.waitForTimeout(500);
  await n.evaluate(() => document.querySelector("#cfPromoRadio [data-prr=ouvir]").click());
  await n.waitForFunction(() => CF.radio.estado === "tocando", null, { timeout: 10000 }).catch(() => {}); await n.waitForTimeout(800);
  ok(await n.evaluate(() => CF.radio.estado === "tocando" && CF.radio.aberto && !document.getElementById("cfPromoRadio").classList.contains("show") && !(document.getElementById("cfPromoDev") || { classList: { contains: () => false } }).classList.contains("show") && !__chamadas.some((x) => x[0] === "fundo")), "Ouvir agora (apoio Costa Azul) toca e abre o player");
  await n.evaluate(() => CF.radioPausar()); await n.waitForTimeout(300);
  console.log("erros:", errs.join(" | ") || "nenhum");
  await b.close(); srv.close();
})();
