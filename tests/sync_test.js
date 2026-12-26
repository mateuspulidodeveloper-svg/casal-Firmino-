/* Teste de ponta a ponta: dois "celulares" (duas páginas) com uma ponte CFApp falsa que liga os dois
   como se fosse o Bluetooth/Wi-Fi. Cada um registra coisas; quando ficam "perto", os dados se igualam.
   Uso: node tests/sync_test.js   (precisa de dist/casal-firmino.html gerado por tools/build.py) */
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const HTML = fs.readFileSync(path.join(__dirname, "..", "dist", "casal-firmino.html"));
const SHOTS = process.env.SHOTS || "";

function fakeBridge(meu) {
  /* roda dentro da página: imita a ponte Android e manda tudo para o "rádio" do teste */
  window.__radio = [];
  window.CFApp = {
    versao: () => "1",
    syncLigar: (g, id, nome) => { window.__me = { g, id, nome }; window.__radio.push(["ligar", id]); return JSON.stringify({ bt: "ok", wifi: "ok" }); },
    syncBt: () => "ok",
    syncDesligar: () => {},
    syncFundo: () => "ok",
    syncConectar: (outro, via) => window.__radio.push(["conectar", outro, via]),
    syncConectarIp: () => {},
    syncEnviar: (con, txt) => window.__radio.push(["enviar", con, txt]),
    syncFechar: (con) => window.__radio.push(["fechar", con]),
    syncDiag: () => JSON.stringify({ bt: true, perm: true, local: true, ips: "192.168.0.9" }),
    servicoFundo: () => "ok", bateriaLivre: () => true, notificar: () => "ok", vibrar: () => {},
    saveFile: (n, m, b) => { window.__saved = { n, b }; return "ok:Downloads/" + n + "|content://x"; },
    share: () => "ok", shareText: (t) => { window.__shared = t; },
    compartilharFotos: (j) => { window.__fotos = JSON.parse(j); return "ok:" + window.__fotos.fotos.length; }, salvarGaleria: () => "ok:1", abrirMapa: () => {}, ajuste: () => {},
  };
}

async function fechaCel(P){ if (await P.$("#albPack.show")) await P.click("#albPack [data-pk='x']").catch(() => {}); if (await P.$("#cfCelebra.show")) await P.click("#cfCelebra").catch(() => {}); await P.waitForTimeout(350); }
(async () => {
  const srv = http.createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(HTML); }).listen(0);
  const url = "http://127.0.0.1:" + srv.address().port + "/";
  const browser = await chromium.launch();
  const errs = [];
  async function phone(nome) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: SHOTS ? 2 : 1, geolocation: { latitude: -23.45, longitude: -45.06 }, permissions: ["geolocation"] });
    await ctx.addInitScript(fakeBridge);
    await ctx.addInitScript(() => { window.__semTour = true; window.__semTermos = 1; });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push(nome + ": " + e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::|CORS policy/.test(m.text())) errs.push(nome + " console: " + m.text()); });
    await p.goto(url);
    await p.waitForTimeout(800);
    return p;
  }
  const A = await phone("Stefani"), B = await phone("Fernando");
  const detalhes = async (X) => { if (!(await X.$eval("#fMais", (e) => e.open))) await X.click("#fMais summary"); };
  let ok = true;
  const check = (c, msg) => { console.log((c ? "OK   " : "FALHA") + " " + msg); if (!c) ok = false; };

  // boas-vindas: escolher o dono do celular
  check(await A.isVisible("#cfWelcome"), "tela de boas-vindas aparece");
  check(await A.evaluate(() => !/Stefani|Fernando/.test(document.getElementById("cfWelcome").textContent)), "boas-vindas neutra (sem nomes do casal)");
  const perfil = async (X, eu, par) => {
    await X.click("#welcomeOwner [data-pmodo='casal']");
    await X.fill("#pfEu_w", eu); await X.fill("#pfPar_w", par); await X.fill("#pfCod_w", "TESTE1");
    await X.click("#welcomeOwner [data-pok]");
  };
  await perfil(A, "Stefani", "Fernando");
  await perfil(B, "Fernando", "Stefani");
  check(!(await A.isVisible("#cfWelcome")), "boas-vindas some depois de preencher o perfil (casal, com código da dupla)");

  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8DwnwEJMDIwMDAwAAAeAgP/0Q3qkAAAAABJRU5ErkJggg==", "base64");
  // Stefani registra uma pescaria pelo formulário
  await A.click("#navAdd");
  await A.waitForTimeout(400);
  check(await A.isVisible("#fAddCatch") && !(await A.isVisible("#fTitulo")), "formulário abre direto nos peixes (detalhes recolhidos)");
  await detalhes(A);
  await A.fill("#fTitulo", "Pescaria na Praia Vermelha");
  await A.fill("#fLocal", "Praia Vermelha");
  await A.click("#fLocGps");
  await A.waitForTimeout(500);
  await A.click("#fAddCatch");
  await A.waitForTimeout(300);
  check((await A.$$("#cEspChips [data-pid]")).length >= 38, "seletor mostra os peixes da biblioteca com desenho");
  await A.fill("#cEsp", "corv"); await A.waitForTimeout(100);
  check((await A.$$("#cEspChips [data-pid]")).length === 1, "busca filtra os peixes (corv -> Corvina)");
  await A.click("#cEspChips [data-pid='corvina']");
  check(((await A.textContent("#cEspSel")) || "").includes("Corvina"), "tocar no peixe escolhe a espécie");
  await A.fill("#cQtd", "3");
  await A.fill("#cPeso", "2.4");
  await A.click("#cQuem [data-quem='Stefani']");
  await A.fill("#cIsca", "Camarão");
  await A.setInputFiles("#cFotoInput", { name: "peixe.png", mimeType: "image/png", buffer: png });
  await A.waitForTimeout(800);
  check((await A.$$("#cFotos [data-fid]")).length === 1, "foto adicionada ao peixe");
  await A.click("#cSave");
  await A.waitForTimeout(200);
  check((await A.$$("#fCapturas .catch")).length === 1, "peixe aparece na lista do registro");
  await A.click("#fCapturas .catch");
  await A.waitForTimeout(300);
  check((await A.inputValue("#cQtd")) === "3" && (await A.$$("#cFotos [data-fid]")).length === 1, "editar peixe traz quantidade e foto");
  await A.click("#cMais");
  await A.click("#cSave");
  await A.waitForTimeout(200);
  await A.click("#fClima [data-cli='sol']");
  await A.fill("#fHoraFim", "23:30");
  await A.click("#fFav");
  await A.click("#fNota [data-nota='4']");
  await A.setInputFiles("#fFotoInput", { name: "f.png", mimeType: "image/png", buffer: png });
  await A.waitForTimeout(800);
  check((await A.$$("#fFotos [data-fid]")).length === 1, "foto adicionada ao registro");
  const videoBuf = require("fs").readFileSync(require("path").join(__dirname, "video.webm"));
  await A.setInputFiles("#fFotoInput", { name: "momento.webm", mimeType: "video/webm", buffer: videoBuf });
  for (let i = 0; i < 30 && (await A.$$("#fFotos .is-vid")).length < 1; i++) await A.waitForTimeout(200);
  check((await A.$$("#fFotos .is-vid")).length === 1, "vídeo do momento adicionado (com selo de vídeo)");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/form.png" });
  await A.click("#fSave");
  await A.waitForTimeout(500);
  check(await A.isVisible("#albPack.show") || await A.isVisible("#cfCelebra.show"), "pacote de figurinhas (ou comemoração) ao salvar pescaria com peixe");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/comemora.png" });
  await fechaCel(A);

  // Fernando registra um momento em família, com pessoa nova
  await B.click("#navAdd");
  await B.waitForTimeout(400);
  await detalhes(B);
  await B.fill("#fTitulo", "Pescaria no píer do Itaguá");
  check(!(await B.$("#fTipo")), "não há mais opções de família/passeio: só pescaria");
  await B.click("#fAddCatch"); await B.waitForTimeout(300);
  await B.fill("#cEsp", "peixe-rei do Itaguá");
  await B.waitForTimeout(100);
  await B.click("#cSave"); await B.waitForTimeout(200);
  check(((await B.textContent("#fCapturas")) || "").includes("Peixe-rei do Itaguá"), "nome de peixe escrito à mão é aceito");
  await B.click("#fAddPes"); await B.waitForTimeout(300);
  check(await B.isVisible("#sheetPessoa.show"), "adicionar pessoa abre o cadastro (nome, apelido e foto)");
  await B.fill("#psNome", "Vó Maria"); await B.fill("#psApelido", "Vovó");
  await B.setInputFiles("#psInput", { name: "vo.png", mimeType: "image/png", buffer: png });
  for (let i = 0; i < 20 && !(await B.$("#psBody .ps-foto.has")); i++) await B.waitForTimeout(150);
  await B.click("#psSave"); await B.waitForTimeout(400);
  check(((await B.textContent("#fPessoas")) || "").includes("Vovó") && !!(await B.$("#fPessoas .av-foto")), "pessoa nova entra na pescaria com apelido e miniatura da foto");
  await B.click("#fSave");
  await B.waitForTimeout(500);
  await B.waitForTimeout(3500);
  for (let i = 0; i < 5 && (await B.$("#cqFesta")); i++) { await B.click("#cqFesta [data-cqf=x]"); await B.waitForTimeout(400); }
  await B.evaluate(() => CF._debug.save({ id: "pteste", tipo: "ponto", titulo: "Pedra do robalo", spTipo: "costao", peixes: "robalo", obs: "Melhor na vazante", lat: -23.46, lon: -45.05, ts: Date.now() }));
  await B.click("#navAdd"); await B.waitForTimeout(300);
  await detalhes(B);
  await B.fill("#fTitulo", "Rascunho de teste");
  await B.waitForTimeout(500);
  await B.evaluate(() => window.__cfBack());
  await B.click("#navAdd"); await B.waitForTimeout(300);
  check(await B.isVisible("#cfConfirm.show"), "pergunta se quer continuar o rascunho");
  await B.click("#cfConfirmYes"); await B.waitForTimeout(300); await detalhes(B);
  check((await B.inputValue("#fTitulo")) === "Rascunho de teste", "rascunho recuperado");
  await B.evaluate(() => window.__cfBack());
  await B.click("#navAdd"); await B.waitForTimeout(300);
  await B.click("#cfConfirmNo"); await B.waitForTimeout(300); await detalhes(B);
  check((await B.inputValue("#fTitulo")) === "", "começar novo descarta o rascunho");
  await B.evaluate(() => window.__cfBack());

  const count = (p) => p.evaluate(() => Object.values(CF._debug.regs()).filter((r) => !r.apagado && r.tipo === "pesca").length);
  check((await count(A)) === 1 && (await count(B)) === 1, "cada celular tem só o seu registro antes de se encontrarem");

  // ---- "rádio": liga os dois celulares ----
  const pages = { A, B };
  const ids = { A: await A.evaluate(() => window.__me.id), B: await B.evaluate(() => window.__me.id) };
  const links = {}; // con -> {p: outra página, con: id lá}
  let seq = 0, trafego = 0;
  async function pump() {
    for (const k of ["A", "B"]) {
      const p = pages[k], o = k === "A" ? "B" : "A";
      const msgs = await p.evaluate(() => window.__radio.splice(0));
      for (const m of msgs) {
        if (m[0] === "conectar") {
          const c1 = "w" + ++seq, c2 = "w" + ++seq;
          links[k + c1] = { k: o, con: c2 }; links[o + c2] = { k, con: c1 };
          await pages[o].evaluate(([c]) => CF.Sync._conectou(c, "servidor", "", "wifi"), [c2]);
          await p.evaluate(([c, outro]) => CF.Sync._conectou(c, "cliente", outro, "wifi"), [c1, m[1]]);
        } else if (m[0] === "enviar") {
          const l = links[k + m[1]]; if (!l) continue;
          trafego += m[2].length;
          await pages[l.k].evaluate(([c, t]) => CF.Sync._quadro(c, t), [l.con, m[2]]);
        } else if (m[0] === "fechar") {
          const l = links[k + m[1]]; if (!l) continue;
          delete links[k + m[1]]; delete links[l.k + l.con];
          await p.evaluate(([c]) => CF.Sync._fechou(c, ""), [m[1]]);
          await pages[l.k].evaluate(([c]) => CF.Sync._fechou(c, ""), [l.con]);
        }
      }
    }
  }
  // os dois se "veem"
  await A.evaluate(([id]) => CF.Sync._visto(id, "wifi", "192.168.0.20"), [ids.B]);
  await B.evaluate(([id]) => CF.Sync._visto(id, "wifi", "192.168.0.10"), [ids.A]);
  for (let i = 0; i < 40; i++) {
    await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick());
    await pump(); await A.waitForTimeout(100);
    if ((await count(A)) === 2 && (await count(B)) === 2 && Object.keys(links).length === 0) break;
  }
  check((await count(A)) === 2 && (await count(B)) === 2, "depois do encontro os dois têm os 2 registros");
  const fotoB = await B.evaluate(async () => { const r = Object.values(CF._debug.regs()).find((x) => x.titulo === "Pescaria na Praia Vermelha"); return r && r.fotos.length + "/" + r.capturas[0].fotos.length + "/" + r.capturas[0].qtd; });
  check(fotoB === "2/1/4", "pescaria chegou no Fernando com foto e vídeo do dia, foto do peixe e 4 corvinas");
  const fotosB = await B.evaluate(() => new Promise((res) => { const q = indexedDB.open("casalfirmino"); q.onsuccess = () => { const r = q.result.transaction("fotos").objectStore("fotos").count(); r.onsuccess = () => res(r.result); }; }));
  check(fotosB === 4, "foto do dia, vídeo, foto do peixe e foto de perfil da Vó Maria estão gravados no Fernando");
  check(await A.evaluate(() => !!CF._debug.regs()["pteste"]), "ponto salvo do Fernando chegou na Stefani");
  check(trafego > 0, "dados trafegaram pelo rádio (" + trafego + " caracteres)");
  check(Object.keys(links).length === 0, "conexão fechada ao terminar");

  // edição + exclusão viajam também
  await B.evaluate(async () => { const r = Object.values(CF._debug.regs()).find((x) => x.titulo === "Pescaria na Praia Vermelha"); r.obs = "Fernando comentou: que dia!"; await CF._debug.save(r); });
  await A.evaluate(async () => { const r = Object.values(CF._debug.regs()).find((x) => x.titulo === "Pescaria no píer do Itaguá"); await CF._debug.save({ id: r.id, apagado: true, tipo: r.tipo, ts: r.ts, data: r.data }); });
  await A.evaluate(([id]) => CF.Sync._visto(id, "wifi", "x"), [ids.B]);
  await B.evaluate(([id]) => CF.Sync._visto(id, "wifi", "x"), [ids.A]);
  for (let i = 0; i < 40; i++) {
    await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick());
    await pump(); await A.waitForTimeout(100);
    const obsA = await A.evaluate(() => (Object.values(CF._debug.regs()).find((x) => x.titulo === "Pescaria na Praia Vermelha") || {}).obs);
    if (obsA && (await count(B)) === 1) break;
  }
  const obsA = await A.evaluate(() => (Object.values(CF._debug.regs()).find((x) => x.titulo === "Pescaria na Praia Vermelha") || {}).obs);
  check(obsA === "Fernando comentou: que dia!", "edição feita no Fernando chegou na Stefani");
  const vidB = async () => B.evaluate(() => new Promise((res) => { const q = indexedDB.open("casalfirmino"); q.onsuccess = () => { const r = q.result.transaction("fotos").objectStore("fotos").getAll(); r.onsuccess = () => { const v = r.result.find((f) => f.video && f.blob); res(v ? v.blob.size : 0); }; }; }));
  for (let i = 0; i < 40 && (await vidB()) !== videoBuf.length; i++) { await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick()); await pump(); await A.waitForTimeout(100); }
  check((await vidB()) === videoBuf.length, "vídeo chegou inteiro no outro celular pelo Wi-Fi (" + videoBuf.length + " bytes)");
  check((await count(B)) === 1, "registro apagado na Stefani sumiu do Fernando");

  // telas (fecha a comemoração de lugar desbloqueado, se aparecer)
  for (const P of [A, B]) for (let i = 0; i < 3 && (await P.$("#cqFesta")); i++) { await P.click("#cqFesta [data-cqf=x]"); await P.waitForTimeout(300); }
  await A.click("#cfNav [data-go='diario']");
  await A.waitForTimeout(400);
  check((await A.$$("#diaryList .rec")).length === 1, "diário lista o registro");
  await A.click("#diaryChips [data-df='fav']"); await A.waitForTimeout(200);
  check((await A.$$("#diaryList .rec")).length === 1, "filtro de favoritos mostra a pescaria favorita");
  await A.click("#diaryChips [data-df='todos']"); await A.waitForTimeout(200);
  if (SHOTS) await A.screenshot({ path: SHOTS + "/diario.png" });
  await A.click("#diaryList .rec");
  await A.waitForTimeout(700);
  check(await A.isVisible("#sheetView.show"), "detalhe do registro abre");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/detalhe.png" });
  await A.click("#vBody [data-va='share']");
  await A.waitForTimeout(1500);
  check(await A.isVisible("#shPrev img"), "cartão da pescaria montado");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/compartilhar.png" });
  await A.click("#shWhats"); await A.waitForTimeout(500);
  const env = await A.evaluate(() => window.__fotos);
  check(env && env.whatsapp === true && env.fotos.length === 3 && env.texto.includes("Corvina"), "WhatsApp recebe texto + cartão + 2 fotos");
  await A.evaluate(() => window.__cfBack());
  await A.click("#btnNos");
  await A.waitForTimeout(400);
  const nos = await A.textContent("#nosBody");
  check(nos.includes("Placar") && nos.includes("2,4 kg") && nos.includes("Mural"), "estatísticas mostram placar, recorde e mural das capturas");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/nos.png" });
  await A.click("#cfNav [data-go='mapa']");
  await A.waitForTimeout(1500);
  await A.evaluate(() => CF._debug.map.map.setView([-23.45, -45.06], 15));
  await A.waitForTimeout(400);
  check((await A.$$("#cfMap .mk")).length === 1 && (await A.$$("#cfMap .mk-spot")).length === 1, "mapa mostra a pescaria e o ponto salvo");
  await A.evaluate(() => CF._debug.map.map.setView([-23.45, -45.06], 9));
  await A.waitForTimeout(400);
  check((await A.$$("#cfMap .mk-cl")).length === 1, "de longe os marcadores se juntam num grupo");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/mapa-grupo.png" });
  await A.click("#mapCount"); await A.waitForTimeout(400);
  check((await A.$$("#mapList .place")).length === 2, "lista de lugares mostra 2 lugares");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/lugares.png" });
  await A.click("#mapList .place"); await A.waitForTimeout(500);
  check(await A.isVisible("#sheetPlaceInfo.show"), "abre a ficha do lugar");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/lugar.png" });
  await A.evaluate(() => window.__cfBack());
  await A.evaluate(() => CF._debug.map.map.setView([-23.45, -45.06], 13));
  await A.click("#mapLayers"); await A.waitForTimeout(200);
  if (SHOTS) await A.screenshot({ path: SHOTS + "/camadas.png" });
  await A.click("#mapLayMenu [data-lay='sat']"); await A.waitForTimeout(500);
  const sat = await A.evaluate(() => ({ cam: CF._debug.cfg.camada, img: [...document.querySelectorAll("#cfMap .leaflet-tile-pane img")].some((i) => /arcgisonline|^blob:/.test(i.src)) }));
  check(sat.cam === "sat" && sat.img, "modo satélite liga as imagens de satélite");
  const plano = await A.evaluate(() => { const p = CF._debug.offline.plano(-23.62, -23.28, -45.24, -44.74, 9, 14, -23.44, -45.07); return { total: p.lista.length, alto: p.lista.filter((t) => t.z >= 13).length }; });
  check(plano.alto <= 250 && plano.total > 150, "mapa de Ubatuba para baixar: " + plano.total + " partes (" + plano.alto + " em zoom alto, dentro do limite do OpenStreetMap)");
  await A.click("#mapLayers"); await A.click("#mapLayMenu [data-lay='mapa']");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/mapa.png" });
  await A.click("#btnAjustes");
  await A.waitForTimeout(300);
  await A.click("#btnBackup");
  await A.waitForTimeout(800);
  const saved = await A.evaluate(() => window.__saved);
  check(saved && saved.n.endsWith(".json"), "cópia de segurança salva");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/ajustes.png", fullPage: false });
  await A.evaluate(() => window.__cfBack());
  await A.evaluate(() => CF.go("home"));
  await A.waitForTimeout(300);
  if (SHOTS) await A.screenshot({ path: SHOTS + "/home.png" });

  const html = fs.readFileSync(path.join(__dirname, "..", "dist", "casal-firmino.html"), "utf8");
  const emo = html.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]|&#(1[2-9]\d{3}|9[6-9]\d{2}|10\d{3});/gu) || [];
  check(emo.length === 0, "nenhum emoji no app" + (emo.length ? ": " + emo.slice(0, 10).join(" ") : ""));
  // ---- coleção de peixes ----
  await A.evaluate(() => window.__cfBack && CF.go("home"));
  await A.click("#cfNav [data-go='peixes']"); await A.waitForTimeout(400);
  const col = await A.evaluate(() => ({ total: document.querySelectorAll("#pxGrid .pxc").length, abertos: document.querySelectorAll("#pxGrid .pxc:not(.lock)").length, corvina: !document.querySelector("#pxGrid [data-px='corvina']").classList.contains("lock") }));
  check(col.total >= 38 && col.abertos === 1 && col.corvina, "coleção: " + col.total + " peixes, corvina desbloqueada, os outros bloqueados");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/colecao.png" });
  await A.click("#pxGrid [data-px='corvina']"); await A.waitForTimeout(400);
  const ficha = await A.textContent("#pxBody");
  check(ficha.includes("Micropogonias furnieri") && ficha.includes("Na coleção") && ficha.includes("Pescados"), "ficha do peixe mostra nome científico, dicas e as estatísticas de vocês");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/ficha.png" });
  await A.click("#pxBody [data-pa='diario']"); await A.waitForTimeout(400);
  check((await A.$$("#diaryList .rec")).length === 1 && (await A.$$("#diaryFish button.on[data-fp='corvina']")).length === 1, "botão Pescarias abre o diário filtrado pela corvina");
  await A.click("#diaryView [data-dv='fotos']"); await A.waitForTimeout(400);
  const gal = await A.evaluate(() => [...document.querySelectorAll("#diaryList .gal-grid [data-gi] span")].map((x) => x.textContent));
  check(gal.length === 3 && gal[0] === "Corvina", "galeria filtrada mostra primeiro a foto da corvina e depois as do dia (" + gal.join(", ") + ")");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/galeria.png" });
  await A.click("#diaryView [data-dv='lista']"); await A.click("#diaryFish [data-fp='']");
  // ---- metas ----
  await A.click("#cfNav [data-go='peixes']"); await A.waitForTimeout(300);
  await A.click("#pxTabs [data-pt='metas']"); await A.waitForTimeout(300);
  await A.click("#btnNovaMeta"); await A.waitForTimeout(300);
  await A.click("#mtBody [data-mf2='k'][data-v='total']"); await A.waitForTimeout(100);
  await A.fill("#mtN", "4"); await A.dispatchEvent("#mtN", "change");
  await A.click("#mtSave"); await A.waitForTimeout(3500);
  const meta = await A.evaluate(() => { const m = Object.values(CF._debug.regs()).find((r) => r.tipo === "meta" && r.k === "total"); return m && { feita: !!m.feita, prog: CF._debug.meta().prog(m).txt }; });
  check(meta && meta.feita && meta.prog === "4/4", "meta '4 peixes' cumprida com as 4 corvinas (" + (meta && meta.prog) + ")");
  await A.click("#metasSug [data-sug]"); await A.waitForTimeout(300);
  check((await A.$$("#metasList .meta")).length === 2, "sugestão de meta vira meta com um toque");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/metas.png" });
  await fechaCel(A);
  // ---- Hoje ----
  await A.click("#cfNav [data-go='home']"); await A.waitForTimeout(400);
  const hoje = await A.textContent("#hojeCard");
  check(hoje.includes("Stefani") && hoje.includes("na coleção") && hoje.includes("REGISTRAR") && hoje.includes("COMEÇAR AGORA"), "tela Hoje mostra resumo, metas e botões de registrar e começar agora");
  // ---- pescaria em aberto (ao vivo) ----
  await A.click("#hojeComecar"); await A.waitForTimeout(500);
  check(await A.isVisible("#vivoCard .vivo"), "começar agora abre a pescaria ao vivo no Hoje");
  await A.click("#vivoCard [data-vivo='nota']"); await A.waitForTimeout(200);
  await A.fill("#cfConfirmInput", "Maré começou a encher"); await A.click("#cfConfirmYes"); await A.waitForTimeout(400);
  await A.click("#vivoCard [data-vivo='peixe']"); await A.waitForTimeout(400);
  await A.click("#cEspChips [data-pid='pampo']"); await A.click("#cSave"); await A.waitForTimeout(600);
  await fechaCel(A); await A.waitForTimeout(300);
  const vivoTxt = await A.textContent("#vivoCard");
  check(vivoTxt.includes("Maré começou a encher") && /1\s*peixe/.test(vivoTxt), "peixe e anotação entram na hora na pescaria em aberto");
  await A.setInputFiles("#vivoPaisInput", { name: "por-do-sol.png", mimeType: "image/png", buffer: png }); await A.waitForTimeout(900);
  const idVivo = await A.evaluate(() => Object.values(CF._debug.regs()).find((r) => r.aberta).id);
  await B.evaluate(([id]) => CF.Sync._visto(id, "wifi", "x"), [ids.A]); await A.evaluate(([id]) => CF.Sync._visto(id, "wifi", "x"), [ids.B]);
  for (let i = 0; i < 40; i++) { await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick()); await pump(); await A.waitForTimeout(100); if (await B.evaluate(([id]) => !!CF._debug.regs()[id], [idVivo])) break; }
  check(await B.evaluate(([id]) => { const r = CF._debug.regs()[id]; return !!(r && r.aberta && r.notas.length === 1); }, [idVivo]), "pescaria em aberto chegou no outro celular");
  check(await B.evaluate(([id]) => { const r = CF._debug.regs()[id]; return !!(r && (r.paisagem || []).length === 1); }, [idVivo]), "foto da paisagem do dia chegou no outro celular");
  /* os dois anotam ao mesmo tempo: as duas anotações ficam */
  await B.evaluate(async ([id]) => { const r = JSON.parse(JSON.stringify(CF._debug.regs()[id])); r.notas.push({ t: Date.now(), txt: "Fernando: muita sardinha", quem: "Fernando" }); await CF._debug.save(r); }, [idVivo]);
  await A.evaluate(async ([id]) => { const r = JSON.parse(JSON.stringify(CF._debug.regs()[id])); r.notas.push({ t: Date.now() + 1, txt: "Stefani: vento virou", quem: "Stefani" }); await CF._debug.save(r); }, [idVivo]);
  const nNotas = (p) => p.evaluate(([id]) => (CF._debug.regs()[id].notas || []).length, [idVivo]);
  for (let k = 0; k < 3; k++) {
    await B.evaluate(([id]) => CF.Sync._visto(id, "wifi", "x"), [ids.A]); await A.evaluate(([id]) => CF.Sync._visto(id, "wifi", "x"), [ids.B]);
    for (let i = 0; i < 30; i++) { await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick()); await pump(); await A.waitForTimeout(100); if (Object.keys(links).length === 0 && i > 3) break; }
    if ((await nNotas(A)) === 3 && (await nNotas(B)) === 3) break;
  }
  check((await nNotas(A)) === 3 && (await nNotas(B)) === 3, "anotações feitas nos dois celulares ao mesmo tempo se juntam (" + (await nNotas(A)) + "/" + (await nNotas(B)) + ")");
  await A.click("#cfNav [data-go='home']"); await A.waitForTimeout(300);
  await A.click("#vivoCard [data-vivo='fim']"); await A.waitForTimeout(200); await A.click("#cfConfirmYes"); await A.waitForTimeout(800);
  await fechaCel(A); await A.waitForTimeout(300);
  check(await A.evaluate(([id]) => { const r = CF._debug.regs()[id]; return r.aberta === false && !!r.horaFim; }, [idVivo]), "finalizar fecha a pescaria e marca a hora do fim");
  if (SHOTS) await A.screenshot({ path: SHOTS + "/hoje.png" });
  // ---- desfazer ao apagar ----
  await A.click("#cfNav [data-go='diario']"); await A.waitForTimeout(300);
  const antesDel = await count(A);
  await A.click("#diaryList .rec"); await A.waitForTimeout(500);
  await A.click("#vBody .v-mais summary"); await A.click("#vBody [data-va='del']"); await A.click("#cfConfirmYes"); await A.waitForTimeout(400);
  const dbg = await A.evaluate(() => ({ toast: document.getElementById("cfToast").innerHTML, aberta: [...document.querySelectorAll(".cfs.show")].map((x) => x.id), cel: document.getElementById("cfCelebra").className, conf: document.getElementById("cfConfirm").className, tela: document.querySelector(".screen.active").id }));
  check((await count(A)) === antesDel - 1 && await A.isVisible("#cfToast button"), "apagar mostra DESFAZER " + JSON.stringify(dbg));
  await A.click("#cfToast button"); await A.waitForTimeout(400);
  check((await count(A)) === antesDel, "desfazer traz a pescaria de volta");

  await A.click("#btnAjustes"); await A.waitForTimeout(300);
  /* versão pública: sem personagens, com o casal e o Instagram */
  check(await A.evaluate(() => !document.querySelector(".cf-pessoa") && !document.getElementById("pfCards")), "nenhum personagem desenhado no app");
  check(await A.evaluate(() => { const s = document.getElementById("sobreCasal"); return !!s && /Stefani e Fernando/.test(s.textContent) && /@firminocasal/.test(s.textContent) && /@mateus_pulido/.test(s.textContent) && !!s.querySelector(".mp-logo"); }), "cartão Sobre com o casal, @firminocasal e @mateus_pulido (logo MP)");
  await A.evaluate(() => { window.__links = []; window.open = (u) => { window.__links.push(u); }; CF.abrirPromo(); });
  await A.waitForTimeout(400);
  check(await A.isVisible("#cfPromo .pr-ig"), "pop-up do Instagram aparece com o casal em destaque");
  await A.click("#cfPromo .pr-ig"); await A.waitForTimeout(300);
  check(await A.evaluate(() => window.__links[0] === "https://www.instagram.com/firminocasal/" && !document.getElementById("cfPromo").classList.contains("show")), "botão abre o Instagram do casal e fecha o pop-up");
  await A.waitForTimeout(700);
  check(await A.isVisible("#cfPromoRadio.show .pr-ig"), "depois do pop-up do casal, aparece o de apoio da Costa Azul FM");
  await A.click("#cfPromoRadio .pr-ig"); await A.waitForTimeout(300);
  check(await A.evaluate(() => window.__links[1] === "https://www.instagram.com/costaazulfm/" && !document.getElementById("cfPromoRadio").classList.contains("show")), "botão abre o Instagram da Costa Azul (sem rastreio) e fecha");
  await A.waitForTimeout(700);
  check(await A.isVisible("#cfPromoDev.show .pd-ig"), "depois da Costa Azul, aparece o do desenvolvedor (atualizações)");
  await A.click("#cfPromoDev .pd-ig"); await A.waitForTimeout(300);
  check(await A.evaluate(() => window.__links[2] === "https://www.instagram.com/mateus_pulido/" && !document.getElementById("cfPromoDev").classList.contains("show")), "botão abre o Instagram do desenvolvedor e fecha");
  check(await A.evaluate(() => /firminocasal/.test(document.querySelector("#header .couple-names").textContent)), "cabeçalho menciona @firminocasal");
  check(await A.evaluate(() => { const s = document.getElementById("sobreCasal"); return /@costaazulfm/.test(s.textContent) && !!s.querySelector(".sb-uba .uba-bd"); }), "Sobre tem o apoio da Costa Azul e o selo de Ubatuba");
  check(await A.evaluate(() => !!document.querySelector("#ubaSelo .uba-bd") && !!document.querySelector("#ubaSabia #ubaTxt b")), "bandeira de Ubatuba no cabeçalho e cartão Você sabia?");
  await A.evaluate(() => { document.getElementById("ubaSelo").click(); }); await A.waitForTimeout(400);
  check(await A.isVisible("#cfUba.show .uba-bd"), "selo abre o cartão Feito em Ubatuba");
  await A.evaluate(() => document.getElementById("cfUba").classList.remove("show"));
  /* caixa de iscas: A guarda 2 dúzias de camarão, B recebe */
  await A.click("#cfNav [data-go='peixes']"); await A.waitForTimeout(300);
  await A.click("[data-pt=iscas]"); await A.waitForTimeout(300);
  await A.click("[data-ip=camarao]"); await A.waitForTimeout(200); await A.click("[data-ip=camarao]"); await A.waitForTimeout(300);
  for (let i = 0; i < 40; i++) {
    await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick());
    await pump(); await A.waitForTimeout(100);
    if (await B.evaluate(() => (CF._debug.regs()["isca-camarao"] || {}).qtd === 2)) break;
  }
  check(await B.evaluate(() => (CF._debug.regs()["isca-camarao"] || {}).qtd === 2), "caixa de iscas (2 dúzias de camarão) chegou no outro celular");
  /* bilhete, pescaria planejada e equipamento vão para o outro celular */
  await A.evaluate(async () => {
    await CF._debug.save({ id: "bteste", tipo: "recado", de: "Stefani", para: "Fernando", txt: "Bora amanhã?", t: Date.now(), lido: false, ts: Date.now() });
    await CF._debug.save({ id: "pteste2", tipo: "plano", data: "2099-01-10", hora: "06:00", local: "Praia Vermelha", pessoas: ["Stefani", "Fernando"], ts: Date.now() });
    await CF._debug.save({ id: "eteste", tipo: "equip", nome: "Vara 4,20 m", cat: "vara", ts: Date.now() });
  });
  for (let i = 0; i < 40; i++) {
    await A.evaluate(() => CF.Sync.tick()); await B.evaluate(() => CF.Sync.tick());
    await pump(); await A.waitForTimeout(100);
    if (await B.evaluate(() => !!(CF._debug.regs()["bteste"] && CF._debug.regs()["pteste2"] && CF._debug.regs()["eteste"]))) break;
  }
  check(await B.evaluate(() => { const r = CF._debug.regs(); return r.bteste && r.bteste.tipo === "recado" && r.pteste2 && r.pteste2.tipo === "plano" && r.eteste && r.eteste.tipo === "equip"; }), "bilhete, pescaria planejada e equipamento chegaram no outro celular");
  check(await B.evaluate(() => CFPeixes.lista.length === 68 && !!CFPeixes.porId.porquinho && !!CFPeixes.achar("cangulo")), "coleção com 68 espécies (porquinho, voador...) e busca por apelido caiçara");
  /* modo sozinho: sem sincronização nem placar da dupla */
  await A.evaluate(() => CF.go("ajustes")); await A.waitForTimeout(300);
  await A.click("#ownerPick [data-pmodo='solo']"); await A.click("#ownerPick [data-pok]"); await A.waitForTimeout(300);
  check(await A.evaluate(() => getComputedStyle(document.getElementById("syncPill")).display === "none" && getComputedStyle(document.getElementById("cardSync")).display === "none" && document.getElementById("btnNos").getAttribute("aria-label") === "Meus números"), "modo sozinho esconde a sincronização e troca 'Nós dois' por 'Meus números'");
  await A.evaluate(() => CF.go("nos")); await A.waitForTimeout(400);
  check(await A.evaluate(() => !/Placar da dupla|Contador do casal/.test(document.getElementById("screen-nos").textContent) && JSON.stringify(CF.dupla()) === '["Stefani"]'), "modo sozinho: sem placar nem contador, só a própria pessoa");
  check(errs.length === 0, "sem erros de JavaScript" + (errs.length ? ":\n  " + errs.join("\n  ") : ""));
  await browser.close(); srv.close();
  process.exit(ok ? 0 : 1);
})();
