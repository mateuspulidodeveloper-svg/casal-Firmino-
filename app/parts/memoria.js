/* =====================================================================
   MEMÓRIA EM PDF (entra dentro do cf.js):
   - o dia de pesca vira um PDF bonito: capa, quem estava, o dia e o mar,
     mapa, peixes, linha do tempo com os momentos e uma página final
   - livro do mês / do ano: várias pescarias num PDF só
   Cada página é desenhada num canvas (sem internet) e o PDF é montado aqui
   mesmo, com as páginas como imagens JPEG.
   ===================================================================== */

/* ---------------- montar o PDF (imagens JPEG, uma por página) ---------------- */
function bytesLatin(s){ var u = new Uint8Array(s.length); for(var i=0;i<s.length;i++) u[i] = s.charCodeAt(i) & 255; return u; }
function hexUtf16(s){ var h = "FEFF"; for(var i=0;i<s.length;i++) h += ("000" + s.charCodeAt(i).toString(16)).slice(-4).toUpperCase(); return "<" + h + ">"; }
function jpegDoCanvas(cv, q){ var b = atob(cv.toDataURL("image/jpeg", q || 0.86).split(",")[1]), u = new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i] = b.charCodeAt(i); return u; }
function montarPdf(paginas, wPt, hPt, titulo){
  var partes = [], off = 0, xref = [];
  var add = function(x){ var b = typeof x === "string" ? bytesLatin(x) : x; partes.push(b); off += b.length; };
  var n = 3 + paginas.length * 3;
  add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  var kids = paginas.map(function(_, i){ return (4 + i * 3) + " 0 R"; }).join(" ");
  xref[1] = off; add("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  xref[2] = off; add("2 0 obj\n<< /Type /Pages /Kids [" + kids + "] /Count " + paginas.length + " >>\nendobj\n");
  xref[3] = off; add("3 0 obj\n<< /Title " + hexUtf16(titulo || "Casal Firmino") + " /Author " + hexUtf16(dupla().join(" & ") || "Casal Firmino") + " /Creator (Casal Firmino) >>\nendobj\n");
  var W = wPt.toFixed(2), H = hPt.toFixed(2);
  paginas.forEach(function(pg, i){
    var o = 4 + i * 3, c = o + 1, im = o + 2, cont = "q " + W + " 0 0 " + H + " 0 0 cm /Im0 Do Q";
    xref[o] = off; add(o + " 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /XObject << /Im0 " + im + " 0 R >> >> /Contents " + c + " 0 R >>\nendobj\n");
    xref[c] = off; add(c + " 0 obj\n<< /Length " + cont.length + " >>\nstream\n" + cont + "\nendstream\nendobj\n");
    xref[im] = off; add(im + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + pg.w + " /Height " + pg.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + pg.jpeg.length + " >>\nstream\n");
    add(pg.jpeg); add("\nendstream\nendobj\n");
  });
  var xo = off, t = "xref\n0 " + (n + 1) + "\n0000000000 65535 f \n";
  for(var k=1;k<=n;k++) t += ("0000000000" + (xref[k] || 0)).slice(-10) + " 00000 n \n";
  add(t + "trailer\n<< /Size " + (n + 1) + " /Root 1 0 R /Info 3 0 R >>\nstartxref\n" + xo + "\n%%EOF\n");
  return new Blob(partes, { type: "application/pdf" });
}

/* ---------------- desenho ---------------- */
var MEM = { papel: "#f6f0e4", papel2: "#efe6d4", tinta: "#16323b", suave: "#5f7479", ouro: "#b8862f", ouro2: "#d9a948", mar: "#2a8c80", linha: "rgba(22,50,59,.14)" };
var FONTE = "Inter, Roboto, 'Segoe UI', sans-serif";
function fontesProntas(){
  try{ return Promise.all([document.fonts.load("italic 700 60px 'CF Playfair'"), document.fonts.load("600 30px 'CF Cinzel'")]).catch(function(){}); }catch(e){ return Promise.resolve(); }
}
function rrect(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function imgCover(c, im, x, y, w, h, r){
  c.save(); rrect(c, x, y, w, h, r || 0); c.clip();
  if(im){ var k = Math.max(w / im.width, h / im.height), iw = im.width * k, ih = im.height * k; c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
  else { c.fillStyle = MEM.papel2; c.fillRect(x, y, w, h); }
  c.restore();
}
function imgContain(c, im, x, y, w, h){ if(!im) return; var k = Math.min(w / im.width, h / im.height), iw = im.width * k, ih = im.height * k; c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
function txt(c, s, x, y, o){
  o = o || {};
  c.font = (o.it ? "italic " : "") + (o.peso || 500) + " " + o.tam + "px " + (o.fam || FONTE);
  c.fillStyle = o.cor || MEM.tinta; c.textAlign = o.al || "left"; c.textBaseline = "alphabetic";
  if(o.esp){ try{ c.letterSpacing = o.esp + "px"; }catch(e){} }
  var t = String(s == null ? "" : s);
  if(o.max){ while(t.length > 1 && c.measureText(t).width > o.max) t = t.slice(0, -2) + "…"; }
  c.fillText(t, x, y);
  if(o.esp){ try{ c.letterSpacing = "0px"; }catch(e){} }
  return c.measureText(t).width;
}
/* quebra o texto em linhas que cabem na largura */
function quebrar(c, s, larg, o){
  c.font = (o.it ? "italic " : "") + (o.peso || 500) + " " + o.tam + "px " + (o.fam || FONTE);
  var pal = String(s || "").split(/\s+/), out = [], lin = "";
  pal.forEach(function(p){ var t = lin ? lin + " " + p : p; if(c.measureText(t).width > larg && lin){ out.push(lin); lin = p; } else lin = t; });
  if(lin) out.push(lin);
  return out;
}
/* texto em várias linhas; devolve o y final */
function txtLinhas(c, s, x, y, larg, alt, o, maxLin){
  o = o || {}; c.font = (o.it ? "italic " : "") + (o.peso || 500) + " " + o.tam + "px " + (o.fam || FONTE);
  var pal = String(s || "").split(/\s+/), lin = "", n = 0;
  for(var i=0;i<pal.length;i++){
    var t = lin ? lin + " " + pal[i] : pal[i];
    if(c.measureText(t).width > larg && lin){ txt(c, lin, x, y, o); y += alt; n++; lin = pal[i]; if(maxLin && n >= maxLin){ return y; } }
    else lin = t;
  }
  if(lin){ txt(c, (maxLin && n === maxLin - 1 && i < pal.length) ? lin + "…" : lin, x, y, o); y += alt; }
  return y;
}
function tituloSecao(c, s, x, y, W){
  txt(c, s.toUpperCase(), x, y, { tam: 22 * W / 1240, peso: 800, cor: MEM.ouro, esp: 4 });
  c.strokeStyle = MEM.ouro; c.globalAlpha = .35; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + 90 * W / 1240, y + 14); c.stroke(); c.globalAlpha = 1;
}
/* ---------- créditos: vão em tudo o que é exportado (PDF, livro, cartão, retrospectiva) ----------
   linha 1: logo do Casal Firmino + "Siga @firminocasal no Instagram"
   linha 2 (menor): logotipo MP + "App por Mateus Pulido · @mateus_pulido" */
var CRED = { cf: null, mp: null, p: null };
function creditosProntos(){
  if(!CRED.p) CRED.p = Promise.all([
    svgImg(LOGO_CF.replace("<svg ", "<svg width='512' height='512' ")),
    svgImg(LOGO_MP.replace("<svg ", "<svg width='459' height='404' "))
  ]).then(function(l){ CRED.cf = l[0]; CRED.mp = l[1]; });
  return CRED.p;
}
/* logotipo escrito "CASAL Firmino" (como no topo do app), centralizado em cx; y = linha de base de "Firmino" */
function logotipo(c, cx, y, tam, tema){
  var claro = tema === "claro";
  c.save(); c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.font = "600 " + Math.round(tam * .3) + "px 'CF Cinzel', Georgia, serif";
  var esp = tam * .16, t = "CASAL", larg = 0, i;
  for(i = 0; i < t.length; i++) larg += c.measureText(t[i]).width + (i < t.length - 1 ? esp : 0);
  var x = cx - larg / 2; c.textAlign = "left"; c.fillStyle = claro ? MEM.mar : "#9fd8ce";
  for(i = 0; i < t.length; i++){ c.fillText(t[i], x, y - tam * .92); x += c.measureText(t[i]).width + esp; }
  c.font = "italic 700 " + Math.round(tam) + "px 'CF Playfair', Georgia, serif";
  var w = c.measureText("Firmino").width, g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  if(claro){ g.addColorStop(0, "#c9963a"); g.addColorStop(.45, "#a8741f"); g.addColorStop(1, "#c9963a"); }
  else { g.addColorStop(0, "#f8e6b8"); g.addColorStop(.4, "#e9b949"); g.addColorStop(.55, "#fff4d2"); g.addColorStop(1, "#d4943a"); }
  c.textAlign = "center"; c.fillStyle = g; c.fillText("Firmino", cx, y);
  /* fio dourado com um pontinho, embaixo */
  var ly = y + tam * .28, lw = tam * .9;
  var gl = c.createLinearGradient(cx - lw, 0, cx + lw, 0); gl.addColorStop(0, "rgba(201,150,58,0)"); gl.addColorStop(.5, claro ? "#c9963a" : "#e9b949"); gl.addColorStop(1, "rgba(201,150,58,0)");
  c.strokeStyle = gl; c.lineWidth = Math.max(1, tam * .02); c.beginPath(); c.moveTo(cx - lw, ly); c.lineTo(cx + lw, ly); c.stroke();
  c.fillStyle = claro ? "#c9963a" : "#e9b949"; c.beginPath(); c.arc(cx, ly, tam * .035, 0, 7); c.fill();
  c.restore();
}
/* créditos (o logotipo escrito já vai na página): "Siga @firminocasal no Instagram"; embaixo, menor, logotipo MP + "App por Mateus Pulido · @mateus_pulido" */
function creditos(c, cx, y, s, tema){
  var claro = tema === "claro", corS = claro ? MEM.suave : "rgba(220,235,238,.78)", corIg = claro ? "#b02a6f" : "#f4a0c0", corT = claro ? MEM.tinta : "#ffffff";
  c.save(); c.textBaseline = "middle"; c.textAlign = "left";
  var y1 = y, f1 = "800 " + Math.round(30 * s) + "px Inter, Roboto, Arial, sans-serif", f1b = "600 " + Math.round(24 * s) + "px Inter, Roboto, Arial, sans-serif";
  c.font = f1; var a = "Siga @firminocasal", wa = c.measureText(a).width; c.font = f1b; var b = " no Instagram", wb = c.measureText(b).width;
  var x = cx - (wa + wb) / 2;
  c.font = f1; c.fillStyle = corIg; c.fillText(a, x, y1);
  c.font = f1b; c.fillStyle = corT; c.globalAlpha = .75; c.fillText(b, x + wa, y1); c.globalAlpha = 1;
  var y2 = y1 + 52 * s, mw = 46 * s, mh = mw * 404 / 459, f2 = "600 " + Math.round(20 * s) + "px Inter, Roboto, Arial, sans-serif";
  c.font = f2; var t2 = "App por Mateus Pulido · @mateus_pulido", w2 = c.measureText(t2).width, x2 = cx - (mw + 12 * s + w2) / 2;
  if(CRED.mp) c.drawImage(CRED.mp, x2, y2 - mh / 2, mw, mh);
  c.fillStyle = corS; c.fillText(t2, x2 + mw + 12 * s, y2);
  c.restore();
}
function rodape(c, W, H, s, pag){
  txt(c, "Casal Firmino · @firminocasal", W / 2, H - 46 * W / 1240, { tam: 22 * W / 1240, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: MEM.ouro, al: "center" });
  if(s) txt(c, s, 70 * W / 1240, H - 46 * W / 1240, { tam: 17 * W / 1240, cor: MEM.suave });
  if(pag) txt(c, pag, W - 70 * W / 1240, H - 46 * W / 1240, { tam: 17 * W / 1240, cor: MEM.suave, al: "right" });
}
function papel(c, W, H){
  c.fillStyle = MEM.papel; c.fillRect(0, 0, W, H);
  var g = c.createRadialGradient(W * .5, H * .4, W * .2, W * .5, H * .5, W * 1.1); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(150,120,70,.12)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function selo(c, x, y, s, cor, fundo){
  c.font = "800 " + (18 * (c.canvas.width / 1240)) + "px " + FONTE;
  var w = c.measureText(s).width + 28 * c.canvas.width / 1240, h = 34 * c.canvas.width / 1240;
  rrect(c, x, y - h + 8, w, h, h / 2); c.fillStyle = fundo || MEM.ouro; c.fill();
  txt(c, s, x + 14 * c.canvas.width / 1240, y - 2, { tam: 18 * c.canvas.width / 1240, peso: 800, cor: cor || "#fff" });
  return w;
}
/* imagens que a memória usa */
function imgFoto(id){ return fotoGet(id).then(function(f){ return dataImg(f ? (f.data || f.mini) : null); }); }
function imgEspecie(pid){ var s = window.CFPeixesFotos && CFPeixesFotos[pid]; return dataImg(s || null); }
function imgPessoa(nome){
  var fid = fotoPessoa(nome);
  if(fid) return imgFoto(fid);
  if(ehDupla(nome)) return svgImg(CFChar.cabeca(nome, look(nome), false).replace("<svg ", "<svg width='280' height='280' "));
  return Promise.resolve(null);
}
function avatarCirculo(c, im, x, y, r, nome){
  c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.closePath(); c.clip();
  c.fillStyle = "#dfe9e6"; c.fillRect(x - r, y - r, r * 2, r * 2);
  if(im){ var k = Math.max(2 * r / im.width, 2 * r / im.height), iw = im.width * k, ih = im.height * k; c.drawImage(im, x - iw / 2, y - ih / 2, iw, ih); }
  else txt(c, (nome || "?").charAt(0).toUpperCase(), x, y + r * .35, { tam: r, peso: 800, cor: MEM.mar, al: "center" });
  c.restore();
  c.strokeStyle = "#fff"; c.lineWidth = Math.max(3, r * .08); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}
/* recorte do mapa com o ponto (usa os mapas guardados no celular; se não tiver, baixa) */
function tileBlob(kind, z, x, y){
  var key = CAMADAS[kind].pre + z + "/" + x + "/" + y;
  return tileGet(key).then(function(cc){
    if(cc && cc.b) return cc.b;
    return fetch(tileUrl(kind, z, x, y)).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ tilePut(key, b); return b; });
  }).then(function(b){ return new Promise(function(res){ var u = URL.createObjectURL(b), im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = u; }); }).catch(function(){ return null; });
}
function mapaImg(lat, lon, w, h, trilha){
  if(!isFinite(lat) || !isFinite(lon)) return Promise.resolve(null);
  var z = 15, n = Math.pow(2, z), fx = (lon + 180) / 360 * n, la = lat * Math.PI / 180, fy = (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n;
  var px = fx * 256, py = fy * 256, x0 = Math.floor((px - w / 2) / 256), y0 = Math.floor((py - h / 2) / 256), x1 = Math.floor((px + w / 2) / 256), y1 = Math.floor((py + h / 2) / 256);
  var cv = document.createElement("canvas"); cv.width = w; cv.height = h; var c = cv.getContext("2d");
  c.fillStyle = "#cfe0dc"; c.fillRect(0, 0, w, h);
  var pedidos = [], ok = 0;
  for(var tx = x0; tx <= x1; tx++) for(var ty = y0; ty <= y1; ty++) (function(tx, ty){
    pedidos.push(tileBlob("sat", z, tx, ty).then(function(im){ return im || tileBlob("osm", z, tx, ty); }).then(function(im){ if(im){ ok++; c.drawImage(im, tx * 256 - (px - w / 2), ty * 256 - (py - h / 2), 256, 256); } }));
  })(tx, ty);
  return Promise.all(pedidos).then(function(){
    if(!ok) return null;
    /* caminho gravado na pescaria */
    if((trilha || []).length > 1){
      c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 9; c.lineJoin = c.lineCap = "round";
      var proj = function(p){ var x = (p[1] + 180) / 360 * n * 256, a = p[0] * Math.PI / 180, y = (1 - Math.log(Math.tan(a) + 1 / Math.cos(a)) / Math.PI) / 2 * n * 256; return [x - (px - w / 2), y - (py - h / 2)]; };
      [["rgba(0,0,0,.35)", 9], ["#e9b949", 5]].forEach(function(st){ c.strokeStyle = st[0]; c.lineWidth = st[1]; c.beginPath(); trilha.forEach(function(p, i){ var q = proj(p); if(i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); });
    }
    /* alfinete */
    var cx = w / 2, cy = h / 2;
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(cx, cy + 4, 14, 5, 0, 0, 7); c.fill();
    c.fillStyle = MEM.ouro2; c.strokeStyle = "#fff"; c.lineWidth = 4;
    c.beginPath(); c.arc(cx, cy - 34, 20, Math.PI * .85, Math.PI * .15); c.lineTo(cx, cy); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy - 34, 7, 0, 7); c.fill();
    return cv;
  });
}
/* espécies pescadas pela primeira vez neste dia */
function novasDoDia(r){
  var antes = {};
  listRegs().forEach(function(x){ if(x.id === r.id || (x.ts || 0) >= (r.ts || 0)) return; (x.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) antes[p] = 1; }); });
  var out = [];
  (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && !antes[p] && out.indexOf(p) < 0) out.push(p); });
  return out;
}
function quemTxt(n){ var a = apelidoDe(n); return a || n; }

/* ---------------- páginas do dia ---------------- */
function pgCapa(c, W, H, r, ctx){
  var s = W / 1240;
  imgCover(c, ctx.capa, 0, 0, W, H, 0);
  if(!ctx.capa){ var g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, "#164a58"); g0.addColorStop(1, "#06171e"); c.fillStyle = g0; c.fillRect(0, 0, W, H); var p1 = (r.capturas || []).map(pidDe).filter(Boolean)[0]; if(p1 && ctx.esp[p1]) imgContain(c, ctx.esp[p1], W * .1, H * .22, W * .8, H * .3); }
  var g = c.createLinearGradient(0, H * .35, 0, H); g.addColorStop(0, "rgba(4,14,18,0)"); g.addColorStop(.55, "rgba(4,14,18,.55)"); g.addColorStop(1, "rgba(4,14,18,.92)");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  var gt = c.createLinearGradient(0, 0, 0, H * .2); gt.addColorStop(0, "rgba(4,14,18,.55)"); gt.addColorStop(1, "rgba(4,14,18,0)"); c.fillStyle = gt; c.fillRect(0, 0, W, H * .2);
  txt(c, "CASAL", 80 * s, 120 * s, { tam: 26 * s, fam: "'CF Cinzel', Georgia, serif", peso: 600, cor: "#cfeae4", esp: 12 });
  var gg = c.createLinearGradient(80 * s, 0, 420 * s, 0); gg.addColorStop(0, "#f8e6b8"); gg.addColorStop(.4, "#e9b949"); gg.addColorStop(1, "#f4d58e");
  txt(c, "Firmino", 76 * s, 200 * s, { tam: 84 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: gg });
  /* montada de baixo para cima: pessoas, data, título e o selo */
  var fT = { tam: 80 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#ffffff" };
  var linhas = quebrar(c, r.titulo || ("Pescaria" + (r.local ? " em " + r.local : "")), W - 160 * s, fT).slice(0, 2);
  var yData = H - (ctx.pessoas.length ? 330 : 140) * s, yTit = yData - 60 * s - (linhas.length - 1) * 92 * s;
  txt(c, "UMA MEMÓRIA DO NOSSO DIA DE PESCA", 80 * s, yTit - 100 * s, { tam: 21 * s, peso: 800, cor: "#f4d58e", esp: 4 });
  linhas.forEach(function(l, i){ txt(c, l, 80 * s, yTit + i * 92 * s, fT); });
  var dur = fmtDur(minutos(r.hora, r.horaFim));
  txt(c, longDate(r.data) + (r.hora ? "  ·  " + r.hora + (r.horaFim ? " às " + r.horaFim : "") : "") + (dur ? "  (" + dur + ")" : ""), 80 * s, yData, { tam: 30 * s, cor: "#d6e9e6", max: W - 160 * s });
  if(ctx.pessoas.length){
    var ax = 80 * s + 52 * s, ay = H - 200 * s;
    ctx.pessoas.slice(0, 6).forEach(function(p, i){
      avatarCirculo(c, ctx.av[p], ax, ay, 52 * s, p);
      txt(c, quemTxt(p), ax, ay + 90 * s, { tam: 24 * s, peso: 700, cor: "#fff", al: "center", max: 150 * s });
      ax += 170 * s;
    });
  }
}
function pgDia(c, W, H, r, ctx, pag){
  var s = W / 1240, m = 80 * s, y = 130 * s;
  papel(c, W, H);
  tituloSecao(c, "O dia e o mar", m, y, W); y += 60 * s;
  txt(c, longDate(r.data), m, y + 26 * s, { tam: 50 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700 });
  y += 70 * s;
  if(r.dia){ y = txtLinhas(c, "“" + r.dia + "”", m, y + 34 * s, W - 2 * m, 50 * s, { tam: 36 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#6b4f22" }, 3) + 6 * s; }
  /* mosaico da paisagem */
  var ps = ctx.paisImgs, mh = Math.min(560 * s, H * .32);
  if(ps.length){
    var x = m, w = W - 2 * m, gap = 14 * s;
    if(ps.length === 1) imgCover(c, ps[0], x, y, w, mh, 22 * s);
    else if(ps.length === 2){ imgCover(c, ps[0], x, y, (w - gap) * .6, mh, 22 * s); imgCover(c, ps[1], x + (w - gap) * .6 + gap, y, (w - gap) * .4, mh, 22 * s); }
    else { var w1 = (w - gap) * .62, w2 = w - w1 - gap, h2 = (mh - gap) / 2; imgCover(c, ps[0], x, y, w1, mh, 22 * s); imgCover(c, ps[1], x + w1 + gap, y, w2, h2, 18 * s); imgCover(c, ps[2], x + w1 + gap, y + h2 + gap, w2, h2, 18 * s); if(ps.length > 3){ rrect(c, x + w1 + gap, y + h2 + gap, w2, h2, 18 * s); c.fillStyle = "rgba(0,0,0,.4)"; c.fill(); txt(c, "+" + (ps.length - 3), x + w1 + gap + w2 / 2, y + h2 + gap + h2 / 2 + 18 * s, { tam: 48 * s, peso: 800, cor: "#fff", al: "center" }); } }
    y += mh + 34 * s;
  }
  /* como estava o mar */
  var cd = r.cond || {}, tiles = [["MARÉ", cd.mare ? cd.mare.charAt(0).toUpperCase() + cd.mare.slice(1) : "--"], ["ONDAS", cd.onda != null ? fmtNum(cd.onda, 1) + " m" : "--"], ["VENTO", cd.vento != null ? Math.round(cd.vento) + " km/h " + (cd.ventoDir || "") : "--"], ["ÁGUA", cd.agua != null ? Math.round(cd.agua) + "°C" : "--"], ["TEMPERATURA", cd.temp != null ? Math.round(cd.temp) + "°C" : "--"], ["LUA", cd.lua ? cd.lua.replace(/^Lua /, "") : "--"]];
  var colW = (W - 2 * m - 220 * s - 28 * s) / 3, th = 108 * s;
  /* anel da nota */
  var nx = m + 110 * s, ny = y + th + 7 * s, nota = cd.nota;
  c.lineWidth = 18 * s; c.strokeStyle = "rgba(22,50,59,.1)"; c.beginPath(); c.arc(nx, ny, 88 * s, 0, 7); c.stroke();
  if(isFinite(nota)){ c.strokeStyle = nota >= 55 ? MEM.mar : MEM.ouro; c.lineCap = "round"; c.beginPath(); c.arc(nx, ny, 88 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * nota / 100); c.stroke(); c.lineCap = "butt"; }
  txt(c, isFinite(nota) ? Math.round(nota) : "--", nx, ny + 18 * s, { tam: 56 * s, peso: 900, al: "center" });
  txt(c, (cd.notaTxt || "PESCA").toUpperCase(), nx, ny + 52 * s, { tam: 17 * s, peso: 800, cor: MEM.suave, al: "center", esp: 2 });
  tiles.forEach(function(t, i){
    var tx = m + 248 * s + (i % 3) * (colW + 14 * s), ty = y + Math.floor(i / 3) * (th + 14 * s);
    rrect(c, tx, ty, colW, th, 18 * s); c.fillStyle = "rgba(255,255,255,.65)"; c.fill(); c.strokeStyle = MEM.linha; c.lineWidth = 2; c.stroke();
    txt(c, t[0], tx + 20 * s, ty + 38 * s, { tam: 16 * s, peso: 800, cor: MEM.mar, esp: 2 });
    txt(c, t[1], tx + 20 * s, ty + 82 * s, { tam: 32 * s, peso: 800, max: colW - 36 * s });
  });
  y += 2 * th + 50 * s;
  var cl = (r.clima || []).map(function(k){ var x = CLIMA.filter(function(q){ return q[0] === k; })[0]; return x ? x[1] : ""; }).filter(Boolean);
  if(cl.length){ txt(c, "Tempo: " + cl.join(" · "), m, y, { tam: 26 * s, cor: MEM.suave, max: W - 2 * m }); y += 50 * s; }
  /* mapa */
  var resto = H - y - 140 * s;
  if(ctx.mapa && resto > 220 * s){
    var mw = W - 2 * m, mhh = Math.min(resto - 40 * s, 520 * s);
    imgCover(c, ctx.mapa, m, y, mw, mhh, 22 * s);
    rrect(c, m + 18 * s, y + mhh - 74 * s, Math.min(mw - 36 * s, 620 * s), 56 * s, 14 * s); c.fillStyle = "rgba(255,255,255,.9)"; c.fill();
    txt(c, (r.local || "O lugar") + (hasLL(r) ? "  ·  " + r.lat.toFixed(4) + ", " + r.lon.toFixed(4) : ""), m + 36 * s, y + mhh - 36 * s, { tam: 24 * s, peso: 700, max: Math.min(mw - 72 * s, 584 * s) });
  }else if(r.local){ txt(c, "Lugar: " + r.local, m, y, { tam: 28 * s, peso: 700 }); }
  rodape(c, W, H, longDate(r.data), pag);
}
function pgPeixes(c, W, H, r, ctx, lista, pag, primeira){
  var s = W / 1240, m = 80 * s, y = 130 * s;
  papel(c, W, H);
  tituloSecao(c, "Peixes do dia", m, y, W); y += 60 * s;
  if(primeira){ var tot = totalPeixes(r); txt(c, tot + (tot === 1 ? " peixe" : " peixes") + " · " + (r.capturas || []).length + (r.capturas.length === 1 ? " espécie" : " espécies"), m, y + 26 * s, { tam: 50 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700 }); y += 80 * s; }
  var bh = Math.min(430 * s, (H - y - 150 * s) / Math.max(1, lista.length) - 26 * s);
  lista.forEach(function(cp){
    var p = pidDe(cp), x = m, w = W - 2 * m;
    rrect(c, x, y, w, bh, 26 * s); c.fillStyle = "rgba(255,255,255,.7)"; c.fill(); c.strokeStyle = MEM.linha; c.lineWidth = 2; c.stroke();
    var fw = (cp.fotos || []).length && ctx.capt[cp.fotos[0]] ? w * .36 : 0;
    /* espécie (recorte) */
    var ew = w * (fw ? .3 : .42);
    c.fillStyle = "rgba(42,140,128,.08)"; rrect(c, x + 16 * s, y + 16 * s, ew, bh - 32 * s, 20 * s); c.fill();
    if(p && ctx.esp[p]) imgContain(c, ctx.esp[p], x + 30 * s, y + 30 * s, ew - 28 * s, bh - 60 * s);
    /* foto de vocês com o peixe */
    if(fw) imgCover(c, ctx.capt[cp.fotos[0]], x + w - fw - 16 * s, y + 16 * s, fw, bh - 32 * s, 20 * s);
    var tx = x + ew + 44 * s, tw = w - ew - fw - 88 * s, ty = y + 70 * s;
    txt(c, cp.qtd + "× " + nomePeixe(cp), tx, ty, { tam: 46 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, max: tw });
    if(p && ctx.novas.indexOf(p) >= 0){ selo(c, tx, ty + 46 * s, "ESPÉCIE NOVA NA COLEÇÃO", "#fff", MEM.ouro); ty += 46 * s; }
    ty += 52 * s;
    var det = [cp.peso ? fmtNum(cp.peso, 2) + " kg" : "", cp.tam ? fmtNum(cp.tam) + " cm" : "", cp.hora ? "às " + cp.hora : "", cp.isca ? "isca: " + cp.isca : "", cp.solto ? "devolvido ao mar" : ""].filter(Boolean);
    det.forEach(function(d){ if(ty < y + bh - 20 * s){ txt(c, d, tx, ty, { tam: 26 * s, cor: MEM.suave, max: tw }); ty += 38 * s; } });
    if(cp.quem && ty < y + bh - 20 * s){ avatarCirculo(c, ctx.av[cp.quem], tx + 20 * s, ty + 4 * s, 20 * s, cp.quem); txt(c, "pego por " + quemTxt(cp.quem), tx + 52 * s, ty + 14 * s, { tam: 26 * s, peso: 700, max: tw - 52 * s }); }
    y += bh + 26 * s;
  });
  rodape(c, W, H, longDate(r.data), pag);
}
function pgTempo(c, W, H, r, ctx, pag){
  var s = W / 1240, m = 80 * s, y = 130 * s;
  papel(c, W, H);
  tituloSecao(c, "Linha do tempo", m, y, W); y += 60 * s;
  var ev = [];
  if(r.hora) ev.push({ h: r.hora, t: "Começamos a pescar", d: r.local || "" });
  (r.capturas || []).forEach(function(cp){ ev.push({ h: cp.hora || "", t: cp.qtd + "× " + nomePeixe(cp), d: cp.quem ? "pego por " + quemTxt(cp.quem) : "", px: pidDe(cp) }); });
  (r.notas || []).forEach(function(n){ ev.push({ h: hm(new Date(n.t)), t: n.txt, d: n.quem ? quemTxt(n.quem) : "", nota: true }); });
  if(r.horaFim) ev.push({ h: r.horaFim, t: "Fim do dia de pesca", d: fmtDur(minutos(r.hora, r.horaFim)) });
  ev.sort(function(a, b){ return (a.h || "99") < (b.h || "99") ? -1 : 1; });
  var mom = ctx.momImgs, gh = mom.length ? Math.min(520 * s, (W - 2 * m) / 3 * Math.ceil(Math.min(mom.length, 6) / 3)) : 0;
  var maxY = H - 160 * s - (gh ? gh + 90 * s : 0), lx = m + 120 * s;
  c.strokeStyle = MEM.ouro; c.globalAlpha = .45; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(lx, y + 10 * s); c.lineTo(lx, Math.min(maxY, y + ev.length * 110 * s)); c.stroke(); c.globalAlpha = 1;
  ev.forEach(function(e){
    if(y > maxY - 60 * s) return;
    txt(c, e.h || "", m, y + 34 * s, { tam: 30 * s, peso: 800, cor: MEM.ouro });
    c.fillStyle = e.nota ? MEM.ouro : MEM.mar; c.beginPath(); c.arc(lx, y + 24 * s, 12 * s, 0, 7); c.fill(); c.strokeStyle = MEM.papel; c.lineWidth = 5 * s; c.stroke();
    var tx = lx + 40 * s;
    if(e.px && ctx.esp[e.px]){ imgContain(c, ctx.esp[e.px], tx, y - 6 * s, 120 * s, 60 * s); tx += 136 * s; }
    var yy = txtLinhas(c, e.t, tx, y + 34 * s, W - tx - m, 40 * s, { tam: e.nota ? 30 * s : 32 * s, peso: e.nota ? 500 : 800, it: !!e.nota, fam: e.nota ? "'CF Playfair', Georgia, serif" : FONTE }, 2);
    if(e.d) txt(c, e.d, tx, yy - 2 * s, { tam: 22 * s, cor: MEM.suave, max: W - tx - m });
    y = Math.max(y + 100 * s, yy + 34 * s);
  });
  if(!ev.length){ txt(c, "Um dia no mar, sem pressa.", m, y + 40 * s, { tam: 40 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700 }); y += 90 * s; }
  if(mom.length){
    var gy = H - 140 * s - gh;
    tituloSecao(c, "Momentos", m, gy - 40 * s, W);
    var cols = 3, gap = 14 * s, cw = (W - 2 * m - gap * (cols - 1)) / cols, chh = (gh - gap * (Math.ceil(Math.min(mom.length, 6) / 3) - 1)) / Math.ceil(Math.min(mom.length, 6) / 3);
    mom.slice(0, 6).forEach(function(mi, i){
      var x = m + (i % cols) * (cw + gap), yy = gy + Math.floor(i / cols) * (chh + gap);
      imgCover(c, mi.im, x, yy, cw, chh, 18 * s);
      if(mi.video){ c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.arc(x + cw / 2, yy + chh / 2, 34 * s, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x + cw / 2 - 11 * s, yy + chh / 2 - 17 * s); c.lineTo(x + cw / 2 + 18 * s, yy + chh / 2); c.lineTo(x + cw / 2 - 11 * s, yy + chh / 2 + 17 * s); c.closePath(); c.fill(); selo(c, x + 14 * s, yy + 44 * s, "VÍDEO", "#fff", "rgba(0,0,0,.55)"); }
    });
    if(mom.length > 6) txt(c, "+ " + (mom.length - 6) + " fotos e vídeos no app", W - m, gy - 40 * s, { tam: 22 * s, cor: MEM.suave, al: "right" });
  }
  rodape(c, W, H, longDate(r.data), pag);
}
function pgFinal(c, W, H, r, ctx, pag){
  var s = W / 1240, m = 80 * s;
  papel(c, W, H);
  var y = H * .2;
  txt(c, "NÓS DOIS", W / 2, y, { tam: 26 * s, fam: "'CF Cinzel', Georgia, serif", peso: 600, cor: MEM.mar, al: "center", esp: 12 });
  y += 30 * s;
  if(cfg.juntosDesde){
    var dias = Math.max(0, Math.floor((new Date(r.data + "T12:00:00") - new Date(cfg.juntosDesde + "T12:00:00")) / 86400000));
    txt(c, dias.toLocaleString("pt-BR"), W / 2, y + 150 * s, { tam: 170 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: MEM.ouro, al: "center" });
    txt(c, "dias juntos neste dia de pesca", W / 2, y + 210 * s, { tam: 30 * s, cor: MEM.suave, al: "center" });
    y += 290 * s;
  }else y += 60 * s;
  var todas = listRegs().filter(function(x){ return !x.aberta; }).sort(function(a, b){ return (a.ts || 0) - (b.ts || 0); });
  var num = todas.map(function(x){ return x.id; }).indexOf(r.id) + 1, col = Object.keys(colecaoPids()).length;
  var k = [[num > 0 ? "nº " + num : "--", "pescaria de vocês"], [todas.length, "pescarias até hoje"], [col + " de " + CFPeixes.lista.length, "espécies na coleção"]];
  var kw = (W - 2 * m - 40 * s) / 3;
  k.forEach(function(q, i){
    var x = m + i * (kw + 20 * s);
    rrect(c, x, y, kw, 170 * s, 24 * s); c.fillStyle = "rgba(255,255,255,.7)"; c.fill(); c.strokeStyle = MEM.linha; c.lineWidth = 2; c.stroke();
    txt(c, q[0], x + kw / 2, y + 86 * s, { tam: 52 * s, peso: 900, al: "center", max: kw - 30 * s });
    txt(c, q[1], x + kw / 2, y + 130 * s, { tam: 22 * s, cor: MEM.suave, al: "center", max: kw - 30 * s });
  });
  y += 240 * s;
  if(ctx.novas.length){
    txt(c, ctx.novas.length > 1 ? "Espécies novas neste dia" : "Espécie nova neste dia", W / 2, y, { tam: 40 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, al: "center" });
    y += 30 * s;
    var nw = Math.min(330 * s, (W - 2 * m) / ctx.novas.length), nx = W / 2 - nw * ctx.novas.length / 2;
    ctx.novas.slice(0, 3).forEach(function(p, i){
      imgContain(c, ctx.esp[p], nx + i * nw + 14 * s, y + 10 * s, nw - 28 * s, 160 * s);
      txt(c, CFPeixes.porId[p].nome, nx + i * nw + nw / 2, y + 210 * s, { tam: 28 * s, peso: 800, al: "center" });
    });
    y += 270 * s;
  }
  /* os dois personagens, como assinatura */
  logotipo(c, W / 2, Math.min(y + 150 * s, H - 520 * s), 110 * s, "claro");
  creditos(c, W / 2, H - 210 * s, s, "claro");
  txt(c, dupla().length ? "Uma memória de " + dupla().join(" & ") : "Uma memória de pescaria", W / 2, H - 290 * s, { tam: 34 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: MEM.ouro, al: "center" });
  rodape(c, W, H, "", pag);
}

/* ---------------- preparar e gerar ---------------- */
function formatoPx(fmt){ return fmt === "celular" ? { w: 1080, h: 1920, wPt: 405, hPt: 720 } : { w: 1240, h: 1754, wPt: 595.28, hPt: 841.89 }; }
function prepararDia(r, sel){
  sel = sel || {};
  var escolhidas = sel.fotos || regFotos(r), capaId = sel.capa || (r.paisagem || []).filter(function(f){ return escolhidas.indexOf(f) >= 0; })[0] || escolhidas[0] || null;
  var ctx = { pessoas: (r.pessoas || []).slice(), av: {}, esp: {}, capt: {}, paisImgs: [], momImgs: [], novas: novasDoDia(r), capa: null, mapa: null, casal: null };
  var jobs = [];
  jobs.push(fontesProntas());
  if(capaId) jobs.push(imgFoto(capaId).then(function(im){ ctx.capa = im; }));
  ctx.pessoas.concat((r.capturas || []).map(function(c){ return c.quem; })).forEach(function(p){ if(p && !(p in ctx.av)){ ctx.av[p] = null; jobs.push(imgPessoa(p).then(function(im){ ctx.av[p] = im; })); } });
  (r.capturas || []).forEach(function(cp){ var p = pidDe(cp); if(p && !ctx.esp[p]) jobs.push(imgEspecie(p).then(function(im){ ctx.esp[p] = im; })); var f = (cp.fotos || []).filter(function(x){ return escolhidas.indexOf(x) >= 0; })[0]; if(f) jobs.push(imgFoto(f).then(function(im){ ctx.capt[f] = im; })); });
  ctx.novas.forEach(function(p){ if(!ctx.esp[p]) jobs.push(imgEspecie(p).then(function(im){ ctx.esp[p] = im; })); });
  var pais = (r.paisagem || []).filter(function(f){ return escolhidas.indexOf(f) >= 0; });
  jobs.push(Promise.all(pais.slice(0, 6).map(imgFoto)).then(function(ims){ ctx.paisImgs = ims.filter(Boolean); }));
  var mom = (r.fotos || []).filter(function(f){ return escolhidas.indexOf(f) >= 0; });
  jobs.push(Promise.all(mom.slice(0, 9).map(function(id){ return imgFoto(id).then(function(im){ return im ? { im: im, video: ehVideo(id) } : null; }); })).then(function(l){ ctx.momImgs = l.filter(Boolean); }));
  if(hasLL(r)) jobs.push(mapaImg(r.lat, r.lon, 1080, 560, r.trilha).then(function(cv){ ctx.mapa = cv; }));
  jobs.push(creditosProntos().then(function(){ ctx.casal = CRED.cf; }));
  return Promise.all(jobs).then(function(){ return ctx; });
}
/* lista de páginas do dia: funções que desenham num canvas */
function paginasDoDia(r, ctx){
  var pg = [function(c, W, H){ pgCapa(c, W, H, r, ctx); }];
  pg.push(function(c, W, H, n){ pgDia(c, W, H, r, ctx, n); });
  var caps = (r.capturas || []).slice();
  for(var i=0;i<caps.length;i+=3) (function(l, primeira){ pg.push(function(c, W, H, n){ pgPeixes(c, W, H, r, ctx, l, n, primeira); }); })(caps.slice(i, i + 3), i === 0);
  pg.push(function(c, W, H, n){ pgTempo(c, W, H, r, ctx, n); });
  pg.push(function(c, W, H, n){ pgFinal(c, W, H, r, ctx, n); });
  return pg;
}
function desenharPaginas(fns, fmt, aoProgresso, q){
  var F = formatoPx(fmt), out = [], i = 0;
  return new Promise(function(res){
    (function prox(){
      if(i >= fns.length){ res(out); return; }
      if(aoProgresso) aoProgresso(i + 1, fns.length);
      var cv = document.createElement("canvas"); cv.width = F.w; cv.height = F.h;
      var c = cv.getContext("2d");
      try{ fns[i](c, F.w, F.h, (i + 1) + " / " + fns.length); }catch(e){ papel(c, F.w, F.h); }
      out.push({ jpeg: jpegDoCanvas(cv, q || 0.85), w: F.w, h: F.h, cv: cv });
      i++; setTimeout(prox, 30);
    })();
  });
}
function nomeArquivo(base){ return base.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) + ".pdf"; }
function entregarPdf(blob, nome, whats){
  return lerB64(blob).then(function(b64){
    if(APP && APP.compartilharArquivo){
      var r = APP.compartilharArquivo(nome, "application/pdf", b64, whats === true ? "whatsapp" : whats === "abrir" ? "abrir" : "salvar");
      if(r && r.indexOf("ok:") === 0) toast(whats === true ? "Abrindo o WhatsApp..." : "PDF salvo em Downloads: " + nome);
      else toast("Não consegui salvar o PDF (" + r + ").");
      return;
    }
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(function(){ a.remove(); }, 1000);
    toast("PDF pronto: " + nome);
  });
}

/* ---------------- tela: memória do dia ---------------- */
var MS = null;
function openMemoria(id){
  var r = regs[id]; if(!r) return;
  var fs = regFotos(r);
  MS = { id: id, fotos: fs.slice(0, 40), capa: (r.paisagem || [])[0] || fs[0] || null, fmt: cfg.pdfFmt || "a4" };
  renderMemoria();
  openSheet("sheetMemoria");
}
function renderMemoria(){
  var r = regs[MS.id]; if(!r) return;
  var fs = regFotos(r), sel = MS.fotos;
  if(MS.capa && sel.indexOf(MS.capa) < 0) MS.capa = sel[0] || null;
  var h = "<div class='mm-intro'>" + I("book") + "<div><b>" + esc(r.titulo || "Pescaria") + "</b><small>" + longDate(r.data) + " · " + (paginasEstimadas(r)) + " páginas: capa, o dia e o mar, peixes, linha do tempo e a página de vocês</small></div></div>";
  h += "<div class='sec-t'>" + I("expand") + "Formato</div><div class='mm-fmt'>" +
    "<button data-mfmt='a4' class='" + (MS.fmt === "a4" ? "on" : "") + "'><i class='f-a4'></i><b>Para guardar</b><small>A4, bom para imprimir</small></button>" +
    "<button data-mfmt='celular' class='" + (MS.fmt === "celular" ? "on" : "") + "'><i class='f-cel'></i><b>Para o celular</b><small>tela cheia, bom para o WhatsApp</small></button></div>";
  if(fs.length){
    h += "<div class='sec-t'>" + I("camera") + "Fotos que entram (" + sel.length + " de " + fs.length + ")</div><div class='note' style='font-style:normal;margin:0 0 8px;font-size:11.5px;'>Toque para tirar ou colocar. A estrela escolhe a foto da capa.</div><div class='mm-fotos'>" +
      fs.map(function(id){ var on = sel.indexOf(id) >= 0; return "<div class='mm-f" + (on ? " on" : "") + (MS.capa === id ? " capa" : "") + "' data-mf='" + id + "' data-fid='" + id + "'><i class='ck'>" + I("check", "i-xs") + "</i>" + (on ? "<button class='st' data-mcapa='" + id + "'>" + I("star", MS.capa === id ? "fill" : "") + "</button>" : "") + "</div>"; }).join("") + "</div>";
  }
  $("mmBody").innerHTML = h;
  bgFill($("mmBody"), "data-fid");
}
function paginasEstimadas(r){ return 4 + Math.max(1, Math.ceil((r.capturas || []).length / 3)) - ((r.capturas || []).length ? 0 : 1); }
function gerarMemoria(destino){
  if(!MS) return;
  var r = regs[MS.id]; if(!r) return;
  var bt = $("mmSalvar"), bw = $("mmWhats"); bt.disabled = bw.disabled = true;
  var prog = $("mmProg"); prog.classList.add("on"); prog.querySelector("span").textContent = "Juntando as fotos...";
  prepararDia(r, { fotos: MS.fotos, capa: MS.capa }).then(function(ctx){
    return desenharPaginas(paginasDoDia(r, ctx), MS.fmt, function(i, n){ prog.querySelector("span").textContent = "Desenhando a página " + i + " de " + n + "..."; prog.querySelector("i").style.width = Math.round(i / n * 100) + "%"; });
  }).then(function(pgs){
    var F = formatoPx(MS.fmt), titulo = (r.titulo || "Pescaria") + " - " + brDate(r.data);
    var blob = montarPdf(pgs, F.wPt, F.hPt, titulo);
    mostrarPrevia(pgs);
    haptic(30);
    return entregarPdf(blob, nomeArquivo("memoria " + (r.local || r.titulo || "pescaria") + " " + r.data), destino);
  }).catch(function(e){ toast("Não consegui montar o PDF."); }).then(function(){ bt.disabled = bw.disabled = false; prog.classList.remove("on"); });
}
function mostrarPrevia(pgs){
  var el = $("mmPrevia"); if(!el) return;
  el.innerHTML = "";
  pgs.forEach(function(p){ var im = document.createElement("img"); im.src = p.cv.toDataURL("image/jpeg", 0.5); el.appendChild(im); });
  el.classList.add("on");
}
function wireMemoria(){
  $("mmBody").addEventListener("click", function(e){
    if(!MS) return;
    var b;
    if((b = e.target.closest("[data-mfmt]"))){ MS.fmt = b.getAttribute("data-mfmt"); cfg.pdfFmt = MS.fmt; saveCfg(); renderMemoria(); return; }
    if((b = e.target.closest("[data-mcapa]"))){ e.stopPropagation(); MS.capa = b.getAttribute("data-mcapa"); renderMemoria(); return; }
    if((b = e.target.closest("[data-mf]"))){ var id = b.getAttribute("data-mf"), i = MS.fotos.indexOf(id); if(i >= 0) MS.fotos.splice(i, 1); else MS.fotos.push(id); renderMemoria(); }
  });
  $("mmSalvar").addEventListener("click", function(){ gerarMemoria("salvar"); });
  $("mmWhats").addEventListener("click", function(){ gerarMemoria(true); });
}

/* ---------------- livro do mês / do ano ---------------- */
var LV = { per: "mes", fmt: "a4" };
function periodoLivro(per){
  var d = new Date(), y = d.getFullYear(), m = d.getMonth(), de, ate, nome;
  if(per === "mes"){ de = new Date(y, m, 1); ate = new Date(y, m + 1, 1); nome = MESES[m] + " de " + y; }
  else if(per === "mesant"){ de = new Date(y, m - 1, 1); ate = new Date(y, m, 1); nome = MESES[de.getMonth()] + " de " + de.getFullYear(); }
  else if(per === "ano"){ de = new Date(y, 0, 1); ate = new Date(y + 1, 0, 1); nome = String(y); }
  else if(per === "anoant"){ de = new Date(y - 1, 0, 1); ate = new Date(y, 0, 1); nome = String(y - 1); }
  else { de = new Date(2000, 0, 1); ate = new Date(2100, 0, 1); nome = "Todas as pescarias"; }
  var lista = listRegs().filter(function(r){ if(r.aberta || !r.data) return false; var t = new Date(r.data + "T12:00:00"); return t >= de && t < ate; }).sort(function(a, b){ return (a.ts || 0) - (b.ts || 0); });
  return { nome: nome, lista: lista };
}
function openLivro(){ LV.fmt = cfg.pdfFmt || "a4"; renderLivro(); openSheet("sheetLivro"); }
function renderLivro(){
  var p = periodoLivro(LV.per), px = 0; p.lista.forEach(function(r){ px += totalPeixes(r); });
  var ch = function(k, t){ return "<button class='pchip " + (LV.per === k ? "on" : "") + "' data-lper='" + k + "'>" + t + "</button>"; };
  var h = "<div class='mm-intro'>" + I("book") + "<div><b>Livro de pesca</b><small>Várias pescarias num PDF só, como um álbum: capa, índice, cada pescaria e os números do período.</small></div></div>";
  h += "<div class='sec-t'>" + I("calendar") + "Período</div><div class='pchips'>" + ch("mes", "Este mês") + ch("mesant", "Mês passado") + ch("ano", "Este ano") + ch("anoant", "Ano passado") + ch("tudo", "Tudo") + "</div>";
  h += "<div class='lv-res'><b>" + p.lista.length + "</b> pescaria" + (p.lista.length === 1 ? "" : "s") + " · <b>" + px + "</b> peixes em " + esc(p.nome) + "</div>";
  h += "<div class='sec-t'>" + I("expand") + "Formato</div><div class='mm-fmt'><button data-lfmt='a4' class='" + (LV.fmt === "a4" ? "on" : "") + "'><i class='f-a4'></i><b>Para guardar</b><small>A4, bom para imprimir</small></button><button data-lfmt='celular' class='" + (LV.fmt === "celular" ? "on" : "") + "'><i class='f-cel'></i><b>Para o celular</b><small>tela cheia</small></button></div>";
  $("lvBody").innerHTML = h;
}
function pgLivroCapa(c, W, H, p, capas){
  var s = W / 1240;
  c.fillStyle = "#0b2730"; c.fillRect(0, 0, W, H);
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#164a58"); g.addColorStop(1, "#06171e"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  var n = Math.min(4, capas.length), gap = 16 * s, m = 80 * s, cw = (W - 2 * m - gap) / 2, chh = H * .2;
  capas.slice(0, 4).forEach(function(im, i){ imgCover(c, im, m + (i % 2) * (cw + gap), H * .36 + Math.floor(i / 2) * (chh + gap), n === 1 ? W - 2 * m : cw, chh, 22 * s); });
  logotipo(c, W / 2, 300 * s, 120 * s, "escuro");
  txt(c, "NOSSO LIVRO DE PESCA", W / 2, 420 * s, { tam: 26 * s, peso: 800, cor: "#f4d58e", al: "center", esp: 6 });
  txt(c, p.nome, W / 2, H - 260 * s, { tam: 72 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#fff", al: "center" });
  txt(c, p.lista.length + (p.lista.length === 1 ? " pescaria" : " pescarias") + " · Ubatuba", W / 2, H - 196 * s, { tam: 30 * s, cor: "#d6e9e6", al: "center" });
  txt(c, dupla().join(" & ") || "Casal Firmino", W / 2, H - 110 * s, { tam: 34 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#f4d58e", al: "center" });
}
function pgLivroIndice(c, W, H, p, pagina, pag){
  var s = W / 1240, m = 80 * s, y = 130 * s;
  papel(c, W, H); tituloSecao(c, "Índice", m, y, W); y += 80 * s;
  p.lista.forEach(function(r, i){
    if(y > H - 180 * s) return;
    txt(c, brDate(r.data), m, y, { tam: 28 * s, peso: 800, cor: MEM.ouro });
    txt(c, r.titulo || ("Pescaria" + (r.local ? " em " + r.local : "")), m + 190 * s, y, { tam: 30 * s, peso: 700, max: W - 2 * m - 360 * s });
    var px = totalPeixes(r);
    txt(c, (px ? px + " peixes · " : "") + "pág. " + pagina[i], W - m, y, { tam: 24 * s, cor: MEM.suave, al: "right" });
    c.strokeStyle = MEM.linha; c.lineWidth = 2; c.beginPath(); c.moveTo(m, y + 24 * s); c.lineTo(W - m, y + 24 * s); c.stroke();
    y += 68 * s;
  });
  rodape(c, W, H, "", pag);
}
function pgLivroNumeros(c, W, H, p, pag){
  var s = W / 1240, m = 80 * s, y = 130 * s;
  papel(c, W, H); tituloSecao(c, "Os números de " + p.nome, m, y, W); y += 90 * s;
  var px = 0, esp = {}, quem = {}, maior = null;
  p.lista.forEach(function(r){ (r.capturas || []).forEach(function(cp){ px += +cp.qtd || 0; esp[nomePeixe(cp)] = (esp[nomePeixe(cp)] || 0) + (+cp.qtd || 0); if(cp.quem) quem[cp.quem] = (quem[cp.quem] || 0) + (+cp.qtd || 0); if(cp.peso && (!maior || cp.peso > maior.c.peso)) maior = { c: cp, r: r }; }); });
  var k = [[p.lista.length, "pescarias"], [px, "peixes"], [Object.keys(esp).length, "espécies"]], kw = (W - 2 * m - 40 * s) / 3;
  k.forEach(function(q, i){ var x = m + i * (kw + 20 * s); rrect(c, x, y, kw, 180 * s, 24 * s); c.fillStyle = "rgba(255,255,255,.7)"; c.fill(); c.strokeStyle = MEM.linha; c.stroke(); txt(c, q[0], x + kw / 2, y + 100 * s, { tam: 70 * s, peso: 900, al: "center" }); txt(c, q[1], x + kw / 2, y + 146 * s, { tam: 26 * s, cor: MEM.suave, al: "center" }); });
  y += 260 * s;
  txt(c, "Mais pescados", m, y, { tam: 40 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700 }); y += 56 * s;
  Object.keys(esp).sort(function(a, b){ return esp[b] - esp[a]; }).slice(0, 6).forEach(function(n){ txt(c, n, m, y, { tam: 30 * s, peso: 700 }); txt(c, esp[n] + "", W - m, y, { tam: 30 * s, peso: 800, cor: MEM.mar, al: "right" }); y += 50 * s; });
  y += 30 * s;
  var qk = Object.keys(quem).sort(function(a, b){ return quem[b] - quem[a]; });
  if(qk.length){ txt(c, "Quem pescou mais", m, y, { tam: 40 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700 }); y += 56 * s; qk.slice(0, 4).forEach(function(n){ txt(c, quemTxt(n), m, y, { tam: 30 * s, peso: 700 }); txt(c, quem[n] + " peixes", W - m, y, { tam: 30 * s, peso: 800, cor: MEM.ouro, al: "right" }); y += 50 * s; }); y += 30 * s; }
  if(maior){ txt(c, "O mais pesado", m, y, { tam: 40 * s, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700 }); y += 56 * s; txt(c, nomePeixe(maior.c) + " · " + fmtNum(maior.c.peso, 2) + " kg" + (maior.c.quem ? " · " + quemTxt(maior.c.quem) : "") + " · " + brDate(maior.r.data), m, y, { tam: 30 * s, peso: 700, max: W - 2 * m }); }
  rodape(c, W, H, "", pag);
}
function pgLivroFim(c, W, H, pag){
  var s = W / 1240;
  papel(c, W, H);
  var y = H * .36;
  logotipo(c, W / 2, y, 150 * s, "claro");
  txt(c, "Livro feito no app Casal Firmino, gratuito para quem ama pescar em Ubatuba.", W / 2, y + 120 * s, { tam: 28 * s, cor: MEM.suave, al: "center", max: W - 200 * s });
  creditos(c, W / 2, y + 260 * s, s * 1.15, "claro");
  rodape(c, W, H, "", pag);
}
function gerarLivro(destino){
  var p = periodoLivro(LV.per);
  if(!p.lista.length){ toast("Nenhuma pescaria nesse período."); return; }
  var bt = $("lvSalvar"), bw = $("lvWhats"); bt.disabled = bw.disabled = true;
  var prog = $("lvProg"); prog.classList.add("on");
  var span = prog.querySelector("span"), barra = prog.querySelector("i");
  var fns = [], capas = [], pagina = [], chain = Promise.resolve();
  /* capas do livro: as primeiras fotos de paisagem (ou do dia) */
  p.lista.slice().reverse().forEach(function(r){ var f = (r.paisagem || [])[0] || regFotos(r)[0]; if(f && capas.length < 4) capas.push(f); });
  chain = chain.then(function(){ return Promise.all(capas.map(imgFoto).concat([creditosProntos()])); }).then(function(ims){ capas = ims.filter(Boolean); });
  var pos = 3;
  p.lista.forEach(function(r, i){
    chain = chain.then(function(){ span.textContent = "Preparando " + (i + 1) + " de " + p.lista.length + "..."; barra.style.width = Math.round((i + 1) / p.lista.length * 50) + "%"; return prepararDia(r, {}); }).then(function(ctx){
      pagina[i] = pos;
      var pd = paginasDoDia(r, ctx).slice(0, -1); /* no livro, a página final vai uma vez só, no fim */
      pd.forEach(function(f){ fns.push(f); }); pos += pd.length;
    });
  });
  chain.then(function(){
    fns.unshift(function(c, W, H, n){ pgLivroIndice(c, W, H, p, pagina, n); });
    fns.unshift(function(c, W, H){ pgLivroCapa(c, W, H, p, capas); });
    fns.push(function(c, W, H, n){ pgLivroNumeros(c, W, H, p, n); });
    fns.push(function(c, W, H, n){ pgLivroFim(c, W, H, n); });
    return desenharPaginas(fns, LV.fmt, function(i, n){ span.textContent = "Desenhando a página " + i + " de " + n + "..."; barra.style.width = (50 + Math.round(i / n * 50)) + "%"; }, 0.8);
  }).then(function(pgs){
    var F = formatoPx(LV.fmt), blob = montarPdf(pgs, F.wPt, F.hPt, "Livro de pesca - " + p.nome);
    haptic(30);
    return entregarPdf(blob, nomeArquivo("livro de pesca " + p.nome), destino);
  }).catch(function(){ toast("Não consegui montar o livro."); }).then(function(){ bt.disabled = bw.disabled = false; prog.classList.remove("on"); });
}
function wireLivro(){
  $("lvBody").addEventListener("click", function(e){
    var b;
    if((b = e.target.closest("[data-lper]"))){ LV.per = b.getAttribute("data-lper"); renderLivro(); }
    else if((b = e.target.closest("[data-lfmt]"))){ LV.fmt = b.getAttribute("data-lfmt"); cfg.pdfFmt = LV.fmt; saveCfg(); renderLivro(); }
  });
  $("lvSalvar").addEventListener("click", function(){ gerarLivro("salvar"); });
  $("lvWhats").addEventListener("click", function(){ gerarLivro(true); });
  var bl = $("diaryLivro"); if(bl) bl.addEventListener("click", openLivro);
}
CF.memoria = { abrir: openMemoria, livro: openLivro, montarPdf: montarPdf };
