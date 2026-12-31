/* Conferência de confiabilidade do app (sem internet de verdade: previsão de mentira).
   Grupos: dados, sincronização, previsão, conteúdo, atualização, telas, desempenho e privacidade.
   Uso: node tests/conf_test.js [grupo ...]   (precisa de dist/casal-firmino.html gerado por tools/build.py)
   Exemplo: node tests/conf_test.js dados sync */
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "..");
const HTML = fs.readFileSync(path.join(RAIZ, "dist", "casal-firmino.html"));
process.env.TZ = "America/Sao_Paulo";
const GRUPOS = process.argv.slice(2);
const quer = (g) => !GRUPOS.length || GRUPOS.includes(g);

/* ---------- previsão de mentira (mesma ideia do prev_test) ---------- */
const H = 3600000;
function nivel(ms) { const h = ms / H; return 0.42 * Math.cos(2 * Math.PI * (h - 3.3) / 12.42) + 0.13 * Math.cos(2 * Math.PI * (h - 9) / 23.93); }
function onda(ms) { const h = ((ms / H) % 24 + 24) % 24; return 0.25 + 0.2 * Math.abs(Math.sin(Math.PI * (h - 15) / 24)); }
const iso = (ms) => { const d = new Date(ms), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes()); };
let ESTRAGA = null; /* quando definido, devolve dados quebrados para testar a defesa do app */
function serie(url, agora) {
  const u = new URL(url), hourly = (u.searchParams.get("hourly") || "").split(",").filter(Boolean), daily = (u.searchParams.get("daily") || "").split(",").filter(Boolean);
  const hoje = new Date(agora); hoje.setHours(0, 0, 0, 0);
  const t0 = hoje.getTime() - 24 * H, times = [], dias = [];
  for (let i = 0; i < 9 * 24; i++) times.push(t0 + i * H);
  for (let d = 0; d < 9; d++) dias.push(t0 + d * 24 * H);
  const h = { time: times.map(iso) };
  hourly.forEach((k) => {
    h[k] = times.map((t, i) => {
      if (ESTRAGA === "nulos" && i % 3) return null;
      if (ESTRAGA === "absurdo") return k === "wave_height" ? 30 : k.indexOf("wind_speed") >= 0 ? -12 : k === "precipitation_probability" ? 140 : k === "sea_level_height_msl" ? 99 : k.indexOf("temperature") >= 0 ? 85 : 1;
      return k === "sea_level_height_msl" ? +nivel(t).toFixed(3) : k === "wave_height" ? +onda(t).toFixed(2) : k.indexOf("direction") >= 0 ? 120 :
        k === "precipitation_probability" ? 10 : k === "precipitation" ? 0 : k === "weather_code" ? 1 : k === "visibility" ? 20000 : k === "pressure_msl" ? 1015 :
        k.indexOf("temperature") >= 0 ? 24 : k === "relative_humidity_2m" ? 70 : k === "cloud_cover" ? 30 : 8;
    });
  });
  if (ESTRAGA === "vazio") return { latitude: -23.45, longitude: -45.06, hourly: { time: [] }, daily: { time: [] } };
  const dl = { time: dias.map((t) => iso(t).slice(0, 10)) };
  daily.forEach((k) => { dl[k] = dias.map((t) => k === "sunrise" ? iso(t + 5.5 * H) : k === "sunset" ? iso(t + 18.5 * H) : 1); });
  return { latitude: -23.45, longitude: -45.06, timezone: "America/Sao_Paulo", hourly: h, daily: dl };
}

/* ponte Android de mentira: guarda o que o app pediu */
function ponte() {
  window.__saved = null;
  window.CFApp = {
    versao: () => "1", versaoApp: () => window.__versaoApp || "5.3.0|53000",
    saveFile: (n, m, b) => { window.__saved = { n, m, b }; return "ok:Downloads/" + n + "|content://x"; },
    share: () => "ok", shareText: (t) => { window.__shared = t; }, vibrar: () => {}, notificar: () => "ok",
    syncLigar: () => JSON.stringify({ bt: "ok", wifi: "ok" }), syncEnviar: (c, t) => { (window.__env = window.__env || []).push(t); }, syncDesligar: () => {}, syncFechar: () => {},
    syncDiag: () => JSON.stringify({ bt: true, perm: true, local: true, ips: "" }), syncBt: () => "ok", syncFundo: () => "ok", servicoFundo: () => "ok", bateriaLivre: () => true,
    compartilharFotos: () => "ok:1", salvarGaleria: () => "ok:1", abrirMapa: () => {}, ajuste: () => {},
  };
}

let falhas = 0, oks = 0;
const achados = [];
function check(c, msg, det) { console.log((c ? "OK   " : "FALHA") + " " + msg + (!c && det !== undefined ? "  -> " + (typeof det === "string" ? det : JSON.stringify(det)).slice(0, process.env.TUDO ? 1e6 : 400) : "")); if (c) oks++; else { falhas++; achados.push(msg); } }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = http.createServer((q, r) => {
    const u = q.url.split("?")[0];
    if (u.startsWith("/cf/")) { try { const d = fs.readFileSync(path.join(RAIZ, "dist", u)); r.writeHead(200, { "content-type": u.endsWith(".png") ? "image/png" : u.endsWith(".jpg") ? "image/jpeg" : "image/webp" }); return r.end(d); } catch (e) { r.writeHead(404); return r.end(); } }
    r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(HTML);
  }).listen(0);
  const URLAPP = "http://127.0.0.1:" + srv.address().port + "/";
  const browser = await chromium.launch();
  const hosts = {};

  /* abre o app num "celular" novo; opções: tela, relogio (ms), semRede, guardar (mesmo contexto para reabrir) */
  async function abre(o) {
    o = o || {};
    const ctx = o.ctx || await browser.newContext({ viewport: o.tela || { width: 390, height: 844 }, timezoneId: "America/Sao_Paulo", hasTouch: !!o.toque, isMobile: !!o.toque });
    if (!o.ctx) {
      await ctx.addInitScript(ponte);
      await ctx.addInitScript(() => {
        window.__semTour = true; window.__semTermos = 1; window.__semPromo = 1; window.__semDicas = 1;
        if (!localStorage.getItem("cf_cfg")) localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Stefani", par: "Fernando", modo: "casal", tourVisto: true, familia: ["Stefani", "Fernando"] }));
      });
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => {
        const url = r.request().url(), h = new URL(url).host; hosts[h] = (hosts[h] || 0) + 1;
        if (o.semRede || ctx.__semRede) return r.abort("internetdisconnected");
        if (/open-meteo\.com/.test(url)) return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(serie(url, ctx.__agora || Date.now())) });
        if (/api\.github\.com/.test(url) && ctx.__github) return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(ctx.__github) });
        return r.abort();
      });
    }
    if (o.relogio) { ctx.__agora = o.relogio; }
    const p = await ctx.newPage();
    if (o.relogio) await p.clock.install({ time: o.relogio });
    p.__erros = [];
    p.on("pageerror", (e) => p.__erros.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::|CORS|ERR_/.test(m.text())) p.__erros.push("console: " + m.text()); });
    await p.goto(URLAPP);
    if (o.relogio) await p.clock.runFor(4000); else await p.waitForTimeout(2500);
    await p.evaluate(() => { document.querySelectorAll("#cfSplash,#cfWelcome,#cfTour,#cfPromo").forEach((e) => e.classList.remove("show", "on")); const w = document.getElementById("cfWelcome"); if (w) w.remove(); const s = document.getElementById("cfSplash"); if (s) s.remove(); });
    return p;
  }
  /* registros de exemplo, com capturas, fotos e anotações */
  const FOTO = "data:image/jpeg;base64," + fs.readFileSync(path.join(RAIZ, "dist", "cf", fs.readdirSync(path.join(RAIZ, "dist", "cf")).filter((f) => /\.(webp|jpg|png)$/.test(f))[0])).toString("base64");
  async function semeia(p, n, comFotos) {
    return p.evaluate(async ([n, comFotos, FOTO]) => {
      const PX = ["corvina", "pescada", "robalo", "tainha", "pampo", "betara", "parati", "baiacu"];
      const lista = [];
      for (let i = 0; i < n; i++) {
        const ts = Date.now() - i * 86400000 * 1.7, id = "t" + i + "x" + (i * 7919).toString(36);
        const fid = comFotos ? "f" + id : null;
        if (fid) await new Promise((res) => { const rq = indexedDB.open("casalFirmino"); rq.onsuccess = () => res(); rq.onerror = () => res(); });
        lista.push({ id, tipo: "pesca", ts, data: new Date(ts).toISOString().slice(0, 10), local: ["Itaguá", "Perequê-Açu", "Lázaro", "Picinguaba"][i % 4], titulo: "Pescaria " + i,
          capturas: [{ cid: "c" + i + "a", esp: CFPeixes.porId[PX[i % PX.length]].nome, pid: PX[i % PX.length], qtd: 1 + (i % 3), tam: 20 + (i % 30), peso: (i % 5) * 0.3, hora: "07:30", fotos: fid ? [fid] : [] }, { cid: "c" + i + "b", esp: CFPeixes.porId[PX[(i + 3) % PX.length]].nome, pid: PX[(i + 3) % PX.length], qtd: 1, fotos: [] }],
          notas: [{ t: ts + 3600000, txt: "Maré enchendo, água limpa " + i }], obs: "Teste " + i, quem: ["Stefani", "Fernando"], alterado: ts, dev: "dvA" });
        if (fid) await CF._debug.fotoPut({ id: fid, data: FOTO, mini: FOTO });
      }
      await CF._debug.putRegs(lista);
      return lista.length;
    }, [n, comFotos, FOTO]);
  }
  const fotoDb = (p) => p.evaluate(() => CF._debug.fotoIds().then((l) => l.length));
  const regsJson = (p) => p.evaluate(() => { const R = CF._debug.regs(); return Object.keys(R).sort().map((k) => { const r = JSON.parse(JSON.stringify(R[k])); return JSON.stringify(r); }); });

  /* =================== 1. dados que não podem se perder =================== */
  if (quer("dados")) {
    console.log("\n== 1. Dados ==");
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "America/Sao_Paulo" });
    let p = await abre({ ctx: null });
    const ctxA = p.context();
    await semeia(p, 40, true);
    const antes = await regsJson(p), fotosAntes = await fotoDb(p);
    await p.close();
    p = await abre({ ctx: ctxA });
    const depois = await regsJson(p);
    check(antes.length >= 40 && JSON.stringify(antes) === JSON.stringify(depois), "40 pescarias com capturas, fotos e anotações continuam iguais depois de fechar e abrir", { antes: antes.length, depois: depois.length });
    check((await fotoDb(p)) === fotosAntes && fotosAntes >= 40, "fotos continuam guardadas depois de reabrir (" + fotosAntes + ")");

    /* cópia de segurança: exportar, apagar tudo, importar, comparar */
    await p.evaluate(() => CF._debug.backup());
    await p.waitForFunction(() => window.__saved && window.__saved.b, null, { timeout: 15000 });
    const b64 = await p.evaluate(() => window.__saved.b);
    const copia = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
    check(copia.app === "casal-firmino" && copia.regs.length === antes.length && copia.fotos.length === fotosAntes, "cópia de segurança leva todos os registros e fotos", { regs: copia.regs.length, fotos: copia.fotos.length });
    await p.close(); await ctxA.close();
    p = await abre({});
    check((await regsJson(p)).filter((x) => /"tipo":"pesca"/.test(x)).length === 0, "celular novo começa vazio");
    await p.evaluate((txt) => CF._debug.restore(new File([txt], "copia.json", { type: "application/json" })), JSON.stringify(copia));
    await p.waitForTimeout(2500);
    const rest = await regsJson(p);
    const idsC = copia.regs.map((r) => r.id).sort(), idsR = rest.map((x) => JSON.parse(x).id).sort();
    const faltam = idsC.filter((i) => idsR.indexOf(i) < 0);
    check(!faltam.length, "importar a cópia num celular vazio traz todos os registros de volta", faltam);
    const iguais = copia.regs.every((r) => { const x = rest.map((s) => JSON.parse(s)).find((y) => y.id === r.id); return x && JSON.stringify(x.capturas) === JSON.stringify(r.capturas) && x.obs === r.obs && JSON.stringify(x.notas) === JSON.stringify(r.notas); });
    check(iguais, "capturas, anotações e observações vêm iguais campo por campo");
    check((await fotoDb(p)) === fotosAntes, "fotos vêm de volta pela cópia");
    /* importar duas vezes não duplica */
    await p.evaluate((txt) => CF._debug.restore(new File([txt], "copia.json", { type: "application/json" })), JSON.stringify(copia));
    await p.waitForTimeout(1500);
    check((await regsJson(p)).length === rest.length, "importar a mesma cópia de novo não duplica nada");

    /* cópia antiga (formato das versões 4.x: sem tipo, sem 'alterado', peixes em texto) */
    const velha = { app: "casal-firmino", versao: 1, criado: "2025-11-02T10:00:00.000Z", regs: [
      { id: "velho1", ts: Date.parse("2025-10-20T07:00:00Z"), local: "Itaguá", peixes: "corvina, pescada", obs: "cópia antiga" },
      { id: "velho2", ts: Date.parse("2025-10-21T07:00:00Z"), local: "Lázaro", capturas: [{ peixe: "Pescada", qtd: "2" }] },
      { id: "velho3", tipo: "ponto", titulo: "Pedra", lat: -23.4, lon: -45.0 },
    ], fotos: [] };
    await p.evaluate((txt) => CF._debug.restore(new File([txt], "velha.json", { type: "application/json" })), JSON.stringify(velha));
    await p.waitForTimeout(1500);
    await p.evaluate(() => CF.go("diario")); await p.waitForTimeout(800);
    await p.evaluate(() => CF._debug.view("velho1")); await p.waitForTimeout(800);
    await p.evaluate(() => CF._debug.view("velho2")); await p.waitForTimeout(800);
    check(!!(await p.evaluate(() => CF._debug.regs().velho1 && CF._debug.regs().velho2)) && !p.__erros.length, "cópia antiga (versão 4) abre no diário sem erro", p.__erros);
    /* arquivo que não é cópia */
    await p.evaluate(() => CF._debug.restore(new File(["{\"x\":1}"], "x.json")));
    await p.waitForTimeout(500);
    check(/não é uma cópia/i.test(await p.evaluate(() => document.getElementById("cfToast").textContent)), "arquivo errado na importação avisa e não muda nada");
    await p.close();

    /* memória cheia: o app tem que avisar e não fingir que salvou */
    p = await abre({});
    await p.evaluate(() => { const orig = IDBObjectStore.prototype.put; window.__cheio = true; IDBObjectStore.prototype.put = function () { if (window.__cheio) throw new DOMException("cheio", "QuotaExceededError"); return orig.apply(this, arguments); }; });
    await p.evaluate(() => CF._debug.openForm()); await p.waitForTimeout(500);
    await p.evaluate(() => { const t = document.getElementById("fTitulo") || document.querySelector("#sheetForm input[type=text]"); if (t) t.value = "Teste cheio"; });
    const nAntes = await p.evaluate(() => Object.keys(CF._debug.regs()).length);
    await p.evaluate(() => { const b = document.getElementById("fSave") || document.querySelector("#sheetForm [data-save], #sheetForm .btn-save"); if (b) b.click(); });
    await p.waitForTimeout(1500);
    const st = await p.evaluate(() => ({ toast: document.getElementById("cfToast").textContent, aberto: document.getElementById("sheetForm").classList.contains("show") }));
    check(/espaço|cheio|não consegui salvar/i.test(st.toast) && st.aberto, "celular sem espaço: avisa e deixa o formulário aberto (nada se perde)", st);
    await p.evaluate(() => { window.__cheio = false; });
    await p.close();

    /* rascunho: fechar o app no meio do formulário */
    const ctxR = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "America/Sao_Paulo" });
    await ctxR.addInitScript(ponte);
    await ctxR.addInitScript(() => { window.__semTour = true; window.__semTermos = 1; window.__semPromo = 1; window.__semDicas = 1; if (!localStorage.getItem("cf_cfg")) localStorage.setItem("cf_cfg", JSON.stringify({ dono: "Stefani", tourVisto: true })); });
    await ctxR.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    let pr = await ctxR.newPage(); await pr.goto(URLAPP); await pr.waitForTimeout(2000);
    await pr.evaluate(() => { const w = document.getElementById("cfWelcome"); if (w) w.remove(); CF._debug.openForm(); });
    await pr.waitForTimeout(400);
    await pr.evaluate(() => { if (!document.getElementById("fMais").open) document.querySelector("#fMais summary").click(); });
    await pr.fill("#fTitulo", "Rascunho que não pode sumir");
    await pr.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("pagehide")); });
    await pr.close();
    pr = await ctxR.newPage(); await pr.goto(URLAPP); await pr.waitForTimeout(2000);
    const rasc = await pr.evaluate(() => localStorage.getItem("cf_rascunho") || "");
    check(/Rascunho que não pode sumir/.test(rasc), "fechar o app no meio do formulário guarda o rascunho");
    await pr.close(); await ctxR.close();

    /* desfazer em sequência rápida */
    p = await abre({});
    await semeia(p, 8, false);
    const r1 = await p.evaluate(async () => {
      const R = CF._debug.regs(), pesca = () => Object.keys(R).filter((k) => R[k].tipo === "pesca" && !R[k].apagado);
      const ids = pesca().slice(0, 5), dorme = (ms) => new Promise((r) => setTimeout(r, ms));
      const desfaz = async () => { for (let i = 0; i < 40; i++) { const b = document.querySelector("#cfToast.show button"); if (b) { b.click(); return true; } await dorme(25); } return false; };
      for (const id of ids) { document.getElementById("cfToast").classList.remove("show"); CF.gestos.apagarReg(id); await desfaz(); await dorme(60); }
      const a = pesca().length;
      document.getElementById("cfToast").classList.remove("show");
      for (const id of ids.slice(0, 3)) CF.gestos.apagarReg(id);
      await dorme(300); await desfaz(); await dorme(300);
      const b = pesca().length;
      for (const id of ids.slice(0, 3)) CF.gestos.apagarReg(id);
      await dorme(300);
      const v = pesca();
      return { aposDesfazer: a, aposLote: b, vivos: v.length, unicos: new Set(v).size, apag: ids.slice(0, 3).every((i) => R[i].apagado) };
    });
    check(r1.aposDesfazer === 8 && r1.aposLote === 8, "apagar e desfazer 5 vezes seguidas, e apagar 3 de uma vez e desfazer, traz tudo de volta", r1);
    check(r1.vivos === 5 && r1.unicos === 5 && r1.apag, "depois, apagar 3 deixa 5, sem duplicar", r1);
    check(!p.__erros.length, "sem erro de JavaScript no grupo de dados", p.__erros);
    await p.close(); await ctx.close();
  }

  /* =================== 2. sincronização entre os dois celulares =================== */
  if (quer("sync")) {
    console.log("\n== 2. Sincronização ==");
    const p = await abre({});
    /* recebe registros como se viessem do outro celular */
    const recebe = (lista) => p.evaluate(async (lista) => { CF.Sync.handle({ con: "teste", rec: 0, papel: "cliente" }, { t: "regs", r: lista }); await new Promise((r) => setTimeout(r, 250)); }, lista);
    const pega = (id) => p.evaluate((id) => JSON.parse(JSON.stringify(CF._debug.regs()[id] || null)), id);
    const salva = (r) => p.evaluate((r) => CF._debug.save(r), r);
    const T = Date.now();

    /* 10: apagado não volta com cópia antiga do outro celular, nem com cópia de segurança antiga */
    await salva({ id: "rz1", tipo: "pesca", ts: T - 86400000, data: "2026-12-01", titulo: "Vai ser apagada", capturas: [{ cid: "c1", esp: "Corvina", qtd: 1 }] });
    const velha = await pega("rz1");
    await p.waitForTimeout(20);
    await salva({ id: "rz1", tipo: "pesca", apagado: true, ts: velha.ts });
    await recebe([velha]);
    check((await pega("rz1")).apagado === true, "registro apagado não volta quando o outro celular manda a cópia antiga");
    await p.evaluate((v) => CF._debug.restore(new File([JSON.stringify({ app: "casal-firmino", versao: 2, regs: [v], fotos: [] })], "c.json")), velha);
    await p.waitForTimeout(800);
    check((await pega("rz1")).apagado === true, "registro apagado não volta ao importar uma cópia de segurança antiga");

    /* apagado no outro celular depois da edição daqui: apaga aqui também */
    await salva({ id: "rz2", tipo: "pesca", ts: T, data: "2026-12-02", titulo: "Apagada lá" });
    const ed = await pega("rz2");
    await recebe([{ id: "rz2", tipo: "pesca", apagado: true, ts: ed.ts, alterado: ed.alterado + 5000, dev: "outro" }]);
    check((await pega("rz2")).apagado === true, "apagar no outro celular apaga aqui também");

    /* empate de horário: os dois celulares chegam ao mesmo resultado */
    const empate = await p.evaluate(async () => {
      const R = CF._debug.regs(), t = Date.now() - 1000, a = { id: "emp", tipo: "pesca", ts: t, titulo: "Versão A", alterado: t, dev: "aaaa" }, b = { id: "emp", tipo: "pesca", ts: t, titulo: "Versão B", alterado: t, dev: "bbbb" };
      await CF._debug.putRegs([JSON.parse(JSON.stringify(a))]);
      CF.Sync.handle({ con: "x", rec: 0 }, { t: "regs", r: [b] }); await new Promise((r) => setTimeout(r, 200));
      const aqui = R.emp.titulo;
      await CF._debug.putRegs([JSON.parse(JSON.stringify(b))]);
      CF.Sync.handle({ con: "x", rec: 0 }, { t: "regs", r: [a] }); await new Promise((r) => setTimeout(r, 200));
      return [aqui, R.emp.titulo];
    });
    check(empate[0] === empate[1], "edições no mesmo segundo nos dois celulares: os dois ficam com a mesma versão (" + empate.join(" / ") + ")");

    /* 8: pescaria ao vivo editada nos dois celulares ao mesmo tempo */
    await salva({ id: "viva", tipo: "pesca", aberta: true, ts: T, data: "2026-12-03", titulo: "Ao vivo", capturas: [{ cid: "cA", esp: "Corvina", qtd: 1 }, { cid: "cX", esp: "Bagre", qtd: 1 }], fotos: ["f1", "f2"], notas: [{ t: T + 1, txt: "começou" }] });
    const doOutro = JSON.parse(JSON.stringify(await pega("viva")));
    /* aqui: tira o bagre e a foto f2, põe um pampo */
    const aqui = JSON.parse(JSON.stringify(doOutro)); aqui.capturas = [{ cid: "cA", esp: "Corvina", qtd: 1 }, { cid: "cP", esp: "Pampo", qtd: 2 }]; aqui.fotos = ["f1"];
    await salva(aqui);
    /* lá: pôs uma pescada, uma foto e uma anotação (sem saber das mudanças daqui) */
    doOutro.capturas.push({ cid: "cB", esp: "Pescada", qtd: 1 }); doOutro.fotos.push("f3"); doOutro.notas.push({ t: T + 9, txt: "virou a maré" }); doOutro.alterado = Date.now() + 10; doOutro.dev = "outro";
    await recebe([doOutro]);
    const mg = await pega("viva"), esp = mg.capturas.map((c) => c.esp).sort().join(",");
    check(esp === "Corvina,Pampo,Pescada", "ao vivo nos dois celulares: peixes dos dois juntos, sem o que foi tirado (" + esp + ")");
    check(mg.fotos.slice().sort().join(",") === "f1,f3", "ao vivo: fotos dos dois juntas e a foto tirada não volta (" + mg.fotos.join(",") + ")");
    check(mg.notas.length === 2, "ao vivo: anotações dos dois juntas (" + mg.notas.length + ")");
    /* e quando o outro recebe a versão daqui, também não volta o bagre */
    const outroLado = await p.evaluate((dOutro) => JSON.parse(JSON.stringify(CF._debug.mescla(dOutro, CF._debug.regs().viva))), doOutro).catch(() => null);
    if (outroLado) check(!outroLado.capturas.some((c) => c.esp === "Bagre"), "do outro lado o peixe tirado também não volta");

    /* 9: dias sem se ver: 60 mudanças chegando fora de ordem */
    const fim = await p.evaluate(async () => {
      const t0 = Date.now() - 5 * 86400000, hist = [];
      for (let i = 0; i < 20; i++) for (let v = 0; v < 3; v++) hist.push({ id: "of" + i, tipo: "pesca", ts: t0 + i * 1000, titulo: "Off " + i + " v" + v, alterado: t0 + i * 1000 + v * 3600000, dev: "outro" });
      for (let i = 0; i < 20; i += 4) hist.push({ id: "of" + i, tipo: "pesca", apagado: true, ts: t0, alterado: t0 + 4 * 3600000 + i, dev: "outro" });
      const emb = hist.slice().sort(() => Math.random() - 0.5);
      for (let i = 0; i < emb.length; i += 7) CF.Sync.handle({ con: "x", rec: 0 }, { t: "regs", r: emb.slice(i, i + 7) });
      await new Promise((r) => setTimeout(r, 600));
      const R = CF._debug.regs(); let erradas = [];
      for (let i = 0; i < 20; i++) { const r = R["of" + i]; const certo = i % 4 === 0 ? "apagado" : "Off " + i + " v2"; const tem = r ? (r.apagado ? "apagado" : r.titulo) : "nada"; if (tem !== certo) erradas.push(i + ":" + tem); }
      return erradas;
    });
    check(!fim.length, "5 dias sem se ver, 65 mudanças chegando fora de ordem: fica a última de cada uma e as apagadas continuam apagadas", fim);
    check(!p.__erros.length, "sem erro de JavaScript na sincronização", p.__erros);
    await p.close();
  }

  /* =================== 3. previsão =================== */
  if (quer("previsao")) {
    console.log("\n== 3. Previsão ==");
    const textoRuim = (p) => p.evaluate(() => { const t = (document.getElementById("screen-home") || document.body).innerText; const m = t.match(/[^\n]{0,30}(NaN|undefined|Infinity|\[object|null m|null%)[^\n]{0,20}/g); return m || []; });
    const urls = [];
    let p = await abre({});
    p.on("request", (q) => { if (/open-meteo/.test(q.url())) urls.push(q.url()); });
    await p.waitForTimeout(1500);
    check(!(await textoRuim(p)).length, "tela Hoje sem NaN/undefined com dados normais", await textoRuim(p));
    /* 18: localização com 2 casas */
    await p.evaluate(() => { CFPrev.setPlace(-23.4335127, -45.0712388, "Onde estou"); return CFPrev.refresh && CFPrev.refresh(); });
    await p.waitForTimeout(2500);
    const prec = urls.filter((u) => /latitude=-23\.43[0-9]/.test(u) || /latitude=-23\.4335/.test(u));
    const ruins = urls.map((u) => (u.match(/latitude=([^&]+)/) || [])[1] || "").filter((v) => v.split(",").some((x) => (x.split(".")[1] || "").length > 3));
    check(!prec.length && urls.some((u) => /latitude=-23\.43&/.test(u)), "posição do GPS vai para a previsão só com 2 casas (uns 1 km), nunca o ponto exato", prec.slice(0, 2));
    check(!ruins.length, "nenhum pedido de previsão com mais de 3 casas na coordenada", ruins.slice(0, 3));
    await p.close();

    /* 14: dados vazios, pela metade e absurdos */
    for (const modo of ["nulos", "absurdo", "vazio"]) {
      ESTRAGA = modo;
      const q = await abre({});
      await q.waitForTimeout(1500);
      await q.evaluate(() => { try { CFPrev.render(); } catch (e) { window.__rendErr = e.message; } });
      const ruim = await textoRuim(q), err = q.__erros.concat(await q.evaluate(() => window.__rendErr ? [window.__rendErr] : []));
      check(!ruim.length && !err.length, "previsão com dados " + modo + ": sem NaN/undefined e sem erro", { ruim, err });
      if (modo === "absurdo") {
        const t = await q.evaluate(() => document.getElementById("screen-home").innerText);
        check(!/(^|\s)-\d+\s?km\/h/.test(t) && !/1[0-9]{2}\s?%/.test(t) && !/\b[3-9]\d[,.]\d\s?m\b/.test(t), "valores impossíveis (vento negativo, chuva 140%, onda 30 m) não aparecem como se fossem reais", (t.match(/[^\n]*(km\/h|%| m\b)[^\n]*/g) || []).slice(0, 6));
      }
      await q.close();
    }
    ESTRAGA = null;

    /* 15: virada do ano em São Paulo */
    const virada = Date.parse("2026-12-31T23:57:00-03:00");
    p = await abre({ relogio: virada });
    const antes = await p.evaluate(() => ({ hora: CFPrev._t.hora(Date.now()), chip: (document.querySelector("#daySelector .chip:not(.chip-semana)") || {}).textContent }));
    await p.clock.runFor(6 * 60000);
    await p.evaluate(() => { try { CFPrev.render(); } catch (e) {} });
    await p.clock.runFor(2000);
    const depois = await p.evaluate(() => { const T = CFPrev._t, hi = T.hora(Date.now()); return { hi, t: T.state.weather.hourly.time[hi], chip: (document.querySelector("#daySelector .chip:not(.chip-semana)") || {}).textContent, agora: new Date().toString() }; });
    check(/T00:00$/.test(depois.t) && /^2027-01-01/.test(depois.t), "virada do ano: depois da meia-noite a hora atual é 01/01 00h (" + depois.t + ")", depois);
    check(/1$/.test(depois.chip || "") && !/31$/.test(depois.chip || ""), "virada do ano: o primeiro dia da lista passa a ser o dia 1 (" + depois.chip + ")", depois);
    check(!p.__erros.length, "virada do ano sem erro", p.__erros);
    await p.close();

    /* 16: sem internet mostra de quando é a previsão e atualiza sozinho quando volta */
    p = await abre({});
    const ctx = p.context();
    await p.waitForTimeout(1000);
    ctx.__semRede = true;
    await p.evaluate(() => localStorage.setItem("cf_teste_salvo", String(Date.now())));
    await p.reload(); await p.waitForTimeout(4000);
    await p.evaluate(() => { const w = document.getElementById("cfWelcome"); if (w) w.remove(); });
    const off = await p.evaluate(() => ({ st: document.getElementById("statusText").textContent, faixa: (document.getElementById("gsOff") || {}).textContent || "", temDado: !!(CFPrev.state.weather && CFPrev.state.weather.hourly) }));
    check(off.temDado, "sem internet: a última previsão salva aparece", off);
    check(/\d{1,2}[:h]\d{2}|hoje|ontem|min|hora/i.test(off.st + " " + off.faixa), "sem internet: diz de quando é a previsão (" + (off.st + " | " + off.faixa).trim() + ")", off);
    const n0 = urls.length; let pedidos = 0; p.on("request", (q) => { if (/open-meteo/.test(q.url())) pedidos++; });
    ctx.__semRede = false;
    await p.evaluate(() => window.dispatchEvent(new Event("online")));
    await p.waitForTimeout(5000);
    const on = await p.evaluate(() => document.getElementById("statusText").textContent);
    check(pedidos > 0 && /atualiza/i.test(on) && !/sem internet/i.test(on), "quando a internet volta, a previsão atualiza sozinha (" + on + ")", { pedidos, on });
    await p.close();

    /* 17: avisos obrigatórios */
    const H2 = HTML.toString();
    check(/Não é boletim da CETESB/.test(H2) && (H2.match(/CETESB/g) || []).length >= 4, "estimativa da água avisa que não é dado da CETESB (tela da água e posts)");
    check(/tábua da Marinha/.test(H2) && /use a tábua oficial/i.test(H2), "maré diz que é ajustada à tábua da Marinha e que para navegar vale a tábua oficial");
  }

  /* =================== 4. conteúdo: fichas, regras e posts =================== */
  if (quer("conteudo")) {
    console.log("\n== 4. Conteúdo ==");
    const p = await abre({});
    /* 19 e 20: ficha do peixe, regra e textos dizem a mesma coisa */
    const fichas = await p.evaluate(() => {
      const L = CF.legal.peixes, out = { n: 0, semLegal: [], contra: [], semFonte: [], tamanho: [], proib: [] };
      (CFPeixes.lista || []).forEach((px) => {
        out.n++;
        const l = L[px.id];
        if (!l) { if (!/Sem regra específica confirmada/.test(CF.legal.bloco("peixe", px.id))) out.semLegal.push(px.id); return; }
        const av = (px.aviso || "") + " " + (px.dica || "");
        if ((l.n === "proibido" || l.n === "ameacado") && /pode levar|pode ficar com|liberad/i.test(av)) out.contra.push(px.id + ": ficha libera, regra proíbe");
        if (l.n === "tamanho" && !/\d+ ?cm/.test(String(l.min || ""))) out.tamanho.push(px.id);
        if (l.n === "geral" && /tamanho mínimo de \d|mínimo de \d+ ?cm/i.test(av)) out.contra.push(px.id + ": ficha cita tamanho mínimo que a regra não tem");
        const mm = av.match(/(\d+) ?cm/); if (l.n === "tamanho" && mm && /mínim/i.test(av) && String(l.min).indexOf(mm[1] + " cm") < 0) out.contra.push(px.id + ": ficha " + mm[1] + " cm, regra " + l.min + " cm");
        if ((l.n === "proibido" || l.n === "ameacado" || l.n === "tamanho") && !l.fonte) out.semFonte.push(px.id);
        if (l.n === "proibido" || l.n === "ameacado") out.proib.push(px.id);
      });
      return out;
    });
    check(fichas.n >= 60, "fichas de peixes carregadas (" + fichas.n + ")");
    check(!fichas.semLegal.length, "toda ficha mostra a regra de pesca (específica ou o aviso geral)", fichas.semLegal);
    check(!fichas.contra.length, "ficha e regra não se contradizem (como o caso do polvo)", fichas.contra);
    check(!fichas.tamanho.length, "toda espécie com tamanho mínimo tem o número", fichas.tamanho);
    check(!fichas.semFonte.length, "toda regra de proibição, espécie ameaçada e tamanho mínimo cita a fonte", fichas.semFonte);
    check(/LEGAL_DATA\s*=\s*"[a-zç]+ de 20\d\d"/.test(HTML.toString()), "regras dizem a data em que foram conferidas");
    /* espécie proibida nunca aparece como permitida na ficha aberta */
    const prob = await p.evaluate(async (ids) => {
      const ruins = [];
      for (const id of ids) { try { CF.openPeixe(id); } catch (e) { ruins.push(id + ": " + e.message); continue; } await new Promise((r) => setTimeout(r, 120)); const t = (document.querySelector("#sheetPeixe.show, .sheet.show") || document.body).innerText; if (/pode levar|tamanho mínimo: \d/i.test(t) || !/proib|ameaçad|devolv|não pode/i.test(t)) ruins.push(id); try { closeSheet("sheetPeixe"); } catch (e) {} }
      return ruins;
    }, fichas.proib);
    check(!prob.length, "as " + fichas.proib.length + " espécies proibidas/ameaçadas aparecem como proibidas na ficha", prob);

    /* 21: todos os modelos de post, sem dados e com muitos dados */
    const modelos = async (rotulo) => p.evaluate(async () => {
      const S = CF.stories, tipos = Object.keys(S.M), probs = [], dorme = (ms) => new Promise((r) => setTimeout(r, ms));
      const orig = CanvasRenderingContext2D.prototype.fillText; let pegos = [];
      CanvasRenderingContext2D.prototype.fillText = function (t, x, y, mw) { const w = this.measureText(String(t)).width, m = this.getTransform(); if (!m.b && !m.c) pegos.push({ t: String(t), x: m.a * x + m.e, w: (mw ? Math.min(w, mw) : w) * m.a, cw: this.canvas.width, al: this.textAlign }); return orig.apply(this, arguments); };
      let feitos = 0;
      for (const k of tipos) {
        const m = S.M[k]; let pode = true; try { pode = m.pode ? m.pode() : true; } catch (e) { pode = false; }
        for (const feed of [false, true]) {
          pegos = [];
          let D;
          const op = feed ? { feed: "1" } : {};
          try { D = await Promise.race([S.prep(k, op), dorme(6000).then(() => { throw new Error("demorou"); })]); } catch (e) { if (pode) probs.push(k + (feed ? "/feed" : "") + ": prep " + e.message); continue; }
          try { const cv = document.createElement("canvas"); cv.width = 1080; cv.height = feed ? 1350 : 1920; S.desenhaEm(cv, k, D, op, 99, false); feitos++; } catch (e) { if (pode) probs.push(k + ": desenho " + e.message); continue; }
          pegos.forEach((g) => {
            if (/undefined|NaN|\bnull\b|\[object|Infinity/.test(g.t)) probs.push(k + (feed ? "/feed" : "") + ": texto '" + g.t.slice(0, 50) + "'");
            const ini = g.al === "center" ? g.x - g.w / 2 : g.al === "right" || g.al === "end" ? g.x - g.w : g.x;
            if (g.t.trim().length > 2 && (ini < -2 || ini + g.w > g.cw + 2)) probs.push(k + (feed ? "/feed" : "") + ": sai da imagem '" + g.t.slice(0, 40) + "' (" + Math.round(ini) + ".." + Math.round(ini + g.w) + ")");
          });
          /* legendas */
          S._S.tipo = k; S._S.op = op; S._S.D = D;
          for (const tam of ["curta", "media", "longa"]) {
            let L = ""; try { L = S._leg(tam) || ""; } catch (e) { probs.push(k + ": legenda " + e.message); }
            if (/undefined|NaN|\bnull\b|\[object/.test(L)) probs.push(k + ": legenda com '" + (L.match(/.{0,20}(undefined|NaN|null|\[object).{0,10}/) || [""])[0] + "'");
            if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(L)) probs.push(k + ": legenda com emoji");
            if (/utm_|igshid|fbclid|\?si=|igsh=/.test(L)) probs.push(k + ": link com rastreio");
            if (/-2[0-9][.,]\d{3,}\s*,?\s*-4[0-9][.,]\d{3,}/.test(L)) probs.push(k + ": coordenada exata na legenda");
            if (/\bIA\b|intelig[eê]ncia artificial|ChatGPT|Claude|gerad[oa] por/i.test(L)) probs.push(k + ": legenda cita IA");
          }
          try { const a = S._alt(); if (/undefined|NaN/.test(a)) probs.push(k + ": texto alternativo com erro"); } catch (e) {}
        }
      }
      CanvasRenderingContext2D.prototype.fillText = orig;
      return { tipos: tipos.length, feitos, probs: Array.from(new Set(probs)) };
    });
    let r = await modelos("vazio");
    check(r.tipos >= 50 && !r.probs.length, "os " + r.tipos + " modelos de post sem nenhum registro: sem undefined/NaN, nada saindo da imagem, legendas limpas (" + r.feitos + " imagens)", r.probs.slice(0, 15));
    await semeia(p, 60, false);
    await p.evaluate(() => { try { CF._debug.save({ id: "vivoX", tipo: "pesca", aberta: true, ts: Date.now() - 3600000, data: new Date().toISOString().slice(0, 10), titulo: "Ao vivo", capturas: [{ cid: "q1", esp: "Corvina", pid: "corvina", qtd: 2 }] }); } catch (e) {} });
    await p.waitForTimeout(600);
    r = await modelos("cheio");
    check(!r.probs.length, "os mesmos modelos com 60 pescarias: sem undefined/NaN e nada saindo da imagem (" + r.feitos + " imagens)", r.probs.slice(0, 15));

    /* 22: sorteio 200 vezes por tipo */
    const sort = await p.evaluate(() => {
      const out = {};
      ["sabia", "quiz", "conheca", "mito", "dica"].forEach((t) => {
        const vistos = {}, seq = []; let rep = 0, err = 0;
        for (let i = 0; i < 200; i++) { let o; try { o = CF.stories.sortear(t); } catch (e) { err++; continue; } const k = JSON.stringify(o); seq.push(k); vistos[k] = (vistos[k] || 0) + 1; if (i && seq[i - 1] === k) rep++; }
        out[t] = { dif: Object.keys(vistos).length, rep, err, max: Math.max.apply(null, Object.values(vistos)) };
      });
      return out;
    });
    const ruimS = Object.keys(sort).filter((t) => sort[t].err || sort[t].rep || sort[t].dif < 8);
    check(!ruimS.length, "sorteio 200 vezes em cada tipo: sem repetir em seguida e com variedade " + JSON.stringify(sort), ruimS);
    /* conteúdo sorteado é verdadeiro: 'Conheça o peixe' sempre bate com a ficha */
    const conf = await p.evaluate(async () => {
      const ruins = [];
      for (let i = 0; i < 40; i++) {
        const o = CF.stories.sortear("conheca"), D = await CF.stories.prep("conheca", o), px = CFPeixes.lista.filter((x) => x.id === (D.p ? D.p.id : o.px))[0];
        let t = ""; try { t = CF.stories.M.conheca.texto(o, D); } catch (e) {}
        if (!px || !D.p || D.p.id !== px.id) ruins.push(JSON.stringify(o));
        else if (t && t.indexOf(px.nome) < 0) ruins.push(px.id + ": legenda sem o nome");
      }
      return ruins;
    });
    check(!conf.length, "'Conheça o peixe' sorteado sempre usa a ficha certa", conf);
    check(!p.__erros.length, "sem erro de JavaScript no conteúdo", p.__erros.slice(0, 5));
    await p.close();
  }

  /* =================== 5. atualização do app =================== */
  if (quer("atualizacao")) {
    console.log("\n== 5. Atualização ==");
    const apk = (nome, tam) => ({ name: nome, size: tam || 11297643, download_count: 3, browser_download_url: "https://github.com/mateuspulidodeveloper-svg/casal-Firmino-/releases/download/v9/" + nome });
    const rel = (tag, assets, extra) => Object.assign({ tag_name: tag, name: "Pesca CF " + tag, draft: false, prerelease: false, body: "- novidade um\n- novidade dois", html_url: "https://github.com/x", published_at: "2026-12-20T10:00:00Z", assets }, extra || {});
    const casos = [
      ["sem nenhuma versão publicada", [], /ainda não há versão/i, false],
      ["versão nova ainda sem o arquivo", [rel("v5.4.0", [])], /sendo publicada|ainda não está/i, false],
      ["mesma versão", [rel("v5.3.0", [apk("PescaCF.apk"), apk("PescaCF-atualizacao.apk")])], /já tem a versão mais nova/i, false],
      ["versão mais antiga no topo", [rel("v5.2.0", [apk("PescaCF.apk")])], /já tem a versão mais nova/i, false],
      ["só rascunho e pré-lançamento", [rel("v6.0.0", [apk("PescaCF.apk")], { draft: true }), rel("v5.9.0", [apk("PescaCF.apk")], { prerelease: true }), rel("v5.3.0", [apk("PescaCF.apk")])], /já tem a versão mais nova/i, false],
      ["versão nova com o arquivo", [rel("v5.4.0", [apk("PescaCF.apk"), apk("PescaCF-atualizacao.apk")])], null, true],
      ["versão 5.10.0 (número de dois dígitos)", [rel("v5.10.0", [apk("PescaCF.apk")])], null, true],
    ];
    const p = await abre({});
    const ctx = p.context();
    for (const [nome, rels, toastEsp, caixa] of casos) {
      ctx.__github = rels;
      const r = await p.evaluate(async () => {
        const b = document.getElementById("atuBox"); if (b) b.remove();
        document.getElementById("cfToast").textContent = "";
        const info = await CF.atu.checar(true);
        await new Promise((r) => setTimeout(r, 300));
        return { toast: document.getElementById("cfToast").textContent, caixa: !!document.getElementById("atuBox"), url: info && info.url, v: info && info.v };
      });
      const ok = caixa ? r.caixa && /\.apk$/.test(r.url || "") && (rels[0].assets.length < 2 || /atualiza/i.test(r.url)) : !r.caixa && (!toastEsp || toastEsp.test(r.toast));
      check(ok, "atualização — " + nome + ": " + (caixa ? "mostra a versão " + r.v + " e baixa o arquivo de atualização" : "'" + r.toast + "'"), r);
    }
    /* 25: download interrompido não abre a instalação */
    const inter = await p.evaluate(() => {
      let instalou = 0; CFApp.instalarAtualizacao = () => { instalou++; return "ok"; }; CFApp.baixarAtualizacao = () => "ok"; CFApp.atualizacaoBaixada = () => "";
      CF.atu._mostrar({ v: "5.4.0", nome: "Pesca CF 5.4.0", novidades: [], url: "https://github.com/mateuspulidodeveloper-svg/casal-Firmino-/releases/download/v5.4.0/PescaCF-atualizacao.apk", tam: 11e6 });
      document.querySelector("#atuBox [data-atu=baixar]").click();
      CF.atu.prog(40, 4e6);
      CF.atu.baixou("err:download incompleto (4000000 de 11000000 bytes)");
      const bt = document.querySelector("#atuBox [data-atu]");
      return { instalou, toast: document.getElementById("cfToast").textContent, bt: bt && !bt.disabled, txt: bt && bt.textContent };
    });
    check(inter.instalou === 0 && /não deu certo/i.test(inter.toast) && inter.bt, "download cortado no meio: não abre a instalação, avisa e deixa tentar de novo", inter);
    const javaOk = fs.readFileSync(path.join(RAIZ, "android", "onCreate.java"), "utf8");
    check(/lido != tot/.test(javaOk) && /assinatura diferente/.test(javaOk) && /versão igual ou mais antiga/.test(javaOk) && /arquivo incompleto/.test(javaOk), "no Android, o arquivo baixado é conferido: tamanho completo, mesmo app, versão maior e mesma assinatura");
    check(/startsWith\("https:\/\/github\.com\/mateuspulidodeveloper-svg\/casal-Firmino-\/releases\/"\)/.test(javaOk), "o app só baixa atualização do próprio repositório");
    check(!p.__erros.length, "sem erro de JavaScript na atualização", p.__erros);
    await p.close();
  }

  /* =================== 6. telas, voltar, letra grande e acessibilidade =================== */
  if (quer("telas")) {
    console.log("\n== 6. Telas ==");
    let p = await abre({});
    await semeia(p, 6, false);
    /* 29: botão voltar do Android */
    const voltar = await p.evaluate(async () => {
      const dorme = (ms) => new Promise((r) => setTimeout(r, ms)), ruins = [];
      const tela = () => { const v = document.querySelector("[id^=screen-].active, [id^=screen-].show, [id^=screen-]:not([hidden]):not(.off)"); return v ? v.id : ""; };
      for (const t of ["diario", "peixes", "mapa", "nos", "ajustes"]) { CF.go(t); await dorme(250); let n = 0; while (!document.getElementById("screen-home").offsetParent && n < 4) { if (!window.__cfBack()) break; n++; await dorme(250); } if (!document.getElementById("screen-home").offsetParent) ruins.push("tela " + t + " não volta para Hoje"); }
      const r0 = window.__cfBack(); if (r0) ruins.push("na tela Hoje o voltar deveria sair do app");
      const sheets = Array.from(document.querySelectorAll(".cfs[id^=sheet]")).map((e) => e.id);
      for (const id of sheets) {
        try { CF._debug.abreFolha(id); } catch (e) { continue; }
        await dorme(60);
        const r = window.__cfBack(); await dorme(60);
        if (!r || document.getElementById(id).classList.contains("show")) ruins.push("folha " + id + " não fecha com voltar");
        while (CF._debug.pilha().length) CF._debug.fechaFolha();
      }
      /* janelas por cima */
      const casos = [
        ["atualização", () => CF.atu._mostrar({ v: "9.9.9", nome: "Pesca CF 9.9.9", novidades: [], url: "", tam: 0 }), () => document.getElementById("atuBox")],
        ["QR do app", () => CF.qrApp(), () => document.getElementById("qrApp")],
        ["menu Mais", () => CF.gestos.abrirMais(), () => document.querySelector("#sheetMais.show")],
        ["busca", () => CF.gestos.abrirBusca(), () => document.querySelector("#sheetBusca.show")],
        ["semana", () => CF.semana.entrar(), () => { const e = document.getElementById("semanaView"); return e && e.offsetParent && !e.hidden && e.classList.contains("on") ? e : null; }],
        ["ajuda", () => CF.ajuda.central(), () => document.querySelector("#sheetAjuda.show, #cfAjuda.show, #cfAjuda")],
        ["menu do cabeçalho", () => { const b = document.querySelector("#hdrMais, .hdr-mais"); if (b) b.click(); }, () => document.getElementById("hdrMenu")],
      ];
      for (const [nome, abre, aberto] of casos) {
        CF.go("home"); await dorme(150);
        try { abre(); } catch (e) { ruins.push(nome + ": não abriu (" + e.message + ")"); continue; }
        await dorme(350);
        if (!aberto()) continue;
        const r = window.__cfBack(); await dorme(350);
        if (!r || aberto()) ruins.push(nome + ": voltar não fecha");
        const x = aberto(); if (x && x.remove && x.id !== "semanaView") x.remove();
        while (CF._debug.pilha().length) CF._debug.fechaFolha();
        try { CF.semana.sair(); } catch (e) {}
      }
      return { ruins, sheets: sheets.length };
    });
    check(!voltar.ruins.length, "voltar do Android: 5 telas, " + voltar.sheets + " folhas e as janelas por cima fecham na ordem certa", voltar.ruins);

    /* 31: botões só com ícone têm nome para o leitor de tela */
    const semNome = await p.evaluate(async () => {
      const out = [];
      for (const t of ["home", "diario", "peixes", "mapa", "nos", "ajustes"]) {
        CF.go(t); await new Promise((r) => setTimeout(r, 1000));
        document.querySelectorAll("button, [role=button], a").forEach((b) => {
          if (!b.offsetParent) return;
          const nome = (b.getAttribute("aria-label") || b.getAttribute("title") || b.textContent || "").trim();
          if (!nome && !b.getAttribute("aria-labelledby")) out.push(t + ": " + (b.id ? "#" + b.id : "") + (b.className ? "." + String(b.className).split(" ")[0] : "") + " " + b.outerHTML.slice(0, 80));
        });
      }
      return Array.from(new Set(out));
    });
    check(!semNome.length, "todo botão só com ícone tem nome para o leitor de tela", process.env.TUDO ? semNome : semNome.slice(0, 12));

    /* 28: gestos não disparam dentro do mapa, das listas que rolam de lado e da barra de horas */
    await p.close();
    p = await abre({ toque: true });
    const gestos = await p.evaluate(async () => {
      const dorme = (ms) => new Promise((r) => setTimeout(r, ms)), out = [];
      const arrasta = async (el, dx, dy) => {
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 30);
        const t = (xx, yy) => new Touch({ identifier: 1, target: el, clientX: xx, clientY: yy });
        el.dispatchEvent(new TouchEvent("touchstart", { touches: [t(x, y)], changedTouches: [t(x, y)], bubbles: true, cancelable: true }));
        for (let i = 1; i <= 8; i++) { el.dispatchEvent(new TouchEvent("touchmove", { touches: [t(x + dx * i / 8, y + dy * i / 8)], changedTouches: [t(x + dx * i / 8, y + dy * i / 8)], bubbles: true, cancelable: true })); await dorme(12); }
        el.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [t(x + dx, y + dy)], bubbles: true, cancelable: true }));
        await dorme(450);
      };
      const tela = () => ["home", "diario", "peixes", "mapa", "nos", "ajustes"].filter((t) => { const e = document.getElementById("screen-" + t); return e && e.offsetParent; })[0];
      CF.go("home"); await dorme(400);
      for (const sel of ["#timeSlider, #timeBar, .time-slider, .ts-wrap", "#daySelector", ".hoje-scroll, .h-scroll, .chips-scroll"]) {
        const el = document.querySelector(sel); if (!el || !el.offsetParent) continue;
        const dia = CFPrev.state.selectedDay;
        await arrasta(el, -220, 0);
        if (tela() !== "home") out.push("arrastar em " + sel + " trocou de tela"), CF.go("home"), await dorme(300);
        if (sel === "#daySelector" && CFPrev.state.selectedDay !== dia && CFPrev.state.selectedDay !== dia + 1) out.push("arrastar a fila de dias pulou dias");
      }
      CF.go("mapa"); await dorme(800);
      const mapa = document.querySelector("#screen-mapa .leaflet-container, #map, #mapa");
      if (mapa) { await arrasta(mapa, -250, 0); if (tela() !== "mapa") out.push("arrastar o mapa trocou de tela"); await arrasta(mapa, 0, 220); if (document.getElementById("gsPuxa") && document.getElementById("gsPuxa").classList.contains("on")) out.push("puxar no mapa ativou atualizar"); }
      return out;
    });
    check(!gestos.length, "gestos não atrapalham: arrastar no mapa, na fila de dias e na barra de horas não troca de tela", gestos);
    await p.close();

    /* 30: letra grande do celular (130% e 200%) e sol forte */
    for (const z of [1.3, 2]) {
      p = await abre({ tela: { width: 390, height: 844 } });
      const r = await p.evaluate(async (z) => {
        document.documentElement.style.fontSize = (16 * z) + "px"; document.body.style.zoom = String(z > 1.5 ? 1.25 : 1); document.documentElement.style.setProperty("--fs-escala", z);
        try { localStorage.setItem("cf_ui", JSON.stringify({ texto: z > 1.5 ? "g" : "m" })); } catch (e) {}
        const out = [];
        for (const t of ["home", "diario", "peixes", "nos", "ajustes"]) {
          CF.go(t); await new Promise((r) => setTimeout(r, 300));
          const sc = document.getElementById("screen-" + t), W = document.documentElement.clientWidth;
          window.dispatchEvent(new Event("resize")); await new Promise((r) => setTimeout(r, 50));
          const br = document.querySelector("#header .brand-linha .brand"); if (br && br.scrollWidth > br.clientWidth + 1) out.push("cabeçalho: nome do app cortado");
          if (sc.scrollWidth > sc.clientWidth + 4) out.push(t + ": rola de lado (" + sc.scrollWidth + " > " + sc.clientWidth + ")");
          sc.querySelectorAll("button, .chip, h1, h2, h3, b").forEach((e) => { if (!e.offsetParent) return; const b = e.getBoundingClientRect(); if (b.right > W + 6 && !e.closest("[style*=overflow], .h-scroll, #daySelector, .chips, .st-chips, .pchips, .scroll-x")) { let pai = e.parentElement, rola = false; while (pai && pai !== sc) { const cs = getComputedStyle(pai); if (/auto|scroll|hidden/.test(cs.overflowX)) { rola = true; break; } pai = pai.parentElement; } if (!rola) out.push(t + ": '" + (e.innerText || "").trim().slice(0, 25) + "' sai da tela"); } });
        }
        return Array.from(new Set(out)).slice(0, 10);
      }, z);
      if (process.env.FOTOS_DIR) for (const t of ["peixes", "ajustes"]) { await p.evaluate((t) => CF.go(t), t); await p.waitForTimeout(400); await p.screenshot({ path: path.join(process.env.FOTOS_DIR, "letra" + Math.round(z * 100) + "-" + t + ".png") }); }
      check(!r.length, "letra do celular em " + Math.round(z * 100) + "%: nada sai da tela", r);
      await p.close();
    }
    p = await abre({});
    const sol = await p.evaluate(async () => { try { CF.gestos.trocaSol(true); } catch (e) { return "erro " + e.message; } await new Promise((r) => setTimeout(r, 300)); const on = document.documentElement.classList.contains("sol-forte"); CF.gestos.trocaSol(false); return on; });
    check(sol === true, "modo sol forte liga e desliga", sol);
    check(!p.__erros.length, "sem erro de JavaScript nas telas", p.__erros.slice(0, 5));
    await p.close();

    /* 27: fotos das telas em 4 tamanhos (para olhar) */
    const pasta = process.env.FOTOS_DIR;
    if (pasta) {
      fs.mkdirSync(pasta, { recursive: true });
      for (const [nome, tela] of [["pequeno", { width: 320, height: 640 }], ["medio", { width: 390, height: 844 }], ["grande", { width: 430, height: 932 }], ["tablet", { width: 800, height: 1280 }], ["deitado", { width: 844, height: 390 }]]) {
        const q = await abre({ tela });
        await semeia(q, 6, false);
        for (const t of ["home", "diario", "peixes", "nos"]) { await q.evaluate((t) => CF.go(t), t); await q.waitForTimeout(700); await q.screenshot({ path: path.join(pasta, nome + "-" + t + ".png") }); }
        const larg = await q.evaluate(() => ["home", "diario", "peixes", "nos"].map((t) => { CF.go(t); const e = document.getElementById("screen-" + t); return e.scrollWidth - e.clientWidth; }));
        check(larg.every((x) => x <= 4), "tela " + nome + " (" + tela.width + "x" + tela.height + "): nenhuma tela rola de lado", larg);
        await q.close();
      }
    }
  }

  /* =================== 7. desempenho =================== */
  if (quer("desempenho")) {
    console.log("\n== 7. Desempenho ==");
    const p = await abre({});
    const cdp = await p.context().newCDPSession(p);
    const memoria = async () => { await cdp.send("HeapProfiler.collectGarbage"); const r = await cdp.send("Runtime.getHeapUsage"); return r.usedSize / 1048576; };
    /* 33: 500 pescarias e 2000 fotos */
    const t0 = Date.now();
    await p.evaluate(async (FOTO) => {
      const PX = ["corvina", "pescada", "robalo", "tainha", "pampo", "betara", "parati", "baiacu", "sargo", "xerelete"], lista = [], fotos = [];
      for (let i = 0; i < 500; i++) {
        const ts = Date.now() - i * 43200000, f = [];
        for (let j = 0; j < 4; j++) { const id = "pf" + i + "_" + j; f.push(id); fotos.push({ id, data: FOTO, mini: FOTO }); }
        lista.push({ id: "big" + i, tipo: "pesca", ts, data: new Date(ts).toISOString().slice(0, 10), titulo: "Pescaria " + i, local: "Itaguá", fotos: f.slice(0, 2),
          capturas: [{ cid: "k" + i, esp: CFPeixes.porId[PX[i % 10]].nome, pid: PX[i % 10], qtd: 1 + (i % 4), peso: (i % 7) * 0.4, tam: 18 + (i % 40), fotos: f.slice(2) }], alterado: ts, dev: "dvA" });
      }
      for (let i = 0; i < fotos.length; i += 100) await Promise.all(fotos.slice(i, i + 100).map((f) => CF._debug.fotoPut(f)));
      await CF._debug.putRegs(lista);
    }, FOTO);
    const tGrava = Date.now() - t0;
    const tempos = await p.evaluate(async () => {
      const dorme = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
      for (const t of ["diario", "peixes", "nos", "home", "mapa"]) { const a = performance.now(); CF.go(t); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); out[t] = Math.round(performance.now() - a); await dorme(300); }
      return out;
    });
    check(Object.values(tempos).every((ms) => ms < 1500), "500 pescarias e 2000 fotos: cada tela abre em menos de 1,5 s " + JSON.stringify(tempos) + " (gravar tudo levou " + Math.round(tGrava / 1000) + " s)", tempos);
    const rolagem = await p.evaluate(async () => {
      CF.go("diario"); await new Promise((r) => setTimeout(r, 500));
      const sc = document.getElementById("screen-diario"), cards = document.querySelectorAll("#diaryList [data-id], #diaryList .cf-card, #diaryList > div > *").length; let longos = 0, ult = performance.now();
      for (let i = 0; i < 60; i++) { sc.scrollTop += 400; await new Promise((r) => requestAnimationFrame(r)); const t = performance.now(); if (t - ult > 120) longos++; ult = t; }
      return { cards, longos, desceu: sc.scrollTop };
    });
    check(rolagem.longos <= 6 && rolagem.cards > 5 && rolagem.desceu > 1000, "diário com 500 pescarias rola sem travar (" + rolagem.longos + " quadros lentos em 60, " + rolagem.cards + " cartões montados)", rolagem);
    /* 34: 20 posts seguidos sem a memória disparar */
    const m0 = await memoria();
    await p.evaluate(async () => { const tipos = ["sabia", "conheca", "quiz", "mito", "mar", "semana", "trofeu", "pescaria", "recorde", "album"].filter((k) => CF.stories.M[k]); for (let i = 0; i < 20; i++) { const k = tipos[i % tipos.length]; try { await CF.stories.gerar(k, CF.stories.sortear ? (CF.stories.sortear(k) || {}) : {}); } catch (e) {} } });
    const m1 = await memoria();
    check(m1 - m0 < 60, "20 posts seguidos: memória sobe " + (m1 - m0).toFixed(1) + " MB (limite 60 MB)", { antes: m0.toFixed(1), depois: m1.toFixed(1) });
    /* 35: uma "hora" de uso (relógio acelerado): trocar telas, abrir folhas, ao vivo */
    const m2 = await memoria();
    await p.evaluate(async () => {
      const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 120; i++) { CF.go(["home", "diario", "peixes", "nos", "mapa"][i % 5]); if (i % 10 === 0) { try { CF.openPeixe("corvina"); } catch (e) {} await dorme(30); CF._debug.fechaFolha(); } await dorme(25); }
    });
    const m3 = await memoria();
    const nos = await p.evaluate(() => document.getElementsByTagName("*").length);
    check(m3 - m2 < 25, "120 trocas de tela e folhas: memória sobe " + (m3 - m2).toFixed(1) + " MB (limite 25 MB), " + nos + " elementos na página", { antes: m2.toFixed(1), depois: m3.toFixed(1) });
    check(!p.__erros.length, "sem erro de JavaScript no teste de desempenho", p.__erros.slice(0, 5));
    await p.close();
  }

  /* =================== 8. privacidade e repositório =================== */
  if (quer("privacidade")) {
    console.log("\n== 8. Privacidade ==");
    /* 42: só servidores conhecidos e nenhum dado pessoal saindo */
    const pedidos = [];
    const p = await abre({});
    p.on("request", (q) => { if (!/127\.0\.0\.1/.test(q.url())) pedidos.push({ url: q.url(), corpo: q.postData() || "" }); });
    await semeia(p, 5, false);
    await p.evaluate(async () => { const C = CF._debug.cfg; C.dono = "Stefani"; for (const t of ["home", "diario", "peixes", "mapa", "nos", "ajustes"]) { CF.go(t); await new Promise((r) => setTimeout(r, 900)); } try { CFPrev.setPlace(-23.4335127, -45.0712388, "Onde estou"); await CFPrev.refresh(); } catch (e) {} try { await CF.atu.checar(true); } catch (e) {} });
    await p.waitForTimeout(2500);
    const PERMITIDOS = /^(api\.open-meteo\.com|marine-api\.open-meteo\.com|archive-api\.open-meteo\.com|historical-forecast-api\.open-meteo\.com|air-quality-api\.open-meteo\.com|api\.github\.com|github\.com|[a-z]\.tile\.openstreetmap\.org|tile\.openstreetmap\.org|server\.arcgisonline\.com|services\.arcgisonline\.com|gibs\.earthdata\.nasa\.gov|[a-z0-9.-]*basemaps\.cartocdn\.com|[a-z0-9-]+\.(streamtheworld|stream|radio)[a-z0-9.-]*|[a-z0-9.-]*costaazul[a-z0-9.-]*|overpass-api\.de)$/;
    const hostsVistos = Array.from(new Set(pedidos.map((q) => new URL(q.url).host))).concat(Object.keys(hosts)).filter((h, i, a) => a.indexOf(h) === i);
    const estranhos = hostsVistos.filter((h) => !PERMITIDOS.test(h));
    check(!estranhos.length, "o app só fala com servidores conhecidos: " + hostsVistos.join(", "), estranhos);
    const pessoais = pedidos.filter((q) => { const u = decodeURIComponent(q.url).replace("mateuspulidodeveloper-svg/casal-Firmino-", ""); return /Stefani|Fernando|firmino|Pescaria \d|Itagu|dvA|cf_dev/i.test(u + q.corpo) || /-23\.433[0-9]|-45\.071[0-9]/.test(u); });
    check(!pessoais.length, "nenhum nome, registro, aparelho ou ponto exato vai na internet", pessoais.slice(0, 3).map((q) => q.url.slice(0, 160)));
    check(!pedidos.some((q) => q.corpo && q.corpo.length > 0), "o app não manda nada para servidor (só pede previsão e versão)", pedidos.filter((q) => q.corpo).map((q) => q.url).slice(0, 3));
    await p.close();

    /* 43: repositório sem fotos do casal, sem chaves e sem arquivos soltos na raiz */
    const { execSync } = require("child_process");
    const arqs = execSync("git ls-files", { cwd: RAIZ }).toString().trim().split("\n");
    /* index.html leva o site para docs/ e Index.html foi criado pelo dono pelo GitHub: ficam (avisado no relatório) */
    const raiz = arqs.filter((a) => a.indexOf("/") < 0 && !/^(README\.md|LICENSE|\.gitignore|\.gitattributes|index\.html|Index\.html)$/.test(a));
    check(!raiz.length, "nenhum arquivo solto na raiz do repositório", raiz);
    const chaves = arqs.filter((a) => /\.(jks|keystore|p12|pem|key|pk8)$|google-services\.json|\.env$|local\.properties$/i.test(a));
    check(!chaves.length, "nenhuma chave de assinatura ou senha no repositório", chaves);
    const fotosCasal = arqs.filter((a) => /(stefani|fernando|casal[-_ ]?foto|nos[-_]dois|selfie)[^/]*\.(jpe?g|png|webp|heic)$/i.test(a));
    check(!fotosCasal.length, "nenhuma foto do casal no repositório", fotosCasal);
    let segredos = "";
    try { segredos = execSync("git grep -nIE '(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN (RSA |EC )?PRIVATE KEY|storePassword|keyPassword)' -- . ':!tests/conf_test.js' || true", { cwd: RAIZ }).toString().trim(); } catch (e) {}
    check(!segredos, "nenhum token ou senha escrito no código", segredos.split("\n").slice(0, 3));
    const ia = (() => { try { return execSync("git grep -nIiE '(gerado por (ia|intelig)|chatgpt|openai|anthropic|claude\\.ai|copilot)' -- app docs/index.html docs/termos.html android || true", { cwd: RAIZ }).toString().trim(); } catch (e) { return ""; } })();
    check(!ia, "nenhuma menção a IA no app e no site", ia.split("\n").slice(0, 3));
    const rastreio = (() => { try { return execSync("git grep -nIE 'instagram\\.com/[^\"\\x27 ]*\\?(igsh|igshid|utm_)' -- app docs || true", { cwd: RAIZ }).toString().trim(); } catch (e) { return ""; } })();
    check(!rastreio, "links do Instagram sem rastreio", rastreio.split("\n").slice(0, 3));
  }

  console.log("\n== Resultado: " + oks + " OK, " + falhas + " FALHA ==");
  if (achados.length) console.log("Falhas:\n- " + achados.join("\n- "));
  await browser.close(); srv.close();
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
