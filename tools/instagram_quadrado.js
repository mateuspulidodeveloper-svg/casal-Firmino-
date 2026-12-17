const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const D = (process.env.CF_CAPS || ".") + "/";
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/instagram/";
const b64 = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
const T = (n) => b64(D + "caps/" + n + ".png");
const E = (n) => b64(D + "els/" + n + ".png");
const CA = b64("/home/user/casal-Firmino-/app/parts/radio_logo.png");
const BAND = fs.readFileSync("/home/user/casal-Firmino-/app/parts/bandeira_ubatuba.svg", "utf8").replace("<svg ", "<svg class='band' ");
const QR = fs.readFileSync(D + "qr.svg", "utf8").replace("<svg ", "<svg class='qr' ");
const MAR = b64(D + "widget_mar.png");
const MP = A.mp.replace("class='mp'", "class='mpl'");
const logo = (w) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${w * .24}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const ca = (w, x) => `<img src="${CA}" style="width:${w}px;height:${w}px;border-radius:50%;display:block;flex:0 0 auto;${x || ""}">`;
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${Math.round(w * 2.164)}px;${extra || ""}"><img src="${img}"></div>`;
const flt = (img, w, extra) => `<div class="flt" style="width:${w}px;${extra || ""}"><img src="${img}"></div>`;
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  peixe: ic('<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/>'),
  isca: ic('<path d="M12 3v9a4 4 0 1 1-4-4"/><circle cx="12" cy="3" r="1"/>'),
  lei: ic('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  livro: ic('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'),
  mapa: ic('<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>'),
  sino: ic('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>'),
  play: ic('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>'),
  tela: ic('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'),
  radio: ic('<rect x="3" y="9" width="18" height="12" rx="3"/><path d="M7 9 17 4"/><circle cx="15.5" cy="15" r="2.6"/><path d="M6.5 13.5h3M6.5 16.5h3"/>'),
  gratis: ic('<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>'),
  cadeado: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  medalha: ic('<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1.5 8 5-3 5 3-1.5-8"/>'),
  cam: ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  down: ic('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'),
  ok: ic('<path d="m5 12 5 5 9-10"/>'),
};
const play = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg>';
const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7;background:#000}
.q{width:1080px;height:1080px;position:relative;overflow:hidden;background:linear-gradient(150deg,#0f4250 0%,#0a2a34 55%,#051419 100%)}
.q.mar{background:linear-gradient(155deg,#0d3b5c 0%,#0a2740 55%,#05131f 100%)}
.q.verde{background:linear-gradient(150deg,#0e4a45 0%,#09302d 55%,#041714 100%)}
.q.azul{background:linear-gradient(145deg,#2f9be6 0%,#1767b0 45%,#0a2f5c 100%)}
.q.areia{background:linear-gradient(155deg,#fbf6ec 0%,#efe3cb 100%);color:#16323b}
.luz{position:absolute;border-radius:50%;pointer-events:none}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.areia .wm .c{color:#2a8c80}.areia .wm .f{background-image:linear-gradient(100deg,#c9963a,#a8741f 50%,#c9963a)}
.k{display:inline-flex;align-items:center;gap:10px;font-size:19px;font-weight:800;letter-spacing:4px;text-transform:uppercase;color:#5fd6c2;margin-bottom:16px}
.azul .k{color:#d6eeff}.areia .k{color:#2a8c80}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:76px;line-height:1.02;letter-spacing:-1px}
h1 em{font-style:italic;color:#f2c45a}.azul h1 em{color:#ffe08a}.areia h1 em{color:#b8862f}
.sub{font-size:27px;line-height:1.38;color:rgba(232,243,245,.86);margin-top:16px}
.areia .sub{color:#4b6166}
.cel{position:absolute;border-radius:46px;padding:11px;background:linear-gradient(145deg,#3a4d55,#0b1317);box-shadow:0 50px 100px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.12)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:36px;display:block}
.cel::before{content:"";position:absolute;top:21px;left:50%;width:70px;height:19px;border-radius:12px;background:#05090b;transform:translateX(-50%);z-index:2}
.flt{position:absolute;border-radius:26px;overflow:hidden;box-shadow:0 34px 80px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.14);z-index:4}
.flt img{width:100%;display:block}
.logo{overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45)}
.band{display:block;border-radius:4px;box-shadow:0 0 0 2px rgba(255,255,255,.3),0 10px 24px rgba(0,0,0,.3)}
.badge{display:inline-flex;align-items:center;gap:12px;padding:11px 20px 11px 12px;border-radius:40px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:20px;font-weight:800}
.badge svg{width:30px;height:30px;color:#5fd6c2}
.badge .band{width:44px;height:auto;border-radius:3px}
.areia .badge{background:#fff;border-color:rgba(22,50,59,.1);box-shadow:0 8px 20px rgba(22,50,59,.08)}
.apoio{display:inline-flex;align-items:center;gap:16px;padding:12px 26px 12px 12px;border-radius:50px;background:linear-gradient(135deg,#2f9be6,#1767b0);box-shadow:0 16px 40px rgba(23,103,176,.45),0 0 0 2px rgba(255,255,255,.25)}
.apoio small{display:block;font-size:14px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#d6eeff}
.apoio b{display:block;font-size:24px;color:#fff}
.mp{position:absolute;right:52px;bottom:40px;display:flex;align-items:center;gap:10px;opacity:.7;z-index:9;color:rgba(230,242,245,.85)}
.areia .mp{color:#5f7479}
.mp .mpl{width:42px;height:auto}
.mp small{display:block;font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.8;line-height:1}
.mp b{display:block;font-size:16px;font-weight:700;line-height:1.3}
.ig{position:absolute;left:52px;bottom:46px;font-size:17px;font-weight:600;color:rgba(230,242,245,.6);z-index:9}
.areia .ig{color:#7b8c8f}
.ex{position:absolute;left:52px;top:30px;font-size:12px;color:rgba(230,242,245,.35);z-index:9}
.areia .ex{color:rgba(22,50,59,.35)}
.etq{position:absolute;z-index:6;display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:18px;background:#fff;color:#0b2a33;font-size:21px;font-weight:800;box-shadow:0 18px 40px rgba(0,0,0,.35)}
.etq i{width:12px;height:12px;border-radius:50%;background:#2bb39d;box-shadow:0 0 0 6px rgba(43,179,157,.22)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.cx{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);border-radius:26px;padding:26px 22px}
.cx .i{width:64px;height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,rgba(95,214,194,.35),rgba(95,214,194,.1));color:#8ff0df;margin-bottom:16px}
.cx .i svg{width:34px;height:34px}
.cx b{display:block;font-size:26px;line-height:1.15}
.cx span{display:block;font-size:18px;line-height:1.35;color:rgba(230,242,245,.7);margin-top:6px}
.qrbox{background:#fff;border-radius:36px;padding:28px;box-shadow:0 40px 90px rgba(0,0,0,.5)}
.qr{width:100%;height:auto;display:block}
.passo{display:flex;align-items:center;gap:16px;font-size:23px;font-weight:700;margin-bottom:20px}
.passo .n{flex:0 0 54px;height:54px;border-radius:50%;background:#5fd6c2;color:#05222a;display:flex;align-items:center;justify-content:center}
.passo .n svg{width:28px;height:28px}
.home{position:absolute;border-radius:46px;padding:11px;background:linear-gradient(145deg,#3a4d55,#0b1317);box-shadow:0 50px 100px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.12)}
.home .tela{position:relative;width:100%;height:100%;border-radius:36px;overflow:hidden;background:linear-gradient(170deg,#58a2cf 0%,#1e5a86 50%,#10304e 100%)}
.home .hora{position:absolute;top:66px;left:0;right:0;text-align:center;font-size:82px;font-weight:300;color:#fff}
.home .data{position:absolute;top:166px;left:0;right:0;text-align:center;font-size:20px;color:rgba(255,255,255,.88)}
.wg{position:absolute;left:16px;right:16px;top:240px;display:flex;flex-direction:column;gap:6px}
.wg>img{width:100%;display:block;border-radius:22px}
.wg .bar{height:84px;border-radius:26px;background:rgba(15,58,69,.96);display:flex;align-items:center;padding:0 12px 0 14px;gap:12px}
.wg .bar img{width:56px;height:56px;border-radius:50%}
.wg .bar div{flex:1;display:flex;flex-direction:column}
.wg .bar b{font-size:19px;color:#fff;white-space:nowrap}.wg .bar span{font-size:15px;color:#A9CFC8;white-space:nowrap}
.wg .bar .pl{flex:0 0 60px;width:60px;height:60px;border-radius:50%;background:#2A8FD6;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(42,143,214,.3)}
.wg .pl svg{width:30px}
.tl{display:flex;align-items:flex-start;gap:14px}
.tlm{display:flex;flex-direction:column;align-items:center;gap:8px;width:136px}
.tlm b{font-size:16px;font-weight:800;white-space:nowrap}
.tlm .mc{box-shadow:0 12px 30px rgba(0,0,0,.35),0 0 0 2px rgba(255,255,255,.35)}
.tlp{margin-top:18px;width:30px;height:30px;border-radius:50%;background:#f2c45a;color:#1d1503;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.parc{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:10px 22px 10px 10px;border-radius:40px;background:rgba(4,16,22,.72);border:1px solid rgba(255,255,255,.14);z-index:9;white-space:nowrap;backdrop-filter:blur(8px)}
.parc b{font-size:17px;font-weight:700;color:#eaf4f5}
.parc i{width:1px;height:26px;background:rgba(255,255,255,.22);margin:0 6px}
.areia .parc{background:rgba(255,255,255,.85);border-color:rgba(22,50,59,.12)}.areia .parc b{color:#16323b}
.mc{display:inline-flex;flex:0 0 auto;overflow:hidden;align-items:center;justify-content:center;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
.mc img{width:100%;height:100%;object-fit:cover;display:block}
.mcmp{background:linear-gradient(150deg,#123a45,#061a20)}
.mcmp .mpl{width:74%;height:auto}
.trio{position:absolute;left:50px;right:50px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:22px;z-index:5}
.pc{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:34px 18px 30px;border-radius:30px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15)}
.pc .mc{box-shadow:0 20px 50px rgba(0,0,0,.45),0 0 0 3px rgba(255,255,255,.35)}
.pc small{display:block;margin-top:24px;font-size:15px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#9fd8ce}
.pc b{display:block;font-size:30px;line-height:1.1;margin-top:8px}
.pc span{display:block;font-size:18px;line-height:1.35;color:rgba(232,243,245,.75);margin-top:10px;min-height:48px}
.pc em{display:inline-flex;align-items:center;gap:8px;margin-top:16px;font-style:normal;font-size:18px;font-weight:800;padding:8px 14px;border-radius:20px;background:rgba(255,255,255,.1)}
.pc em svg{width:20px;height:20px}
.mais{position:absolute;z-index:6;width:46px;height:46px;border-radius:50%;background:#f2c45a;color:#1d1503;font-size:34px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(0,0,0,.4)}
`;
const luz = (x, y, r, c) => `<div class="luz" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;background:radial-gradient(circle,${c} 0%,transparent 68%)"></div>`;
const mp = `<div class="mp">${MP}<div><small>app por</small><b>@mateus_pulido</b></div></div>`;
const LOGO_CF = A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ");
const marca = (q, w) => q === "cf" ? `<span class="mc" style="width:${w}px;height:${w}px;border-radius:${w * .26}px">${LOGO_CF}</span>` : q === "mp" ? `<span class="mc mcmp" style="width:${w}px;height:${w}px;border-radius:${w * .26}px">${MP}</span>` : `<span class="mc" style="width:${w}px;height:${w}px;border-radius:50%"><img src="${CA}"></span>`;
const trioLinha = (w) => `<div class="tl"><div class="tlm">${marca("cf", w)}<b>Casal Firmino</b></div><span class="tlp">+</span><div class="tlm">${marca("mp", w)}<b>Mateus Pulido</b></div><span class="tlp">+</span><div class="tlm">${marca("ca", w)}<b>Costa Azul FM</b></div></div>`;
const pe = () => `<div class="parc">${marca("cf", 40)}<b>@firminocasal</b><i></i>${marca("mp", 40)}<b>@mateus_pulido</b><i></i>${marca("ca", 40)}<b>@costaazulfm</b></div>`;
const ex = `<div class="ex">telas com dados de exemplo</div>`;
const etq = (t, x) => `<div class="etq" style="${x}"><i></i>${t}</div>`;
const P = [];

P.push(["01_capa", `<div class="q">${luz(820, 560, 520, "rgba(95,214,194,.28)")}${luz(140, 120, 360, "rgba(242,196,90,.12)")}
  <div style="position:absolute;left:60px;top:70px;width:560px;z-index:5">
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:46px">${logo(92)}${wm(60)}</div>
    <span class="k">Pesca CF · grátis</span>
    <h1 style="font-size:84px">O app de pesca<br><em>de Ubatuba</em></h1>
    <p class="sub">Maré, vento, ondas e a hora boa de pescar e pegar isca. Tudo num lugar só.</p>
    <div style="display:flex;flex-direction:column;align-items:flex-start;gap:14px;margin-top:34px">
      <div class="k" style="margin:0">Uma parceria de Ubatuba</div>
      ${trioLinha(64)}
      <div class="badge">${BAND}Feito em Ubatuba</div>
    </div>
  </div>
  ${cel(T("01_tela_inicial"), 380, "left:650px;top:120px;transform:rotate(6deg)")}
  ${flt(E("slider"), 420, "left:560px;top:760px;transform:rotate(-3deg)")}
  ${ex}${pe()}</div>`]);

P.push(["02_parceria", `<div class="q">${luz(540, 620, 600, "rgba(95,214,194,.2)")}${luz(180, 860, 340, "rgba(47,155,230,.22)")}${luz(900, 860, 340, "rgba(242,196,90,.14)")}
  <div style="position:absolute;left:0;right:0;top:62px;text-align:center;z-index:5">
    <div style="font-size:30px;font-weight:900;letter-spacing:10px;margin-bottom:26px;color:#fff">PESCA CF</div>
    <span class="k">Uma parceria de Ubatuba</span>
    <h1 style="font-size:70px">Três nomes daqui,<br><em>um app para o pescador</em></h1>
  </div>
  <div class="trio" style="top:440px">
    <div class="pc">${marca("cf", 150)}<small>Inspiração</small><b>Casal Firmino</b><span>Stefani e Fernando, casal de pescadores de Ubatuba</span><em><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>@firminocasal</em></div>
    <div class="pc">${marca("mp", 150)}<small>Criação do app</small><b>Mateus Pulido</b><span>Ideia, telas e desenvolvimento do Pesca CF</span><em><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>@mateus_pulido</em></div>
    <div class="pc">${marca("ca", 150)}<small>Rádio parceira</small><b>Costa Azul FM</b><span>103.1, a rádio de Ubatuba e região, ao vivo no app</span><em><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>@costaazulfm</em></div>
  </div>
  <div class="mais" style="left:345px;top:550px">+</div><div class="mais" style="left:689px;top:550px">+</div>
  <div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font-size:24px;font-weight:700;color:rgba(232,243,245,.85);z-index:5">Pesca CF · grátis para Android · link na bio</div>
  </div>`]);

P.push(["03_hora_boa", `<div class="q mar">${luz(540, 760, 560, "rgba(95,214,194,.22)")}
  <div style="position:absolute;left:0;right:0;top:64px;text-align:center;z-index:5">
    <span class="k">Nota da pesca</span>
    <h1>Saiba a <em>hora boa</em><br>antes de sair de casa</h1>
  </div>
  ${cel(T("01_tela_inicial"), 360, "left:360px;top:330px")}
  ${flt(E("hero"), 470, "left:40px;top:440px;transform:rotate(-4deg)")}
  ${flt(E("slider"), 460, "right:40px;top:700px;transform:rotate(3deg)")}
  ${etq("ÓTIMA · BOA · REGULAR · FRACA", "right:60px;top:610px")}
  ${ex}${pe()}</div>`]);

P.push(["04_mare", `<div class="q">${luz(540, 720, 560, "rgba(95,214,194,.25)")}
  <div style="position:absolute;left:60px;top:64px;width:960px;z-index:5">
    <span class="k">Maré e clima</span>
    <h1>A maré de Ubatuba<br><em>na palma da mão</em></h1>
  </div>
  ${flt(E("mare"), 640, "left:60px;top:350px;transform:rotate(-2deg)")}
  ${flt(E("coef"), 500, "right:40px;top:760px;transform:rotate(3deg)")}
  ${etq("Maré alta e baixa com horário", "right:50px;top:300px")}
  ${ex}${pe()}</div>`]);

P.push(["05_isca_peixe", `<div class="q verde">${luz(760, 620, 520, "rgba(95,214,194,.25)")}
  <div style="position:absolute;left:60px;top:64px;width:960px;z-index:5">
    <span class="k">Agenda de pesca</span>
    <h1>Peixe, tatuí e corrupto<br><em>na hora certa</em></h1>
  </div>
  ${flt(E("agenda"), 500, "left:50px;top:330px;transform:rotate(-3deg)")}
  ${flt(E("peixes"), 470, "right:40px;top:420px;transform:rotate(3deg)")}
  ${etq("68 peixes da região", "right:120px;top:360px")}
  ${ex}${pe()}</div>`]);

P.push(["06_costa_azul", `<div class="q azul">${luz(820, 640, 560, "rgba(255,255,255,.2)")}${luz(120, 120, 380, "rgba(255,224,138,.15)")}
  <div style="position:absolute;left:60px;top:66px;width:560px;z-index:5">
    <div style="display:flex;align-items:center;gap:22px;margin-bottom:34px">${ca(120, "box-shadow:0 20px 50px rgba(0,0,0,.35),0 0 0 4px rgba(255,255,255,.55)")}<div><div class="k" style="margin:0 0 4px">Rádio parceira</div><div style="font-size:38px;font-weight:900;line-height:1.05">Costa Azul<br>FM 103.1</div></div></div>
    <h1 style="font-size:70px">A rádio de Ubatuba<br><em>toca no app</em></h1>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:30px">
      <div class="badge">${I.play}Ao vivo, com um toque</div>
      <div class="badge">${I.tela}Toca com o app fechado</div>
      <div class="badge">${I.radio}Play direto no widget</div>
    </div>
  </div>
  ${cel(T("15_radio_tocando"), 360, "left:660px;top:160px;transform:rotate(5deg)")}
  ${flt(E("radio"), 420, "left:560px;top:640px;transform:rotate(-3deg)")}
  ${pe()}</div>`]);

P.push(["07_widget", `<div class="q mar">${luz(760, 600, 520, "rgba(140,211,255,.25)")}
  <div style="position:absolute;left:60px;top:80px;width:500px;z-index:5">
    <span class="k">Widget</span>
    <h1 style="font-size:70px">O mar e a rádio<br><em>na tela inicial</em></h1>
    <p class="sub">Nota da pesca, maré, ondas, vento e lua. E o play da Costa Azul, sem abrir o app.</p>
  </div>
  <div class="home" style="left:590px;top:100px;width:440px;height:952px"><div class="tela">
    <div class="hora">07:00</div><div class="data">quinta-feira, 17 de dezembro</div>
    <div class="wg"><img src="${MAR}"><div class="bar"><img src="${CA}"><div><b>Costa Azul FM 103.1</b><span>Toque no play para ouvir</span></div><div class="pl">${play}</div></div></div>
  </div></div>
  ${etq("Um toque e a rádio toca", "left:250px;top:560px")}
  ${ex}${pe()}</div>`]);

P.push(["08_muito_mais", `<div class="q">${luz(540, 540, 600, "rgba(95,214,194,.16)")}
  <div style="position:absolute;left:60px;right:60px;top:64px;z-index:5;display:flex;justify-content:space-between;align-items:flex-end">
    <div><span class="k">E muito mais</span><h1>Feito por quem pesca,<br><em>para quem pesca</em></h1></div>
    <div style="width:130px">${BAND.replace("class='band'", "class='band' style='width:130px;height:auto'")}</div>
  </div>
  <div class="grid" style="position:absolute;left:60px;right:60px;top:360px;z-index:5">
    <div class="cx"><div class="i">${I.peixe}</div><b>68 peixes</b><span>Foto, época e a isca de cada um</span></div>
    <div class="cx"><div class="i">${I.lei}</div><b>Pesca legal</b><span>Licença, tamanho mínimo e defeso</span></div>
    <div class="cx"><div class="i">${I.sino}</div><b>Avisos</b><span>Hora boa, isca e maré no celular</span></div>
    <div class="cx"><div class="i">${I.livro}</div><b>Diário</b><span>Suas pescarias com fotos e lugares</span></div>
    <div class="cx"><div class="i">${I.mapa}</div><b>Mapa offline</b><span>Seus pontos, mesmo sem internet</span></div>
    <div class="cx"><div class="i">${I.medalha}</div><b>Medalhas</b><span>Complete a coleção de peixes</span></div>
  </div>
  ${pe()}</div>`]);

P.push(["09_baixe", `<div class="q">${luz(300, 560, 480, "rgba(95,214,194,.25)")}
  <div style="position:absolute;left:60px;top:150px;z-index:5"><div class="qrbox" style="width:440px">${QR}</div>
    <div style="text-align:center;margin-top:20px;font-size:19px;font-weight:800;letter-spacing:4px;text-transform:uppercase;color:#9fd8ce">ou link na bio</div></div>
  <div style="position:absolute;left:560px;top:110px;width:470px;z-index:5">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:30px">${logo(78)}${wm(50)}</div>
    <span class="k">Grátis · Android</span>
    <h1 style="font-size:72px">Baixe<br><em>agora</em></h1>
    <div style="margin-top:30px">
      <div class="passo"><div class="n">${I.cam}</div>Aponte a câmera</div>
      <div class="passo"><div class="n">${I.down}</div>Baixe o app</div>
      <div class="passo"><div class="n">${I.ok}</div>Toque em Instalar</div>
    </div>
  </div>
  <div style="position:absolute;left:60px;right:60px;top:790px;display:flex;justify-content:center;z-index:5">
    <div style="text-align:center"><div class="k" style="margin-bottom:14px">Uma parceria de Ubatuba</div>${trioLinha(70)}</div>
  </div>
  ${pe()}</div>`]);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) if (/^0\d_.*\.png$/.test(f)) fs.unlinkSync(OUT + f);
  const b = await chromium.launch();
  const q = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${P.map((x) => x[1]).join("")}</body></html>`;
  await q.setContent(html, { waitUntil: "load" }); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(600);
  const els = await q.$$(".q");
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: OUT + P[i][0] + ".png" });
  await b.close(); console.log("ok", els.length);
})();
