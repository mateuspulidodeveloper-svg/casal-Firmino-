
var PLURAL = { "dúzia": "dúzias", "unid.": "unid.", "kg": "kg", "pacote": "pacotes" };
function unSing(un){ return un === "unid." ? "unidade" : un; }
function fmtQtd(q, un){
  q = +q || 0;
  var n = (Math.round(q * 10) / 10).toString().replace(".", ",");
  return n + " " + (q === 1 || un === "kg" || un === "unid." ? un : (PLURAL[un] || un));
}
function estoque(id){
  var r = regs["isca-" + id], x = CFIscas.porId[id] || {};
  var ok = r && !r.apagado;
  return { qtd: ok ? +r.qtd || 0 : 0, un: ok && r.un ? r.un : x.un, min: ok && r.min != null ? +r.min : 0, obs: ok ? r.obs || "" : "", ts: ok ? r.alterado || r.ts : 0, quem: ok ? r.porQuem || "" : "" };
}
function salvarEstoque(id, patch){
  var e = estoque(id), r = { id: "isca-" + id, tipo: "isca", iid: id, qtd: e.qtd, un: e.un, min: e.min, obs: e.obs, ts: Date.now() };
  for(var k in patch) r[k] = patch[k];
  r.qtd = Math.max(0, Math.round((+r.qtd || 0) * 10) / 10);
  return saveLocal(r);
}
function passoUn(un){ return un === "kg" ? 0.5 : 1; }
function iscaUsada(r){
  var txt = [r.iscas].concat((r.capturas || []).map(function(c){ return c.isca; })).join(",").split(",");
  for(var i=0;i<txt.length;i++){
    var id = CFIscas.deTexto(txt[i]); if(!id) continue;
    var e = estoque(id); if(e.qtd > 0) return { x: CFIscas.porId[id], e: e };
  }
  return null;
}
function nivelIsca(e){ return e.qtd <= 0 ? "zero" : (e.min && e.qtd <= e.min ? "baixo" : "ok"); }
function quandoTxt(ms){
  var d = new Date(ms), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  var dia = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - hoje) / 86400000);
  var h = String(d.getHours()).padStart(2, "0") + "h" + (d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : "");
  if(dia === 0) return "hoje às " + h;
  if(dia === 1) return "amanhã às " + h;
  return ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()] + " às " + h;
}
function renderIscas(){
  var L = CFIscas.lista, tem = [], baixo = [];
  L.forEach(function(x){ var e = estoque(x.id); if(e.qtd > 0) tem.push({ x: x, e: e }); if(nivelIsca(e) === "baixo" || (e.min && e.qtd <= 0)) baixo.push(x.nome); });
  var h = "<div class='cf-card isca-caixa'><div class='ic-top'>" + I("box") + "<div><b>Caixa de iscas</b><small>" + (tem.length ? tem.length + (tem.length === 1 ? " isca guardada" : " iscas guardadas") : "Vazia. Use + e − para dizer o que vocês têm.") + "</small></div></div>";
  if(tem.length) h += "<div class='ic-tem'>" + tem.map(function(t){ return "<span class='ic-chip " + nivelIsca(t.e) + "' data-isca='" + t.x.id + "'>" + CFIscas.desenho(t.x.id) + "<b>" + fmtQtd(t.e.qtd, t.e.un) + "</b>" + esc(t.x.nome) + "</span>"; }).join("") + "</div>";
  if(baixo.length) h += "<div class='ic-alerta'>" + I("alert") + "<span>Acabando: " + esc(baixo.join(", ")) + "</span></div>";
  h += "</div>";
  var cond = null; try{ cond = CFPrev.isca(); }catch(e){}
  if(cond && cond.agora && cond.agora.level && cond.agora.level !== "none"){
    var a = cond.agora, cor = a.level === "good" ? "good" : a.level === "mid" ? "mid" : "bad";
    h += "<div class='cf-card isca-hoje " + cor + "'><div class='ih-dot'></div><div class='ih-t'><small>Tatuí agora (ondas)</small><b>" + esc(a.title) + "</b><span>" + esc(a.sub || "") + "</span>";
    if(cond.prox && cond.prox.time && cond.prox.level === "good" && a.level !== "good") h += "<span class='ih-prox'>" + I("clock") + "Próxima hora boa: " + quandoTxt(new Date(cond.prox.time).getTime()) + "</span>";
    h += "</div><button class='ih-bell " + (avisos().isca ? "on" : "") + "' data-ibell='1' aria-label='Lembrete'>" + I("bell") + "</button></div>";
    var c2 = cond.corrupto, cp = cond.corruptoProx;
    if(c2){
      var cc = c2.level === "good" ? "good" : c2.level === "mid" ? "mid" : "bad";
      h += "<div class='cf-card isca-hoje " + cc + "'><div class='ih-dot'></div><div class='ih-t'><small>Corrupto agora (maré seca)</small><b>" + esc(c2.title) + "</b><span>" + esc(c2.sub || "") + "</span>";
      if(cp && c2.level !== "good") h += "<span class='ih-prox'>" + I("clock") + (cp.melhorPossivel ? "Maré mais seca da semana: " : "Próxima maré boa: ") + quandoTxt(cp.t) + " (" + String(cp.nivel.toFixed(2)).replace(".", ",") + " m)</span>";
      h += "</div></div>";
    }
  }
  h += "<div class='isca-lista'>" + L.map(function(x){
    var e = estoque(x.id), nv = nivelIsca(e);
    return "<div class='isca-row " + nv + "' data-isca='" + x.id + "'><div class='ir-f'>" + CFIscas.desenho(x.id) + "</div>" +
      "<div class='ir-t'><b>" + esc(x.nome) + "</b><small>" + (e.qtd > 0 ? "Tem " + fmtQtd(e.qtd, e.un) : "Não tem") + (nv === "baixo" ? " · acabando" : "") + "</small></div>" +
      "<div class='stp'><button data-im='" + x.id + "' aria-label='Menos'" + (e.qtd <= 0 ? " disabled" : "") + ">" + I("minus") + "</button><span>" + (Math.round(e.qtd * 10) / 10).toString().replace(".", ",") + "</span><button data-ip='" + x.id + "' aria-label='Mais'>" + I("plus") + "</button></div></div>";
  }).join("") + "</div>";
  h += "<div class='note' style='text-align:center;margin:10px 16px 4px;'>Toque numa isca para ver como conseguir, como guardar e que peixes ela pega. A caixa vai para o celular do outro também.</div>";
  $("pxIscas").innerHTML = h;
}
var iscaAtual = null;
function openIsca(id){
  var x = CFIscas.porId[id]; if(!x) return;
  iscaAtual = id;
  var e = estoque(id), f = CFIscas.foto(id), cr = CFIscas.credito(id);
  $("iscaHero").innerHTML = "<div class='ish-f'>" + CFIscas.desenho(id) + "</div>";
  var lin = function(ic, t, v){ return v ? I(ic) + "<div><b>" + t + "</b>" + esc(v) + "</div>" : ""; };
  var h = "<div class='px-title'><div><h2>" + esc(x.nome) + "</h2><i>" + esc(x.sci) + "</i></div><span class='px-un " + (e.qtd > 0 ? "" : "no") + "'>" + I(e.qtd > 0 ? "check" : "box") + (e.qtd > 0 ? "Na caixa" : "Não tem") + "</span></div>";
  h += legalBloco("isca", id);
  h += "<div class='sec-t'>" + I("box") + "Na caixa de iscas</div><div class='is-est'>" +
    "<div class='is-big'><button data-ism='1' aria-label='Menos'>" + I("minus") + "</button><div><b id='isQtd'>" + (Math.round(e.qtd * 10) / 10).toString().replace(".", ",") + "</b><small>" + esc(PLURAL[e.un] || e.un) + "</small></div><button data-isp='1' aria-label='Mais'>" + I("plus") + "</button></div>" +
    "<div class='is-un'>" + x.uns.map(function(u){ return "<button class='pchip " + (u === e.un ? "on" : "") + "' data-isu='" + u + "'>" + esc(u) + "</button>"; }).join("") + "</div>" +
    "<div class='set-row'><div>Avisar que está acabando<small>Quando tiver " + (e.min ? fmtQtd(e.min, e.un) + " ou menos" : "— desligado") + "</small></div><div class='stp sm'><button data-ismin='-1'>" + I("minus") + "</button><span>" + (e.min || 0) + "</span><button data-ismin='1'>" + I("plus") + "</button></div></div>" +
    (e.qtd > 0 ? "<button class='btn btn-ghost sm' data-isz='1' style='margin-top:6px;'>" + I("trash") + "ACABOU</button>" : "") +
    (e.ts ? "<div class='note' style='font-style:normal;font-size:11px;margin-top:6px;'>Atualizado " + quandoTxt(e.ts).replace("às", "às") + (e.quem ? " por " + esc(e.quem) : "") + ".</div>" : "") + "</div>";
  h += "<div class='sec-t'>" + I("info") + "Conhecer</div><div class='px-info'>" + lin("search", "Como conseguir", x.como) + lin("box", "Como guardar", x.guardar) + lin("sparkle", "Dica", x.dica) + "</div>";
  var px = (x.peixes || []).filter(function(p){ return CFPeixes.porId[p]; });
  if(px.length) h += "<div class='sec-t'>" + I("fish") + "Peixes que ela pega</div><div class='is-peixes'>" + px.map(function(p){ return "<button data-ispx='" + p + "'>" + CFPeixes.desenho(p) + "<span>" + esc(CFPeixes.porId[p].nome) + "</span></button>"; }).join("") + "</div>";
  if(x.praia){
    var c = null; try{ c = CFPrev.isca(); }catch(err){}
    if(c && c.agora && c.agora.title) h += "<div class='px-agora'>" + I("wave") + "<div style='flex:1'>" + esc(c.agora.title) + "<small style='display:block;opacity:.75;font-weight:500'>" + esc(c.agora.sub || "") + "</small></div></div>";
  }
  $("iscaBody").innerHTML = h;
  openSheet("sheetIsca");
}
function wireIscas(){
  $("pxBody").addEventListener("click", function(e){ var b = e.target.closest("[data-pxisca]"); if(b){ e.stopPropagation(); openIsca(b.getAttribute("data-pxisca")); } });
  $("pxIscas").addEventListener("click", function(e){
    var b = e.target.closest("[data-ip],[data-im]");
    if(b){
      e.stopPropagation();
      var id = b.getAttribute("data-ip") || b.getAttribute("data-im"), st = estoque(id), d = passoUn(st.un) * (b.hasAttribute("data-ip") ? 1 : -1);
      haptic(8); b.classList.add("pop"); salvarEstoque(id, { qtd: st.qtd + d });
      return;
    }
    if(e.target.closest("[data-ibell]")){ var av = avisos(); av.isca = !av.isca; salvarAvisos(av); toast(av.isca ? "Vamos avisar quando estiver bom para tatuí e corrupto." : "Lembrete de isca desligado."); renderIscas(); return; }
    var r = e.target.closest("[data-isca]"); if(r) openIsca(r.getAttribute("data-isca"));
  });
  $("iscaBody").addEventListener("click", function(e){
    var id = iscaAtual; if(!id) return;
    var st = estoque(id), b;
    if((b = e.target.closest("[data-isp],[data-ism]"))){ haptic(8); salvarEstoque(id, { qtd: st.qtd + passoUn(st.un) * (b.hasAttribute("data-isp") ? 1 : -1) }).then(function(){ openIsca(id); }); return; }
    if((b = e.target.closest("[data-isu]"))){ salvarEstoque(id, { un: b.getAttribute("data-isu") }).then(function(){ openIsca(id); }); return; }
    if((b = e.target.closest("[data-ismin]"))){ salvarEstoque(id, { min: Math.max(0, (st.min || 0) + passoUn(st.un) * +b.getAttribute("data-ismin")) }).then(function(){ openIsca(id); }); return; }
    if(e.target.closest("[data-isz]")){ salvarEstoque(id, { qtd: 0 }).then(function(){ openIsca(id); toast("Marcado: acabou " + CFIscas.porId[id].nome.toLowerCase() + "."); }); return; }
    if((b = e.target.closest("[data-ispx]"))){ closeSheet("sheetIsca"); openPeixe(b.getAttribute("data-ispx")); }
  });
}

function avisos(){ var a = cfg.avisos || {}; return { pesca: a.pesca !== false, isca: a.isca !== false, mare: !!a.mare, antes: a.antes || 60 }; }
function salvarAvisos(a){ cfg.avisos = a; saveCfg(); agendarAvisos(true); }
var ultimoAgendado = "";
function montarAvisos(){
  var a = avisos(), lista = [], agora = Date.now(), J = [], M = [], local = "";
  try{ J = CFPrev.janelas(); M = CFPrev.mares(); local = CFPrev.place().nome; }catch(e){ return lista; }
  var hm = function(ms){ var d = new Date(ms); return String(d.getHours()).padStart(2, "0") + "h" + (d.getMinutes() ? String(d.getMinutes()).padStart(2, "0") : ""); };
  var ajusta = function(t, base){
    var d = new Date(t), h = d.getHours();
    if(h >= 22 || h < 6){ var v = new Date(base); v.setDate(v.getDate() - (new Date(base).getHours() < 12 ? 1 : 0)); v.setHours(20, 0, 0, 0); return { t: v.getTime(), vespera: true }; }
    return { t: t, vespera: false };
  };
  var add = function(base, id, titulo, texto){
    var aj = ajusta(base - a.antes * 60000, base);
    if(aj.t <= agora + 60000) return;
    lista.push({ id: id, t: aj.t, titulo: aj.vespera ? "Amanhã cedo: " + titulo.charAt(0).toLowerCase() + titulo.slice(1) : titulo, texto: texto });
  };
  J.forEach(function(j){
    if(j.tipo === "pesca" && a.pesca) add(j.ini, "p" + j.ini, (j.nota >= 75 ? "Mar ótimo para pescar" : "Hora boa para pescar") + " às " + hm(j.ini), "Nota " + j.nota + " em " + local + ", até " + hm(j.fim) + (j.motivo ? ": " + j.motivo : "") + ".");
    if(j.tipo === "isca" && a.isca && j.isca === "corrupto") add(j.ini, "c" + j.ini, "Maré boa para corrupto às " + hm(j.ini), (j.motivo || "Maré bem seca.") + " Leve a bomba e o balde.");
    else if(j.tipo === "isca" && a.isca) add(j.ini, "i" + j.ini, "Bom para pegar tatuí às " + hm(j.ini), (j.motivo || "Mar calmo.") + " Leve balde e peneira.");
  });
  if(a.mare) M.forEach(function(m){ var h = new Date(m.t).getHours(); if(h >= 6 && h <= 20) add(m.t, "m" + m.t, (m.tipo === "alta" ? "Maré alta" : "Maré baixa") + " às " + hm(m.t), (m.tipo === "baixa" ? "Areia exposta: boa hora para isca de praia." : "Maré cheia: peixe chega mais perto da praia.") + " " + local + "."); });
  lista.sort(function(x, y){ return x.t - y.t; });
  var porDia = {}, out = [];
  lista.forEach(function(x){ var k = new Date(x.t).toDateString(); porDia[k] = (porDia[k] || 0) + 1; if(porDia[k] <= 3 && out.length < 14) out.push(x); });
  try{ out = out.concat(avisosExtras().filter(function(x){ return x.t > agora + 60000; })); }catch(e){}
  return out.sort(function(x, y){ return x.t - y.t; }).slice(0, 20);
}
function agendarAvisos(forcar){
  var l = montarAvisos(), j = JSON.stringify(l);
  if(!forcar && j === ultimoAgendado) return l;
  ultimoAgendado = j;
  try{ if(APP && APP.agendarAvisos) APP.agendarAvisos(j); }catch(e){}
  return l;
}
function renderAvisos(){
  var a = avisos(), el = $("avisosBox"); if(!el) return;
  var l = montarAvisos();
  var sw = function(k, t, sub){ return "<div class='set-row'><div>" + t + "<small>" + sub + "</small></div><label class='switch'><input type='checkbox' data-av='" + k + "'" + (a[k] ? " checked" : "") + "><i></i></label></div>"; };
  var h = sw("pesca", "Hora boa para pescar", "Quando a nota da previsão passa de 55 (maré, lua, mar e vento).") +
    sw("isca", "Hora de pegar isca", "Mar calmo e maré baixa: tatuí e corrupto, de dia.") +
    sw("mare", "Marés alta e baixa", "Um aviso antes de cada maré (só de dia).");
  h += "<div class='set-row'><div>Avisar antes<small>Tempo para se arrumar e chegar no ponto.</small></div><div class='pchips' style='margin:0'>" + [30, 60, 120].map(function(m){ return "<button class='pchip " + (a.antes === m ? "on" : "") + "' data-avt='" + m + "'>" + (m < 60 ? m + " min" : m / 60 + " h") + "</button>"; }).join("") + "</div></div>";
  h += "<div class='av-prox'><b>Próximos avisos</b>" + (l.length ? l.slice(0, 4).map(function(x){ return "<div>" + I("bell") + "<span>" + quandoTxt(x.t) + " · " + esc(x.titulo) + "</span></div>"; }).join("") : "<div>" + I("info") + "<span>Nenhum por enquanto: a previsão dos próximos dias não tem hora boa ou ainda não foi baixada.</span></div>") + "</div>";
  h += "<div class='btn-row' style='margin-top:10px;'><button class='btn sm btn-outline' id='avTeste'>" + I("bell") + "TESTAR AVISO</button></div>";
  h += "<div class='note' style='font-style:normal;font-size:11px;'>Os avisos usam a última previsão baixada. Abra o app de vez em quando (com internet) para atualizar.</div>";
  el.innerHTML = h;
}
function wireAvisos(){
  var el = $("avisosBox"); if(!el) return;
  el.addEventListener("change", function(e){ var k = e.target.getAttribute("data-av"); if(!k) return; var a = avisos(); a[k] = e.target.checked; salvarAvisos(a); renderAvisos(); });
  el.addEventListener("click", function(e){
    var b = e.target.closest("[data-avt]"); if(b){ var a = avisos(); a.antes = +b.getAttribute("data-avt"); salvarAvisos(a); renderAvisos(); return; }
    if(e.target.closest("#avTeste")){
      if(!APP || !APP.notificar){ toast("Os avisos aparecem no app do celular."); return; }
      var r = ""; try{ r = APP.notificar("Casal Firmino", "Assim vai chegar o aviso de maré boa para pescar.", "teste-aviso"); }catch(err){}
      toast(r === "perm" ? "Permita as notificações e toque de novo." : "Aviso enviado. Confira a barra de notificações.");
    }
  });
  $("wgAdd") && $("wgAdd").addEventListener("click", function(){
    if(!APP || !APP.widgetFixar){ toast("Na tela inicial do celular: segure num espaço vazio > Widgets > Pesca CF + Costa Azul FM."); return; }
    var r = ""; try{ r = APP.widgetFixar(); }catch(err){}
    if(r !== "ok") toast("Segure num espaço vazio da tela inicial > Widgets > Pesca CF + Costa Azul FM.");
    atualizarWidget(true);
  });

}

var ultimoWidget = 0, tamWidgetUlt = "";
document.addEventListener("visibilitychange", function(){ if(!document.hidden) setTimeout(function(){ try{ atualizarWidget(false); }catch(e){} }, 1500); });
function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* tamanho real do widget na tela (o Android informa em dp): a imagem segue a mesma proporção para não sobrar espaço vazio */
function tamWidget(){
  var w = 0, h = 0;
  try{ if(APP && APP.widgetTam){ var p = String(APP.widgetTam()).split(","); w = +p[0] - 8; h = +p[1] - 8 - 67; } }catch(e){}
  if(!(w > 60 && h > 40)) return { W: 880, H: 440, k: "" };
  var r = h / w;
  if(r >= 0.5) return { W: 880, H: Math.min(1500, Math.round(880 * r)), k: w + "x" + h };
  return { W: Math.min(1900, Math.round(440 / r)), H: 440, k: w + "x" + h };
}
function desenharWidget(){
  var R = null; try{ R = CFPrev.resumo(); }catch(e){}
  var T = tamWidget(), Wc = T.W, Hc = T.H, ox = Math.round((Wc - 880) / 2);
  var W = 880, H = 440, cv = document.createElement("canvas"); cv.width = Wc; cv.height = Hc;
  var c = cv.getContext("2d"), F = "Inter, Roboto, 'Segoe UI', sans-serif";
  /* aparência escolhida nos Ajustes (cantos e fundo) */
  var raioW = 44, transpW = false;
  try{ if(CF.wtema){ var wdp = 0; try{ wdp = +String(APP.widgetTam()).split(",")[0] - 8; }catch(e2){} if(wdp > 40) CF.wtema.zk(Wc / wdp); raioW = CF.wtema.raio(Wc, Hc); transpW = CF.wtema.cfg().tema === "transp"; } }catch(e){}
  rr(c, 0, 0, Wc, Hc, raioW); c.save(); c.clip();
  if(transpW){ c.fillStyle = "rgba(4,18,24,.38)"; c.fillRect(0, 0, Wc, Hc); }
  else {
  var g = c.createLinearGradient(0, 0, Wc, Hc); g.addColorStop(0, "#0f3b4a"); g.addColorStop(.55, "#0a2733"); g.addColorStop(1, "#061820"); c.fillStyle = g; c.fillRect(0, 0, Wc, Hc);
  var sol = c.createRadialGradient(Wc * .86, 44, 10, Wc * .86, 44, 300); sol.addColorStop(0, "rgba(255,190,110,.32)"); sol.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = sol; c.fillRect(0, 0, Wc, Hc);
  c.strokeStyle = "rgba(120,220,205,.07)"; c.lineWidth = 3;
  for(var k=0;k<4;k++){ c.beginPath(); for(var x=0;x<=Wc;x+=10){ var y = Hc - 26 - k * 18 + Math.sin(x / 70 + k) * 6; if(x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  }
  c.translate(ox, 0);
  var tx = function(t, x, y, sz, cor, peso, al, max){
    c.font = (peso || 600) + " " + sz + "px " + F;
    while(max && sz > 12 && c.measureText(t).width > max){ sz -= 1; c.font = (peso || 600) + " " + sz + "px " + F; }
    c.fillStyle = cor; c.textAlign = al || "left"; c.fillText(t, x, y);
  };
  var C = R && R.c || {}, nota = C.nota, temNota = isFinite(nota);
  var corNota = !temNota ? "#7b9aa3" : nota >= 75 ? "#3fd28a" : nota >= 55 ? "#5fd6c2" : nota >= 35 ? "#f2c45a" : "#ff6b6b";
  c.fillStyle = "#43C5B0"; c.beginPath(); c.arc(50, 52, 7, 0, 7); c.fill();
  tx((R && R.local ? R.local : "Ubatuba").slice(0, 30), 66, 61, 27, "#e8f4f2", 800);
  var at = R && R.atualizado ? new Date(R.atualizado) : null;
  tx(at ? "atualizado " + String(at.getHours()).padStart(2, "0") + ":" + String(at.getMinutes()).padStart(2, "0") : "abra o app para atualizar", W - 40, 60, 20, "rgba(220,240,238,.55)", 600, "right");
  var cx = 132, cy = 214, raio = 82;
  c.lineWidth = 20; c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.08)"; c.beginPath(); c.arc(cx, cy, raio, 0, Math.PI * 2); c.stroke();
  if(temNota){ c.strokeStyle = corNota; c.beginPath(); c.arc(cx, cy, raio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.03, nota / 100)); c.stroke(); }
  tx(temNota ? String(Math.round(nota)) : "--", cx, cy + 16, 58, "#ffffff", 900, "center");
  tx(temNota ? (C.notaTxt || "") : "sem dados", cx, cy + 46, 19, corNota, 800, "center");
  tx("PESCA AGORA", cx, cy + 128, 17, "rgba(220,240,238,.6)", 800, "center");
  var bx = 268, by = 100, bw = 186, bh = 104, gap = 14;
  var blocos = [
    ["MARÉ", C.mare ? C.mare.charAt(0).toUpperCase() + C.mare.slice(1) : "--", R && R.mare ? (R.mare.tipo === "alta" ? "alta " : "baixa ") + String(new Date(R.mare.t).getHours()).padStart(2, "0") + ":" + String(new Date(R.mare.t).getMinutes()).padStart(2, "0") : ""],
    ["ONDAS", C.onda != null ? fmtNum(C.onda, 1) + " m" : "--", C.agua != null ? "água " + Math.round(C.agua) + "°" : ""],
    ["VENTO", C.vento != null ? Math.round(C.vento) + " km/h" : "--", C.ventoDir || ""],
    ["LUA", String(C.lua || "--").replace(/^Lua /, ""), C.luaIlum != null ? C.luaIlum + "% iluminada" : ""]
  ];
  blocos.forEach(function(b, i){
    var x = bx + (i % 3) * (bw + gap), y = by + Math.floor(i / 3) * (bh + gap);
    if(i === 3){ x = bx; y = by + bh + gap; }
    rr(c, x, y, i === 3 ? bw : bw, bh, 22); c.fillStyle = "rgba(255,255,255,.06)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 2; c.stroke();
    tx(b[0], x + 20, y + 32, 16, "rgba(143,214,203,.85)", 800);
    tx(String(b[1]), x + 20, y + 68, 27, "#ffffff", 800, "left", bw - 34);
    tx(String(b[2]), x + 20, y + 92, 17, "rgba(220,240,238,.6)", 600, "left", bw - 34);
  });
  var mx = bx + bw + gap, my = by + bh + gap, mw = bw * 2 + gap, mh = bh;
  rr(c, mx, my, mw, mh, 22); c.fillStyle = "rgba(255,255,255,.06)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.08)"; c.stroke();
  var ms = R && R.mares || [];
  if(ms.length >= 2){
    var t0 = Date.now() - 4 * 3600000, t1 = Date.now() + 20 * 3600000;
    var nivel = function(t){
      for(var i=0;i<ms.length - 1;i++) if(t >= ms[i].t && t <= ms[i + 1].t){ var f = (t - ms[i].t) / (ms[i + 1].t - ms[i].t); return ms[i].nivel + (ms[i + 1].nivel - ms[i].nivel) * (1 - Math.cos(Math.PI * f)) / 2; }
      return null;
    };
    var lo = Math.min.apply(null, ms.map(function(m){ return m.nivel; })), hi = Math.max.apply(null, ms.map(function(m){ return m.nivel; })) || lo + 1;
    var py = function(v){ return my + mh - 30 - (v - lo) / Math.max(.01, hi - lo) * (mh - 66); };
    var px = function(t){ return mx + 16 + (t - t0) / (t1 - t0) * (mw - 32); };
    c.beginPath(); var ini = false;
    for(var t=t0;t<=t1;t+=900000){ var v = nivel(t); if(v === null) continue; if(!ini){ c.moveTo(px(t), py(v)); ini = true; } else c.lineTo(px(t), py(v)); }
    var gl = c.createLinearGradient(mx, my, mx + mw, my); gl.addColorStop(0, "rgba(67,197,176,.35)"); gl.addColorStop(1, "#43C5B0");
    c.strokeStyle = gl; c.lineWidth = 5; c.stroke();
    var vn = nivel(Date.now());
    if(vn !== null){ c.fillStyle = "#fff"; c.beginPath(); c.arc(px(Date.now()), py(vn), 8, 0, 7); c.fill(); c.fillStyle = "#43C5B0"; c.beginPath(); c.arc(px(Date.now()), py(vn), 4.5, 0, 7); c.fill(); }
    ms.forEach(function(m){ if(m.t < t0 + 1800000 || m.t > t1 - 1800000) return; var d = new Date(m.t); tx(String(d.getHours()).padStart(2, "0") + "h", px(m.t), m.tipo === "alta" ? py(m.nivel) - 12 : py(m.nivel) + 24, 16, "rgba(220,240,238,.75)", 700, "center"); });
  }else tx("Maré: abra o app com internet", mx + 20, my + 60, 19, "rgba(220,240,238,.6)", 600);
  tx("MARÉ", mx + 20, my + 32, 16, "rgba(143,214,203,.85)", 800);
  var j = R && R.janela;
  var hmj = function(ms){ return String(new Date(ms).getHours()).padStart(2, "0") + "h"; };
  tx(!j ? "Sem hora boa na previsão dos próximos dias" : j.ini <= Date.now() ? "Hora boa agora, até " + hmj(j.fim) + " (nota " + j.nota + ")" : "Próxima hora boa: " + quandoTxt(j.ini) + " (nota " + j.nota + ")", 268, H - 34, 20, j ? "#ffd58a" : "rgba(220,240,238,.5)", 700, "left", W - 300);
  var fd = null; try{ if(modos().wgFig && CF.album) fd = CF.album.faltaDoDia(); }catch(e){}
  if(fd && !(Hc - H >= 110)) tx("FALTA: " + fd.nome.toUpperCase(), 132, H - 34, 15, "rgba(242,196,90,.8)", 900, "center", 230);
  else tx("CASAL FIRMINO", 132, H - 34, 15, "rgba(220,240,238,.35)", 900, "center");
  c.translate(-ox, 0);
  if(Hc - H >= 110){ if(fd) painelFigWidget(c, F, 36, H - 6, Wc - 72, Hc - H - 24, fd); else painelHorasWidget(c, F, 36, H - 6, Wc - 72, Hc - H - 24); }
  c.restore();
  cv._tam = T.k;
  return cv;
}
CF._wg = function(fig){ if(fig !== undefined){ var m = modos(); m.wgFig = !!fig; cfg.modos = Object.assign(cfg.modos || {}, { wgFig: !!fig }); } return desenharWidget(); };
/* espaço extra do widget alto: a figurinha do dia que falta no álbum */
var WG_IMG = {};
function painelFigWidget(c, F, x, y, w, h, p){
  rr(c, x - 4, y - 4, w + 8, h + 8, 26); c.fillStyle = "rgba(255,255,255,.05)"; c.fill();
  var im = WG_IMG[p.id];
  if(!im && window.CFPeixesFotos && CFPeixesFotos[p.id]){ im = WG_IMG[p.id] = new Image(); im.onload = function(){ atualizarWidget(true); }; im.src = CFPeixesFotos[p.id]; }
  var aw = Math.min(w * 0.45, h * 1.6), ok = im && im.complete && im.naturalWidth;
  var g = c.createRadialGradient(x + aw / 2, y + h / 2, 4, x + aw / 2, y + h / 2, aw * 0.6); g.addColorStop(0, "rgba(67,197,176,.3)"); g.addColorStop(1, "rgba(67,197,176,0)"); c.fillStyle = g; c.fillRect(x, y, aw, h);
  if(ok){ var iw = aw * 0.86, ih = iw * im.naturalHeight / im.naturalWidth; if(ih > h * 0.8){ ih = h * 0.8; iw = ih * im.naturalWidth / im.naturalHeight; } c.save(); c.filter = "brightness(0)"; c.globalAlpha = 0.55; c.drawImage(im, x + (aw - iw) / 2, y + (h - ih) / 2, iw, ih); c.restore(); }
  var f = function(s, sz, cor, peso, xx, yy){ c.font = (peso || 700) + " " + sz + "px " + F; c.fillStyle = cor; c.textAlign = "left"; c.fillText(s, xx, yy); };
  var tx0 = x + aw + 20, k = Math.max(0.75, Math.min(1.4, h / 180));
  f("FIGURINHA DO DIA", 16 * k, "rgba(242,196,90,.9)", 800, tx0, y + h / 2 - 44 * k);
  f(p.nome, 40 * k, "#fff", 900, tx0, y + h / 2 + 4 * k);
  var d = 1; try{ d = CF.album.dificuldade(p.id).n; }catch(e){}
  f("Falta no seu álbum · dificuldade " + d + " de 5", 18 * k, "rgba(220,240,238,.7)", 700, tx0, y + h / 2 + 36 * k);
  f("Está na época agora", 18 * k, "#43C5B0", 800, tx0, y + h / 2 + 64 * k);
}
/* espaço extra do widget alto: próximas horas */
function painelHorasWidget(c, F, x, y, w, h){
  var t = new Date(); t.setMinutes(0, 0, 0); var t0 = t.getTime() + 3600000, n = w >= 760 ? 6 : 4, cw = (w - (n - 1) * 12) / n;
  rr(c, x - 4, y - 4, w + 8, h + 8, 26); c.fillStyle = "rgba(255,255,255,.035)"; c.fill();
  var f = function(s, sz, cor, peso, xx, yy){ c.font = (peso || 700) + " " + sz + "px " + F; c.fillStyle = cor; c.textAlign = "center"; c.fillText(s, xx, yy); };
  c.font = "800 16px " + F; c.fillStyle = "rgba(143,214,203,.85)"; c.textAlign = "left"; c.fillText("PRÓXIMAS HORAS", x + 16, y + 26);
  var top = y + 40, alt = h - 48, k = Math.max(0.7, Math.min(1.5, alt / 170)), dy = Math.max(0, (alt - 160 * k) / 2);
  for(var i = 0; i < n; i++){
    var ms = t0 + i * 2 * 3600000, C = {}; try{ C = CFPrev.conditions(ms) || {}; }catch(e){}
    var cx = x + i * (cw + 12), mx = cx + cw / 2, nota = C.nota, cor = !isFinite(nota) ? "#7b9aa3" : nota >= 75 ? "#3fd28a" : nota >= 55 ? "#5fd6c2" : nota >= 35 ? "#f2c45a" : "#ff6b6b";
    rr(c, cx, top, cw, alt, 20); c.fillStyle = "rgba(255,255,255,.06)"; c.fill(); var top0 = top; top = top0 + dy;
    f(String(new Date(ms).getHours()).padStart(2, "0") + "h", 22 * k, "#fff", 800, mx, top + 34 * k);
    c.fillStyle = cor; rr(c, cx + 16, top + 48 * k, cw - 32, 10 * k, 5 * k); c.fill();
    f(isFinite(nota) ? String(Math.round(nota)) : "--", 30 * k, cor, 900, mx, top + 96 * k);
    f(C.vento != null ? Math.round(C.vento) + " km/h" : "--", 17 * k, "rgba(220,240,238,.75)", 700, mx, top + 124 * k);
    if(alt > 150) f(C.onda != null ? fmtNum(C.onda, 1) + " m" : "", 17 * k, "rgba(220,240,238,.6)", 700, mx, top + 148 * k);
    top = top0;
  }
  c.textAlign = "left";
}
function atualizarWidget(forcar){
  if(!APP || !APP.widget) return;
  var tk = ""; try{ tk = tamWidget().k; }catch(e){}
  if(!forcar && tk === tamWidgetUlt && Date.now() - ultimoWidget < 5 * 60000) return;
  ultimoWidget = Date.now(); tamWidgetUlt = tk;
  try{ var cvw = desenharWidget(); if(CF.wtema) cvw = CF.wtema.acab(cvw); var d = cvw.toDataURL("image/png").split(",")[1]; APP.widget(d); }catch(e){}
}
CF.aoPrev = function(){
  try{ agendarAvisos(false); }catch(e){}
  try{ atualizarWidget(false); atualizarWidgetP(); }catch(e){}
  if(screen === "peixes" && pxTab === "iscas") renderIscas();
  if(screen === "ajustes") renderAvisos();
};
CF.widgetPreview = desenharWidget;
CF.avisosPreview = montarAvisos;
