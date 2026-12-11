const fs = require("fs"); const { chromium } = require("playwright");
const A = JSON.parse(fs.readFileSync("/tmp/claude-0/s/505179071426/scratchpad/story/assets.json", "utf8"));
const OUT = "/home/user/casal-Firmino-/docs/stories/lancamento/";
fs.mkdirSync(OUT, { recursive: true });
const ig = (sz) => `<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>`;
const logo = (w, extra) => `<div style="width:${w}px;height:${w}px;border-radius:${w * .24}px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.55);${extra || ""}">${A.logo.replace("<svg ", "<svg style='width:100%;height:100%;display:block' ")}</div>`;
const wm = (t) => `<div class="wm" style="font-size:${t}px"><span class="c">CASAL</span><span class="f">Firmino</span></div>`;
const cel = (img, w, extra) => `<div class="cel" style="width:${w}px;height:${w * 2.164}px;${extra || ""}"><img src="${A.img[img]}"></div>`;
const mp = A.mp.replace("class='mp'", "class='mpl'");
const css = `${A.fonts}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,Roboto,Arial,sans-serif;color:#fff;position:relative;
  background:radial-gradient(120% 70% at 50% 22%,#14505f 0%,#0a2c37 48%,#04141a 100%)}
.ondas{position:absolute;left:0;right:0;bottom:0;height:520px;opacity:.6}
.wm{display:flex;flex-direction:column;align-items:center;line-height:1}
.wm .c{font-family:"CF Cinzel",serif;font-weight:600;font-size:.3em;letter-spacing:.55em;color:#9fd8ce;margin-left:.55em}
.wm .f{font-family:"CF Playfair",serif;font-style:italic;font-weight:700;padding:0 .08em;background:linear-gradient(100deg,#f8e6b8 0%,#e9b949 38%,#fff4d2 52%,#d4943a 70%,#f4d58e 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.centro{position:absolute;left:0;right:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.kick{display:inline-block;font-size:28px;font-weight:800;letter-spacing:6px;text-transform:uppercase;color:#0b222b;background:#43C5B0;padding:14px 30px;border-radius:40px}
h1{font-family:"CF Playfair",serif;font-weight:700;font-size:92px;line-height:1.04;letter-spacing:-.5px}
h1 em{font-style:italic;color:#f2c45a}
.sub{font-size:36px;line-height:1.4;color:rgba(228,240,242,.85);font-weight:500}
.cel{position:absolute;border-radius:70px;padding:15px;background:linear-gradient(145deg,#2b3a40,#0c1418);box-shadow:0 60px 120px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.08)}
.cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:56px;display:block}
.cel::before{content:"";position:absolute;top:28px;left:50%;width:110px;height:30px;border-radius:18px;background:#05090b;transform:translateX(-50%);z-index:2}
.ig{display:flex;align-items:center;gap:14px;font-size:38px;font-weight:800}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;max-width:900px}
.chip{font-size:30px;font-weight:700;padding:16px 26px;border-radius:40px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.14)}
.mpl{width:84px;height:auto}
@keyframes x{}`;
const ondas = `<svg class="ondas" viewBox="0 0 1080 520" preserveAspectRatio="none"><path d="M0 120 C180 80 300 160 540 120 S900 80 1080 120 V520 H0Z" fill="#43C5B0" opacity=".10"/><path d="M0 200 C200 160 360 240 560 200 S920 160 1080 210 V520 H0Z" fill="#43C5B0" opacity=".10"/><path d="M0 290 C220 250 380 330 600 290 S940 250 1080 300 V520 H0Z" fill="#43C5B0" opacity=".12"/></svg>`;
const fade = (h) => `<div style="position:absolute;left:0;right:0;bottom:0;height:${h}px;background:linear-gradient(180deg,rgba(4,20,26,0),rgba(4,20,26,.97) 50%)"></div>`;
/* seta desenhada apontando para baixo (para a área do link) */
const brilho = (y) => `<div style="position:absolute;left:140px;right:140px;top:${y}px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(67,197,176,.28),rgba(67,197,176,0))"></div>`;
const seta = (rot) => `<svg viewBox="0 0 120 160" style="width:150px;height:200px;transform:rotate(${rot}deg)" fill="none" stroke="#e9b949" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M30 10 C80 40 90 90 62 140"/><path d="M40 118 L62 142 L84 116"/></svg>`;
const S = [
  /* 1 — chegou */
  ["01_chegou", `${ondas}
    <div class="centro" style="top:300px">
      <div class="kick">Lançamento</div>
      <h1 style="margin-top:44px">Chegou o app<br>que todo pescador<br>de <em>Ubatuba</em> queria</h1>
    </div>
    <div class="centro" style="top:960px">${logo(280)}<div style="margin-top:56px">${wm(130)}</div>
      <div class="sub" style="margin-top:36px">Maré, clima e pesca.<br><b style="color:#f4d58e">Grátis para Android.</b></div></div>`],
  /* 2 — o que tem */
  ["02_o_que_tem", `${ondas}
    <div class="centro" style="top:230px"><h1 style="font-size:84px">Tudo antes de<br><em>sair para pescar</em></h1></div>
    ${cel("s_home", 360, "left:90px;top:620px;transform:rotate(-6deg)")}
    ${cel("s_agenda", 360, "right:90px;top:560px;transform:rotate(5deg)")}
    ${cel("s_mare", 380, "left:350px;top:700px;z-index:3")}
    ${fade(560)}
    <div class="centro" style="bottom:270px;z-index:4"><div class="chips">
      <span class="chip">Maré e coeficiente</span><span class="chip">Ondas e vento</span><span class="chip">Pressão e água</span>
      <span class="chip">Tatuí e corrupto</span><span class="chip">68 peixes</span><span class="chip">Diário com fotos</span></div></div>`],
  /* 3 — link: área livre no meio para a figurinha */
  ["03_link", `${ondas}
    <div class="centro" style="top:250px">${logo(150)}<div style="margin-top:40px">${wm(100)}</div></div>
    <div class="centro" style="top:640px"><h1 style="font-size:96px">Baixe <em>grátis</em></h1>
      <div class="sub" style="margin-top:20px">Toque no link aqui embaixo</div>
      <div style="display:flex;gap:300px;margin-top:10px">${seta(18)}${seta(-18).replace("M30 10 C80 40 90 90 62 140", "M90 10 C40 40 30 90 58 140").replace("M40 118 L62 142 L84 116", "M36 116 L58 142 L80 118")}</div></div>
    <!-- área livre (y 1000–1290) para a figurinha de link do Instagram -->
    ${brilho(990)}
    <div class="centro" style="top:1330px"><div class="sub" style="font-size:32px;color:rgba(228,240,242,.7)">Para Android · Ubatuba e região</div></div>
    <div class="centro" style="top:1470px"><div class="ig" style="color:#f4a0c0">${ig(44)}@firminocasal</div></div>`],
  /* 3b — link com os prints do app: espaço livre no meio */
  ["03b_link_prints", `${ondas}
    <div class="centro" style="top:230px">${wm(90)}<h1 style="font-size:96px;margin-top:40px">Baixe <em>grátis</em></h1>
      <div class="sub" style="margin-top:18px">Toque no link aqui embaixo</div>
      <div style="display:flex;gap:300px;margin-top:6px">${seta(18)}${seta(-18).replace("M30 10 C80 40 90 90 62 140", "M90 10 C40 40 30 90 58 140").replace("M40 118 L62 142 L84 116", "M36 116 L58 142 L80 118")}</div></div>
    ${brilho(860)}
    <!-- área livre (y 870–1150) para a figurinha de link -->
    ${cel("s_home", 400, "left:70px;top:1240px;transform:rotate(-7deg)")}
    ${cel("s_mare", 400, "right:70px;top:1200px;transform:rotate(6deg)")}
    <div style="position:absolute;left:0;right:0;bottom:0;height:360px;background:linear-gradient(180deg,rgba(4,20,26,0),rgba(4,20,26,.95) 60%)"></div>
    <div class="centro" style="bottom:250px"><div class="ig" style="color:#f4a0c0">${ig(44)}@firminocasal</div></div>`],
  /* 4 — homenagem */
  ["04_casal", `${ondas}
    <div class="centro" style="top:300px">
      <div class="kick" style="background:#e9b949;color:#1d1503">A história</div>
      <h1 style="margin-top:44px;font-size:88px">Feito por amor<br>à <em>pesca</em></h1>
      <div class="sub" style="margin-top:40px;padding:0 100px">O nome Casal Firmino é uma homenagem a Stefani e Fernando, casal de pescadores de Ubatuba que inspirou o app.</div>
      <div style="margin-top:80px">${logo(220)}</div>
      <div class="ig" style="margin-top:70px;padding:24px 40px;border-radius:30px;background:linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888);box-shadow:0 20px 50px rgba(204,35,102,.35)">${ig(48)}Siga @firminocasal</div>
    </div>`],
  /* 5 — atualizações */
  ["05_atualizacoes", `${ondas}
    <div class="centro" style="top:330px">
      <div style="width:330px">${mp.replace("class='mpl'", "class='mpl' style='width:330px'")}</div>
      <div class="kick" style="margin-top:60px">Sempre atualizado</div>
      <h1 style="margin-top:40px;font-size:84px">Novidades<br>e <em>atualizações</em></h1>
      <div class="sub" style="margin-top:36px;padding:0 110px">O app recebe melhorias o tempo todo. Siga o desenvolvedor para saber quando sai versão nova.</div>
      <div class="ig" style="margin-top:70px;padding:24px 40px;border-radius:30px;color:#1d1503;background:linear-gradient(135deg,#f8e6b8,#e9b949 50%,#d4943a);box-shadow:0 20px 50px rgba(233,185,73,.3)">${ig(48)}@mateus_pulido</div>
    </div>`],
];
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
  for (const [n, corpo] of S) {
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${corpo}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + "lancamento_" + n + ".png" });
  }
  await b.close(); console.log("ok", S.length);
})();
