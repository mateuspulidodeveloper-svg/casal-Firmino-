var MarVivo = (function(){
  var GRADE = { la0: -23.66, la1: -23.24, lo0: -45.34, lo1: -44.68, nx: 9, ny: 7 };
  var CHAVE = "cf_mar_grade";
  var MODOS = {
    vento: { nome: "Vento", un: "km/h", max: 40, vel: 0.07, deTerra: true, de: true,
      cores: [[0, "#5fd6c2"], [0.3, "#a8e66a"], [0.55, "#f2d35a"], [0.8, "#ff9f43"], [1, "#ff4d6d"]] },
    ondas: { nome: "Ondas", un: "m", max: 2.5, vel: 1.1, de: true,
      cores: [[0, "#8fd3ff"], [0.3, "#43c5b0"], [0.6, "#f2d35a"], [0.85, "#ff9f43"], [1, "#ff4d6d"]] },
    corr: { nome: "Correnteza", un: "km/h", max: 1.5, vel: 1.6, de: false,
      cores: [[0, "#5a8dff"], [0.4, "#4fd2ff"], [0.75, "#b6f3ff"], [1, "#ffffff"]] }
  };
  var S = { modo: "", hora: 0, dados: null, carregando: false, setas: true, gl: null, raf: 0, mapa: null, camadaSetas: null, ultimo: 0, parado: true, desloc: null };

  function num(x){ return typeof x === "number" && isFinite(x); }
  function pontos(){
    var la = [], lo = [];
    for(var j = 0; j < GRADE.ny; j++) for(var i = 0; i < GRADE.nx; i++){
      la.push((GRADE.la1 - (GRADE.la1 - GRADE.la0) * j / (GRADE.ny - 1)).toFixed(3));
      lo.push((GRADE.lo0 + (GRADE.lo1 - GRADE.lo0) * i / (GRADE.nx - 1)).toFixed(3));
    }
    return { la: la.join(","), lo: lo.join(",") };
  }
  function baixar(url){
    return new Promise(function(ok, falha){
      var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var t = setTimeout(function(){ if(ctl) ctl.abort(); falha(new Error("tempo")); }, 25000);
      fetch(url, ctl ? { signal: ctl.signal } : {}).then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function(j){ clearTimeout(t); ok(j); }, function(e){ clearTimeout(t); falha(e); });
    });
  }
  function horaLocal(d){ var p = function(n){ return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":00"; }
  function montar(vento, mar){
    var n = GRADE.nx * GRADE.ny, v0 = Array.isArray(vento) ? vento : [vento], m0 = Array.isArray(mar) ? mar : [mar];
    var tempos = (v0[0] && v0[0].hourly && v0[0].hourly.time) || [];
    var out = { tempos: tempos, pts: [] };
    for(var k = 0; k < n; k++){
      var jj = Math.floor(k / GRADE.nx), ii = k % GRADE.nx;
      var laP = GRADE.la1 - (GRADE.la1 - GRADE.la0) * jj / (GRADE.ny - 1), loP = GRADE.lo0 + (GRADE.lo1 - GRADE.lo0) * ii / (GRADE.nx - 1);
      var mk = m0[k] || {}, perto = num(mk.latitude) && Math.abs(mk.latitude - laP) < 0.06 && Math.abs(mk.longitude - loP) < 0.06;
      var vh = (v0[k] && v0[k].hourly) || {}, mh = perto ? (mk.hourly || {}) : {};
      var idx = {}; (mh.time || []).forEach(function(t, i){ idx[t] = i; });
      var p = { vs: [], vd: [], oh: [], od: [], op: [], cs: [], cd: [] };
      tempos.forEach(function(t, i){
        var j = idx[t];
        p.vs.push(num((vh.wind_speed_10m || [])[i]) ? vh.wind_speed_10m[i] : null);
        p.vd.push(num((vh.wind_direction_10m || [])[i]) ? vh.wind_direction_10m[i] : null);
        var g = function(c){ var a = mh[c]; return j !== undefined && a && num(a[j]) ? a[j] : null; };
        p.oh.push(g("wave_height")); p.od.push(g("wave_direction")); p.op.push(g("wave_period"));
        p.cs.push(g("ocean_current_velocity")); p.cd.push(g("ocean_current_direction"));
      });
      out.pts.push(p);
    }
    return out;
  }
  function carregar(forcar){
    var c = null; try{ c = JSON.parse(localStorage.getItem(CHAVE) || "null"); }catch(e){}
    if(c && c.dados && !S.dados) S.dados = c.dados;
    if(!forcar && c && Date.now() - c.ts < 60 * 60000) return Promise.resolve(S.dados);
    if(S.carregando) return S.carregando;
    var p = pontos();
    var uV = "https://api.open-meteo.com/v1/forecast?latitude=" + p.la + "&longitude=" + p.lo + "&hourly=wind_speed_10m,wind_direction_10m&timezone=America%2FSao_Paulo&forecast_days=2";
    var uM = "https://marine-api.open-meteo.com/v1/marine?latitude=" + p.la + "&longitude=" + p.lo + "&hourly=wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction&timezone=America%2FSao_Paulo&forecast_days=2";
    S.carregando = Promise.all([baixar(uV), baixar(uM)]).then(function(r){
      S.dados = montar(r[0], r[1]);
      try{ localStorage.setItem(CHAVE, JSON.stringify({ ts: Date.now(), dados: S.dados })); }catch(e){}
      S.carregando = null; return S.dados;
    }, function(e){ S.carregando = null; if(S.dados) return S.dados; throw e; });
    return S.carregando;
  }
  function idxHora(){
    if(!S.dados) return -1;
    var agora = horaLocal(new Date()), t = S.dados.tempos, i = t.indexOf(agora);
    if(i < 0){ i = 0; for(var k = 0; k < t.length; k++) if(t[k] <= agora) i = k; }
    return Math.min(t.length - 1, i + S.hora);
  }
  function valor(p, h){
    if(S.modo === "vento") return { v: p.vs[h], d: p.vd[h] };
    if(S.modo === "ondas") return { v: p.oh[h], d: p.od[h], per: p.op[h] };
    return { v: p.cs[h], d: p.cd[h] };
  }
  function vetor(x){
    if(!x || !num(x.v) || !num(x.d)) return null;
    var para = (MODOS[S.modo].de ? x.d + 180 : x.d) * Math.PI / 180;
    return [x.v * Math.sin(para), x.v * Math.cos(para)];
  }
  function campo(){
    var h = idxHora(), M = MODOS[S.modo], nx = GRADE.nx, ny = GRADE.ny;
    var px = new Uint8Array(nx * ny * 4), lim = M.max;
    for(var j = 0; j < ny; j++) for(var i = 0; i < nx; i++){
      var k = j * nx + i, w = vetor(valor(S.dados.pts[k], h));
      var o = k * 4;
      if(w){
        px[o] = Math.max(0, Math.min(255, Math.round((w[0] / lim * 0.5 + 0.5) * 255)));
        px[o + 1] = Math.max(0, Math.min(255, Math.round((w[1] / lim * 0.5 + 0.5) * 255)));
        px[o + 2] = 255;
      }else{ px[o] = 128; px[o + 1] = 128; px[o + 2] = M.deTerra ? 255 : 0; }
      px[o + 3] = 255;
    }
    return px;
  }

  var PREC = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
  var VS_QUAD = "precision mediump float;attribute vec2 a;varying vec2 t;void main(){t=a;gl_Position=vec4(2.0*a-1.0,0.0,1.0);}";
  var FS_TELA = "precision mediump float;uniform sampler2D s;uniform float op;varying vec2 t;void main(){vec4 c=texture2D(s,t);gl_FragColor=vec4(floor(255.0*c*op)/255.0);}";
  var FS_COPIA = "precision mediump float;uniform sampler2D s;varying vec2 t;void main(){gl_FragColor=texture2D(s,t);}";
  var GEO = "uniform vec4 geo;uniform vec2 gn;" +
    "vec2 uvc(vec2 p){vec2 r=geo.xy+p*geo.zw;return r;}" +
    "vec2 ajusta(vec2 r){return r*(gn-1.0)/gn+0.5/gn;}";
  var FS_MOVE = PREC + "uniform sampler2D pt;uniform sampler2D cp;uniform vec2 res;uniform float vel;uniform float sem;uniform float troca;" + GEO +
    "varying vec2 t;const vec3 rc=vec3(12.9898,78.233,4375.85453);" +
    "float rnd(vec2 c){float x=dot(rc.xy,c);return fract(sin(x)*(rc.z+x));}" +
    "void main(){vec4 c=texture2D(pt,t);vec2 p=vec2(c.r/255.0+c.b,c.g/255.0+c.a);" +
    "vec2 r=uvc(p);float fora=step(r.x,0.0)+step(1.0,r.x)+step(r.y,0.0)+step(1.0,r.y);" +
    "vec4 f=texture2D(cp,ajusta(clamp(r,0.0,1.0)));vec2 w=(f.rg-0.5)*2.0;" +
    "p+=vec2(w.x,-w.y)*vel/res;" +
    "vec2 sd=(p+t)*sem;float cai=step(1.0-troca-length(w)*troca*2.0,rnd(sd));" +
    "cai=max(cai,step(0.5,fora));cai=max(cai,step(f.b,0.5));cai=max(cai,step(1.0,p.x)+step(p.x,0.0)+step(1.0,p.y)+step(p.y,0.0));" +
    "vec2 nv=vec2(rnd(sd+1.3),rnd(sd+2.1));p=mix(p,nv,min(cai,1.0));p=clamp(p,0.0,0.99999);" +
    "gl_FragColor=vec4(fract(p*255.0),floor(p*255.0)/255.0);}";
  var VS_PONTO = "precision highp float;attribute float i;uniform sampler2D pt;uniform float pr;uniform float tam;varying vec2 v;" +
    "void main(){vec4 c=texture2D(pt,vec2((mod(i,pr)+0.5)/pr,(floor(i/pr)+0.5)/pr));v=vec2(c.r/255.0+c.b,c.g/255.0+c.a);" +
    "gl_PointSize=tam;gl_Position=vec4(2.0*v.x-1.0,1.0-2.0*v.y,0.0,1.0);}";
  var FS_PONTO = "precision mediump float;uniform sampler2D cp;uniform sampler2D rampa;" + GEO + "varying vec2 v;" +
    "void main(){vec2 q=gl_PointCoord-0.5;if(dot(q,q)>0.25)discard;vec4 f=texture2D(cp,ajusta(clamp(uvc(v),0.0,1.0)));if(f.b<0.5)discard;" +
    "float s=clamp(length((f.rg-0.5)*2.0),0.0,1.0);gl_FragColor=vec4(texture2D(rampa,vec2(s,0.5)).rgb,1.0);}";

  function sh(gl, tipo, src){ var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(gl, vs, fs){
    var p = gl.createProgram(); gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, vs.indexOf("attribute float i") >= 0 ? "i" : "a"); gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for(var k = 0; k < n; k++){ var a = gl.getActiveUniform(p, k); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  }
  function tex(gl, filtro, w, h, dados){
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, dados || null);
    return t;
  }
  function rampa(cores){
    var cv = document.createElement("canvas"); cv.width = 256; cv.height = 1;
    var c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, 256, 0);
    cores.forEach(function(s){ g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.fillRect(0, 0, 256, 1);
    return new Uint8Array(c.getImageData(0, 0, 256, 1).data);
  }

  function criarGL(cv){
    var gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: "low-power" }) ||
      cv.getContext("experimental-webgl", { alpha: true, premultipliedAlpha: true });
    if(!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return null;
    var G = { gl: gl };
    G.quad = prog(gl, VS_QUAD, FS_TELA); G.copia = prog(gl, VS_QUAD, FS_COPIA);
    G.move = prog(gl, VS_QUAD, FS_MOVE); G.ponto = prog(gl, VS_PONTO, FS_PONTO);
    G.bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
    G.fb = gl.createFramebuffer();
    return G;
  }
  function particulas(G, n){
    var gl = G.gl, pr = Math.ceil(Math.sqrt(n)); G.pr = pr; G.n = pr * pr;
    var d = new Uint8Array(G.n * 4); for(var k = 0; k < d.length; k++) d[k] = Math.floor(Math.random() * 256);
    if(G.p0){ gl.deleteTexture(G.p0); gl.deleteTexture(G.p1); }
    G.p0 = tex(gl, gl.NEAREST, pr, pr, d); G.p1 = tex(gl, gl.NEAREST, pr, pr, d);
    var ix = new Float32Array(G.n); for(var i = 0; i < G.n; i++) ix[i] = i;
    if(!G.bi) G.bi = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.bi); gl.bufferData(gl.ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  }
  function telas(G, w, h){
    var gl = G.gl, vazio = new Uint8Array(w * h * 4);
    if(G.t0){ gl.deleteTexture(G.t0); gl.deleteTexture(G.t1); }
    G.t0 = tex(gl, gl.NEAREST, w, h, vazio); G.t1 = tex(gl, gl.NEAREST, w, h, vazio); G.w = w; G.h = h;
  }
  function liga(G, P){ var gl = G.gl; gl.useProgram(P.p); var a = gl.getAttribLocation(P.p, "a"); gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); }
  function unid(gl, u, nome, t, n){ gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[nome], n); }
  function alvo(G, t, w, h){ var gl = G.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, t ? G.fb : null); if(t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); }
  function geoUni(G, P){ var gl = G.gl; gl.uniform4f(P.u.geo, G.geo[0], G.geo[1], G.geo[2], G.geo[3]); gl.uniform2f(P.u.gn, GRADE.nx, GRADE.ny); }

  function quadro(){
    var G = S.gl; if(!G || S.parado) return;
    S.raf = requestAnimationFrame(quadro);
    if(document.hidden || !telaMapa()){ pausar(); return; }
    if(S.desloc) return;
    var gl = G.gl, M = MODOS[S.modo];
    alvo(G, G.t1, G.w, G.h); gl.disable(gl.BLEND);
    liga(G, G.quad); unid(gl, G.quad.u, "s", G.t0, 0); gl.uniform1f(G.quad.u.op, S.modo === "ondas" ? 0.9 : 0.94); gl.drawArrays(gl.TRIANGLES, 0, 6);
    var P = G.ponto; gl.useProgram(P.p);
    var ai = gl.getAttribLocation(P.p, "i"); gl.bindBuffer(gl.ARRAY_BUFFER, G.bi); gl.enableVertexAttribArray(ai); gl.vertexAttribPointer(ai, 1, gl.FLOAT, false, 0, 0);
    unid(gl, P.u, "pt", G.p0, 0); unid(gl, P.u, "cp", G.campo, 1); unid(gl, P.u, "rampa", G.rampa, 2);
    gl.uniform1f(P.u.pr, G.pr); gl.uniform1f(P.u.tam, (S.modo === "ondas" ? 2.8 : 2.2) * G.dpr); geoUni(G, P);
    gl.drawArrays(gl.POINTS, 0, G.n);
    gl.disableVertexAttribArray(ai);
    alvo(G, null, G.w, G.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    liga(G, G.copia); unid(gl, G.copia.u, "s", G.t1, 0); gl.drawArrays(gl.TRIANGLES, 0, 6);
    var tt = G.t0; G.t0 = G.t1; G.t1 = tt;
    alvo(G, G.p1, G.pr, G.pr);
    var Q = G.move; liga(G, Q);
    unid(gl, Q.u, "pt", G.p0, 0); unid(gl, Q.u, "cp", G.campo, 1);
    gl.uniform2f(Q.u.res, G.w, G.h); gl.uniform1f(Q.u.vel, M.max * M.vel * G.dpr); gl.uniform1f(Q.u.sem, Math.random() + 1.0); gl.uniform1f(Q.u.troca, 0.004);
    geoUni(G, Q); gl.drawArrays(gl.TRIANGLES, 0, 6);
    var tp = G.p0; G.p0 = G.p1; G.p1 = tp;
  }
  function telaMapa(){ var s = $("screen-mapa"); return !!(s && s.classList.contains("active")); }
  function pausar(){ S.parado = true; cancelAnimationFrame(S.raf); }
  function rodar(){ if(!S.gl || !S.modo || !S.parado) return; S.parado = false; S.raf = requestAnimationFrame(quadro); }

  function ajustarTela(){
    var G = S.gl, m = S.mapa; if(!G || !m) return;
    var cv = G.gl.canvas, el = m.getContainer(), dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = Math.max(1, Math.round(el.clientWidth * dpr)), h = Math.max(1, Math.round(el.clientHeight * dpr));
    G.dpr = dpr;
    if(w !== G.w || h !== G.h){ cv.width = w; cv.height = h; cv.style.width = el.clientWidth + "px"; cv.style.height = el.clientHeight + "px"; telas(G, w, h); particulas(G, Math.min(9000, Math.round(el.clientWidth * el.clientHeight / 75))); }
    else { var gl = G.gl, vazio = new Uint8Array(w * h * 4); [G.t0, G.t1].forEach(function(t){ gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, vazio); }); }
    var b = m.getBounds(), lo0 = b.getWest(), lo1 = b.getEast(), la0 = b.getNorth(), la1 = b.getSouth();
    var ax = (lo0 - GRADE.lo0) / (GRADE.lo1 - GRADE.lo0), bx = (lo1 - lo0) / (GRADE.lo1 - GRADE.lo0);
    var ay = (GRADE.la1 - la0) / (GRADE.la1 - GRADE.la0), by = (la0 - la1) / (GRADE.la1 - GRADE.la0);
    G.geo = [ax, ay, bx, by];
    cv.style.transform = ""; cv.style.opacity = "1";
  }
  function subirCampo(){
    var G = S.gl; if(!G || !S.dados) return;
    var gl = G.gl, d = campo();
    if(G.campo) gl.deleteTexture(G.campo); G.campo = tex(gl, gl.LINEAR, GRADE.nx, GRADE.ny, d);
    if(G.rampa) gl.deleteTexture(G.rampa); G.rampa = tex(gl, gl.LINEAR, 256, 1, rampa(MODOS[S.modo].cores));
  }

  function seta(graus, cor){ return "<svg viewBox='0 0 24 24' style='transform:rotate(" + Math.round(graus) + "deg)'><path d='M12 3l6 9h-4v9h-4v-9H6z' fill='" + cor + "' stroke='rgba(0,0,0,.55)' stroke-width='1.2' stroke-linejoin='round'/></svg>"; }
  function fmt(v){ var M = MODOS[S.modo]; return M.un === "m" ? fmtNum(v, 1) + " m" : (M.un === "km/h" && v < 10 ? fmtNum(v, 1) : Math.round(v)) + " km/h"; }
  function corDe(v){ var M = MODOS[S.modo], s = Math.max(0, Math.min(1, v / M.max)), c = M.cores, i = 1; while(i < c.length - 1 && c[i][0] < s) i++; return c[i][1]; }
  function desenharSetas(){
    var m = S.mapa; if(!m) return;
    if(S.camadaSetas){ m.removeLayer(S.camadaSetas); S.camadaSetas = null; }
    if(!S.modo || !S.setas || !S.dados) return;
    S.camadaSetas = L.layerGroup().addTo(m);
    var h = idxHora(), z = m.getZoom(), passo = z <= 10 ? 2 : 1;
    for(var j = 0; j < GRADE.ny; j += passo) for(var i = 0; i < GRADE.nx; i += passo){
      var k = j * GRADE.nx + i, x = valor(S.dados.pts[k], h);
      if(!num(x.v) || !num(x.d)) continue;
      var ang = MODOS[S.modo].de ? x.d + 180 : x.d;
      var la = GRADE.la1 - (GRADE.la1 - GRADE.la0) * j / (GRADE.ny - 1), lo = GRADE.lo0 + (GRADE.lo1 - GRADE.lo0) * i / (GRADE.nx - 1);
      L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: "", iconSize: [58, 46], iconAnchor: [29, 23],
        html: "<div class='mv-seta'>" + seta(ang, corDe(x.v)) + "<b>" + fmt(x.v) + "</b></div>" }) }).addTo(S.camadaSetas);
    }
  }

  function pontoCentro(){
    if(!S.dados || !S.mapa) return null;
    var c = S.mapa.getCenter(), h = idxHora(), melhor = null, dm = 1e9;
    S.dados.pts.forEach(function(p, k){
      var x = valor(p, h); if(!num(x.v) || !num(x.d)) return;
      var j = Math.floor(k / GRADE.nx), i = k % GRADE.nx;
      var la = GRADE.la1 - (GRADE.la1 - GRADE.la0) * j / (GRADE.ny - 1), lo = GRADE.lo0 + (GRADE.lo1 - GRADE.lo0) * i / (GRADE.nx - 1);
      var d = (la - c.lat) * (la - c.lat) + (lo - c.lng) * (lo - c.lng); if(d < dm){ dm = d; melhor = x; }
    });
    return melhor;
  }
  var ROSA = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  function rosa(g){ return ROSA[Math.round(((g % 360) + 360) % 360 / 45) % 8]; }
  function textoInfo(){
    var x = pontoCentro(); if(!x) return S.modo === "vento" ? "" : "Sem dado de mar perto do centro do mapa.";
    if(S.modo === "vento") return "Vento de <b>" + rosa(x.d) + "</b> · " + fmt(x.v);
    if(S.modo === "ondas") return "Ondas de <b>" + rosa(x.d) + "</b> · " + fmt(x.v) + (num(x.per) ? " · " + Math.round(x.per) + " s" : "");
    return "Correnteza para <b>" + rosa(x.d) + "</b> · " + fmt(x.v);
  }
  function textoMare(){
    try{
      var pv = proximaVirada();
      var c = CFPrev.conditions(Date.now()) || {};
      var m = (c.mare || "").toLowerCase();
      var s = m ? "Maré: " + m : "";
      if(pv) s += (s ? " · " : "") + "virada às " + hmTxt(pv.t);
      return s;
    }catch(e){ return ""; }
  }
  function rotuloHora(){
    if(!S.dados) return "Agora";
    var t = S.dados.tempos[idxHora()] || "";
    return S.hora === 0 ? "Agora" : t.slice(11, 16) + (t.slice(0, 10) !== horaLocal(new Date()).slice(0, 10) ? " amanhã" : "");
  }
  function legenda(){
    var M = MODOS[S.modo]; if(!M) return "";
    var g = "linear-gradient(90deg," + M.cores.map(function(c){ return c[1] + " " + Math.round(c[0] * 100) + "%"; }).join(",") + ")";
    return "<div class='mv-leg'><i style='background:" + g + "'></i><span>0</span><span>" + (M.un === "m" ? fmtNum(M.max, 1) + " m+" : M.max + " km/h+") + "</span></div>";
  }
  function ui(){
    var bar = $("mvBar"), bt = $("mvAbrir"); if(!bar) return;
    bar.classList.toggle("on", !!S.modo); if(bt) bt.style.display = S.modo ? "none" : "";
    if(!S.modo) return;
    var bs = bar.querySelectorAll("[data-mv]"); for(var i = 0; i < bs.length; i++) bs[i].classList.toggle("on", bs[i].getAttribute("data-mv") === S.modo);
    $("mvSetas").classList.toggle("on", S.setas);
    $("mvInfo").innerHTML = S.carregando && !S.dados ? "Buscando a previsão do mar..." : (textoInfo() || "");
    var mr = textoMare(); $("mvMare").innerHTML = mr ? I("tide") + "<span>" + mr + "</span>" : ""; $("mvMare").style.display = mr ? "" : "none";
    $("mvLeg").innerHTML = legenda();
    $("mvHoraTxt").textContent = rotuloHora();
    var r = $("mvHora"); if(r){ r.max = S.dados ? Math.max(0, Math.min(24, S.dados.tempos.length - 1 - (idxHora() - S.hora))) : 24; r.value = S.hora; }
  }

  function prender(m){
    if(S.mapa === m) return;
    S.mapa = m;
    var el = m.getContainer(), cv = document.createElement("canvas");
    cv.className = "mv-gl";
    el.appendChild(cv);
    try{ S.gl = criarGL(cv); }catch(e){ S.gl = null; }
    if(!S.gl){ cv.remove(); }
    m.on("movestart", function(){ if(!S.gl) return; S.desloc = m.getCenter(); S.p0 = m.latLngToContainerPoint(S.desloc); });
    m.on("move", function(){ if(!S.gl || !S.desloc) return; var p = m.latLngToContainerPoint(S.desloc); S.gl.gl.canvas.style.transform = "translate(" + (p.x - S.p0.x) + "px," + (p.y - S.p0.y) + "px)"; });
    m.on("zoomstart", function(){ if(S.gl) S.gl.gl.canvas.style.opacity = "0"; });
    m.on("moveend zoomend resize", function(){ S.desloc = null; if(S.modo){ ajustarTela(); ui(); } });
    m.on("zoomend", function(){ if(S.modo) desenharSetas(); });
  }
  function ligar(modo){
    S.modo = modo;
    try{ localStorage.setItem("cf_mar_modo", modo); }catch(e){}
    if(!MapC.map) return;
    prender(MapC.map);
    ui();
    carregar(false).then(function(){
      if(S.modo !== modo) return;
      if(S.gl){ ajustarTela(); subirCampo(); S.gl.gl.canvas.style.display = ""; rodar(); }
      desenharSetas(); ui();
    }, function(){ toast("Sem internet para buscar o vento e as ondas."); ui(); });
  }
  function desligar(){
    S.modo = ""; pausar();
    try{ localStorage.setItem("cf_mar_modo", ""); }catch(e){}
    if(S.gl){ var gl = S.gl.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.canvas.style.display = "none"; }
    if(S.camadaSetas && S.mapa){ S.mapa.removeLayer(S.camadaSetas); S.camadaSetas = null; }
    ui();
  }
  function mudouHora(){
    if(!S.modo || !S.dados) return;
    subirCampo(); desenharSetas(); ui();
  }
  function aoMostrarMapa(){
    if(!S.modo) return;
    var tries = 0;
    (function t(){ if(!MapC.map){ if(++tries < 30) setTimeout(t, 200); return; } prender(MapC.map); ajustarTela(); if(S.dados){ subirCampo(); rodar(); } carregar(false).then(function(){ subirCampo(); desenharSetas(); ui(); rodar(); }, function(){}); })();
  }

  function wire(){
    var cm = $("cfMap"), wrap = cm ? cm.parentNode : null; if(!wrap) return;
    var b = document.createElement("button"); b.id = "mvAbrir"; b.className = "mv-abrir";
    b.innerHTML = I("wind") + "<span>Vento e ondas</span>";
    wrap.appendChild(b);
    var bar = document.createElement("div"); bar.id = "mvBar"; bar.className = "mv-bar";
    bar.innerHTML = "<div class='mv-tabs'><button data-mv='vento'>" + I("wind") + "Vento</button><button data-mv='ondas'>" + I("wave") + "Ondas</button><button data-mv='corr'>" + I("route") + "Correnteza</button><button class='mv-x' data-mvx='1' aria-label='Fechar'>" + I("close", "i-xs") + "</button></div>" +
      "<div class='mv-lin'><span id='mvInfo'></span><button id='mvSetas' class='mv-chip'>Setas</button></div>" +
      "<div class='mv-lin mv-mare' id='mvMare'></div>" +
      "<div class='mv-lin'><span class='mv-h' id='mvHoraTxt'>Agora</span><input type='range' id='mvHora' min='0' max='24' step='1' value='0'><span id='mvLeg'></span></div>";
    wrap.appendChild(bar);
    b.addEventListener("click", function(){ var m0 = ""; try{ m0 = localStorage.getItem("cf_mar_ultimo") || ""; }catch(e){} ligar(MODOS[m0] ? m0 : "vento"); });
    bar.addEventListener("click", function(e){
      var x = e.target.closest("[data-mv],[data-mvx],#mvSetas"); if(!x) return;
      if(x.hasAttribute("data-mvx")){ desligar(); return; }
      if(x.id === "mvSetas"){ S.setas = !S.setas; desenharSetas(); ui(); return; }
      var md = x.getAttribute("data-mv"); try{ localStorage.setItem("cf_mar_ultimo", md); }catch(e2){}
      ligar(md);
      if(md === "corr") toast("Correnteza: a água andando, já com o efeito da maré.");
    });
    var r = $("mvHora"), tm = null;
    r.addEventListener("input", function(){ S.hora = +r.value; $("mvHoraTxt").textContent = rotuloHora(); clearTimeout(tm); tm = setTimeout(mudouHora, 60); });
    ["touchstart", "mousedown", "pointerdown", "wheel", "dblclick"].forEach(function(ev){ bar.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); b.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
    document.addEventListener("visibilitychange", function(){ if(!document.hidden && S.modo && telaMapa()) rodar(); });
    var show0 = MapC.show; MapC.show = function(){ show0.apply(MapC, arguments); aoMostrarMapa(); };
    try{ var m1 = localStorage.getItem("cf_mar_modo"); if(MODOS[m1]) S.modo = m1; }catch(e){}
    ui();
  }
  return { wire: wire, ligar: ligar, desligar: desligar, _S: S, _G: GRADE };
})();
CF.marVivo = MarVivo;
function wireMarVivo(){ try{ MarVivo.wire(); }catch(e){} }
