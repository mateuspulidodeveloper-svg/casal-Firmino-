/* ===== Ofertas de compartilhar na hora: pescaria salva, peixe novo, recorde, conquistas, datas, alerta =====
   Uma por vez (fila), nunca repete a mesma, e respeita o ajuste "Oferecer compartilhar" e o "não perguntar mais". */
var Ofertas = (function(){
  var fila = [], aberta = false, K_MODO = "cf_of_modo", K_NAO = "cf_of_nao", K_VISTO = "cf_of_visto";
  var TIPOS = { pescaria: "Pescaria salva", peixe: "Peixe novo na coleção", recorde: "Recorde quebrado", album: "Conquistas do álbum", desafio: "Desafio da semana", meta: "Metas cumpridas", data: "Datas especiais", alerta: "Alerta do mar", radio: "Conquistas da rádio", app: "Seu número e atualizações do app" };
  function lsJ(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }catch(e){ return d; } }
  function lsS(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function modo(){ try{ return localStorage.getItem(K_MODO) || "sempre"; }catch(e){ return "sempre"; } }
  function nao(){ var o = lsJ(K_NAO, {}); return o && typeof o === "object" ? o : {}; }
  function jaVisto(ch){ return !!lsJ(K_VISTO, {})[ch]; }
  function marcar(ch){ var o = lsJ(K_VISTO, {}), lim = Date.now() - 400 * 864e5; Object.keys(o).forEach(function(k){ if(o[k] < lim) delete o[k]; }); o[ch] = Date.now(); lsS(K_VISTO, o); }
  function permitido(o){ var m = modo(); if(m === "nunca") return false; if(m === "grandes" && !o.grande) return false; return !nao()[o.k]; }
  /* devolve false quando não vai mostrar (quem chamou faz o aviso simples de antes) */
  function oferecer(o){
    if(!permitido(o)) return false;
    if(o.chave){ if(jaVisto(o.chave)) return true; marcar(o.chave); }
    fila.push(o); fila.sort(function(a, b){ return (b.grande ? 1 : 0) - (a.grande ? 1 : 0); });
    setTimeout(proximo, o.atraso || 60);
    return true;
  }
  function ocupado(){
    var c = document.getElementById("cfCelebra");
    return !!document.querySelector(".cfs.show,#albPack,#cqFesta,#albZoom,.st-tela,#cfConfirm.show,#cfRadioCard.show,#cfWelcome,#cfTour,#atuBox,#cfPromo.show,#cfPromoRadio.show,#cfPromoDev.show") || !!(c && c.classList.contains("show"));
  }
  function proximo(){
    if(aberta || !fila.length) return;
    if(ocupado()){ clearTimeout(proximo.t); proximo.t = setTimeout(proximo, 1200); return; }
    mostrar(fila.shift());
  }
  function medalhaSvg(ic, cor){
    cor = cor || "#f2c45a";
    return "<span class='of-med'><svg viewBox='0 0 120 140' aria-hidden='true'><path d='M38 4h16l14 40H52zM82 4H66L52 44h16z' fill='#c0392b'/><path d='M44 4h6l12 40h-6zM76 4h-6L58 44h6z' fill='#e74c3c'/>" +
      "<circle cx='60' cy='86' r='46' fill='" + cor + "' stroke='rgba(0,0,0,.25)' stroke-width='4'/><circle cx='60' cy='86' r='36' fill='none' stroke='rgba(255,255,255,.55)' stroke-width='3' stroke-dasharray='4 5'/></svg>" + I(ic || "trophy") + "</span>";
  }
  function mostrar(o){
    aberta = true;
    var d = document.createElement("div"); d.id = "ofFesta"; d.className = "cq-festa of-festa";
    var bts = (o.bts || []).map(function(b, i){ return "<button class='btn" + (i ? " btn-outline" : "") + "' data-of='" + i + "'>" + I(b.ic || "share", "i-xs") + esc(b.t) + "</button>"; }).join("");
    d.innerHTML = "<div class='cq-fbox of-box' role='dialog' aria-label='" + esc(o.tit) + "'><div class='cq-raios'></div><div class='of-arte'>" + (o.arte || medalhaSvg(o.ic, o.cor)) + "</div>" +
      (o.sub ? "<small>" + esc(o.sub) + "</small>" : "") + "<b>" + esc(o.tit) + "</b>" + (o.txt ? "<p>" + esc(o.txt) + "</p>" : "") +
      "<div class='of-bts'>" + bts + "<button class='btn btn-ghost' data-of='x'>Depois</button></div>" +
      "<button class='of-nao' data-of='nao'>Não perguntar mais sobre " + esc((TIPOS[o.k] || "isso").toLowerCase()) + "</button>" +
      "<button class='cq-fx' data-of='x' aria-label='Fechar'>" + I("close") + "</button></div>";
    document.body.appendChild(d); haptic(o.grande ? 80 : 40);
    d.addEventListener("click", function(ev){
      var b = ev.target.closest("[data-of]"); if(!b && ev.target !== d) return;
      var a = b ? b.getAttribute("data-of") : "x";
      fechar();
      if(a === "nao"){ var n = nao(); n[o.k] = 1; lsS(K_NAO, n); toast("Certo, não pergunto mais. Dá para mudar em Ajustes.", "DESFAZER", function(){ var m = nao(); delete m[o.k]; lsS(K_NAO, m); }); return; }
      if(a !== "x"){ var bt = o.bts[+a]; if(bt && bt.f) setTimeout(bt.f, 200); }
    });
    function fechar(){ if(d.parentNode) d.parentNode.removeChild(d); aberta = false; setTimeout(proximo, 700); }
  }
  function post(t, op){ return function(){ try{ CF.stories.abrir(t, op || {}); }catch(e){} }; }
  function podeM(t){ try{ return !!CF.stories.M[t].pode(); }catch(e){ return false; } }

  /* ---------- pescaria salva (item 15 e 16) ---------- */
  function pescaria(r, novosPx, arte){
    var tem = totalPeixes(r) > 0; if(!tem) return false;
    var bts = [];
    if(novosPx && novosPx.length){
      var p = CFPeixes.porId[novosPx[0]];
      bts.push({ t: "Compartilhar a figurinha nova", ic: "medal", f: post("figurinha", { pid: p.id }) });
      bts.push({ t: "Postar o troféu", ic: "trophy", f: post("trofeu", { rid: r.id }) });
      return oferecer({ k: "peixe", grande: true, chave: "px:" + r.id, arte: arte, sub: novosPx.length > 1 ? "Peixes novos na coleção" : "Peixe novo na coleção", tit: novosPx.length > 1 ? novosPx.length + " espécies novas!" : p.nome + "!", txt: "Mostre a figurinha nova para a turma.", bts: bts });
    }
    var n = totalPeixes(r);
    bts.push({ t: "Postar o troféu", ic: "trophy", f: post("trofeu", { rid: r.id }) });
    if((r.capturas || []).length > 1) bts.push({ t: "Pescaria em carrossel", ic: "layers", f: post("pescaria", { rid: r.id, carr: "1" }) });
    else bts.push({ t: "Post da pescaria", ic: "image", f: post("pescaria", { rid: r.id }) });
    return oferecer({ k: "pescaria", chave: "pe:" + r.id, arte: arte, sub: "Pescaria salva", tit: n + (n > 1 ? " peixes no diário!" : " peixe no diário!"), txt: "Quer postar agora? Fica pronto em segundos.", bts: bts });
  }

  /* ---------- depois de salvar: recorde, desafio da semana, página do álbum (itens 17 e 18) ---------- */
  function maiores(excluir){ var R = {}; listRegs().forEach(function(r){ if(r.id === excluir) return; (r.capturas || []).forEach(function(c){ var p = pidDe(c), v = +c.peso || 0; if(p && v && (!R[p] || v > R[p])) R[p] = v; }); }); return R; }
  function antesDeSalvar(r){ try{ return { rec: maiores(r.id), des: desafioAtual().feito, pg: paginasCompletas() }; }catch(e){ return null; } }
  function paginasCompletas(){ try{ return CF.album.dados().completas.map(function(p){ return p.n; }); }catch(e){ return []; } }
  function depoisDeSalvar(r, A){
    if(!A) return;
    setTimeout(function(){
      try{
        var melhor = null;
        (r.capturas || []).forEach(function(c){ var p = pidDe(c), v = +c.peso || 0; if(p && v && A.rec[p] && v > A.rec[p] && (!melhor || v / A.rec[p] > melhor.x)) melhor = { p: p, v: v, a: A.rec[p], x: v / A.rec[p] }; });
        if(melhor){ var P = CFPeixes.porId[melhor.p]; oferecer({ k: "recorde", grande: true, chave: "rec:" + r.id + ":" + melhor.p, ic: "medal", sub: "Recorde quebrado", tit: P.nome + " de " + fmtKg(melhor.v), txt: "O maior até hoje era de " + fmtKg(melhor.a) + ".", bts: [{ t: "Postar o recorde", ic: "medal", f: post("recorde") }, { t: "Postar o troféu", ic: "trophy", f: post("trofeu", { rid: r.id }) }] }); }
      }catch(e){}
      try{ var ds = desafioAtual(); if(ds.feito && !A.des) oferecer({ k: "desafio", chave: "des:" + ds.chave, ic: "flag", cor: "#43c5b0", sub: "Desafio da semana", tit: ds.d.t || "Desafio cumprido!", txt: "Cumprido! Conte para a turma.", bts: [{ t: "Postar a pescaria", ic: "trophy", f: post("trofeu", { rid: r.id }) }].concat(podeM("duelo") ? [{ t: "Duelo da dupla", ic: "users", f: post("duelo") }] : []) }); }catch(e){}
      try{ var pg = paginasCompletas(); pg.forEach(function(n){ if(A.pg.indexOf(n) >= 0) return; var ix = CF.album.paginas().map(function(p){ return p.n; }).indexOf(n); oferecer({ k: "album", grande: true, chave: "pg:" + n, ic: "book", sub: "Página do álbum completa", tit: n, txt: "Todas as figurinhas desta página coladas.", bts: [{ t: "Postar a página", ic: "book", f: post("album", { pg: ix }) }] }); }); }catch(e){}
    }, 600);
  }
  function fmtKg(v){ v = +v; return v >= 1 ? String(Math.round(v * 100) / 100).replace(".", ",") + " kg" : Math.round(v * 1000) + " g"; }
  /* conquistas do álbum (nível, selo, grupo, desafio): mesmo visual da medalha de lugar */
  function album(l){
    if(!l || !l.length) return false;
    var x = l[0], ic = x.k === "nivel" ? "star" : x.k === "desafio" ? "flag" : x.k === "unica" ? "sparkle" : "medal";
    return oferecer({ k: "album", grande: x.k === "nivel" || x.k === "grupo", chave: "alb:" + x.k + ":" + (x.id || x.n), ic: ic, sub: x.k === "nivel" ? "Novo nível" : x.k === "grupo" ? "Grupo completo" : x.k === "desafio" ? "Desafio do álbum" : x.k === "unica" ? "Figurinha única" : "Selo novo", tit: x.n || x.txt, txt: l.length > 1 ? "E mais " + (l.length - 1) + (l.length > 2 ? " conquistas" : " conquista") + " no álbum." : x.txt,
      bts: [{ t: x.k === "nivel" ? "Postar a carteirinha" : "Postar a conquista", ic: "share", f: post(x.k === "nivel" ? "carteira" : x.k === "unica" ? "figurinha" : "conquista", x.post) }] });
  }
  function meta(m, titulo){ return oferecer({ k: "meta", chave: "meta:" + m.id, ic: "flag", cor: "#43c5b0", sub: "Meta cumprida", tit: titulo, txt: "Bora mostrar?", bts: [podeM("mes") ? { t: "Postar o resumo do mês", ic: "calendar", f: post("mes") } : { t: "Postar a coleção", ic: "fish", f: post("colecao") }] }); }

  /* ---------- datas especiais e alerta (itens 19 e 20), olhado quando a tela Hoje abre ---------- */
  var ultChec = 0;
  function checarDia(){
    if(Date.now() - ultChec < 60000) return; ultChec = Date.now();
    setTimeout(function(){
      var h = new Date(), iso = h.getFullYear() + "-" + ("0" + (h.getMonth() + 1)).slice(-2) + "-" + ("0" + h.getDate()).slice(-2);
      try{ if(podeM("alerta")) oferecer({ k: "alerta", grande: true, chave: "alerta:" + iso, ic: "alert", cor: "#e8833a", sub: "Alerta do mar", tit: "Raio, ressaca ou vento forte hoje", txt: "Avise quem vai pescar.", bts: [{ t: "Avisar a turma", ic: "chat", f: function(){ CF.stories.abrir("alerta", {}, "wa"); } }, { t: "Postar no story", ic: "camera", f: post("alerta") }] }); }catch(e){}
      try{ var an = CF.album.aniversario(); if(an && an.hoje && podeM("aniver")) oferecer({ k: "data", grande: true, chave: "aniv:" + h.getFullYear(), ic: "calendar", sub: "Aniversário de pesca", tit: (an.anos || 1) + (an.anos > 1 ? " anos" : " ano") + " de Pesca CF", txt: "Tudo o que vocês pescaram num post.", bts: [{ t: "Postar o aniversário", ic: "star", f: post("aniver") }] }); }catch(e){}
      try{ var lb = lembrancasDe(h).filter(function(r){ return totalPeixes(r) > 0; }); if(lb.length){ var r0 = lb[0], na = h.getFullYear() - (+r0.data.slice(0, 4)); oferecer({ k: "data", chave: "lemb:" + iso, ic: "clock", sub: "Neste dia", tit: "Há " + na + (na > 1 ? " anos" : " ano"), txt: totalPeixes(r0) + (totalPeixes(r0) > 1 ? " peixes" : " peixe") + " nesse dia. Que tal relembrar?", bts: [{ t: "Postar aquela pescaria", ic: "trophy", f: post("trofeu", { rid: r0.id }) }] }); } }catch(e){}
      try{ var ult = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate(); if(h.getDate() >= ult - 1 && podeM("mes")) oferecer({ k: "data", chave: "mes:" + iso.slice(0, 7), ic: "calendar", sub: "Fim do mês", tit: "Resumo do mês", txt: "Os peixes do mês num carrossel.", bts: [{ t: "Postar o resumo", ic: "layers", f: post("mes") }] }); }catch(e){}
      try{ if(h.getMonth() === 11 && h.getDate() >= 28 && podeM("ano")) oferecer({ k: "data", grande: true, chave: "ano:" + h.getFullYear(), ic: "star", sub: "Fim do ano", tit: "O ano de " + h.getFullYear() + " na pesca", txt: "Retrospectiva em carrossel.", bts: [{ t: "Postar a retrospectiva", ic: "layers", f: post("ano") }] }); }catch(e){}
    }, 2500);
  }

  /* ---------- Ajustes (item 21) ---------- */
  function ajustesHtml(){
    var m = modo(), n = nao(), off = Object.keys(n).filter(function(k){ return TIPOS[k]; });
    return "<div class='set-row'><div>Oferecer compartilhar<small>Depois de pescar, quebrar recorde, ganhar conquista e em datas especiais.</small></div></div>" +
      "<div class='pchips' style='margin:0 0 8px'>" + [["sempre", "Sempre"], ["grandes", "Só nas grandes"], ["nunca", "Nunca"]].map(function(x){ return "<button class='pchip" + (m === x[0] ? " on" : "") + "' data-ofm='" + x[0] + "'>" + x[1] + "</button>"; }).join("") + "</div>" +
      (off.length ? "<div class='note' style='font-style:normal;font-size:11px;margin:4px 0'>Sem perguntar: " + off.map(function(k){ return esc(TIPOS[k]); }).join(", ") + "</div><button class='btn sm btn-outline' data-ofr='1'>" + I("sync", "i-xs") + "Perguntar de novo sobre tudo</button>" : "");
  }
  function renderAjustes(){ var el = $("ofAjustes"); if(el) el.innerHTML = ajustesHtml(); }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("[data-ofm],[data-ofr]"); if(!b) return;
    if(b.hasAttribute("data-ofm")){ try{ localStorage.setItem(K_MODO, b.getAttribute("data-ofm")); }catch(er){} haptic(6); }
    else { lsS(K_NAO, {}); toast("Pronto: o app volta a perguntar."); }
    renderAjustes();
  });
  return { oferecer: oferecer, pescaria: pescaria, antesDeSalvar: antesDeSalvar, depoisDeSalvar: depoisDeSalvar, album: album, meta: meta, checarDia: checarDia, renderAjustes: renderAjustes, permitido: permitido, modo: modo, medalhaSvg: medalhaSvg, _fila: function(){ return fila; } };
})();
CF.ofertas = Ofertas;
