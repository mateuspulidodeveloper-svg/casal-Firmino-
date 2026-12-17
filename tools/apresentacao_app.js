const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync(process.env.CF_ASSETS || "assets.json", "utf8"));
const D = (process.env.CF_CAPS || ".") + "/";
const OUT = "/home/user/casal-Firmino-/docs/midia-kit/";
const OUTP = OUT + "apresentacao/";
const b64 = (f, t) => "data:" + (t || "image/png") + ";base64," + fs.readFileSync(f).toString("base64");
const T = (n) => b64(D + "caps/" + n + ".png");
const CA = b64("/home/user/casal-Firmino-/app/parts/radio_logo.png");
const BAND = fs.readFileSync("/home/user/casal-Firmino-/app/parts/bandeira_ubatuba.svg", "utf8").replace("<svg ", "<svg class='band' ");
const QR = fs.readFileSync(D + "qr.svg", "utf8").replace("<svg ", "<svg class='qr' ");
const MAR = b64(D + "widget_mar.png");
const LINK = "raw.githubusercontent.com/mateuspulidodeveloper-svg/casal-Firmino-/HEAD/docs/download/CasalFirmino.apk";
const ig = `<svg class="igi" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>`;
const logo = (w) => `<div class="logo" style="width:${w}px;height:${w}px;border-radius:${w * .24}px">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const ca = (w) => `<img src="${CA}" style="width:${w}px;height:${w}px;border-radius:50%;display:block;box-shadow:0 20px 50px rgba(0,0,0,.4)">`;
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${Math.round(w * 2.164)}px;${extra || ""}"><img src="${img}"></div>`;
const ic = (d) => `<svg viewBox="0 0 24 24" class="ic" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  nota: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  mare: ic('<path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M12 3v6M9 6l3 3 3-3"/>'),
  vento: ic('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>'),
  hora: ic('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  radio: ic('<rect x="3" y="9" width="18" height="12" rx="3"/><path d="M7 9 17 4"/><circle cx="15.5" cy="15" r="2.6"/><path d="M6.5 13.5h3M6.5 16.5h3"/>'),
  isca: ic('<path d="M12 3v9a4 4 0 1 1-4-4"/><circle cx="12" cy="3" r="1"/>'),
  peixe: ic('<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/>'),
  lei: ic('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  onda: ic('<path d="M2 16c3 0 3-4 6-4s3 4 6 4 3-4 6-4"/><path d="M2 20c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/>'),
  sol: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  medalha: ic('<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1.5 8 5-3 5 3-1.5-8"/>'),
  sino: ic('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>'),
  tela: ic('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'),
  play: ic('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>'),
  cadeado: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  gratis: ic('<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/>'),
};
const css = `${A.fonts}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,Roboto,Arial,sans-serif;color:#f2f7f7}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;background:radial-gradient(110% 90% at 70% 30%,#124654 0%,#0a2c37 50%,#05151b 100%)}
.s.azul{background:radial-gradient(110% 90% at 30% 20%,#1f6fb8 0%,#0f3f73 45%,#071a30 100%)}
.s.claro{background:linear-gradient(160deg,#f7f1e5,#ece2cf);color:#16323b}
.ondas{position:absolute;left:0;right:0;bottom:0;height:300px;opacity:.5}
.wm{display:flex;flex-direction:column;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.1em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.claro .wm .c{color:#2a8c80}.claro .wm .f{background-image:linear-gradient(100deg,#c9963a,#a8741f 50%,#c9963a)}
.topo{position:absolute;top:52px;left:90px;right:90px;display:flex;justify-content:space-between;align-items:center;font-size:19px;letter-spacing:4px;text-transform:uppercase;color:rgba(200,225,230,.55)}
.claro .topo{color:#7b8c8f}
.topo .wm{font-size:40px;text-transform:none;letter-spacing:0}
.k{display:inline-block;font-size:20px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#43C5B0;margin-bottom:16px}
.azul .k{color:#8cd3ff}.claro .k{color:#2a8c80}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:70px;line-height:1.06;letter-spacing:-.5px}
h1 em{font-style:italic;color:#f2c45a}.azul h1 em{color:#8cd3ff}.claro h1 em{color:#b8862f}
p.l{font-size:26px;line-height:1.5;color:rgba(228,240,242,.84);margin-top:20px}
.claro p.l{color:#4b6166}
.cel{position:absolute;border-radius:44px;padding:10px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:35px;display:block}
.cel::before{content:"";position:absolute;top:20px;left:50%;width:70px;height:18px;border-radius:12px;background:#05090b;transform:translateX(-50%);z-index:2}
.logo{overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.5)}
.ic{width:40px;height:40px;flex:0 0 auto}
.it{display:flex;gap:20px;align-items:flex-start;margin-bottom:26px}
.it .ic{color:#43C5B0;margin-top:2px}.azul .it .ic{color:#8cd3ff}.claro .it .ic{color:#2a8c80}
.it b{display:block;font-size:28px;margin-bottom:4px}
.it span{display:block;font-size:21px;line-height:1.45;color:rgba(228,240,242,.76)}
.claro .it span{color:#5f7479}
.co{position:absolute;width:420px;display:flex;gap:16px;align-items:flex-start}
.co .n{flex:0 0 46px;height:46px;border-radius:50%;background:#43C5B0;color:#05222a;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 6px rgba(67,197,176,.18)}
.co b{display:block;font-size:26px;margin-bottom:4px}
.co span{display:block;font-size:19.5px;line-height:1.42;color:rgba(228,240,242,.76)}
.co.dir{text-align:right;flex-direction:row-reverse}
.linha{position:absolute;height:2px;background:linear-gradient(90deg,rgba(67,197,176,.0),rgba(67,197,176,.75));transform-origin:left center}
.rod{position:absolute;bottom:40px;left:90px;right:90px;display:flex;justify-content:space-between;font-size:17px;color:rgba(200,225,230,.5)}
.claro .rod{color:#8a9a9d}
.rod .mpl{width:40px;height:auto}
.igi{width:26px;height:26px;vertical-align:-5px;margin-right:6px}
.band{display:block;border-radius:6px;box-shadow:0 0 0 2px rgba(255,255,255,.25),0 14px 30px rgba(0,0,0,.35)}
.selo{display:inline-flex;align-items:center;gap:14px;padding:12px 20px 12px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);font-size:19px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:rgba(228,240,242,.85)}
.selo .band{width:56px;height:auto;border-radius:4px}
.claro .selo{background:rgba(255,255,255,.7);border-color:rgba(22,50,59,.12);color:#16323b}
.chip{display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:30px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:19px;font-weight:700;margin:0 10px 12px 0}
.qrbox{background:#fff;border-radius:36px;padding:34px;box-shadow:0 40px 90px rgba(0,0,0,.45)}
.qr{width:100%;height:auto;display:block}
.num{flex:0 0 58px;height:58px;border-radius:50%;background:#43C5B0;color:#05222a;font-weight:900;font-size:28px;display:flex;align-items:center;justify-content:center}
.passo{display:flex;gap:20px;align-items:center;margin-bottom:24px}
.passo b{display:block;font-size:27px}.passo span{font-size:20px;color:rgba(228,240,242,.76)}
.home{position:absolute;border-radius:44px;padding:10px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.home .tela{position:relative;width:100%;height:100%;border-radius:35px;overflow:hidden;background:linear-gradient(170deg,#3d7ea6 0%,#1e4d72 45%,#0f2a44 100%)}
.home .hora{position:absolute;top:70px;left:0;right:0;text-align:center;font-size:76px;font-weight:300;color:#fff;letter-spacing:-1px}
.home .data{position:absolute;top:166px;left:0;right:0;text-align:center;font-size:19px;color:rgba(255,255,255,.85)}
.wg{position:absolute;left:14px;right:14px;top:250px;display:flex;flex-direction:column;gap:6px}
.wg img{width:100%;display:block;border-radius:20px}
.wg .bar{height:76px;border-radius:24px;background:rgba(15,58,69,.95);display:flex;align-items:center;padding:0 10px 0 12px;gap:12px}
.wg .bar img{width:50px;height:50px;border-radius:50%}
.wg .bar div{flex:1;display:flex;flex-direction:column}
.wg .bar b{font-size:17px;color:#fff;white-space:nowrap}.wg .bar span{font-size:13.5px;color:#A9CFC8;white-space:nowrap}
.wg .bar .pl{flex:0 0 54px;width:54px;height:54px;border-radius:50%;background:#2A8FD6;display:flex;align-items:center;justify-content:center}
.wg .pl svg{width:30px}
.apps{position:absolute;left:30px;right:30px;bottom:40px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px;justify-items:center}
.apps i{display:block;width:74px;height:74px;border-radius:22px;background:rgba(255,255,255,.18)}
.apps .cf{overflow:hidden;background:none}
.apps .cf svg{width:100%;height:100%;display:block}
.aviso{position:absolute;right:90px;bottom:40px;font-size:15px;color:rgba(200,225,230,.45)}
`;
const MP = A.mp.replace("class='mp'", "class='mpl'");
const mpRod = `<span style="display:flex;align-items:center;gap:12px">telas com dados de exemplo · app por ${MP}@mateus_pulido</span>`;
const ondas = `<svg class="ondas" viewBox="0 0 1920 300" preserveAspectRatio="none"><path d="M0 90 C320 50 560 130 960 90 S1600 50 1920 90 V300 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 160 C360 120 640 200 1000 160 S1660 120 1920 170 V300 H0Z" fill="#43C5B0" opacity=".08"/><path d="M0 230 C380 190 700 270 1040 230 S1680 200 1920 240 V300 H0Z" fill="#43C5B0" opacity=".1"/></svg>`;
const TOTAL = 10;
const topo = (n, t) => `<div class="topo">${wm(40)}<span>${t} · ${n}/${TOTAL}</span></div>`;
const rod = `<div class="rod"><span>Pesca CF · o app de pesca de Ubatuba · gratuito para Android</span>${mpRod}</div>`;
const it = (i, b, s) => `<div class="it">${i}<div><b>${b}</b><span>${s}</span></div></div>`;
const co = (n, b, s, x, y, dir) => `<div class="co${dir ? " dir" : ""}" style="left:${x}px;top:${y}px"><div class="n">${n}</div><div><b>${b}</b><span>${s}</span></div></div>`;
const S = [];

S.push(`<div class="s">${ondas}
  <div style="position:absolute;left:110px;top:130px;width:980px">
    <div style="display:flex;align-items:center;gap:36px">${logo(170)}${wm(96)}</div>
    <div class="k" style="margin-top:60px">Pesca CF · versão 5.0</div>
    <h1>O app de pesca<br><em>de Ubatuba</em></h1>
    <p class="l" style="width:840px">Maré, ondas, vento, lua e a melhor hora para pescar e pegar isca, calculados para o nosso litoral. Com os peixes da região, as regras da pesca e a rádio Costa Azul ao vivo.</p>
    <div style="display:flex;gap:22px;align-items:center;margin-top:44px">
      <div class="selo">${BAND}Feito em Ubatuba</div>
      <div class="selo">${ca(46).replace("box-shadow:0 20px 50px rgba(0,0,0,.4)", "")}Apoio Costa Azul FM 103.1</div>
    </div>
  </div>
  ${cel(T("01_tela_inicial"), 430, "right:330px;top:120px;transform:rotate(-4deg)")}${cel(T("15_radio_tocando"), 400, "right:70px;top:90px;transform:rotate(4deg)")}
  <div class="rod"><span>Ubatuba · SP · 2026 · gratuito para Android</span>${mpRod.replace("telas com dados de exemplo · ", "")}</div></div>`);

S.push(`<div class="s">${topo(2, "A tela inicial")}
  <div style="position:absolute;left:90px;top:120px;width:1740px;text-align:center"><div class="k">A tela inicial</div><h1 style="font-size:58px">Tudo o que o pescador precisa, <em>numa tela só</em></h1></div>
  ${cel(T("01_tela_inicial"), 380, "left:770px;top:290px")}
  ${co(1, "Temperatura e tempo", "Calor de agora e se o tempo está estável, melhorando ou piorando.", 250, 330, true)}
  ${co(2, "Maré agora", "Altura da maré, se está enchendo ou vazando e a próxima maré baixa.", 250, 520, true)}
  ${co(3, "Vento, chuva e pressão", "Vento, chance de chuva, pressão do ar e temperatura da água do mar.", 250, 710, true)}
  ${co(4, "Escolha o dia e a hora", "Toque no dia e arraste a hora: o app recalcula tudo para aquele momento.", 1250, 330)}
  ${co(5, "Nota da pesca", "ÓTIMA, BOA, REGULAR ou FRACA: a nota da pesca na hora escolhida.", 1250, 520)}
  ${co(6, "Rádio ao vivo", "O botão redondo da Costa Azul fica na tela: um toque e a rádio toca.", 1250, 710)}
  ${rod}</div>`);

S.push(`<div class="s">${ondas}${topo(3, "Agenda de pesca")}
  <div style="position:absolute;left:90px;top:170px;width:860px">
    <div class="k">Agenda</div>
    <h1>A melhor hora para<br><em>pescar e pegar isca</em></h1>
    <p class="l">O app cruza maré, ondas, vento e chuva e mostra quando vale a pena sair de casa.</p>
    <div style="margin-top:40px">
      ${it(I.peixe, "Pesca agora", "Nota da pesca na hora, com o motivo: vento fraco, pouca chuva, maré mexendo.")}
      ${it(I.isca, "Tatuí e corrupto", "A hora boa para cada isca de praia: tatuí com mar calmo, corrupto com maré seca.")}
      ${it(I.hora, "Próximas janelas boas", "Próxima boa hora de pesca e as próximas marés boas dos próximos dias.")}
      ${it(I.sino, "Avisos no celular", "Avisa antes da hora boa de pescar, da hora de pegar isca e das marés.")}
    </div>
  </div>
  ${cel(T("02_agenda"), 400, "right:420px;top:160px;transform:rotate(-3deg)")}${cel(T("03_peixes_do_dia"), 380, "right:80px;top:200px;transform:rotate(3deg)")}
  ${rod}</div>`);

S.push(`<div class="s">${topo(4, "Maré e clima")}
  <div style="position:absolute;left:1000px;top:170px;width:830px">
    <div class="k">Maré e clima</div>
    <h1>O mar de Ubatuba,<br><em>hora a hora</em></h1>
    <p class="l">Previsão do tempo e do mar de fontes abertas, ajustada para Ubatuba.</p>
    <div style="margin-top:40px">
      ${it(I.mare, "Gráfico da maré", "Maré alta e baixa com horário e altura, e o coeficiente dos próximos dias.")}
      ${it(I.onda, "Ondas e swell", "Altura, direção e período das ondas, com o swell separado.")}
      ${it(I.vento, "Vento e atmosfera", "Vento, rajadas, direção, pressão, umidade, nuvens e visibilidade.")}
      ${it(I.sol, "Sol, lua e água", "Nascer e pôr do sol, fase da lua, temperatura e corrente do mar.")}
    </div>
  </div>
  ${cel(T("04_mare"), 400, "left:110px;top:160px;transform:rotate(-3deg)")}${cel(T("05_clima_ondas"), 380, "left:500px;top:200px;transform:rotate(3deg)")}
  ${rod}</div>`);

S.push(`<div class="s claro">${topo(5, "Peixes e iscas")}
  <div style="position:absolute;left:90px;top:170px;width:700px">
    <div class="k">Peixes de Ubatuba</div>
    <h1>68 peixes da região,<br><em>com foto e dica</em></h1>
    <p class="l">Cada peixe tem a nota do dia, onde aparece, a época e a isca certa.</p>
    <div style="margin-top:40px">
      ${it(I.peixe, "Peixes do dia", "A lista de quem está mais fácil de pegar agora, pela maré e pelo mar.")}
      ${it(I.medalha, "Coleção e medalhas", "Cada pescaria registrada desbloqueia o peixe e conta para as medalhas.")}
      ${it(I.isca, "Caixa de iscas", "Tatuí, corrupto, camarão e minhoca: como pegar e quanto você tem guardado.")}
    </div>
  </div>
  ${cel(T("09_biblioteca"), 320, "right:700px;top:230px;transform:rotate(-4deg)")}${cel(T("10_peixe"), 350, "right:370px;top:160px")}${cel(T("11_isca"), 320, "right:60px;top:230px;transform:rotate(4deg)")}
  <div class="rod"><span>Pesca CF · o app de pesca de Ubatuba · gratuito para Android</span>${mpRod}</div></div>`);

S.push(`<div class="s">${ondas}${topo(6, "Pesca legal")}
  <div style="position:absolute;left:1000px;top:180px;width:830px">
    <div class="k">Pesca legal em Ubatuba</div>
    <h1>Pescar certo,<br><em>dentro da lei</em></h1>
    <p class="l">Um guia simples das regras da pesca amadora no nosso litoral, para ninguém ser pego de surpresa.</p>
    <div style="margin-top:40px">
      ${it(I.lei, "Licença de pesca", "Quem precisa da Licença de Pesca Amadora e quem é dispensado.")}
      ${it(I.peixe, "Tamanho mínimo e cota", "Tamanho mínimo de cada peixe e quanto cada pescador pode levar.")}
      ${it(I.cadeado, "Defesos e proibidos", "Épocas de defeso, espécies proibidas e áreas protegidas, como a Ilha Anchieta.")}
    </div>
    <p style="font-size:18px;color:rgba(200,225,230,.55);margin-top:10px">As regras foram conferidas em dezembro de 2026 e podem mudar. O app mostra a fonte de cada uma.</p>
  </div>
  ${cel(T("12_pesca_legal"), 420, "left:330px;top:140px;transform:rotate(-2deg)")}
  ${rod}</div>`);

S.push(`<div class="s azul">${topo(7, "Rádio Costa Azul")}
  <div style="position:absolute;left:90px;top:170px;width:860px">
    <div style="display:flex;align-items:center;gap:26px;margin-bottom:34px">${ca(120)}<div><div class="k" style="margin:0">Apoio · rádio parceira</div><div style="font-size:40px;font-weight:800">Costa Azul FM 103.1</div></div></div>
    <h1>A rádio de Ubatuba<br><em>dentro do app</em></h1>
    <div style="margin-top:36px">
      ${it(I.play, "Ouvir com um toque", "Botão redondo da rádio na tela, que dá para arrastar para qualquer canto.")}
      ${it(I.radio, "Player ao vivo", "Play e pausa, volume e reconexão automática se o sinal cair.")}
      ${it(I.tela, "Toca com o app fechado", "Continua tocando em segundo plano, com Pausar e Parar na notificação.")}
      ${it(I.sino, "Apoio na abertura", "Ao abrir o app, um cartão da Costa Azul com Ouvir agora e o Instagram @costaazulfm.")}
    </div>
  </div>
  ${cel(T("15_radio_tocando"), 400, "right:430px;top:160px;transform:rotate(-3deg)")}${cel(T("14_apoio_costa_azul"), 380, "right:80px;top:200px;transform:rotate(3deg)")}
  <div class="rod"><span>Pesca CF · o app de pesca de Ubatuba · gratuito para Android</span>${mpRod}</div></div>`);

const play = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg>';
S.push(`<div class="s azul">${topo(8, "Widget")}
  <div class="home" style="left:170px;top:120px;width:420px;height:${Math.round(420 * 2.164)}px"><div class="tela">
    <div class="hora">07:00</div><div class="data">quinta-feira, 17 de dezembro</div>
    <div class="wg"><img src="${MAR}"><div class="bar"><img src="${CA}"><div><b>Costa Azul FM 103.1</b><span>Toque no play para ouvir</span></div><div class="pl">${play}</div></div></div>
    <div class="apps"><i class="cf">${A.logo}</i><i></i><i></i><i></i></div>
  </div></div>
  <div style="position:absolute;left:760px;top:180px;width:1060px">
    <div class="k">Widget na tela inicial</div>
    <h1>O mar e a rádio<br><em>sem abrir o app</em></h1>
    <p class="l">Um widget só, do Pesca CF junto com a Costa Azul, direto na tela inicial do celular.</p>
    <div style="margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:6px 50px">
      ${it(I.nota, "Nota da pesca", "A nota da hora e a próxima hora boa.")}
      ${it(I.mare, "Maré e lua", "Maré de agora, gráfico do dia e fase da lua.")}
      ${it(I.onda, "Ondas e vento", "Altura das ondas, água e vento.")}
      ${it(I.play, "Play da Costa Azul", "Toca e pausa a rádio direto da tela inicial.")}
    </div>
    <p style="font-size:20px;color:rgba(220,235,255,.7);margin-top:16px">Como colocar: segure o dedo na tela inicial, toque em Widgets e escolha Pesca CF.</p>
  </div>
  <div class="rod"><span>Pesca CF · o app de pesca de Ubatuba · gratuito para Android</span>${mpRod}</div></div>`);

S.push(`<div class="s">${ondas}${topo(9, "Feito em Ubatuba")}
  <div style="position:absolute;left:90px;top:170px;width:860px">
    <div style="width:220px;margin-bottom:40px">${BAND.replace("class='band'", "class='band' style='width:220px;height:auto'")}</div>
    <div class="k">Feito em Ubatuba</div>
    <h1>Para o caiçara<br><em>de Ubatuba</em></h1>
    <p class="l">O app nasceu aqui, de quem pesca nestas praias. A bandeira oficial da cidade está no app como selo, e todo dia tem uma curiosidade da nossa terra.</p>
    <div style="margin-top:34px">
      <span class="chip">Nome tupi: lugar de muitas canoas</span><span class="chip">Mais de 100 praias</span>
      <span class="chip">Canoa caiçara</span><span class="chip">Cerco flutuante</span><span class="chip">Ilha Anchieta</span>
      <span class="chip">São Pedro Pescador</span><span class="chip">Capital do Surfe</span><span class="chip">Fandango caiçara</span>
    </div>
  </div>
  ${cel(T("13_feito_em_ubatuba"), 400, "right:430px;top:160px;transform:rotate(-3deg)")}${cel(T("06_voce_sabia"), 380, "right:80px;top:200px;transform:rotate(3deg)")}
  ${rod}</div>`);

S.push(`<div class="s">${ondas}${topo(10, "Baixe o app")}
  <div style="position:absolute;left:150px;top:190px;width:560px"><div class="qrbox">${QR}</div>
    <div style="text-align:center;margin-top:26px;font-size:22px;font-weight:800;letter-spacing:4px;text-transform:uppercase;color:#9fd8ce">Aponte a câmera</div></div>
  <div style="position:absolute;left:860px;top:180px;width:960px">
    <div class="k">Baixe agora · grátis</div>
    <h1>Pesca CF<br><em>no seu Android</em></h1>
    <div style="margin-top:44px">
      <div class="passo"><div class="num">1</div><div><b>Aponte a câmera para o QR Code</b><span>e toque no link que aparecer.</span></div></div>
      <div class="passo"><div class="num">2</div><div><b>Baixe o arquivo do app</b><span>O download começa sozinho (cerca de 8,3 MB).</span></div></div>
      <div class="passo"><div class="num">3</div><div><b>Abra e toque em Instalar</b><span>Se o celular pedir, permita instalar apps desta fonte.</span></div></div>
    </div>
    <div style="display:flex;gap:20px;margin-top:30px;flex-wrap:wrap">
      <span class="chip">${I.gratis.replace('class="ic"', 'class="ic" style="width:26px;height:26px"')}Gratuito</span>
      <span class="chip">${I.cadeado.replace('class="ic"', 'class="ic" style="width:26px;height:26px"')}Seus dados ficam só no seu celular</span>
    </div>
    <div style="margin-top:26px;font-size:21px;line-height:1.7;color:rgba(228,240,242,.8)">${ig}@firminocasal · ${ig}@costaazulfm · ${ig}@mateus_pulido</div>
  </div>
  <div class="rod"><span style="font-size:14px">${LINK}</span>${mpRod.replace("telas com dados de exemplo · ", "")}</div></div>`);

(async () => {
  fs.mkdirSync(OUTP, { recursive: true });
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${S.join("\n")}</body></html>`;
  fs.writeFileSync(D + "apresentacao.html", html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.pdf({ path: OUT + "PescaCF_Apresentacao_do_App.pdf", width: "1920px", height: "1080px", printBackground: true });
  const q = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await q.setContent(html, { waitUntil: "load" }); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(500);
  const els = await q.$$(".s");
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: OUTP + String(i + 1).padStart(2, "0") + ".png" });
  await b.close(); console.log("ok", els.length);
})();
