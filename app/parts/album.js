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
  var NIVF = [{ n: "Figurinha", c: "#8fd9cb", min: 1 }, { n: "Bronze", c: "#c98b4f", min: 5 }, { n: "Prata", c: "#cfd8dc", min: 15 }, { n: "Ouro", c: "#f2c45a", min: 30 }, { n: "Mestre", c: "#c792ff", min: 50 }];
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
    { id: "ano", n: "Maior do ano", c: "#f2c45a", txt: "o maior peixe do ano, de todas as espécies" },
    { id: "saopedro", n: "São Pedro", c: "#ff9b6b", txt: "pego na semana do Dia do Pescador (22/6 a 6/7)" },
    { id: "tainha", n: "Temporada da tainha", c: "#7fb6d9", txt: "tainha ou parati pegos de maio a julho", pids: ["tainha", "parati"] }
  ];
  var EDI = {}; EDS.forEach(function(e){ EDI[e.id] = e; });
  function edicoesDe(r, c){
    var cd = r.cond || {}, h = parseInt(String(c.hora || r.hora || "12").split(":")[0], 10), o = [];
    if(isFinite(h) && (h >= 18 || h < 5)) o.push("noite");
    if(/cheia/i.test(String(cd.lua || ""))) o.push("lua");
    if(num(cd.chuva) && cd.chuva >= 60) o.push("chuva");
    if(num(cd.onda) && cd.onda >= 1.5) o.push("mar");
    try{ o = o.concat(CF.caicara.edicoes(r, c)); }catch(e){}
    return o;
  }
  /* figurinhas de isca: pela isca anotada em cada captura */
  function iscasFig(){
    var I = {};
    try{ regs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var id = c.isca && CFIscas.deTexto ? CFIscas.deTexto(c.isca) : null; if(!id) return; var t = tsR(r), x = I[id] || (I[id] = { id: id, q: 0, ini: t, peixes: {} }); x.q += +c.qtd || 1; if(t < x.ini) x.ini = t; var pd = pidDe(c); if(pd) x.peixes[pd] = 1; }); }); }catch(e){}
    return I;
  }
  /* medida mínima (o menor valor da regra, em cm) */
  function minLegal(pid){ var L = typeof LEGAL_PEIXES !== "undefined" && LEGAL_PEIXES[pid]; if(!L || L.n !== "tamanho") return 0; var m = String(L.min || "").match(/\d+(?=\s*cm)/g); return m ? Math.min.apply(null, m.map(Number)) : 0; }
  function abaixo(c){ var pid = pidDe(c), mn = pid ? minLegal(pid) : 0; return !!(mn && +c.tam > 0 && +c.tam < mn && !c.solto); }
  /* foto sorteada em cada captura: as raras só saem para peixe raro ou momento raro (edição especial ou peixe grande) */
  function hashStr(t){ var h = 2166136261; for(var i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function nFotos(pid){ return 1 + (((window.CFPeixesFotosVar || {})[pid]) || []).length; }
  /* dificuldade de cada foto: 0 a principal, 1 comum (3 chances), 2 difícil (1 chance), 3 rara (só em peixe raro ou momento raro) */
  function fotoInfo(pid, v){ var l = (window.CFPeixesFotosVar || {})[pid] || []; return v > 0 ? l[v - 1] || null : null; }
  function fotoDif(pid, v){ var x = fotoInfo(pid, v); return x ? (x.dif || (x.rara ? 3 : 1)) : 0; }
  function fotoRara(pid, v){ return fotoDif(pid, v) >= 3; }
  var PESO = [4, 3, 1, 1];
  function sorteiaFoto(pid, chave, raro){
    var n = nFotos(pid), pool = []; if(n <= 1) return 0;
    for(var v = 0; v < n; v++){ var d = fotoDif(pid, v); if(d >= 3 && !raro) continue; for(var k = 0; k < PESO[d]; k++) pool.push(v); }
    return pool[Math.floor(hashStr(chave) * pool.length) % pool.length];
  }
  /* chance de sair cada foto numa captura comum e num momento raro (em %) */
  function chanceFoto(pid, v){
    var n = nFotos(pid), t0 = 0, t1 = 0; for(var i = 0; i < n; i++){ var d = fotoDif(pid, i); t1 += PESO[d]; if(d < 3) t0 += PESO[d]; }
    var d0 = fotoDif(pid, v); return { comum: d0 >= 3 ? 0 : Math.round(PESO[d0] / t0 * 100), raro: Math.round(PESO[d0] / t1 * 100) };
  }

  /* ---------- variações da figurinha: raridade, como desbloquear e Únicas ---------- */
  var RAR = [{ n: "Comum", c: "#9fb3b8" }, { n: "Incomum", c: "#5fd39a" }, { n: "Rara", c: "#5fb3ff" }, { n: "Épica", c: "#c792ff" }, { n: "Única", c: "#ffd36a" }];
  var EDR = { noite: 1, lua: 2, chuva: 2, mar: 2, ano: 3, saopedro: 2, tainha: 2 };
  var UNS = [
    { id: "juntos", n: "Primeiro juntos", ic: "users", txt: "duas pessoas da casa pegam esta espécie na mesma saída" },
    { id: "recorde", n: "Recorde da casa", ic: "trophy", txt: "o maior já registrado neste celular, acima do tamanho médio. Se alguém passar, a figurinha muda de dono" },
    { id: "casal", n: "Data do casal", ic: "calendar", txt: "pego no aniversário de namoro ou de casamento (cadastre as datas no álbum)" },
    { id: "feriado", n: "Feriado", ic: "calendar", txt: "pego num feriado nacional, de SP ou de Ubatuba" },
    { id: "dourada", n: "Hora dourada", ic: "sun", txt: "pego na meia hora do nascer ou do pôr do sol", sec: "Quando o sol encosta no mar, ele aparece" },
    { id: "meianoite", n: "Meia-noite", ic: "moon", txt: "pego entre 0h e 1h" },
    { id: "abreano", n: "Abre o ano", ic: "star", txt: "o primeiro peixe do ano na casa" },
    { id: "guardiao", n: "Guardião", ic: "release", txt: "peixe acima da medida mínima (ou do tamanho médio) devolvido à água" },
    { id: "dobradinha", n: "Dobradinha", ic: "users", txt: "duas pessoas da casa pegam esta espécie com até 10 minutos de diferença (anote a hora de cada captura)" },
    { id: "viajante", n: "Viajante", ic: "map", txt: "pego em 3 lugares diferentes" },
    { id: "aniver", n: "Aniversário da captura", ic: "calendar", txt: "pego de novo no mesmo dia e mês da primeira captura, um ano ou mais depois", sec: "Uma volta inteira do sol e ele volta" },
    { id: "sizigia", n: "Maré de sizígia", ic: "tide", txt: "pego no dia exato da lua nova ou cheia, quando a maré é a mais forte", sec: "Quando sol e lua puxam a água juntos" },
    { id: "frente", n: "Frente fria", ic: "wind", txt: "pego com vento sul de 20 km/h ou mais e ar frio (com a previsão salva na captura)", sec: "O vento que vem do sul traz surpresa" }
  ];
  var UNI = {}; UNS.forEach(function(u){ UNI[u.id] = u; });
  var KDC = "cf_alb_datas", KVV = "cf_alb_vv", KAV = "cf_alb_avvar";
  /* nascer e pôr do sol em Ubatuba (minutos do dia, hora de Brasília), cálculo astronômico sem internet */
  function solHoras(t){
    var d = new Date(t), N = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5), la = -23.43 * Math.PI / 180, lo = -45.07, R2 = Math.PI / 180;
    var g = 2 * Math.PI / 365 * (N - 1), eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * R2) / (Math.cos(la) * Math.cos(dec)) - Math.tan(la) * Math.tan(dec)) / R2;
    return { nasce: 720 - 4 * (lo + ha) - eq - 180, poe: 720 - 4 * (lo - ha) - eq - 180 };
  }
  function hm2(m){ m = Math.round(m); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function feriadoEm(t){ try{ if(typeof Feriados === "undefined") return ""; var d = new Date(t); d.setHours(0, 0, 0, 0); var b = Feriados.emFeriado(t); return b && b.fer.indexOf(d.getTime()) >= 0 ? b.n : ""; }catch(e){ return ""; } }
  function datasCasal(){ return ls(KDC, {}); }
  function dataCasal(data){ var dc = datasCasal(), md = String(data || "").slice(5, 10); if(!md) return ""; if(dc.namoro && dc.namoro.slice(5, 10) === md) return "aniversário de namoro"; if(dc.casamento && dc.casamento.slice(5, 10) === md) return "aniversário de casamento"; return ""; }
  function luaIl(r, t){ var cd = r.cond || {}; if(num(cd.luaIlum)) return cd.luaIlum; try{ return Math.round(CFPrev.moon(new Date(t)).illum * 100); }catch(e){ return null; } }
  function lugarK(r){ if(num(r.lat) && num(r.lon)) return (Math.round(r.lat * 50) / 50) + "," + (Math.round(r.lon * 50) / 50); var l = sem(r.local).trim(); return l || null; }
  var FRIO = ["S", "SSW", "SW", "SSE"];
  /* recorde da casa por espécie: todos de quem pesca neste celular, com quem já teve o recorde antes */
  function recordes(semId){
    var Rc = {};
    regs().filter(function(r){ return r.id !== semId; }).sort(function(a, b){ return tsR(a) - tsR(b); }).forEach(function(r){ (r.capturas || []).forEach(function(c){
      var pid = pidDe(c), p = pid && CFPeixes.porId[pid]; if(!p || abaixo(c) || !(+c.tam > 0)) return; var md = medio(p); if(md && +c.tam < md) return;
      var x = Rc[pid] || (Rc[pid] = { tam: 0, sup: [] }), q = c.quem || nomeEu2();
      if(+c.tam > x.tam){ if(x.quem && x.quem !== q) x.sup.push({ quem: x.quem, tam: x.tam, data: x.data }); x.tam = +c.tam; x.quem = q; x.t = tsR(r); x.data = r.data; }
    }); });
    return Rc;
  }
  /* o primeiro registro com peixe de cada ano (Abre o ano) */
  function abreAnos(semId){
    var A = {}; regs().forEach(function(r){ if(r.id === semId || !(r.capturas || []).some(function(c){ var pd = pidDe(c); return pd && CFPeixes.porId[pd] && !abaixo(c); })) return; var t = tsR(r), y = new Date(t).getFullYear(); if(!A[y] || t < A[y].t) A[y] = { t: t, id: r.id }; });
    var o = {}; Object.keys(A).forEach(function(y){ o[A[y].id] = +y; }); return o;
  }
  function variacoes(pid, f){
    var p = CFPeixes.porId[pid], md = medio(p), mn = minLegal(pid), l = [], temU = !!(f && f.un && Object.keys(f.un).length);
    l.push({ k: "base", tipo: "base", n: "Normal", r: 0, txt: "pegue qualquer " + p.nome.toLowerCase() + (mn ? " de " + mn + " cm ou mais" : ""), tem: f ? { t: f.ini, data: f.rIni && f.rIni.data } : null });
    for(var v = 1; v < nFotos(pid); v++){ var fi = fotoInfo(pid, v) || {}, dd = fotoDif(pid, v), ch = chanceFoto(pid, v), tipoT = fi.tn ? "outro tipo de " + p.nome.toLowerCase() + (fi.sci ? " (" + fi.sci + ")" : "") + ". " : "";
      l.push({ k: "f" + v, tipo: "foto", v: v, n: fi.tn || (dd >= 3 ? "Foto rara" : "Foto " + (v + 1)), sci: fi.sci || "", r: dd >= 3 ? 3 : dd === 2 ? 2 : 1, txt: tipoT + (dd >= 3 ? "Sai no sorteio só em peixe muito difícil, numa edição especial ou acima do tamanho médio (chance de " + ch.raro + "% nesses momentos)" : "Sai no sorteio de cada captura: chance de " + ch.comum + "% em cada peixe" + (dd === 2 ? ", foto difícil" : "")), tem: f && f.vars[v] ? f.vars[v] : null }); }
    l.push({ k: "br", tipo: "br", n: "Brilhante", r: 2, txt: "pegue acima do tamanho médio" + (md ? " (" + Math.round(md) + " cm)" : "") + " ou num dia de nota de pesca baixa", tem: f && f.br ? { t: f.ini } : null });
    EDS.forEach(function(e){ if(e.pids && e.pids.indexOf(pid) < 0) return; l.push({ k: "e:" + e.id, tipo: "ed", ed: e.id, n: e.n, r: EDR[e.id], txt: e.txt, tem: f && f.ed[e.id] ? f.ed[e.id] : null }); });
    UNS.forEach(function(u){ var tem = f && f.un && f.un[u.id] ? f.un[u.id] : null; l.push({ k: "u:" + u.id, tipo: "un", un: u.id, n: u.n, r: 4, ic: u.ic, txt: u.txt, sec: u.sec && !tem && !temU ? u.sec : "", tem: tem }); });
    return l;
  }
  function contaVar(pid, f){ var l = variacoes(pid, f); return { tem: l.filter(function(x){ return x.tem; }).length, tot: l.length, un: l.filter(function(x){ return x.tem && x.r === 4; }).length, max: l.reduce(function(m, x){ return x.tem && x.r > m ? x.r : m; }, -1) }; }
  /* silhueta: o peixe em preto com o brilho da raridade; rev 1 a 3 mostra a cor da cauda para a cabeça */
  function silh(pid, v, rar, rev){ var im = fotoMini(pid, v || 0); return "<span class='alb-sil' style='--rc:" + RAR[rar || 0].c + (rev ? ";--rev:" + (100 - rev * 25) + "%" : "") + "'><span class='s'>" + im + "</span>" + (rev ? "<span class='c'>" + im + "</span>" : "") + "</span>"; }
  /* pistas da figurinha que falta: cada uma revela um pedaço da cor */
  var AMB = { k: "", s: null };
  function ambientes(){ var k = CACHE.k; if(AMB.k === k && AMB.s) return AMB.s; var s = {}; regs().forEach(function(r){ var a = ambiente(r); if(a) s[a === "rio" ? "mangue" : a] = 1; if(r.modo === "pier") s.pier = 1; }); AMB.k = k; AMB.s = s; return s; }
  function pistas(pid, D){
    var p = CFPeixes.porId[pid], pars = (p.parecidos || []).filter(function(x){ return D.F[x]; }), am = ambientes(), hb = { praia: "praia", costao: "costão", pier: "píer", mangue: "rio e mangue", barco: "barco" };
    var noHab = (p.hab || []).filter(function(h){ return am[h]; });
    return [
      { ok: noHab.length > 0, txt: noHab.length ? "Vocês já pescaram onde ele vive (" + noHab.map(function(h){ return hb[h]; }).join(", ") + ")" : "Pesque onde ele vive: " + (p.hab || []).map(function(h){ return hb[h] || h; }).join(", ") },
      { ok: pars.length > 0, txt: pars.length ? "Vocês já pegaram um parecido: " + pars.map(function(x){ return CFPeixes.porId[x].nome; }).join(", ") : (p.parecidos || []).length ? "Pegue um parecido: " + p.parecidos.filter(function(x){ return CFPeixes.porId[x]; }).map(function(x){ return CFPeixes.porId[x].nome; }).join(", ") : "Pegue um peixe da mesma família" },
      { ok: !!D.Q[pid], txt: D.Q[pid] ? "Ele já escapou " + D.Q[pid].n + (D.Q[pid].n > 1 ? " vezes" : " vez") : "Chegue perto: anote quando ele escapar" }
    ];
  }
  function revela(pid, D){ return pistas(pid, D).filter(function(x){ return x.ok; }).length; }
  function quaseLa(pid, D){ return !D.F[pid] && (!!D.Q[pid] || revela(pid, D) >= 2); }
  /* próxima data de uma fase da lua (para a dica do momento) */
  function proxLua(cheia){ try{ var h = new Date(); h.setHours(21, 0, 0, 0); for(var i = 0; i < 32; i++){ var d = new Date(h.getTime() + i * 864e5), il = CFPrev.moon(d).illum * 100; if(cheia ? il >= 97 : il <= 3) return d.getTime(); } }catch(e){} return 0; }
  function quandoTxt(t){ var h = new Date(); h.setHours(0, 0, 0, 0); var n = Math.round((new Date(t).setHours(0, 0, 0, 0) - h.getTime()) / 864e5); return n <= 0 ? "hoje" : n === 1 ? "amanhã" : "em " + n + " dias (" + new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + ")"; }
  function dicaMomento(pid, x){
    var p = CFPeixes.porId[pid], MSN = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"], mes = new Date().getMonth() + 1, ep = (p.meses || []).indexOf(mes) >= 0, l = [];
    l.push(ep ? "Ele está na época agora." : (p.meses || []).length ? "Época: " + p.meses.map(function(m){ return MSN[m - 1]; }).join(", ") + "." : "");
    var k = x.ed || x.un || x.tipo;
    if(k === "lua" || k === "sizigia"){ var lc = proxLua(true), ln = proxLua(false); if(k === "lua" && lc) l.push("Próxima lua cheia: " + quandoTxt(lc) + "."); if(k === "sizigia"){ var pr = Math.min(lc || 9e15, ln || 9e15); if(pr < 9e15) l.push("Próxima lua " + (pr === lc ? "cheia" : "nova") + ": " + quandoTxt(pr) + "."); } }
    if(k === "dourada"){ var sh = solHoras(Date.now()); l.push("Hoje o sol nasce às " + hm2(sh.nasce) + " e se põe às " + hm2(sh.poe) + "."); }
    if(k === "feriado"){ try{ var b = Feriados.proximo(); if(b) l.push("Próximo feriado: " + b.n + ", " + quandoTxt(b.ini) + "."); }catch(e){} }
    if(k === "casal"){ var dc = datasCasal(); if(!dc.namoro && !dc.casamento) l.push("Cadastre as datas do casal no fim da aba Figurinhas."); }
    if(k === "br"){ var md = medio(p); if(md) l.push("Tamanho médio: " + Math.round(md) + " cm."); }
    if(k === "guardiao"){ var mn = minLegal(pid) || Math.round(medio(p) || 0); if(mn) l.push("Solte um de " + mn + " cm ou mais e marque \"devolvido\"."); }
    if(p.isca && x.r >= 1) l.push("Isca: " + p.isca + ".");
    return l.filter(Boolean).join(" ");
  }
  /* trilha de variações (zoom, ficha do peixe e figurinha que falta) */
  function trilhaHtml(pid, f, sel){
    var l = variacoes(pid, f), t = l.filter(function(x){ return x.tem; }).length, vv = ls(KVV, {}), novas = [];
    var h = "<div class='alb-tri'><div class='alb-tri-t'><b>Variações</b><span>" + t + " de " + l.length + "</span>" + barra(t, l.length) + "</div><div class='alb-tri-l'>" + l.map(function(x){
      var nova = x.tem && f && vv[pid + "|" + x.k] === undefined && vv[pid + "|base"] !== undefined; if(x.tem && f) novas.push(pid + "|" + x.k);
      return "<button class='alb-tv r" + x.r + (x.tem ? " tem" : " falta") + (nova ? " revela" : "") + (sel === x.k ? " on" : "") + "' data-tv='" + x.k + "' style='--rc:" + RAR[x.r].c + "'><i>" + (x.tem ? fotoMini(pid, x.tipo === "foto" ? x.v : f ? f.v : 0) : silh(pid, x.tipo === "foto" ? x.v : 0, x.r)) + (x.tem ? "" : "<u>" + I("lock", "i-xs") + "</u>") + (x.r === 4 && x.ic ? "<s>" + I(x.ic, "i-xs") + "</s>" : "") + "</i><b>" + (x.sec ? "???" : esc(x.n)) + "</b><small>" + RAR[x.r].n + "</small></button>"; }).join("") + "</div><div class='alb-tri-i' id='albTriI'></div></div>";
    if(novas.length) setTimeout(function(){ var a = ls(KVV, {}); novas.forEach(function(k){ if(a[k] === undefined) a[k] = Date.now(); }); lsSet(KVV, a); }, 2500);
    return h;
  }
  function triInfo(pid, f, k){
    var x = variacoes(pid, f).filter(function(y){ return y.k === k; })[0]; if(!x) return "";
    var h = "<div class='alb-tri-c' style='--rc:" + RAR[x.r].c + "'><b>" + (x.sec ? "Variação secreta" : esc(x.n)) + " <em>" + RAR[x.r].n + (x.r === 4 ? " · 1 de 1" : "") + "</em></b>";
    if(x.tem){
      var quem = x.tem.quem ? " por " + esc(x.tem.quem) : "", dt = x.tem.data ? brDate(x.tem.data) : x.tem.t ? new Date(x.tem.t).toLocaleDateString("pt-BR") : "";
      h += "<p>" + I("check", "i-xs") + "Conquistada" + (dt ? " em " + dt : "") + quem + (x.tem.ex ? " · " + esc(x.tem.ex) : "") + ".</p>";
      if(x.un === "recorde" && f.rec && f.rec.sup.length) h += "<p class='sup'>Recorde superado: antes era de " + f.rec.sup.map(function(s){ return esc(s.quem) + " (" + Math.round(s.tam) + " cm)"; }).join(", ") + ".</p>";
    }else{
      h += x.sec ? "<p class='enig'>\"" + esc(x.sec) + "\"</p><small>Ela se revela quando vocês conquistarem a primeira Única deste peixe.</small>" : "<p><b>Como desbloquear:</b> " + esc(x.txt) + ".</p><small>" + esc(dicaMomento(pid, x)) + "</small>";
      if(f && f.recSup && x.un === "recorde") h += "<p class='sup'>Recorde superado por " + esc(f.recSup.quem) + " (" + Math.round(f.recSup.tam) + " cm).</p>";
    }
    return h + "</div>";
  }
  /* vitrine das Únicas conquistadas */
  function unicasLista(D){ var l = []; D.Fl.forEach(function(f){ Object.keys(f.un || {}).forEach(function(u){ l.push({ pid: f.pid, u: u, x: f.un[u] }); }); }); return l.sort(function(a, b){ return b.x.t - a.x.t; }); }
  function vitrineHtml(D){
    var l = unicasLista(D), dc = datasCasal();
    var h = "<div class='fl-sec'>Únicas da casa <em>" + l.length + " de " + D.Fl.length * UNS.length + "</em></div>";
    h += l.length ? "<div class='alb-vit'>" + l.map(function(o){ var p = CFPeixes.porId[o.pid], u = UNI[o.u]; return "<button data-albu='" + o.pid + "|" + o.u + "'><i>" + fotoMini(o.pid, D.F[o.pid].v) + "<s>" + I(u.ic, "i-xs") + "</s></i><b>" + esc(u.n) + "</b><span>" + esc(p.nome) + "</span><small>" + (o.x.quem ? esc(o.x.quem) + " · " : "") + (o.x.data ? brDate(o.x.data) : "") + "</small><em>1 de 1</em></button>"; }).join("") + "</div>" : "<p class='fx-nota'>Nenhuma Única ainda. Cada peixe tem " + UNS.length + " Únicas, que só podem ser ganhas uma vez: veja como em cada figurinha.</p>";
    h += "<div class='alb-datas'><b>" + I("calendar", "i-xs") + "Datas do casal</b><small>Para a Única \"Data do casal\". Ficam só neste celular.</small><label>Namoro<input type='date' data-albdc='namoro' value='" + esc(dc.namoro || "") + "'></label><label>Casamento<input type='date' data-albdc='casamento' value='" + esc(dc.casamento || "") + "'></label></div>";
    return h;
  }
  /* aviso de chance hoje ou amanhã para uma variação que falta */
  function avisosVar(){
    if(ls(KAV, true) === false) return [];
    var D = dados(), out = [], h0 = new Date(); h0.setHours(0, 0, 0, 0); var mes = new Date().getMonth() + 1;
    var cands = D.Fl.filter(function(f){ return (CFPeixes.porId[f.pid].meses || []).indexOf(mes) >= 0; }).sort(function(a, b){ return b.q - a.q; });
    var semEd = function(id){ return cands.filter(function(f){ return !f.ed[id]; })[0]; }, semU = function(id){ return cands.filter(function(f){ return !f.un[id]; })[0]; };
    var lc = proxLua(true), f1;
    if(lc && lc - h0.getTime() < 2 * 864e5 && (f1 = semEd("lua"))) out.push({ id: "albvar-lua-" + new Date(lc).toDateString(), t: Math.max(Date.now() + 6e4, lc - 13 * 36e5), titulo: "Lua cheia " + quandoTxt(lc), texto: "Dá para buscar a figurinha Lua cheia do " + CFPeixes.porId[f1.pid].nome.toLowerCase() + "." });
    try{ var b = Feriados.proximo(); if(b && b.ini - h0.getTime() < 2 * 864e5 && b.ini >= h0.getTime() && (f1 = semU("feriado"))) out.push({ id: "albvar-fer-" + b.ini, t: Math.max(Date.now() + 6e4, b.ini - 15 * 36e5), titulo: b.n + " " + quandoTxt(b.ini), texto: "Feriado vale a Única Feriado do " + CFPeixes.porId[f1.pid].nome.toLowerCase() + "." }); }catch(e){}
    try{ var c0 = CFPrev.conditions(Date.now() + 2 * 36e5); if(c0 && num(c0.chuva) && c0.chuva >= 60 && (f1 = semEd("chuva"))) out.push({ id: "albvar-chuva-" + h0.getTime(), t: Date.now() + 6e4, titulo: "Chuva hoje", texto: "Pesque na chuva para a figurinha Na chuva do " + CFPeixes.porId[f1.pid].nome.toLowerCase() + "." }); }catch(e){}
    return out;
  }
  /* álbum de uma pessoa da casa ("" = de todos) */
  var QUEM = "", KFOTO = "cf_alb_foto", KNV = "cf_alb_nv", KVAR = "cf_alb_var";
  function daPessoa(c){ return !QUEM || (c.quem || nomeEu2()) === QUEM; }
  function figs(semId){
    var F = {}, anoMax = {}, AA = abreAnos(semId);
    regs().forEach(function(r){
      if(r.id === semId) return;
      var jt = {}, dob = {};
      (r.capturas || []).forEach(function(c){
        var pid = pidDe(c); if(!pid || !CFPeixes.porId[pid] || !daPessoa(c) || abaixo(c)) return;
        var p = CFPeixes.porId[pid], f = F[pid] || (F[pid] = { pid: pid, q: 0, vezes: {}, ini: null, rIni: null, ult: 0, peso: null, tam: null, foto: null, fotoT: 0, br: false, brPor: "", quem: {}, melhor: null, mv: -1, ed: {}, regs: {}, hist: [], solto: 0, juntos: null, fotosL: [], vars: {}, v: 0, vt: -1, un: {}, lug: {}, caps: [] });
        f.q += +c.qtd || 1; f.vezes[r.id] = 1;
        var t = tsR(r); if(+c.tam > 0) f.hist.push([t, +c.tam]); if(c.solto) f.solto += +c.qtd || 1;
        var jq = c.quem || nomeEu2(); (jt[pid] || (jt[pid] = {}))[jq] = 1;
        var hc = horaMin({ hora: c.hora || r.hora }), un = function(k, ex){ if(!f.un[k] || t < f.un[k].t) f.un[k] = { t: t, data: r.data, quem: jq, ex: ex || "" }; };
        f.caps.push({ t: t, data: r.data || "", quem: jq });
        if(hc !== null && hc < 60) un("meianoite", c.hora || r.hora);
        if(hc !== null){ var sh = solHoras(t); if(Math.abs(hc - sh.nasce) <= 30) un("dourada", "nascer do sol"); else if(Math.abs(hc - sh.poe) <= 30) un("dourada", "pôr do sol"); }
        var mg = minLegal(pid) || medio(p); if(c.solto && mg && +c.tam >= mg) un("guardiao", Math.round(+c.tam) + " cm, devolvido");
        var fe = feriadoEm(t); if(fe) un("feriado", fe);
        var dc0 = dataCasal(r.data); if(dc0) un("casal", dc0);
        var il = luaIl(r, t); if(il !== null && (il <= 3 || il >= 97)) un("sizigia", il >= 97 ? "lua cheia" : "lua nova");
        var cf0 = r.cond || {}, vd = String(cf0.ventoDir || "").split(" ")[0]; if(FRIO.indexOf(vd) >= 0 && num(cf0.vento) && cf0.vento >= 20 && (!num(cf0.temp) || cf0.temp <= 22)) un("frente", "vento " + vd + " " + Math.round(cf0.vento) + " km/h");
        if(AA[r.id]) un("abreano", "primeiro de " + AA[r.id]);
        var lk = lugarK(r); if(lk && (!f.lug[lk] || t < f.lug[lk].t)) f.lug[lk] = { t: t, data: r.data, quem: jq };
        var hcc = horaMin({ hora: c.hora }); if(c.hora && hcc !== null) (dob[pid] || (dob[pid] = [])).push({ q: jq, m: hcc });
        var md0 = medio(p), raroM = dificuldade(pid).n >= 4 || edicoesDe(r, c).length > 0 || (md0 && +c.tam > md0), vf = sorteiaFoto(pid, (c.cid || r.id + ":" + (r.capturas || []).indexOf(c)) + ":" + pid, raroM);
        if(!f.vars[vf] || t < f.vars[vf].t) f.vars[vf] = { t: t, rara: fotoRara(pid, vf) }; if(t >= f.vt){ f.vt = t; f.v = vf; } if(f.ini === null || t < f.ini){ f.ini = t; f.rIni = r; } if(t > f.ult) f.ult = t;
        edicoesDe(r, c).forEach(function(e){ if(!f.ed[e] || t < f.ed[e].t) f.ed[e] = { t: t, data: r.data }; });
        var rg = regiaoDe(r); if(rg) f.regs[rg] = 1;
        var mv0 = (+c.peso || 0) * 1000 + (+c.tam || 0), ano = new Date(t).getFullYear(); if(mv0 > 0 && (!anoMax[ano] || mv0 > anoMax[ano].mv)) anoMax[ano] = { mv: mv0, pid: pid, t: t, data: r.data };
        var qm = c.quem || ""; if(qm) f.quem[qm] = (f.quem[qm] || 0) + (+c.qtd || 1);
        var mv = (+c.peso || 0) * 1000 + (+c.tam || 0); if(mv > f.mv){ f.mv = mv; var cd = r.cond || {}; f.melhor = { hora: c.hora || r.hora || "", mare: cd.mare || "", lua: cd.lua || "", onda: cd.onda, data: r.data, peso: +c.peso || 0, tam: +c.tam || 0 }; }
        if(num(+c.peso) && +c.peso > 0 && (f.peso === null || +c.peso > f.peso)) f.peso = +c.peso;
        if(num(+c.tam) && +c.tam > 0 && (f.tam === null || +c.tam > f.tam)) f.tam = +c.tam;
        if((c.fotos || []).length && t >= f.fotoT){ f.foto = c.fotos[0]; f.fotoT = t; }
        (c.fotos || []).forEach(function(fi){ if(f.fotosL.indexOf(fi) < 0) f.fotosL.push(fi); });
        var md = medio(p), nt = r.cond && num(r.cond.nota) ? r.cond.nota : null;
        if(md && +c.tam > md){ f.br = true; f.brPor = "acima do tamanho médio (" + Math.round(md) + " cm)"; }
        else if(nt !== null && nt < 35 && !f.br){ f.br = true; f.brPor = "pego num dia de nota baixa (" + Math.round(nt) + ")"; }
      });
      /* primeira juntos: duas pessoas pegaram a mesma espécie na mesma saída */
      Object.keys(jt).forEach(function(pid){ var ns = Object.keys(jt[pid]), f = F[pid], t = tsR(r); if(ns.length >= 2 && f && (!f.juntos || t < f.juntos.t)) f.juntos = { t: t, data: r.data, nomes: ns.slice(0, 2) }; });
      Object.keys(dob).forEach(function(pid){ var l = dob[pid], f = F[pid], t = tsR(r); for(var i = 0; i < l.length; i++) for(var j = i + 1; j < l.length; j++) if(l[i].q !== l[j].q && Math.abs(l[i].m - l[j].m) <= 10 && f && (!f.un.dobradinha || t < f.un.dobradinha.t)) f.un.dobradinha = { t: t, data: r.data, quem: l[i].q + " e " + l[j].q, ex: Math.abs(l[i].m - l[j].m) + " min de diferença" }; });
    });
    var pf = ls(KFOTO, {}), pv = ls(KVAR, {}); Object.keys(F).forEach(function(k){ if(pf[k] && F[k].fotosL.indexOf(pf[k]) >= 0) F[k].foto = pf[k]; if(pv[k] !== undefined && F[k].vars[pv[k]]) F[k].v = pv[k]; });
    var RC = recordes(semId);
    Object.keys(F).forEach(function(k){ var f = F[k];
      if(f.juntos) f.un.juntos = { t: f.juntos.t, data: f.juntos.data, quem: f.juntos.nomes.join(" e ") };
      var lg = Object.keys(f.lug).map(function(x){ return f.lug[x]; }).sort(function(a, b){ return a.t - b.t; }); if(lg.length >= 3) f.un.viajante = { t: lg[2].t, data: lg[2].data, quem: lg[2].quem, ex: lg.length + " lugares" };
      var cs = f.caps.slice().sort(function(a, b){ return a.t - b.t; }), d0 = cs[0] && cs[0].data; if(d0) for(var i = 1; i < cs.length; i++){ if(cs[i].data && cs[i].data.slice(5, 10) === d0.slice(5, 10) && +cs[i].data.slice(0, 4) > +d0.slice(0, 4)){ f.un.aniver = { t: cs[i].t, data: cs[i].data, quem: cs[i].quem, ex: (+cs[i].data.slice(0, 4) - +d0.slice(0, 4)) + " ano(s) depois" }; break; } }
      var rc = RC[k]; if(rc){ if(!QUEM || rc.quem === QUEM){ f.un.recorde = { t: rc.t, data: rc.data, quem: rc.quem, ex: Math.round(rc.tam) + " cm" }; f.rec = rc; } else if(rc.sup.some(function(s){ return s.quem === QUEM; })) f.recSup = rc; }
    });
    Object.keys(anoMax).forEach(function(a){ var m = anoMax[a]; if(F[m.pid]) F[m.pid].ed.ano = { t: m.t, data: m.data, ano: +a }; });
    var ord = regs().filter(function(r){ return r.id !== semId; }).map(tsR).sort(function(a, b){ return a - b; });
    Object.keys(F).forEach(function(k){ var f = F[k]; f.hist.sort(function(a, b){ return a[0] - b[0]; }); f.n = Object.keys(f.vezes).length; f.nv = nivF(f.q); f.dif = dificuldade(k); f.ate = ord.filter(function(t){ return t <= f.ini; }).length; });
    return F;
  }

  /* ---------- figurinhas de mês, lua e lugar, contracapa e livro do ano ---------- */
  var LUAS = [["nova", "Lua nova", /nova/i], ["cresc", "Crescente", /crescente/i], ["cheia", "Lua cheia", /cheia/i], ["ming", "Minguante", /minguante/i]];
  var LUGARES = [["Norte", "Norte", "pin"], ["Centro", "Centro", "pin"], ["Sul", "Sul", "pin"], ["praia", "Praia e píer", "wave"], ["costao", "Costão", "anchor"], ["rio", "Rio e mangue", "drop"], ["barco", "Barco", "boat"]];
  function minutosR(r){ var a = String(r.hora || "").match(/(\d+):(\d+)/), b = String(r.horaFim || "").match(/(\d+):(\d+)/); if(!a || !b) return 0; var m = (+b[1] * 60 + +b[2]) - (+a[1] * 60 + +a[2]); if(m < 0) m += 1440; return m > 0 && m < 1000 ? m : 0; }
  function extras(){
    var X = { mes: [], lua: {}, lugar: {}, abaixo: [], soltos: 0, mins: 0, iscas: {}, mares: {}, horas: {}, anos: {} };
    for(var i = 0; i < 12; i++) X.mes.push(null);
    regs().forEach(function(r){
      var t = tsR(r), d = new Date(t), cd = r.cond || {}, a = d.getFullYear(), rg = regiaoDe(r), am = ambiente(r), conta = false;
      (r.capturas || []).forEach(function(c){
        var pid = pidDe(c); if(!pid || !CFPeixes.porId[pid] || !daPessoa(c)) return;
        if(abaixo(c)){ X.abaixo.push({ pid: pid, tam: +c.tam, min: minLegal(pid), data: r.data }); return; }
        var q = +c.qtd || 1, mv = (+c.peso || 0) * 1000 + (+c.tam || 0); conta = true;
        var m = X.mes[d.getMonth()]; if(!m) m = X.mes[d.getMonth()] = { q: 0, pid: pid, mv: -1, sp: {} }; m.q += q; m.sp[pid] = 1; if(mv > m.mv){ m.mv = mv; m.pid = pid; }
        LUAS.forEach(function(L){ if(L[2].test(String(cd.lua || ""))){ var x = X.lua[L[0]] || (X.lua[L[0]] = { q: 0, sp: {}, pid: pid, mv: -1 }); x.q += q; x.sp[pid] = 1; if(mv > x.mv){ x.mv = mv; x.pid = pid; } } });
        [rg, am].forEach(function(k){ if(!k) return; var x = X.lugar[k] || (X.lugar[k] = { q: 0, sp: {}, pid: pid, mv: -1 }); x.q += q; x.sp[pid] = 1; if(mv > x.mv){ x.mv = mv; x.pid = pid; } });
        if(c.solto) X.soltos += q;
        var ic = c.isca && window.CFIscas && CFIscas.deTexto ? CFIscas.deTexto(c.isca) : null; if(ic) X.iscas[ic] = (X.iscas[ic] || 0) + q;
        if(cd.mare) X.mares[cd.mare] = (X.mares[cd.mare] || 0) + q;
        var h = parseInt(String(c.hora || r.hora || "").split(":")[0], 10); if(isFinite(h)) X.horas[h] = (X.horas[h] || 0) + q;
        var A = X.anos[a] || (X.anos[a] = { pids: {}, q: 0, saidas: {}, maior: null }); A.pids[pid] = 1; A.q += q; A.saidas[r.id] = 1; if(mv > 0 && (!A.maior || mv > A.maior.mv)) A.maior = { mv: mv, pid: pid, peso: +c.peso || 0, tam: +c.tam || 0, data: r.data };
      });
      if(conta || !QUEM) X.mins += minutosR(r);
    });
    var top = function(o){ var k = Object.keys(o).sort(function(a, b){ return o[b] - o[a]; })[0]; return k ? { k: k, n: o[k] } : null; };
    X.iscaTop = top(X.iscas); X.mareTop = top(X.mares); X.horaTop = top(X.horas);
    return X;
  }
  /* 19: peixes que escaparam: figurinha rasgada até pegar de verdade */
  function quase(){
    var Q = {}; regs().forEach(function(r){ (r.escapes || []).forEach(function(x){ var pid = x.pid || (CFPeixes.achar && x.esp ? (CFPeixes.achar(x.esp) || {}).id : null); if(!pid || !CFPeixes.porId[pid]) return; var q = Q[pid] || (Q[pid] = { n: 0, ult: 0, data: "" }); q.n++; var t = tsR(r); if(t >= q.ult){ q.ult = t; q.data = r.data; } }); }); return Q;
  }
  /* figurinha do dia para o widget: um peixe da época que ainda falta */
  function faltaDoDia(){
    var D = dados(), m = new Date().getMonth() + 1, l = CFPeixes.lista.filter(function(p){ return !D.F[p.id] && (p.meses || []).indexOf(m) >= 0 && p.grupo !== "protegido"; });
    if(!l.length) return CFPeixes.porId[doDia()];
    var d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); return l[(d * 7919) % l.length];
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
    var R = regs(), k = QUEM + ":" + R.length + ":" + R.reduce(function(s, r){ return s + (r.editado || r.ts || 0) % 1e6 + (r.capturas || []).length; }, 0) + ":" + localStorage.getItem(KD) + ":" + localStorage.getItem(KFOTO) + ":" + localStorage.getItem(KVAR) + ":" + localStorage.getItem(KDC);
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
      Fl.reduce(function(s, f){ return s + Object.keys(f.ed).length * 8 + Object.keys(f.un).length * 20; }, 0) + pgCompletas(F).length * 50;
    var ini = R.reduce(function(m, r){ var t = tsR(r); return t && (!m || t < m) ? t : m; }, 0);
    CACHE.k = k; CACHE.D = { Q: quase(), X: extras(), quem: QUEM, F: F, Fl: Fl, S: S, G: G, Ds: Ds, R: R, completas: pgCompletas(F), edicoes: Fl.reduce(function(s, f){ return s + Object.keys(f.ed).length; }, 0), nv: nivelDe(xp), xp: xp, especies: Fl.length, peixes: peixes, saidas: R.length, desbl: desbl, of: ofensiva(R), ini: ini, brilhantes: Fl.filter(function(f){ return f.br; }).length, desafiosFeitos: Object.keys(ls(KD, {})).length };
    return CACHE.D;
  }

  /* ---------- o que mudou depois de salvar (para comemorar e postar) ---------- */
  function foto(D){ return { u: D.Fl.reduce(function(o, f){ Object.keys(f.un).forEach(function(u){ o.push(f.pid + "|" + u); }); return o; }, []), f: Object.keys(D.F).reduce(function(o, p){ o[p] = [D.F[p].nv, D.F[p].br ? 1 : 0]; return o; }, {}), s: D.S.reduce(function(o, x){ o[x.id] = x.nv; return o; }, {}), g: D.G.filter(function(g){ return g.ok; }).map(function(g){ return g.id; }), d: Object.keys(ls(KD, {})), nv: D.nv.i }; }
  function novidades(){
    var D = dados(), ant = ls(KV, null), atu = foto(D); lsSet(KV, atu);
    if(!ant) return [];
    var out = [];
    D.S.forEach(function(x){ if(x.nv > (ant.s[x.id] || 0)) out.push({ k: "selo", id: x.id, n: x.n, txt: "Selo " + x.n + (x.max > 1 ? " nível " + x.nv : ""), post: { sel: "s:" + x.id } }); });
    D.G.forEach(function(g){ if(g.ok && ant.g.indexOf(g.id) < 0) out.push({ k: "grupo", id: g.id, n: g.n, txt: "Grupo completo: " + g.n, post: { sel: "g:" + g.id } }); });
    var fd = ls(KD, {}); Object.keys(fd).forEach(function(ch){ if(ant.d.indexOf(ch) < 0) out.push({ k: "desafio", id: ch, n: fd[ch].n, txt: "Desafio cumprido: " + fd[ch].n, post: { sel: "d:" + ch } }); });
    if(ant.u) D.Fl.forEach(function(f){ Object.keys(f.un).forEach(function(u){ if(ant.u.indexOf(f.pid + "|" + u) < 0) out.unshift({ k: "unica", id: f.pid + "|" + u, n: UNI[u].n, txt: "Única: " + UNI[u].n + " do " + CFPeixes.porId[f.pid].nome.toLowerCase(), post: { pid: f.pid, un: u } }); }); });
    if(D.nv.i > ant.nv) out.unshift({ k: "nivel", n: D.nv.n, txt: "Você subiu para " + D.nv.n + "!", post: { sel: "n:" + D.nv.i } });
    return out;
  }

  /* ---------- pacote de figurinhas da pescaria ---------- */
  function pacote(r, novo){
    if(!novo) return false;
    var pids = []; (r.capturas || []).forEach(function(c){ var p = pidDe(c); if(p && CFPeixes.porId[p] && pids.indexOf(p) < 0) pids.push(p); });
    if(!pids.length) return false;
    var A = figs(r.id), B = dados().F;
    var cartas = pids.map(function(p){ var a = A[p], b = B[p] || { q: 0, nv: 0, vars: {} }, P = CFPeixes.porId[p], nv2 = Object.keys(b.vars || {}).filter(function(v){ return !a || !a.vars[v]; }), vr = nv2.filter(function(v){ return fotoRara(p, +v); })[0];
      var uN = Object.keys(b.un || {}).filter(function(u){ return !a || !a.un[u]; })[0];
      return { uN: uN, pid: p, nome: P.nome, r: P.r, nova: !a, q: b.q, br: b.br && !(a && a.br), sobe: a && b.nv > a.nv ? NIVF[b.nv].n : "", v: nv2.length ? +nv2[nv2.length - 1] : b.v || 0, fotoNova: a && nv2.length > 0, fotoRara: vr !== undefined }; });
    var raro = cartas.filter(function(x){ return x.nova && x.r === 3; })[0];
    var novaN = cartas.filter(function(x){ return x.nova; })[0];
    try{ lsSet(KCOLA, ls(KCOLA, []).concat(cartas.filter(function(x){ return x.nova; }).map(function(x){ return x.pid; })).slice(-12)); }catch(e){}
    var nov = novidades();
    var el = $("albPack"); if(el) el.remove();
    el = document.createElement("div"); el.id = "albPack"; el.className = "alb-pack" + (raro ? " raro" : "");
    var fotoP = function(p, v){ return fotoMini(p, v); };
    el.innerHTML = "<div class='alb-pk-box'>" + (raro ? "<div class='alb-raios'></div>" : "") +
      "<small>" + (raro ? "Peixe raro!" : "Pacote da pescaria") + "</small><b>" + (raro ? esc(raro.nome) + " no álbum" : cartas.length + (cartas.length > 1 ? " figurinhas" : " figurinha")) + "</b>" +
      "<div class='alb-pk-cartas'>" + cartas.map(function(x, i){ return "<div class='alb-carta r" + x.r + (x.br ? " br" : "") + "' style='animation-delay:" + (0.25 + i * 0.22) + "s'><i>" + fotoP(x.pid, x.v) + "</i><span>" + esc(x.nome) + "</span><em>" + (x.uN ? "ÚNICA: " + UNI[x.uN].n.toUpperCase() : x.fotoRara ? "FOTO RARA" : x.nova ? "NOVA" : x.fotoNova ? "FOTO NOVA" : x.br ? "BRILHANTE" : x.sobe ? x.sobe.toUpperCase() : "×" + x.q) + "</em></div>"; }).join("") + "</div>" +
      (nov.length ? "<ul class='alb-pk-nov'>" + nov.slice(0, 3).map(function(n){ return "<li>" + I(n.k === "nivel" ? "star" : n.k === "desafio" ? "flag" : n.k === "unica" ? "sparkle" : "medal", "i-xs") + esc(n.txt) + "</li>"; }).join("") + "</ul>" : "") +
      "<div class='alb-pk-bts'><button class='btn btn-primary' data-pk='post'>" + I("share", "i-xs") + (raro ? "Postar o peixe raro" : "Postar o pacote") + "</button>" +
      "<div class='alb-pk-mini'><button class='btn btn-outline' data-pk='trofeu'>" + I("trophy", "i-xs") + "Troféu</button>" + ((r.capturas || []).length > 1 ? "<button class='btn btn-outline' data-pk='carr'>" + I("layers", "i-xs") + "Carrossel</button>" : "") + (novaN && !raro ? "<button class='btn btn-outline' data-pk='fig'>" + I("medal", "i-xs") + "Figurinha nova</button>" : "") + "</div>" + (nov.length ? "<button class='btn btn-outline' data-pk='alb'>" + I("grid", "i-xs") + "Colar no álbum</button><button class='btn btn-outline' data-pk='nov'>" + I("medal", "i-xs") + "Postar conquista</button>" : "") + "<button class='btn btn-ghost' data-pk='x'>Fechar</button></div></div>";
    document.body.appendChild(el); haptic(raro ? 120 : 60);
    requestAnimationFrame(function(){ el.classList.add("show"); });
    var fecha = function(){ el.classList.remove("show"); setTimeout(function(){ el.remove(); }, 300); };
    el.addEventListener("click", function(e){
      var b = e.target.closest("[data-pk]"); if(!b){ if(e.target === el) fecha(); return; }
      var a = b.getAttribute("data-pk"); fecha();
      if(a === "post") CF.stories.abrir(raro ? "figurinha" : "pacote", raro ? { pid: raro.pid } : { rid: r.id });
      else if(a === "trofeu") CF.stories.abrir("trofeu", { rid: r.id });
      else if(a === "carr") CF.stories.abrir("pescaria", { rid: r.id, carr: "1" });
      else if(a === "fig") CF.stories.abrir("figurinha", { pid: novaN.pid });
      else if(a === "alb"){ var pp = paginas(), ix = 0; pp.forEach(function(pg, i){ if(pg.l.some(function(q){ return q.id === cartas[0].pid; })) ix = i; }); AB.aba = "fig"; AB.fil = "pg"; AB.busca = ""; AB.pg = ix; setTimeout(function(){ abrir(); }, 320); }
      else if(a === "nov") CF.stories.abrir(nov[0].k === "nivel" ? "carteira" : nov[0].k === "unica" ? "figurinha" : "conquista", nov[0].post);
    });
    return true;
  }
  /* sem captura (ou só edição): conquistas novas viram aviso com atalho para postar */
  function avisarNovidades(){
    var l = novidades(); if(!l.length) return;
    try{ if(Ofertas.album(l)) return; }catch(e){}
    setTimeout(function(){ haptic(40); toast(l[0].txt, "POSTAR", function(){ CF.stories.abrir(l[0].k === "nivel" ? "carteira" : "conquista", l[0].post); }); }, 3200);
  }

  /* ---------- placar da turma (cada um manda o seu código) ---------- */
  function b64(s){ return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(s){ s = s.replace(/-/g, "+").replace(/_/g, "/"); while(s.length % 4) s += "="; return decodeURIComponent(escape(atob(s))); }
  function nomeEu2(){ try{ return cfg.dono || nomeEu() || "Eu"; }catch(e){ return "Eu"; } }
  /* ---------- placar de casa: só quem pesca registrado neste celular (você, o par e as pessoas cadastradas) ---------- */
  function pessoasCasa(){
    var eu = nomeEu2(), P = {};
    var add = function(n){ n = String(n || "").trim(); if(!n) return null; return P[n] || (P[n] = { n: n, F: {}, p: 0, s: {}, eu: n === eu }); };
    add(eu); try{ dupla().forEach(add); }catch(e){}
    regs().forEach(function(r){ (r.capturas || []).forEach(function(c){ var pid = pidDe(c); if(!pid || !CFPeixes.porId[pid]) return; var x = add(c.quem || eu); if(!x) return; var f = x.F[pid] || (x.F[pid] = { q: 0, tam: 0, peso: 0 }); f.q += +c.qtd || 1; x.p += +c.qtd || 1; x.s[r.id] = 1; if(+c.tam > f.tam) f.tam = +c.tam; if(+c.peso > f.peso) f.peso = +c.peso; }); });
    return Object.keys(P).map(function(k){ var x = P[k], ks = Object.keys(x.F), xp = ks.reduce(function(s2, pid){ return s2 + dificuldade(pid).n * 6; }, 0) + Math.min(x.p, 300) + Object.keys(x.s).length * 5;
      return { n: x.n, eu: x.eu, x: xp, lv: nivelDe(xp).i, e: ks.length, p: x.p, s: Object.keys(x.s).length, a: ks, m: ks.map(function(pid){ return [pid, x.F[pid].tam, x.F[pid].peso]; }) }; })
      .filter(function(x){ return x.eu || x.p > 0; });
  }
  function turma(){ return pessoasCasa().filter(function(x){ return !x.eu; }); }
  function placar(){ return pessoasCasa().sort(function(a, b){ return b.x - a.x; }); }

  /* ---------- comparar o álbum de duas pessoas deste celular ---------- */
  function comparar(nome){
    var L = pessoasCasa(), eu = L.filter(function(x){ return x.eu; })[0], a = L.filter(function(x){ return !x.eu && x.n === nome; })[0] || L.filter(function(x){ return !x.eu; })[0]; if(!a || !eu) return null;
    var dele = {}, meu = {}, mE = {}, mA = {}; a.a.forEach(function(p){ dele[p] = 1; }); eu.a.forEach(function(p){ meu[p] = 1; });
    eu.m.forEach(function(x){ mE[x[0]] = { tam: x[1], peso: x[2] }; }); a.m.forEach(function(x){ mA[x[0]] = { tam: x[1], peso: x[2] }; });
    var ambos = Object.keys(meu).filter(function(p){ return dele[p]; });
    return { a: a, so_eu: Object.keys(meu).filter(function(p){ return !dele[p]; }), so_ele: Object.keys(dele).filter(function(p){ return !meu[p]; }), ambos: ambos,
      duelos: ambos.filter(function(p){ return (mE[p].tam || mE[p].peso) && (mA[p].tam || mA[p].peso); }).map(function(p){ return { pid: p, eu: mE[p], ele: mA[p] }; }), completo: true };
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
  function avisos(){ var o = []; try{ o = avisosVar(); }catch(e){} return o.concat(avisosAniv()); }
  function avisosAniv(){
    var a = aniversario(); if(!a) return [];
    var anos = new Date(a.prox).getFullYear() - new Date(a.ini).getFullYear(); if(anos < 1) return [];
    var t = a.prox + 9 * 36e5; if(t < Date.now() || t - Date.now() > 8 * 864e5) return [];
    return [{ id: "albaniv" + anos, t: t, titulo: anos + (anos > 1 ? " anos" : " ano") + " de Pesca CF", texto: "Hoje faz " + anos + (anos > 1 ? " anos" : " ano") + " da sua primeira pescaria no app. O post de aniversário já está pronto." }];
  }

  /* ---------- folha do álbum ---------- */
  var AB = { aba: "fig", pg: 0, fil: "pg", busca: "", ord: "num", sec: {} };
  var KSOM = "cf_alb_som";
  function somLigado(){ return ls(KSOM, true) !== false; }
  /* 17: som curto de papel ao colar (feito na hora, sem arquivo) */
  function somColar(){
    if(!somLigado()) return; try{ if(navigator.vibrate) navigator.vibrate([12, 40, 18]); }catch(e){}
    try{ var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return; var a = somColar.ac || (somColar.ac = new AC()), t = a.currentTime, n = Math.floor(a.sampleRate * 0.12), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for(var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      var s0 = a.createBufferSource(); s0.buffer = b; var bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = 0.8; var g = a.createGain(); g.gain.value = 0.5; s0.connect(bp); bp.connect(g); g.connect(a.destination); s0.start(t);
      var o = a.createOscillator(), g2 = a.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(180, t + 0.05); o.frequency.exponentialRampToValueAtTime(70, t + 0.16); g2.gain.setValueAtTime(0.25, t + 0.05); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g2); g2.connect(a.destination); o.start(t + 0.05); o.stop(t + 0.22); }catch(e){}
  }
  var KCOLA = "cf_alb_colar";
  /* figurinha que vira: o verso conta como pegar, o que cada cor dessa carta quer dizer e as observações.
     Só fica uma virada por vez; tocar de novo desvira. Segurar abre a figurinha inteira. */
  var SEGURA = 0, MSN3 = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var COR_RAR = [null, ["#8fd9cb", "Borda verde-água: espécie comum"], ["#7fb6ff", "Borda azul: espécie incomum"], ["#f2c45a", "Borda dourada: espécie rara"]];
  var DIFC = ["", "#8fd9cb", "#7fd38a", "#f2c45a", "#ff9f43", "#ff6b9a"];
  function curto(t, n){ t = String(t || "").split(/[;.]/)[0].trim(); return t.length > n ? t.slice(0, n - 1).replace(/[ ,]+\S*$/, "") + "…" : t; }
  function cor(c, t, borda){ return "<li><s class='" + (borda ? "bd" : "") + "' style='--vc:" + c + "'></s>" + esc(t) + "</li>"; }
  function versoHtml(pid){
    var D = dados(), p = CFPeixes.porId[pid], f = D.F[pid], d = dificuldade(pid), mes = new Date().getMonth() + 1, ep = (p.meses || []).indexOf(mes) >= 0;
    var hb = { praia: "praia", costao: "costão", pier: "píer", mangue: "rio e mangue", barco: "barco" }, h = "", c = [], ob = [];
    var epTxt = ep ? "Está na época agora" : (p.meses || []).length ? "Época: " + p.meses.filter(function(m, i, a){ return a.indexOf(m) === i; }).map(function(m){ return MSN3[m - 1]; }).join(", ") : "";
    if(f){
      var nv = NIVF[f.nv], prox = NIVF[f.nv + 1];
      h += "<b class='av-t' style='color:" + nv.c + "'>" + I("check", "i-xs") + esc(nv.n) + " · ×" + f.q + "</b>";
      h += "<small class='av-s'>Como ganhar mais</small><p>" + (prox ? "Pegue mais " + (prox.min - f.q) + " para virar " + prox.n.toLowerCase() + "." : "Nível máximo da figurinha.") + (p.isca ? " Isca: " + esc(curto(p.isca, 38)) + "." : "") + "</p>";
      c.push(f.nv > 0 ? cor(nv.c, "Borda " + nv.n.toLowerCase() + ": " + nv.min + " ou mais pegos", 1) : cor(COR_RAR[p.r][0], COR_RAR[p.r][1], 1));
      if(f.br) c.push(cor("#f2c45a", "Brilho: " + (f.brPor || "peixe especial")));
      if(Object.keys(f.un).length) c.push(cor("#ffd36a", "Brilho amarelo: tem figurinha Única"));
      if(f.juntos) c.push(cor("#ffffff", "Borda dupla: pegaram juntos", 1));
      if(f.solto) c.push(cor("#3fbf7f", "Selo verde: devolveu " + f.solto));
      Object.keys(f.ed).forEach(function(e){ if(EDI[e]) c.push(cor(EDI[e].c, "Bolinha: edição " + EDI[e].n.toLowerCase())); });
      var cv = contaVar(pid, f); if(cv.tot > 1) c.push(cor(RAR[Math.max(0, cv.max)].c, cv.tem + "/" + cv.tot + ": fotos diferentes da espécie"));
      if(f.ini) ob.push("Primeira em " + new Date(f.ini).toLocaleDateString("pt-BR"));
      if(f.tam) ob.push("Maior: " + Math.round(f.tam) + " cm");
    }else{
      var qs = D.Q[pid], rv = revela(pid, D);
      h += "<b class='av-t'>" + I("lock", "i-xs") + (qs ? "Escapou ×" + qs.n : "Bloqueada") + "</b>";
      h += "<small class='av-s'>Como capturar</small><p>Pesque em " + esc((p.hab || []).map(function(x){ return hb[x] || x; }).join(", ")) + "." + (p.isca ? " Isca: " + esc(curto(p.isca, 38)) + "." : "") + (epTxt ? " " + epTxt + "." : "") + "</p>";
      c.push(cor(qs ? "#8a7a5a" : "#5c7076", qs ? "Borda tracejada: já escapou" : "Borda cinza: ainda não pegou", 1));
      if(ep) c.push(cor("#43C5B0", "Piscando: está na época"));
      if(!qs && quaseLa(pid, D)) c.push(cor("#ffd36a", "Contorno amarelo: quase lá"));
      c.push(cor("#8fd9cb", "Cor que aparece: pistas " + rv + " de 3"));
      if(minLegal(pid)) ob.push("Medida mínima: " + minLegal(pid) + " cm");
    }
    c.push(cor(DIFC[d.n], "Bolinhas: " + d.nome.toLowerCase() + " (" + d.n + " de 5)"));
    if(f && epTxt) ob.push(epTxt);
    h += "<small class='av-s'>O que as cores dizem</small><ul>" + c.join("") + "</ul>";
    if(ob.length) h += "<small class='av-s'>Observações</small><p>" + esc(ob.join(" · ")) + "</p>";
    h += "<span class='av-ver' role='button' data-albfv='" + pid + "'>" + (f ? "Ver figurinha" : "Ver todas as dicas") + "</span>";
    return "<b class='alb-verso'><small class='av-x'>toque p/ desvirar</small><em class='av-n'>" + esc(p.nome) + "</em>" + h + "</b>";
  }
  function semMov(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
  function gira(b, mostra){
    var pid = b.getAttribute("data-albf");
    var troca = function(){ if(mostra && !b.querySelector(".alb-verso")) b.insertAdjacentHTML("beforeend", versoHtml(pid)); if(mostra){ var g = b.parentNode, bl = b.offsetLeft - (g ? g.offsetLeft : 0), gw = g ? g.clientWidth : 0; b.classList.toggle("vd", bl + 2 * b.offsetWidth > gw + 4); } b.classList.toggle("virada", mostra); b.setAttribute("aria-pressed", mostra ? "true" : "false"); var v = b.querySelector(".alb-verso"); if(v) v.scrollTop = 0; };
    if(semMov()){ troca(); return; }
    if(b._gi) clearTimeout(b._gi);
    b.classList.add("gira"); b.style.transition = "transform .15s ease-in"; b.style.transform = "perspective(700px) rotateY(90deg)";
    b._gi = setTimeout(function(){
      troca(); b.style.transition = "none"; b.style.transform = "perspective(700px) rotateY(-90deg)"; void b.offsetWidth;
      b.style.transition = "transform .2s cubic-bezier(.2,1.3,.5,1)"; b.style.transform = "perspective(700px) rotateY(0deg)";
      b._gi = setTimeout(function(){ b.style.transition = ""; b.style.transform = ""; b.classList.remove("gira"); b._gi = 0; var v = mostra && b.querySelector(".alb-verso"); if(v && v.scrollIntoView){ try{ v.scrollIntoView({ block: "nearest", behavior: "smooth" }); }catch(e){} } }, 230);
    }, 150);
  }
  function virar(b){
    var ja = b.classList.contains("virada");
    document.querySelectorAll("#albBody .alb-fig.virada").forEach(function(x){ if(x !== b) gira(x, false); });
    gira(b, !ja);
  }
  function segurar(el){
    var t = 0, x0 = 0, y0 = 0;
    var para = function(){ if(t){ clearTimeout(t); t = 0; } };
    el.addEventListener("pointerdown", function(e){
      var b = e.target.closest("[data-albf]"); if(!b || e.target.closest("[data-albfv]")) return;
      x0 = e.clientX; y0 = e.clientY; para(); b.classList.add("aperta");
      t = setTimeout(function(){ t = 0; b.classList.remove("aperta"); SEGURA = Date.now(); haptic(18); var pid = b.getAttribute("data-albf"); if(dados().F[pid]) zoom(pid); else dicaFalta(pid); }, 520);
    });
    el.addEventListener("pointermove", function(e){ if(t && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12){ para(); var a = el.querySelector(".alb-fig.aperta"); if(a) a.classList.remove("aperta"); } });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function(n){ el.addEventListener(n, function(){ para(); var a = el.querySelectorAll(".alb-fig.aperta"); for(var i = 0; i < a.length; i++) a[i].classList.remove("aperta"); }); });
    el.addEventListener("contextmenu", function(e){ if(e.target.closest("[data-albf]")) e.preventDefault(); });
  }
  function figHtml(p, D, nova){ var f = D.F[p.id], ne = f ? Object.keys(f.ed).length : 0, ep = !f && (p.meses || []).indexOf(new Date().getMonth() + 1) >= 0, qs = !f && D.Q[p.id], nv0 = ls(KNV, null), sobe = f && nv0 && f.nv > (nv0[p.id] || 0) && nv0[p.id] !== undefined;
    return "<button class='alb-fig r" + p.r + (f ? " tem n" + f.nv : " falta") + (ep ? " epoca" : "") + (qs ? " quase" : !f && quaseLa(p.id, D) ? " quase2" : "") + (f && Object.keys(f.un).length ? " unica" : "") + (sobe ? " sobe" : "") + (f && f.juntos ? " juntos" : "") + (f && f.br ? " br" : "") + (nova ? " colar" : "") + "'" + (sobe ? " data-sobe='" + NIVF[f.nv].n.toUpperCase() + "!'" : "") + (qs ? " data-quase='escapou ×" + qs.n + "'" : "") + " data-albf='" + p.id + "'>" + (f && f.solto ? "<u class='alb-solto'>" + I("release", "i-xs") + "</u>" : "") + "<i>" + (f ? fotoMini(p.id, f.v) : silh(p.id, 0, 0, revela(p.id, D))) + (function(){ var cv = contaVar(p.id, f); return "<s class='alb-nf" + (cv.un ? " rara" : "") + "' style='--rc:" + RAR[Math.max(0, cv.max)].c + "'>" + cv.tem + "/" + cv.tot + "</s>"; })() + "</i><span>" + esc(p.nome) + "</span>" + anzHtml(dificuldade(p.id).n) + (f ? "<em>×" + f.q + "</em>" : "") + (ne ? "<u class='alb-eds'>" + Object.keys(f.ed).map(function(e){ return "<s style='background:" + EDI[e].c + "'></s>"; }).join("") + "</u>" : "") + "</button>"; }
  function filtrados(D){
    var q = AB.busca.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), mes = new Date().getMonth() + 1;
    return CFPeixes.lista.filter(function(p){
      if(q && (p.nome + " " + (p.outros || "")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").indexOf(q) < 0) return false;
      var f = D.F[p.id];
      if(AB.fil === "falta") return !f; if(AB.fil === "rep") return f && f.q > 1; if(AB.fil === "epoca") return (p.meses || []).indexOf(mes) >= 0;
      if(AB.fil === "dif") return dificuldade(p.id).n >= 4; if(AB.fil === "ed") return f && Object.keys(f.ed).length;
      if(AB.fil === "quase") return quaseLa(p.id, D); if(AB.fil === "unicas") return f && Object.keys(f.un).length; if(AB.fil === "rar") return f && contaVar(p.id, f).max >= 2;
      return true;
    }).sort(function(a, b){ if(AB.fil === "rar" && AB.ord === "num"){ var ca = contaVar(a.id, D.F[a.id]), cb = contaVar(b.id, D.F[b.id]); return cb.max - ca.max || cb.un - ca.un || cb.tem - ca.tem; } return AB.fil === "dif" && AB.ord === "num" ? dificuldade(b.id).n - dificuldade(a.id).n : 0; });
  }
  function ordena(l, D){
    var N = {}; CFPeixes.lista.forEach(function(p, i){ N[p.id] = i; });
    var v = function(p){ var f = D.F[p.id]; return AB.ord === "dif" ? -dificuldade(p.id).n * 1e4 + N[p.id] : AB.ord === "data" ? (f ? f.ini : 9e15) : AB.ord === "tam" ? (f && f.tam ? -f.tam : 1e9) : N[p.id]; };
    return l.slice().sort(function(a, b){ return v(a) - v(b); });
  }
  function gradeHtml(D, PG){
    var cola = ls(KCOLA, []), h = "";
    if(AB.fil === "pg" && !AB.busca.trim()){
      var pg = PG[AB.pg] || PG[0], tem = pg.l.filter(function(p){ return D.F[p.id]; }).length, ok = tem === pg.l.length;
      var vt = pg.l.reduce(function(o, p){ var cv = contaVar(p.id, D.F[p.id]); o[0] += cv.tem; o[1] += cv.tot; return o; }, [0, 0]);
      h += "<div class='alb-pg-t'><b>Página " + esc(pg.n) + "</b><span>" + tem + " de " + pg.l.length + " · variações " + vt[0] + "/" + vt[1] + "</span></div>";
      if(ok) h += "<div class='alb-completa'>" + I("trophy", "i-xs") + "<b>Página completa!</b><span>+50 pontos</span><button data-albpost='completa'>" + I("share", "i-xs") + "Postar</button></div>";
      h += "<div class='alb-grade" + (ok ? " ok" : "") + "'>" + ordena(pg.l, D).map(function(p){ return figHtml(p, D, cola.indexOf(p.id) >= 0); }).join("") + "</div>";
    }else{
      var l = AB.ord === "num" ? filtrados(D) : ordena(filtrados(D), D);
      h += "<div class='alb-pg-t'><b>" + ({ falta: "Bloqueadas", quase: "Quase lá", unicas: "Com Única", rar: "Por raridade", rep: "Repetidas", epoca: "Na época agora", dif: "Mais difíceis", ed: "Com edição especial", pg: "Busca" })[AB.fil] + "</b><span>" + l.length + "</span></div>";
      h += l.length ? "<div class='alb-grade'>" + l.map(function(p){ return figHtml(p, D, cola.indexOf(p.id) >= 0); }).join("") + "</div>" : "<p class='fx-nota'>Nenhuma figurinha aqui.</p>";
    }
    return h;
  }
  function iscasHtml(){
    if(!window.CFIscas) return ""; var I2 = iscasFig(), L2 = CFIscas.lista, t = L2.filter(function(x){ return I2[x.id]; }).length;
    var ouro = Object.keys(I2).sort(function(a, b){ return Object.keys(I2[b].peixes).length - Object.keys(I2[a].peixes).length || I2[b].q - I2[a].q; })[0];
    if(ouro && Object.keys(I2[ouro].peixes).length < 2) ouro = null;
    return "<div class='fl-sec'>Figurinhas de isca <em>" + t + " de " + L2.length + "</em></div><div class='alb-iscas'>" + L2.map(function(x){ var a = I2[x.id], ft = CFIscas.foto(x.id);
      return "<div class='" + (a ? "tem" : "falta") + (x.id === ouro ? " ouro" : "") + "'>" + (x.id === ouro ? "<u>ISCA DE OURO</u>" : "") + "<i>" + (ft ? "<img src='" + ft + "' alt=''>" : I("worm")) + "</i><b>" + (a ? esc(x.nome) : "?") + "</b><small>" + (a ? "×" + a.q + " · " + Object.keys(a.peixes).length + (Object.keys(a.peixes).length === 1 ? " espécie" : " espécies") : "anote a isca na captura") + "</small></div>"; }).join("") + "</div>";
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
    segurar($("albBody"));
    $("albBody").addEventListener("toggle", function(e){ var d = e.target; if(d && d.getAttribute && d.getAttribute("data-albsec")){ AB.sec[d.getAttribute("data-albsec")] = d.open; if(d.open) haptic(6); } }, true);
  }
  function barra(v, t){ return "<i class='alb-bar'><em style='width:" + Math.round(Math.min(1, t ? v / t : 0) * 100) + "%'></em></i>"; }
  function fotoMini(p, v){ var f = v ? (((window.CFPeixesFotosVar || {})[p] || [])[v - 1] || {}).src : null; f = f || (window.CFPeixesFotos && CFPeixesFotos[p]); return f ? "<img src='" + f + "' alt='' loading='lazy'>" : (CFPeixes.desenho ? CFPeixes.desenho(p) : ""); }
  function render(){
    var pl0 = placar(); if(QUEM && !pl0.some(function(x){ return x.n === QUEM; })) QUEM = "";
    var D = dados(), nv = D.nv, h = "", PG = paginas(), X = D.X;
    var ek = estacao(Date.now()).k, bd = $("albBody"); if(bd) bd.className = "sheet-body fx-body alb-est-" + ek;
    if(pl0.length > 1) h += "<div class='alb-quem'>" + [["", "Todos"]].concat(pl0.map(function(x){ return [x.n, x.n]; })).map(function(x){ return "<button class='pchip" + (QUEM === x[0] ? " on" : "") + "' data-albq='" + esc(x[0]) + "'>" + (x[0] ? I("user", "i-xs") : I("users", "i-xs")) + esc(x[1]) + "</button>"; }).join("") + "</div>";
    h += "<div class='alb-topo'><div class='alb-nv'><b>" + (nv.i + 1) + "</b><small>nível</small></div><div><small>Pescador</small><h3>" + esc(nv.n) + "</h3>" + barra(nv.xp - nv.de, nv.ate ? nv.ate - nv.de : 1) + "<p>" + nv.xp + " pontos" + (nv.prox ? " · faltam " + (nv.ate - nv.xp) + " para " + esc(nv.prox) : " · nível máximo") + "</p></div></div>";
    h += "<div class='alb-kpis'><div><b>" + D.especies + "</b><span>figurinhas</span></div><div><b>" + D.brilhantes + "</b><span>brilhantes</span></div><div><b>" + D.of.atual + "</b><span>fins de semana seguidos</span></div><div><b>" + D.desafiosFeitos + "</b><span>desafios</span></div></div>";
    h += "<div class='seg2 wide alb-abas'>" + [["fig", "Figurinhas"], ["des", "Desafios"], ["selos", "Selos"], ["turma", "Em casa"]].map(function(a){ return "<button data-alba='" + a[0] + "' class='" + (AB.aba === a[0] ? "on" : "") + "'>" + a[1] + "</button>"; }).join("") + "</div>";
    if(AB.aba === "fig"){
      h += "<div class='alb-busca'>" + I("search", "i-xs") + "<input id='albBusca' type='search' placeholder='Procurar peixe' value='" + esc(AB.busca) + "'></div>";
      h += "<div class='alb-fil'>" + [["pg", "Páginas"], ["falta", "Bloqueadas"], ["quase", "Quase lá"], ["unicas", "Únicas"], ["rar", "Por raridade"], ["rep", "Repetidas"], ["epoca", "Na época"], ["dif", "Mais difíceis"], ["ed", "Edições"]].map(function(x){ return "<button class='pchip" + (AB.fil === x[0] ? " on" : "") + "' data-albfil='" + x[0] + "'>" + x[1] + "</button>"; }).join("") + "</div>";
      h += "<div class='alb-ord'><small>Ordem</small>" + [["num", "Número"], ["dif", "Dificuldade"], ["data", "Data"], ["tam", "Tamanho"]].map(function(x){ return "<button class='" + (AB.ord === x[0] ? "on" : "") + "' data-albord='" + x[0] + "'>" + x[1] + "</button>"; }).join("") + "</div>";
      if(AB.fil === "pg") h += "<div class='alb-pgs'>" + PG.map(function(x, i){ var t = x.l.filter(function(p){ return D.F[p.id]; }).length; return "<button class='pchip" + (i === AB.pg ? " on" : "") + (t === x.l.length ? " ok" : "") + "' data-albp='" + i + "'>" + (t === x.l.length ? I("check", "i-xs") : "") + esc(x.n) + " <small>" + t + "/" + x.l.length + "</small></button>"; }).join("") + "</div>";
      h += "<div id='albGrade'>" + gradeHtml(D, PG) + "</div>";
      h += "<div class='alb-bts'><button class='btn btn-primary' data-albpost='pagina'>" + I("share", "i-xs") + "Postar esta página</button><button class='btn btn-outline' data-albpost='todas'>" + I("layers", "i-xs") + "Álbum em 3 stories</button><button class='btn btn-outline' data-albx='carrossel'>" + I("grid", "i-xs") + "Carrossel do feed</button></div>";
      if(X.abaixo.length) h += "<div class='alb-medida'>" + I("alert", "i-xs") + "<div><b>" + X.abaixo.length + (X.abaixo.length > 1 ? " capturas abaixo da medida não contam" : " captura abaixo da medida não conta") + "</b><small>" + X.abaixo.slice(0, 3).map(function(a){ return esc(CFPeixes.porId[a.pid].nome) + " de " + Math.round(a.tam) + " cm (mínimo " + a.min + " cm)"; }).join(" · ") + ". Peixe abaixo da medida deve voltar para a água; se você soltou, marque \"devolvido\" na captura e ele entra como figurinha Soltei.</small></div></div>";
      /* tudo o que vem depois da grade fica em seções que abrem e fecham, com o progresso no título */
      var DF = porDif(D.F), dfT = DF.reduce(function(o, x){ o[0] += x.t; o[1] += x.de; return o; }, [0, 0]), un = unicasLista(D).length, gOk = D.G.filter(function(g){ return g.ok; }).length;
      h += secao("compart", "share", "Mais formas de mostrar o álbum", "", "<div class='alb-mais'><button data-albpost='figdia'>" + I("sparkle", "i-xs") + "Figurinha do dia</button><button data-albpost='dificeis'>" + I("target", "i-xs") + "Mais difíceis</button><button data-albpost='faltam'>" + I("flag", "i-xs") + "Falta pouco</button><button data-albx='hd'>" + I("image", "i-xs") + "Página em alta</button><button data-albx='a4'>" + I("book", "i-xs") + "Imprimir (A4)</button><button data-albx='show'>" + I("play", "i-xs") + "Apresentar</button><button data-albx='livro'" + (new Date().getMonth() === 11 ? " class='destaque'" : "") + ">" + I("book", "i-xs") + "Livro do ano</button><button data-albx='backup'>" + I("save", "i-xs") + "Cópia do álbum</button></div>");
      h += secao("dif", "target", "Por dificuldade", dfT[0] + " de " + dfT[1], "<div class='alb-difs'>" + DF.map(function(x){ return "<div>" + anzHtml(x.n) + "<b>" + esc(x.nome) + "</b><span>" + x.t + " de " + x.de + "</span>" + barra(x.t, x.de) + "</div>"; }).join("") + "</div>");
      h += secao("grupos", "flag", "Grupos para completar", gOk + " de " + D.G.length, "<div class='alb-grupos'>" + D.G.map(function(g){ return "<div class='" + (g.ok ? "ok" : "") + "'><b>" + (g.ok ? I("check", "i-xs") : "") + esc(g.n) + "</b><span>" + g.t + "/" + g.l.length + "</span>" + barra(g.t, g.l.length) + (g.ok ? "<button data-albsel='g:" + g.id + "'>" + I("share", "i-xs") + "Postar</button>" : "<small>" + g.l.filter(function(id){ return !D.F[id]; }).map(function(id){ return esc(CFPeixes.porId[id].nome); }).join(", ") + "</small>") + "</div>"; }).join("") + "</div>");
      h += secao("unicas", "star", "Únicas da casa", un + " de " + D.Fl.length * UNS.length, vitrineHtml(D).replace(/^<div class='fl-sec'>[\s\S]*?<\/div>/, ""));
      h += secao("edicoes", "sparkle", "Edições especiais e raridade", D.edicoes + (D.edicoes === 1 ? " edição" : " edições"), "<div class='alb-edl'>" + EDS.map(function(e){ var n2 = D.Fl.filter(function(f){ return f.ed[e.id]; }).length; return "<div><s style='background:" + e.c + "'></s><b>" + e.n + "</b><small>" + esc(e.txt) + "</small><em>" + n2 + "</em></div>"; }).join("") + "</div><div class='fl-sec'>Raridade das variações</div><div class='alb-rars'>" + RAR.map(function(x, i){ return "<div style='--rc:" + x.c + "'><s></s><b>" + x.n + "</b><small>" + ["a figurinha normal", "outras fotos e a Noturna", "Brilhante, Lua cheia, Chuva e Mar grosso", "Foto rara e Maior do ano", "1 de 1: só uma vez por peixe"][i] + "</small></div>"; }).join("") + "</div>");
      h += secao("extras", "layers", "Isca, lugar, mês e lua", "", iscasHtml() + extrasHtml(D, true));
      h += secao("contra", "book", "Contracapa", D.peixes + (D.peixes === 1 ? " peixe" : " peixes"), contraHtml(D));
      h += secao("como", "info", "Como funciona", "", "<ul class='alb-regras'>" + [
        ["Toque", "numa figurinha para virar e ver no verso como pegar e o que cada cor quer dizer. Segure para abrir a figurinha inteira."],
        ["Cada peixe", "pescado vira figurinha. Repetida soma no contador: 5 vira bronze, 15 prata, 30 ouro e 50 mestre."],
        ["Borda dupla:", "duas pessoas pegaram a espécie na mesma saída. Selo verde: você devolveu pelo menos um."],
        ["Brilhante:", "peixe acima do tamanho médio da espécie ou pego num dia de nota baixa."],
        ["Edição especial:", "a mesma espécie pega à noite, na lua cheia, na chuva, com mar grosso ou o maior do ano. Vale 8 pontos."],
        ["Não conta:", "peixe abaixo da medida mínima. Página completa vale 50 pontos."]
      ].map(function(x){ return "<li><b>" + x[0] + "</b> " + x[1] + "</li>"; }).join("") + "</ul><div class='alb-ajs'>" + "<button class='alb-som' data-albx='som'>" + I("bell", "i-xs") + "Som ao colar: " + (somLigado() ? "ligado" : "desligado") + "</button><button class='alb-som' data-albx='avvar'>" + I("bell", "i-xs") + "Avisar chance de variação: " + (ls(KAV, true) !== false ? "ligado" : "desligado") + "</button>" + "</div>");
    }else if(AB.aba === "des"){
      var Ds = D.Ds, hj = new Date(), fimM = new Date(hj.getFullYear(), hj.getMonth() + 1, 1), dd = function(t){ var n = Math.ceil((t - Date.now()) / 864e5); return n <= 1 ? "termina hoje" : "faltam " + n + " dias"; };
      var ordD = function(l){ return l.slice().sort(function(a, b){ return (a.ok - b.ok) || (b.v / b.meta - a.v / a.meta); }); };
      var okM = Ds.mes.filter(function(d){ return d.ok; }).length, okE = Ds.est.filter(function(d){ return d.ok; }).length;
      h += "<div class='alb-dres'><div><b>" + okM + "<small>/" + Ds.mes.length + "</small></b><span>do mês</span></div><div><b>" + okE + "<small>/" + Ds.est.length + "</small></b><span>do " + esc(Ds.es.n) + "</span></div><div><b>" + ((okM + okE) * 25) + "</b><span>pontos ganhos</span></div></div>";
      h += secao("dmes", "calendar", "Desafios de " + Ds.mesN, okM + " de " + Ds.mes.length + " · " + dd(fimM.getTime()), ordD(Ds.mes).map(desHtml).join(""), true);
      h += secao("dest", "sun", "Desafios do " + Ds.es.n, okE + " de " + Ds.est.length + " · " + dd(Ds.es.fim), ordD(Ds.est).map(desHtml).join(""), true);
      h += secao("dcomo", "info", "Como funciona", "", "<ul class='alb-regras'><li><b>Do mês:</b> 3 desafios novos todo mês, sorteados no dia 1.</li><li><b>Da estação:</b> os mesmos 5 a estação toda; zeram quando ela muda.</li><li><b>Cada um cumprido</b> vale 25 pontos para o seu nível de pescador.</li><li><b>Contam</b> as pescarias registradas no período, de quem estiver selecionado lá em cima.</li></ul>");
    }else if(AB.aba === "selos"){
      var ganhos = D.S.filter(function(s){ return s.nv; }).sort(function(a, b){ return b.nv / b.max - a.nv / a.max; }), faltam = D.S.filter(function(s){ return !s.nv; }).sort(function(a, b){ return b.v / (b.prox || 1) - a.v / (a.prox || 1); });
      var nvT = D.S.reduce(function(o, s){ o[0] += s.nv; o[1] += s.max; return o; }, [0, 0]);
      var selo = function(s){ var fal = s.prox ? s.prox - s.v : 0; return "<div class='n" + s.nv + "'><i>" + I(s.ic) + "</i><b>" + esc(s.n) + "</b><u class='alb-spips'>" + s.metas.map(function(m, k){ return "<s class='" + (k < s.nv ? "on" : "") + "'></s>"; }).join("") + "</u><span>" + s.v + " " + esc(s.v === 1 ? umSo(s.txt) : s.txt) + "</span>" + (s.prox ? barra(s.v, s.prox) + "<small>" + (fal === 1 ? "falta 1" : "faltam " + fal) + " para o " + (s.nv ? "nível " + (s.nv + 1) + " de " + s.max : "primeiro nível") + "</small>" : "<small class='max'>nível máximo</small>") + (s.nv ? "<button data-albsel='s:" + s.id + "'>" + I("share", "i-xs") + "Postar</button>" : "") + "</div>"; };
      h += "<div class='alb-dres'><div><b>" + ganhos.length + "<small>/" + D.S.length + "</small></b><span>selos ganhos</span></div><div><b>" + nvT[0] + "<small>/" + nvT[1] + "</small></b><span>níveis</span></div><div><b>" + D.S.filter(function(s){ return !s.prox; }).length + "</b><span>no máximo</span></div></div>";
      if(ganhos.length) h += secao("sganhos", "medal", "Conquistados", ganhos.length + " de " + D.S.length, "<div class='alb-selos'>" + ganhos.map(selo).join("") + "</div>", true);
      if(faltam.length) h += secao("sfaltam", "target", "Para conquistar", faltam.length + (faltam.length > 1 ? " selos" : " selo"), "<div class='alb-selos'>" + faltam.map(selo).join("") + "</div>", true);
      h += secao("smostra", "share", "Mais formas de mostrar as conquistas", "", "<div class='alb-bts'><button class='btn btn-outline' data-albpost='mapa'>" + I("map", "i-xs") + "Mapa do caiçara</button><button class='btn btn-outline' data-albpost='mural'>" + I("trophy", "i-xs") + "Mural de troféus</button><button class='btn btn-outline' data-albpost='linha'>" + I("chart", "i-xs") + "Linha do tempo</button></div>");
      h += secao("scomo", "info", "Como funciona", "", "<ul class='alb-regras'><li><b>Selos</b> contam tudo o que já foi registrado, sem prazo.</li><li><b>Cada selo tem níveis:</b> os pontinhos ao lado do nome mostram quantos você já tem.</li><li><b>A cor</b> do selo muda conforme o nível sobe.</li><li><b>Postar</b> aparece quando o selo tem pelo menos um nível.</li></ul>");
    }else{
      var pl = placar();
      h += "<div class='fl-sec'>Placar de casa <em>quem pesca registrado neste celular</em></div>";
      h += "<div class='alb-placar'>" + pl.map(function(p, i){ return "<div class='" + (p.eu ? "eu" : "") + "'><b>" + (i + 1) + "º</b><span>" + esc(p.n) + "<small>" + esc(NIVEIS[p.lv] ? NIVEIS[p.lv][0] : "") + " · " + p.e + " espécies · " + p.p + " peixes</small></span><em>" + p.x + "</em>" + (p.eu ? "" : "<button data-albcmp='" + esc(p.n) + "' aria-label='Comparar'>" + I("users", "i-xs") + "</button>") + "</div>"; }).join("") + "</div>";
      h += "<div class='alb-bts'>" + (pl.length > 1 ? "<button class='btn btn-primary' data-albpost='placar'>" + I("share", "i-xs") + "Postar o placar</button>" : "") + "<button class='btn btn-outline' data-albpost='carteira'>" + I("user", "i-xs") + "Minha carteirinha</button></div>";
      h += "<p class='fx-nota'>" + (pl.length > 1 ? "Conta pelo \"quem pegou\" de cada captura. " : "Marque \"quem pegou\" em cada captura e cadastre quem pesca com você para o placar aparecer. ") + "Só entram você, o seu par e as pessoas cadastradas neste celular.</p>";
    }
    $("albBody").innerHTML = h;
    if(AB.aba === "fig") document.querySelectorAll("[data-albdc]").forEach(function(inp){ inp.addEventListener("change", function(){ var dc = datasCasal(); dc[inp.getAttribute("data-albdc")] = inp.value; lsSet(KDC, dc); toast("Data salva neste celular."); render(); }); });
    if(AB.aba === "fig"){ var bu = $("albBusca"); if(bu) bu.addEventListener("input", function(){ AB.busca = bu.value; var g = $("albGrade"); if(g) g.innerHTML = gradeHtml(dados(), paginas()); });
      var nvs = {}, subiu = false, nv0 = ls(KNV, null); D.Fl.forEach(function(f){ nvs[f.pid] = f.nv; if(nv0 && nv0[f.pid] !== undefined && f.nv > nv0[f.pid]) subiu = true; });
      if(subiu){ setTimeout(somColar, 500); setTimeout(function(){ var a = ls(KNV, {}); D.Fl.forEach(function(f){ a[f.pid] = f.nv; }); lsSet(KNV, a); }, 2600); }
      else if(!nv0 || !QUEM){ var a0 = nv0 || {}; D.Fl.forEach(function(f){ if(a0[f.pid] === undefined || !QUEM) a0[f.pid] = Math.max(a0[f.pid] || 0, f.nv); }); if(!QUEM) lsSet(KNV, a0); }
      if(ls(KCOLA, []).length){ setTimeout(somColar, 420); setTimeout(function(){ lsSet(KCOLA, []); }, 1600); } }
  }
  function luaSvg(k){ var o = { nova: "<circle cx='20' cy='20' r='15' fill='#1b2d33' stroke='#5c7a80'/>", cresc: "<circle cx='20' cy='20' r='15' fill='#1b2d33'/><path d='M20 5a15 15 0 0 1 0 30a8 15 0 0 0 0-30z' fill='#efe6c4'/>", cheia: "<circle cx='20' cy='20' r='15' fill='#efe6c4'/><circle cx='15' cy='16' r='3' fill='#d8cda5'/><circle cx='24' cy='25' r='2' fill='#d8cda5'/>", ming: "<circle cx='20' cy='20' r='15' fill='#1b2d33'/><path d='M20 5a15 15 0 0 0 0 30a8 15 0 0 1 0-30z' fill='#efe6c4'/>" }; return "<svg viewBox='0 0 40 40' width='40' height='40'>" + o[k] + "</svg>"; }
  function cartinha(cls, ic, nome, sub, pid, tem){ return "<div class='" + cls + (tem ? " tem" : " falta") + "'><i>" + (tem && pid ? fotoMini(pid) : "") + "<em>" + ic + "</em></i><b>" + nome + "</b><small>" + sub + "</small></div>"; }
  function extrasHtml(D){
    var X = D.X, h = "", MN = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"], sp = function(o){ var n = Object.keys(o.sp).length; return o.q + (o.q > 1 ? " peixes" : " peixe") + " · " + n + (n > 1 ? " espécies" : " espécie"); };
    var tl = LUGARES.filter(function(l){ return X.lugar[l[0]]; }).length;
    h += "<div class='fl-sec'>Figurinhas de lugar <em>" + tl + " de " + LUGARES.length + "</em></div><div class='alb-x alb-lug'>" + LUGARES.map(function(l){ var x = X.lugar[l[0]]; return cartinha("", I(l[2], "i-xs"), l[1], x ? sp(x) : "pesque nesse lugar", x && x.pid, !!x); }).join("") + "</div>";
    var tm = X.mes.filter(Boolean).length;
    h += "<div class='fl-sec'>Figurinhas de mês <em>" + tm + " de 12</em></div><div class='alb-x alb-mes'>" + X.mes.map(function(m, i){ return cartinha("", MN[i], m ? esc(CFPeixes.porId[m.pid].nome) : "?", m ? m.q + (m.q > 1 ? " peixes" : " peixe") : "saia para pescar", m && m.pid, !!m); }).join("") + "</div>";
    var tlu = LUAS.filter(function(l){ return X.lua[l[0]]; }).length;
    h += "<div class='fl-sec'>Figurinhas de lua <em>" + tlu + " de 4</em></div><div class='alb-x alb-luas'>" + LUAS.map(function(l){ var x = X.lua[l[0]]; return "<div class='" + (x ? "tem" : "falta") + "'>" + luaSvg(l[0]) + "<b>" + l[1] + "</b><small>" + (x ? sp(x) : "ainda não") + "</small></div>"; }).join("") + "</div>";
    return h;
  }
  function contraHtml(D){
    var X = D.X;
    var hh = Math.round(X.mins / 60), ic = X.iscaTop && window.CFIscas ? (CFIscas.lista.filter(function(x){ return x.id === X.iscaTop.k; })[0] || {}).nome : "";
    var st = [[D.peixes, "peixes no álbum"], [D.saidas, "saídas"], [hh ? hh + "h" : "--", "pescando"], [X.soltos, "devolvidos"], [ic || "--", "isca que mais rende"], [X.mareTop ? X.mareTop.k : "--", "maré com mais peixe"], [X.horaTop ? String(X.horaTop.k).padStart(2, "0") + "h" : "--", "hora com mais peixe"], [D.edicoes, "edições especiais"]];
    return "<div class='alb-contra'>" + st.map(function(x){ return "<div><b>" + esc(String(x[0])) + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>";
  }
  /* "1 saídas com chuva" vira "1 saída com chuva" */
  function umSo(t){ return String(t).replace(/^fins de semana seguidos/, "fim de semana seguido").replace(/^(saídas|peixes|regiões|ambientes|espécies|pescarias|capturas)(?=\s|$)/, function(w){ return { "saídas": "saída", "peixes": "peixe", "regiões": "região", "ambientes": "ambiente", "espécies": "espécie", "pescarias": "pescaria", "capturas": "captura" }[w]; }); }
  function secao(id, ic, tit, res, corpo, padrao){
    var ab = AB.sec[id] === undefined ? !!padrao : !!AB.sec[id];
    return "<details class='alb-sec' data-albsec='" + id + "'" + (ab ? " open" : "") + "><summary>" + I(ic, "i-xs") + "<b>" + esc(tit) + "</b>" + (res ? "<em>" + esc(res) + "</em>" : "") + "<s class='alb-sec-s'>" + I("down", "i-xs") + "</s></summary><div class='alb-sec-c'>" + corpo + "</div></details>";
  }
  function desHtml(d){ return "<div class='alb-des" + (d.ok ? " ok" : "") + "'><i>" + I(d.ok ? "check" : "flag") + "</i><span><b>" + esc(d.n) + "</b><small>" + esc(d.txt) + "</small>" + barra(d.v, d.meta) + "</span><em>" + d.v + "/" + d.meta + "</em>" + (d.ok ? "<button data-albsel='d:" + d.chave + "'>" + I("share", "i-xs") + "</button>" : "") + "</div>"; }
  function clique(e){
    var b;
    if((b = e.target.closest("[data-alba]"))){ haptic(6); AB.aba = b.getAttribute("data-alba"); render(); return; }
    if((b = e.target.closest("[data-albp]"))){ haptic(6); AB.pg = +b.getAttribute("data-albp"); render(); return; }
    if((b = e.target.closest("[data-albq]"))){ haptic(6); QUEM = b.getAttribute("data-albq"); render(); return; }
    if((b = e.target.closest("[data-albord]"))){ haptic(6); AB.ord = b.getAttribute("data-albord"); var g0 = $("albGrade"); if(g0) g0.innerHTML = gradeHtml(dados(), paginas()); document.querySelectorAll("[data-albord]").forEach(function(x){ x.classList.toggle("on", x === b); }); return; }
    if((b = e.target.closest("[data-albfil]"))){ haptic(6); AB.fil = b.getAttribute("data-albfil"); render(); return; }
    if((b = e.target.closest("[data-albfv]"))){ var pv = b.getAttribute("data-albfv"); haptic(8); if(dados().F[pv]) zoom(pv); else dicaFalta(pv); return; }
    if((b = e.target.closest("[data-albf]"))){ if(Date.now() - SEGURA < 700) return; haptic(8); virar(b); return; }
    if((b = e.target.closest("[data-albu]"))){ var pu = b.getAttribute("data-albu").split("|"); haptic(8); zoom(pu[0], "", pu[1]); return; }
    if((b = e.target.closest("[data-albsel]"))){ haptic(8); CF.stories.abrir("conquista", { sel: b.getAttribute("data-albsel") }); return; }
    if((b = e.target.closest("[data-albcmp]"))){ haptic(8); CF.stories.abrir("compara", { amigo: b.getAttribute("data-albcmp") }); return; }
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
      if(x === "avvar"){ lsSet(KAV, ls(KAV, true) === false); render(); return; }
      if(x === "som"){ lsSet(KSOM, !somLigado()); if(somLigado()) somColar(); render(); return; }
      if(x === "show"){ apresentar(); return; }
      if(x === "backup"){ try{ backup(); }catch(er){ toast("Use Ajustes, Salvar cópia."); } return; }
      if(x === "livro"){ var A = dados().X.anos, an = new Date().getFullYear(); if(!A[an]) an = Object.keys(A).map(Number).sort().pop(); if(!an){ toast("Pesque o primeiro peixe para começar o livro."); return; } toast("Montando o livro de " + an + "…"); CF.stories.livroAno(an).then(function(l){ salvarImgs(l, "livro"); }, function(){ toast("Não deu para montar agora."); }); return; }
      if(x === "hd"){ toast("Montando a página em alta…"); CF.stories.paginaHD(AB.pg).then(function(d){ salvarImgs([d], "pagina"); }, function(){ toast("Não deu para montar agora."); }); return; }
      if(x === "a4"){ var n0 = dados().Fl.length; if(!n0){ toast("Pesque o primeiro peixe para começar o álbum."); return; } toast("Montando " + Math.ceil(n0 / 9) + (n0 > 9 ? " folhas" : " folha") + " A4…"); CF.stories.folhaA4().then(function(l){ salvarImgs(l, "a4"); }, function(){ toast("Não deu para montar agora."); }); return; }
    }
  }
  function salvarImgs(l, tipo){
    var b64 = l.map(function(d){ return d.split(",")[1]; });
    if(APP && APP.salvarGaleria){ APP.salvarGaleria(JSON.stringify({ fotos: b64 })); toast(tipo === "a4" ? "Salvo na galeria. Imprima em A4, tamanho real (100%), em papel adesivo." : tipo === "livro" ? "Livro salvo na galeria: " + l.length + " páginas." : "Página salva na galeria."); return; }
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
  function zoom(pid, ed0, un0){
    var el = $("albZoom"); if(el) el.remove();
    el = document.createElement("div"); el.id = "albZoom"; el.className = "alb-zoom";
    var p = CFPeixes.porId[pid], d = dificuldade(pid);
    var f0 = dados().F[pid], eds = f0 ? Object.keys(f0.ed) : [], br = f0 && f0.br;
    var holo = br || d.n >= 5 || eds.length, eco = false; try{ eco = modos().economia; }catch(e){}
    var pars = (p.parecidos || []).filter(function(x){ return x !== pid && CFPeixes.porId[x]; });
    el.innerHTML = "<div class='alb-zc" + (eco ? " parado" : "") + "'><div class='alb-zcard" + (holo ? " brilha holo" : "") + "' data-nv='" + (f0 ? f0.nv : 0) + "'><i class='alb-zesp e1'></i><i class='alb-zesp e2'></i><img class='fr' alt=''><img class='vs' alt=''><b class='alb-zbri'><b class='alb-ztex'></b></b></div></div><p class='alb-zdica'>Toque para virar · incline o celular para ver o brilho</p>" + (f0 && (f0.juntos || f0.solto) ? "<p class='alb-zinfo'>" + (f0.juntos ? "<span class='j'>Primeira juntos: " + esc(f0.juntos.nomes.join(" e ")) + "</span>" : "") + (f0.solto ? "<span class='s'>Soltei " + f0.solto + "</span>" : "") + "</p>" : "") + evolHtml(f0) +
      trilhaHtml(pid, f0, un0 ? "u:" + un0 : ed0 ? "e:" + ed0 : "") + (false && f0 && nFotos(pid) > 1 ? "<div class='alb-zvars'><small>Fotos da figurinha " + Object.keys(f0.vars).length + " de " + nFotos(pid) + "</small>" + (function(){ var h2 = ""; for(var v = 0; v < nFotos(pid); v++){ var tem = f0.vars[v], ra = fotoRara(pid, v); h2 += "<button class='" + (tem ? "tem" : "falta") + (ra ? " rara" : "") + (f0.v === v ? " on" : "") + "' data-zv='" + v + "'" + (tem ? "" : " disabled") + ">" + (tem ? fotoMini(pid, v) : I("lock", "i-xs")) + (ra ? "<em>RARA</em>" : "") + "</button>"; } return h2; })() + "</div>" : "") +
      (false && eds.length ? "<div class='alb-zeds'><button class='pchip on' data-zed=''>Normal</button>" + eds.map(function(e){ return "<button class='pchip' data-zed='" + e + "'><s style='background:" + EDI[e].c + "'></s>" + EDI[e].n + "</button>"; }).join("") + "</div>" : "") +
      "<div class='alb-zbts'><button class='btn btn-primary' data-zb='story'>" + I("share", "i-xs") + "Postar no story</button><button class='btn btn-outline' data-zb='cacavar'>" + I("grid", "i-xs") + "Caça às variações</button><button class='btn btn-outline' data-zb='status'>" + I("play", "i-xs") + "Status girando</button><button class='btn btn-outline' data-zb='fv'>" + I("layers", "i-xs") + "Frente e verso</button><button class='btn btn-outline' data-zb='png'>" + I("image", "i-xs") + "Adesivo</button><button class='btn btn-outline' data-zb='leg'>" + I("copy", "i-xs") + "Copiar legenda</button>" + (f0 && f0.fotosL.length > 1 ? "<button class='btn btn-outline' data-zb='foto'>" + I("camera", "i-xs") + "Trocar foto (" + f0.fotosL.length + ")</button>" : "") + (pars.length ? "<button class='btn btn-outline' data-zb='cmp'>" + I("search", "i-xs") + "Comparar</button>" : "") + "<button class='btn btn-ghost' data-zb='x'>Fechar</button></div>";
    document.body.appendChild(el); requestAnimationFrame(function(){ el.classList.add("show"); });
    var card = el.querySelector(".alb-zcard");
    var ED = ed0 && f0 && f0.ed[ed0] ? ed0 : "", UN = un0 && f0 && f0.un[un0] ? un0 : "", carrega = function(){ el._png = null; Promise.all([CF.stories.cartaImg(pid, { lado: "frente", ed: ED, un: UN }), CF.stories.cartaImg(pid, { lado: "verso", ed: ED, un: UN })]).then(function(r){ el.querySelector(".fr").src = r[0]; el.querySelector(".vs").src = r[1]; el._png = r[0]; }); };
    var tri = el.querySelector("#albTriI"), selK = UN ? "u:" + UN : ED ? "e:" + ED : ""; if(tri && selK) tri.innerHTML = triInfo(pid, f0, selK);
    carrega();
    /* inclinar: giroscópio do celular ou o dedo arrastando */
    var zc = el.querySelector(".alb-zc"), inc = function(gx, gy){ zc.style.setProperty("--rx", (-gy * 12).toFixed(1) + "deg"); zc.style.setProperty("--ry", (gx * 14).toFixed(1) + "deg"); zc.style.setProperty("--gx", (50 + gx * 45).toFixed(0) + "%"); zc.style.setProperty("--gy", (50 + gy * 45).toFixed(0) + "%"); };
    var ori = function(ev){ if(ev.gamma === null || ev.beta === null) return; inc(Math.max(-1, Math.min(1, ev.gamma / 30)), Math.max(-1, Math.min(1, (ev.beta - 45) / 30))); };
    var mexeu = false, ori0 = ori; ori = function(ev){ mexeu = true; zc.classList.remove("auto"); ori0(ev); };
    if(!eco){ window.addEventListener("deviceorientation", ori); setTimeout(function(){ if(!mexeu) zc.classList.add("auto"); }, 1500); }
    zc.addEventListener("pointermove", function(ev){ if(ev.pointerType === "mouse" && !ev.buttons) return; mexeu = true; zc.classList.remove("auto"); var r2 = zc.getBoundingClientRect(); inc(Math.max(-1, Math.min(1, (ev.clientX - r2.left) / r2.width * 2 - 1)), Math.max(-1, Math.min(1, (ev.clientY - r2.top) / r2.height * 2 - 1))); });
    zc.addEventListener("pointerleave", function(){ inc(0, 0); });
    var fecha = function(){ window.removeEventListener("deviceorientation", ori); el.classList.remove("show"); setTimeout(function(){ el.remove(); }, 250); };
    el.addEventListener("click", function(e){
      if(e.target.closest(".alb-zcard")){ haptic(8); card.classList.toggle("virada"); return; }
      var tv = e.target.closest("[data-tv]"); if(tv){ haptic(6); var k = tv.getAttribute("data-tv"), x = variacoes(pid, f0).filter(function(y){ return y.k === k; })[0]; el.querySelectorAll("[data-tv]").forEach(function(y){ y.classList.toggle("on", y === tv); }); if(tri) tri.innerHTML = triInfo(pid, f0, k);
        if(x && x.tem){ if(x.tipo === "foto" || x.tipo === "base" && f0.v){ var pv3 = ls(KVAR, {}); pv3[pid] = x.tipo === "foto" ? x.v : 0; lsSet(KVAR, pv3); f0 = dados().F[pid]; } ED = x.tipo === "ed" ? x.ed : ""; UN = x.tipo === "un" ? x.un : ""; carrega(); } return; }
      var bv = e.target.closest("[data-zv]"); if(bv && !bv.disabled){ haptic(6); var pv2 = ls(KVAR, {}); pv2[pid] = +bv.getAttribute("data-zv"); lsSet(KVAR, pv2); el.querySelectorAll("[data-zv]").forEach(function(x){ x.classList.toggle("on", x === bv); }); carrega(); return; }
      var be = e.target.closest("[data-zed]"); if(be){ haptic(6); ED = be.getAttribute("data-zed"); el.querySelectorAll("[data-zed]").forEach(function(x){ x.classList.toggle("on", x === be); }); carrega(); return; }
      var b = e.target.closest("[data-zb]"); if(!b){ if(e.target === el) fecha(); return; }
      var a = b.getAttribute("data-zb"), txt = "Figurinha de " + p.nome + " no meu álbum: dificuldade " + d.n + " de 5 (" + d.nome.toLowerCase() + "). App Pesca CF.";
      if(a === "x"){ fecha(); return; }
      if(a === "cacavar"){ fecha(); CF.stories.abrir("variacoes", { pid: pid }); return; }
      if(a === "story"){ fecha(); CF.stories.abrir("figurinha", { pid: pid, lado: card.classList.contains("virada") ? "verso" : "frente", ed: ED, un: UN }); return; }
      if(a === "status"){ fecha(); toast("Gerando o vídeo da figurinha girando…"); CF.stories.abrir("figurinha", { pid: pid, video: "1", partes: "1", ed: ED }, "wa"); return; }
      if(a === "foto"){ var pf = ls(KFOTO, {}), Lf = f0.fotosL, ix = (Lf.indexOf(f0.foto) + 1) % Lf.length; pf[pid] = Lf[ix]; lsSet(KFOTO, pf); f0 = dados().F[pid]; toast("Foto " + (ix + 1) + " de " + Lf.length + " na figurinha."); carrega(); return; }
      if(a === "cmp"){ comparaFig(pid, pars); return; }
      if(a === "leg"){ var lg = legenda(pid); try{ if(APP && APP.copiarTexto) APP.copiarTexto(lg); else navigator.clipboard.writeText(lg); }catch(er){} toast("Legenda copiada. Cole no post."); return; }
      if(a === "fv"){ toast("Montando frente e verso…"); Promise.all([CF.stories.gerar("figurinha", { pid: pid, lado: "frente", idx: 1, tot: 2 }), CF.stories.gerar("figurinha", { pid: pid, lado: "verso", idx: 2, tot: 2 })]).then(function(l){ enviarFotos(l, txt, false); }); return; }
      if(a === "png"){ if(!el._png){ toast("Ainda montando, toque de novo."); return; } toast("No Instagram, abra a figurinha como adesivo por cima da sua foto."); enviarFotos([el._png], txt, false); }
    });
  }
  /* 10: figurinha que falta: silhueta com a dica de onde e como pegar */
  function dicaFalta(pid){
    var el = $("albZoom"); if(el) el.remove(); var p = CFPeixes.porId[pid], d = dificuldade(pid), m = new Date().getMonth() + 1, ep = (p.meses || []).indexOf(m) >= 0, MS = "JFMAMJJASOND";
    var hb = { praia: "praia", costao: "costão", pier: "píer", mangue: "rio e mangue", barco: "barco" };
    el = document.createElement("div"); el.id = "albZoom"; el.className = "alb-zoom";
    var qs = dados().Q[pid];
    var D0 = dados(), rv = revela(pid, D0), PS = pistas(pid, D0);
    el.innerHTML = "<div class='alb-falta" + (qs ? " quase" : "") + "'><i>" + silh(pid, 0, 0, rv) + "<em>" + I("lock") + "</em></i><h3>" + esc(p.nome) + "</h3>" + anzHtml(d.n) +
      "<div class='alb-pis'><small>Pistas " + rv + " de 3 · cada uma revela um pedaço da cor</small>" + PS.map(function(x){ return "<p class='" + (x.ok ? "ok" : "") + "'>" + I(x.ok ? "check" : "target", "i-xs") + esc(x.txt) + "</p>"; }).join("") + "</div>" + (qs ? "<p class='alb-qs'>Escapou " + qs.n + (qs.n > 1 ? " vezes" : " vez") + ", a última em " + brDate(qs.data) + ". Pegue para completar a figurinha.</p>" : "") + "<p class='alb-ep" + (ep ? " on" : "") + "'>" + (ep ? "Está na época agora" : "Fora de época agora") + "</p>" +
      "<div class='alb-meses'>" + MS.split("").map(function(l, i){ return "<s class='" + ((p.meses || []).indexOf(i + 1) >= 0 ? "on" : "") + (i + 1 === m ? " hj" : "") + "'>" + l + "</s>"; }).join("") + "</div>" +
      "<dl><dt>Onde</dt><dd>" + esc(p.onde || p.hab.map(function(x){ return hb[x] || x; }).join(", ")) + "</dd>" + (p.isca ? "<dt>Isca</dt><dd>" + esc(p.isca) + "</dd>" : "") + (p.dica ? "<dt>Dica</dt><dd>" + esc(p.dica) + "</dd>" : "") + (d.porque ? "<dt>Por que é " + esc(d.nome.toLowerCase()) + "</dt><dd>" + esc(d.porque) + "</dd>" : "") + (minLegal(pid) ? "<dt>Medida mínima</dt><dd>" + minLegal(pid) + " cm</dd>" : "") + "</dl>" + trilhaHtml(pid, null, "") +
      "<div class='alb-zbts'><button class='btn btn-outline' data-zb='ficha'>" + I("fish", "i-xs") + "Ficha completa</button><button class='btn btn-ghost' data-zb='x'>Fechar</button></div></div>";
    document.body.appendChild(el); requestAnimationFrame(function(){ el.classList.add("show"); });
    var fecha = function(){ el.classList.remove("show"); setTimeout(function(){ el.remove(); }, 250); };
    el.addEventListener("click", function(e){ var tv = e.target.closest("[data-tv]"); if(tv){ haptic(6); el.querySelectorAll("[data-tv]").forEach(function(y){ y.classList.toggle("on", y === tv); }); var ti = el.querySelector("#albTriI"); if(ti) ti.innerHTML = triInfo(pid, null, tv.getAttribute("data-tv")); return; }
      var b = e.target.closest("[data-zb]"); if(!b){ if(e.target === el) fecha(); return; } fecha(); if(b.getAttribute("data-zb") === "ficha"){ try{ closeSheet("sheetAlbum"); openPeixe(pid); }catch(er){} } });
  }
  /* 18: duas figurinhas parecidas lado a lado, com o que diferencia */
  function comparaFig(pid, pars){
    var el = document.createElement("div"); el.className = "alb-zoom alb-cmpz"; var p = CFPeixes.porId[pid], alvo = pars[0];
    var monta = function(){ el.innerHTML = "<div class='alb-cmp'><div class='alb-cmp-c'><img class='a' alt=''><img class='b' alt=''></div>" + (pars.length > 1 ? "<div class='alb-zeds'>" + pars.map(function(x){ return "<button class='pchip" + (x === alvo ? " on" : "") + "' data-cmpp='" + x + "'>" + esc(CFPeixes.porId[x].nome) + "</button>"; }).join("") + "</div>" : "") + "<h4>Como diferenciar</h4><p>" + esc(p.difere || CFPeixes.porId[alvo].difere || "") + "</p><div class='alb-zbts'><button class='btn btn-ghost' data-zb='x'>Fechar</button></div></div>";
      Promise.all([CF.stories.cartaImg(pid, {}), CF.stories.cartaImg(alvo, {})]).then(function(r){ var a = el.querySelector(".a"), b = el.querySelector(".b"); if(a) a.src = r[0]; if(b) b.src = r[1]; }); };
    monta(); document.body.appendChild(el); requestAnimationFrame(function(){ el.classList.add("show"); });
    el.addEventListener("click", function(e){ var c = e.target.closest("[data-cmpp]"); if(c){ alvo = c.getAttribute("data-cmpp"); monta(); return; } if(e.target.closest("[data-zb=x]") || e.target === el){ el.classList.remove("show"); setTimeout(function(){ el.remove(); }, 250); } });
  }
  /* 6: o brilho das figurinhas do álbum acompanha a inclinação do celular */
  function inclinaAlbum(){
    var raf = 0, ultimo = null;
    window.addEventListener("deviceorientation", function(ev){ var b = $("albBody"); if(!b || ev.gamma === null) return; var sh = $("sheetAlbum"); if(!sh || !sh.classList.contains("open") && !sh.classList.contains("show")) return; try{ if(modos().economia) return; }catch(e){}
      ultimo = ev; if(raf) return; raf = requestAnimationFrame(function(){ raf = 0; var g = Math.max(-1, Math.min(1, ultimo.gamma / 30)); b.classList.add("inclina"); b.style.setProperty("--gx", (50 + g * 50).toFixed(0) + "%"); }); });
  }
  /* 16: modo apresentação: as figurinhas uma a uma em tela cheia, girando */
  function apresentar(){
    var l = ordena(CFPeixes.lista.filter(function(p){ return dados().F[p.id]; }), dados()).map(function(p){ return p.id; });
    if(!l.length){ toast("Pesque o primeiro peixe para começar o álbum."); return; }
    var el = document.createElement("div"); el.className = "alb-show"; el.innerHTML = "<div class='alb-show-c'><img alt=''></div><p></p><button class='alb-show-x' aria-label='Fechar'>" + I("close") + "</button>";
    document.body.appendChild(el); try{ if(el.requestFullscreen) el.requestFullscreen().catch(function(){}); }catch(e){}
    var i = -1, tm = null, img = el.querySelector("img"), cx = el.querySelector(".alb-show-c"), pt = el.querySelector("p"), vivo = true;
    var prox = function(){ if(!vivo) return; clearTimeout(tm); i = (i + 1) % l.length; var pid = l[i];
      CF.stories.cartaImg(pid, {}).then(function(d){ if(!vivo) return; cx.classList.remove("in"); void cx.offsetWidth; img.src = d; cx.classList.add("in"); pt.textContent = (i + 1) + " de " + l.length + " · toque para passar"; tm = setTimeout(prox, 4200); }, function(){ tm = setTimeout(prox, 300); }); };
    var fim = function(){ vivo = false; clearTimeout(tm); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){} el.remove(); };
    el.addEventListener("click", function(e){ if(e.target.closest(".alb-show-x")){ fim(); return; } haptic(6); prox(); });
    prox();
  }
  function evolHtml(f){
    if(!f || f.hist.length < 2) return ""; var H = f.hist.slice(-12), mx = Math.max.apply(null, H.map(function(x){ return x[1]; })), mn = Math.min.apply(null, H.map(function(x){ return x[1]; })), w = 300, hh = 70, n = H.length;
    var pts = H.map(function(x, i){ return [10 + i * (w - 20) / (n - 1), hh - 12 - (mx === mn ? 0.5 : (x[1] - mn) / (mx - mn)) * (hh - 30)]; });
    return "<div class='alb-evol'><small>Tamanho de cada um (" + H.length + ")</small><svg viewBox='0 0 " + w + " " + hh + "' width='100%' height='" + hh + "'><polyline fill='none' stroke='#43C5B0' stroke-width='3' points='" + pts.map(function(p){ return p[0].toFixed(0) + "," + p[1].toFixed(0); }).join(" ") + "'/>" + pts.map(function(p, i){ return "<circle cx='" + p[0].toFixed(0) + "' cy='" + p[1].toFixed(0) + "' r='4' fill='#fff'/>" + (i === 0 || i === n - 1 || H[i][1] === mx ? "<text x='" + p[0].toFixed(0) + "' y='" + (p[1] - 8).toFixed(0) + "' fill='#cfe' font-size='11' font-weight='800' text-anchor='middle'>" + Math.round(H[i][1]) + "</text>" : ""); }).join("") + "</svg></div>";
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
    inclinaAlbum();
    try{ localStorage.removeItem(KP); }catch(e){}
    try{ if(!ls(KV, null)) lsSet(KV, foto(dados())); }catch(e){}
    var pr = $("pxProg"); if(pr && window.MutationObserver) new MutationObserver(function(){ setTimeout(botao, 0); }).observe(pr, { childList: true });
    botao();
  }
  return { fotoDif: fotoDif, fotoInfo: fotoInfo, chanceFoto: chanceFoto, RAR: RAR, UNS: UNS, UNI: UNI, variacoes: variacoes, contaVar: contaVar, trilhaHtml: trilhaHtml, triInfo: triInfo, silh: silh, revela: revela, pistas: pistas, unicasLista: unicasLista, solHoras: solHoras, avisosVar: avisosVar, nFotos: nFotos, fotoRara: fotoRara, zoom: zoom, dicaFalta: dicaFalta, EDS: EDS, EDI: EDI, faltaDoDia: faltaDoDia, minLegal: minLegal, LUAS: LUAS, LUGARES: LUGARES, iscasFig: iscasFig, porDif: porDif, quaseCompleta: quaseCompleta, legenda: legenda, dificuldade: dificuldade, DIFN: DIFN, comparar: comparar, turma: turma, doDia: doDia, trocas: trocas, dificeis: dificeis, wire: wire, abrir: abrir, dados: dados, figs: figs, paginas: paginas, grupos: grupos, selos: function(){ return dados().S; }, desafios: function(){ return dados().Ds; }, NIVF: NIVF, NIVEIS: NIVEIS, nivelDe: nivelDe,
    pacote: pacote, novidades: novidades, avisarNovidades: avisarNovidades, placar: placar, linhaTempo: linhaTempo, aniversario: aniversario, avisos: avisos, estacao: estacao, regiaoDe: regiaoDe, medio: medio };
})();
CF.album = Album;
function wireAlbum(){ Album.wire(); }
