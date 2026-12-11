/* =====================================================================
   EXTRAS 5 (v2.9) — antes de sair, o casal, gastos e a coleção:
   6 lista do que levar · 7 pescaria planejada · 8 equipamentos
   13 recadinhos · 14 desafio da semana · 15 retrospectiva do ano · 16 lembrança do dia
   17 painel de gastos · medalhas da coleção · peixes da estação
   ===================================================================== */

/* ---------------- 6 lista do que levar ---------------- */
var LEVAR_PADRAO = [
  ["Pesca", ["Varas e molinetes", "Linha e anzóis de reserva", "Chumbadas e destorcedores", "Alicate e faca", "Puçá ou bicheiro", "Balde ou caixa térmica com gelo"]],
  ["Pessoal", ["Protetor solar", "Boné ou chapéu", "Água", "Lanche", "Repelente", "Lanterna (se for à noite)", "Agasalho ou capa de chuva"]],
  ["Segurança", ["Celular carregado", "Documento", "Kit de primeiros socorros", "Colete salva-vidas (no barco)"]]
];
function levarReg(){
  var r = regs["lista-levar"];
  if(r && !r.apagado && r.itens) return r;
  var it = [];
  LEVAR_PADRAO.forEach(function(g){ g[1].forEach(function(t, i){ it.push({ id: g[0].charAt(0) + i, txt: t, g: g[0], ok: false }); }); });
  return { id: "lista-levar", tipo: "lista", itens: it, ts: Date.now() };
}
function salvarLevar(r){ r = copiaReg(r); r.ts = Date.now(); return saveLocal(r); }
function openLevar(){ renderLevar(); openSheet("sheetLevar"); }
function renderLevar(){
  var r = levarReg(), feitos = r.itens.filter(function(x){ return x.ok; }).length;
  var h = "<div class='lv-prog'><b>" + feitos + " de " + r.itens.length + "</b> prontos<div class='bar'><i style='width:" + Math.round(feitos / Math.max(1, r.itens.length) * 100) + "%'></i></div></div>";
  /* iscas da caixa: o que tem e o que está acabando */
  var tem = [], falta = [];
  CFIscas.lista.forEach(function(x){ var e = estoque(x.id); if(e.qtd > 0) tem.push(fmtQtd(e.qtd, e.un) + " de " + x.nome.toLowerCase()); else if(e.min) falta.push(x.nome.toLowerCase()); });
  h += "<div class='lv-iscas'>" + I("worm") + "<div><b>Iscas</b>" + (tem.length ? "Na caixa: " + esc(tem.join(", ")) + "." : "A caixa de iscas está vazia.") + (falta.length ? " <span>Comprar ou pegar: " + esc(falta.join(", ")) + ".</span>" : "") + "</div></div>";
  var grupos = {}; r.itens.forEach(function(x){ (grupos[x.g] = grupos[x.g] || []).push(x); });
  Object.keys(grupos).forEach(function(g){
    h += "<div class='sec-t'>" + I(g === "Pesca" ? "rod" : g === "Segurança" ? "shield" : "user") + esc(g) + "</div><div class='lv-itens'>" + grupos[g].map(function(x){ return "<button class='lv-it" + (x.ok ? " ok" : "") + "' data-lvit='" + x.id + "'><i>" + I("check", "i-xs") + "</i><span>" + esc(x.txt) + "</span><b data-lvdel='" + x.id + "'>" + I("close", "i-xs") + "</b></button>"; }).join("") + "</div>";
  });
  h += "<div class='btn-row' style='margin-top:12px'><button class='btn sm btn-outline' id='lvAdd'>" + I("plus") + "ITEM</button><button class='btn sm btn-ghost' id='lvLimpar'>DESMARCAR TUDO</button></div>";
  $("levarBody").innerHTML = h;
}
function wireLevar(){
  $("levarBody").addEventListener("click", function(e){
    var r = copiaReg(levarReg()), b;
    if((b = e.target.closest("[data-lvdel]"))){ e.stopPropagation(); var d = b.getAttribute("data-lvdel"); r.itens = r.itens.filter(function(x){ return x.id !== d; }); salvarLevar(r).then(renderLevar); return; }
    if((b = e.target.closest("[data-lvit]"))){ var id = b.getAttribute("data-lvit"); r.itens.forEach(function(x){ if(x.id === id) x.ok = !x.ok; }); haptic(8); salvarLevar(r).then(renderLevar); return; }
    if(e.target.closest("#lvLimpar")){ r.itens.forEach(function(x){ x.ok = false; }); salvarLevar(r).then(renderLevar); return; }
    if(e.target.closest("#lvAdd")) ask("O que mais levar?", function(v){ v = (v || "").trim(); if(!v) return; r.itens.push({ id: newId("i"), txt: v, g: "Pesca", ok: false }); salvarLevar(r).then(renderLevar); }, { input: true, yes: "ADICIONAR" });
  });
}

/* ---------------- 7 pescaria planejada ---------------- */
function listPlanos(){
  var hoje = isoDate(new Date());
  return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return r.tipo === "plano" && !r.apagado && !r.feito && r.data >= hoje; }).sort(function(a, b){ return (a.data + (a.hora || "")) < (b.data + (b.hora || "")) ? -1 : 1; });
}
function msPlano(p){ return new Date(p.data + "T" + (p.hora || "06:00") + ":00").getTime(); }
var PL = null;
function openPlano(p){
  var amanha = new Date(Date.now() + 86400000);
  PL = p ? copiaReg(p) : { id: newId("p"), tipo: "plano", data: isoDate(amanha), hora: "06:00", local: "", pessoas: dupla(), obs: "", ts: Date.now(), autor: cfg.dono || "" };
  $("plData").value = PL.data; $("plHora").value = PL.hora || ""; $("plLocal").value = PL.local || ""; $("plObs").value = PL.obs || "";
  $("dlPlLocais").innerHTML = knownPlaces().map(function(g){ return "<option value='" + esc(g.nome) + "'>"; }).join("");
  renderPlanoPes();
  $("plDel").style.display = p ? "" : "none";
  openSheet("sheetPlano");
}
function renderPlanoPes(){ $("plPes").innerHTML = pessoasTodas().map(function(n){ return "<button class='pchip " + (PL.pessoas.indexOf(n) >= 0 ? "on" : "") + "' data-plp='" + esc(n) + "'>" + avatar(n) + esc(apelidoDe(n) || n) + "</button>"; }).join(""); }
function previsaoPlano(p){
  var c = null; try{ c = CFPrev.conditions(msPlano(p)); }catch(e){}
  if(!c || c.vento === undefined) return "";
  return (isFinite(c.nota) ? "nota " + Math.round(c.nota) + " (" + (c.notaTxt || "").toLowerCase() + ")" : "") + (c.onda != null ? " · ondas " + fmtNum(c.onda, 1) + " m" : "") + (c.vento != null ? " · vento " + Math.round(c.vento) + " km/h" : "") + (c.mare ? " · " + c.mare : "");
}
function avisosPlanos(){
  var out = [];
  listPlanos().forEach(function(p){
    var t = msPlano(p), vesp = new Date(t); vesp.setDate(vesp.getDate() - 1); vesp.setHours(19, 0, 0, 0);
    var pv = previsaoPlano(p);
    out.push({ id: "pl" + p.id, t: vesp.getTime(), titulo: "Amanhã tem pescaria" + (p.local ? " em " + p.local : ""), texto: "Às " + (p.hora || "--") + "." + (pv ? " Previsão: " + pv + "." : "") + " Já confiram o que levar." });
  });
  return out;
}
function comecarDoPlano(p){
  var r = copiaReg(p); r.feito = true; saveLocal(r);
  comecarPescaria();
  setTimeout(function(){ var ab = pescaAberta(); if(!ab) return; var x = copiaReg(ab); if(p.local) x.local = p.local; x.pessoas = (p.pessoas || []).slice(); if(p.obs){ x.notas = x.notas || []; x.notas.push({ t: Date.now(), txt: "Plano: " + p.obs, quem: cfg.dono || "" }); } salvarVivo(x); }, 600);
}
function wirePlano(){
  $("plPes").addEventListener("click", function(e){ var b = e.target.closest("[data-plp]"); if(!b || !PL) return; var n = b.getAttribute("data-plp"), i = PL.pessoas.indexOf(n); if(i >= 0) PL.pessoas.splice(i, 1); else PL.pessoas.push(n); renderPlanoPes(); });
  $("plSave").addEventListener("click", function(){
    if(!PL) return;
    PL.data = $("plData").value; PL.hora = $("plHora").value; PL.local = $("plLocal").value.trim(); PL.obs = $("plObs").value.trim(); PL.ts = Date.now();
    if(!PL.data){ toast("Escolha o dia."); return; }
    var p = PL; PL = null;
    saveLocal(p).then(function(){ closeSheet("sheetPlano"); toast("Pescaria planejada. Na véspera o app avisa como vai estar o mar."); agendarAvisos(true); });
  });
  $("plDel").addEventListener("click", function(){ if(!PL) return; var p = PL; ask("Apagar este plano?", function(){ PL = null; saveLocal({ id: p.id, tipo: "plano", apagado: true, ts: p.ts }).then(function(){ closeSheet("sheetPlano"); agendarAvisos(true); }); }, { yes: "APAGAR" }); });
}

/* ---------------- 8 equipamentos ---------------- */
var CAT_EQ = [["vara", "Vara"], ["molinete", "Molinete"], ["carretilha", "Carretilha"], ["linha", "Linha"], ["artificial", "Isca artificial"], ["outro", "Outro"]];
function listEquips(){ return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return r.tipo === "equip" && !r.apagado; }).sort(function(a, b){ return (a.nome || "").localeCompare(b.nome || ""); }); }
function linhaVencida(q){ if(!q.linhaData || !q.trocaMeses) return false; var d = new Date(q.linhaData + "T12:00:00"); d.setMonth(d.getMonth() + (+q.trocaMeses)); return d.getTime() < Date.now(); }
function statsEquip(id){ var p = 0, n = 0; listRegs().forEach(function(r){ if((r.equips || []).indexOf(id) >= 0){ p++; n += totalPeixes(r); } }); return { p: p, n: n }; }
function renderEquips(){
  var L = listEquips();
  var h = "<div class='cf-card eq-top'>" + I("tool") + "<div><b>Equipamentos</b><small>Cadastre varas, molinetes e linhas. Ao registrar a pescaria, marque o que usaram e vejam qual pega mais peixe.</small></div></div>";
  h += L.length ? "<div class='eq-lista'>" + L.map(function(q){
    var st = statsEquip(q.id), cat = (CAT_EQ.filter(function(c){ return c[0] === q.cat; })[0] || ["", "Equipamento"])[1];
    return "<div class='eq-row' data-eq='" + q.id + "'><div class='eq-i'>" + I(q.cat === "linha" ? "route" : q.cat === "artificial" ? "fish" : "rod") + "</div><div class='eq-t'><b>" + esc(q.nome) + "</b><small>" + cat + " · " + st.p + " pescaria" + (st.p === 1 ? "" : "s") + " · " + st.n + " peixe" + (st.n === 1 ? "" : "s") + "</small>" + (linhaVencida(q) ? "<span class='eq-al'>" + I("alert") + "Hora de trocar a linha</span>" : "") + "</div>" + I("right", "i-xs") + "</div>";
  }).join("") + "</div>" : "<div class='empty-big'><div class='e1'>" + I("tool") + "</div><b>Nenhum equipamento</b>Cadastre a primeira vara ou molinete.</div>";
  h += "<div style='padding:0 16px'><button class='btn' id='eqNovo'>" + I("plus") + "CADASTRAR EQUIPAMENTO</button></div>";
  $("pxEquip").innerHTML = h;
}
var EQ = null;
function openEquip(q){
  EQ = q ? copiaReg(q) : { id: newId("e"), tipo: "equip", nome: "", cat: "vara", obs: "", preco: null, compra: "", linhaData: "", trocaMeses: 6, ts: Date.now() };
  var ch = CAT_EQ.map(function(c){ return "<button class='pchip " + (EQ.cat === c[0] ? "on" : "") + "' data-eqc='" + c[0] + "'>" + c[1] + "</button>"; }).join("");
  $("eqBody").innerHTML = "<div class='field'><label>Nome</label><input type='text' id='eqNome' value='" + esc(EQ.nome) + "' placeholder='Ex: vara de praia 4,20 m'></div>" +
    "<div class='field'><label>Tipo</label><div class='pchips' id='eqCats'>" + ch + "</div></div>" +
    "<div class='row2'><div class='field'><label>Preço (R$)</label><input type='number' id='eqPreco' inputmode='decimal' value='" + (EQ.preco == null ? "" : EQ.preco) + "'></div><div class='field'><label>Comprado em</label><input type='date' id='eqCompra' value='" + (EQ.compra || "") + "'></div></div>" +
    "<div class='row2'><div class='field'><label>Linha trocada em</label><input type='date' id='eqLinha' value='" + (EQ.linhaData || "") + "'></div><div class='field'><label>Trocar a cada (meses)</label><input type='number' id='eqMeses' value='" + (EQ.trocaMeses || "") + "'></div></div>" +
    "<div class='field'><label>Anotações</label><textarea id='eqObs' rows='2'>" + esc(EQ.obs || "") + "</textarea></div>";
  $("eqDel").style.display = q ? "" : "none";
  openSheet("sheetEquip");
}
function wireEquip(){
  $("pxEquip").addEventListener("click", function(e){ if(e.target.closest("#eqNovo")){ openEquip(null); return; } var r = e.target.closest("[data-eq]"); if(r) openEquip(regs[r.getAttribute("data-eq")]); });
  $("eqBody").addEventListener("click", function(e){ var b = e.target.closest("[data-eqc]"); if(!b || !EQ) return; EQ.cat = b.getAttribute("data-eqc"); var bs = $("eqCats").querySelectorAll("[data-eqc]"); for(var i=0;i<bs.length;i++) bs[i].classList.toggle("on", bs[i] === b); });
  $("eqSave").addEventListener("click", function(){
    if(!EQ) return;
    EQ.nome = $("eqNome").value.trim(); if(!EQ.nome){ toast("Dê um nome."); return; }
    EQ.preco = num($("eqPreco").value); EQ.compra = $("eqCompra").value; EQ.linhaData = $("eqLinha").value; EQ.trocaMeses = num($("eqMeses").value); EQ.obs = $("eqObs").value.trim(); EQ.ts = Date.now();
    var q = EQ; EQ = null; saveLocal(q).then(function(){ closeSheet("sheetEquip"); toast("Equipamento salvo."); });
  });
  $("eqDel").addEventListener("click", function(){ if(!EQ) return; var q = EQ; ask("Tirar " + (q.nome || "este equipamento") + " da lista?", function(){ EQ = null; saveLocal({ id: q.id, tipo: "equip", apagado: true, ts: q.ts }).then(function(){ closeSheet("sheetEquip"); }); }, { yes: "TIRAR" }); });
  /* no formulário da pescaria: marcar o que usaram */
  $("fEquips").addEventListener("click", function(e){ var b = e.target.closest("[data-feq]"); if(!b || !F) return; F.equips = F.equips || []; var id = b.getAttribute("data-feq"), i = F.equips.indexOf(id); if(i >= 0) F.equips.splice(i, 1); else F.equips.push(id); renderFormEquips(); saveDraft(); });
}
function renderFormEquips(){
  var el = $("fEquips"); if(!el || !F) return;
  var L = listEquips(); F.equips = F.equips || [];
  el.innerHTML = L.length ? L.map(function(q){ return "<button class='pchip " + (F.equips.indexOf(q.id) >= 0 ? "on" : "") + "' data-feq='" + q.id + "'>" + I("rod") + esc(q.nome) + "</button>"; }).join("") : "<span class='note' style='font-style:normal;margin:0'>Cadastre seus equipamentos na aba Peixes &gt; Equipos.</span>";
}

/* ---------------- 13 recadinhos ---------------- */
function outroDoCasal(){ return nomePar(); }
function listRecados(){ return Object.keys(regs).map(function(k){ return regs[k]; }).filter(function(r){ return r.tipo === "recado" && !r.apagado; }).sort(function(a, b){ return b.t - a.t; }); }
function recadosNovos(){ return listRecados().filter(function(r){ return r.para === cfg.dono && !r.lido; }); }
function escreverRecado(){
  var para = outroDoCasal(); if(!para){ toast("Bilhetes são para quem pesca em dupla: escolha \"Em casal / dupla\" nos Ajustes."); return; }
  ask("Bilhete para " + para + " (aparece no outro celular quando sincronizar):", function(v){
    v = (v || "").trim(); if(!v) return;
    saveLocal({ id: newId("b"), tipo: "recado", de: cfg.dono, para: para, txt: v, t: Date.now(), lido: false, ts: Date.now() }).then(function(){ haptic(20); toast("Bilhete guardado. Vai para " + para + " na próxima troca entre os celulares."); });
  }, { input: true, yes: "DEIXAR", placeholder: "Ex: amanhã cedo tem robalo, bora?" });
}
/* aviso no celular quando chega um bilhete pela sincronização */
var recadosAvisados = {};
function checarRecadosNovos(){
  recadosNovos().forEach(function(r){
    if(recadosAvisados[r.id]) return; recadosAvisados[r.id] = 1;
    if(APP && APP.notificar && document.hidden) try{ APP.notificar("Bilhete de " + r.de, r.txt, "recado-" + r.id); }catch(e){}
  });
}

/* ---------------- 14 desafio da semana ---------------- */
var DESAFIOS = [
  { t: "Pegar 3 espécies diferentes", n: 3, f: function(L){ var o = {}; L.forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = pidDe(c) || c.esp; if(p) o[p] = 1; }); }); return Object.keys(o).length; } },
  { t: "Pescar em 2 lugares diferentes", n: 2, f: function(L){ var o = {}; L.forEach(function(r){ if(r.local) o[r.local] = 1; }); return Object.keys(o).length; } },
  { t: "Guardar a paisagem do dia", n: 1, f: function(L){ return L.filter(function(r){ return (r.paisagem || []).length; }).length; } },
  { t: "Pegar um peixe da estação", n: 1, f: function(L){ var m = new Date().getMonth() + 1, n = 0; L.forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = CFPeixes.porId[pidDe(c)]; if(p && (p.meses || []).indexOf(m) >= 0) n++; }); }); return n; } },
  { t: "Soltar um peixe de volta", n: 1, f: function(L){ var n = 0; L.forEach(function(r){ (r.capturas || []).forEach(function(c){ if(c.solto) n++; }); }); return n; } },
  { t: "Ir pescar 2 vezes na semana", n: 2, f: function(L){ return L.length; } },
  { t: "Somar 5 peixes na semana", n: 5, f: function(L){ var n = 0; L.forEach(function(r){ n += totalPeixes(r); }); return n; } },
  { t: "Gravar uma anotação de voz", n: 1, f: function(L){ var n = 0; L.forEach(function(r){ (r.notas || []).forEach(function(x){ if(x.audio) n++; }); }); return n; } }
];
function semana(){
  var d = new Date(); d.setHours(0, 0, 0, 0); var dia = (d.getDay() + 6) % 7, ini = new Date(d.getTime() - dia * 86400000), fim = new Date(ini.getTime() + 7 * 86400000);
  var j = new Date(ini.getFullYear(), 0, 1), num = Math.ceil(((ini - j) / 86400000 + 1) / 7);
  return { ini: ini, fim: fim, chave: ini.getFullYear() + "-" + num, num: num };
}
function desafioAtual(){
  var s = semana(), d = DESAFIOS[(s.num + s.ini.getFullYear()) % DESAFIOS.length];
  var L = listRegs().filter(function(r){ var t = new Date((r.data || "2000-01-01") + "T12:00:00"); return t >= s.ini && t < s.fim; });
  var v = Math.min(d.n, d.f(L)), placar = {}; dupla().forEach(function(n){ placar[n] = 0; });
  L.forEach(function(r){ (r.capturas || []).forEach(function(c){ if(placar[c.quem] !== undefined) placar[c.quem] += (+c.qtd || 1); }); });
  return { d: d, v: v, feito: v >= d.n, placar: placar, dias: Math.ceil((s.fim - Date.now()) / 86400000), chave: s.chave };
}
function checarDesafio(){
  var a = desafioAtual(); cfg.desafios = cfg.desafios || {};
  if(a.feito && !cfg.desafios[a.chave]){ cfg.desafios[a.chave] = 1; saveCfg(); haptic(45); toast("Desafio da semana cumprido: " + a.d.t + "!"); }
}

/* ---------------- 16 lembrança do dia ---------------- */
function lembrancasDe(d){
  var md = "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()), ano = d.getFullYear();
  return listRegs().filter(function(r){ return r.data && r.data.slice(4) === md && +r.data.slice(0, 4) < ano; });
}
function avisosLembranca(){
  var out = [];
  for(var i=0;i<7;i++){
    var d = new Date(); d.setDate(d.getDate() + i); d.setHours(9, 0, 0, 0);
    var L = lembrancasDe(d); if(!L.length) continue;
    var r = L[0], anos = d.getFullYear() - +r.data.slice(0, 4);
    out.push({ id: "lb" + r.id + d.getFullYear(), t: d.getTime(), titulo: "Há " + anos + (anos > 1 ? " anos" : " ano") + " vocês pescaram" + (r.local ? " em " + r.local : ""), texto: (totalPeixes(r) ? totalPeixes(r) + " peixes nesse dia. " : "") + "Abram o app para ver as fotos." });
  }
  return out;
}

/* ---------------- 17 gastos ---------------- */
var CAT_G = [["isca", "Isca"], ["comb", "Combustível"], ["equip", "Equipamento"], ["outros", "Outros"]];
function gastosDe(r){ var g = r.gastos || {}, o = {}; CAT_G.forEach(function(c){ o[c[0]] = +g[c[0]] || 0; }); if(!r.gastos && r.gasto) o.outros = +r.gasto || 0; return o; }
function painelGastos(){
  var ano = new Date().getFullYear(), mes = new Date().getMonth(), tot = { isca: 0, comb: 0, equip: 0, outros: 0 }, totMes = 0, n = 0, peixes = 0;
  listRegs().forEach(function(r){
    if(!r.data || +r.data.slice(0, 4) !== ano) return;
    var g = gastosDe(r), s = 0; for(var k in g){ tot[k] += g[k]; s += g[k]; }
    if(s){ n++; peixes += totalPeixes(r); }
    if(+r.data.slice(5, 7) - 1 === mes) totMes += s;
  });
  listEquips().forEach(function(q){ if(q.preco && q.compra && +q.compra.slice(0, 4) === ano){ tot.equip += +q.preco; if(+q.compra.slice(5, 7) - 1 === mes) totMes += +q.preco; } });
  var total = tot.isca + tot.comb + tot.equip + tot.outros;
  if(!total) return "";
  var R = function(v){ return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var mx = Math.max(tot.isca, tot.comb, tot.equip, tot.outros, 1);
  return "<div class='cf-card gastos'><h3>" + I("wallet") + "Gastos de " + ano + "</h3><div class='kpis'><div class='kpi'><b>" + R(totMes) + "</b><small>este mês</small></div><div class='kpi'><b>" + R(total) + "</b><small>no ano</small></div><div class='kpi'><b>" + (n ? R(total / n) : "--") + "</b><small>por pescaria</small></div></div>" +
    CAT_G.map(function(c){ return "<div class='g-bar'><span>" + c[1] + "</span><div><i style='width:" + Math.round(tot[c[0]] / mx * 100) + "%'></i></div><b>" + R(tot[c[0]]) + "</b></div>"; }).join("") +
    (peixes ? "<div class='note' style='font-style:normal;font-size:11.5px'>Cada peixe saiu por " + R(total / peixes) + " (só pela graça da conta).</div>" : "") + "</div>";
}

/* ---------------- medalhas e peixes da estação ---------------- */
function medalhas(){
  var col = colecaoPids(), L = CFPeixes.lista, n = Object.keys(col).length;
  return (CFPeixes.MEDALHAS || []).map(function(m){
    var alvo, tem;
    if(m.hab){ alvo = L.filter(function(p){ return p.hab.indexOf(m.hab) >= 0; }); tem = alvo.filter(function(p){ return col[p.id]; }).length; return { m: m, ok: tem >= alvo.length, prog: tem + "/" + alvo.length }; }
    if(m.pids){ tem = m.pids.filter(function(p){ return col[p]; }).length; return { m: m, ok: tem >= m.pids.length, prog: tem + "/" + m.pids.length }; }
    var meta = m.n || Math.ceil(L.length * m.frac); return { m: m, ok: n >= meta, prog: Math.min(n, meta) + "/" + meta };
  });
}
function medalhasHtml(){
  var M = medalhas(), ok = M.filter(function(x){ return x.ok; }).length;
  return "<div class='md-top'>" + I("medal") + "<b>Medalhas</b><small>" + ok + " de " + M.length + "</small></div><div class='md-lista'>" + M.map(function(x){ return "<button class='md" + (x.ok ? " ok" : "") + "' data-md='" + x.m.id + "'><i>" + I("medal") + "</i><b>" + esc(x.m.nome) + "</b><small>" + (x.ok ? "conquistada" : x.prog) + "</small></button>"; }).join("") + "</div>";
}
function checarMedalhas(){
  cfg.medalhas = cfg.medalhas || {};
  var novas = medalhas().filter(function(x){ return x.ok && !cfg.medalhas[x.m.id]; });
  if(!novas.length) return;
  novas.forEach(function(x){ cfg.medalhas[x.m.id] = Date.now(); }); saveCfg();
  setTimeout(function(){ haptic(50); toast("Medalha nova: " + novas[0].m.nome + "!"); }, 3500);
}
function estacaoHtml(){
  var m = new Date().getMonth() + 1, col = colecaoPids();
  var L = CFPeixes.lista.filter(function(p){ return (p.meses || []).indexOf(m) >= 0 && (p.meses || []).length < 12 && p.grupo !== "protegido"; });
  L.sort(function(a, b){ return (col[a.id] ? 1 : 0) - (col[b.id] ? 1 : 0) || a.r - b.r; });
  if(!L.length) return "";
  return "<div class='est'><div class='est-t'>" + I("calendar") + "<b>Peixes da estação</b><small>aparecem mais em " + MESES[m - 1].toLowerCase() + "</small></div><div class='est-l'>" + L.slice(0, 10).map(function(p){ return "<button data-hpx='" + p.id + "'>" + CFPeixes.desenho(p.id) + "<span>" + esc(p.nome) + "</span>" + (col[p.id] ? "" : "<em>falta</em>") + "</button>"; }).join("") + "</div></div>";
}

/* ---------------- tela Hoje: blocos novos ---------------- */
function hojeExtrasHtml(){
  var o = "";
  /* bilhetes do outro */
  recadosNovos().slice(0, 2).forEach(function(r){ o += "<div class='recado' data-hx='lido' data-id='" + r.id + "'><div class='rc-t'>" + I("msg") + "Bilhete de " + esc(r.de) + "<small>" + quandoTxt(r.t) + "</small></div><p>“" + esc(r.txt) + "”</p><div class='rc-b'><button data-hx='lido' data-id='" + r.id + "'>" + I("heart") + "GUARDEI</button><button data-hx='responder'>" + I("msg") + "RESPONDER</button></div></div>"; });
  /* próxima pescaria planejada */
  var pl = listPlanos()[0];
  if(pl){
    var hj = pl.data === isoDate(new Date()), pv = previsaoPlano(pl);
    o += "<div class='plano' data-hx='plano' data-id='" + pl.id + "'><div class='pl-d'><b>" + (hj ? "HOJE" : brDate(pl.data).slice(0, 5)) + "</b><small>" + (pl.hora || "") + "</small></div><div class='pl-t'><b>Pescaria planejada" + (pl.local ? " · " + esc(pl.local) : "") + "</b><span>" + (pv ? "Previsão: " + esc(pv) : "A previsão aparece perto do dia.") + "</span></div>" + (hj ? "<button class='btn sm' data-hx='comecarpl' data-id='" + pl.id + "'>COMEÇAR</button>" : I("right", "i-xs")) + "</div>";
  }
  /* desafio da semana */
  var a = desafioAtual();
  o += "<div class='desafio" + (a.feito ? " ok" : "") + "'><div class='ds-t'>" + I("target") + "<div><small>DESAFIO DA SEMANA · " + (a.dias > 1 ? "faltam " + a.dias + " dias" : "último dia") + "</small><b>" + esc(a.d.t) + "</b></div><span>" + a.v + "/" + a.d.n + "</span></div><div class='bar'><i style='width:" + Math.round(a.v / a.d.n * 100) + "%'></i></div>" + (function(){ var dd = dupla(), P = a.placar; if(dd.length < 2) return "<div class='ds-p'><span>" + avatar(dd[0] || "?", "width:18px;height:18px") + esc(dd[0] || "Você") + " <b>" + (P[dd[0]] || 0) + "</b></span><em>peixes na semana</em><span></span></div>"; return "<div class='ds-p'><span>" + avatar(dd[0], "width:18px;height:18px") + esc(dd[0]) + " <b>" + P[dd[0]] + "</b></span><em>peixes na semana</em><span><b>" + P[dd[1]] + "</b> " + esc(dd[1]) + avatar(dd[1], "width:18px;height:18px") + "</span></div>"; })() + "</div>";
  /* lembrança de hoje */
  var lb = lembrancasDe(new Date())[0];
  if(lb){ var an = new Date().getFullYear() - +lb.data.slice(0, 4); o += "<div class='hoje-row' data-hrec='" + lb.id + "'><div class='hr-i' style='width:30px;color:#f4d58e'>" + I("gift") + "</div><div class='hr-t'><b>Neste dia, há " + an + (an > 1 ? " anos" : " ano") + "</b><span>" + esc(lb.titulo || "Pescaria") + (lb.local ? " em " + esc(lb.local) : "") + "</span></div>" + I("right", "i-xs") + "</div>"; }
  /* linha que precisa trocar */
  listEquips().filter(linhaVencida).slice(0, 1).forEach(function(q){ o += "<div class='hoje-row' data-hx='equip'><div class='hr-i' style='width:30px;color:#E0B85C'>" + I("tool") + "</div><div class='hr-t'><b>Trocar a linha</b><span>" + esc(q.nome) + "</span></div>" + I("right", "i-xs") + "</div>"; });
  o += estacaoHtml();
  o += "<div class='hoje-mini'><button data-hx='levar'>" + I("list") + "O que levar</button><button data-hx='planejar'>" + I("calendar") + "Planejar</button>" + (nomePar() ? "<button data-hx='recado'>" + I("msg") + "Bilhete</button>" : "<button data-hx='numeros'>" + I("trophy") + "Meus números</button>") + "</div>";
  return o;
}
function wireHojeExtras(){
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("#hojeCard [data-hx]"); if(!b) return;
    e.stopPropagation();
    var a = b.getAttribute("data-hx"), id = b.getAttribute("data-id");
    if(a === "levar") openLevar();
    else if(a === "planejar") openPlano(null);
    else if(a === "plano") openPlano(regs[id]);
    else if(a === "comecarpl") comecarDoPlano(regs[id]);
    else if(a === "recado" || a === "responder") escreverRecado();
    else if(a === "numeros") go("nos");
    else if(a === "lido"){ var r = regs[id]; if(r){ var x = copiaReg(r); x.lido = true; x.ts = Date.now(); saveLocal(x).then(function(){ toast("Guardado com carinho."); }); } }
    else if(a === "equip"){ pxTab = "equip"; go("peixes"); }
  }, true);
}

/* ---------------- 15 retrospectiva do ano (stories) ---------------- */
var RET = { slides: [], i: 0, t: null };
function dadosAno(ano){
  var L = listRegs().filter(function(r){ return r.data && +r.data.slice(0, 4) === ano && !r.aberta; });
  var px = 0, esp = {}, quem = {}, mes = {}, lug = {}, maior = null, min = 0, novas = [], antes = {};
  listRegs().forEach(function(r){ if(r.data && +r.data.slice(0, 4) < ano) (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) antes[p] = 1; }); });
  L.forEach(function(r){
    mes[+r.data.slice(5, 7) - 1] = (mes[+r.data.slice(5, 7) - 1] || 0) + 1;
    if(r.local) lug[r.local] = (lug[r.local] || 0) + 1;
    min += minutos(r.hora, r.horaFim);
    (r.capturas || []).forEach(function(c){
      var q = +c.qtd || 1, p = pidDe(c); px += q; esp[p || c.esp] = (esp[p || c.esp] || 0) + q;
      if(c.quem) quem[c.quem] = (quem[c.quem] || 0) + q;
      if(c.peso && (!maior || c.peso > maior.c.peso)) maior = { c: c, r: r };
      if(p && !antes[p] && novas.indexOf(p) < 0) novas.push(p);
    });
  });
  var top = function(o){ return Object.keys(o).sort(function(a, b){ return o[b] - o[a]; })[0]; };
  var pais = []; L.forEach(function(r){ (r.paisagem || []).forEach(function(f){ if(!ehVideo(f)) pais.push(f); }); });
  return { ano: ano, L: L, px: px, esp: esp, nEsp: Object.keys(esp).length, quem: quem, mesTop: top(mes), mesN: mes[top(mes)] || 0, lugTop: top(lug), lugN: lug[top(lug)] || 0, maior: maior, horas: Math.round(min / 60), novas: novas, pais: pais.slice(-4), espTop: top(esp) };
}
function slidesRetro(D){
  var F = { w: 1080, h: 1920 }, fns = [], s = F.w / 1240;
  var fundo = function(c, W, H, a, b){ var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a || "#124554"); g.addColorStop(1, b || "#050f14"); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  var marca = function(c, W, H){ txt(c, "CASAL", W / 2, 140, { tam: 26, fam: "'CF Cinzel', Georgia, serif", peso: 600, cor: "#bfe6df", al: "center", esp: 10 }); txt(c, "Firmino", W / 2, 205, { tam: 56, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#e9b949", al: "center" }); };
  var grande = function(c, W, y, v, cor){ txt(c, String(v), W / 2, y, { tam: 210, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: cor || "#f4d58e", al: "center" }); };
  var linha = function(c, W, y, t, tam, cor){ txt(c, t, W / 2, y, { tam: tam || 46, peso: 700, cor: cor || "#ffffff", al: "center", max: W - 120 }); };
  fns.push(function(c, W, H, ctx){ fundo(c, W, H, "#1b3a5c", "#06131b"); marca(c, W, H); txt(c, (modoCasal() ? "Nosso " : "Meu ") + D.ano, W / 2, 620, { tam: 120, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#fff", al: "center" }); linha(c, W, 720, "no mar de Ubatuba", 48, "#bfe6df"); if(ctx.casal) imgContain(c, ctx.casal, 90, 820, W - 180, 760); linha(c, W, 1760, "toque para ver", 32, "rgba(255,255,255,.55)"); });
  fns.push(function(c, W, H){ fundo(c, W, H); marca(c, W, H); grande(c, W, 640, D.L.length); linha(c, W, 730, (D.L.length === 1 ? "pescaria" : "pescarias") + (modoCasal() ? " juntos" : ""), 54); grande(c, W, 1100, D.px, "#43C5B0"); linha(c, W, 1190, "peixes", 54); linha(c, W, 1420, D.nEsp + " espécies · " + D.horas + " horas no mar", 44, "#f4d58e"); });
  if(D.mesTop !== undefined) fns.push(function(c, W, H){ fundo(c, W, H, "#4a2f5c", "#0b0f1d"); marca(c, W, H); linha(c, W, 560, "O mês mais pescado", 48, "#d9c4ec"); txt(c, MESES[+D.mesTop], W / 2, 800, { tam: 140, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#fff", al: "center" }); linha(c, W, 900, D.mesN + (D.mesN === 1 ? " pescaria" : " pescarias"), 48, "#f4d58e"); });
  if(D.espTop) fns.push(function(c, W, H, ctx){ fundo(c, W, H, "#0f4c4f", "#05161a"); marca(c, W, H); linha(c, W, 520, "O peixe do ano", 48, "#bfe6df"); if(ctx.esp[D.espTop]) imgContain(c, ctx.esp[D.espTop], 80, 600, W - 160, 520); txt(c, CFPeixes.porId[D.espTop] ? CFPeixes.porId[D.espTop].nome : D.espTop, W / 2, 1300, { tam: 110, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#fff", al: "center" }); linha(c, W, 1400, D.esp[D.espTop] + " pescados", 48, "#f4d58e"); });
  if(D.maior) fns.push(function(c, W, H, ctx){ var p = pidDe(D.maior.c); fundo(c, W, H, "#5c3b12", "#140b03"); marca(c, W, H); linha(c, W, 520, "O mais pesado", 48, "#f4d58e"); if(p && ctx.esp[p]) imgContain(c, ctx.esp[p], 80, 600, W - 160, 520); txt(c, fmtNum(D.maior.c.peso, 2) + " kg", W / 2, 1320, { tam: 150, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#fff", al: "center" }); linha(c, W, 1420, nomePeixe(D.maior.c) + (D.maior.c.quem ? " · " + quemTxt(D.maior.c.quem) : "") + " · " + brDate(D.maior.r.data), 42, "#f1e3c4"); });
  if(D.lugTop) fns.push(function(c, W, H){ fundo(c, W, H, "#123f2e", "#04120c"); marca(c, W, H); linha(c, W, 620, modoCasal() ? "O lugar de vocês" : "O seu lugar", 48, "#bfe6df"); var y = txtLinhas(c, D.lugTop, W / 2, 820, W - 160, 130, { tam: 110, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#fff", al: "center" }, 3); linha(c, W, y + 20, D.lugN + (D.lugN === 1 ? " pescaria lá" : " pescarias lá"), 48, "#f4d58e"); });
  var qs = Object.keys(D.quem);
  var dd = dupla(), n1 = dd[0] || "", n2 = dd[1] || "";
  if(qs.length && dd.length === 2) fns.push(function(c, W, H, ctx){ fundo(c, W, H, "#5c1f33", "#12060b"); marca(c, W, H); linha(c, W, 520, "Quem pescou mais", 48, "#f3c6d3"); var st = D.quem[n1] || 0, fe = D.quem[n2] || 0; if(ctx.ste) imgContain(c, ctx.ste, 80, 640, 440, 440); if(ctx.fer) imgContain(c, ctx.fer, W - 520, 640, 440, 440); txt(c, st, 300, 1220, { tam: 130, peso: 900, cor: "#ff9ab5", al: "center" }); txt(c, fe, W - 300, 1220, { tam: 130, peso: 900, cor: "#f4d58e", al: "center" }); txt(c, n1, 300, 1290, { tam: 44, peso: 700, cor: "#fff", al: "center" }); txt(c, n2, W - 300, 1290, { tam: 44, peso: 700, cor: "#fff", al: "center" }); linha(c, W, 1480, st === fe ? "Empate! Que dupla." : (st > fe ? n1 : n2) + " levou o ano", 52, "#fff"); });
  if(D.pais.length) fns.push(function(c, W, H, ctx){ fundo(c, W, H, "#1b3a5c", "#06131b"); marca(c, W, H); linha(c, W, 360, "As paisagens do ano", 48, "#bfe6df"); var ims = ctx.pais, g = 20, w = (W - 120 - g) / 2, h = 560; ims.slice(0, 4).forEach(function(im, i){ imgCover(c, im, 60 + (i % 2) * (w + g), 440 + Math.floor(i / 2) * (h + g), ims.length === 1 ? W - 120 : w, ims.length <= 2 ? h * 2 + g : h, 28); }); });
  if(D.novas.length) fns.push(function(c, W, H, ctx){ fundo(c, W, H, "#0f4c4f", "#05161a"); marca(c, W, H); linha(c, W, 420, D.novas.length + (D.novas.length === 1 ? " espécie nova na coleção" : " espécies novas na coleção"), 48, "#f4d58e"); D.novas.slice(0, 8).forEach(function(p, i){ var x = 80 + (i % 2) * 470, y = 520 + Math.floor(i / 2) * 330; if(ctx.esp[p]) imgContain(c, ctx.esp[p], x, y, 440, 220); txt(c, CFPeixes.porId[p].nome, x + 220, y + 270, { tam: 38, peso: 700, cor: "#fff", al: "center" }); }); });
  fns.push(function(c, W, H, ctx){ fundo(c, W, H, "#1b3a5c", "#06131b"); marca(c, W, H); txt(c, "Que venha", W / 2, 700, { tam: 70, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#bfe6df", al: "center" }); txt(c, String(D.ano + 1), W / 2, 900, { tam: 210, fam: "'CF Playfair', Georgia, serif", it: true, peso: 700, cor: "#e9b949", al: "center" }); linha(c, W, 1060, "Stefani & Fernando", 50, "#fff"); if(ctx.casal) imgContain(c, ctx.casal, 140, 1150, W - 280, 600); });
  return fns;
}
function abrirRetro(ano){
  ano = ano || new Date().getFullYear();
  var D = dadosAno(ano);
  if(!D.L.length){ toast("Ainda não há pescarias em " + ano + "."); return; }
  toast("Montando a retrospectiva...");
  var ctx = { esp: {}, pais: [] }, jobs = [fontesProntas()];
  Object.keys(D.esp).concat(D.novas).concat(D.maior && pidDe(D.maior.c) ? [pidDe(D.maior.c)] : []).forEach(function(p){ if(CFPeixes.porId[p] && !ctx.esp[p]){ ctx.esp[p] = null; jobs.push(imgEspecie(p).then(function(im){ ctx.esp[p] = im; })); } });
  jobs.push(Promise.all(D.pais.map(imgFoto)).then(function(l){ ctx.pais = l.filter(Boolean); }));
  jobs.push(svgImg(CFChar.casal("comemorando", look("Stefani"), look("Fernando"), "", false).replace("<svg ", "<svg width='820' height='540' ")).then(function(im){ ctx.casal = im; }));
  if(dupla()[0]) jobs.push(imgPessoa(dupla()[0]).then(function(im){ ctx.ste = im; }));
  if(dupla()[1]) jobs.push(imgPessoa(dupla()[1]).then(function(im){ ctx.fer = im; }));
  Promise.all(jobs).then(function(){
    RET.slides = slidesRetro(D).map(function(f){ var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920; try{ f(cv.getContext("2d"), 1080, 1920, ctx); }catch(e){} return cv.toDataURL("image/jpeg", 0.86); });
    RET.i = 0; RET.ano = ano; mostrarRetro();
  });
}
function mostrarRetro(){
  var o = $("cfRetro");
  if(!o){
    o = document.createElement("div"); o.id = "cfRetro";
    o.innerHTML = "<div class='rt-barras'></div><img class='rt-img' alt=''><button class='rt-x'>" + I("close") + "</button><button class='rt-sh'>" + I("chat") + "MANDAR NO WHATSAPP</button>";
    document.body.appendChild(o);
    o.addEventListener("click", function(e){
      if(e.target.closest(".rt-x")){ fecharRetro(); return; }
      if(e.target.closest(".rt-sh")){ enviarFotos(RET.slides, "Nosso " + RET.ano + " no mar. Casal Firmino", true); return; }
      var x = e.clientX / window.innerWidth;
      RET.i = Math.max(0, Math.min(RET.slides.length - 1, RET.i + (x < .3 ? -1 : 1)));
      if(x >= .3 && RET.i === RET.slides.length - 1 && o._ultimo){ fecharRetro(); return; }
      o._ultimo = RET.i === RET.slides.length - 1;
      passoRetro();
    });
  }
  o.classList.add("on"); passoRetro();
}
function passoRetro(){
  var o = $("cfRetro"); if(!o) return;
  clearTimeout(RET.t); haptic(6);
  o.querySelector(".rt-img").src = RET.slides[RET.i];
  o.querySelector(".rt-barras").innerHTML = RET.slides.map(function(_, i){ return "<i class='" + (i < RET.i ? "v" : i === RET.i ? "a" : "") + "'></i>"; }).join("");
  if(RET.i < RET.slides.length - 1) RET.t = setTimeout(function(){ RET.i++; passoRetro(); }, 5000);
}
function fecharRetro(){ clearTimeout(RET.t); var o = $("cfRetro"); if(o){ o.classList.remove("on"); o._ultimo = false; } }

/* ---------------- ligar tudo ---------------- */
function wireExtras5(){
  wireLevar(); wirePlano(); wireEquip(); wireHojeExtras();
  var _cm = checkMetas;
  checkMetas = function(){ _cm(); try{ checarMedalhas(); checarDesafio(); }catch(e){} };
}
