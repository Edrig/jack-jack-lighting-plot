/* Outils de régie (idées reprises de el8.fr/tools, calculés sur le plan affiché) :
   ⚡ Phases : bilan de puissance L1 / L2 / L3 par ligne (répartition auto, modifiable), alerte de déséquilibre, CSV et impression.
   🌐 Réseau : univers, adresses Art-Net / sACN, canaux utilisés, chevauchements, adresses IP (gardées sur cet appareil), CSV et impression.
   🏷 Étiquettes : une étiquette par projecteur (FID, type, mode, univers.adresse, position) avec QR, à imprimer.
   🔦 Faisceau : diamètre et éclairement moyen selon la distance et le zoom, tableau des projecteurs du plan ; cône sur les vues Face, Côté, Iso.
   ⚙ Dip : interrupteurs pour une adresse DMX (1 = 1, 2 = 2, 3 = 4 … 9 = 256).
   🎨 Gélatines : LEE (x, y sous tungstène 3200 K, données du fabricant), température de couleur, équivalents RGB, RGBW, RGB + Lime.
   Valeurs de faisceau : GDTF du dossier mvr/ ou fiche fabricant quand elles existent, sinon valeurs types marquées « ≈ ».
   Équivalents de couleur : calcul colorimétrique (CIE 1931) avec les émetteurs choisis, à vérifier à l'œil sur le projecteur. */
(function(){
  'use strict';
  if (window.PAGE_MODE === 'son' || typeof PL === 'undefined' || typeof F === 'undefined' || typeof T === 'undefined') return;
  var JJ = !/\/toitoi\//.test(location.pathname), V = 230, NS = 'http://www.w3.org/2000/svg';
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, a, p, txt){ var n = document.createElement(tag); if (a) for (var k in a) if (a[k] != null) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){ return null; } }
  function lj(k, d){ try { return JSON.parse(ls(k) || '') || d; } catch(e){ return d; } }
  function nf(x, d){ return (+x).toFixed(d == null ? 1 : d).replace('.', ','); }
  function VIS(){ return !!window.VISITOR || document.documentElement.classList.contains('visitor'); }
  function KEY(){ return (PL && PL.KEY) || (JJ ? 'jj' : 'tt'); }
  function PPMv(){ return window.PPM || 81; }
  function tn(t){ return T[t] ? T[t].n : t; }
  function dl(name, text, type){ var b = new Blob([text], { type: type || 'text/csv;charset=utf-8' }), a = el('a', { href: URL.createObjectURL(b), download: name }, document.body); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function csv(rows){ return '\ufeff' + rows.map(function(r){ return r.map(function(c){ c = String(c == null ? '' : c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\n'); }
  var SITE = JJ ? 'jack-jack' : 'toi-toi';

  /* ── projecteurs du plan : grill (feuille) + sol (implantation affichée, sinon plan de base) ── */
  function solItems(){ if (PL.on && PL.items && PL.items.length) return PL.items; return F.filter(function(f){ return f.v === 'sol'; }); }
  function addrOf(f){ var a = String(f.addr == null ? '' : f.addr).trim(), u = f.uni;
    if (u === 'G' || (T[f.t] && T[f.t].mode === 'Gradateur')) return { g: true, c: a };
    var m = /^(\d+)[.\/](\d+)$/.exec(a); if (m) return { u: +m[1], a: +m[2] };
    if (/^\d+$/.test(a) && /^\d+$/.test(String(u))) return { u: +u, a: +a };
    return null; }
  function fixtures(){ var L = [];
    F.forEach(function(f){ if (f.v === 'grill' && T[f.t] && !T[f.t].deco) L.push({ f: f, v: 'grill', t: f.t, pos: f.pos || '', lbl: f.name || '' }); });
    solItems().forEach(function(f){ if (T[f.t] && !T[f.t].deco && f.t !== 'mus' && f.t !== 'prato') L.push({ f: f, v: 'sol', t: f.t, pos: f.pos || (f.sup === 'pied' ? 'sol, sur pied' : f.sup === 'sur' ? 'sol, surélevé' : 'sol'), lbl: f.lbl || f.name || '' }); });
    L.forEach(function(x){ x.ad = addrOf(x.f); x.fid = x.f.fid || ''; x.fp = (T[x.t] && T[x.t].fp) || 0; });
    return L; }
  function adTxt(x){ return !x.ad ? (x.t === 'ext' ? '—' : 'à patcher') : x.ad.g ? 'gradué ' + x.ad.c : x.ad.u + '.' + ('00' + x.ad.a).slice(-3); }

  /* ════════ faisceaux : angles de champ (°) min–max, flux (lm) ou intensité (cd) ════════ */
  var BEAMS = {
    ledbeam: { f: [3.8, 60], lm: 6574, s: 'GDTF Robe' }, painte: { f: [8, 48], lm: 12000, s: 'GDTF' },
    quad: { f: [6, 52.6], lm: [3350, 5974], s: 'fiche Chauvet' }, csm: { f: [138, 138], lm: 54381, s: 'GDTF Chauvet (plaques)' },
    atomic: { f: [135, 135], lm: 180000, s: 'GDTF Martin (flash)' }, funstripe: { f: [30, 30], s: 'GDTF OXO, par LED · flux non publié' }, blinder: { f: [70, 70], lm: 9500, s: '≈ moitié du RUSH Blinder 1 (4 COB 100 W, 19 000 lm) · flux Eurolite non publié', ap: 1 },
    tenore: { f: [8, 68], lm: 3800, s: 'DTS : 3 800 à 6 100 lm selon la version (valeur basse)' }, beamspot: { f: [4, 4], s: 'fiche Briteq · flux non publié' }, nonabeam: { f: [4, 4], cd: 1350000, s: 'notice Briteq : 150 000 lx à 3 m, 9 cellules' },
    mac: { f: [19.2, 19.2], lm: 5000, s: 'fiche Martin MAC 250 Krypton' }, proton: { f: [58.5, 58.5], lm: 22640, s: 'rapport Elation Protron Eclypse' },
    parkolor: { f: [19, 50], cdz: 85000, s: 'fiche Starway : 3 400 lx à 5 m au zoom serré' }, rush: { f: [17, 17], s: 'fiche Martin · flux non publié' },
    par64: { f: [26, 26], cd: 125000, s: '≈ CP62 1 kW', ap: 1 }, acl: { f: [8, 8], cd: 350000, s: '≈ ACL 250 W, par lampe', ap: 1 },
    pc1000: { f: [10, 60], lm: [5500, 9000], s: '≈ PC 1 kW', ap: 1 }, pc650: { f: [10, 60], lm: [3000, 5000], s: '≈ PC 650 W', ap: 1 },
    fresnel: { f: [10, 60], lm: [3000, 5000], s: '≈ fresnel 650 W', ap: 1 }, dec: { f: [28, 54], lm: 9000, s: 'angle : fiche Juliat 613SX · flux ≈ découpe 1 kW', ap: 1 },
    par56: { f: [25, 25], cd: 70000, s: '≈ PAR 56 500 W', ap: 1 }, versa: { f: [45, 45], s: '≈', ap: 1 }, quartz: { f: [100, 100], s: '≈ quartz', ap: 1 } };
  function beamOf(t){ var b = BEAMS[t]; if (b) return b; var a = window.BEAM && BEAM[t]; return a ? { f: [a, a], s: '≈ angle du plan', ap: 1 } : null; }
  function lmAt(b, ang){ if (b.lm == null) return null; if (!Array.isArray(b.lm)) return b.lm; var k = b.f[1] > b.f[0] ? (ang - b.f[0]) / (b.f[1] - b.f[0]) : 1; return b.lm[0] + (b.lm[1] - b.lm[0]) * Math.max(0, Math.min(1, k)); }
  // diamètre du champ à d m, éclairement moyen sur ce disque (flux) ou au centre (intensité)
  function calc(b, ang, d){ var r = d * Math.tan(ang * Math.PI / 360), A = Math.PI * r * r, lm = lmAt(b, ang), o = { dia: 2 * r, A: A };
    var cd = b.cd || (b.cdz ? b.cdz * Math.pow(Math.tan(b.f[0] * Math.PI / 360) / Math.tan(ang * Math.PI / 360), 2) : 0);
    if (cd) o.lux = cd / (d * d), o.kind = 'centre'; else if (lm) o.lux = lm / A, o.kind = 'moyen'; return o; }
  window.OUTILS_BEAM = function(t, d){ var b = beamOf(t); if (!b || !(d > 0)) return null; var ang = (b.f[0] + b.f[1]) / 2, z = lj('ot-zoom', {}); if (z[t] > 0) ang = z[t]; var o = calc(b, ang, d); o.ang = ang; o.ap = b.ap; return o; };
  function pipeZ(){ return typeof window.VUE_PIPEZ === 'function' ? VUE_PIPEZ() : (JJ ? 5.5 : 4); }
  // hauteur et distance au plan de focus (1,5 m) d'un projecteur du plan
  function geo(x){ var f = x.f, z = x.v === 'grill' ? pipeZ() - 0.25 : f.sup === 'pied' ? (+f.h || (window.PL_SUP || {}).pied || 1.8) : f.sup === 'sur' ? (+f.h || 0.4) : 0.2, zt = +ls('ot-fz') || 1.5;
    var h = 0, e = null; try { e = window.FOCUS_END && x.v === 'grill' ? FOCUS_END(f) : null; } catch(er){}
    if (e) h = Math.hypot(e.x - f.x, e.y - f.y) / PPMv();
    var dz = Math.abs(z - zt); if (x.v === 'sol' && !e) h = 4;
    return { z: z, d: Math.max(0.5, Math.hypot(h, dz)) }; }

  /* ════════ gélatines LEE : n°, nom, x, y (tungstène 3200 K, leefilters.com) ════════ */
  var LEE = '2|Rose Pink|0.491|0.287;3|Lavender Tint|0.422|0.387;4|Medium Bastard Amber|0.488|0.391;7|Pale Yellow|0.446|0.423;8|Dark Salmon|0.580|0.374;9|Pale Amber Gold|0.479|0.417;10|Medium Yellow|0.492|0.479;13|Straw Tint|0.485|0.428;15|Deep Straw|0.549|0.443;17|Surprise Peach|0.544|0.395;19|Fire|0.665|0.330;20|Medium Amber|0.558|0.424;21|Gold Amber|0.611|0.383;22|Dark Amber|0.643|0.355;24|Scarlet|0.634|0.330;25|Sunset Red|0.620|0.354;26|Bright Red|0.701|0.299;27|Medium Red|0.709|0.286;29|Plasa Red|0.702|0.298;35|Light Pink|0.462|0.370;36|Medium Pink|0.495|0.345;46|Dark Magenta|0.644|0.282;48|Rose Purple|0.454|0.259;49|Medium Purple|0.474|0.197;52|Light Lavender|0.391|0.315;53|Paler Lavender|0.402|0.378;58|Lavender|0.312|0.185;61|Mist Blue|0.377|0.385;63|Pale Blue|0.358|0.376;68|Sky Blue|0.174|0.207;71|Tokyo Blue|0.154|0.035;75|Evening Blue|0.198|0.192;79|Just Blue|0.153|0.139;85|Deeper Blue|0.150|0.095;88|Lime Green|0.429|0.505;89|Moss Green|0.311|0.580;90|Dark Yellow Green|0.196|0.685;100|Spring Yellow|0.479|0.481;101|Yellow|0.508|0.473;102|Light Amber|0.505|0.450;103|Straw|0.458|0.416;104|Deep Amber|0.532|0.451;105|Orange|0.590|0.406;106|Primary Red|0.693|0.305;107|Light Rose|0.508|0.365;108|English Rose|0.515|0.397;109|Light Salmon|0.497|0.371;110|Middle Rose|0.478|0.354;111|Dark Pink|0.522|0.324;113|Magenta|0.662|0.290;115|Peacock Blue|0.198|0.414;116|Medium Blue-Green|0.130|0.400;117|Steel Blue|0.332|0.390;118|Light Blue|0.174|0.309;119|Dark Blue|0.137|0.109;120|Deep Blue|0.147|0.068;121|LEE Green|0.392|0.530;122|Fern Green|0.336|0.549;124|Dark Green|0.212|0.618;126|Mauve|0.463|0.180;127|Smokey Pink|0.530|0.340;128|Bright Pink|0.565|0.256;130|Clear|0.425|0.400;131|Marine Blue|0.268|0.419;132|Medium Blue|0.148|0.195;134|Golden Amber|0.559|0.398;135|Deep Golden Amber|0.649|0.350;136|Pale Lavender|0.412|0.348;137|Special Lavender|0.348|0.300;138|Pale Green|0.419|0.463;139|Primary Green|0.212|0.717;140|Summer Blue|0.277|0.367;141|Bright Blue|0.147|0.267;142|Pale Violet|0.306|0.262;143|Pale Navy Blue|0.241|0.320;144|No Colour Blue|0.237|0.348;147|Apricot|0.534|0.404;148|Bright Rose|0.617|0.302;151|Gold Tint|0.480|0.392;152|Pale Gold|0.472|0.400;153|Pale Salmon|0.473|0.378;154|Pale Rose|0.465|0.393;156|Chocolate|0.497|0.412;157|Pink|0.558|0.348;158|Deep Orange|0.612|0.387;159|No Colour Straw|0.436|0.409;161|Slate Blue|0.250|0.291;162|Bastard Amber|0.458|0.402;164|Flame Red|0.663|0.327;165|Daylight Blue|0.211|0.273;169|Lilac Tint|0.418|0.372;170|Deep Lavender|0.412|0.317;172|Lagoon Blue|0.151|0.332;174|Dark Steel Blue|0.302|0.330;176|Loving Amber|0.520|0.375;179|Chrome Orange|0.560|0.432;180|Dark Lavender|0.283|0.164;181|Congo Blue|0.187|0.058;182|Light Red|0.686|0.311;183|Moonlight Blue|0.150|0.289;184|Cosmetic Peach|0.440|0.402;186|Cosmetic Silver Rose|0.441|0.389;187|Cosmetic Rouge|0.452|0.398;188|Cosmetic Highlight|0.443|0.402;189|Cosmetic Silver Moss|0.437|0.416;191|Cosmetic Aqua Blue|0.411|0.404;192|Flesh Pink|0.527|0.331;194|Surprise Pink|0.364|0.293;195|Zenith Blue|0.154|0.098;196|True Blue|0.255|0.319;197|Alice Blue|0.235|0.225;198|Palace Blue|0.185|0.119;199|Regal Blue|0.204|0.120;200|Double C.T. Blue|0.250|0.256;201|Full C.T. Blue|0.330|0.339;202|Half C.T. Blue|0.372|0.374;203|Quarter C.T. Blue|0.398|0.390;204|Full C.T. Orange|0.510|0.420;205|Half C.T. Orange|0.474|0.417;206|Quarter C.T. Orange|0.450|0.410;207|Full C.T. Orange + .3ND|0.515|0.423;208|Full C.T. Orange + .6ND|0.516|0.419;212|L.C.T.Yellow (Y1)|0.442|0.418;213|White Flame Green|0.410|0.427;218|Eighth C.T. Blue|0.411|0.395;219|LEE Fluorescent Green|0.319|0.426;223|Eighth C.T. Orange|0.440|0.406;226|LEE U.V.|0.426|0.401;230|Super Correction L.C.T. Yellow|0.465|0.417;232|Super Correction W.F. Green|0.502|0.417;236|H.M.I. (to Tungsten)|0.509|0.412;237|C.I.D. (to Tungsten)|0.533|0.389;238|C.S.I. (to Tungsten)|0.495|0.378;241|LEE Fluorescent 5700 Kelvin|0.324|0.396;242|LEE Fluorescent 4300 Kelvin|0.358|0.436;243|LEE Fluorescent 3600 Kelvin|0.381|0.446;244|LEE Plus Green|0.421|0.447;245|Half Plus Green|0.423|0.425;246|Quarter Plus Green|0.424|0.413;247|LEE Minus Green|0.457|0.359;248|Half Minus Green|0.441|0.378;249|Quarter Minus Green|0.433|0.389;278|Eighth Plus Green|0.425|0.406;279|Eighth Minus Green|0.430|0.393;281|Three Quarter C.T. Blue|0.349|0.350;283|One and a Half C.T. Blue|0.287|0.299;285|Three Quarter C.T. Orange|0.498|0.420;286|One and a Half C.T. Orange|0.546|0.417;287|Double C.T. Orange|0.568|0.409;322|Soft Green|0.256|0.472;323|Jade|0.194|0.484;327|Forest Green|0.185|0.585;328|Follies Pink|0.532|0.266;332|Special Rose Pink|0.620|0.268;343|Special Medium Lavender|0.274|0.139;345|Fuchsia Pink|0.395|0.255;352|Glacier Blue|0.217|0.304;353|Lighter Blue|0.250|0.366;354|Special Steel Blue|0.208|0.398;363|Special Medium Blue|0.141|0.095;366|Cornflower|0.280|0.292;441|Full C.T. Straw|0.515|0.419;442|Half C.T. Straw|0.474|0.420;443|Quarter C.T. Straw|0.448|0.412;444|Eighth C.T. Straw|0.435|0.405;500|Double New Colour Blue|0.290|0.296;501|New Colour Blue (Robertson Blue)|0.357|0.356;502|Half New Colour Blue|0.391|0.378;503|Quarter New Colour Blue|0.408|0.390;504|Waterfront Green|0.375|0.410;505|Sally Green|0.439|0.503;506|Marlene|0.469|0.404;507|Madge|0.668|0.331;508|Midnight Maya|0.217|0.106;525|Argent Blue|0.236|0.237;550|ALD Gold|0.529|0.441;599|Nocturnal Blue|0.312|0.336;600|– Arctic White|0.332|0.337;601|– Silver|0.359|0.359;602|– Platinum|0.374|0.368;603|– Moonlight White|0.380|0.373;642|Half Mustard Yellow|0.526|0.471;650|Industry Sodium|0.482|0.440;651|HI Sodium|0.528|0.413;652|Urban Sodium|0.587|0.389;653|LO Sodium|0.582|0.410;700|Perfect Lavender|0.263|0.128;702|Special Pale Lavender|0.403|0.365;703|Cold Lavender|0.390|0.286;704|Lily|0.404|0.322;705|Lily Frost|0.397|0.318;706|King Fals Lavender|0.271|0.168;707|Ultimate Violet|0.237|0.078;708|Cool Lavender|0.370|0.364;709|Electric Lilac|0.355|0.334;710|Spir Special Blue|0.254|0.225;711|Cold Blue|0.319|0.318;712|Bedford Blue|0.263|0.259;713|J.Winter Blue|0.152|0.054;714|Elysian Blue|0.177|0.163;715|Cabana Blue|0.175|0.122;716|Mikkel Blue|0.147|0.073;717|Shanklin Frost|0.323|0.332;718|Half Shanklin Frost|0.367|0.370;719|Colour Wash Blue|0.275|0.273;721|Berry Blue|0.150|0.128;722|Bray Blue|0.136|0.132;723|Virgin Blue|0.192|0.171;724|Ocean Blue|0.251|0.339;725|Old Steel Blue|0.336|0.382;727|QFD Blue|0.099|0.292;728|Steel Green|0.358|0.402;729|Scuba Blue|0.098|0.347;730|Liberty Green|0.379|0.416;731|Dirty Ice|0.396|0.420;733|Damp Squib|0.416|0.424;735|Velvet Green|0.111|0.621;736|Twickenham Green|0.187|0.743;738|JAS Green|0.367|0.572;740|Aurora Borealis Green|0.354|0.625;741|Mustard Yellow|0.524|0.475;742|Bram Brown|0.516|0.423;744|Dirty White|0.507|0.423;746|Brown|0.563|0.148;747|Easy White|0.497|0.396;748|Seedy Pink|0.514|0.336;749|Hampshire Rose|0.455|0.393;763|Wheat|0.451|0.418;764|Sun Colour Straw|0.465|0.426;765|LEE Yellow|0.478|0.440;767|Oklahoma Yellow|0.525|0.464;768|Egg Yolk Yellow|0.557|0.438;773|Cardbox Amber|0.503|0.400;774|Soft Amber Key 1|0.474|0.403;775|Soft Amber Key 2|0.509|0.403;776|Nectarine|0.521|0.401;777|Rust|0.608|0.389;778|Millennium Gold|0.628|0.369;779|Bastard Pink|0.582|0.369;780|AS Golden Amber|0.636|0.363;787|Marius Red|0.719|0.281;789|Blood Red|0.677|0.315;790|Moroccan Pink|0.492|0.386;791|Moroccan Frost|0.492|0.386;793|Vanity Fair|0.591|0.258;794|Pretty n Pink|0.473|0.340;795|Magical Magenta|0.509|0.234;797|Deep Purple|0.407|0.148;798|Chrysalis Pink|0.302|0.122;799|Special KH Lavender|0.185|0.055'.split(';').map(function(s){ var a = s.split('|'); return { n: +a[0], nm: a[1], x: +a[2], y: +a[3] }; });
  function xyz(x, y, Y){ return [x / y * Y, Y, (1 - x - y) / y * Y]; }
  function inv3(m){ var a = m[0][0], b = m[0][1], c = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2], g = m[2][0], h = m[2][1], i = m[2][2], D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
    return [[(e * i - f * h) / D, (c * h - b * i) / D, (b * f - c * e) / D], [(f * g - d * i) / D, (a * i - c * g) / D, (c * d - a * f) / D], [(d * h - e * g) / D, (b * g - a * h) / D, (a * e - b * d) / D]]; }
  function mv(m, v){ return [0, 1, 2].map(function(i){ return m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]; }); }
  // émetteurs : [x, y, Y relatif à pleine puissance]
  var EM = {
    gen: { n: 'Génériques (sRGB, blanc 6500 K, lime type)', R: [.64, .33, .2126], G: [.30, .60, .7152], B: [.15, .06, .0722], W: [.3127, .329, 1], L: [.3506, .5064, 1] },
    ledbeam: { n: 'Robe LEDBeam 350 (GDTF, RGBW)', R: [.700046, .29907, .262], G: [.171281, .707663, .4915], B: [.157639, .02369, .1175], W: [.289617, .28085, .6293] },
    quad: { n: 'COLORado 3 Quad Zoom (GDTF, RGB + Lime)', R: [.64, .33, .2127], G: [.3001, .60, .7152], B: [.15, .06, .0722], L: [.3506, .5064, 1] } };
  function solve3(E3, t){ var M = E3.map(function(e){ return xyz(e[0], e[1], e[2]); }), Mi = inv3([[M[0][0], M[1][0], M[2][0]], [M[0][1], M[1][1], M[2][1]], [M[0][2], M[1][2], M[2][2]]]); return mv(Mi, t); }
  // mélange de même chromaticité : sommets de l'ensemble des solutions positives, on garde celui qui utilise le plus le 4e émetteur (blanc ou lime)
  function mix(x, y, E, extra){ var t = xyz(x, y, 1), K = ['R', 'G', 'B'].concat(extra && E[extra] ? [extra] : []), best = null;
    var tri = K.length === 3 ? [[0, 1, 2]] : [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
    tri.forEach(function(tr){ var a = solve3(tr.map(function(i){ return E[K[i]]; }), t); if (a.some(function(v){ return v < -1e-2; })) return; var v = [0, 0, 0, 0].slice(0, K.length); tr.forEach(function(i, n){ v[i] = Math.max(0, a[n]); });
      var mx = Math.max.apply(null, v) || 1; v = v.map(function(q){ return q / mx; }); var sc = K.length === 4 ? v[3] : 0; if (!best || sc > best.sc + 1e-9) best = { v: v, sc: sc }; });
    if (best) return { v: best.v, out: false };
    var a = solve3([E.R, E.G, E.B], t).map(function(v){ return Math.max(0, v); }); if (K.length === 4) a.push(0); var m = Math.max.apply(null, a) || 1; return { v: a.map(function(v){ return v / m; }), out: true }; }
  function srgb(x, y){ var X = xyz(x, y, 1), l = [3.2406 * X[0] - 1.5372 * X[1] - .4986 * X[2], -.9689 * X[0] + 1.8758 * X[1] + .0415 * X[2], .0557 * X[0] - .204 * X[1] + 1.057 * X[2]].map(function(v){ return Math.max(0, v); }), m = Math.max.apply(null, l) || 1;
    return '#' + l.map(function(v){ v /= m; v = v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055; return ('0' + Math.round(v * 255).toString(16)).slice(-2); }).join(''); }
  function planck(T){ var x = T <= 4000 ? -.2661239e9 / (T * T * T) - .2343589e6 / (T * T) + .8776956e3 / T + .17991 : -3.0258469e9 / (T * T * T) + 2.1070379e6 / (T * T) + .2226347e3 / T + .24039;
    var y = T <= 2222 ? -1.1063814 * x * x * x - 1.3481102 * x * x + 2.18555832 * x - .20219683 : T <= 4000 ? -.9549476 * x * x * x - 1.37418593 * x * x + 2.09137015 * x - .16748867 : 3.081758 * x * x * x - 5.8733867 * x * x + 3.75112997 * x - .37001483; return [x, y]; }
  function uv(x, y){ var d = -2 * x + 12 * y + 3; return [4 * x / d, 6 * y / d]; }
  function cct(x, y){ var n = (x - .332) / (.1858 - y), c = 449 * n * n * n + 3525 * n * n + 6823.3 * n + 5520.33; if (!(c >= 1667 && c <= 25000)) return null;
    var p = planck(c), a = uv(x, y), b = uv(p[0], p[1]), duv = Math.hypot(a[0] - b[0], a[1] - b[1]); return duv < .012 ? Math.round(c / 10) * 10 : null; }

  /* ════════ fenêtre ════════ */
  var CSS = '.ot-ov{position:fixed;inset:0;z-index:9000;background:rgba(20,14,4,.45);display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.ot-box{background:var(--bg,#FBF7EE);color:var(--ink,#1C1408);width:min(1100px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden}'
    + '.ot-hd{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #D8CBA8;flex-wrap:wrap}.ot-hd b{margin-right:6px}.ot-hd .ot-x{margin-left:auto}'
    + '.ot-tabs{display:flex;gap:4px;flex-wrap:wrap}.ot-tabs button,.ot-bt{font:inherit;font-size:13px;padding:5px 9px;border:1px solid #C8B888;background:transparent;color:inherit;border-radius:6px;cursor:pointer}.ot-tabs button[aria-selected=true]{background:#1C1408;color:#FBF7EE;border-color:#1C1408}'
    + '.ot-bd{overflow:auto;padding:10px 12px;font-size:13px}.ot-bd table{border-collapse:collapse;width:100%;margin:6px 0}.ot-bd th,.ot-bd td{border-bottom:1px solid #E2D6B8;padding:4px 6px;text-align:left;vertical-align:top}.ot-bd th{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.75}'
    + '.ot-bd input,.ot-bd select{font:inherit;font-size:13px;padding:3px 5px;border:1px solid #C8B888;border-radius:5px;background:#fff;color:#1C1408;max-width:100%}.ot-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:6px 0}'
    + '.ot-note{font-size:12px;opacity:.8;margin:6px 0}.ot-warn{color:#B3261E;font-weight:600}.ot-ok{color:#1A6B1A;font-weight:600}.ot-bar{height:8px;background:#E8DFC8;border-radius:4px;overflow:hidden;min-width:80px}.ot-bar i{display:block;height:100%;background:#1A6B1A}.ot-bar i.w{background:#C77700}.ot-bar i.k{background:#B3261E}'
    + '.ot-ph{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ot-ph>div{border:1px solid #D8CBA8;border-radius:8px;padding:8px}.ot-ph big{font-size:22px;font-weight:700;display:block}'
    + '.ot-sw{display:inline-block;width:22px;height:16px;border-radius:3px;border:1px solid rgba(0,0,0,.3);vertical-align:middle}.ot-mono{font-family:DM Mono,ui-monospace,monospace}'
    + '.ot-lbls{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px}.ot-lb{border:1px dashed #9B8560;border-radius:6px;padding:6px;display:flex;gap:6px;align-items:center;break-inside:avoid;background:#fff;color:#000}.ot-lb svg{width:64px;height:64px;flex:none}.ot-lb b{font-size:20px;display:block}.ot-lb small{display:block;font-size:10.5px;line-height:1.3}'
    + '.ot-dip{display:inline-flex;gap:3px;padding:4px;background:#B3261E;border-radius:4px}.ot-dip span{width:14px;height:30px;background:#fff;border-radius:2px;position:relative;font-size:8px;text-align:center;color:#000}.ot-dip span i{position:absolute;left:2px;right:2px;height:11px;background:#1C1408;border-radius:1px}.ot-dip span.on i{top:2px}.ot-dip span.off i{bottom:2px}'
    + '.ot-dipx{display:inline-flex;gap:4px;padding:10px 10px 6px;background:#B3261E;border-radius:6px;margin:8px 0;flex-wrap:wrap}.ot-sw10{position:relative;width:30px;height:96px;border:0;border-radius:4px;background:#fff;cursor:pointer;padding:0;font:inherit;color:#1C1408}.ot-sw10 i{position:absolute;left:5px;right:5px;height:28px;top:46px;background:#1C1408;border-radius:3px;transition:top .1s}.ot-sw10.on i{top:14px;background:#1A6B1A}.ot-sw10 .ot-on{position:absolute;top:3px;left:0;right:0;font-size:8px;opacity:.6}.ot-sw10 b{position:absolute;bottom:10px;left:0;right:0;font-size:12px}.ot-sw10 small{position:absolute;bottom:1px;left:0;right:0;font-size:8px;opacity:.7}.ot-sw10:focus-visible{outline:3px solid #F3D77A}.ot-sw10.ot-no{animation:otno .4s}@keyframes otno{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}'
    + '@media (max-width:640px){.ot-ph{grid-template-columns:1fr}.ot-ov{padding:0}.ot-box{border-radius:0;height:100%}}'
    + '@media print{body.ot-printing>*:not(.ot-print){display:none!important}.ot-print{display:block!important;color:#000;font:12px system-ui,sans-serif}.ot-print table{border-collapse:collapse;width:100%}.ot-print th,.ot-print td{border-bottom:1px solid #999;padding:3px 5px;text-align:left}.ot-print .ot-bar,.ot-print .noprint{display:none}}'
    + '.ot-print{display:none}';
  var st = el('style', null, document.head); st.textContent = CSS;
  function printHTML(title, html){ var d = el('div', { 'class': 'ot-print' }, document.body); d.innerHTML = '<h2>' + esc(title) + '</h2>' + html + '<p style="font-size:10px">' + esc((JJ ? 'Jack Jack' : 'Toï Toï') + ' · ' + new Date().toLocaleString('fr-FR')) + '</p>';
    document.body.classList.add('ot-printing'); var done = function(){ document.body.classList.remove('ot-printing'); d.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(function(){ window.print(); setTimeout(done, 1500); }, 60); }

  var TABS = [['ph', '⚡ Phases', 1], ['net', '🌐 Réseau', 1], ['lbl', '🏷 Étiquettes', 1], ['beam', '🔦 Faisceau'], ['dip', '⚙ Dip switch'], ['gel', '🎨 Gélatines']];
  var OV = null, BODY = null, CUR = ls('ot-tab') || 'ph';
  function open(tab){ if (OV) OV.remove(); var tabs = TABS.filter(function(t){ return !t[2] || !VIS(); }); if (!tabs.some(function(t){ return t[0] === (tab || CUR); })) tab = tabs[0][0];
    OV = el('div', { 'class': 'ot-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Outils' }, document.body); var bx = el('div', { 'class': 'ot-box' }, OV), hd = el('div', { 'class': 'ot-hd' }, bx);
    el('b', null, hd, 'Outils'); var tb = el('div', { 'class': 'ot-tabs', role: 'tablist' }, hd);
    tabs.forEach(function(t){ var b = el('button', { type: 'button', role: 'tab', 'data-t': t[0] }, tb, t[1]); b.onclick = function(){ show(t[0]); }; });
    var x = el('button', { type: 'button', 'class': 'ot-bt ot-x', 'aria-label': 'Fermer' }, hd, '✕'); x.onclick = close;
    BODY = el('div', { 'class': 'ot-bd' }, bx);
    OV.addEventListener('click', function(e){ if (e.target === OV) close(); }); document.addEventListener('keydown', esck);
    show(tab || CUR); }
  function esck(e){ if (e.key === 'Escape') close(); }
  function close(){ if (OV) OV.remove(); OV = null; document.removeEventListener('keydown', esck); }
  function show(t){ CUR = t; ls('ot-tab', t); Array.prototype.forEach.call(OV.querySelectorAll('.ot-tabs button'), function(b){ var on = b.getAttribute('data-t') === t, tb = b.parentNode; b.setAttribute('aria-selected', on ? 'true' : 'false'); if (on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft = b.offsetLeft - tb.offsetLeft - 40; });
    BODY.innerHTML = ''; try { R[t](BODY); } catch(e){ BODY.textContent = 'Erreur : ' + e.message; } }
  function btns(p, list){ var r = el('div', { 'class': 'ot-row noprint' }, p); list.forEach(function(b){ var x = el('button', { type: 'button', 'class': 'ot-bt' }, r, b[0]); x.onclick = b[1]; }); return r; }
  var R = {};

  /* ── ⚡ phases ── */
  // puissance : fiche ou Inspecteur, sinon valeur saisie par type dans l'onglet Phases
  function wattsOf(f){ var w = window.ELEC_W ? ELEC_W(f) : 0; return w || +(lj('ot-pw', {})[f.t]) || 0; }
  function units(){ var U = [], W = wattsOf, isG = window.ELEC_ISG || function(it){ return it.uni === 'G'; }, PW = window.ELEC_POWERED || function(it){ return !!T[it.t] && !T[it.t].deco; };
    var sol = solItems().filter(PW);
    if (window.ELEC_SOLVE){ var S = ELEC_SOLVE(sol); S.arr.forEach(function(l){ l.w = l.its.reduce(function(q, x){ return q + (x.w || wattsOf(x.it)); }, 0); if (l.its.length) U.push({ id: 'S' + l.id, lbl: (l.k === 'direct' ? 'Direct ' + (l.dn || '16 A') : 'Gradué ' + l.n) + ' · ' + l.at.map(function(b){ return b.lbl; }).join(' / '), w: l.w, n: l.its.length, z: 'Sol' }); });
      S.out.filter(function(o){ return !o.l; }).forEach(function(o, i){ U.push({ id: 'Sx' + i, lbl: tn(o.it.t) + ' (sans ligne)', w: o.w, n: 1, z: 'Sol' }); }); }
    else { var g = {}; sol.forEach(function(it){ var k = (isG(it) ? 'grad' : 'dir') + '|' + (it.ln || ''); g[k] = g[k] || { id: 'S' + k, lbl: (isG(it) ? 'Gradués' : 'Directs') + ' sol' + (it.ln ? ' · ' + it.ln : ''), w: 0, n: 0, z: 'Sol' }; g[k].w += W(it); g[k].n++; }); for (var k in g) U.push(g[k]); }
    var gr = {}; F.forEach(function(f){ if (f.v !== 'grill' || !PW(f)) return; var k = pont(f.pos) + '|' + (isG(f) ? 'g' : 'd');
      gr[k] = gr[k] || { id: 'G' + k, lbl: 'Grill ' + k.split('|')[0] + (isG(f) ? ' · gradués' : ' · directs'), w: 0, n: 0, z: 'Grill' }; gr[k].w += W(f); gr[k].n++; });
    for (var q in gr) U.push(gr[q]); return U; }
  // gradateurs de la salle (ELEC_SOL.racks) : charge par phase ; circuits 1, 4, 7… sur une rangée de disjoncteurs, 2, 5, 8… et 3, 6, 9… sur les deux autres → une phase par rangée (déduit)
  function racks(){ var ES = window.ELEC_SOL || {}, add = function(n, w, d){ RK2.forEach(function(r){ if (!r.d === !d && n >= r.from && n <= r.to){ r.w[(n - r.from) % 3] += w; if (!w) r.unk.push(n); } }); };
    var RK2 = (ES.racks || []).concat((ES.dirs || []).slice(0, 1)).map(function(r){ var d = !r.id; return { id: r.id || 'Directs', d: d, q: r.q, a: r.a, from: r.from, to: r.to, w: [0, 0, 0], unk: [] }; });   // directs : premier groupe seulement, les autres vont surtout au grill (prises non relevées)
    fixtures().forEach(function(x){ if (x.v === 'grill' && x.ad && x.ad.g && +x.ad.c) add(+x.ad.c, wattsOf(x.f)); });
    if (window.ELEC_SOLVE) ELEC_SOLVE(solItems()).arr.forEach(function(l){ if (l.k === 'grad') l.its.forEach(function(o){ add(l.n, o.w || wattsOf(o.it)); }); else if (l.br) l.its.forEach(function(o){ add(l.br.n, o.w || wattsOf(o.it), true); }); });
    return RK2; }
  function phases(U){ var man = lj('ot-ph:' + KEY(), {}), P = { L1: 0, L2: 0, L3: 0 };
    U.forEach(function(u){ if (man[u.id]) { u.ph = man[u.id]; u.man = 1; P[u.ph] += u.w; } });
    U.filter(function(u){ return !u.ph; }).sort(function(a, b){ return b.w - a.w; }).forEach(function(u){ var best = ['L1', 'L2', 'L3'].sort(function(a, b){ return P[a] - P[b]; })[0]; u.ph = best; P[best] += u.w; });
    return P; }
  R.ph = function(p){ var U = units(), P = phases(U), A = +ls('ot-phA') || 0, tot = U.reduce(function(s, u){ return s + u.w; }, 0);
    var mx = Math.max(P.L1, P.L2, P.L3), mn = Math.min(P.L1, P.L2, P.L3), deq = mx ? Math.round((mx - mn) / mx * 100) : 0;
    var r = el('div', { 'class': 'ot-row' }, p); el('label', null, r, 'Calibre général par phase (A)'); var ia = el('input', { type: 'number', min: 6, max: 400, step: 1, value: A || null, placeholder: 'A', style: 'width:70px' }, r); ia.onchange = function(){ ls('ot-phA', +ia.value > 0 ? String(Math.max(6, +ia.value)) : null); show('ph'); };
    var rs = el('button', { type: 'button', 'class': 'ot-bt' }, r, 'Répartition automatique'); rs.onclick = function(){ ls('ot-ph:' + KEY(), null); show('ph'); };
    var g = el('div', { 'class': 'ot-ph' }, p);
    ['L1', 'L2', 'L3'].forEach(function(k){ var a = P[k] / V, pc = A ? Math.round(a / A * 100) : 0, c = el('div', null, g); c.innerHTML = '<b>' + k + '</b><big>' + nf(a) + ' A</big>' + Math.round(P[k]) + ' W' + (A ? ' · ' + pc + ' % de ' + A + ' A' : ' · calibre à saisir') + '<br><small>disjoncteur conseillé (marge 80 %) : ' + ([10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 400].filter(function(c){ return c * 0.8 >= a; })[0] || '> 400') + ' A</small><div class="ot-bar"><i class="' + (pc > 100 ? 'k' : pc > 80 ? 'w' : '') + '" style="width:' + Math.min(100, pc) + '%"></i></div>' + (pc > 100 ? '<div class="ot-warn">⚠ phase en surcharge</div>' : pc > 80 ? '<div class="ot-warn">⚠ au-dessus de la marge de 80 %</div>' : ''); });
    el('p', { 'class': deq > 20 ? 'ot-warn' : 'ot-ok' }, p, 'Total ' + nf(tot / 1000, 2) + ' kW (' + nf(tot / V / 3) + ' A par phase en moyenne) · déséquilibre ' + deq + ' %' + (deq > 20 ? ' : ⚠ au-dessus de 20 %, déplacer une ligne' : ' : équilibré'));
    var unk = {}; fixtures().forEach(function(x){ if ((!window.ELEC_POWERED || ELEC_POWERED(x.f)) && !(window.ELEC_W && ELEC_W(x.f))) unk[x.t] = (unk[x.t] || 0) + 1; });
    if (Object.keys(unk).length){ var pw = lj('ot-pw', {}), nu = Object.keys(unk).reduce(function(q, t){ return q + (pw[t] ? 0 : unk[t]); }, 0), ru = el('div', { 'class': 'ot-row' }, p); el('span', { 'class': nu ? 'ot-warn' : '' }, ru, nu ? '⚠ ' + nu + ' projecteurs sans puissance connue ne sont pas comptés. Watts par projecteur :' : 'Puissances saisies (W par projecteur) :');
      Object.keys(unk).forEach(function(t){ var lb = el('label', null, ru, unk[t] + ' × ' + tn(t) + ' '), iw = el('input', { type: 'number', min: 0, max: 5000, value: pw[t] || null, placeholder: 'W', style: 'width:70px' }, lb); iw.onchange = function(){ var m = lj('ot-pw', {}); if (+iw.value > 0) m[t] = +iw.value; else delete m[t]; ls('ot-pw', JSON.stringify(m)); show('ph'); }; }); }
    var i1 = P.L1 / V, i2 = P.L2 / V, i3 = P.L3 / V, iN = Math.sqrt(Math.max(0, i1 * i1 + i2 * i2 + i3 * i3 - i1 * i2 - i2 * i3 - i1 * i3)), hi = Math.max(i1, i2, i3);
    el('p', null, p, 'Neutre : ' + nf(iN) + ' A calculés sur le déséquilibre. Avec des gradateurs et des alimentations LED (harmoniques), il peut atteindre ou dépasser le courant d\'une phase (jusqu\'à ' + nf(hi * 1.73) + ' A dans le pire cas théorique) : ne pas sous-dimensionner le neutre.');
    var RK = racks(), rkt = ''; if (RK.length){ var tk = el('table', { 'class': 'ot-rk' }, p); tk.innerHTML = '<thead><tr><th>Départ</th><th>Phase A</th><th>Phase B</th><th>Phase C</th></tr></thead><tbody>' + RK.map(function(r){ return '<tr><td><b>' + r.id + '</b> · ' + (r.d ? r.from + 'D3 à ' + r.to + 'D3' : 'circuits ' + r.from + ' à ' + r.to) + '<br><small>' + r.q + ' · ' + r.a + ' A par phase · 30 mA</small></td>' + r.w.map(function(w){ var a = w / V, pc = Math.round(a / r.a * 100); return '<td' + (pc > 80 ? ' class="ot-warn"' : '') + '>' + nf(a) + ' A · ' + pc + ' %' + (pc > 100 ? ' ⚠' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>'; rkt = tk.outerHTML;
      var uk = [].concat.apply([], RK.map(function(r){ return r.d ? [] : r.unk; })).filter(function(n, i, a){ return a.indexOf(n) === i; }).sort(function(a, b){ return a - b; });
      el('p', null, p, 'À pleine puissance.' + (uk.length ? ' Puissance manquante sur les circuits ' + uk.join(', ') + '.' : '') + ' Phases supposées : une par rangée de disjoncteurs sur les gradateurs, une prise sur trois pour les directs. À vérifier au tableau.'); }
    var t = el('table', null, p); t.innerHTML = '<thead><tr><th>Ligne</th><th>Proj.</th><th>Charge</th><th>Phase</th></tr></thead>'; var tb = el('tbody', null, t);
    U.sort(function(a, b){ return a.z.localeCompare(b.z) || a.lbl.localeCompare(b.lbl); }).forEach(function(u){ var tr = el('tr', null, tb); el('td', null, tr, u.lbl); el('td', null, tr, String(u.n)); el('td', null, tr, Math.round(u.w) + ' W · ' + nf(u.w / V) + ' A');
      var td = el('td', null, tr), s = el('select', { 'aria-label': 'Phase de ' + u.lbl }, td); ['L1', 'L2', 'L3'].forEach(function(k){ var o = el('option', { value: k }, s, k + (u.man ? '' : ' (auto)')); if (u.ph === k){ o.selected = true; o.setAttribute('selected', ''); } });
      s.onchange = function(){ var m = lj('ot-ph:' + KEY(), {}); m[u.id] = s.value; ls('ot-ph:' + KEY(), JSON.stringify(m)); show('ph'); }; });
    el('p', { 'class': 'ot-note' }, p, 'Puissances : fiches fabricant ou puissance saisie dans l\'Inspecteur ; lignes du sol d\'après la répartition ⚡ Élec, grill regroupé par perche. 230 V par phase. Le câblage réel des gradateurs sur les phases est à vérifier sur place.');
    btns(p, [['⬇ CSV', function(){ dl('phases-' + SITE + '.csv', csv([['ligne', 'zone', 'projecteurs', 'watts', 'ampères', 'phase']].concat(U.map(function(u){ return [u.lbl, u.z, u.n, Math.round(u.w), nf(u.w / V), u.ph]; })))); }],
      ['🔗 Lien de cette feuille', function(){ OUTILS.share('Bilan de puissance par phase', [{ r: [['phase', 'ampères', 'watts'].concat(A ? ['% de ' + A + ' A'] : [])].concat(['L1', 'L2', 'L3'].map(function(k){ return [k, nf(P[k] / V), Math.round(P[k])].concat(A ? [Math.round(P[k] / V / A * 100)] : []); })) }, { h: 'Lignes', r: [['ligne', 'projecteurs', 'watts', 'ampères', 'phase']].concat(U.map(function(u){ return [u.lbl, u.n, Math.round(u.w), nf(u.w / V), u.ph]; })) }]); }],
      ['🖨 Imprimer / PDF', function(){ printHTML('Bilan de puissance par phase', g.outerHTML + Array.prototype.map.call(p.querySelectorAll('p:not(.ot-note)'), function(q){ return '<p>' + esc(q.textContent) + '</p>'; }).join('') + rkt + t.outerHTML.replace(/<select[\s\S]*?<\/select>/g, function(m){ var v = /selected[^>]*>([^<]+)/.exec(m); return v ? v[1].replace(' (auto)', '') : ''; })); }]]); };

  /* ── 🌐 réseau ── */
  // node du Jack Jack, relevé sur photos du rack le 23/12/2026 (étiquettes et câbles branchés) : sortie, univers, où ça va
  var NODE = !JJ ? null : [['sortie', 'univers', 'destination']].concat([1, 2, 3, 4, 5].map(function(n){ return [n, 'U' + n, 'grill, par la baie RJ45 (port ' + (n + 6) + ' probable)']; }),
    [[6, 'U6', 'splitter sol lointain, 6 sorties (1 et 2 branchées) → prises DMX 02 jardin lointain et DMX 05 cour lointain'], [7, 'U7', 'splitter sol face, 6 sorties (1 et 2 branchées) → prises DMX 01 jardin face et DMX 06 cour face'], [8, 'U8', 'guest seulement : prise DMX 03 ou 04, cour lointain'], [9, 'U8', 'guest seulement : prise DMX 03 ou 04, cour lointain'], [10, 'U9', 'gradateurs, baie RJ45 port 20 ou 21 (AG1 circuits 1 à 24, AG2 circuits 25 à 48)'], [11, 'U9', 'gradateurs, baie RJ45 port 20 ou 21 (AG1 circuits 1 à 24, AG2 circuits 25 à 48)'], [12, '—', 'libre']]);
  R.net = function(p){ var L = fixtures(), off = ls('ot-anoff'); off = off == null ? -1 : +off; var by = {};
    L.forEach(function(x){ if (x.ad && !x.ad.g) (by[x.ad.u] = by[x.ad.u] || []).push(x); });
    var r = el('div', { 'class': 'ot-row' }, p); el('label', null, r, 'Univers Art-Net ='); var so = el('select', null, r); [[-1, 'univers console − 1 (grandMA, MagicQ)'], [0, 'univers console']].forEach(function(o){ var e = el('option', { value: o[0] }, so, o[1]); if (o[0] === off) e.selected = true; }); so.onchange = function(){ ls('ot-anoff', so.value); show('net'); };
    var t = el('table', null, p); t.innerHTML = '<thead><tr><th>Univers</th><th>Art-Net (net.sub.uni)</th><th>sACN</th><th>Projecteurs</th><th>Canaux</th><th>Contrôle</th></tr></thead>'; var tb = el('tbody', null, t), rows = [['univers', 'description', 'art-net', 'sacn', 'projecteurs', 'canaux', 'contrôle']];
    Object.keys(by).map(Number).sort(function(a, b){ return a - b; }).forEach(function(u){ var xs = by[u].sort(function(a, b){ return a.ad.a - b.ad.a; }), pa = Math.max(0, u + off), used = 0, last = 0, pb = [];
      xs.forEach(function(x, i){ var e = x.ad.a + Math.max(1, x.fp) - 1; used += x.fp; if (e > 512) pb.push(tn(x.t) + ' ' + u + '.' + x.ad.a + ' dépasse 512');
        var nx = xs[i + 1]; if (nx && x.fp && nx.ad.a <= e && !(nx.ad.a === x.ad.a && nx.t === x.t)) pb.push('chevauchement ' + u + '.' + x.ad.a + ' (' + tn(x.t) + ', ' + x.fp + ' ch) / ' + u + '.' + nx.ad.a); last = Math.max(last, e); });
      var dup = {}; xs.forEach(function(x){ var k = x.ad.a + '|' + x.t; dup[k] = (dup[k] || 0) + 1; }); var nd = Object.keys(dup).filter(function(k){ return dup[k] > 1; }).length;
      var an = (pa >> 8 & 127) + '.' + (pa >> 4 & 15) + '.' + (pa & 15), d = (window.UC && UC[u] && UC[u].d) || '', tr = el('tr', null, tb);
      el('td', null, tr).innerHTML = '<b>U' + u + '</b><br><small>' + esc(d) + '</small>'; el('td', { 'class': 'ot-mono' }, tr, an + '  (port ' + pa + ')'); el('td', { 'class': 'ot-mono' }, tr, String(u));
      el('td', null, tr, xs.length + (nd ? ' (' + nd + ' adresse' + (nd > 1 ? 's' : '') + ' partagée' + (nd > 1 ? 's' : '') + ')' : '')); el('td', null, tr, used + ' / 512 · jusqu\'à ' + last);
      el('td', { 'class': pb.length ? 'ot-warn' : 'ot-ok' }, tr, pb.length ? '⚠ ' + pb.join(' · ') : 'OK');
      rows.push(['U' + u, d, an, u, xs.length, used, pb.join(' | ') || 'OK']); });
    var ng = L.filter(function(x){ return x.ad && x.ad.g; }).length, np = L.filter(function(x){ return !x.ad && x.t !== 'ext'; }).length;
    el('p', { 'class': 'ot-note' }, p, ng + ' projecteurs sur gradateurs (circuits)' + (np ? ' · ' + np + ' sans adresse' : '') + '. Adresses identiques sur un même type = projecteurs couplés (même canal), pas une erreur.');
    if (NODE){ el('h3', null, p, 'Node DMX · Netron 12 sorties'); var tn2 = el('table', null, p); NODE.forEach(function(r, i){ var tr = el('tr', null, tn2); r.forEach(function(c){ el(i ? 'td' : 'th', null, tr, String(c)); }); });
      el('p', { 'class': 'ot-note' }, p, 'Relevé sur photos du rack (décembre 2026). Baie RJ45 : 23 = éclairage salle. Prises DMX murales : XLR 5 + RJ45. Boîtier jardin face : ETH 01 à 04, MIC 01 à 04, MOD 05 et 06, VID 01. Boîtier jardin lointain : ETH 05 à 08, MIC 07 à 10, MOD 11 et 12, VID 02.'); }
    // adresses IP : sur cet appareil seulement
    el('h3', null, p, 'Adresses IP'); var ips = lj('ot-ip:' + (JJ ? 'jj' : 'tt'), [['Console', '', '255.0.0.0'], ['Pont régie (Mac / PC)', '', '255.0.0.0'], ['Node Art-Net 1', '', '255.0.0.0']]);
    var ti = el('table', null, p); ti.innerHTML = '<thead><tr><th>Appareil</th><th>IP</th><th>Masque</th><th class="noprint"></th></tr></thead>'; var tbi = el('tbody', null, ti);
    function saveIp(){ ls('ot-ip:' + (JJ ? 'jj' : 'tt'), JSON.stringify(ips)); }
    ips.forEach(function(row, i){ var tr = el('tr', null, tbi); [0, 1, 2].forEach(function(j){ var td = el('td', null, tr), inp = el('input', { value: row[j], placeholder: ['Appareil', 'ex. 2.0.0.10', '255.0.0.0'][j], 'aria-label': ['Appareil', 'IP', 'Masque'][j] }, td); inp.onchange = function(){ row[j] = inp.value.trim(); saveIp(); }; });
      var x = el('button', { type: 'button', 'class': 'ot-bt noprint', 'aria-label': 'Supprimer' }, el('td', null, tr), '✕'); x.onclick = function(){ ips.splice(i, 1); saveIp(); show('net'); }; });
    btns(p, [['+ Appareil', function(){ ips.push(['', '', '255.0.0.0']); saveIp(); show('net'); }],
      ['⬇ CSV', function(){ dl('reseau-' + SITE + '.csv', csv(rows.concat(NODE ? [[]].concat(NODE) : [], [[]], [['appareil', 'ip', 'masque']], ips))); }],
      ['🔗 Lien de cette feuille', function(){ OUTILS.share('Feuille réseau', [{ r: rows }].concat(NODE ? [{ h: 'Node DMX', r: NODE }] : [], [{ h: 'Adresses IP', r: [['appareil', 'ip', 'masque']].concat(ips) }])); }],
      ['🖨 Imprimer / PDF', function(){ printHTML('Feuille réseau', t.outerHTML + (NODE ? '<h3>Node DMX</h3>' + tn2.outerHTML : '') + '<h3>Adresses IP</h3><table><tr><th>Appareil</th><th>IP</th><th>Masque</th></tr>' + ips.map(function(r){ return '<tr><td>' + r.map(esc).join('</td><td>') + '</td></tr>'; }).join('') + '</table>'); }]]);
    el('p', { 'class': 'ot-note' }, p, 'Les IP restent sur cet appareil (pas dans le plan partagé), sauf si tu envoies le lien de cette feuille. Art-Net : réseau 2.x.x.x ou 10.x.x.x, masque 255.0.0.0.'); };

  /* ── 🏷 étiquettes ── */
  function loadQR(){ return new Promise(function(ok){ if (window.qrcode) return ok(); var src = (($('script[src*="outils.js"]') || {}).src || 'outils.js').replace(/outils\.js[^/]*$/, 'qr.js'); var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }); }
  function qr(txt){ if (!window.qrcode) return ''; try { var q = qrcode(0, 'M'); q.addData(txt, 'Byte'); q.make(); return q.createSvgTag({ cellSize: 2, margin: 1, scalable: true }); } catch(e){ return ''; } }
  // R.lbl : feuilles.js (formats de planches et rouleaux)

  /* ── 🔦 faisceau ── */
  R.beam = function(p){ var types = Object.keys(T).filter(function(t){ return beamOf(t); }), z = lj('ot-zoom', {}), cur = ls('ot-bt') || 'ledbeam'; if (types.indexOf(cur) < 0) cur = types[0];
    var b = beamOf(cur), ang = z[cur] > 0 ? z[cur] : (b.f[0] + b.f[1]) / 2, d = +ls('ot-bd') || 6;
    var r = el('div', { 'class': 'ot-row' }, p), s = el('select', { 'aria-label': 'Projecteur' }, r); types.forEach(function(t){ var o = el('option', { value: t }, s, tn(t)); if (t === cur) o.selected = true; }); s.onchange = function(){ ls('ot-bt', s.value); show('beam'); };
    el('label', null, r, 'Angle de champ'); var ia = el('input', { type: 'range', min: b.f[0], max: b.f[1], step: .1, value: ang, disabled: b.f[0] === b.f[1] ? '' : null, style: 'width:140px' }, r); var la = el('b', null, r);
    el('label', null, r, 'Distance (m)'); var id = el('input', { type: 'number', min: .5, max: 60, step: .1, value: d, style: 'width:70px' }, r);
    var out = el('div', { 'class': 'ot-ph' }, p);
    function upd(){ ang = +ia.value; d = Math.max(.5, +id.value || 6); la.textContent = nf(ang) + '°'; var o = calc(b, ang, d);
      out.innerHTML = '<div><b>Diamètre</b><big>' + nf(o.dia, 2) + ' m</big>surface ' + nf(o.A) + ' m²</div><div><b>Éclairement ' + (o.kind || '') + '</b><big>' + (o.lux ? Math.round(o.lux).toLocaleString('fr-FR') + ' lx' : '—') + '</big>' + (o.lux ? '' : 'flux inconnu pour ce projecteur') + '</div><div><b>Source</b>' + esc(b.s) + (b.ap ? '<br><span class="ot-warn">approximatif</span>' : '') + '<br>angle ' + nf(b.f[0]) + (b.f[1] !== b.f[0] ? '–' + nf(b.f[1]) : '') + '°</div>'; }
    ia.oninput = upd; ia.onchange = function(){ z[cur] = +ia.value; ls('ot-zoom', JSON.stringify(z)); }; id.onchange = function(){ ls('ot-bd', String(+id.value || 6)); upd(); }; id.oninput = upd; upd();
    el('p', { 'class': 'ot-note' }, p, 'Repères : 300 à 500 lx pour une face lisible à l\'œil, 1 000 lx et plus pour la vidéo. Éclairement moyen = flux ÷ surface du champ (centre plus fort) ; « centre » = intensité ÷ distance² pour les lampes traditionnelles. Le zoom réglé ici sert aussi au cône des vues Face, Côté, Iso.');
    // tableau du plan
    var fz = +ls('ot-fz') || 1.5; var r2 = el('div', { 'class': 'ot-row' }, p); el('h3', { style: 'margin:6px 0' }, r2, 'Projecteurs du plan'); el('label', null, r2, 'plan de focus à'); var ifz = el('input', { type: 'number', min: 0, max: 4, step: .1, value: fz, style: 'width:60px' }, r2); el('span', null, r2, 'm · perches à ' + nf(pipeZ()) + ' m');
    ifz.onchange = function(){ ls('ot-fz', String(Math.max(0, +ifz.value || 0))); show('beam'); };
    var t = el('table', null, p); t.innerHTML = '<thead><tr><th>FID</th><th>Projecteur</th><th>Position</th><th>Hauteur</th><th>Distance</th><th>Ø champ</th><th>Éclairement</th></tr></thead>'; var tb = el('tbody', null, t), rows = [['fid', 'projecteur', 'position', 'hauteur_m', 'distance_m', 'diametre_m', 'lux', 'angle', 'source']];
    fixtures().filter(function(x){ return beamOf(x.t); }).sort(function(a, b){ return (+a.fid || 1e9) - (+b.fid || 1e9); }).forEach(function(x){ var g = geo(x), o = window.OUTILS_BEAM(x.t, g.d), tr = el('tr', null, tb);
      [x.fid || '', tn(x.t), x.pos, nf(g.z) + ' m', nf(g.d) + ' m', nf(o.dia, 2) + ' m', o.lux ? Math.round(o.lux).toLocaleString('fr-FR') + ' lx' + (o.ap ? ' ≈' : '') : '—'].forEach(function(c){ el('td', null, tr, String(c)); });
      rows.push([x.fid, tn(x.t), x.pos, nf(g.z), nf(g.d), nf(o.dia, 2), o.lux ? Math.round(o.lux) : '', nf(o.ang), beamOf(x.t).s]); });
    el('p', { 'class': 'ot-note' }, p, 'Distance : hauteur jusqu\'au plan de focus et portée du focus dessiné au grill ; au sol, 4 m de portée supposés. Zoom : milieu de plage, sauf réglage ci-dessus.');
    btns(p, [['⬇ CSV', function(){ dl('faisceaux-' + SITE + '.csv', csv(rows)); }], ['🔗 Lien de cette feuille', function(){ OUTILS.share('Faisceaux et éclairement', [{ r: rows }]); }], ['🖨 Imprimer / PDF', function(){ printHTML('Faisceaux et éclairement', t.outerHTML); }]]); };

  /* ── ⚙ dip switch ── */
  function dipHTML(a, n){ n = n || 10; var h = '<span class="ot-dip" role="img" aria-label="Dip pour l\'adresse ' + a + '">'; for (var i = 0; i < n; i++){ var on = i < 9 && (a >> i) & 1; h += '<span class="' + (on ? 'on' : 'off') + '" title="' + (i + 1) + (i < 9 ? ' = ' + (1 << i) : ' (fonction)') + '"><i></i></span>'; } return h + '</span>'; }
  function dipList(a){ var o = []; for (var i = 0; i < 9; i++) if ((a >> i) & 1) o.push(i + 1); return o.join(', '); }
  R.dip = function(p){ var a = +ls('ot-dipa') || 1, f10 = ls('ot-dip10') === '1', r = el('div', { 'class': 'ot-row' }, p); el('label', { 'for': 'ot-dipin' }, r, 'Adresse DMX');
    var ia = el('input', { id: 'ot-dipin', type: 'number', min: 1, max: 511, value: a, style: 'width:80px;font-size:18px' }, r);
    var mn = el('button', { type: 'button', 'class': 'ot-bt', 'aria-label': 'Adresse précédente' }, r, '−'), pl = el('button', { type: 'button', 'class': 'ot-bt', 'aria-label': 'Adresse suivante' }, r, '+');
    var box = el('div', { 'class': 'ot-dipx', role: 'group', 'aria-label': 'Dip switch : cliquer un interrupteur pour le basculer' }, p), info = el('div', { 'class': 'ot-row' }, p), sw = [];
    for (var i = 0; i < 10; i++) (function(i){ var b = el('button', { type: 'button', 'class': 'ot-sw10', 'aria-pressed': 'false' }, box); b.innerHTML = '<span class="ot-on">ON</span><i></i><b>' + (i + 1) + '</b><small>' + (i < 9 ? (1 << i) : 'fct') + '</small>';
      b.onclick = function(){ if (i === 9){ f10 = !f10; ls('ot-dip10', f10 ? '1' : '0'); } else { var n = a ^ (1 << i); if (n >= 1 && n <= 511) a = n; else return flash(b); } draw(true); }; sw.push(b); })(i);
    function flash(b){ b.classList.add('ot-no'); setTimeout(function(){ b.classList.remove('ot-no'); }, 400); }
    function draw(fromSw){ if (!fromSw) a = Math.max(1, Math.min(511, Math.round(+ia.value || 1))); else ia.value = a; ls('ot-dipa', String(a));
      sw.forEach(function(b, i){ var on = i < 9 ? !!((a >> i) & 1) : f10; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = 'Dip ' + (i + 1) + (i < 9 ? ' = ' + (1 << i) : ' (fonction, voir la notice)') + ' : ' + (on ? 'ON' : 'OFF'); });
      var on = dipList(a); info.innerHTML = 'ON : <b class="ot-mono">' + (on || 'aucun') + '</b> &nbsp;·&nbsp; ' + on.split(', ').filter(Boolean).map(function(n){ return 1 << (n - 1); }).join(' + ') + ' = <b>' + a + '</b>'; }
    ia.oninput = function(){ draw(false); }; mn.onclick = function(){ a = Math.max(1, a - 1); draw(true); }; pl.onclick = function(){ a = Math.min(511, a + 1); draw(true); };
    draw(true);
    // Martin Atomic 3000 DMX : 2 blocs de dip (notice Martin UM Atomic 3000)
    var at = fixtures().filter(function(x){ return x.t === 'atomic' && x.ad && !x.ad.g; });
    if (at.length){ el('h3', null, p, 'Martin Atomic 3000 DMX (' + at.length + ' au plan)');
      function mini(bits, lbl){ return '<span class="ot-dip" role="img" aria-label="' + esc(lbl) + '">' + bits.map(function(o, i){ return '<span class="' + (o ? 'on' : 'off') + '" title="' + (i + 1) + ' : ' + (o ? 'ON' : 'OFF') + '"><i></i></span>'; }).join('') + '</span>'; }
      // bloc mode interactif : choisir un mode ou basculer les pins
      var MODES = [['4 canaux (show)', '00010'], ['3 canaux', '00000'], ['1 canal', '00001'], ['Autonome', '10000'], ['Detonator maître', '01100'], ['Detonator esclave', '01000']];
      var mb = (ls('ot-atmode') || '000100').split('').map(Number); if (mb.length !== 6) mb = [0, 0, 0, 1, 0, 0];
      el('h4', { style: 'margin:8px 0 2px' }, p, 'Bloc mode (6 pins)');
      var mr = el('div', { 'class': 'ot-row' }, p), mbtn = MODES.map(function(m){ var b = el('button', { type: 'button', 'class': 'ot-bt' }, mr, m[0]); b.onclick = function(){ m[1].split('').forEach(function(c, k){ mb[k] = +c; }); mdraw(); }; return b; });
      var pw = el('button', { type: 'button', 'class': 'ot-bt' }, mr); pw.onclick = function(){ mb[5] = mb[5] ? 0 : 1; mdraw(); };
      var mbox = el('div', { 'class': 'ot-dipx', role: 'group', 'aria-label': 'Dip mode Atomic : cliquer un pin pour le basculer' }, p), msw = [], mout = el('div', { 'class': 'ot-row' }, p);
      for (var k = 0; k < 6; k++) (function(k){ var b = el('button', { type: 'button', 'class': 'ot-sw10', 'aria-pressed': 'false' }, mbox); b.innerHTML = '<span class="ot-on">ON</span><i></i><b>' + (k + 1) + '</b><small>' + (k === 5 ? 'puiss.' : '') + '</small>'; b.onclick = function(){ mb[k] = mb[k] ? 0 : 1; mdraw(); }; msw.push(b); })(k);
      var md = el('div', null, p);
      function mdraw(){ ls('ot-atmode', mb.join('')); var key = mb.slice(0, 5).join(''), m = MODES.filter(function(x){ return x[1] === key; })[0];
        msw.forEach(function(b, k){ b.classList.toggle('on', !!mb[k]); b.setAttribute('aria-pressed', mb[k] ? 'true' : 'false'); b.title = 'Pin ' + (k + 1) + ' : ' + (mb[k] ? 'ON' : 'OFF'); });
        mbtn.forEach(function(b, n){ b.setAttribute('aria-pressed', MODES[n][1] === key ? 'true' : 'false'); b.style.background = MODES[n][1] === key ? '#1C1408' : ''; b.style.color = MODES[n][1] === key ? '#FBF7EE' : ''; });
        pw.textContent = mb[5] ? '⚡ Puissance réduite (pin 6 ON)' : '⚡ Pleine puissance (pin 6 OFF)';
        var on = mb.map(function(v, k){ return v ? k + 1 : 0; }).filter(Boolean);
        mout.innerHTML = '<span>Mode lu : <b class="' + (m ? (key === '00010' ? 'ot-ok' : '') : 'ot-warn') + '">' + (m ? m[0] : 'réglage non reconnu') + '</b>' + (m && key !== '00010' ? ' <span class="ot-warn">(le show attend 4 canaux)</span>' : '') + ' · ' + (mb[5] ? 'puissance réduite, ≈ 50 %, lampe qui dure plus' : 'pleine puissance') + ' · pins ON : <b class="ot-mono">' + (on.join(', ') || 'aucun') + '</b></span>';
        md.innerHTML = mini(mb, 'Dip mode Atomic'); md.hidden = true; }
      mdraw();
      el('p', { 'class': 'ot-note' }, p, 'Notice Martin : 4 canaux = pin 4 ON ; 3 canaux = pins 1 à 5 OFF ; 1 canal = pin 5 ON ; autonome = pin 1 ON ; Detonator maître = pins 2 et 3 ON, esclave = pin 2 ON. Pin 6 : ON = puissance réduite, OFF = pleine puissance. Les modes Detonator sont à vérifier dans la notice de ton appareil.');
      var t = el('table', null, p); t.innerHTML = '<thead><tr><th>FID</th><th>Position</th><th>Adresse</th><th>Dip adresse ON (pin 10 OFF)</th><th></th></tr></thead>'; var tb = el('tbody', null, t);
      at.sort(function(a, b){ return a.ad.u - b.ad.u || a.ad.a - b.ad.a; }).forEach(function(x){ var bits = []; for (var i = 0; i < 10; i++) bits.push(i < 9 ? (x.ad.a >> i) & 1 : 0);
        var tr = el('tr', null, tb); [x.fid || '', x.pos + (x.lbl ? ' · ' + x.lbl : ''), adTxt(x), dipList(x.ad.a)].forEach(function(c, i){ el('td', i === 3 ? { 'class': 'ot-mono' } : null, tr, String(c)); }); el('td', null, tr).innerHTML = mini(bits, 'Dip adresse ' + x.ad.a); });
      el('p', { 'class': 'ot-note' }, p, 'Pin 10 du bloc adresse sur OFF en DMX (en autonome il règle le mode normalement éteint / allumé). Mode 4 canaux comme dans le show (profil Acme Atom 3000, 4 channel).');
      btns(p, [['🖨 Imprimer / PDF', function(){ printHTML('Dip switch Atomic 3000', '<style>.ot-dip{display:inline-flex;gap:2px;padding:2px;background:#B3261E}.ot-dip span{width:8px;height:18px;background:#fff;position:relative;display:inline-block}.ot-dip span i{position:absolute;left:1px;right:1px;height:7px;background:#000}.ot-dip span.on i{top:1px}.ot-dip span.off i{bottom:1px}</style>' + '<p>Bloc mode : ' + esc(mout.textContent) + ' ' + md.innerHTML + '</p>' + t.outerHTML); }]]); }
    el('p', { 'class': 'ot-note' }, p, 'Clique les interrupteurs pour lire une adresse, ou tape l\'adresse pour voir les interrupteurs à basculer. Codage binaire standard (dip 1 = 1 … dip 9 = 256). Certains appareils comptent depuis 0 ou inversent ON/OFF : vérifier la notice. Le 10e sert souvent de réglage.'); };

  /* ── 🎨 gélatines ── */
  R.gel = function(p){ var q = ls('ot-gq') || '', em = ls('ot-gem') || 'gen'; if (!EM[em]) em = 'gen';
    var r = el('div', { 'class': 'ot-row' }, p), iq = el('input', { type: 'search', placeholder: 'n° ou nom (ex. 201, steel, CTO)', value: q, 'aria-label': 'Rechercher une gélatine', style: 'width:230px' }, r);
    el('label', null, r, 'Émetteurs'); var se = el('select', null, r); Object.keys(EM).forEach(function(k){ var o = el('option', { value: k }, se, EM[k].n); if (k === em) o.selected = true; });
    // couleur libre : échantillon Rosco, logo, photo…
    var rl = el('div', { 'class': 'ot-row' }, p), cp = el('input', { type: 'color', value: ls('ot-gc') || '#ff8a3d', 'aria-label': 'Couleur libre' }, el('label', null, rl, 'Autre couleur (Rosco, échantillon, logo) ')), co = el('span', { 'class': 'ot-mono', style: 'font-size:12px' }, rl);
    function free(){ var h = cp.value, c = [1, 3, 5].map(function(i){ var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }), X = .4124 * c[0] + .3576 * c[1] + .1805 * c[2], Y = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], Z = .0193 * c[0] + .1192 * c[1] + .9505 * c[2], S = X + Y + Z, E = EM[se.value]; ls('ot-gc', h);
      if (S < 1e-6){ co.textContent = 'noir : tout à 0'; return; } var x = X / S, y = Y / S, near = LEE.map(function(g){ var a = uv(g.x, g.y), b = uv(x, y); return { g: g, d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; }).sort(function(a, b){ return a.d - b.d; })[0].g;
      co.textContent = [['RGB', mix(x, y, E)], ['RGBW', E.W && mix(x, y, E, 'W')], ['RGB+Lime', E.L && mix(x, y, E, 'L')]].filter(function(o){ return o[1]; }).map(function(o){ return o[0] + ' ' + dmx(o[1].v) + (o[1].out ? ' (approché)' : ''); }).join('  ·  ') + '  ·  LEE la plus proche : ' + near.n + ' ' + near.nm; }
    cp.oninput = free;
    var t = el('table', null, p); t.innerHTML = '<thead><tr><th>LEE</th><th>Nom</th><th>Teinte</th><th>CCT</th><th>RGB</th><th>RGBW</th><th>RGB + Lime</th></tr></thead>'; var tb = el('tbody', null, t);
    function fmt(v, lb){ return v.map(function(x, i){ return lb[i] + ' ' + Math.round(x * 100); }).join(' ') + ' %'; }
    function dmx(v){ return v.map(function(x){ return Math.round(x * 255); }).join(' / '); }
    function upd(){ q = iq.value.trim(); ls('ot-gq', q); em = se.value; ls('ot-gem', em); var E = EM[em], s = q.toLowerCase().replace(/^l(ee)?\s*/, ''), cto = /\bcto\b/.test(s), ctb = /\bctb\b/.test(s);
      var list = LEE.filter(function(g){ if (!s) return true; if (cto) return /C\.T\. Orange|CT Orange/i.test(g.nm); if (ctb) return /C\.T\. Blue|CT Blue/i.test(g.nm); return String(g.n).indexOf(s) === 0 || g.nm.toLowerCase().indexOf(s) >= 0; }).slice(0, 80);
      tb.innerHTML = ''; list.forEach(function(g){ var c = cct(g.x, g.y), tr = el('tr', null, tb), m3 = mix(g.x, g.y, E), mw = E.W ? mix(g.x, g.y, E, 'W') : null, ml = E.L ? mix(g.x, g.y, E, 'L') : null;
        el('td', { 'class': 'ot-mono' }, tr, String(g.n)); el('td', null, tr, g.nm); el('td', null, tr).innerHTML = '<span class="ot-sw" style="background:' + srgb(g.x, g.y) + '"></span> <small class="ot-mono">' + g.x.toFixed(3) + ', ' + g.y.toFixed(3) + '</small>';
        el('td', null, tr, c ? c + ' K' + ' (' + (Math.round(1e6 / c - 1e6 / 3200) > 0 ? '+' : '') + Math.round(1e6 / c - 1e6 / 3200) + ' mired)' : '—');
        [[m3, ['R', 'G', 'B']], [mw, ['R', 'G', 'B', 'W']], [ml, ['R', 'G', 'B', 'L']]].forEach(function(o){ var td = el('td', null, tr); if (!o[0]){ td.textContent = '—'; return; } td.innerHTML = '<span class="ot-mono">' + esc(fmt(o[0].v, o[1])) + '</span><br><small class="ot-mono">DMX ' + dmx(o[0].v) + '</small>' + (o[0].out ? '<br><small class="ot-warn">hors gamut, approché</small>' : ''); }); });
      if (!list.length) tb.innerHTML = '<tr><td colspan="7">Aucune gélatine trouvée.</td></tr>'; }
    iq.oninput = upd; se.onchange = function(){ upd(); free(); }; upd(); free();
    el('p', { 'class': 'ot-note' }, p, 'Couleur de la gélatine devant une lampe tungstène 3200 K (coordonnées x, y LEE Filters). CCT et mired seulement pour les teintes proches du blanc (correcteurs CTO, CTB, Straw…). Équivalents : mélange qui donne la même chromaticité, au maximum de puissance ; blanc ou lime extraits au maximum. Avec les émetteurs génériques, c\'est une base à ajuster à l\'œil ; avec les émetteurs d\'un projecteur (GDTF), c\'est plus fidèle. Rosco : pas de données fiables accessibles ; choisis la couleur de l\'échantillon ci-dessus (c\'est la teinte seule, sans le blanc chaud de la lampe).');
    btns(p, [['⬇ CSV (toutes)', function(){ var E = EM[se.value]; dl('gelatines-lee.csv', csv([['lee', 'nom', 'x', 'y', 'cct', 'rgb_%', 'rgbw_%', 'rgbl_%', 'emetteurs']].concat(LEE.map(function(g){ var c = cct(g.x, g.y), m3 = mix(g.x, g.y, E), mw = E.W ? mix(g.x, g.y, E, 'W') : null, ml = E.L ? mix(g.x, g.y, E, 'L') : null; function pc(m){ return m ? m.v.map(function(v){ return Math.round(v * 100); }).join('/') : ''; } return [g.n, g.nm, g.x, g.y, c || '', pc(m3), pc(mw), pc(ml), E.n]; })))); }]]); };

  // nom de perche sans jardin / cour / centre ni flèches
  function pont(pos){ var p = String(pos || '').replace(/\((?:centre|plateau)\)/g, '').replace(/[<>·]+/g, ' ').replace(/\s+/g, ' ').trim(), q = p.replace(/^(P\d|Contre|Face|Mid|Douche)\b(?! \/)( (?:jardin|cour|centre|contre batterie|Mittard|pont de face))?$/, '$1').trim(); return q || 'Autres positions'; }
  window.OUTILS = { close: close, hex: srgb, kit: { el: el, esc: esc, ls: ls, lj: lj, nf: nf, tn: tn, dl: dl, csv: csv, site: SITE, jj: JJ, vis: VIS, key: KEY, R: R, btns: btns, adTxt: adTxt, show: show, print: printHTML, fixtures: fixtures, solItems: solItems, beamOf: beamOf, watts: wattsOf, units: units, phases: phases, racks: racks, pont: pont, tabs: TABS, loadQR: loadQR, qr: qr },
    open: open, lee: LEE, mix: mix, cct: cct, calc: calc, beams: BEAMS };
})();
