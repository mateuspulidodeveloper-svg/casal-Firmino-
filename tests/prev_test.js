/* Teste da previsão com dados de mentira conhecidos (sem internet):
   maré, horário de 20 em 20 min, maré baixa no topo, limite de ondas do tatuí,
   botão atualizar, menu de conexão e ajudas.
   Uso: node tests/prev_test.js [--fotos]   (precisa de dist/casal-firmino.html) */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const HTML = fs.readFileSync(path.join(__dirname, "..", "dist", "casal-firmino.html"));
process.env.TZ = "America/Sao_Paulo";
const FOTOS = process.argv.includes("--fotos");
const OUT = path.join(__dirname, "..", "docs", "telas");

/* maré de mentira: componente semidiurna (12h25) + diurna, em horário de Brasília */
const H = 3600000;
function nivel(ms) { const h = ms / H; return 0.42 * Math.cos(2 * Math.PI * (h - 3.3) / 12.42) + 0.13 * Math.cos(2 * Math.PI * (h - 9) / 23.93); }
function onda(ms) { const h = ((ms / H) % 24 + 24) % 24; return 0.25 + 0.2 * Math.abs(Math.sin(Math.PI * (h - 15) / 24)); }

function serie(url) {
  const u = new URL(url), hourly = (u.searchParams.get("hourly") || "").split(","), daily = (u.searchParams.get("daily") || "").split(",");
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const t0 = hoje.getTime(), times = [], dias = [];
  const iso = (ms) => { const d = new Date(ms), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes()); };
  for (let i = 0; i < 7 * 24; i++) times.push(t0 + i * H);
  for (let d = 0; d < 7; d++) dias.push(t0 + d * 24 * H);
  const h = { time: times.map(iso) };
  hourly.forEach((k) => {
    h[k] = times.map((t) => k === "sea_level_height_msl" ? +nivel(t).toFixed(3) : k === "wave_height" ? +onda(t).toFixed(2) : k.indexOf("direction") >= 0 ? 120 : k === "precipitation_probability" ? 10 : k === "precipitation" ? 0 : k === "weather_code" ? 1 : k === "visibility" ? 20000 : k === "pressure_msl" ? 1015 : k.indexOf("temperature") >= 0 ? 24 : 8);
  });
  const dl = { time: dias.map((t) => iso(t).slice(0, 10)) };
  daily.forEach((k) => { dl[k] = dias.map((t) => k === "sunrise" ? iso(t + 5.5 * H) : k === "sunset" ? iso(t + 18.5 * H) : 1); });
  return { latitude: -23.45, longitude: -45.06, timezone: "America/Sao_Paulo", hourly: h, daily: dl };
}

(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(HTML); }).listen(0);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 820 }, deviceScaleFactor: FOTOS ? 2 : 1, timezoneId: "America/Sao_Paulo" });
  await ctx.addInitScript(() => {
    window.__semTour = true;
    if (!sessionStorage.getItem("tabua")) localStorage.setItem("cf_mare_tabua", "false");
    window.__semTermos = 1; localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Stefani", tourVisto: true }));
    window.CFApp = { syncLigar: () => JSON.stringify({ bt: "ok", wifi: "ok" }), syncDiag: () => JSON.stringify({ bt: true, perm: true, local: false, anuncia: true, wifiLigado: true, ips: "192.168.0.9" }), syncDesligar: () => {}, syncConectar: () => {}, syncBt: () => "ok", vibrar: () => {}, ajuste: (t) => { window.__ajuste = t; } };
  });
  let online = true;
  await ctx.route(/open-meteo\.com/, (r) => online ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(serie(r.request().url())) }) : r.abort());
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  const inicio = Date.now();
  await p.goto("http://127.0.0.1:" + srv.address().port + "/");
  await p.waitForFunction(() => window.CFPrev && CFPrev.mares().length > 4, null, { timeout: 15000 });
  await p.waitForTimeout(800);
  let ok = true;
  const check = (c, msg) => { console.log((c ? "OK   " : "FALHA") + " " + msg); if (!c) ok = false; };

  /* extremos verdadeiros (passo de 1 min) contra os do app */
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const verd = [];
  for (let t = hoje.getTime() + H; t < hoje.getTime() + 6.9 * 24 * H; t += 60000) {
    const a = nivel(t - 60000), b = nivel(t), c = nivel(t + 60000);
    if (b > a && b >= c) verd.push({ t, tipo: "alta", nivel: b }); else if (b < a && b <= c) verd.push({ t, tipo: "baixa", nivel: b });
  }
  const fimJ = hoje.getTime() + 6.9 * 24 * H;
  const app = (await p.evaluate(() => CFPrev.mares())).filter((e) => e.t > hoje.getTime() + H && e.t < fimJ);
  let piorMin = 0, piorCm = 0, achados = 0;
  verd.forEach((v) => {
    const m = app.filter((e) => e.tipo === v.tipo).sort((x, y) => Math.abs(x.t - v.t) - Math.abs(y.t - v.t))[0];
    if (!m || Math.abs(m.t - v.t) > 2 * H) return;
    achados++; piorMin = Math.max(piorMin, Math.abs(m.t - v.t) / 60000); piorCm = Math.max(piorCm, Math.abs(m.nivel - v.nivel) * 100);
  });
  if (achados !== verd.length) console.log(JSON.stringify({ verd: verd.map((v) => [new Date(v.t).toString().slice(4, 21), v.tipo]), app: app.map((v) => [new Date(v.t).toString().slice(4, 21), v.tipo]) }));
  check(achados === verd.length && app.length === verd.length, "todas as preamares e baixamares encontradas (" + app.length + " de " + verd.length + ")");
  check(piorMin <= 8, "horário da maré com erro máximo de " + piorMin.toFixed(1) + " min (antes, até 30 min)");
  check(piorCm <= 2, "altura da maré com erro máximo de " + piorCm.toFixed(1) + " cm");

  /* maré mais baixa do dia no topo */
  /* maré mais baixa do dia: vale de 3 h antes da meia-noite até 3 h depois do fim do dia (como no app) */
  const perto = [];
  for (let t = hoje.getTime() - 3 * H; t < hoje.getTime() + 27 * H; t += 60000) { const a = nivel(t - 60000), b = nivel(t), c = nivel(t + 60000); if (b < a && b <= c) perto.push({ t, tipo: "baixa", nivel: b }); }
  const dentro = perto.filter((v) => v.t >= hoje.getTime() && v.t < hoje.getTime() + 24 * H), fora = perto.filter((v) => !(v.t >= hoje.getTime() && v.t < hoje.getTime() + 24 * H));
  const baixaHoje = dentro.concat(fora).sort((a, b) => a.nivel - b.nivel)[0];
  const hl = await p.textContent("#heroLow");
  const p2 = (n) => String(n).padStart(2, "0"), dB = new Date(baixaHoje.t);
  const difHl = Math.abs((+hl.slice(0, 2) * 60 + +hl.slice(3, 5)) - (dB.getHours() * 60 + dB.getMinutes()));
  check(difHl <= 8, "topo mostra a maré mais baixa do dia: " + hl + " (" + (await p.textContent("#heroLowSub")) + "), certo seria " + p2(dB.getHours()) + ":" + p2(dB.getMinutes()));
  let mo = null; for (let i = 0; i < 24; i++) { const t = hoje.getTime() + i * H, v = +onda(t).toFixed(2); if (!mo || v < mo.v) mo = { v, t }; }
  const moH = p2(new Date(mo.t).getHours()) + ":00";
  check((await p.textContent("#tideResumo")).indexOf("às " + moH) >= 0, "menor onda do dia no resumo da maré (certo: " + moH + ")");
  check(/m$/.test((await p.textContent("#heroMare")).trim()) && /subindo|descendo|parada|corrupto/.test(await p.textContent("#heroMareSub")), "topo mostra a maré: " + (await p.textContent("#heroMare")) + " · " + (await p.textContent("#heroMareSub")));

  /* horário de 20 em 20 minutos */
  await p.evaluate(() => { document.querySelector("#tsAgora").click(); });
  const h0 = await p.textContent("#tsHour");
  check(/^\d\d:(00|20|40)$/.test(h0), "barra de horário em passos de 20 min (agora: " + h0 + ")");
  await p.evaluate(() => { const T = CFPrev._t; T.state.selectedDay = 0; T.state.selectedHour = 12; T.state.selectedMin = 0; document.querySelector("#tsMais").click(); document.querySelector("#tsMenos").click(); });
  const h0b = await p.textContent("#tsHour");
  await p.click("#tsMais");
  const h1 = await p.textContent("#tsHour");
  const mins = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
  check((mins(h1) - mins(h0b) + 1440) % 1440 === 20, "+20 min: " + h0b + " para " + h1);
  await p.click("#tsMenos"); await p.click("#tsMenos");
  check((mins(h0b) - mins(await p.textContent("#tsHour")) + 1440) % 1440 === 20, "−20 min volta 20 minutos");
  /* valor do meio entre duas horas */
  const meio = await p.evaluate(() => { const T = CFPrev._t; T.state.selectedDay = 0; T.state.selectedHour = 10; T.state.selectedMin = 20; T.renderSelectedHour(); return document.getElementById("seaLevel").textContent; });
  const esper = nivel(hoje.getTime() + 10 * H + 20 * 60000);
  const lido = parseFloat(meio.replace("−", "-").replace(",", ".").replace("+", ""));
  check(Math.abs(lido - esper) < 0.02, "nível às 10:20 calculado entre as horas: " + meio + " (certo ≈ " + esper.toFixed(2) + ")");

  /* escala da tábua (padrão do app, calibrada com horários de maré de Ubatuba): 40 min depois e altura 1,02 × modelo + 0,67 */
  const tb = await p.evaluate(() => { localStorage.setItem("cf_mare_tabua", "true"); const m = CFPrev.mares(); localStorage.setItem("cf_mare_tabua", "false"); return m; });
  const cru = app.concat(await p.evaluate(() => CFPrev.mares()));
  const bx = tb.filter((e) => e.tipo === "baixa")[1], orig = cru.filter((e) => e.tipo === "baixa").sort((x, y) => Math.abs(x.t + 40 * 60000 - bx.t) - Math.abs(y.t + 40 * 60000 - bx.t))[0];
  check(Math.abs(bx.t - orig.t - 40 * 60000) < 60000 && Math.abs(bx.nivel - (1.02 * orig.nivel + 0.67)) < 0.005, "escala da tábua: baixamar " + (bx.nivel).toFixed(2) + " m (modelo " + orig.nivel.toFixed(2) + " m), 40 min depois");
  await p.evaluate(() => CFPrev.render());

  /* tatuí e corrupto: padrão 0,3 m, ajustável */
  const cond = (lim) => p.evaluate((lim) => { if (lim) localStorage.setItem("cf_isca_onda", JSON.stringify(lim)); else localStorage.removeItem("cf_isca_onda"); var T = CFPrev._t, hi = T.hora(new Date(new Date().setHours(9, 0, 0, 0)).getTime()); return { onda: T.state.marine.hourly.wave_height[hi], c: T.bait(hi).level }; }, lim);
  const c0 = await cond(null), c1 = await cond(0.5);
  check(c0.onda > 0.3 && c0.onda <= 0.45 && c0.c === "mid", "ondas de " + c0.onda + " m com limite padrão 0,3 m: quase bom (" + c0.c + ")");
  check(c1.c === "good", "mesmas ondas com limite 0,5 m: bom (" + c1.c + ")");
  await cond(null);

  /* Detalhes: gráfico e resumo */
  await p.click("[data-tab='tabDetalhes']");
  await p.waitForTimeout(400);
  check((await p.$$eval("#tideResumo .tr-ch", (l) => l.length)) === 4, "resumo da maré com 4 números (mais baixa, mais alta, menor onda, horário escolhido)");
  check((await p.$$eval("#tideEvents .tr-ev", (l) => l.length)) >= 3, "lista de preamar/baixamar com horário e altura");
  const larg = await p.$eval("#tideCurveCanvas", (c) => c.width);
  check(larg >= 300, "gráfico nítido (largura real " + larg + " px)");
  await p.click("#tideCurveCanvas", { position: { x: 200, y: 100 } });
  check(/^\d\d:(00|20|40)$/.test(await p.textContent("#tsHour")), "tocar no gráfico escolhe o horário (" + (await p.textContent("#tsHour")) + ")");
  if (FOTOS) await (await p.$("#tabDetalhes .tide-panel")).screenshot({ path: path.join(OUT, "v30_mare.png") });

  /* ajuda discreta */
  await p.click(".tide-tit .ajuda");
  await p.waitForTimeout(250);
  check(await p.isVisible("#cfAjuda.show"), "botão ? abre a explicação da maré");
  if (FOTOS) await p.screenshot({ path: path.join(OUT, "v30_ajuda.png") });
  await p.mouse.click(30, 120);
  await p.waitForTimeout(250);
  check(!(await p.isVisible("#cfAjuda.show")), "tocar fora fecha a explicação");

  /* topo */
  await p.click("[data-tab='tabAgora']");
  await p.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll("*").forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); });
  await p.waitForTimeout(300);
  if (FOTOS) await p.screenshot({ path: path.join(OUT, "v30_topo.png"), clip: { x: 0, y: 0, width: 390, height: 560 } });
  if (FOTOS) { await p.$eval("#heroLow", (e) => e.scrollIntoView({ block: "start" })); await p.evaluate(() => { const sc = document.scrollingElement; sc.scrollTop -= 0; }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, "v30_previsao.png") }); }

  /* tocar em "Atualizado às" no cabeçalho atualiza */
  await p.click("#header .hdr-rodape .updated"); /* linha "Atualizado às" do cabeçalho */
  await p.waitForFunction(() => /atualizados às/.test(document.getElementById("cfToast").textContent), null, { timeout: 8000 });
  check(true, "atualizar no cabeçalho: " + (await p.textContent("#cfToast")).trim());
  await p.waitForTimeout(Math.max(0, 13000 - (Date.now() - inicio)));
  check(/^Atualizado às/.test(await p.textContent("#statusText")), "status continua certo depois de 12 s: " + (await p.textContent("#statusText")));
  online = false;
  await p.click("#header .hdr-rodape .updated");
  await p.waitForFunction(() => /Sem internet/.test(document.getElementById("cfToast").textContent), null, { timeout: 15000 });
  check((await p.evaluate(() => CFPrev.mares().length)) > 4, "sem internet: avisa e continua com a última previsão");

  /* menu de conexão */
  await p.click("#syncPill");
  await p.waitForTimeout(400);
  check(await p.isVisible("#sheetConexao"), "tocar no ícone do casal abre o menu Conectar os celulares");
  const itens = await p.$$eval("#cxCheck .cx-it", (l) => l.map((x) => x.className));
  check(itens.length >= 6 && itens.filter((c) => /no/.test(c)).length === 1, "lista de conferência mostra o que falta (Localização desligada)");
  await p.click("#cxCheck [data-aj='local']");
  check((await p.evaluate(() => window.__ajuste)) === "local", "botão LIGAR abre o ajuste de Localização");
  if (FOTOS) await p.screenshot({ path: path.join(OUT, "v30_conexao.png") });

  /* espera entre tentativas cresce e alterna para Wi-Fi */
  const bk = await p.evaluate(() => {
    var S = CF.Sync, vias = [];
    window.CFApp.syncConectar = function(id, via){ vias.push(via); };
    S.vistos = { zz: { t: Date.now(), desde: 0, via: "bt", btT: Date.now(), wifiT: Date.now() } }; S.sess = {}; S.tentando = {}; S.falhas = {};
    for (var i = 0; i < 4; i++){ S.tentando.zz = S.tentando.zz ? Date.now() - 10 * 60000 : 0; S.conectar("zz", "bt"); }
    return { vias: vias, falhas: S.falhas.zz };
  });
  check(bk.falhas === 3 && bk.vias.indexOf("wifi") >= 0, "depois de falhas seguidas tenta pelo Wi-Fi (" + bk.vias.join(", ") + ")");

  check(errs.length === 0, "sem erros de JavaScript" + (errs.length ? ": " + errs.join(" | ") : ""));
  await browser.close(); srv.close();
  process.exit(ok ? 0 : 1);
})();
