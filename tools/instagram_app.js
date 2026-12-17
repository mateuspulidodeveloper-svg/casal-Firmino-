const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const D = (process.env.CF_CAPS || ".") + "/";
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/instagram/";
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
const T = (n) => b64(D + "caps/" + n + ".png");
const CA = b64("/home/user/casal-Firmino-/app/parts/radio_logo.png");
const BAND = fs.readFileSync("/home/user/casal-Firmino-/app/parts/bandeira_ubatuba.svg", "utf8").replace("<svg ", "<svg class='band' ");
const QR = fs.readFileSync(D + "qr.svg", "utf8").replace("<svg ", "<svg class='qr' ");
const MAR = b64(D + "widget_mar.png");
const logo = (w) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${w * .24}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const ca = (w, x) => `<img src="${CA}" style="width:${w}px;height:${w}px;border-radius:50%;display:block;${x || ""}">`;
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${Math.round(w * 2.164)}px;${extra || ""}"><img src="${img}"></div>`;
const play = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg>';
const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7;background:#000}
.p{width:1080px;height:1350px;position:relative;overflow:hidden;background:radial-gradient(120% 90% at 70% 25%,#145262 0%,#0a2c37 50%,#05151b 100%)}
.st{width:1080px;height:1920px}
.azul{background:radial-gradient(120% 90% at 30% 20%,#1f6fb8 0%,#0f3f73 45%,#071a30 100%)}
.claro{background:linear-gradient(160deg,#f7f1e5,#ece2cf);color:#16323b}
.ondas{position:absolute;left:0;right:0;bottom:0;height:260px;opacity:.6}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.claro .wm .c{color:#2a8c80}.claro .wm .f{background-image:linear-gradient(100deg,#c9963a,#a8741f 50%,#c9963a)}
.topo{position:absolute;top:56px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center}
.topo .wm{font-size:44px}
.pg{font-size:20px;font-weight:800;letter-spacing:4px;color:rgba(200,225,230,.55)}
.claro .pg{color:#8a9a9d}
.k{display:block;font-size:22px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#43C5B0;margin-bottom:16px}
.azul .k{color:#8cd3ff}.claro .k{color:#2a8c80}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:76px;line-height:1.04;letter-spacing:-.5px}
h1 em{font-style:italic;color:#f2c45a}.azul h1 em{color:#8cd3ff}.claro h1 em{color:#b8862f}
p.l{font-size:30px;line-height:1.42;color:rgba(228,240,242,.86);margin-top:20px}
.claro p.l{color:#4b6166}
.txt{position:absolute;left:70px;right:70px;top:160px}
.cel{position:absolute;border-radius:46px;padding:10px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:37px;display:block}
.cel::before{content:"";position:absolute;top:20px;left:50%;width:72px;height:19px;border-radius:12px;background:#05090b;transform:translateX(-50%);z-index:2}
.logo{overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.5)}
.band{display:block;border-radius:5px;box-shadow:0 0 0 2px rgba(255,255,255,.25),0 14px 30px rgba(0,0,0,.35)}
.selo{display:inline-flex;align-items:center;gap:14px;padding:12px 20px 12px 14px;border-radius:16px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);font-size:20px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase}
.selo .band{width:54px;height:auto;border-radius:3px}
.chips{position:absolute;left:70px;right:70px;display:flex;flex-wrap:wrap;gap:12px}
.chip{display:inline-flex;align-items:center;padding:12px 20px;border-radius:30px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);font-size:22px;font-weight:700}
.claro .chip{background:rgba(255,255,255,.75);border-color:rgba(22,50,59,.12)}
.fade{position:absolute;left:0;right:0;bottom:0;height:200px;background:linear-gradient(rgba(5,21,27,0),rgba(5,21,27,.96) 70%);z-index:4}
.azul .fade{background:linear-gradient(rgba(7,26,48,0),rgba(7,26,48,.96) 70%)}
.rod{z-index:5;position:absolute;bottom:46px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;font-size:21px;color:rgba(200,225,230,.6)}
.claro .rod{color:#7b8c8f}
.arrasta{font-weight:800;letter-spacing:3px;text-transform:uppercase;font-size:19px}
.qrbox{background:#fff;border-radius:40px;padding:36px;box-shadow:0 40px 90px rgba(0,0,0,.45)}
.qr{width:100%;height:auto;display:block}
.passo{display:flex;gap:20px;align-items:center;margin-bottom:22px;font-size:28px;font-weight:700}
.num{flex:0 0 56px;height:56px;border-radius:50%;background:#43C5B0;color:#05222a;font-weight:900;font-size:27px;display:flex;align-items:center;justify-content:center}
.home{position:absolute;border-radius:46px;padding:10px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.home .tela{position:relative;width:100%;height:100%;border-radius:37px;overflow:hidden;background:linear-gradient(170deg,#3d7ea6 0%,#1e4d72 45%,#0f2a44 100%)}
.home .hora{position:absolute;top:70px;left:0;right:0;text-align:center;font-size:80px;font-weight:300;color:#fff}
.home .data{position:absolute;top:170px;left:0;right:0;text-align:center;font-size:20px;color:rgba(255,255,255,.85)}
.wg{position:absolute;left:14px;right:14px;top:250px;display:flex;flex-direction:column;gap:6px}
.wg>img{width:100%;display:block;border-radius:20px}
.wg .bar{height:78px;border-radius:24px;background:rgba(15,58,69,.95);display:flex;align-items:center;padding:0 10px 0 12px;gap:12px}
.wg .bar img{width:52px;height:52px;border-radius:50%}
.wg .bar div{flex:1;display:flex;flex-direction:column}
.wg .bar b{font-size:18px;color:#fff;white-space:nowrap}.wg .bar span{font-size:14px;color:#A9CFC8;white-space:nowrap}
.wg .bar .pl{flex:0 0 56px;width:56px;height:56px;border-radius:50%;background:#2A8FD6;display:flex;align-items:center;justify-content:center}
.wg .pl svg{width:28px}
.apps{position:absolute;left:30px;right:30px;bottom:40px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px;justify-items:center}
.apps i{display:block;width:78px;height:78px;border-radius:22px;background:rgba(255,255,255,.18)}
.apps .cf{overflow:hidden;background:none}.apps .cf svg{width:100%;height:100%;display:block}
.ex{z-index:5;position:absolute;bottom:18px;right:70px;font-size:14px;color:rgba(200,225,230,.35)}
.claro .ex{color:rgba(22,50,59,.35)}
`;
const ondas = `<svg class="ondas" viewBox="0 0 1080 260" preserveAspectRatio="none"><path d="M0 80 C180 40 320 120 540 80 S900 40 1080 80 V260 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 150 C200 110 360 190 560 150 S930 110 1080 160 V260 H0Z" fill="#43C5B0" opacity=".09"/><path d="M0 210 C210 175 390 245 580 210 S940 185 1080 215 V260 H0Z" fill="#43C5B0" opacity=".11"/></svg>`;
const N = 8;
const topo = (n) => `<div class="topo">${wm(44)}<span class="pg">${n}/${N}</span></div>`;
const rod = (t) => `<div class="fade"></div><div class="rod"><span>@firminocasal · @costaazulfm</span><span class="arrasta">${t || "Arraste"} &rsaquo;</span></div>`;
const ex = `<div class="ex">Telas com dados de exemplo</div>`;
const P = [];

P.push(["01_capa", `<div class="p">${ondas}
  <div style="position:absolute;left:70px;top:80px;display:flex;align-items:center;gap:26px">${logo(120)}${wm(76)}</div>
  <div class="txt" style="top:270px"><span class="k">Pesca CF · app gratuito</span><h1>O app de pesca<br><em>de Ubatuba</em></h1>
  <p class="l" style="width:560px">Maré, ondas, vento e a hora boa para pescar e pegar isca.</p>
  <div style="display:flex;flex-direction:column;gap:14px;margin-top:36px;align-items:flex-start"><div class="selo">${BAND}Feito em Ubatuba</div><div class="selo">${ca(44)}Apoio Costa Azul FM</div></div></div>
  ${cel(T("01_tela_inicial"), 400, "right:-30px;top:330px;transform:rotate(5deg)")}
  ${rod()}${ex}</div>`]);

P.push(["02_tela_inicial", `<div class="p">${topo(2)}
  <div class="txt"><span class="k">Tela inicial</span><h1>Tudo numa<br><em>tela só</em></h1></div>
  <div class="chips" style="top:440px;flex-direction:column;align-items:flex-start;width:440px">
    <span class="chip">Nota da pesca na hora</span><span class="chip">Maré enchendo ou vazando</span><span class="chip">Vento, chuva e pressão</span><span class="chip">Temperatura da água</span><span class="chip">Escolha o dia e a hora</span><span class="chip">Rádio com um toque</span>
  </div>
  ${cel(T("01_tela_inicial"), 430, "right:60px;top:200px")}
  ${rod()}${ex}</div>`]);

P.push(["03_agenda", `<div class="p">${ondas}${topo(3)}
  <div class="txt"><span class="k">Agenda de pesca</span><h1>A hora boa de<br><em>pescar e pegar isca</em></h1>
  <p class="l">O app cruza maré, ondas, vento e chuva e mostra quando vale a pena sair: peixe, tatuí e corrupto.</p></div>
  ${cel(T("02_agenda"), 390, "left:90px;top:610px;transform:rotate(-4deg)")}${cel(T("03_peixes_do_dia"), 370, "right:80px;top:650px;transform:rotate(4deg)")}
  ${rod()}${ex}</div>`]);

P.push(["04_mare_clima", `<div class="p">${topo(4)}
  <div class="txt"><span class="k">Maré e clima</span><h1>O mar de Ubatuba,<br><em>hora a hora</em></h1>
  <p class="l">Gráfico da maré, coeficiente, ondas, swell, vento, lua e temperatura do mar.</p></div>
  ${cel(T("04_mare"), 390, "left:90px;top:610px;transform:rotate(-4deg)")}${cel(T("05_clima_ondas"), 370, "right:80px;top:650px;transform:rotate(4deg)")}
  ${rod()}${ex}</div>`]);

P.push(["05_radio", `<div class="p azul">${topo(5)}
  <div class="txt"><div style="display:flex;align-items:center;gap:22px;margin-bottom:26px">${ca(100)}<div><span class="k" style="margin:0">Apoio · rádio parceira</span><div style="font-size:38px;font-weight:800">Costa Azul FM 103.1</div></div></div>
  <h1>A rádio de Ubatuba<br><em>dentro do app</em></h1>
  <p class="l">Ao vivo com um toque, e continua tocando com o app fechado.</p></div>
  ${cel(T("15_radio_tocando"), 400, "left:300px;top:700px")}
  ${rod()}${ex}</div>`]);

P.push(["06_widget", `<div class="p azul">${topo(6)}
  <div class="txt"><span class="k">Widget</span><h1>O mar e a rádio<br><em>na tela inicial</em></h1>
  <p class="l">Nota da pesca, maré, ondas, vento, lua e o play da Costa Azul, sem abrir o app.</p></div>
  <div class="home" style="left:290px;top:620px;width:500px;height:1082px"><div class="tela">
    <div class="hora">07:00</div><div class="data">quinta-feira, 17 de dezembro</div>
    <div class="wg"><img src="${MAR}"><div class="bar"><img src="${CA}"><div><b>Costa Azul FM 103.1</b><span>Toque no play para ouvir</span></div><div class="pl">${play}</div></div></div>
    <div class="apps"><i class="cf">${A.logo}</i><i></i><i></i><i></i></div></div></div>
  ${rod()}${ex}</div>`]);

P.push(["07_ubatuba", `<div class="p">${ondas}${topo(7)}
  <div class="txt"><div style="width:180px;margin-bottom:30px">${BAND.replace("class='band'", "class='band' style='width:180px;height:auto'")}</div>
  <span class="k">Feito em Ubatuba</span><h1>Para o caiçara<br><em>de Ubatuba</em></h1>
  <p class="l">A bandeira da cidade como selo, e todo dia uma curiosidade da nossa terra.</p></div>
  ${cel(T("13_feito_em_ubatuba"), 370, "right:70px;top:720px;transform:rotate(4deg)")}
  <div class="chips" style="top:780px;width:500px">
    <span class="chip">Lugar de muitas canoas</span><span class="chip">Mais de 100 praias</span><span class="chip">Canoa caiçara</span><span class="chip">Cerco flutuante</span><span class="chip">São Pedro Pescador</span>
  </div>
  ${rod()}${ex}</div>`]);

const qrBloco = (w) => `<div class="qrbox" style="width:${w}px">${QR}</div>`;
P.push(["08_baixe", `<div class="p">${ondas}${topo(8)}
  <div class="txt" style="text-align:center"><span class="k">Baixe grátis · Android</span><h1>Pesca CF<br><em>no seu celular</em></h1></div>
  <div style="position:absolute;left:280px;top:470px">${qrBloco(520)}</div>
  <div style="position:absolute;left:0;right:0;top:1030px;text-align:center;font-size:28px;font-weight:700;line-height:1.5">Aponte a câmera no QR Code<br><span style="color:#9fd8ce">ou toque no link da bio</span></div>
  <div class="rod"><span>@firminocasal · @costaazulfm · @mateus_pulido</span><span>Gratuito</span></div></div>`]);

const S = [];
S.push(["story_01_baixe", `<div class="p st">${ondas}
  <div style="position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;gap:26px">${logo(150)}${wm(84)}</div>
  <div style="position:absolute;left:70px;right:70px;top:470px;text-align:center"><span class="k">Pesca CF · app gratuito</span><h1>O app de pesca<br><em>de Ubatuba</em></h1></div>
  <div style="position:absolute;left:250px;top:800px">${qrBloco(580)}</div>
  <div style="position:absolute;left:0;right:0;top:1460px;text-align:center;font-size:32px;font-weight:700;line-height:1.5">Aponte a câmera ou<br><span style="color:#9fd8ce">toque no link</span></div>
  <div style="position:absolute;left:0;right:0;bottom:150px;display:flex;justify-content:center;gap:16px"><div class="selo">${BAND}Feito em Ubatuba</div><div class="selo">${ca(44)}Apoio Costa Azul</div></div></div>`]);
S.push(["story_02_app", `<div class="p st">${ondas}
  <div style="position:absolute;left:70px;right:70px;top:150px;text-align:center"><div style="display:flex;justify-content:center;margin-bottom:30px">${wm(70)}</div><span class="k">Maré · vento · pesca</span><h1>A hora boa de pescar,<br><em>na palma da mão</em></h1></div>
  ${cel(T("01_tela_inicial"), 520, "left:280px;top:620px")}
  <div style="position:absolute;left:0;right:0;bottom:110px;text-align:center;font-size:30px;font-weight:700">Baixe grátis: link na bio</div>${ex}</div>`]);
S.push(["story_03_radio", `<div class="p st azul">
  <div style="position:absolute;left:70px;right:70px;top:150px;text-align:center"><div style="display:flex;justify-content:center;margin-bottom:30px">${ca(150)}</div><span class="k">Apoio · rádio parceira</span><h1>Costa Azul FM 103.1<br><em>dentro do app</em></h1></div>
  ${cel(T("15_radio_tocando"), 500, "left:290px;top:720px")}
  <div style="position:absolute;left:0;right:0;bottom:90px;text-align:center;font-size:28px;font-weight:700">Ouça ao vivo no Pesca CF · @costaazulfm</div>${ex}</div>`]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const [lista, h] of [[P, 1350], [S, 1920]]) {
    const q = await b.newPage({ viewport: { width: 1080, height: h }, deviceScaleFactor: 1 });
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${lista.map((x) => x[1]).join("")}</body></html>`;
    await q.setContent(html, { waitUntil: "load" }); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(500);
    const els = await q.$$(".p");
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: OUT + lista[i][0] + ".png" });
  }
  await b.close(); console.log("ok");
})();
