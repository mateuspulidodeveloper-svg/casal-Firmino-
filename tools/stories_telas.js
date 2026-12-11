const fs = require("fs"), http = require("http"); const { chromium } = require("playwright");
const HTML = fs.readFileSync("/home/user/casal-Firmino-/dist/casal-firmino.html");
const OUT = process.env.STORY_TMP || "/tmp/stories/";
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(HTML); }).listen(0);
  const url = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch();
  const ctx = async (cfg) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: "America/Sao_Paulo" }); await c.route(/openstreetmap|arcgis/, (r) => r.abort()); await c.addInitScript((cfg) => { window.__semSplash = 1; window.__semPromo = 1; if (cfg) localStorage.setItem("cf_cfg", JSON.stringify(cfg)); }, cfg); return c; };
  const topo = (p) => p.evaluate(() => { document.querySelectorAll("*").forEach((e) => { if (e.scrollTop) e.scrollTop = 0; }); window.scrollTo(0, 0); });
  const c = await ctx({ dono: "Pescador", modo: "solo", tourVisto: true, dicaVista: true });
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(url);
  await p.waitForFunction(() => window.CFPrev && CFPrev.mares().length > 4 && CFPrev._t.state.weather, null, { timeout: 90000 }); console.log("status:", await p.textContent("#statusText"));
  await p.waitForTimeout(1500);
  /* 6h da manhã de hoje: horário de pescaria */
  await p.evaluate(() => { const s = CFPrev._t.state; s.selectedDay = 0; s.selectedHour = 6; s.selectedMin = 20; CFPrev.render(); });
  await p.waitForTimeout(800); await topo(p); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT + "s_home.png" });
  /* maré: coeficiente + gráfico */
  await p.$eval("#tideCoef", (e) => e.scrollIntoView({ block: "start" })); await p.evaluate(() => { const sc = document.getElementById("screen-home"); (sc.scrollHeight > sc.clientHeight ? sc : document.scrollingElement).scrollBy(0, -250); });
  await p.waitForTimeout(600); await p.screenshot({ path: OUT + "s_mare.png" });
  /* agenda */
  await p.evaluate(() => { const s = CFPrev._t.state; s.selectedDay = 1; s.selectedHour = 10; s.selectedMin = 40; CFPrev.render(); });
  await p.waitForTimeout(500); await topo(p); await p.click("[data-tab='tabAgora']"); await p.waitForTimeout(500);
  await p.$eval(".agenda-card", (e) => e.scrollIntoView({ block: "start" })); await p.evaluate(() => { const sc = document.getElementById("screen-home"); (sc.scrollHeight > sc.clientHeight ? sc : document.scrollingElement).scrollBy(0, -150); });
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + "s_agenda.png" });
  /* peixes */
  await p.click("#cfNav [data-go='peixes']"); await p.waitForTimeout(1200); await topo(p); await p.waitForTimeout(300);
  await p.click(".pxc[data-px='robalo']"); await p.waitForTimeout(1200);
  await p.screenshot({ path: OUT + "s_peixes.png" });
  console.log("erros:", errs.join(" | ") || "nenhum");
  /* boas-vindas */
  const c2 = await ctx(null); const w = await c2.newPage(); await w.goto(url); await w.waitForTimeout(1500);
  await w.click("#welcomeOwner [data-pmodo='casal']"); await w.waitForTimeout(300);
  await w.screenshot({ path: OUT + "s_boasvindas.png" });
  await b.close(); srv.close();
})();
