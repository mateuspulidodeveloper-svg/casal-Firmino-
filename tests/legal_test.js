/* Pesca legal: aviso em cada peixe e isca, tela geral, espécies ameaçadas no filtro "Protegidos". */
const { chromium, devices } = require("playwright");
const ok = (c, t) => { console.log((c ? "OK   " : "FALHA") + " " + t); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ ...devices["Pixel 7"] });
  await c.route(/openstreetmap|arcgis|open-meteo|cast2|wiki/, (r) => r.abort());
  await c.addInitScript(() => { window.__semPromo = 1; window.__semSplash = 1; window.__semTermos = 1; localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Ana", modo: "solo", tourVisto: true, dicaVista: true })); });
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("file://" + require("path").resolve(__dirname, "../docs/app/index.html")); await p.waitForTimeout(1800);
  const todos = await p.evaluate(() => { const r = []; Object.keys(CFPeixes.porId).forEach((id) => { CF.openPeixe(id); r.push([id, !!document.querySelector("#sheetPeixe .lg-bloco")]); }); return r; });
  ok(todos.every((x) => x[1]), "todos os " + todos.length + " peixes têm o bloco de pesca legal");
  await p.evaluate(() => CF.openPeixe("robalo"));
  ok(/50 cm/.test(await p.textContent("#sheetPeixe .lg-bloco")) && /30 cm/.test(await p.textContent("#sheetPeixe .lg-bloco")), "robalo mostra os tamanhos mínimos (flecha 50, peva 30)");
  await p.evaluate(() => CF.openPeixe("mero"));
  ok(/proibida/i.test(await p.textContent("#sheetPeixe .lg-bloco")), "mero: captura proibida");
  ok(await p.evaluate(() => CFPeixes.porId.miraguaia.grupo === "protegido"), "miraguaia (ameaçada em 2026) entra no filtro Protegidos");
  const iscas = await p.evaluate(() => CFIscas.lista.map((x) => { CF.openIsca(x.id); return !!document.querySelector("#sheetIsca .lg-bloco"); }));
  ok(iscas.every(Boolean), "todas as " + iscas.length + " iscas têm o bloco de pesca legal");
  const def = await p.evaluate(() => { const m = new Date().getMonth() + 1; CF.openIsca("mexilhao"); return [m >= 9, /defeso agora/.test(document.querySelector("#sheetIsca .lg-bloco").textContent)]; });
  ok(def[0] === def[1], "mexilhão marca 'em defeso agora' só de setembro a dezembro");
  await p.evaluate(() => CF.legal.abrir()); await p.waitForTimeout(400);
  const g = await p.textContent("#legalBody");
  ok(/linha de mão/.test(g) && /15 kg/.test(g) && /Ilha Anchieta/.test(g) && /compressor/.test(g), "tela geral: licença, cota, Ilha Anchieta e compressor");
  ok(!errs.length, "sem erros de JavaScript " + errs.join(" | "));
  await b.close();
})();
