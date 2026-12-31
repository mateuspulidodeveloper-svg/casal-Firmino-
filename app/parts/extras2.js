
function pescaAberta(){
  var a = null;
  Object.keys(regs).forEach(function(k){ var r = regs[k]; if(r && !r.apagado && r.tipo === "pesca" && r.aberta && (!a || (r.inicio || 0) > (a.inicio || 0))) a = r; });
  return a;
}
function inicioDe(r){ return r.inicio || new Date((r.data || isoDate(new Date())) + "T" + (r.hora || "00:00") + ":00").getTime(); }
function duracaoTxt(ms){
  var m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60);
  return h ? h + "h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") + "min" : "") : m + " min";
}
function copiaReg(r){ return JSON.parse(JSON.stringify(r)); }
function salvarVivo(r){ r.ts = r.ts || inicioDe(r); return saveLocal(r); }
function comecarPescaria(){
  var ab = pescaAberta();
  if(ab){ go("home"); toast("Já tem uma pescaria em andamento."); return; }
  var r = novoReg(); delete r._novo;
  r.aberta = true; r.inicio = Date.now(); r.notas = [];
  r.pessoas = dupla();
  try{ r.cond = CFPrev.condCompleta(Date.now()); }catch(e){ try{ r.cond = CFPrev.conditions(Date.now()); }catch(x){} }
  r.ts = r.inicio;
  salvarVivo(r).then(function(){ haptic(30); toast("Pescaria começou! Vá somando peixes, fotos e anotações."); go("home"); });
  if(navigator.geolocation) navigator.geolocation.getCurrentPosition(function(p){
    var x = regs[r.id]; if(!x || !x.aberta || x.lat) return;
    x = copiaReg(x); x.lat = p.coords.latitude; x.lon = p.coords.longitude; x.local = x.local || nearestPlace(x.lat, x.lon) || "";
    salvarVivo(x);
  }, function(){}, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}
function vivoPeixe(){
  var ab = pescaAberta(); if(!ab) return;
  F = copiaReg(ab); F._aoVivo = true;
  openCatch(-1);
}
function vivoNota(){
  var ab = pescaAberta(); if(!ab) return;
  ask("Anotação (o que está acontecendo agora):", function(v){
    v = (v || "").trim(); if(!v) return;
    var r = copiaReg(regs[ab.id] || ab); r.notas = r.notas || [];
    r.notas.push({ t: Date.now(), txt: v, quem: cfg.dono || "" });
    salvarVivo(r).then(function(){ toast("Anotado às " + hm(new Date()) + "."); });
  }, { input: true, yes: "ANOTAR", placeholder: "Ex: maré começou a encher, muita sardinha na água" });
}
function vivoMidia(){ var i = $("vivoInput"); if(i) i.click(); }
function finalizarPescaria(){
  var ab = pescaAberta(); if(!ab) return;
  ask("Finalizar a pescaria agora? Ela vai para o diário como as outras.", function(){
    var r = copiaReg(regs[ab.id] || ab);
    r.aberta = false; r.horaFim = hm(new Date());
    try{ var c2 = CFPrev.condCompleta(inicioDe(r), Date.now()); if(c2 && c2.temp !== undefined && c2.temp !== null) r.cond = c2; }catch(e){}
    if(!r.titulo) r.titulo = "Pescaria" + (r.local ? " em " + r.local : "");
    salvarVivo(r).then(function(){
      haptic(40);
      var pk = false; if(totalPeixes(r)){ try{ pk = CF.album && CF.album.pacote(r, true); }catch(e){} }
      if(totalPeixes(r)){ if(!pk) celebrar(r); } else toast("Pescaria finalizada (" + duracaoTxt(Date.now() - inicioDe(r)) + ").");
      setTimeout(function(){ openView(r.id); }, totalPeixes(r) ? 2600 : 300);
      setTimeout(checkMetas, 3000);
    });
  }, { yes: "FINALIZAR" });
}
/* chave de cada item de uma pescaria ao vivo (foto, peixe, anotação), para saber o que foi tirado */
function chaveItem(x){ return typeof x === "string" ? x : x.cid ? x.cid : x.t ? "n" + x.t + "|" + (x.txt || "") + "|" + (x.audio || "") : JSON.stringify(x); }
/* ao salvar uma pescaria ao vivo, guarda o que saiu dela; assim a cópia antiga do outro celular não traz de volta */
function marcarTirados(r){
  var ant = regs[r.id]; if(!ant || ant.apagado || !r.aberta && !ant.aberta) return;
  var tem = {}; ["fotos", "paisagem", "capturas", "notas"].forEach(function(c){ (r[c] || []).forEach(function(x){ if(x) tem[chaveItem(x)] = 1; }); });
  var t = (r.tirados || ant.tirados || []).slice();
  ["fotos", "paisagem", "capturas", "notas"].forEach(function(c){ (ant[c] || []).forEach(function(x){ if(!x) return; var k = chaveItem(x); if(!tem[k] && t.indexOf(k) < 0) t.push(k); }); });
  if(t.length) r.tirados = t.slice(-300);
}
function mesclarAberta(a, b){
  var base = (b.alterado || 0) >= (a.alterado || 0) ? copiaReg(b) : copiaReg(a);
  var fora = {}; (a.tirados || []).concat(b.tirados || []).forEach(function(k){ fora[k] = 1; });
  var uniq = function(arr){ var o = [], k = {}; arr.forEach(function(x){ if(!x) return; var key = chaveItem(x); if(!k[key] && !fora[key]){ k[key] = 1; o.push(x); } }); return o; };
  var tir = Object.keys(fora); if(tir.length) base.tirados = tir.slice(-300);
  base.fotos = uniq((a.fotos || []).concat(b.fotos || []));
  base.paisagem = uniq((a.paisagem || []).concat(b.paisagem || []));
  base.capturas = uniq((a.capturas || []).concat(b.capturas || []));
  base.notas = uniq((a.notas || []).concat(b.notas || [])).sort(function(x, y){ return x.t - y.t; });
  if(a.aberta === false || b.aberta === false){ base.aberta = false; base.horaFim = base.horaFim || a.horaFim || b.horaFim || ""; }
  return base;
}
function notasHtml(r, max){
  var n = (r.notas || []).slice().sort(function(a, b){ return b.t - a.t; });
  if(!n.length) return "";
  if(max) n = n.slice(0, max);
  return "<div class='vv-notas'>" + n.map(function(x){ return "<div><time>" + hm(new Date(x.t)) + "</time><span>" + (x.audio ? "<button class='vv-audio' data-audio='" + x.audio + "'>" + I("play") + "</button>" : "") + esc(x.txt) + (x.quem ? "<small> · " + esc(x.quem) + "</small>" : "") + "</span></div>"; }).join("") + "</div>";
}
function vivoCardHtml(r){
  var dur = duracaoTxt(Date.now() - inicioDe(r)), px = totalPeixes(r), fs = regFotos(r), nv = fs.filter(ehVideo).length;
  var h = "<div class='cf-card vivo'><div class='vv-top'><span class='vv-live'><i></i>AO VIVO</span><div class='vv-t'><b>Pescaria em andamento</b><small>desde " + hm(new Date(inicioDe(r))) + " · <span class='vv-dur'>" + dur + "</span>" + (r.local ? " · " + esc(r.local) : "") + "</small></div></div>";
  h += "<div class='vv-num'><div><b>" + px + "</b><small>peixe" + (px === 1 ? "" : "s") + "</small></div><div><b>" + (fs.length - nv) + "</b><small>foto" + (fs.length - nv === 1 ? "" : "s") + "</small></div><div><b>" + nv + "</b><small>vídeo" + (nv === 1 ? "" : "s") + "</small></div><div><b>" + (r.notas || []).length + "</b><small>anotaç" + ((r.notas || []).length === 1 ? "ão" : "ões") + "</small></div></div>";
  if(fs.length) h += "<div class='vv-fotos'>" + fs.slice(-8).reverse().map(function(f){ return "<div data-vvf='" + f + "' data-fid='" + f + "'></div>"; }).join("") + "</div>";
  h += notasHtml(r, 3);
  h += "<div class='vv-acoes'><button data-vivo='peixe'>" + I("fish") + "<span>Peixe</span></button><button data-vivo='midia'>" + I("camera") + "<span>Momento</span></button><button data-vivo='pais'>" + I("mount") + "<span>Paisagem</span></button><button data-vivo='nota'>" + I("edit") + "<span>Anotação</span></button></div>";
  h += vivoExtrasHtml(r);
  h += "<div class='vv-fim-row'><button class='btn btn-ghost sm' data-vivo='ver'>" + I("book") + "VER TUDO</button><button class='btn btn-outline vv-fim' data-vivo='fim'>" + I("check") + "FINALIZAR</button></div></div>";
  return h;
}
function vivoAcao(a, el){
  var ab = pescaAberta(); if(!ab && a !== "comecar") return;
  haptic(10);
  if(a === "comecar") comecarPescaria();
  else if(a === "peixe") vivoPeixe();
  else if(a === "midia") vivoMidia();
  else if(a === "pais"){ var pi = $("vivoPaisInput"); if(pi) pi.click(); }
  else if(a === "nota") vivoNota();
  else if(a === "ver") openView(ab.id);
  else if(a === "fim") finalizarPescaria();
  else if(a === "foto" && el){ var lst = regFotos(ab).map(function(f){ return { id: f, cap: "<b>Pescaria em andamento</b>" }; }), id = el.getAttribute("data-vvf"); showPhotos(lst, Math.max(0, regFotos(ab).indexOf(id))); }
}
function vivoUI(){
  var ab = pescaAberta(), home = $("screen-home");
  try{ vivoMudou(ab); }catch(e){}
  var card = $("vivoCard");
  if(home){
    var topo = home.querySelector(".panel-hero");
    if(!card){ card = document.createElement("div"); card.id = "vivoCard"; home.insertBefore(card, topo || home.firstChild); }
    else if(topo && card.nextSibling !== topo) home.insertBefore(card, topo);
    card.innerHTML = ab ? vivoCardHtml(ab) : "";
    if(ab) bgFill(card, "data-fid");
  }
  var pill = $("vivoPill");
  if(!pill){ pill = document.createElement("button"); pill.id = "vivoPill"; document.body.appendChild(pill); pill.addEventListener("click", function(){ go("home"); }); }
  pill.innerHTML = ab ? "<i></i>Pescaria em andamento · " + duracaoTxt(Date.now() - inicioDe(ab)) : "";
  pill.classList.toggle("on", !!ab && screen !== "home");
  var hb = $("hojeComecar"); if(hb) hb.style.display = ab ? "none" : "";
}
function wireVivo(){
  var inp = document.createElement("input"); inp.type = "file"; inp.id = "vivoInput"; inp.accept = "image/*,video/*"; inp.multiple = true; inp.style.display = "none";
  document.body.appendChild(inp);
  inp.addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    var ab = pescaAberta(); if(!ab || !files.length) return;
    var novos = [];
    addPhotos(files, function(id){ novos.push(id); }).then(function(){
      if(!novos.length) return;
      var r = copiaReg(regs[ab.id] || ab); r.fotos = (r.fotos || []).concat(novos);
      salvarVivo(r).then(function(){ toast(novos.length + (novos.length > 1 ? " itens adicionados" : " item adicionado") + " à pescaria."); });
    });
  });
  var pin = document.createElement("input"); pin.type = "file"; pin.id = "vivoPaisInput"; pin.accept = "image/*,video/*"; pin.multiple = true; pin.style.display = "none";
  document.body.appendChild(pin);
  pin.addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    var ab = pescaAberta(); if(!ab || !files.length) return;
    var novos = [];
    addPhotos(files, function(id){ novos.push(id); }).then(function(){
      if(!novos.length) return;
      var r = copiaReg(regs[ab.id] || ab); r.paisagem = (r.paisagem || []).concat(novos);
      salvarVivo(r).then(function(){ toast("Paisagem guardada no dia de hoje."); });
    });
  });
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("[data-vivo],[data-vvf]"); if(!b) return;
    if(!b.closest("#vivoCard") && !b.closest("#vBody") && !b.closest("#hojeCard")) return;
    e.stopPropagation();
    vivoAcao(b.getAttribute("data-vivo") || "foto", b);
  }, true);
  setInterval(function(){ if(pescaAberta()) vivoUI(); }, 30000);
}

function slugPessoa(n){ return String(n || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function pessoaReg(nome){ var r = regs["pessoa-" + slugPessoa(nome)]; return r && !r.apagado ? r : null; }
function apelidoDe(nome){ var r = pessoaReg(nome); return r && r.apelido ? r.apelido : ""; }
function fotoPessoa(nome){ var r = pessoaReg(nome); return r && r.fotos && r.fotos[0] ? r.fotos[0] : null; }
var pedindoMini = {};
function miniPessoa(nome){
  var fid = fotoPessoa(nome); if(!fid) return null;
  if(miniCache[fid]) return miniCache[fid];
  if(!pedindoMini[fid]){ pedindoMini[fid] = 1; fotoMini(fid).then(function(m){ if(m) refreshAll(true); }); }
  return null;
}
function migrarFamilia(){
  (cfg.familia || []).forEach(function(n){
    if(!n || pessoaReg(n) || regs["pessoa-" + slugPessoa(n)]) return;
    saveLocal({ id: "pessoa-" + slugPessoa(n), tipo: "pessoa", nome: n, apelido: "", fotos: [], ts: Date.now(), autor: cfg.dono || "" });
  });
}
var PS = null, psCb = null;
function openPessoa(nome, cb){
  var r = nome ? pessoaReg(nome) : null, casal = ehDupla(nome);
  PS = r ? copiaReg(r) : { id: null, tipo: "pessoa", nome: nome || "", apelido: "", fotos: [] };
  PS._casal = casal; PS._novo = !r && !casal; psCb = cb || null;
  renderPessoa();
  openSheet("sheetPessoa");
}
function renderPessoa(){
  if(!PS) return;
  var ni = $("psNome"), ai = $("psApelido");
  if(ni && PS._novo && ni.value) PS.nome = ni.value;
  if(ai && $("sheetPessoa").classList.contains("show")) PS.apelido = ai.value;
  var fid = PS.fotos && PS.fotos[0];
  var av = fid ? "<div class='ps-foto has' data-fid='" + fid + "'></div>" : "<div class='ps-foto'>" + (PS._casal && window.CFChar ? CFChar.cabeca(PS.nome, look(PS.nome), false) : I("user")) + "</div>";
  var h = "<div class='ps-topo'><button class='ps-av' id='psFotoBtn'>" + av + "<span class='ps-cam'>" + I("camera") + "</span></button>" +
    (fid ? "<button class='btn btn-ghost sm' id='psSemFoto' style='width:auto;padding:6px 10px;margin-top:8px;'>TIRAR FOTO</button>" : "<div class='note' style='font-style:normal;font-size:11px;margin-top:8px;'>Toque para escolher a foto de perfil</div>") + "</div>";
  h += "<div class='field'><label>Nome</label><input type='text' id='psNome' value='" + esc(PS.nome || "") + "'" + (PS._novo ? "" : " readonly") + " placeholder='Ex: Pedro'></div>";
  h += "<div class='field'><label>Apelido</label><input type='text' id='psApelido' value='" + esc(PS.apelido || "") + "' placeholder='Como vocês chamam (ex: Pedrinho)'></div>";
  if(!PS._novo && !PS._casal) h += "<button class='btn btn-ghost sm' id='psApagar' style='color:var(--danger);margin-top:6px;'>" + I("trash") + "TIRAR DO CADASTRO</button>";
  $("psTitle").textContent = PS._novo ? "Nova pessoa" : PS.nome;
  $("psBody").innerHTML = h;
  bgFill($("psBody"), "data-fid");
}
function salvarPessoa(){
  if(!PS) return;
  var nome = ($("psNome").value || "").trim().replace(/\s+/g, " "), ap = ($("psApelido").value || "").trim();
  if(!nome){ toast("Escreva o nome."); return; }
  if(PS._novo && (pessoaReg(nome) || ehDupla(nome))){ toast("Já tem alguém com esse nome."); return; }
  var r = { id: "pessoa-" + slugPessoa(nome), tipo: "pessoa", nome: nome, apelido: ap, fotos: (PS.fotos || []).slice(0, 1), ts: PS.ts || Date.now(), autor: PS.autor || cfg.dono || "" };
  var cb = psCb; PS = null; psCb = null;
  saveLocal(r).then(function(){ closeSheet("sheetPessoa"); toast("Cadastro salvo."); if(cb) cb(nome); if(screen === "ajustes") renderAjustes(); });
}
function renderPessoasLista(){
  var el = $("pesList"); if(!el) return;
  var todos = pessoasTodas();
  el.innerHTML = todos.map(function(n){
    var ap = apelidoDe(n);
    return "<button class='ps-row' data-psn='" + esc(n) + "'>" + avatar(n, "width:42px;height:42px;font-size:16px;") + "<span><b>" + esc(n) + "</b><small>" + (ap ? esc(ap) : ehDupla(n) ? "toque para colocar apelido e foto" : "sem apelido") + "</small></span>" + I("right", "i-xs") + "</button>";
  }).join("") + "<button class='ps-row add' id='psNova'>" + I("plus") + "<span><b>Cadastrar pessoa</b><small>amigos, filhos, parentes que pescam com vocês</small></span></button>";
}
function wirePessoas(){
  $("psBody").addEventListener("click", function(e){
    if(e.target.closest("#psFotoBtn")){ $("psInput").click(); return; }
    if(e.target.closest("#psSemFoto")){ if(PS){ PS.fotos = []; renderPessoa(); } return; }
    if(e.target.closest("#psApagar")){
      var n = PS && PS.nome; if(!n) return;
      ask("Tirar " + n + " do cadastro? As pescarias continuam com o nome.", function(){
        var r = pessoaReg(n); cfg.familia = (cfg.familia || []).filter(function(x){ return x !== n; }); saveCfg();
        PS = null; closeSheet("sheetPessoa");
        if(r) saveLocal({ id: r.id, tipo: "pessoa", nome: n, apagado: true, ts: r.ts }).then(function(){ renderAjustes(); });
        else renderAjustes();
      }, { yes: "TIRAR" });
    }
  });
  $("psInput").addEventListener("change", function(){
    var files = Array.prototype.slice.call(this.files || []).slice(0, 1); this.value = "";
    if(!files.length || !PS) return;
    addPhotos(files, function(id){ if(PS){ PS.fotos = [id]; renderPessoa(); } });
  });
  $("psSave").addEventListener("click", salvarPessoa);
  $("pesList").addEventListener("click", function(e){
    if(e.target.closest("#psNova")){ openPessoa(null); return; }
    var b = e.target.closest("[data-psn]"); if(b) openPessoa(b.getAttribute("data-psn"));
  });
}
