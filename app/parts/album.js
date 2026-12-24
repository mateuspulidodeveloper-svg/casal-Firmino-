/* ===== Álbum de figurinhas, nível de pescador, selos e desafios (tudo calculado do diário, sem servidor) ===== */
var Album = (function(){
  function num(x){ return typeof x === "number" && isFinite(x); }
  function ls(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function sem(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  var KV = "cf_alb_vis", KD = "cf_alb_des", KP = "cf_placar";
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  /* ---------- grau de dificuldade (1 a 5 anzóis), revisado espécie por espécie ---------- */
  var DIF = {"robalo": [4, "Desconfiado, fica colado na pedra e no mangue; pede isca viva ou artificial bem trabalhada"],
    "corvina": [2, "Comum na praia, mas morde melhor à noite e na maré certa"],
    "betara": [2, "Fácil com tatuí, mas precisa achar o canal da praia"],
    "pampo": [2, "Anda em cardume na arrebentação; precisa ler a praia"],
    "tainha": [3, "Come pouco no anzol: precisa de ceva e paciência, e só aparece no frio"],
    "parati": [1, "Comum o ano todo na beira do rio e do píer"],
    "carapeba": [1, "Comum e pega em isca simples"],
    "caratinga": [2, "Arisca no mangue, mas aparece o ano todo"],
    "xerelete": [3, "Passa rápido em cardume; briga forte para o tamanho"],
    "espada": [2, "Morde fácil à noite com sardinha; o difícil é não perder a linha nos dentes"],
    "pescada": [2, "Comum no fundo de areia e lama"],
    "bagre": [1, "Pega em qualquer isca de fundo"],
    "sargo": [3, "Fica na espuma do costão; pede mexilhão e pedra boa"],
    "marimba": [2, "Comum no costão, mas belisca a isca"],
    "salema": [3, "Arisca, anda em cardume no costão e aparece poucos meses"],
    "cavala": [4, "Peixe de corrida, quase sempre de barco, e corta a linha"],
    "sororoca": [3, "Passa em cardume rápido; dentes cortam a linha"],
    "carapau": [1, "Comum em cardume no píer"],
    "lula": [2, "Precisa de zangarilho e pescar à noite com luz"],
    "baiacu": [1, "Morde qualquer isca, até quando você não quer"],
    "linguado": [3, "Camuflado no fundo; pede isca viva arrastada devagar"],
    "garoupa": [4, "Mora na toca da pedra funda; puxa para a loca e corta a linha"],
    "anchova": [3, "Aparece em cardume no frio; briga forte e corta linha"],
    "badejo": [4, "Peixe de pedra funda e água limpa; pede isca viva"],
    "cacao": [3, "Grande e forte; aparece poucos meses"],
    "olhete": [5, "Peixe grande de barco, briga muito e se esconde na pedra"],
    "olhodeboi": [5, "Só de barco em água funda; um dos peixes mais fortes daqui"],
    "peixegalo": [2, "Aparece no verão perto do píer"],
    "enxada": [3, "Arisco, fica embaixo do píer e aparece pouco"],
    "prejereba": [4, "Raro, desconfiado e de época curta"],
    "roncador": [1, "Comum na praia e no costão"],
    "corcoroca": [1, "Comum o ano todo"],
    "miraguaia": [4, "Grande e raro; pede isca grande e muita espera"],
    "bicuda": [3, "Rápida, pede isca artificial e aparece pouco"],
    "agulha": [2, "Fica na superfície e escapa fácil do anzol"],
    "dourado": [5, "Só de barco em mar aberto, no corrico, e salta muito"],
    "bonito": [4, "Só de barco, passa rápido e briga muito"],
    "sardinha": [1, "Pega fácil com sabiki no píer"],
    "siri": [1, "Pega com puçá e isca simples"],
    "polvo": [3, "Fica escondido na pedra; precisa de isca certa e paciência"],
    "porquinho": [1, "Comum no costão e no píer"],
    "voador": [5, "Quase nunca pega no anzol: é sorte rara"],
    "coio": [2, "Pega no fundo de areia"],
    "peixeporco": [3, "Fica na pedra e tem boca dura"],
    "cabrinha": [2, "Pega no fundo de areia"],
    "trilha": [2, "Pequena, no fundo, poucos meses"],
    "peixerei": [1, "Comum, pequeno e fácil"],
    "marialuisa": [1, "Comum no fundo de areia"],
    "guaivira": [2, "Rápida na superfície, poucos meses"],
    "palombeta": [1, "Comum em cardume"],
    "ubarana": [3, "Arisca, briga e salta; época curta"],
    "budiao": [4, "Quase não pega no anzol; mais visto no mergulho"],
    "manjuba": [1, "Pega de tarrafa ou sabiki"],
    "pargo": [3, "Só de barco, no fundo"],
    "namorado": [4, "Fundo de barco, raro e de época curta"],
    "cioba": [4, "Raro, de pedra funda e água limpa"],
    "caranha": [5, "Grande, desconfiada e esconde na pedra funda"],
    "dentao": [4, "Raro, de pedra e água limpa"],
    "xareu": [4, "Muito forte, aparece em cardume de passagem"],
    "atum": [5, "Mar aberto, longe da costa; briga por muito tempo"],
    "cherne": [5, "Água muito funda, só de barco e raro"],
    "agulhao": [5, "Mar aberto, gigante e salta; o troféu mais difícil"],
    "raiamanteiga": [3, "Pega por acaso no fundo; manuseio perigoso"],
    "raiaviola": [3, "Pega por acaso; protegida: solte"],
    "moreia": [3, "Fica na toca e morde; manuseio perigoso"],
    "mangaga": [2, "Fica na pedra; espinho venenoso"],
    "niquim": [2, "Pega por acaso; espinho muito venenoso"],
    "mero": [5, "Gigante e protegido: se fisgar, é para soltar"]};
  var DIFN = ["", "Fácil", "Moderado", "Difícil", "Muito difícil", "Lendário"];
  function dificuldade(pid){ var d = DIF[pid], p = CFPeixes.porId[pid]; if(!d && p){ var n = p.r + (p.hab.length === 1 && p.hab[0] === "barco" ? 1 : 0) + (p.meses.length <= 4 ? 1 : 0); d = [Math.max(1, Math.min(5, n)), ""]; } d = d || [1, ""]; return { n: d[0], nome: DIFN[d[0]], porque: d[1] }; }
  /* ---------- figurinhas ---------- */
  var NIVF = [{ n: "Figurinha", c: "#8fd9cb", min: 1 }, { n: "Bronze", c: "#c98b4f", min: 5 }, { n: "Prata", c: "#cfd8dc", min: 15 }, { n: "Ouro", c: "#f2c45a", min: 30 }];
  function nivF(q){ var i = 0; NIVF.forEach(function(x, k){ if(q >= x.min) i = k; }); return i; }
  function medio(p){ var m = String(p.tam || "").match(/(\d+)\D+(\d+)/); return m ? (+m[1] + +m[2]) / 2 : null; }
  function regs(){ try{ return listRegs().filter(function(r){ return r.tipo !== "ponto" && !r.apagado; }); }catch(e){ return []; } }
  function tsR(r){ var t = r.ts || new Date((r.data || "1970-01-01") + "T" + (r.hora || "12:00")).getTime(); return isFinite(t) ? t : 0; }
  /* edições especiais: a mesma espécie pega em condição diferente vira outra figurinha para colecionar */
  var EDS = [
    { id: "noite", n: "Noturna", c: "#8f9bff", txt: "pego à noite (das 18h às 5h)" },
    { id: "lua", n: "Lua cheia", c: "#efe6c4", txt: "pego na lua cheia" },
    { id: "chuva", n: "Na chuva", c: "#5fb3d9", txt: "pego com chance de chuva alta (60% ou mais)" },
    { id: "mar", n: "Mar grosso", c: "#35c2b0", txt: "pego com ondas de 1,5 m ou mais" },
    { id: "ano", n: "Maior do ano", c: "#f2c45a", txt: "o maior peixe do ano, de todas as espécies" }
  ];
  var EDI = {}; EDS.forEach(function(e){ EDI[e.id] = e; });
  function edicoesDe(r, c){
    var cd = r.cond || {}, h = parseInt(String(c.hora || r.hora || "12").split(":")[0], 10), o = [];
    if(isFinite(h) && (h >= 18 || h < 5)) o.push("noite");
    if(/cheia/i.test(String(cd.lua || ""))) o.push("lua");
    if(num(cd.chuva) && cd.chuva >= 60) o.push("chuva");
    if(num(cd.onda) && cd.onda >= 1.5) o.push("mar");
    return o;
  }
  /* figurinhas de isca: pela isca anotada em cada captura */
  function iscasFig(){
    var I = {};
    try{ regs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var id = c.isca && CFIscas.deTexto ? CFIscas.deTexto(c.isca) : null; if(!id) return; var t = tsR(r), x = I[id] || (I[id] = { id: id, q: 0, ini: t, peixes: {} }); x.q += +c.qtd || 1; if(t < x.ini) x.ini = t; var pd = pidDe(c); if(pd) x.peixes[pd] = 1; }); }); }catch(e){}
    return I;
  }
  function figs(semId){
    var F = {}, anoMax = {};
    regs().forEach(function(r){
      if(r.id === semId) return;
      (r.capturas || []).forEach(function(c){
        var pid = pidDe(c); if(!pid || !CFPeixes.porId[pid]) return;
        var p = CFPeixes.porId[pid], f = F[pid] || (F[pid] = { pid: pid, q: 0, vezes: {}, ini: null, rIni: null, ult: 0, peso: null, tam: null, foto: null, fotoT: 0, br: false, brPor: "", quem: {}, melhor: null, mv: -1, ed: {}, regs: {} });
        f.q += +c.qtd || 1; f.vezes[r.id] = 1;
        var t = tsR(r); if(f.ini === null || t < f.ini){ f.ini = t; f.rIni = r; } if(t > f.ult) f.ult = t;
        edicoesDe(r, c).forEach(function(e){ if(!f.ed[e] || t < f.ed[e].t) f.ed[e] = { t: t, data: r.data }; });
        var rg = regiaoDe(r); if(rg) f.regs[rg] = 1;
        var mv0 = (+c.peso || 0) * 1000 + (+c.tam || 0), ano = new Date(t).getFullYear(); if(mv0 > 0 && (!anoMax[ano] || mv0 > anoMax[ano].mv)) anoMax[ano] = { mv: mv0, pid: pid, t: t, data: r.data };
        var qm = c.quem || ""; if(qm) f.quem[qm] = (f.quem[qm] || 0) + (+c.qtd || 1);
        var mv = (+c.peso || 0) * 1000 + (+c.tam || 0); if(mv > f.mv){ f.mv = mv; var cd = r.cond || {}; f.melhor = { hora: c.hora || r.hora || "", mare: cd.mare || "", lua: cd.lua || "", onda: cd.onda, data: r.data, peso: +c.peso || 0, tam: +c.tam || 0 }; }
        if(num(+c.peso) && +c.peso > 0 && (f.peso === null || +c.peso > f.peso)) f.peso = +c.peso;
        if(num(+c.tam) && +c.tam > 0 && (f.tam === null || +c.tam > f.tam)) f.tam = +c.tam;
        if((c.fotos || []).length && t >= f.fotoT){ f.foto = c.fotos[0]; f.fotoT = t; }
        var md = medio(p), nt = r.cond && num(r.cond.nota) ? r.cond.nota : null;
        if(md && +c.tam > md){ f.br = true; f.brPor = "acima do tamanho médio (" + Math.round(md) + " cm)"; }
        else if(nt !== null && nt < 35 && !f.br){ f.br = true; f.brPor = "pego num dia de nota baixa (" + Math.round(nt) + ")"; }
      });
    });
    Object.keys(anoMax).forEach(function(a){ var m = anoMax[a]; if(F[m.pid]) F[m.pid].ed.ano = { t: m.t, data: m.data, ano: +a }; });
    var ord = regs().filter(function(r){ return r.id !== semId; }).map(tsR).sort(function(a, b){ return a - b; });
    Object.keys(F).forEach(function(k){ var f = F[k]; f.n = Object.keys(f.vezes).length; f.nv = nivF(f.q); f.dif = dificuldade(k); f.ate = ord.filter(function(t){ return t <= f.ini; }).length; });
    return F;
  }

  /* ---------- páginas do álbum (9 por página) e grupos ---------- */
  var HABS = [["praia", "Praia"], ["costao", "Costão"], ["pier", "Píer"], ["mangue", "Rio e mangue"], ["barco", "Barco"]];
  function paginas(){
    var out = [];
    HABS.forEach(function(h){
      var l = CFPeixes.lista.filter(function(p){ return p.hab[0] === h[0] && p.r < 3; }).sort(function(a, b){ return a.r - b.r; });
      for(var i = 0; i < l.length; i += 9) out.push({ id: h[0] + (i / 9 + 1), n: h[1] + (l.length > 9 ? " " + (i / 9 + 1) : ""), l: l.slice(i, i + 9) });
    });
    var rr = CFPeixes.lista.filter(function(p){ return p.r === 3; });
    for(var j = 0; j < rr.length; j += 9) out.push({ id: "raros" + (j / 9 + 1), n: "Raros" + (rr.length > 9 ? " " + (j / 9 + 1) : ""), l: rr.slice(j, j + 9) });
    return out;
  }
  var GRUPOS = [
    { id: "garoupas", n: "Família das garoupas", l: ["garoupa", "badejo", "cherne"] },
    { id: "velozes", n: "Velocistas do mar", l: ["cavala", "sororoca", "bonito", "anchova"] },
    { id: "pescadas", n: "Família da pescada", l: ["pescada", "corvina", "betara", "miraguaia"] },
    { id: "xareus", n: "Xaréus e olhetes", l: ["xerelete", "xareu", "olhete", "olhodeboi"] },
    { id: "pedra", n: "Turma da pedra", l: ["sargo", "marimba", "salema", "budiao"] },
    { id: "iscaviva", n: "Isca viva", l: ["sardinha", "manjuba", "palombeta", "peixerei"] },
    { id: "moluscos", n: "Lula e polvo", l: ["lula", "polvo"] },
    { id: "tainhas", n: "Tainha e parati", l: ["tainha", "parati"] }
  ].map(function(g){ g.l = g.l.filter(function(id){ return CFPeixes.porId[id]; }); return g; }).filter(function(g){ return g.l.length >= 2; });
  function grupos(F){ return GRUPOS.map(function(g){ var t = g.l.filter(function(id){ return F[id]; }).length; return { id: g.id, n: g.n, l: g.l, t: t, ok: t >= g.l.length }; }); }

  function pgCompletas(F){ return paginas().filter(function(pg){ return pg.l.every(function(p){ return F[p.id]; }); }); }
  /* progresso por dificuldade: quantas de cada nível de anzol */
  function porDif(F){ var o = []; for(var n = 5; n >= 1; n--){ var l = CFPeixes.lista.filter(function(p){ return dificuldade(p.id).n === n; }); o.push({ n: n, nome: DIFN[n], t: l.filter(function(p){ return F[p.id]; }).length, de: l.length }); } return o; }
  /* página que falta menos para completar */
  function quaseCompleta(F){
    var best = null; paginas().forEach(function(pg, i){ var f = pg.l.filter(function(p){ return !F[p.id]; }); if(f.length && f.length < pg.l.length && (!best || f.length < best.falta.length || (f.length === best.falta.length && pg.l.length - f.length > best.tem))) best = { i: i, pg: pg, falta: f, tem: pg.l.length - f.length }; });
    return best;
  }
  /* ---------- região e ambiente de cada saída ---------- */
  function regiaoDe(r){
    if(!num(r.lat) || !num(r.lon) || typeof PRAIAS_AGUA === "undefined") return null;
    var b = null, bd = 1e9; PRAIAS_AGUA.forEach(function(P){ var d = Math.pow(P.la - r.lat, 2) + Math.pow((P.lo - r.lon) * 0.92, 2); if(d < bd){ bd = d; b = P; } });
    return b && bd < 0.003 ? b.reg : null;
  }
  function ambiente(r){ var m = r.modo; return m === "praia" || m === "pier" ? "praia" : m === "costao" ? "costao" : m === "rio" ? "rio" : m === "barco" || m === "caiaque" ? "barco" : null; }
  var ISCAS = ["camarao", "sardinha", "tatui", "corrupto", "minhoca", "lula", "mexilhao", "marisco", "siri", "caranguejo", "manjuba", "massa", "pao", "artificial", "jig", "plug", "colher", "parati", "pititinga", "file"];
  function iscaCerta(r, c){
    var p = CFPeixes.porId[pidDe(c)]; if(!p || !p.isca) return false;
    var u = sem(c.isca || r.iscas), rec = sem(p.isca); if(!u) return false;
    return ISCAS.some(function(w){ return u.indexOf(w) >= 0 && rec.indexOf(w) >= 0; });
  }
  function horaMin(r){ var m = String(r.hora || "").match(/(\d+):(\d+)/); return m ? +m[1] * 60 + +m[2] : null; }

  /* ---------- fins de semana seguidos (ofensiva) ---------- */
  function sabado(t){ var d = new Date(t); d.setHours(0, 0, 0, 0); var w = d.getDay(); if(w === 0) d.setDate(d.getDate() - 1); else if(w !== 6) return null; return d.getTime(); }
  function ofensiva(R){
    var s = {}; R.forEach(function(r){ var k = sabado(tsR(r)); if(k) s[k] = 1; });
    var ks = Object.keys(s).map(Number).sort(function(a, b){ return a - b; }), melhor = 0, seq = 0, ant = null;
    ks.forEach(function(k){ seq = ant !== null && Math.round((k - ant) / 6048e5) === 1 ? seq + 1 : 1; melhor = Math.max(melhor, seq); ant = k; });
    var atual = 0;
    if(ks.length){ var h = new Date(); h.setHours(0, 0, 0, 0); var w = h.getDay(), ultSab = h.getTime() - ((w + 1) % 7) * 864e5, gap = Math.round((ultSab - ks[ks.length - 1]) / 6048e5); atual = gap <= 1 ? seq : 0; }
    return { atual: atual, melhor: melhor };
  }

  /* ---------- selos permanentes ---------- */
  function selos(R, F){
    var c = { mad: 0, lua: 0, mar: 0, chuva: 0, fer: 0, isca: 0 }, regsV = {}, amb = {};
    R.forEach(function(r){
      var px = totalPeixes(r), cd = r.cond || {}, hm2 = horaMin(r), cl = r.clima || [];
      if(hm2 !== null && hm2 < 300) c.mad++;
      if(px && /cheia/i.test(cd.lua || "")) c.lua++;
      if((num(cd.onda) && cd.onda >= 1.2) || cl.indexOf("agitado") >= 0) c.mar++;
      if((num(cd.chuva) && cd.chuva >= 60) || cl.indexOf("chuva") >= 0) c.chuva++;
      try{ if(Feriados.emFeriado(tsR(r))) c.fer++; }catch(e){}
      (r.capturas || []).forEach(function(k){ if(iscaCerta(r, k)) c.isca += +k.qtd || 1; });
      var rg = regiaoDe(r); if(rg) regsV[rg] = 1;
      var a = ambiente(r); if(a) amb[a] = 1;
    });
    var of = ofensiva(R);
    var mk = function(id, n, ic, v, metas, txt){ var nv = metas.filter(function(m){ return v >= m; }).length; return { id: id, n: n, ic: ic, v: v, metas: metas, nv: nv, max: metas.length, prox: metas[nv] || null, txt: txt }; };
    return [
      mk("madruga", "Pescador da madrugada", "moon", c.mad, [1, 5, 15], "saídas antes das 5h"),
      mk("luacheia", "Lua cheia no anzol", "moon", c.lua, [1, 5, 15], "saídas com peixe na lua cheia"),
      mk("marmexido", "Mar mexido", "wave", c.mar, [1, 5, 15], "saídas com onda acima de 1,2 m, sempre com segurança"),
      mk("chuva", "Nem a chuva para", "rain", c.chuva, [1, 5, 15], "saídas com chuva"),
      mk("feriado", "Feriado no mar", "calendar", c.fer, [1, 3, 10], "saídas em feriado"),
      mk("iscacerta", "Isca certa", "worm", c.isca, [1, 5, 15], "peixes com a isca que o app indica"),
      mk("volta", "Volta de Ubatuba", "route", Object.keys(regsV).length, [1, 2, 3], "regiões pescadas (Norte, Centro, Sul)"),
      mk("ambientes", "Quatro ambientes", "map", Object.keys(amb).length, [2, 3, 4], "ambientes: praia, costão, rio e barco"),
      mk("ofensiva", "Ofensiva de fim de semana", "flame", of.melhor, [2, 4, 8], "fins de semana seguidos pescando")
    ];
  }

  /* ---------- desafios do mês (iguais para todo mundo) e da estação ---------- */
  var POOL = [
    { id: "duasesp", n: "Duas espécies", txt: "Pegue 2 espécies diferentes", f: function(R){ var s = {}; R.forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p) s[p] = 1; }); }); return Object.keys(s).length; }, meta: 2 },
    { id: "tresaidas", n: "Três saídas", txt: "Registre 3 pescarias", f: function(R){ return R.length; }, meta: 3 },
    { id: "notaalta", n: "Dia de nota alta", txt: "Pesque num horário com nota acima de 70", f: function(R){ return R.filter(function(r){ return r.cond && r.cond.nota >= 70; }).length; }, meta: 1 },
    { id: "iscames", n: "Isca certa", txt: "Pegue um peixe com a isca que o app indica", f: function(R){ var n = 0; R.forEach(function(r){ (r.capturas || []).forEach(function(c){ if(iscaCerta(r, c)) n++; }); }); return n; }, meta: 1 },
    { id: "comfoto", n: "Com foto", txt: "Registre uma captura com foto", f: function(R){ var n = 0; R.forEach(function(r){ (r.capturas || []).forEach(function(c){ if((c.fotos || []).length) n++; }); }); return n; }, meta: 1 },
    { id: "luaforte", n: "Lua forte", txt: "Pesque na lua cheia ou na lua nova", f: function(R){ return R.filter(function(r){ return /cheia|nova/i.test((r.cond || {}).lua || ""); }).length; }, meta: 1 },
    { id: "cedinho", n: "Cedinho", txt: "Comece uma pescaria antes das 7h", f: function(R){ return R.filter(function(r){ var h = horaMin(r); return h !== null && h < 420; }).length; }, meta: 1 },
    { id: "fds2", n: "Fim de semana no mar", txt: "Pesque em 2 dias de fim de semana", f: function(R){ return R.filter(function(r){ var w = new Date(tsR(r)).getDay(); return w === 0 || w === 6; }).length; }, meta: 2 },
    { id: "pedra", n: "Peixe de pedra", txt: "Pegue um peixe pescando no costão", f: function(R){ return R.filter(function(r){ return r.modo === "costao" && totalPeixes(r); }).length; }, meta: 1 },
    { id: "menoscomum", n: "Fora do comum", txt: "Pegue um peixe menos comum ou raro", f: function(R){ var n = 0; R.forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = CFPeixes.porId[pidDe(c)]; if(p && p.r >= 2) n++; }); }); return n; }, meta: 1 },
    { id: "medir", n: "Fita métrica", txt: "Anote o tamanho de 2 peixes", f: function(R){ var n = 0; R.forEach(function(r){ (r.capturas || []).forEach(function(c){ if(+c.tam > 0) n++; }); }); return n; }, meta: 2 },
    { id: "marcalmo", n: "Mar de lago", txt: "Pegue peixe com onda abaixo de 0,8 m", f: function(R){ return R.filter(function(r){ return r.cond && num(r.cond.onda) && r.cond.onda < 0.8 && totalPeixes(r); }).length; }, meta: 1 }
  ];
  function sorteio(seed, n){ var l = POOL.slice(), out = [], s = seed * 9301 + 49297; while(out.length < n && l.length){ s = (s * 9301 + 49297) % 233280; out.push(l.splice(Math.floor(s / 233280 * l.length), 1)[0]); } return out; }
  function estacao(t){
    var d = new Date(t), y = d.getFullYear(), md = (d.getMonth() + 1) * 100 + d.getDate();
    if(md >= 1221) return { k: "verao", n: "verão", ini: new Date(y, 11, 21).getTime(), fim: new Date(y + 1, 2, 21).getTime(), ano: y };
    if(md < 321) return { k: "verao", n: "verão", ini: new Date(y - 1, 11, 21).getTime(), fim: new Date(y, 2, 21).getTime(), ano: y - 1 };
    if(md < 621) return { k: "outono", n: "outono", ini: new Date(y, 2, 21).getTime(), fim: new Date(y, 5, 21).getTime(), ano: y };
    if(md < 923) return { k: "inverno", n: "inverno", ini: new Date(y, 5, 21).getTime(), fim: new Date(y, 8, 23).getTime(), ano: y };
    return { k: "primavera", n: "primavera", ini: new Date(y, 8, 23).getTime(), fim: new Date(y, 11, 21).getTime(), ano: y };
  }
  var TEMP = [
    { id: "t3esp", n: "Três espécies", txt: "Pegue 3 espécies diferentes", f: POOL[0].f, meta: 3 },
    { id: "t5sai", n: "Cinco saídas", txt: "Faça 5 pescarias", f: POOL[1].f, meta: 5 },
    { id: "t3reg", n: "Norte, Centro e Sul", txt: "Pesque nas 3 regiões da cidade", f: function(R){ var s = {}; R.forEach(function(r){ var g = regiaoDe(r); if(g) s[g] = 1; }); return Object.keys(s).length; }, meta: 3 },
    { id: "traro", n: "Peixe diferente", txt: "Pegue um peixe menos comum ou raro", f: POOL[9].f, meta: 1 },
    { id: "tdif4", n: "Peixe difícil", txt: "Pegue um peixe de 4 anzóis ou mais", f: function(R){ var n = 0; R.forEach(function(r){ (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && dificuldade(p).n >= 4) n++; }); }); return n; }, meta: 1 }
  ];
  function desafios(R){
    var h = new Date(), m0 = new Date(h.getFullYear(), h.getMonth(), 1).getTime(), m1 = new Date(h.getFullYear(), h.getMonth() + 1, 1).getTime(), es = estacao(Date.now());
    var Rm = R.filter(function(r){ var t = tsR(r); return t >= m0 && t < m1; }), Re = R.filter(function(r){ var t = tsR(r); return t >= es.ini && t < es.fim; });
    var mk = function(d, RR, chave, tipo){ var v = 0; try{ v = d.f(RR); }catch(e){} return { id: d.id, n: d.n, txt: d.txt, v: Math.min(v, d.meta), meta: d.meta, ok: v >= d.meta, chave: chave + ":" + d.id, tipo: tipo }; };
    var mes = sorteio(h.getFullYear() * 12 + h.getMonth(), 3).map(function(d){ return mk(d, Rm, "m" + h.getFullYear() + "-" + (h.getMonth() + 1), "mes"); });
    var tmp = TEMP.map(function(d){ return mk(d, Re, "e" + es.ano + es.k, "estacao"); });
    return { mes: mes, mesN: MESES[h.getMonth()], est: tmp, es: es };
  }

  /* ---------- nível do pescador ---------- */
  var NIVEIS = [["Iniciante", 0], ["Aprendiz", 80], ["Pescador de fim de semana", 200], ["Caiçara", 400], ["Mestre do costão", 700], ["Capitão", 1100], ["Lenda de Ubatuba", 1700]];
  function nivelDe(xp){ var i = 0; NIVEIS.forEach(function(n, k){ if(xp >= n[1]) i = k; }); var prox = NIVEIS[i + 1]; return { i: i, n: NIVEIS[i][0], xp: xp, de: NIVEIS[i][1], ate: prox ? prox[1] : null, prox: prox ? prox[0] : null }; }

  /* ---------- tudo junto ---------- */
  var CACHE = { k: "", D: null };
  function dados(){
    var R = regs(), k = R.length + ":" + R.reduce(function(s, r){ return s + (r.editado || r.ts || 0) % 1e6 + (r.capturas || []).length; }, 0) + ":" + localStorage.getItem(KD);
    if(CACHE.k === k && CACHE.D) return CACHE.D;
    var F = figs(), Fl = Object.keys(F).map(function(p){ return F[p]; }), S = selos(R, F), G = grupos(F), Ds = desafios(R);
    var feitos = ls(KD, {}), mudou = false;
    Ds.mes.concat(Ds.est).forEach(function(d){ if(d.ok && !feitos[d.chave]){ feitos[d.chave] = { t: Date.now(), n: d.n }; mudou = true; } });
    if(mudou) lsSet(KD, feitos);
    var desbl = 0; try{ desbl = CF.conquistas.resumo().desbl; }catch(e){}
    var peixes = Fl.reduce(function(s, f){ return s + f.q; }, 0);
    var xp = Fl.reduce(function(s, f){ return s + f.dif.n * 6; }, 0) + Math.min(peixes, 300) + Math.min(R.length * 5, 300) + desbl * 15 +
      Fl.reduce(function(s, f){ return s + f.nv * 10 + (f.br ? 15 : 0); }, 0) + S.reduce(function(s, x){ return s + x.nv * 20; }, 0) +
      G.filter(function(g){ return g.ok; }).length * 40 + Object.keys(ls(KD, {})).length * 25 +
      Fl.reduce(function(s, f){ return s + Object.keys(f.ed).length * 8; }, 0) + pgCompletas(F).length * 50;
    var ini = R.reduce(function(m, r){ var t = tsR(r); return t && (!m || t < m) ? t : m; }, 0);
    CACHE.k = k; CACHE.D = { F: F, Fl: Fl, S: S, G: G, Ds: Ds, R: R, completas: pgCompletas(F), edicoes: Fl.reduce(function(s, f){ return s + Object.keys(f.ed).length; }, 0), nv: nivelDe(xp), xp: xp, especies: Fl.length, peixes: peixes, saidas: R.length, desbl: desbl, of: ofensiva(R), ini: ini, brilhantes: Fl.filter(function(f){ return f.br; }).length, desafiosFeitos: Object.keys(ls(KD, {})).length };
    return CACHE.D;
  }

  /* ---------- o que mudou depois de salvar (para comemorar e postar) ---------- */
  function foto(D){ return { f: Object.keys(D.F).reduce(function(o, p){ o[p] = [D.F[p].nv, D.F[p].br ? 1 : 0]; return o; }, {}), s: D.S.reduce(function(o, x){ o[x.id] = x.nv; return o; }, {}), g: D.G.filter(function(g){ return g.ok; }).map(function(g){ return g.id; }), d: Object.keys(ls(KD, {})), nv: D.nv.i }; }
  function novidades(){
    var D = dados(), ant = ls(KV, null), atu = foto(D); lsSet(KV, atu);
    if(!ant) return [];
    var out = [];
    D.S.forEach(function(x){ if(x.nv > (ant.s[x.id] || 0)) out.push({ k: "selo", id: x.id, n: x.n, txt: "Selo " + x.n + (x.max > 1 ? " nível " + x.nv : ""), post: { sel: "s:" + x.id } }); });
    D.G.forEach(function(g){ if(g.ok && ant.g.indexOf(g.id) < 0) out.push({ k: "grupo", id: g.id, n: g.n, txt: "Grupo completo: " + g.n, post: { sel: "g:" + g.id } }); });
    var fd = ls(KD, {}); Object.keys(fd).forEach(function(ch){ if(ant.d.indexOf(ch) < 0) out.push({ k: "desafio", id: ch, n: fd[ch].n, txt: "Desafio cumprido: " + fd[ch].n, post: { sel: "d:" + ch } }); });
    if(D.nv.i > ant.nv) out.unshift({ k: "nivel", n: D.nv.n, txt: "Você subiu para " + D.nv.n + "!", post: { sel: "n:" + D.nv.i } });
    return out;
  }

  /* ---------- pacote de figurinhas da pescaria ---------- */
  function pacote(r, novo){
    if(!novo) return false;
    var pids = []; (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && CFPeixes.porId[p] && pids.indexOf(p) < 0) pids.push(p); });
    if(!pids.length) return false;
    var A = figs(r.id), B = dados().F;
    var cartas = pids.map(function(p){ var a = A[p], b = B[p] || { q: 0, nv: 0 }, P = CFPeixes.porId[p];
      return { pid: p, nome: P.nome, r: P.r, nova: !a, q: b.q, br: b.br && !(a && a.br), sobe: a && b.nv > a.nv ? NIVF[b.nv].n : "" }; });
    var raro = cartas.filter(function(x){ return x.nova && x.r === 3; })[0];
    try{ lsSet(KCOLA, ls(KCOLA, []).concat(cartas.filter(function(x){ return x.nova; }).map(function(x){ return x.pid; })).slice(-12)); }catch(e){}
    var nov = novidades();
    var el = $("albPack"); if(el) el.remove();
    el = document.createElement("div"); el.id = "albPack"; el.className = "alb-pack" + (raro ? " raro" : "");
    var fotoP = function(p){ var f = window.CFPeixesFotos && CFPeixesFotos[p]; return f ? "<img src='" + f + "' alt=''>" : (CFPeixes.desenho ? CFPeixes.desenho(p) : ""); };
    el.innerHTML = "<div class='alb-pk-box'>" + (raro ? "<div class='alb-raios'></div>" : "") +
      "<small>" + (raro ? "Peixe raro!" : "Pacote da pescaria") + "</small><b>" + (raro ? esc(raro.nome) + " no álbum" : cartas.length + (cartas.length > 1 ? " figurinhas" : " figurinha")) + "</b>" +
      "<div class='alb-pk-cartas'>" + cartas.map(function(x, i){ return "<div class='alb-carta r" + x.r + (x.br ? " br" : "") + "' style='animation-delay:" + (0.25 + i * 0.22) + "s'><i>" + fotoP(x.pid) + "</i><span>" + esc(x.nome) + "</span><em>" + (x.nova ? "NOVA" : x.br ? "BRILHANTE" : x.sobe ? x.sobe.toUpperCase() : "×" + x.q) + "</em></div>"; }).join("") + "</div>" +
      (nov.length ? "<ul class='alb-pk-nov'>" + nov.slice(0, 3).map(function(n){ return "<li>" + I(n.k === "nivel" ? "star" : n.k === "desafio" ? "flag" : "medal", "i-xs") + esc(n.txt) + "</li>"; }).join("") + "</ul>" : "") +
      "<div class='alb-pk-bts'><button class='btn btn-primary' data-pk='post'>" + I("share", "i-xs") + (raro ? "Postar o peixe raro" : "Postar o pacote") + "</button>" + (nov.length ? "<button class='btn btn-outline' data-pk='alb'>" + I("grid", "i-xs") + "Colar no álbum</button><button class='btn btn-outline' data-pk='nov'>" + I("medal", "i-xs") + "Postar conquista</button>" : "") + "<button class='btn btn-ghost' data-pk='x'>Fechar</button></div></div>";
    document.body.appendChild(el); haptic(raro ? 120 : 60);
    requestAnimationFrame(function(){ el.classList.add("show"); });
    var fecha = function(){ el.classList.remove("show"); setTimeout(function(){ el.remove(); }, 300); };
    el.addEventListener("click", function(e){
      var b = e.target.closest("[data-pk]"); if(!b){ if(e.target === el) fecha(); return; }
      var a = b.getAttribute("data-pk"); fecha();
      if(a === "post") CF.stories.abrir(raro ? "figurinha" : "pacote", raro ? { pid: raro.pid } : { rid: r.id });
      else if(a === "alb"){ var pp = paginas(), ix = 0; pp.forEach(function(pg, i){ if(pg.l.some(function(q){ return q.id === cartas[0].pid; })) ix = i; }); AB.aba = "fig"; AB.fil = "pg"; AB.busca = ""; AB.pg = ix; setTimeout(function(){ abrir(); }, 320); }
      else if(a === "nov") CF.stories.abrir(nov[0].k === "nivel" ? "carteira" : "conquista", nov[0].post);
    });
    return true;
  }
  /* sem captura (ou só edição): conquistas novas viram aviso com atalho para postar */
  function avisarNovidades(){
    var l = novidades(); if(!l.length) return;
    setTimeout(function(){ haptic(40); toast(l[0].txt, "POSTAR", function(){ CF.stories.abrir(l[0].k === "nivel" ? "carteira" : "conquista", l[0].post); }); }, 3200);
  }

  /* ---------- placar da turma (cada um manda o seu código) ---------- */
  function b64(s){ return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(s){ s = s.replace(/-/g, "+").replace(/_/g, "/"); while(s.length % 4) s += "="; return decodeURIComponent(escape(atob(s))); }
  function nomeEu2(){ try{ return cfg.dono || nomeEu() || "Eu"; }catch(e){ return "Eu"; } }
  function codigo(){
    var D = dados(), top = D.Fl.filter(function(f){ return f.tam || f.peso; }).sort(function(a, b){ return (b.tam || 0) - (a.tam || 0) || (b.peso || 0) - (a.peso || 0); }).slice(0, 8).map(function(f){ return [f.pid, f.tam || 0, f.peso || 0]; });
    return "PescaCF#" + b64(JSON.stringify({ v: 2, n: nomeEu2(), x: D.xp, lv: D.nv.i, e: D.especies, p: D.peixes, s: D.saidas, m: top, a: Object.keys(D.F) }));
  }
  function lerCodigos(txt){
    var out = [], re = /PescaCF#([A-Za-z0-9_-]{10,})/g, m;
    while((m = re.exec(txt))){ try{ var o = JSON.parse(unb64(m[1])); if(o && o.n && num(o.x)) out.push({ n: String(o.n).slice(0, 24), x: +o.x, lv: +o.lv || 0, e: +o.e || 0, p: +o.p || 0, s: +o.s || 0, m: Array.isArray(o.m) ? o.m.slice(0, 8) : [], a: Array.isArray(o.a) ? o.a.filter(function(x){ return CFPeixes.porId[x]; }) : null, t: Date.now() }); }catch(e){} }
    return out;
  }
  function turma(){ return ls(KP, []); }
  function placar(){
    var D = dados(), eu = { n: nomeEu2(), x: D.xp, lv: D.nv.i, e: D.especies, p: D.peixes, s: D.saidas, eu: true, m: D.Fl.map(function(f){ return [f.pid, f.tam || 0, f.peso || 0]; }) };
    return [eu].concat(turma()).sort(function(a, b){ return b.x - a.x; });
  }

  /* ---------- comparar álbum com um amigo ---------- */
  function comparar(nome){
    var D = dados(), a = turma().filter(function(x){ return x.n === nome; })[0] || turma()[0]; if(!a) return null;
    var dele = {}; (a.a || a.m.map(function(x){ return x[0]; })).forEach(function(p){ dele[p] = 1; });
    var meu = {}; Object.keys(D.F).forEach(function(p){ meu[p] = 1; });
    var maior = {}; a.m.forEach(function(x){ maior[x[0]] = { tam: +x[1] || 0, peso: +x[2] || 0 }; });
    var ambos = Object.keys(meu).filter(function(p){ return dele[p]; });
    return { a: a, so_eu: Object.keys(meu).filter(function(p){ return !dele[p]; }), so_ele: Object.keys(dele).filter(function(p){ return !meu[p]; }), ambos: ambos,
      duelos: ambos.filter(function(p){ return maior[p] && (D.F[p].tam || D.F[p].peso); }).map(function(p){ return { pid: p, eu: { tam: D.F[p].tam || 0, peso: D.F[p].peso || 0 }, ele: maior[p] }; }), completo: !!a.a };
  }
  /* ---------- figurinha do dia: um peixe da época, igual para todo mundo no dia ---------- */
  function doDia(){
    var m = new Date().getMonth() + 1, l = CFPeixes.lista.filter(function(p){ return p.meses.indexOf(m) >= 0 && p.meses.length < 12 && p.grupo !== "protegido"; });
    if(!l.length) l = CFPeixes.lista; var d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    return l[(d * 7919) % l.length].id;
  }
  /* ---------- tenho repetida / preciso ---------- */
  function trocas(){
    var D = dados(), m = new Date().getMonth() + 1;
    var rep = D.Fl.filter(function(f){ return f.q >= 2; }).sort(function(a, b){ return b.q - a.q; });
    var falta = CFPeixes.lista.filter(function(p){ return !D.F[p.id] && p.meses.indexOf(m) >= 0 && p.grupo !== "protegido"; }).sort(function(a, b){ return dificuldade(a.id).n - dificuldade(b.id).n; });
    return { rep: rep, falta: falta };
  }
  function dificeis(){ return dados().Fl.slice().sort(function(a, b){ return b.dif.n - a.dif.n || a.ini - b.ini; }); }
  /* ---------- linha do tempo e aniversário ---------- */
  function linhaTempo(){
    var D = dados(), l = D.Fl.slice().sort(function(a, b){ return a.ini - b.ini; }), meses = {};
    l.forEach(function(f){ var d = new Date(f.ini), k = d.getFullYear() * 12 + d.getMonth(); meses[k] = (meses[k] || 0) + 1; });
    var ks = Object.keys(meses).map(Number); if(!ks.length) return null;
    var a = Math.min.apply(null, ks), b = Math.max(Math.max.apply(null, ks), new Date().getFullYear() * 12 + new Date().getMonth()), out = [], acc = 0;
    if(b - a > 23) a = b - 23;
    l.forEach(function(f){ var d = new Date(f.ini); if(d.getFullYear() * 12 + d.getMonth() < a) acc++; });
    for(var k = a; k <= b; k++){ acc += meses[k] || 0; out.push({ k: k, novos: meses[k] || 0, tot: acc }); }
    return { pts: out, primeira: l[0], ultima: l[l.length - 1], total: l.length };
  }
  function aniversario(){
    var D = dados(); if(!D.ini) return null;
    var i = new Date(D.ini), h = new Date(); h.setHours(0, 0, 0, 0);
    var anos = h.getFullYear() - i.getFullYear(), esta = new Date(h.getFullYear(), i.getMonth(), i.getDate()).getTime();
    var dias = Math.round((h.getTime() - new Date(i.getFullYear(), i.getMonth(), i.getDate()).getTime()) / 864e5);
    return { ini: D.ini, anos: anos, dias: dias, hoje: esta === h.getTime() && anos >= 1, prox: esta >= h.getTime() ? esta : new Date(h.getFullYear() + 1, i.getMonth(), i.getDate()).getTime() };
  }
  function avisos(){
    var a = aniversario(); if(!a) return [];
    var anos = new Date(a.prox).getFullYear() - new Date(a.ini).getFullYear(); if(anos < 1) return [];
    var t = a.prox + 9 * 36e5; if(t < Date.now() || t - Date.now() > 8 * 864e5) return [];
    return [{ id: "albaniv" + anos, t: t, titulo: anos + (anos > 1 ? " anos" : " ano") + " de Pesca CF", texto: "Hoje faz " + anos + (anos > 1 ? " anos" : " ano") + " da sua primeira pescaria no app. O post de aniversário já está pronto." }];
  }

  /* ---------- folha do álbum ---------- */
  var AB = { aba: "fig", pg: 0, fil: "pg", busca: "" };
  var KCOLA = "cf_alb_colar";
  function figHtml(p, D, nova){ var f = D.F[p.id], ne = f ? Object.keys(f.ed).length : 0;
    return "<button class='alb-fig r" + p.r + (f ? " tem n" + f.nv : " falta") + (f && f.br ? " br" : "") + (nova ? " colar" : "") + "' data-albf='" + p.id + "'><i>" + fotoMini(p.id) + "</i><span>" + (f ? esc(p.nome) : "?") + "</span>" + anzHtml(dificuldade(p.id).n) + (f ? "<em>×" + f.q + "</em>" : "") + (ne ? "<u class='alb-eds'>" + Object.keys(f.ed).map(function(e){ return "<s style='background:" + EDI[e].c + "'></s>"; }).join("") + "</u>" : "") + "</button>"; }
  function filtrados(D){
    var q = AB.busca.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), mes = new Date().getMonth() + 1;
    return CFPeixes.lista.filter(function(p){
      if(q && (p.nome + " " + (p.outros || "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").indexOf(q) < 0) return false;
      var f = D.F[p.id];
      if(AB.fil === "falta") return !f; if(AB.fil === "rep") return f && f.q > 1; if(AB.fil === "epoca") return (p.meses || []).indexOf(mes) >= 0;
      if(AB.fil === "dif") return dificuldade(p.id).n >= 4; if(AB.fil === "ed") return f && Object.keys(f.ed).length;
      return true;
    }).sort(function(a, b){ return AB.fil === "dif" ? dificuldade(b.id).n - dificuldade(a.id).n : 0; });
  }
  function gradeHtml(D, PG){
    var cola = ls(KCOLA, []), h = "";
    if(AB.fil === "pg" && !AB.busca.trim()){
      var pg = PG[AB.pg] || PG[0], tem = pg.l.filter(function(p){ return D.F[p.id]; }).length, ok = tem === pg.l.length;
      h += "<div class='alb-pg-t'><b>Página " + esc(pg.n) + "</b><span>" + tem + " de " + pg.l.length + "</span></div>";
      if(ok) h += "<div class='alb-completa'>" + I("trophy", "i-xs") + "<b>Página completa!</b><span>+50 pontos</span><button data-albpost='completa'>" + I("share", "i-xs") + "Postar</button></div>";
      h += "<div class='alb-grade" + (ok ? " ok" : "") + "'>" + pg.l.map(function(p){ return figHtml(p, D, cola.indexOf(p.id) >= 0); }).join("") + "</div>";
    }else{
      var l = filtrados(D);
      h += "<div class='alb-pg-t'><b>" + ({ falta: "Faltando", rep: "Repetidas", epoca: "Na época agora", dif: "Mais difíceis", ed: "Com edição especial", pg: "Busca" })[AB.fil] + "</b><span>" + l.length + "</span></div>";
      h += l.length ? "<div class='alb-grade'>" + l.map(function(p){ return figHtml(p, D, cola.indexOf(p.id) >= 0); }).join("") + "</div>" : "<p class='fx-nota'>Nenhuma figurinha aqui.</p>";
    }
    return h;
  }
  function iscasHtml(){
    if(!window.CFIscas) return ""; var I2 = iscasFig(), L2 = CFIscas.lista, t = L2.filter(function(x){ return I2[x.id]; }).length;
    return "<div class='fl-sec'>Figurinhas de isca <em>" + t + " de " + L2.length + "</em></div><div class='alb-iscas'>" + L2.map(function(x){ var a = I2[x.id], ft = CFIscas.foto(x.id);
      return "<div class='" + (a ? "tem" : "falta") + "'><i>" + (ft ? "<img src='" + ft + "' alt=''>" : I("worm")) + "</i><b>" + (a ? esc(x.nome) : "?") + "</b><small>" + (a ? "×" + a.q + " · " + Object.keys(a.peixes).length + (Object.keys(a.peixes).length === 1 ? " espécie" : " espécies") : "anote a isca na captura") + "</small></div>"; }).join("") + "</div>";
  }
  function folha(){
    if($("sheetAlbum")) return;
    var o = document.createElement("div"); o.className = "cfo z2"; o.id = "foAlbum"; document.body.appendChild(o);
    o.addEventListener("click", function(){ closeSheet("sheetAlbum"); });
    var s = document.createElement("div"); s.className = "cfs z2 tall"; s.id = "sheetAlbum";
    s.innerHTML = "<div class='sheet-handle'></div><div class='sheet-head'><div class='title'>Álbum do pescador</div><button class='close' data-close>" + I("close") + "</button></div><div class='sheet-body fx-body' id='albBody'></div>";
    document.body.appendChild(s);
    s.querySelector("[data-close]").addEventListener("click", function(){ closeSheet("sheetAlbum"); });
    $("albBody").addEventListener("click", clique);
  }
  function barra(v, t){ return "<i class='alb-bar'><em style='width:" + Math.round(Math.min(1, t ? v / t : 0) * 100) + "%'></em></i>"; }
  function fotoMini(p){ var f = window.CFPeixesFotos && CFPeixesFotos[p]; return f ? "<img src='" + f + "' alt='' loading='lazy'>" : (CFPeixes.desenho ? CFPeixes.desenho(p) : ""); }
  function render(){
    var D = dados(), nv = D.nv, h = "", PG = paginas();
    h += "<div class='alb-topo'><div class='alb-nv'><b>" + (nv.i + 1) + "</b><small>nível</small></div><div><small>Pescador</small><h3>" + esc(nv.n) + "</h3>" + barra(nv.xp - nv.de, nv.ate ? nv.ate - nv.de : 1) + "<p>" + nv.xp + " pontos" + (nv.prox ? " · faltam " + (nv.ate - nv.xp) + " para " + esc(nv.prox) : " · nível máximo") + "</p></div></div>";
    h += "<div class='alb-kpis'><div><b>" + D.especies + "</b><span>figurinhas</span></div><div><b>" + D.brilhantes + "</b><span>brilhantes</span></div><div><b>" + D.of.atual + "</b><span>fins de semana seguidos</span></div><div><b>" + D.desafiosFeitos + "</b><span>desafios</span></div></div>";
    h += "<div class='seg2 wide alb-abas'>" + [["fig", "Figurinhas"], ["des", "Desafios"], ["selos", "Selos"], ["turma", "Turma"]].map(function(a){ return "<button data-alba='" + a[0] + "' class='" + (AB.aba === a[0] ? "on" : "") + "'>" + a[1] + "</button>"; }).join("") + "</div>";
    if(AB.aba === "fig"){
      h += "<div class='alb-busca'>" + I("search", "i-xs") + "<input id='albBusca' type='search' placeholder='Procurar peixe' value='" + esc(AB.busca) + "'></div>";
      h += "<div class='alb-fil'>" + [["pg", "Páginas"], ["falta", "Faltando"], ["rep", "Repetidas"], ["epoca", "Na época"], ["dif", "Mais difíceis"], ["ed", "Edições"]].map(function(x){ return "<button class='pchip" + (AB.fil === x[0] ? " on" : "") + "' data-albfil='" + x[0] + "'>" + x[1] + "</button>"; }).join("") + "</div>";
      if(AB.fil === "pg") h += "<div class='alb-pgs'>" + PG.map(function(x, i){ var t = x.l.filter(function(p){ return D.F[p.id]; }).length; return "<button class='pchip" + (i === AB.pg ? " on" : "") + (t === x.l.length ? " ok" : "") + "' data-albp='" + i + "'>" + (t === x.l.length ? I("check", "i-xs") : "") + esc(x.n) + " <small>" + t + "/" + x.l.length + "</small></button>"; }).join("") + "</div>";
      h += "<div id='albGrade'>" + gradeHtml(D, PG) + "</div>";
      h += "<div class='alb-bts'><button class='btn btn-primary' data-albpost='pagina'>" + I("share", "i-xs") + "Postar esta página</button><button class='btn btn-outline' data-albpost='todas'>" + I("layers", "i-xs") + "Álbum em 3 stories</button><button class='btn btn-outline' data-albx='carrossel'>" + I("grid", "i-xs") + "Carrossel do feed</button></div>";
      h += "<div class='alb-mais'><button data-albpost='figdia'>" + I("sparkle", "i-xs") + "Figurinha do dia</button><button data-albpost='dificeis'>" + I("target", "i-xs") + "Mais difíceis</button><button data-albpost='trocas'>" + I("layers", "i-xs") + "Tenho e preciso</button><button data-albpost='faltam'>" + I("flag", "i-xs") + "Falta pouco</button><button data-albx='hd'>" + I("image", "i-xs") + "Página em alta</button><button data-albx='a4'>" + I("book", "i-xs") + "Imprimir (A4)</button></div>";
      h += "<div class='fl-sec'>Por dificuldade</div><div class='alb-difs'>" + porDif(D.F).map(function(x){ return "<div>" + anzHtml(x.n) + "<b>" + esc(x.nome) + "</b><span>" + x.t + " de " + x.de + "</span>" + barra(x.t, x.de) + "</div>"; }).join("") + "</div>";
      h += "<div class='fl-sec'>Edições especiais <em>" + D.edicoes + "</em></div><div class='alb-edl'>" + EDS.map(function(e){ var n2 = D.Fl.filter(function(f){ return f.ed[e.id]; }).length; return "<div><s style='background:" + e.c + "'></s><b>" + e.n + "</b><small>" + esc(e.txt) + "</small><em>" + n2 + "</em></div>"; }).join("") + "</div>";
      h += iscasHtml();
      h += "<div class='fl-sec'>Grupos para completar</div><div class='alb-grupos'>" + D.G.map(function(g){ return "<div class='" + (g.ok ? "ok" : "") + "'><b>" + (g.ok ? I("check", "i-xs") : "") + esc(g.n) + "</b><span>" + g.t + "/" + g.l.length + "</span>" + barra(g.t, g.l.length) + (g.ok ? "<button data-albsel='g:" + g.id + "'>" + I("share", "i-xs") + "Postar</button>" : "<small>" + g.l.filter(function(id){ return !D.F[id]; }).map(function(id){ return esc(CFPeixes.porId[id].nome); }).join(", ") + "</small>") + "</div>"; }).join("") + "</div>";
      h += "<p class='fx-nota'>Cada peixe pescado vira figurinha. Repetida soma no contador: com 5 vira bronze, 15 prata e 30 ouro. Brilhante: peixe acima do tamanho médio da espécie ou pego num dia de nota baixa. Edição especial: a mesma espécie pega à noite, na lua cheia, na chuva, com mar grosso ou o maior peixe do ano vale 8 pontos. Página completa vale 50.</p>";
    }else if(AB.aba === "des"){
      var Ds = D.Ds;
      h += "<div class='fl-sec'>Desafios de " + Ds.mesN + " <em>iguais para todo mundo</em></div>" + Ds.mes.map(desHtml).join("");
      h += "<div class='fl-sec'>Desafios do " + Ds.es.n + "</div>" + Ds.est.map(desHtml).join("");
      h += "<p class='fx-nota'>Os desafios do mês são sorteados pela data, então a turma toda recebe os mesmos 3 e pode comparar nos stories. Cada desafio cumprido vale 25 pontos.</p>";
    }else if(AB.aba === "selos"){
      h += "<div class='alb-selos'>" + D.S.map(function(s){ return "<div class='n" + s.nv + "'><i>" + I(s.ic) + "</i><b>" + esc(s.n) + "</b><span>" + s.v + " " + esc(s.txt) + "</span>" + (s.prox ? barra(s.v, s.prox) + "<small>próximo: " + s.prox + "</small>" : "<small>nível máximo</small>") + (s.nv ? "<button data-albsel='s:" + s.id + "'>" + I("share", "i-xs") + "Postar</button>" : "") + "</div>"; }).join("") + "</div>";
      h += "<div class='alb-bts'><button class='btn btn-outline' data-albpost='mapa'>" + I("map", "i-xs") + "Mapa do caiçara</button><button class='btn btn-outline' data-albpost='mural'>" + I("trophy", "i-xs") + "Mural de troféus</button><button class='btn btn-outline' data-albpost='linha'>" + I("chart", "i-xs") + "Linha do tempo</button></div>";
    }else{
      var pl = placar();
      h += "<div class='alb-placar'>" + pl.map(function(p, i){ return "<div class='" + (p.eu ? "eu" : "") + "'><b>" + (i + 1) + "º</b><span>" + esc(p.n) + "<small>" + esc(NIVEIS[p.lv] ? NIVEIS[p.lv][0] : "") + " · " + p.e + " espécies · " + p.p + " peixes</small></span><em>" + p.x + "</em>" + (p.eu ? "" : "<button data-albcmp='" + esc(p.n) + "' aria-label='Comparar'>" + I("users", "i-xs") + "</button><button data-albdel='" + esc(p.n) + "' aria-label='Tirar'>" + I("close", "i-xs") + "</button>") + "</div>"; }).join("") + "</div>";
      h += "<div class='alb-bts'><button class='btn btn-primary' data-albpost='placar'>" + I("share", "i-xs") + "Postar o placar</button><button class='btn btn-outline' data-albx='cod'>" + I("copy", "i-xs") + "Copiar meu código</button><button class='btn btn-outline' data-albpost='carteira'>" + I("user", "i-xs") + "Minha carteirinha</button></div>";
      h += "<div class='fl-sec'>Adicionar amigo</div><textarea id='albCod' class='st-onde' rows='3' placeholder='Cole aqui a mensagem ou o código PescaCF# que o amigo mandou'></textarea><button class='btn btn-outline' data-albx='add' style='margin-top:8px;width:100%'>" + I("plus", "i-xs") + "Adicionar ao placar</button>";
      h += "<p class='fx-nota'>O app não tem servidor: cada amigo copia o código dele (aqui ou na legenda da carteirinha) e manda para você. O código leva só o nome, os pontos e os maiores peixes. Nada de lugar.</p>";
    }
    $("albBody").innerHTML = h;
    if(AB.aba === "fig"){ var bu = $("albBusca"); if(bu) bu.addEventListener("input", function(){ AB.busca = bu.value; var g = $("albGrade"); if(g) g.innerHTML = gradeHtml(dados(), paginas()); });
      if(ls(KCOLA, []).length) setTimeout(function(){ lsSet(KCOLA, []); }, 1600); }
  }
  function desHtml(d){ return "<div class='alb-des" + (d.ok ? " ok" : "") + "'><i>" + I(d.ok ? "check" : "flag") + "</i><span><b>" + esc(d.n) + "</b><small>" + esc(d.txt) + "</small>" + barra(d.v, d.meta) + "</span><em>" + d.v + "/" + d.meta + "</em>" + (d.ok ? "<button data-albsel='d:" + d.chave + "'>" + I("share", "i-xs") + "</button>" : "") + "</div>"; }
  function clique(e){
    var b;
    if((b = e.target.closest("[data-alba]"))){ haptic(6); AB.aba = b.getAttribute("data-alba"); render(); return; }
    if((b = e.target.closest("[data-albp]"))){ haptic(6); AB.pg = +b.getAttribute("data-albp"); render(); return; }
    if((b = e.target.closest("[data-albfil]"))){ haptic(6); AB.fil = b.getAttribute("data-albfil"); render(); return; }
    if((b = e.target.closest("[data-albf]"))){ var p = b.getAttribute("data-albf"); haptic(8); if(dados().F[p]) zoom(p); else { try{ closeSheet("sheetAlbum"); openPeixe(p); }catch(er){ toast("Ainda falta pescar esse."); } } return; }
    if((b = e.target.closest("[data-albsel]"))){ haptic(8); CF.stories.abrir("conquista", { sel: b.getAttribute("data-albsel") }); return; }
    if((b = e.target.closest("[data-albcmp]"))){ haptic(8); CF.stories.abrir("compara", { amigo: b.getAttribute("data-albcmp") }); return; }
    if((b = e.target.closest("[data-albdel]"))){ var nm = b.getAttribute("data-albdel"); lsSet(KP, turma().filter(function(x){ return x.n !== nm; })); render(); return; }
    if((b = e.target.closest("[data-albpost]"))){
      haptic(8); var a = b.getAttribute("data-albpost");
      if(a === "pagina") CF.stories.abrir("album", { pg: AB.pg });
      else if(a === "completa") CF.stories.abrir("album", { pg: AB.pg });
      else if(a === "todas") albumSeq();
      else CF.stories.abrir(a, {});
      return;
    }
    if((b = e.target.closest("[data-albx]"))){
      var x = b.getAttribute("data-albx");
      if(x === "carrossel"){ carrossel(); return; }
      if(x === "hd"){ toast("Montando a página em alta…"); CF.stories.paginaHD(AB.pg).then(function(d){ salvarImgs([d], "pagina"); }, function(){ toast("Não deu para montar agora."); }); return; }
      if(x === "a4"){ var n0 = dados().Fl.length; if(!n0){ toast("Pesque o primeiro peixe para começar o álbum."); return; } toast("Montando " + Math.ceil(n0 / 9) + (n0 > 9 ? " folhas" : " folha") + " A4…"); CF.stories.folhaA4().then(function(l){ salvarImgs(l, "a4"); }, function(){ toast("Não deu para montar agora."); }); return; }
      if(x === "cod"){ var t = "Meu placar no app Pesca CF. Cole no Álbum, aba Turma:\n" + codigo(); try{ if(APP && APP.copiarTexto) APP.copiarTexto(t); else navigator.clipboard.writeText(t); }catch(er){} toast("Código copiado. Mande para a turma."); }
      if(x === "add"){ var l = lerCodigos(($("albCod") || {}).value || ""); if(!l.length){ toast("Não achei nenhum código PescaCF# nesse texto."); return; } var T = turma(); l.forEach(function(n){ T = T.filter(function(y){ return y.n !== n.n; }); T.push(n); }); lsSet(KP, T.slice(-20)); toast(l.length > 1 ? l.length + " amigos no placar." : l[0].n + " entrou no placar."); render(); }
    }
  }
  function salvarImgs(l, tipo){
    var b64 = l.map(function(d){ return d.split(",")[1]; });
    if(APP && APP.salvarGaleria){ APP.salvarGaleria(JSON.stringify({ fotos: b64 })); toast(tipo === "a4" ? "Salvo na galeria. Imprima em A4, tamanho real (100%), em papel adesivo." : "Página salva na galeria."); return; }
    l.forEach(function(d, i){ var a = document.createElement("a"); a.href = d; a.download = "pesca-cf-" + tipo + (l.length > 1 ? "-" + (i + 1) : "") + (d.indexOf("image/png") > 0 ? ".png" : ".jpg"); a.click(); });
  }
  /* álbum inteiro em no máximo 3 stories: as páginas com mais figurinhas */
  function albumSeq(){
    var D = dados(), PG = paginas().map(function(p, i){ return { i: i, t: p.l.filter(function(q){ return D.F[q.id]; }).length }; }).filter(function(x){ return x.t; }).sort(function(a, b){ return b.t - a.t; }).slice(0, 3).sort(function(a, b){ return a.i - b.i; });
    if(!PG.length){ toast("Pesque o primeiro peixe para começar o álbum."); return; }
    toast("Montando " + PG.length + (PG.length > 1 ? " stories…" : " story…"));
    PG.reduce(function(pr, x, j){ return pr.then(function(l){ return CF.stories.gerar("album", { pg: x.i, idx: j + 1, tot: PG.length }).then(function(d){ l.push(d); return l; }, function(){ return l; }); }); }, Promise.resolve([])).then(function(l){
      if(!l.length){ toast("Não deu para montar agora."); return; }
      enviarFotos(l, "Meu álbum de peixes de Ubatuba: " + D.especies + " de " + CFPeixes.lista.length + " figurinhas. Monte o seu no app Pesca CF.", false);
    });
  }
  function anzHtml(n){ var h = "<b class='alb-anz d" + n + "'>"; for(var i = 0; i < 5; i++) h += "<i class='" + (i < n ? "on" : "") + "'></i>"; return h + "</b>"; }
  /* figurinha grande que vira: frente com os dados, verso com as dicas */
  function zoom(pid){
    var el = $("albZoom"); if(el) el.remove();
    el = document.createElement("div"); el.id = "albZoom"; el.className = "alb-zoom";
    var p = CFPeixes.porId[pid], d = dificuldade(pid);
    var f0 = dados().F[pid], eds = f0 ? Object.keys(f0.ed) : [], br = f0 && f0.br;
    el.innerHTML = "<div class='alb-zc'><div class='alb-zcard" + (br || d.n >= 5 ? " brilha" : "") + "'><img class='fr' alt=''><img class='vs' alt=''><b class='alb-zbri'></b></div></div><p class='alb-zdica'>Toque para virar · incline o celular para ver o brilho</p>" +
      (eds.length ? "<div class='alb-zeds'><button class='pchip on' data-zed=''>Normal</button>" + eds.map(function(e){ return "<button class='pchip' data-zed='" + e + "'><s style='background:" + EDI[e].c + "'></s>" + EDI[e].n + "</button>"; }).join("") + "</div>" : "") +
      "<div class='alb-zbts'><button class='btn btn-primary' data-zb='story'>" + I("share", "i-xs") + "Postar no story</button><button class='btn btn-outline' data-zb='status'>" + I("play", "i-xs") + "Status girando</button><button class='btn btn-outline' data-zb='fv'>" + I("layers", "i-xs") + "Frente e verso</button><button class='btn btn-outline' data-zb='png'>" + I("image", "i-xs") + "Adesivo</button><button class='btn btn-outline' data-zb='leg'>" + I("copy", "i-xs") + "Copiar legenda</button><button class='btn btn-ghost' data-zb='x'>Fechar</button></div>";
    document.body.appendChild(el); requestAnimationFrame(function(){ el.classList.add("show"); });
    var card = el.querySelector(".alb-zcard");
    var ED = "", carrega = function(){ el._png = null; Promise.all([CF.stories.cartaImg(pid, { lado: "frente", ed: ED }), CF.stories.cartaImg(pid, { lado: "verso", ed: ED })]).then(function(r){ el.querySelector(".fr").src = r[0]; el.querySelector(".vs").src = r[1]; el._png = r[0]; }); };
    carrega();
    /* inclinar: giroscópio do celular ou o dedo arrastando */
    var zc = el.querySelector(".alb-zc"), inc = function(gx, gy){ zc.style.setProperty("--rx", (-gy * 12).toFixed(1) + "deg"); zc.style.setProperty("--ry", (gx * 14).toFixed(1) + "deg"); zc.style.setProperty("--gx", (50 + gx * 45).toFixed(0) + "%"); zc.style.setProperty("--gy", (50 + gy * 45).toFixed(0) + "%"); };
    var ori = function(ev){ if(ev.gamma === null || ev.beta === null) return; inc(Math.max(-1, Math.min(1, ev.gamma / 30)), Math.max(-1, Math.min(1, (ev.beta - 45) / 30))); };
    window.addEventListener("deviceorientation", ori);
    zc.addEventListener("pointermove", function(ev){ if(ev.pointerType === "mouse" && !ev.buttons) return; var r2 = zc.getBoundingClientRect(); inc(Math.max(-1, Math.min(1, (ev.clientX - r2.left) / r2.width * 2 - 1)), Math.max(-1, Math.min(1, (ev.clientY - r2.top) / r2.height * 2 - 1))); });
    zc.addEventListener("pointerleave", function(){ inc(0, 0); });
    var fecha = function(){ window.removeEventListener("deviceorientation", ori); el.classList.remove("show"); setTimeout(function(){ el.remove(); }, 250); };
    el.addEventListener("click", function(e){
      if(e.target.closest(".alb-zcard")){ haptic(8); card.classList.toggle("virada"); return; }
      var be = e.target.closest("[data-zed]"); if(be){ haptic(6); ED = be.getAttribute("data-zed"); el.querySelectorAll("[data-zed]").forEach(function(x){ x.classList.toggle("on", x === be); }); carrega(); return; }
      var b = e.target.closest("[data-zb]"); if(!b){ if(e.target === el) fecha(); return; }
      var a = b.getAttribute("data-zb"), txt = "Figurinha de " + p.nome + " no meu álbum: dificuldade " + d.n + " de 5 (" + d.nome.toLowerCase() + "). App Pesca CF.";
      if(a === "x"){ fecha(); return; }
      if(a === "story"){ fecha(); CF.stories.abrir("figurinha", { pid: pid, lado: card.classList.contains("virada") ? "verso" : "frente", ed: ED }); return; }
      if(a === "status"){ fecha(); toast("Gerando o vídeo da figurinha girando…"); CF.stories.abrir("figurinha", { pid: pid, video: "1", partes: "1", ed: ED }, "wa"); return; }
      if(a === "leg"){ var lg = legenda(pid); try{ if(APP && APP.copiarTexto) APP.copiarTexto(lg); else navigator.clipboard.writeText(lg); }catch(er){} toast("Legenda copiada. Cole no post."); return; }
      if(a === "fv"){ toast("Montando frente e verso…"); Promise.all([CF.stories.gerar("figurinha", { pid: pid, lado: "frente", idx: 1, tot: 2 }), CF.stories.gerar("figurinha", { pid: pid, lado: "verso", idx: 2, tot: 2 })]).then(function(l){ enviarFotos(l, txt, false); }); return; }
      if(a === "png"){ if(!el._png){ toast("Ainda montando, toque de novo."); return; } toast("No Instagram, abra a figurinha como adesivo por cima da sua foto."); enviarFotos([el._png], txt, false); }
    });
  }
  /* legenda pronta da figurinha: dificuldade, dica e hashtags */
  function legenda(pid){
    var p = CFPeixes.porId[pid], d = dificuldade(pid), f = dados().F[pid], sl = p.nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
    var l = [(f && f.n === 1 ? "Meu primeiro " : "Figurinha de ") + p.nome.toLowerCase() + (f && f.tam ? " (" + Math.round(f.tam) + " cm)" : "") + "!", "Dificuldade " + d.n + " de 5: " + d.nome.toLowerCase() + (d.porque ? ". " + d.porque.split(";")[0] : "") + "."];
    if(p.dica) l.push("Dica: " + p.dica);
    if(f && Object.keys(f.ed).length) l.push("Edição especial: " + Object.keys(f.ed).map(function(e){ return EDI[e].n.toLowerCase(); }).join(", ") + ".");
    l.push("Monte o seu álbum no app Pesca CF."); l.push(""); l.push("#" + sl + " #albumdepeixes #pescaubatuba #ubatuba #pescaria");
    return l.join("\n");
  }
  /* carrossel do feed: até 10 figurinhas em quadrado, uma por foto */
  function carrossel(){
    var l = dados().Fl.slice().sort(function(a, b){ return b.dif.n - a.dif.n || b.ult - a.ult; }).slice(0, 10);
    if(!l.length){ toast("Pesque o primeiro peixe para começar o álbum."); return; }
    toast("Montando " + l.length + (l.length > 1 ? " figurinhas…" : " figurinha…"));
    l.reduce(function(pr, f){ return pr.then(function(out){ return CF.stories.cartaImg(f.pid, { fundo: "quadrado" }).then(function(d){ out.push(d); return out; }, function(){ return out; }); }); }, Promise.resolve([])).then(function(out){
      toast("No Instagram, escolha Post: as " + out.length + " entram como carrossel.");
      enviarFotos(out, "Meu álbum de peixes de Ubatuba: " + dados().especies + " figurinhas. Arraste para ver. App Pesca CF.\n\n#ubatuba #pescaubatuba #albumdepeixes " + l.map(function(f){ return "#" + CFPeixes.porId[f.pid].nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, ""); }).slice(0, 6).join(" "), false);
    });
  }
  function abrir(aba){ folha(); if(aba) AB.aba = aba; render(); openSheet("sheetAlbum"); }

  /* botão na aba Peixes */
  function botao(){
    var pr = $("pxProg"); if(!pr || pr.querySelector(".alb-abre")) return;
    var D = dados(), b = document.createElement("button"); b.className = "alb-abre";
    b.innerHTML = I("grid", "i-xs") + "<span>Álbum · " + esc(D.nv.n) + "</span>" + (D.of.atual > 1 ? "<em>" + I("flame", "i-xs") + D.of.atual + "</em>" : "");
    b.addEventListener("click", function(e){ e.stopPropagation(); haptic(8); abrir(); });
    pr.appendChild(b);
  }
  function wire(){
    try{ if(!ls(KV, null)) lsSet(KV, foto(dados())); }catch(e){}
    var pr = $("pxProg"); if(pr && window.MutationObserver) new MutationObserver(function(){ setTimeout(botao, 0); }).observe(pr, { childList: true });
    botao();
  }
  return { EDS: EDS, EDI: EDI, iscasFig: iscasFig, porDif: porDif, quaseCompleta: quaseCompleta, legenda: legenda, dificuldade: dificuldade, DIFN: DIFN, comparar: comparar, turma: turma, doDia: doDia, trocas: trocas, dificeis: dificeis, wire: wire, abrir: abrir, dados: dados, figs: figs, paginas: paginas, grupos: grupos, selos: function(){ return dados().S; }, desafios: function(){ return dados().Ds; }, NIVF: NIVF, NIVEIS: NIVEIS, nivelDe: nivelDe,
    pacote: pacote, novidades: novidades, avisarNovidades: avisarNovidades, codigo: codigo, lerCodigos: lerCodigos, placar: placar, linhaTempo: linhaTempo, aniversario: aniversario, avisos: avisos, estacao: estacao, regiaoDe: regiaoDe, medio: medio };
})();
CF.album = Album;
function wireAlbum(){ Album.wire(); }
