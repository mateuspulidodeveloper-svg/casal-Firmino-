/* Mapa que gira com a bússola do celular: o mapa, os rios, as manchas e a Lua giram juntos,
   e os ícones e nomes continuam em pé. Feito aqui (sem biblioteca) para manter a licença do app. */
var Girar = (function(){
  var RAD = Math.PI / 180;
  var G = { map: null, wrap: null, a: 0, alvo: null, ativo: false, raf: 0, aviso: 0 };
  function eMapa(m){ return !!(m && m._cfGira); }
  function noMapa(){ var s = document.getElementById("screen-mapa"); return !!(s && s.classList.contains("active")) && !document.hidden; }
  function quer(){ return !!(G.map && noMapa()); }

  /* ---------- remendos no Leaflet (só valem para o mapa grande) ---------- */
  function fixo(ic){ if(ic._cfFixo === undefined) ic._cfFixo = /rotate\(/.test(ic.innerHTML || ""); return ic._cfFixo; }
  var mk = L.Marker.prototype._setPos;
  L.Marker.prototype._setPos = function(pos){
    mk.call(this, pos);
    var ic = this._icon; if(!ic || !eMapa(this._map) || fixo(ic)) return;
    ic.style.transform += " rotate(var(--cfc,0deg))";
    ic.style.transformOrigin = (-(parseFloat(ic.style.marginLeft) || 0)) + "px " + (-(parseFloat(ic.style.marginTop) || 0)) + "px";
  };
  var dv = L.DivOverlay.prototype._updatePosition;
  L.DivOverlay.prototype._updatePosition = function(){
    dv.apply(this, arguments);
    if(this instanceof L.Tooltip || !this._container || !eMapa(this._map)) return;
    this._container.style.transform += " rotate(var(--cfc,0deg))"; this._container.style.transformOrigin = "50% 100%";
  };
  var tt = L.Tooltip.prototype._setPosition;
  L.Tooltip.prototype._setPosition = function(pos){
    tt.call(this, pos);
    if(!this._container || !eMapa(this._map)) return;
    this._container.style.transform += " rotate(var(--cfc,0deg))"; this._container.style.transformOrigin = "50% 50%";
  };
  /* com o mapa girado, a tela mostra mais do que o retângulo do mapa: carrega azulejos até a diagonal */
  var tb = L.GridLayer.prototype._getTiledPixelBounds;
  L.GridLayer.prototype._getTiledPixelBounds = function(c){
    var b = tb.call(this, c); if(!eMapa(this._map) || !G.ativo) return b;
    var s = this._map.getSize(), d = Math.sqrt(s.x * s.x + s.y * s.y) / 2, k = b.getSize(), m = b.getCenter();
    var hx = k.x / 2 * d / (s.x / 2), hy = k.y / 2 * d / (s.y / 2);
    return L.bounds([m.x - hx, m.y - hy], [m.x + hx, m.y + hy]);
  };

  L.Map.addInitHook(function(){
    if(!this._container || this._container.id !== "cfMap") return;
    var m = this; m._cfGira = true; G.map = m;
    var w = document.createElement("div"); w.className = "cf-girawrap";
    m._container.insertBefore(w, m._mapPane); w.appendChild(m._mapPane); G.wrap = w;
    /* toque e pinça: converte o ponto da tela para o mapa sem giro */
    var orig = m.mouseEventToContainerPoint;
    m.mouseEventToContainerPoint = function(e){
      var p = orig.call(this, e); if(!G.a) return p;
      var s = this.getSize(), cx = s.x / 2, cy = s.y / 2, r = -G.a * RAD, x = p.x - cx, y = p.y - cy;
      return L.point(cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r));
    };
    /* arrastar: o dedo anda na tela, o mapa anda girado */
    var liga = function(){
      var d = m.dragging && m.dragging._draggable; if(!d || d._cfGira) return; d._cfGira = true;
      d.on("predrag", function(){
        if(!G.a || !d._newPos || !d._startPos) return;
        var sc = d._parentScale || { x: 1, y: 1 }, o = d._newPos.subtract(d._startPos), ox = o.x * sc.x, oy = o.y * sc.y, r = -G.a * RAD;
        d._newPos = d._startPos.add(L.point(ox * Math.cos(r) - oy * Math.sin(r), ox * Math.sin(r) + oy * Math.cos(r)));
      });
    };
    liga(); m.whenReady(liga); m.on("dragstart", liga);
    setTimeout(botao, 0);
  });

  /* ---------- aplicar o ângulo ---------- */
  function aplicar(){
    G.raf = 0; if(!G.map) return;
    var alvo = G.alvo === null ? 0 : -G.alvo, d = ((alvo - G.a + 540) % 360) - 180;
    G.a = Math.abs(d) < 0.3 ? alvo : G.a + d * 0.5; G.a = ((G.a + 540) % 360) - 180;
    var el = G.map.getContainer();
    el.style.setProperty("--cfr", G.a.toFixed(2) + "deg"); el.style.setProperty("--cfc", (-G.a).toFixed(2) + "deg");
    var n = document.querySelector("#mapBus .agulha"); if(n) n.style.transform = "rotate(" + G.a.toFixed(1) + "deg)";
    if(G.a !== alvo) G.raf = requestAnimationFrame(aplicar);
  }
  function ligarAtivo(v){
    if(G.ativo === v) return; G.ativo = v;
    L.Renderer.prototype.options.padding = v ? 0.65 : 0.1;
    if(G.map){ G.map.getContainer().classList.toggle("cf-girando", v); G.map.fire("moveend"); }
  }
  function rumo(h){
    G.alvo = (typeof h === "number" && isFinite(h) && CF.bus && CF.bus.on() && noMapa()) ? h : null;
    if(G.alvo !== null){ ligarAtivo(true); G.aviso = 0; }
    else if(!(CF.bus && CF.bus.on())) ligarAtivo(false);
    if(!G.raf) G.raf = requestAnimationFrame(aplicar);
  }
  function estado(){
    var on = !!(CF.bus && CF.bus.on()), b = document.getElementById("mapBus");
    if(b){ b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
    if(!on){ G.alvo = null; ligarAtivo(false); if(!G.raf) G.raf = requestAnimationFrame(aplicar); }
  }

  /* ---------- botão de bússola no mapa ---------- */
  function botao(){
    var fabs = document.querySelector("#screen-mapa .map-fabs"); if(!fabs || document.getElementById("mapBus")) return;
    var b = document.createElement("button"); b.className = "map-fab map-bus"; b.id = "mapBus"; b.type = "button";
    b.setAttribute("aria-label", "Girar o mapa com a bússola"); b.title = "Bússola";
    b.innerHTML = "<svg viewBox='0 0 24 24' class='agulha'><path d='M12 3l3.2 9h-6.4z' fill='#ff6b6b'/><path d='M12 21l-3.2-9h6.4z' fill='currentColor' opacity='.75'/><circle cx='12' cy='12' r='1.6' fill='#04131a'/></svg>";
    fabs.insertBefore(b, fabs.firstChild);
    b.addEventListener("click", function(){
      if(!CF.bus) return; var on = !CF.bus.on(); haptic(10); CF.bus.set(on);
      if(on){
        toast("Bússola ligada: segure o celular deitado. O mapa gira junto e o norte fica no norte de verdade.");
        clearTimeout(G.aviso); G.aviso = setTimeout(function(){ if(CF.bus.on() && G.alvo === null && noMapa()){ toast("Este celular não mandou a direção da bússola. Ela precisa do sensor magnético."); CF.bus.set(false); } }, 4000);
      }else toast("Bússola desligada: norte para cima.");
    });
    estado();
  }

  function wire(){
    botao();
    var s = document.getElementById("screen-mapa");
    if(s) new MutationObserver(function(){ if(CF.bus) CF.bus.atualizar(); if(!noMapa()){ G.alvo = null; if(!G.raf) G.raf = requestAnimationFrame(aplicar); } }).observe(s, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", function(){ if(CF.bus) CF.bus.atualizar(); });
  }
  CF.mapaGira = { quer: quer, rumo: rumo, estado: estado, angulo: function(){ return G.a; } };
  return { wire: wire };
})();
function wireGirar(){ try{ Girar.wire(); }catch(e){} }
