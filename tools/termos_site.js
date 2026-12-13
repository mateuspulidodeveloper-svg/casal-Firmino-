/* Gera docs/termos.html (site) com o mesmo texto dos termos do app (app/parts/termos.js). */
const fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(RAIZ, "app", "parts", "termos.js"), "utf8");
const T = new Function("CF", "I", "esc", src + "; return { v: TERMOS_VERSAO, d: TERMOS_DATA, r: TERMOS_RESUMO, s: TERMOS };")({}, () => "", (x) => x);
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Termos de uso e privacidade · Pesca CF</title>
<meta name="description" content="Termos de uso e política de privacidade do app Pesca CF (Casal Firmino): gratuito, feito para ajudar, e os dados ficam só no celular.">
<link rel="icon" href="site/icon512.png">
<style>
:root{--fundo:#05151b;--texto:#f2f7f7;--suave:rgba(228,240,242,.78);--mar:#43C5B0;--ouro:#e9b949}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(120% 60% at 50% 0,#0e3a47 0,#05151b 60%) fixed,var(--fundo);color:var(--texto);font-family:Inter,Roboto,Arial,sans-serif;font-size:18px;line-height:1.65}
main{max-width:780px;margin:0 auto;padding:28px 18px 60px}
a{color:var(--mar)}
.topo{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.topo img{width:64px;height:64px;border-radius:16px}
h1{font-family:Georgia,serif;font-size:32px;line-height:1.2;margin:0}
.ver{color:var(--suave);font-size:15px}
.resumo{margin:22px 0;padding:18px 20px;border-radius:18px;background:rgba(67,197,176,.09);border:1px solid rgba(67,197,176,.35)}
.resumo h2{margin:0 0 6px;font-size:15px;letter-spacing:.6px;text-transform:uppercase;color:var(--mar)}
.resumo li{margin:10px 0}.resumo b{display:block;font-size:19px}
section{margin-top:26px}
section h2{font-size:22px;margin:0 0 6px;display:flex;gap:12px;align-items:center}
section h2 span{flex:0 0 34px;height:34px;border-radius:50%;background:rgba(233,185,73,.16);color:var(--ouro);display:flex;align-items:center;justify-content:center;font-size:16px}
section p{margin:8px 0;color:var(--suave)}
.voltar{display:inline-block;margin-top:34px;padding:12px 18px;border-radius:12px;border:1px solid rgba(255,255,255,.2);text-decoration:none;color:var(--texto)}
</style>
</head>
<body>
<main>
  <div class="topo"><img src="site/icon512.png" alt=""><div><h1>Termos de uso e privacidade</h1><div class="ver">Pesca CF (Casal Firmino) · versão ${esc(T.v)} · ${esc(T.d)}</div></div></div>
  <div class="resumo"><h2>O principal, em poucas palavras</h2><ul>${T.r.map((r) => `<li><b>${esc(r[1])}</b>${esc(r[2])}</li>`).join("")}</ul></div>
  ${T.s.map((s, i) => `<section><h2><span>${i + 1}</span>${esc(s[0])}</h2>${s.slice(1).map((p) => `<p>${esc(p)}</p>`).join("")}</section>`).join("\n  ")}
  <a class="voltar" href="./">Voltar para o site</a>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(RAIZ, "docs", "termos.html"), html);
console.log("docs/termos.html ok");
