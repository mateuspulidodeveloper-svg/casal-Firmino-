var LuaMapa = (function(){
  var RAD = Math.PI / 180, DIA = 86400000, J1970 = 2440588, J2000 = 2451545, OBL = RAD * 23.4397;
  function dias(t){ return t / DIA - 0.5 + J1970 - J2000; }
  function ra(l, b){ return Math.atan2(Math.sin(l) * Math.cos(OBL) - Math.tan(b) * Math.sin(OBL), Math.cos(l)); }
  function dec(l, b){ return Math.asin(Math.sin(b) * Math.cos(OBL) + Math.cos(b) * Math.sin(OBL) * Math.sin(l)); }
  function posLua(t, la, lo){
    var d = dias(t), L = RAD * (218.316 + 13.176396 * d), M = RAD * (134.963 + 13.064993 * d), F = RAD * (93.272 + 13.229350 * d);
    var l = L + RAD * 6.289 * Math.sin(M), b = RAD * 5.128 * Math.sin(F), dist = 385001 - 20905 * Math.cos(M);
    var a = ra(l, b), de = dec(l, b), lw = RAD * -lo, phi = RAD * la;
    var H = RAD * (280.16 + 360.9856235 * d) - lw - a;
    var h = Math.asin(Math.sin(phi) * Math.sin(de) + Math.cos(phi) * Math.cos(de) * Math.cos(H));
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(de) * Math.cos(phi));
    var hr = Math.max(h, 0), refr = 0.0002967 / Math.tan(hr + 0.00312536 / (hr + 0.08901179));
    return { alt: (h + refr) / RAD, az: (az / RAD + 180 + 360) % 360, dist: dist, ra: a, dec: de, H: H, phi: phi };
  }
  /* para onde aponta o lado iluminado, como se vê no céu olhando para a Lua (graus, horário, a partir de "para cima") */
  function limbo(t, la, lo){
    var x = posLua(t, la, lo), d = dias(t);
    var g = RAD * (357.5291 + 0.98560028 * d), ls = g + RAD * (1.9148 * Math.sin(g) + 0.02 * Math.sin(2 * g) + 0.0003 * Math.sin(3 * g)) + RAD * 102.9372 + Math.PI;
    var as = ra(ls, 0), ds = dec(ls, 0);
    var chi = Math.atan2(Math.cos(ds) * Math.sin(as - x.ra), Math.sin(ds) * Math.cos(x.dec) - Math.cos(ds) * Math.sin(x.dec) * Math.cos(as - x.ra));
    var q = Math.atan2(Math.sin(x.H), Math.tan(x.phi) * Math.cos(x.dec) - Math.sin(x.dec) * Math.cos(x.H));
    return -(chi - q) / RAD;
  }

  /* bússola: o círculo da Lua gira com o celular */
  var BUS = { on: false, h: null, sx: 0, sy: 0, t: 0, nativo: false, ouv: null, inst: [] };
  try{ BUS.on = localStorage.getItem("cf_lua_bus") !== "0"; }catch(e){}
  function rumo(){ return BUS.on && BUS.h !== null && Date.now() - BUS.t < 4000 ? BUS.h : null; }
  function novoRumo(h){
    var a = h * RAD, k = BUS.h === null ? 1 : 0.35;
    BUS.sx = BUS.sx * (1 - k) + Math.sin(a) * k; BUS.sy = BUS.sy * (1 - k) + Math.cos(a) * k;
    BUS.h = (Math.atan2(BUS.sx, BUS.sy) / RAD + 360) % 360; BUS.t = Date.now();
    if(!BUS.raf) BUS.raf = requestAnimationFrame(function(){ BUS.raf = 0; BUS.inst.forEach(function(I){ if(I.on) I.desenhar(); }); if(CF.mapaGira) CF.mapaGira.rumo(BUS.h); });
  }
  CF.bussola = function(h, acc){ BUS.nativo = true; if(BUS.on && typeof h === "number" && isFinite(h)) novoRumo(h); };
  CF.bussolaErro = function(){ BUS.nativo = false; ligarWeb(); };
  function ligarWeb(){
    if(BUS.ouv) return;
    BUS.ouv = function(e){
      var h = null;
      if(typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
      else if(e.absolute && typeof e.alpha === "number") h = (360 - e.alpha + ((screen.orientation && screen.orientation.angle) || window.orientation || 0)) % 360;
      if(h !== null && !BUS.nativo) novoRumo(h);
    };
    window.addEventListener("deviceorientationabsolute", BUS.ouv);
    window.addEventListener("deviceorientation", BUS.ouv);
  }
  function busIniciar(){
    var A = window.CFApp;
    if(A && A.bussolaIniciar){ try{ A.bussolaIniciar(); }catch(e){ ligarWeb(); } }
    else ligarWeb();
    setTimeout(function(){ if(BUS.on && BUS.h === null) ligarWeb(); }, 1500);
  }
  function busParar(){
    var A = window.CFApp; try{ if(A && A.bussolaParar) A.bussolaParar(); }catch(e){}
    if(BUS.ouv){ window.removeEventListener("deviceorientationabsolute", BUS.ouv); window.removeEventListener("deviceorientation", BUS.ouv); BUS.ouv = null; }
    BUS.h = null; if(CF.mapaGira) CF.mapaGira.rumo(null);
  }
  function busPrecisa(){ return BUS.on && !document.hidden && (BUS.inst.some(function(I){ return I.on && !I.op.peq; }) || !!(CF.mapaGira && CF.mapaGira.quer())); }
  function busRedesenhar(){ BUS.inst.forEach(function(I){ if(I.on) I.desenhar(); }); }
  CF.bus = { on: function(){ return BUS.on; }, h: function(){ return BUS.h; }, rumo: rumo, atualizar: function(){ busAtualizar(); },
    set: function(v){ BUS.on = !!v; try{ localStorage.setItem("cf_lua_bus", BUS.on ? "1" : "0"); }catch(e){} busAtualizar(); busRedesenhar(); if(CF.mapaGira) CF.mapaGira.estado(); } };
  function busAtualizar(){ if(busPrecisa()){ if(!BUS.ativo){ BUS.ativo = true; busIniciar(); } } else if(BUS.ativo){ BUS.ativo = false; busParar(); } }
  document.addEventListener("visibilitychange", function(){ busAtualizar(); });
  function fase(t){ var f = ((t - Date.UTC(2000, 0, 6, 18, 14)) / DIA / 29.530588853) % 1; return f < 0 ? f + 1 : f; }
  var H0 = 0.13;
  function passagem(t, la, lo){
    var passo = 6 * 60000, agora = posLua(t, la, lo), acima = agora.alt > H0;
    var nasce = null, poe = null, x, k;
    if(acima){
      for(k = t; k > t - 20 * 3600000; k -= passo){ x = posLua(k, la, lo); if(x.alt <= H0){ nasce = k; break; } }
      for(k = t; k < t + 20 * 3600000; k += passo){ x = posLua(k, la, lo); if(x.alt <= H0){ poe = k; break; } }
    }else{
      for(k = t; k < t + 28 * 3600000; k += passo){ x = posLua(k, la, lo); if(x.alt > H0){ nasce = k; break; } }
      if(nasce) for(k = nasce + passo; k < nasce + 20 * 3600000; k += passo){ x = posLua(k, la, lo); if(x.alt <= H0){ poe = k; break; } }
    }
    return { acima: acima, agora: agora, nasce: nasce, poe: poe };
  }
  function p2(n){ return String(n).padStart(2, "0"); }
  function hm(t){ var d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  function rosa(g){ return ["N", "NE", "L", "SE", "S", "SO", "O", "NO"][Math.round(((g % 360) + 360) % 360 / 45) % 8]; }
  function fasePath(r, f){
    var c = Math.cos(2 * Math.PI * f), rx = Math.abs(c) * r;
    return "M0," + (-r) + "A" + r + "," + r + " 0 0 1 0," + r + "A" + rx.toFixed(2) + "," + r + " 0 0 " + (c > 0 ? 0 : 1) + " 0," + (-r) + "Z";
  }
  function nomeFase(f){ return f < 0.03 || f > 0.97 ? "Lua nova" : f < 0.22 ? "Lua crescente" : f < 0.28 ? "Quarto crescente" : f < 0.47 ? "Crescente gibosa" : f < 0.53 ? "Lua cheia" : f < 0.72 ? "Minguante gibosa" : f < 0.78 ? "Quarto minguante" : "Lua minguante"; }

  function Inst(op){
    var I = { op: op, map: null, svg: null, on: false };
    BUS.inst.push(I);
    I.prender = function(m){
      if(I.map === m) return; I.map = m;
      var el = m.getContainer(), s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      s.setAttribute("class", "lua-svg" + (op.peq ? " peq" : "")); el.appendChild(s); I.svg = s;
      ["mousedown", "touchstart", "pointerdown", "dblclick", "click"].forEach(function(ev){ s.addEventListener(ev, function(e){ if(e.target.closest && e.target.closest(".lua-g")){ e.stopPropagation(); if(ev === "click" && CF.luaEspaco) CF.luaEspaco.abrir(); } }, { passive: true }); });
      m.on("resize", function(){ I.desenhar(); });
    };
    I.mostrar = function(v){ var mud = I.on !== v; I.on = v; if(I.svg) I.svg.style.display = v ? "" : "none"; if(I.btn) I.btn.style.display = v ? "" : "none"; if(v) I.desenhar(); if(mud) busAtualizar(); };
    I.desenhar = function(){
      if(!I.on || !I.svg || !I.map) return;
      var el = I.map.getContainer(), w = el.clientWidth, h = el.clientHeight; if(!w || !h) return;
      var topo = op.topo ? op.topo() : 0, base = op.base ? op.base() : 0, hu = h - topo - base;
      var R = Math.max(40, Math.min(w * 0.5 - (op.peq ? 16 : 34), hu * 0.5 - (op.peq ? 14 : 30))), cx = w / 2, cy = topo + hu / 2;
      var pl = { lat: -23.45, lon: -45.07 }; try{ pl = CFPrev.place(); }catch(e){}
      var t = CF.marVivo ? CF.marVivo.tempo() : Date.now(), P = passagem(t, pl.lat, pl.lon), f = fase(t), sul = pl.lat < 0;
      var rb = op.peq ? null : rumo(), gira = rb === null ? 0 : rb;
      var pt = function(alt, az){ var d = R * (90 - Math.max(0, alt)) / 90; return [cx + d * Math.sin((az - gira) * RAD), cy - d * Math.cos((az - gira) * RAD)]; };
      var o = "<defs><radialGradient id='luaBrilho" + (op.peq ? "P" : "G") + "'><stop offset='0' stop-color='#fff6d8' stop-opacity='.55'/><stop offset='.45' stop-color='#cfe0ff' stop-opacity='.18'/><stop offset='1' stop-color='#cfe0ff' stop-opacity='0'/></radialGradient></defs>";
      o += "<circle class='lua-aro' cx='" + cx + "' cy='" + cy + "' r='" + R + "'/>";
      [["N", 0], ["L", 90], ["S", 180], ["O", 270]].forEach(function(c){ var p = [cx + (R + (op.peq ? 8 : 11)) * Math.sin((c[1] - gira) * RAD), cy - (R + (op.peq ? 8 : 11)) * Math.cos((c[1] - gira) * RAD)]; o += "<text class='lua-card' x='" + p[0].toFixed(1) + "' y='" + (p[1] + 3).toFixed(1) + "'>" + c[0] + "</text>"; });
      if(P.nasce && P.poe){
        var pts = [], feitos = [], passo = Math.max(5 * 60000, (P.poe - P.nasce) / 80);
        for(var k = P.nasce; k <= P.poe + 1; k += passo){ var x = posLua(k, pl.lat, pl.lon), q = pt(x.alt, x.az); pts.push(q[0].toFixed(1) + "," + q[1].toFixed(1)); if(k <= t) feitos.push(q[0].toFixed(1) + "," + q[1].toFixed(1)); }
        o += "<polyline class='lua-cam0' points='" + pts.join(" ") + "'/><polyline class='lua-cam' points='" + pts.join(" ") + "'/>";
        if(P.acima && feitos.length > 1) o += "<polyline class='lua-feito' points='" + feitos.join(" ") + "'/>";
        var pn = posLua(P.nasce, pl.lat, pl.lon), pp = posLua(P.poe, pl.lat, pl.lon), qn = pt(0, pn.az), qp = pt(0, pp.az);
        o += marco(qn, op.peq) + marco(qp, op.peq);
        if(!op.peq){
          var lg = "nasce " + hm(P.nasce) + " (" + rosa(pn.az) + ")  ·  se põe " + hm(P.poe) + " (" + rosa(pp.az) + ")", ly = cy + R * 0.78, lw = lg.length * 5.5 + 18;
          o += "<g class='lua-rot leg'><rect x='" + (cx - lw / 2) + "' y='" + (ly - 11) + "' width='" + lw + "' height='17' rx='8.5'/><text x='" + cx + "' y='" + (ly + 1.5) + "'>" + lg + "</text></g>";
        }
      }
      var rL = op.peq ? 7 : 10, lua = P.agora, ql = P.acima ? pt(lua.alt, lua.az) : pt(0, P.nasce ? posLua(P.nasce, pl.lat, pl.lon).az : lua.az);
      /* lado iluminado na direção real do Sol, como você vê a Lua no céu (para cima = alto do céu) */
      var giroLuz = limbo(t, pl.lat, pl.lon) - 90, fv = f <= 0.5 ? f : 1 - f;
      o += "<g class='lua-g" + (P.acima ? "" : " baixo") + "' transform='translate(" + ql[0].toFixed(1) + "," + ql[1].toFixed(1) + ")'>" +
        "<circle class='lua-toq' r='" + (rL * 2.6) + "'/><circle r='" + (rL * 3.2) + "' fill='url(#luaBrilho" + (op.peq ? "P" : "G") + ")'/>" +
        "<circle class='lua-esc' r='" + rL + "'/>" +
        "<path class='lua-luz' d='" + fasePath(rL, fv) + "' transform='rotate(" + giroLuz.toFixed(1) + ")'/>" +
        "<circle class='lua-borda' r='" + rL + "'/></g>";
      var ilum = Math.round((1 - Math.cos(2 * Math.PI * f)) / 2 * 100);
      var txt = P.acima ? nomeFase(f) + " " + ilum + "% · " + Math.round(lua.alt) + "° de altura" : nomeFase(f) + " · abaixo do horizonte";
      if(!op.peq || P.acima){
        var ty = ql[1] + (ql[1] > cy ? -(rL + 12) : rL + 18);
        if(op.peq) txt = P.acima ? ilum + "% · " + Math.round(lua.alt) + "°" : "";
        var meia = txt.length * (op.peq ? 2.5 : 2.85) + 11, tx = Math.max(meia, Math.min(w - meia, ql[0]));
        if(txt) o += "<g class='lua-rot'><rect x='" + (tx - txt.length * (op.peq ? 2.5 : 2.85) - 7) + "' y='" + (ty - (op.peq ? 10 : 12)) + "' width='" + (txt.length * (op.peq ? 5 : 5.7) + 14) + "' height='" + (op.peq ? 15 : 18) + "' rx='" + (op.peq ? 7.5 : 9) + "'/><text x='" + tx + "' y='" + (ty + (op.peq ? 1 : 1)) + "'>" + txt + "</text></g>";
      }
      if(rb !== null){
        o += "<path class='lua-frente' d='M" + cx + " " + (cy - R - 24) + " l-7 11 h14z'/>";
        if(P.acima){ var rel = ((lua.az - rb + 540) % 360) - 180, dica = Math.abs(rel) <= 12 ? "A Lua está à sua frente" : "Vire " + Math.round(Math.abs(rel)) + "° à " + (rel > 0 ? "direita" : "esquerda");
          o += "<g class='lua-rot leg'><rect x='" + (cx - dica.length * 3 - 9) + "' y='" + (cy - R * 0.78 - 12) + "' width='" + (dica.length * 6 + 18) + "' height='18' rx='9'/><text x='" + cx + "' y='" + (cy - R * 0.78 + 1.5) + "'>" + dica + "</text></g>"; }
      }
      if(!op.peq) botao(topo);
      I.svg.setAttribute("width", w); I.svg.setAttribute("height", h); I.svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      I.svg.innerHTML = o;
    };
    function botao(topo){
      if(!I.btn){
        var b = document.createElement("button"); b.className = "lua-bus"; b.type = "button";
        I.map.getContainer().appendChild(b); I.btn = b;
        ["mousedown", "touchstart", "pointerdown", "dblclick"].forEach(function(ev){ b.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
        b.addEventListener("click", function(e){
          e.stopPropagation(); haptic(8); CF.bus.set(!BUS.on);
          toast(BUS.on ? "Bússola ligada: segure o celular deitado e gire. O mapa, a Lua e os pontos giram juntos." : "Bússola desligada: norte para cima.");
        });
      }
      var r = rumo();
      I.btn.classList.toggle("on", BUS.on);
      I.btn.style.top = (topo + 8) + "px";
      I.btn.innerHTML = "<svg viewBox='0 0 24 24'><circle cx='12' cy='12' r='9'/><path d='M12 5l3 7h-6z' class='n'/><path d='M12 19l-3-7h6z'/></svg><span>" + (BUS.on ? (r === null ? "Bússola…" : "Bússola " + Math.round(r) + "°") : "Bússola") + "</span>";
    }
    return I;
  }
  function marco(q, peq){ return "<circle class='lua-mk' cx='" + q[0].toFixed(1) + "' cy='" + q[1].toFixed(1) + "' r='" + (peq ? 2.5 : 4) + "'/>"; }

  var G = null, C = null;
  function ligada(){ try{ return localStorage.getItem("cf_lua_mapa") !== "0"; }catch(e){ return true; } }
  function atualizarGrande(){
    if(!G) return;
    var bar = document.querySelector("#mvBar.on, #atBar.on");
    G.mostrar(!!bar && ligada());
  }
  function wire(){
    var mv = CF.marVivo; if(!mv) return;
    var MC = CF.mapaMais && CF.mapaMais._M ? CF.mapaMais._M() : null;
    G = Inst({ topo: function(){ var b = document.querySelector("#mvBar.on, #atBar.on"); return b ? b.offsetTop + b.offsetHeight + 6 : 0; }, base: function(){ return 40; } });
    C = Inst({ peq: true });
    var tenta = function(){
      if(MC && MC.map && !G.map) G.prender(MC.map);
      var cs = mv.CS; if(cs && cs.mapa && !C.map){ C.prender(cs.mapa); }
      if(C.map) C.mostrar(ligada());
      atualizarGrande();
    };
    mv.ouvir(function(){ tenta(); G.desenhar(); C.desenhar(); });
    var obs = new MutationObserver(function(){ tenta(); });
    ["mvBar", "atBar"].forEach(function(id){ var e = $(id); if(e) obs.observe(e, { attributes: true, attributeFilter: ["class"] }); });
    document.addEventListener("cf:aba", function(){ setTimeout(tenta, 400); });
    setInterval(function(){ tenta(); if(G.on) G.desenhar(); if(C.on) C.desenhar(); }, 60000);
    setTimeout(tenta, 1500);
    var menu = $("mapLayMenu");
    if(menu){
      var ult = menu.querySelector("[data-lay='baixar']"), b = document.createElement("button");
      b.setAttribute("data-lua", "1"); b.innerHTML = I("moon") + "<span>Lua no mapa (com o horário)</span><i class='mm-sw" + (ligada() ? " on" : "") + "' id='luaSw'></i>";
      menu.insertBefore(b, ult);
      menu.addEventListener("click", function(e){
        if(!e.target.closest("[data-lua]")) return; e.stopPropagation();
        try{ localStorage.setItem("cf_lua_mapa", ligada() ? "0" : "1"); }catch(er){}
        $("luaSw").classList.toggle("on", ligada()); tenta(); if(C.map) C.mostrar(ligada());
      }, true);
    }
  }
  function espaco(t, lo){
    var d = dias(t), L = RAD * (218.316 + 13.176396 * d), M = RAD * (134.963 + 13.064993 * d), F = RAD * (93.272 + 13.229350 * d);
    var lm = L + RAD * 6.289 * Math.sin(M), bm = RAD * 5.128 * Math.sin(F), dist = 385001 - 20905 * Math.cos(M);
    var g = RAD * (357.5291 + 0.98560028 * d), ls = g + RAD * (1.9148 * Math.sin(g) + 0.02 * Math.sin(2 * g) + 0.0003 * Math.sin(3 * g)) + RAD * 102.9372 + Math.PI;
    var st = RAD * (280.16 + 360.9856235 * d) + RAD * lo;
    var hs = st - ra(ls, 0), hm = st - ra(lm, bm);
    return { elong: lm - ls, hSol: hs, hLua: hm, dist: dist, dec: dec(lm, bm) / RAD };
  }
  return { wire: wire, posLua: posLua, limbo: limbo, bus: BUS, espaco: espaco, passagem: passagem, fase: fase, get G(){ return G; }, get C(){ return C; } };
})();
CF.luaMapa = LuaMapa;
function wireLuaMapa(){ try{ LuaMapa.wire(); }catch(e){} }
