/* =====================================================================
   v3.0 — ajudas discretas, atualizar previsão, limite de ondas p/ tatuí,
   menu "Conectar celulares"
   ===================================================================== */

/* ---------------- ajudas (botão "?") ---------------- */
var AJUDAS = {
  mare: ["Como funciona a maré",
    "<p>Em Ubatuba o mar sobe e desce <b>duas vezes por dia</b>. Cada subida ou descida leva umas 6 horas.</p>" +
    "<p><b class='a-alta'>Preamar</b> é a maré cheia, quando a água chega mais alto na areia. <b class='a-baixa'>Baixamar</b> é a maré seca, quando a água vai mais longe e a areia fica exposta.</p>" +
    "<p><b>Enchendo</b> (enchente): a água está subindo. <b>Vazando</b> (vazante): está descendo. Perto da preamar ou da baixamar o mar fica quase parado.</p>" +
    "<p>Na lua cheia e na lua nova as marés são maiores (sobe mais e seca mais). Nos quartos de lua são menores.</p>"],
  grafico: ["Como ler o gráfico",
    "<p>A linha verde é o nível do mar ao longo do dia, da meia-noite até a meia-noite seguinte.</p>" +
    "<p>As etiquetas mostram a hora de cada <b class='a-alta'>preamar</b> e <b class='a-baixa'>baixamar</b>. A faixa dourada é o horário bom para tatuí; um anel dourado na baixamar quer dizer maré boa para corrupto; a parte escura é a noite.</p>" +
    "<p>A linha branca é o horário escolhido. <b>Toque no gráfico</b> para escolher outro horário.</p>" +
    "<p><b>Sobre os números:</b> o app calcula a maré por um modelo do oceano e ajusta para ficar <b>como na tábua da Marinha</b> (mesmo zero, e horários corrigidos). Comparado com o Nautide em 19 horários de Ubatuba, erra em média uns 5 cm, e subindo/descendo bate em 18 de 19. A linha tracejada é o nível médio (0,67 m).</p><p>Nos Ajustes dá para ver as alturas a partir do nível médio do mar (0) em vez da escala da tábua.</p>"],
  horario: ["Escolher dia e horário",
    "<p>Arraste a barra ou use <b>− 20 min</b> e <b>+ 20 min</b>. <b>Agora</b> volta para o horário atual.</p>" +
    "<p>A previsão vem de hora em hora; nos minutos entre uma hora e outra o app calcula o valor do meio.</p>" +
    "<p>As cores da barra mostram a nota da pesca em cada hora: verde é melhor, vermelho é pior.</p>"],
  coef: ["Coeficiente de maré",
    "<p>Mostra o <b>tamanho da maré</b> do dia: quanto o mar sobe e desce. Vai de uns 20 (maré bem fraca) a uns 120 (as maiores do ano).</p>" +
    "<p><b>Até 45:</b> maré fraca (quarto de lua). <b>45 a 70:</b> média. <b>70 a 90:</b> forte. <b>Acima de 90:</b> muito forte (lua cheia ou nova).</p>" +
    "<p>Para <b>corrupto</b> e iscas da areia, coeficiente alto é melhor: a maré seca mais e descobre mais areia.</p>" +
    "<p>O app estima pelo modelo; comparado com o Nautide, a diferença média é de uns 3 pontos.</p>"],
  ondas: ["Altura das ondas",
    "<p><b>Mar aberto</b> (padrão): ondas do modelo europeu ECMWF, numa grade de 25 km. É a mesma referência usada por apps como o Nautide, por isso os números ficam parecidos.</p>" +
    "<p><b>Perto da costa</b>: um modelo mais fino, que pega o ponto de mar mais perto da praia. Costuma dar ondas um pouco menores, mais perto do que chega na areia.</p>" +
    "<p>O período (segundos entre uma onda e outra) e a direção também mudam junto.</p>"],
  corrupto: ["Maré para corrupto",
    "<p>O corrupto fica em tocas na faixa de areia que só aparece com a <b>maré bem seca</b>. O app procura as baixamares de dia em que a maré desce até o limite escolhido (padrão <b>0,3 m</b>, na escala da tábua da Marinha) e o mar não está agitado (ondas até 0,9 m).</p>" +
    "<p>A melhor hora vai de <b>1h30 antes até 1 hora depois</b> da maré seca. As marés mais secas vêm 1 a 3 dias depois da lua cheia ou nova.</p><p>No gráfico da maré, a baixamar boa para corrupto ganha um <b>anel dourado</b>.</p>"],
  isca: ["Ondas para tatuí",
    "<p>O tatuí é mais fácil de achar com o mar calmo, quando a onda que quebra na areia é baixa. (O corrupto depende mais da maré seca; ele tem o próprio ajuste.)</p>" +
    "<p>O padrão é <b>até 0,3 m</b>. Se vocês costumam pegar com ondas um pouco maiores, aumente o limite. Os avisos, o gráfico e a agenda passam a usar o novo valor.</p>" +
    "<p>Até 0,15 m acima do limite aparece como <b>quase bom</b>. Perto da maré baixa fica <b>ótimo</b>.</p>"],
  conexao: ["Como os celulares se acham",
    "<p>Cada celular fica <b>anunciando</b> e <b>procurando</b> o outro por Bluetooth (até uns 10 metros) e pela rede Wi-Fi da casa. Não precisa de internet.</p>" +
    "<p>Quando se acham, trocam só o que falta: pescarias, fotos, vídeos, pontos e bilhetes. Se a conexão cair, tentam de novo sozinhos.</p>" +
    "<p>Se não se acharem: confira os itens desta tela, deixem os dois com o app aberto e perto, e toquem em <b>Procurar de novo</b>. Na mesma rede Wi-Fi, dá para usar <b>Conectar pelo IP</b>.</p>"]
};
function abrirAjuda(chave, el){
  var a = AJUDAS[chave]; if(!a) return;
  var box = $("cfAjuda");
  if(!box){ box = document.createElement("div"); box.id = "cfAjuda"; document.body.appendChild(box); }
  if(box.classList.contains("show") && box.getAttribute("data-k") === chave){ fecharAjuda(); return; }
  box.setAttribute("data-k", chave);
  box.innerHTML = "<div class='aj-in'><div class='aj-t'>" + I("info", "i-xs") + a[0] + "<button class='aj-x' aria-label='Fechar'>" + I("close", "i-xs") + "</button></div><div class='aj-b'>" + a[1] + "</div></div>";
  box.classList.add("show");
  haptic(6);
}
function fecharAjuda(){ var b = $("cfAjuda"); if(b) b.classList.remove("show"); }
document.addEventListener("click", function(e){
  var b = e.target.closest && e.target.closest(".ajuda[data-ajuda]");
  if(b){ e.preventDefault(); e.stopPropagation(); abrirAjuda(b.getAttribute("data-ajuda"), b); return; }
  var box = $("cfAjuda");
  if(box && box.classList.contains("show") && (!box.contains(e.target) || e.target.closest(".aj-x"))) fecharAjuda();
}, true);

/* ---------------- atualizar clima e mar (cabeçalho) ---------------- */
var atualizando = false;
function atualizarPrevisao(){
  if(atualizando) return;
  var b = $("btnAtualizar");
  if(!window.CFPrev || !CFPrev.refresh){ toast("Previsão indisponível."); return; }
  atualizando = true; if(b) b.classList.add("girando"); haptic(8);
  var fim = function(ok){
    atualizando = false; if(b) b.classList.remove("girando");
    toast(ok ? "Clima e mar atualizados às " + hm(new Date()) + "." : "Sem internet agora. Usando a última previsão salva.");
  };
  Promise.resolve().then(function(){ return CFPrev.refresh(); }).then(fim, function(){ fim(false); });
}

/* ---------------- limite de ondas para tatuí e corrupto ---------------- */
function limiteIsca(){ try{ var v = parseFloat(JSON.parse(localStorage.getItem("cf_isca_onda") || "0.3")); return isFinite(v) && v > 0 ? v : 0.3; }catch(e){ return 0.3; } }
function mareEscalaHtml(){
  var tab = (function(){ try{ return JSON.parse(localStorage.getItem("cf_mare_tabua")) !== false; }catch(e){ return true; } })();
  return "<div class='isca-lim'><div class='il-t'>Alturas da maré <button class='ajuda' data-ajuda='grafico' aria-label='Ajuda'>?</button><small>Como na tábua da Marinha (0,0 a 1,3 m) ou a partir do nível médio do mar.</small></div><div class='il-ops'><button data-mesc='1' class='" + (tab ? "on" : "") + "'>Tábua da Marinha</button><button data-mesc='0' class='" + (tab ? "" : "on") + "'>Nível médio</button></div></div>";
}
function iscaLimiteHtml(){
  var v = limiteIsca();
  return "<div class='isca-lim'><div class='il-t'>Ondas boas para tatuí <button class='ajuda' data-ajuda='isca' aria-label='Ajuda'>?</button><small>Até quanto de onda vale ir cavar. Padrão: 0,3 m.</small></div><div class='il-ops'>" +
    [0.2, 0.3, 0.4, 0.5, 0.6].map(function(x){ return "<button data-lim='" + x + "' class='" + (Math.abs(x - v) < 0.001 ? "on" : "") + "'>" + String(x).replace(".", ",") + " m</button>"; }).join("") + "</div></div>";
}
function ondasEscalaHtml(){
  var mar = (function(){ try{ return JSON.parse(localStorage.getItem("cf_ondas_mar")) !== false; }catch(e){ return true; } })();
  return "<div class='isca-lim'><div class='il-t'>Altura das ondas <button class='ajuda' data-ajuda='ondas' aria-label='Ajuda'>?</button><small>Mar aberto é o número que Nautide e outros apps mostram. Perto da costa costuma dar menos.</small></div><div class='il-ops'><button data-oesc='1' class='" + (mar ? "on" : "") + "'>Mar aberto</button><button data-oesc='0' class='" + (mar ? "" : "on") + "'>Perto da costa</button></div></div>";
}
function limiteCorrupto(){ try{ var v = parseFloat(JSON.parse(localStorage.getItem("cf_corrupto_mare") || "0.3")); return isFinite(v) ? v : 0.3; }catch(e){ return 0.3; } }
function corruptoLimiteHtml(){
  var v = limiteCorrupto();
  return "<div class='isca-lim'><div class='il-t'>Maré seca boa para corrupto <button class='ajuda' data-ajuda='corrupto' aria-label='Ajuda'>?</button><small>Até quanto a maré precisa secar (como na tábua da Marinha). Padrão: 0,3 m.</small></div><div class='il-ops'>" +
    [0.1, 0.2, 0.3, 0.4, 0.5].map(function(x){ return "<button data-climc='" + x + "' class='" + (Math.abs(x - v) < 0.001 ? "on" : "") + "'>" + String(x).replace(".", ",") + " m</button>"; }).join("") + "</div></div>";
}
function mudarLimiteIsca(v){
  try{ localStorage.setItem("cf_isca_onda", JSON.stringify(v)); }catch(e){}
  toast("Tatuí: bom com ondas até " + String(v).replace(".", ",") + " m.");
  try{ CFPrev.render(); }catch(e){}
  try{ if(typeof agendarAvisos === "function") agendarAvisos(); }catch(e){}
  var box = $("iscaLimBox"); if(box) box.innerHTML = iscaLimiteHtml();
}

/* ---------------- menu "Conectar celulares" ---------------- */
function diagAgora(){ var d = {}; try{ d = APP && APP.syncDiag ? JSON.parse(APP.syncDiag()) : {}; }catch(e){} return d; }
function montarConexao(){
  if($("sheetConexao")) return;
  var o = document.createElement("div"); o.className = "cfo"; o.id = "foConexao";
  var s = document.createElement("div"); s.className = "cfs"; s.id = "sheetConexao";
  s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Conectar os celulares <button class='ajuda' data-ajuda='conexao' aria-label='Ajuda'>?</button></div><button class='close' data-close>" + I("close") + "</button></div>" +
    "<div class='sheet-body'>" +
    "<div class='cx-status' id='cxStatus'><div class='cx-radar'><i></i><i></i><span>" + I("users") + "</span></div><div><b id='cxTit'>--</b><small id='cxSub'>--</small></div></div>" +
    "<div class='btn-row'><button class='btn sm' id='cxAgora'>" + I("sync") + "SINCRONIZAR AGORA</button><button class='btn sm btn-outline' id='cxBuscar'>PROCURAR DE NOVO</button></div>" +
    "<div class='cx-sec'>Está tudo certo neste celular?</div><div id='cxCheck'></div>" +
    "<div class='cx-sec'>Mais opções</div>" +
    "<div class='set-row'><div>Continuar com o app fechado<small>A troca segue funcionando em segundo plano.</small></div><label class='switch'><input type='checkbox' id='cxFundo'><i></i></label></div>" +
    "<div class='set-row'><div>Conectar pelo IP<small id='cxIp'>Quando os dois estão no mesmo Wi-Fi.</small></div><button class='btn btn-ghost sm' id='cxIpBtn' style='width:auto;padding:8px 12px;'>IP</button></div>" +
    "<div class='set-row'><div>Última troca<small id='cxUltSub'>--</small></div><div class='sv' id='cxUlt'>nunca</div></div>" +
    "<details class='cx-log'><summary>O que aconteceu (registro)</summary><div id='cxLog'></div></details>" +
    "</div>";
  document.body.appendChild(o); document.body.appendChild(s);
  o.addEventListener("click", function(){ closeSheet("sheetConexao"); });
  $("cxAgora").addEventListener("click", function(){ Sync.agora(); syncSheetUi(); });
  $("cxBuscar").addEventListener("click", function(){
    if(!APP){ toast("Só no app do celular."); return; }
    Sync.falhas = {}; Sync.tentando = {}; Sync.restart(); toast("Procurando de novo..."); setTimeout(syncSheetUi, 600);
  });
  $("cxFundo").addEventListener("change", function(){ var sw = $("swFundo"); if(sw){ sw.checked = this.checked; sw.dispatchEvent(new Event("change")); } });
  $("cxIpBtn").addEventListener("click", function(){ var b = $("btnSyncIp"); if(b) b.click(); });
  $("cxCheck").addEventListener("click", function(e){ var b = e.target.closest("[data-aj]"); if(b && APP && APP.ajuste){ APP.ajuste(b.getAttribute("data-aj")); setTimeout(function(){ Sync.restart(); syncSheetUi(); }, 4000); } });
}
function syncSheetUi(){
  var sh = $("sheetConexao"); if(!sh || !sh.classList.contains("show")) return;
  var p = Sync.pertoId(), at = Sync.ativa(), d = diagAgora();
  var outro = cfg.dono === "Stefani" ? "Fernando" : cfg.dono === "Fernando" ? "Stefani" : "o outro celular";
  var st = $("cxStatus"); st.className = "cx-status" + (at ? " ativo" : p ? " perto" : "");
  $("cxTit").textContent = !APP ? "Funciona no app instalado" : at ? "Trocando com " + Sync.peerName(at.outro) + "..." : p ? Sync.peerName(p) + " está por perto" : "Procurando " + outro + "...";
  var sub = !APP ? "Instale o app nos dois celulares." : at ? "Enviados " + (at.env || 0) + " · recebidos " + (at.rec || 0) : p ? "Vão trocar sozinhos se houver novidade." : "Deixem os dois com o app aberto e perto.";
  $("cxSub").textContent = sub;
  var linha = function(ok, t, sub, aj, rot){ return "<div class='cx-it " + (ok ? "ok" : "no") + "'><i>" + I(ok ? "check" : "close", "i-xs") + "</i><div>" + t + "<small>" + sub + "</small></div>" + (!ok && aj ? "<button class='btn btn-ghost sm' data-aj='" + aj + "'>" + (rot || "ARRUMAR") + "</button>" : "") + "</div>"; };
  var h = "";
  if(!APP) h = linha(false, "Ponte do Android", "Abra pelo app Casal Firmino.");
  else {
    h += linha(cfg.dono, "Dono do celular", cfg.dono ? "Este celular é de " + cfg.dono + "." : "Escolha de quem é este celular nos Ajustes.");
    h += linha(d.bt !== false, "Bluetooth ligado", d.bt === false ? "Precisa estar ligado." : "Ligado.", "bt", "LIGAR");
    h += linha(d.perm !== false, "Permissão de dispositivos por perto", d.perm === false ? "O app precisa dela para achar o outro." : "Permitido.", "app", "PERMITIR");
    h += linha(d.local !== false, "Localização ligada", d.local === false ? "O Android exige para buscar por Bluetooth." : "Ligada.", "local", "LIGAR");
    h += linha(d.anuncia !== false, "Este celular pode ser achado", d.anuncia === false ? "Este aparelho não anuncia por Bluetooth: o outro precisa achar este, ou usem o Wi-Fi." : "Anunciando por Bluetooth.");
    h += linha(d.wifiLigado !== false, "Wi-Fi", d.wifiLigado === false ? "Desligado (opcional: ajuda em casa)." : (d.ips ? "IP deste celular: " + d.ips : "Ligado."), "wifi", "ABRIR");
    var f = 0; for(var k in Sync.falhas) f = Math.max(f, Sync.falhas[k]);
    if(f >= 2) h += linha(false, "Conexão instável", "Falhou " + f + " vezes. O app alterna entre Bluetooth e Wi-Fi sozinho.");
  }
  $("cxCheck").innerHTML = h;
  $("cxFundo").checked = !!cfg.fundo;
  $("cxIp").textContent = d.ips ? "Este celular: " + d.ips : "Quando os dois estão no mesmo Wi-Fi.";
  var ult = 0, quem = "";
  Object.keys(cfg.lastSync).forEach(function(k){ if(cfg.lastSync[k] > ult){ ult = cfg.lastSync[k]; quem = k; } });
  $("cxUlt").textContent = ult ? hm(new Date(ult)) : "nunca";
  $("cxUltSub").textContent = ult ? "com " + Sync.peerName(quem) + " em " + brDate(isoDate(new Date(ult))) : "Os celulares ainda não se encontraram.";
  $("cxLog").innerHTML = Sync.log.length ? Sync.log.map(esc).join("<br>") : "Nada ainda.";
}
CF.syncSheetUi = syncSheetUi;
CF.abrirConexao = function(){ montarConexao(); openSheet("sheetConexao"); syncSheetUi(); haptic(8); };

function wireExtras6(){
  var b = $("btnAtualizar"); if(b) b.addEventListener("click", atualizarPrevisao);
  /* limite de ondas nos Ajustes, logo abaixo de "Na pescaria" */
  var mb = $("modosBox");
  if(mb && !$("mareEscBox")){ var me = document.createElement("div"); me.id = "mareEscBox"; mb.parentNode.insertBefore(me, mb.nextSibling); me.innerHTML = mareEscalaHtml(); me.addEventListener("click", function(e){ var x = e.target.closest("[data-mesc]"); if(!x) return; try{ localStorage.setItem("cf_mare_tabua", x.getAttribute("data-mesc") === "1" ? "true" : "false"); }catch(er){} me.innerHTML = mareEscalaHtml(); try{ CFPrev.render(); }catch(er){} toast(x.getAttribute("data-mesc") === "1" ? "Maré com as alturas da tábua da Marinha." : "Maré a partir do nível médio do mar."); }); }
  if(mb && !$("ondEscBox")){ var oe = document.createElement("div"); oe.id = "ondEscBox"; mb.parentNode.insertBefore(oe, mb.nextSibling); oe.innerHTML = ondasEscalaHtml(); oe.addEventListener("click", function(e){ var x = e.target.closest("[data-oesc]"); if(!x) return; try{ localStorage.setItem("cf_ondas_mar", x.getAttribute("data-oesc") === "1" ? "true" : "false"); }catch(er){} oe.innerHTML = ondasEscalaHtml(); toast("Atualizando as ondas..."); atualizarPrevisao(); }); }
  if(mb && !$("corLimBox")){ var cb = document.createElement("div"); cb.id = "corLimBox"; mb.parentNode.insertBefore(cb, mb.nextSibling); cb.innerHTML = corruptoLimiteHtml(); cb.addEventListener("click", function(e){ var x = e.target.closest("[data-climc]"); if(!x) return; var v = parseFloat(x.getAttribute("data-climc")); try{ localStorage.setItem("cf_corrupto_mare", JSON.stringify(v)); }catch(er){} cb.innerHTML = corruptoLimiteHtml(); try{ CFPrev.render(); }catch(er){} try{ if(typeof agendarAvisos === "function") agendarAvisos(true); }catch(er){} toast("Corrupto: bom com a maré secando até " + String(v).replace(".", ",") + " m."); }); }
  if(mb && !$("iscaLimBox")){ var d = document.createElement("div"); d.id = "iscaLimBox"; mb.parentNode.insertBefore(d, mb.nextSibling); d.innerHTML = iscaLimiteHtml(); d.addEventListener("click", function(e){ var x = e.target.closest("[data-lim]"); if(x) mudarLimiteIsca(parseFloat(x.getAttribute("data-lim"))); }); }
  /* botão para abrir o menu de conexão no cartão dos Ajustes */
  var bn = $("btnSyncNow");
  if(bn && !$("btnConexao")){ var c = document.createElement("button"); c.className = "btn sm btn-outline"; c.id = "btnConexao"; c.innerHTML = I("bt") + "CONEXÃO"; bn.parentNode.appendChild(c); c.addEventListener("click", CF.abrirConexao); }
  setInterval(syncSheetUi, 2000);
}

/* ---------------- v3.1: personagens falam quando tocados ---------------- */
function falasDe(quem){
  var f = [], agora = Date.now(), outro = quem === "Stefani" ? "Fernando" : "Stefani";
  try{
    var prox = (CFPrev.mares() || []).filter(function(m){ return m.t > agora; })[0];
    if(prox) f.push((prox.tipo === "baixa" ? "Maré baixa" : "Maré cheia") + " às " + hm(new Date(prox.t)) + ".");
  }catch(e){}
  try{
    var r = CFPrev.isca();
    if(r && r.agora && r.agora.level === "good") f.push("Mar bom para tatuí agora!");
    else if(r && r.prox && r.prox.time){ var d = new Date(r.prox.time), hoje = isoDate(d) === isoDate(new Date()); f.push("Tatuí bom " + (hoje ? "hoje" : brDate(isoDate(d)).slice(0, 5)) + " às " + hm(d) + "."); }
  }catch(e){}
  try{ if(pescaAberta()) f.push("Bora, o peixe tá vindo!"); }catch(e){}
  f.push(quem === "Stefani" ? "Bora pescar, " + outro + "?" : "Separei a isca. Vamos?");
  f.push(quem === "Stefani" ? "Hoje o recorde é meu!" : "Paciência que o peixe vem.");
  return f;
}
var falaN = 0;
function mostrarFala(g){
  if(window.CF_ECONOMIA) return;
  var quem = g.getAttribute("data-quem"), f = falasDe(quem), t = f[falaN++ % f.length];
  var old = document.querySelector(".cf-fala"); if(old) old.remove();
  var b = g.getBoundingClientRect(), el = document.createElement("div");
  el.className = "cf-fala " + (quem === "Stefani" ? "ste" : "fer"); el.textContent = t;
  document.body.appendChild(el);
  var w = el.offsetWidth, x = Math.max(8, Math.min(window.innerWidth - w - 8, b.left + b.width / 2 - w / 2));
  el.style.left = x + "px"; el.style.top = Math.max(8, b.top - el.offsetHeight - 6) + "px";
  el.style.setProperty("--seta", (b.left + b.width / 2 - x) + "px");
  setTimeout(function(){ el.classList.add("sai"); }, 2600);
  setTimeout(function(){ el.remove(); }, 3000);
}
document.addEventListener("click", function(e){ var g = e.target.closest && e.target.closest(".cf-pessoa"); if(g) mostrarFala(g); });
