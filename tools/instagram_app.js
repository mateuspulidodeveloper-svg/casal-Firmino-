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
const MP = A.mp.replace("class='mp'", "class='mpl'");
const logo = (w) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${w * .24}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const ca = (w, x) => `<img src="${CA}" style="width:${w}px;height:${w}px;border-radius:50%;display:block;flex:0 0 auto;${x || ""}">`;
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${Math.round(w * 2.164)}px;${extra || ""}"><img src="${img}"></div>`;
const glow = (x, y, r, c) => `<div class="glow" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;background:radial-gradient(circle,${c} 0%,transparent 65%)"></div>`;
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  nota: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  mare: ic('<path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M12 3v6M9 6l3 3 3-3"/>'),
  vento: ic('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>'),
  hora: ic('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  radio: ic('<rect x="3" y="9" width="18" height="12" rx="3"/><path d="M7 9 17 4"/><circle cx="15.5" cy="15" r="2.6"/><path d="M6.5 13.5h3M6.5 16.5h3"/>'),
  isca: ic('<path d="M12 3v9a4 4 0 1 1-4-4"/><circle cx="12" cy="3" r="1"/>'),
  peixe: ic('<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/>'),
  onda: ic('<path d="M2 16c3 0 3-4 6-4s3 4 6 4 3-4 6-4"/><path d="M2 20c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/>'),
  lua: ic('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  agua: ic('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  play: ic('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>'),
  tela: ic('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'),
  sino: ic('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>'),
  gratis: ic('<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>'),
  cadeado: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  cam: ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  down: ic('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'),
  ok: ic('<path d="m5 12 5 5 9-10"/>'),
};
const play = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg>';
const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7;background:#000}
.p{width:1080px;height:1350px;position:relative;overflow:hidden;background:radial-gradient(120% 80% at 75% 20%,#155767 0%,#0b2f3a 48%,#04131a 100%)}
.st{height:1920px}
.azul{background:radial-gradient(120% 80% at 30% 15%,#2175c0 0%,#0f3f73 45%,#061528 100%)}
.claro{background:linear-gradient(165deg,#f8f2e6 0%,#efe4cf 100%);color:#16323b}
.p::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(140% 100% at 50% 40%,transparent 60%,rgba(0,0,0,.35) 100%);z-index:3}
.claro::after{background:none}
.glow{position:absolute;border-radius:50%;pointer-events:none;filter:blur(10px)}
.linhas{position:absolute;left:0;right:0;top:0;height:100%;opacity:.07;pointer-events:none}
.ondas{position:absolute;left:0;right:0;bottom:0;height:280px;opacity:.7}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.claro .wm .c{color:#2a8c80}.claro .wm .f{background-image:linear-gradient(100deg,#c9963a,#a8741f 50%,#c9963a)}
.topo{position:absolute;top:58px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;z-index:6}
.topo .wm{font-size:42px}
.tag{display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:30px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:17px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#9fd8ce}
.azul .tag{color:#a9dcff}.claro .tag{background:rgba(22,50,59,.06);border-color:rgba(22,50,59,.12);color:#2a8c80}
.k{display:block;font-size:21px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#43C5B0;margin-bottom:18px}
.azul .k{color:#8cd3ff}.claro .k{color:#2a8c80}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:80px;line-height:1.02;letter-spacing:-1px}
h1 em{font-style:italic;color:#f2c45a}.azul h1 em{color:#8cd3ff}.claro h1 em{color:#b8862f}
p.l{font-size:29px;line-height:1.42;color:rgba(228,240,242,.86);margin-top:22px}
.claro p.l{color:#4b6166}
.txt{position:absolute;left:72px;right:72px;top:170px;z-index:5}
.cel{position:absolute;border-radius:48px;padding:11px;background:linear-gradient(145deg,#33454c,#0b1317);box-shadow:0 50px 100px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.1),inset 0 0 0 1px rgba(255,255,255,.06);z-index:2}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:38px;display:block}
.cel::before{content:"";position:absolute;top:22px;left:50%;width:74px;height:20px;border-radius:12px;background:#05090b;transform:translateX(-50%);z-index:2}
.logo{overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.5)}
.band{display:block;border-radius:5px;box-shadow:0 0 0 2px rgba(255,255,255,.28),0 14px 30px rgba(0,0,0,.35)}
.selo{display:inline-flex;align-items:center;gap:14px;padding:12px 22px 12px 14px;border-radius:18px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);font-size:19px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;backdrop-filter:blur(6px)}
.selo .band{width:52px;height:auto;border-radius:3px}
.lista{display:flex;flex-direction:column;gap:18px}
.row{display:flex;align-items:center;gap:18px}
.row .ic{flex:0 0 64px;height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,rgba(67,197,176,.28),rgba(67,197,176,.08));border:1px solid rgba(67,197,176,.35);color:#7fe0cf}
.azul .row .ic{background:linear-gradient(145deg,rgba(140,211,255,.28),rgba(140,211,255,.08));border-color:rgba(140,211,255,.4);color:#b4e2ff}
.claro .row .ic{background:#fff;border-color:rgba(42,140,128,.25);color:#2a8c80;box-shadow:0 8px 20px rgba(22,50,59,.08)}
.row .ic svg{width:32px;height:32px}
.row b{display:block;font-size:27px;line-height:1.15}
.row span{display:block;font-size:20px;color:rgba(228,240,242,.7);margin-top:3px}
.claro .row span{color:#5f7479}
.pills{display:flex;flex-wrap:wrap;gap:12px}
.pill{display:inline-flex;align-items:center;gap:10px;padding:12px 20px 12px 14px;border-radius:40px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.16);font-size:22px;font-weight:700}
.pill svg{width:26px;height:26px;color:#7fe0cf}
.azul .pill svg{color:#b4e2ff}
.claro .pill{background:#fff;border-color:rgba(22,50,59,.1);box-shadow:0 8px 20px rgba(22,50,59,.07)}
.claro .pill svg{color:#2a8c80}
.fade{position:absolute;left:0;right:0;bottom:0;height:230px;background:linear-gradient(rgba(4,19,26,0),rgba(4,19,26,.97) 62%);z-index:4}
.azul .fade{background:linear-gradient(rgba(6,21,40,0),rgba(6,21,40,.97) 62%)}
.claro .fade{background:linear-gradient(rgba(239,228,207,0),rgba(239,228,207,.97) 62%)}
.rod{position:absolute;bottom:44px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;z-index:6;font-size:19px;color:rgba(210,232,236,.62)}
.claro .rod{color:#7b8c8f}
.dots{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);display:flex;gap:9px;z-index:6}
.dots i{width:9px;height:9px;border-radius:5px;background:rgba(255,255,255,.28)}
.dots i.on{width:28px;background:#43C5B0}
.azul .dots i.on{background:#8cd3ff}.claro .dots i{background:rgba(22,50,59,.2)}.claro .dots i.on{background:#2a8c80}
.mp{display:flex;align-items:center;gap:10px;opacity:.72}
.mp .mpl{width:46px;height:auto}
.mp small{display:block;font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.75;line-height:1}
.mp b{display:block;font-size:17px;font-weight:700;line-height:1.25}
.ex{position:absolute;top:118px;right:72px;font-size:13px;color:rgba(200,225,230,.4);z-index:6}
.claro .ex{color:rgba(22,50,59,.4)}
.qrbox{background:#fff;border-radius:42px;padding:36px;box-shadow:0 40px 100px rgba(0,0,0,.5),0 0 0 10px rgba(255,255,255,.08)}
.qr{width:100%;height:auto;display:block}
.passos{display:flex;gap:16px;justify-content:center}
.passo{display:flex;flex-direction:column;align-items:center;gap:10px;width:250px;text-align:center;font-size:21px;font-weight:700;line-height:1.3}
.passo .n{width:62px;height:62px;border-radius:50%;background:#43C5B0;color:#05222a;display:flex;align-items:center;justify-content:center}
.passo .n svg{width:30px;height:30px}
.home{position:absolute;border-radius:48px;padding:11px;background:linear-gradient(145deg,#33454c,#0b1317);box-shadow:0 50px 100px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.1);z-index:2}
.home .tela{position:relative;width:100%;height:100%;border-radius:38px;overflow:hidden;background:linear-gradient(170deg,#4a8db5 0%,#1e4d72 45%,#0f2a44 100%)}
.home .hora{position:absolute;top:74px;left:0;right:0;text-align:center;font-size:86px;font-weight:300;color:#fff}
.home .data{position:absolute;top:180px;left:0;right:0;text-align:center;font-size:21px;color:rgba(255,255,255,.85)}
.wg{position:absolute;left:16px;right:16px;top:262px;display:flex;flex-direction:column;gap:6px}
.wg>img{width:100%;display:block;border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.wg .bar{height:84px;border-radius:26px;background:rgba(15,58,69,.95);display:flex;align-items:center;padding:0 12px 0 14px;gap:12px;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.wg .bar img{width:56px;height:56px;border-radius:50%}
.wg .bar div{flex:1;display:flex;flex-direction:column}
.wg .bar b{font-size:19px;color:#fff;white-space:nowrap}.wg .bar span{font-size:15px;color:#A9CFC8;white-space:nowrap}
.wg .bar .pl{flex:0 0 60px;width:60px;height:60px;border-radius:50%;background:#2A8FD6;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(42,143,214,.25)}
.wg .pl svg{width:30px}
.apps{position:absolute;left:32px;right:32px;bottom:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px;justify-items:center}
.apps i{display:block;width:84px;height:84px;border-radius:24px;background:rgba(255,255,255,.18)}
.apps .cf{overflow:hidden;background:none}.apps .cf svg{width:100%;height:100%;display:block}
.seta{position:absolute;z-index:6;display:flex;align-items:center;gap:12px;font-size:21px;font-weight:800;color:#fff;padding:12px 18px;border-radius:16px;background:rgba(5,25,32,.82);border:1px solid rgba(127,224,207,.4);box-shadow:0 14px 30px rgba(0,0,0,.35)}
.seta i{width:12px;height:12px;border-radius:50%;background:#43C5B0;box-shadow:0 0 0 6px rgba(67,197,176,.25)}
.azul .seta{background:rgba(6,24,46,.85);border-color:rgba(140,211,255,.45)}.azul .seta i{background:#8cd3ff;box-shadow:0 0 0 6px rgba(140,211,255,.25)}
.eq{position:absolute;display:flex;align-items:center;gap:14px;opacity:.35;z-index:1}
.eq i{display:block;width:12px;border-radius:6px;background:#8cd3ff}
`;
const linhas = `<svg class="linhas" viewBox="0 0 1080 1350" preserveAspectRatio="none">${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${120 + i * 90} C270 ${90 + i * 90} 540 ${150 + i * 90} 1080 ${110 + i * 90}" stroke="#9fd8ce" stroke-width="1.5" fill="none"/>`).join("")}</svg>`;
const ondas = `<svg class="ondas" viewBox="0 0 1080 280" preserveAspectRatio="none"><path d="M0 90 C180 50 320 130 540 90 S900 50 1080 90 V280 H0Z" fill="#43C5B0" opacity=".07"/><path d="M0 160 C200 120 360 200 560 160 S930 120 1080 170 V280 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 220 C210 185 390 255 580 220 S940 195 1080 225 V280 H0Z" fill="#43C5B0" opacity=".1"/></svg>`;
const N = 8;
const mpTag = `<div class="mp">${MP}<div><small>app por</small><b>@mateus_pulido</b></div></div>`;
const dots = (n) => `<div class="dots">${Array.from({ length: N }, (_, i) => `<i class="${i + 1 === n ? "on" : ""}"></i>`).join("")}</div>`;
const topo = (tag) => `<div class="topo">${wm(42)}<span class="tag">${tag}</span></div>`;
const rod = (n) => `<div class="fade"></div><div class="rod"><span>@firminocasal</span>${mpTag}</div>${dots(n)}`;
const ex = `<div class="ex">telas com dados de exemplo</div>`;
const row = (i, b, s) => `<div class="row"><div class="ic">${i}</div><div><b>${b}</b>${s ? `<span>${s}</span>` : ""}</div></div>`;
const pill = (i, t) => `<span class="pill">${i}${t}</span>`;
const eq = (x, y, h, n) => `<div class="eq" style="left:${x}px;top:${y}px">${Array.from({ length: n }, (_, i) => `<i style="height:${Math.round(h * (0.3 + 0.7 * Math.abs(Math.sin(i * 1.7 + 0.6))))}px"></i>`).join("")}</div>`;
const P = [];

P.push(["01_capa", `<div class="p">${linhas}${ondas}
  ${glow(560, 1000, 420, "rgba(67,197,176,.35)")}
  <div style="position:absolute;left:0;right:0;top:70px;display:flex;flex-direction:column;align-items:center;gap:22px;z-index:5">${logo(118)}${wm(80)}</div>
  <div style="position:absolute;left:60px;right:60px;top:345px;text-align:center;z-index:5"><span class="k">Pesca CF · app gratuito</span><h1 style="font-size:88px">O app de pesca<br><em>de Ubatuba</em></h1>
  <p class="l" style="margin-top:18px">Maré, vento e a hora boa de pescar e pegar isca.</p></div>
  ${cel(T("15_radio_tocando"), 330, "left:130px;top:820px;transform:rotate(-9deg)")}
  ${cel(T("01_tela_inicial"), 370, "left:355px;top:760px;z-index:3")}
  ${cel(T("02_agenda"), 330, "left:620px;top:820px;transform:rotate(9deg)")}
  <div style="position:absolute;left:0;right:0;top:668px;display:flex;justify-content:center;gap:14px;z-index:5"><div class="selo">${BAND}Feito em Ubatuba</div><div class="selo">${ca(42)}Apoio Costa Azul FM</div></div>
  ${rod(1)}</div>`]);

P.push(["02_tela_inicial", `<div class="p">${linhas}${topo("Tela inicial")}${ex}
  ${glow(800, 760, 380, "rgba(67,197,176,.28)")}
  <div class="txt"><h1>Tudo numa<br><em>tela só</em></h1></div>
  <div class="lista" style="position:absolute;left:72px;top:430px;width:500px;z-index:5">
    ${row(I.nota, "Nota da pesca", "ótima, boa, regular ou fraca")}
    ${row(I.mare, "Maré agora", "enchendo ou vazando")}
    ${row(I.vento, "Vento e chuva", "e a pressão do ar")}
    ${row(I.agua, "Água do mar", "temperatura na hora")}
    ${row(I.hora, "Dia e hora", "escolha e o app recalcula")}
    ${row(I.radio, "Rádio ao vivo", "um toque e toca")}
  </div>
  ${cel(T("01_tela_inicial"), 420, "right:56px;top:300px;transform:rotate(3deg)")}
  ${rod(2)}</div>`]);

P.push(["03_agenda", `<div class="p">${linhas}${ondas}${topo("Agenda de pesca")}${ex}
  ${glow(540, 980, 460, "rgba(67,197,176,.3)")}
  <div class="txt"><h1>A hora boa de<br><em>pescar e pegar isca</em></h1>
  <p class="l">O app cruza maré, ondas, vento e chuva e mostra quando vale a pena sair.</p>
  <div class="pills" style="margin-top:28px">${pill(I.peixe, "Peixe")}${pill(I.isca, "Tatuí")}${pill(I.isca, "Corrupto")}${pill(I.sino, "Avisos")}</div></div>
  ${cel(T("02_agenda"), 380, "left:110px;top:720px;transform:rotate(-6deg)")}${cel(T("03_peixes_do_dia"), 380, "right:110px;top:760px;transform:rotate(6deg)")}
  <div class="seta" style="left:330px;top:690px"><i></i>Pesca às 07:00 · BOA</div>
  ${rod(3)}</div>`]);

P.push(["04_mare_clima", `<div class="p">${linhas}${ondas}${topo("Maré e clima")}${ex}
  ${glow(540, 980, 460, "rgba(67,197,176,.3)")}
  <div class="txt"><h1>O mar de Ubatuba,<br><em>hora a hora</em></h1>
  <p class="l">Previsão do tempo e do mar, ajustada para o nosso litoral.</p>
  <div class="pills" style="margin-top:28px">${pill(I.mare, "Maré")}${pill(I.onda, "Ondas")}${pill(I.vento, "Vento")}${pill(I.lua, "Lua")}${pill(I.agua, "Água")}</div></div>
  ${cel(T("04_mare"), 380, "left:110px;top:720px;transform:rotate(-6deg)")}${cel(T("05_clima_ondas"), 380, "right:110px;top:760px;transform:rotate(6deg)")}
  <div class="seta" style="right:120px;top:700px"><i></i>Coeficiente de maré</div>
  ${rod(4)}</div>`]);

P.push(["05_radio", `<div class="p azul">${topo("Rádio parceira")}${ex}
  ${glow(540, 980, 470, "rgba(140,211,255,.35)")}
  ${eq(60, 900, 300, 12)}${eq(760, 900, 300, 12)}
  <div class="txt"><div style="display:flex;align-items:center;gap:22px;margin-bottom:28px">${ca(104, "box-shadow:0 16px 40px rgba(0,0,0,.4)")}<div><span class="k" style="margin:0 0 6px">Apoio</span><div style="font-size:38px;font-weight:800">Costa Azul FM 103.1</div></div></div>
  <h1>A rádio de Ubatuba<br><em>dentro do app</em></h1>
  <div class="pills" style="margin-top:28px">${pill(I.play, "Ao vivo")}${pill(I.tela, "Com o app fechado")}${pill(I.radio, "No widget")}</div></div>
  ${cel(T("15_radio_tocando"), 420, "left:330px;top:720px")}
  ${rod(5)}</div>`]);

P.push(["06_widget", `<div class="p azul">${topo("Widget")}${ex}
  ${glow(540, 1000, 460, "rgba(140,211,255,.3)")}
  <div class="txt"><h1>O mar e a rádio<br><em>na tela inicial</em></h1>
  <p class="l">Nota da pesca, maré, ondas, vento, lua e o play da Costa Azul, sem abrir o app.</p></div>
  <div class="home" style="left:270px;top:610px;width:540px;height:1169px"><div class="tela">
    <div class="hora">07:00</div><div class="data">quinta-feira, 17 de dezembro</div>
    <div class="wg"><img src="${MAR}"><div class="bar"><img src="${CA}"><div><b>Costa Azul FM 103.1</b><span>Toque no play para ouvir</span></div><div class="pl">${play}</div></div></div>
    <div class="apps"><i class="cf">${A.logo}</i><i></i><i></i><i></i></div></div></div>
  <div class="seta" style="left:40px;top:960px"><i></i>Nota e maré</div>
  <div class="seta" style="right:40px;top:1110px"><i></i>Play da rádio</div>
  ${rod(6)}</div>`]);

P.push(["07_ubatuba", `<div class="p claro">${topo("Feito em Ubatuba")}
  <div class="txt"><div style="width:170px;margin-bottom:30px">${BAND.replace("class='band'", "class='band' style='width:170px;height:auto'")}</div>
  <h1>Para o caiçara<br><em>de Ubatuba</em></h1>
  <p class="l" style="width:560px">A bandeira da cidade como selo e, todo dia, uma curiosidade da nossa terra.</p></div>
  <div class="lista" style="position:absolute;left:72px;top:800px;width:520px;z-index:5">
    ${row(I.onda, "Lugar de muitas canoas", "o nome vem do tupi")}
    ${row(I.peixe, "Canoa e cerco caiçara", "a pesca de tradição")}
    ${row(I.ok, "São Pedro Pescador", "a festa do pescador")}
  </div>
  ${cel(T("13_feito_em_ubatuba"), 380, "right:56px;top:560px;transform:rotate(4deg)")}
  ${rod(7)}</div>`]);

P.push(["08_baixe", `<div class="p">${linhas}${ondas}${topo("Baixe grátis")}
  ${glow(540, 700, 420, "rgba(67,197,176,.3)")}
  <div class="txt" style="text-align:center"><h1>Baixe o <em>Pesca CF</em></h1><p class="l" style="margin-top:12px">Gratuito para Android</p></div>
  <div style="position:absolute;left:300px;top:400px;z-index:5"><div class="qrbox" style="width:480px">${QR}</div></div>
  <div class="passos" style="position:absolute;left:0;right:0;top:960px;z-index:5">
    <div class="passo"><div class="n">${I.cam}</div>Aponte a câmera<br>ou toque no link da bio</div>
    <div class="passo"><div class="n">${I.down}</div>Baixe o arquivo<br>do app</div>
    <div class="passo"><div class="n">${I.ok}</div>Abra e toque<br>em Instalar</div>
  </div>
  ${rod(8)}</div>`]);

const mpSt = (y) => `<div style="position:absolute;left:0;right:0;bottom:${y}px;display:flex;justify-content:center;z-index:6">${mpTag}</div>`;
const S = [];
S.push(["story_01_baixe", `<div class="p st">${linhas}${ondas}
  ${glow(540, 1100, 520, "rgba(67,197,176,.3)")}
  <div style="position:absolute;left:0;right:0;top:170px;display:flex;flex-direction:column;align-items:center;gap:24px;z-index:5">${logo(140)}${wm(84)}</div>
  <div style="position:absolute;left:60px;right:60px;top:500px;text-align:center;z-index:5"><span class="k">Pesca CF · app gratuito</span><h1 style="font-size:90px">O app de pesca<br><em>de Ubatuba</em></h1></div>
  <div style="position:absolute;left:270px;top:850px;z-index:5"><div class="qrbox" style="width:540px">${QR}</div></div>
  <div style="position:absolute;left:0;right:0;top:1490px;text-align:center;font-size:32px;font-weight:700;line-height:1.5;z-index:5">Aponte a câmera ou<br><span style="color:#9fd8ce">toque no link</span></div>
  <div style="position:absolute;left:0;right:0;bottom:230px;display:flex;justify-content:center;gap:14px;z-index:6"><div class="selo">${BAND}Feito em Ubatuba</div><div class="selo">${ca(42)}Apoio Costa Azul</div></div>
  ${mpSt(120)}</div>`]);
S.push(["story_02_app", `<div class="p st">${linhas}${ondas}
  ${glow(540, 1200, 560, "rgba(67,197,176,.32)")}
  <div style="position:absolute;left:60px;right:60px;top:160px;text-align:center;z-index:5"><div style="display:flex;justify-content:center;margin-bottom:34px">${wm(72)}</div><span class="k">Maré · vento · pesca</span><h1 style="font-size:86px">A hora boa de pescar,<br><em>na palma da mão</em></h1></div>
  ${cel(T("15_radio_tocando"), 380, "left:60px;top:780px;transform:rotate(-8deg)")}
  ${cel(T("01_tela_inicial"), 440, "left:320px;top:700px;z-index:3")}
  ${cel(T("04_mare"), 380, "right:60px;top:780px;transform:rotate(8deg)")}
  <div class="fade" style="height:620px;background:linear-gradient(rgba(4,19,26,0),rgba(4,19,26,.97) 50%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:230px;text-align:center;font-size:34px;font-weight:800;z-index:6">Baixe grátis: link na bio</div>
  ${mpSt(120)}</div>`]);
S.push(["story_03_radio", `<div class="p st azul">
  ${glow(540, 1250, 560, "rgba(140,211,255,.35)")}
  ${eq(40, 1100, 360, 12)}${eq(780, 1100, 360, 12)}
  <div style="position:absolute;left:60px;right:60px;top:160px;text-align:center;z-index:5"><div style="display:flex;justify-content:center;margin-bottom:34px">${ca(160, "box-shadow:0 20px 50px rgba(0,0,0,.4)")}</div><span class="k">Apoio · rádio parceira</span><h1 style="font-size:84px">Costa Azul FM 103.1<br><em>dentro do app</em></h1></div>
  ${cel(T("15_radio_tocando"), 480, "left:300px;top:760px")}
  <div class="fade" style="height:620px;background:linear-gradient(rgba(6,21,40,0),rgba(6,21,40,.97) 50%)"></div>
  <div style="position:absolute;left:0;right:0;bottom:230px;text-align:center;font-size:32px;font-weight:800;z-index:6">Ouça ao vivo no Pesca CF</div>
  ${mpSt(120)}</div>`]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const [lista, h] of [[P, 1350], [S, 1920]]) {
    const q = await b.newPage({ viewport: { width: 1080, height: h }, deviceScaleFactor: 1 });
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${lista.map((x) => x[1]).join("")}</body></html>`;
    await q.setContent(html, { waitUntil: "load" }); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(600);
    const els = await q.$$(".p");
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: OUT + lista[i][0] + ".png" });
  }
  await b.close(); console.log("ok");
})();
