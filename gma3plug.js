/* Plugin grandMA3 « Setlist layout » : crée les macros de télécommande de la setlist (SendOSC vers le Pont régie),
   leurs apparences (couleur, et image si les icônes sont importées) et un layout avec la place de l'écran NDI.
   Généré depuis la soirée (noms des artistes et des morceaux) : window.GMA3_PLUGIN(bundle, options) → { lua, xml, zip }.
   Utilisé par player.js (panneau Pont régie) ; aussi chargé seul pour fabriquer la version générique de tools/gma3-layout. */
(function(){
  'use strict';
  function lstr(s){ return '"' + String(s == null ? '' : s).replace(/[\\"]/g, function(c){ return '\\' + c; }).replace(/[\r\n\t]+/g, ' ').replace(/[\x00-\x1f]/g, '').slice(0, 60) + '"'; }
  function num(v, d, lo, hi){ v = Math.round(+v); return v >= lo && v <= hi ? v : d; }

  function lua(B, o){
    o = o || {}; var osc = num(o.osc, 1, 1, 99), mac = num(o.macro, 1001, 1, 9000), lay = num(o.layout, 101, 1, 9999), app = num(o.appear, 1001, 1, 9000), img = num(o.images, 0, 0, 9000);
    var G = (B && B.groups && B.groups.length ? B.groups : []).slice(0, 20).map(function(g, i){ return { n: g.name || ('Artiste ' + (i + 1)), s: (g.rows || []).slice(0, 18).map(function(r, j){ return r.t || ('Morceau ' + (j + 1)); }) }; });
    var rows = G.map(function(g){ return '  { name = ' + lstr(g.n) + ', songs = { ' + g.s.map(lstr).join(', ') + ' } },'; }).join('\n');
    return [
'-- Setlist layout (plan feu Jack Jack / Toï Toï) : télécommande de la setlist depuis grandMA3, par le Pont régie (OSC).',
'-- Crée : macros (une par touche), apparences (couleur ; image si les icônes sont dans le pool Images), et un layout',
'-- avec la place de l\'écran NDI. Relancer le plugin remplace ce qu\'il a créé (mêmes numéros).',
'-- Réglages : changer les numéros ci-dessous si ces places sont déjà prises dans le show.',
'local OSC    = ' + osc + '      -- n° de la ligne OSC (Menu ▸ In & Out ▸ OSC : IP de l\'ordinateur du pont, port 8000, Send)',
'local MACRO  = ' + mac + '   -- premier n° de macro utilisé (jusqu\'à MACRO + ' + (20 * (G.length + 1) - 1) + ')',
'local LAYOUT = ' + lay + '    -- n° du layout',
'local APPEAR = ' + app + '   -- premier n° d\'apparence',
'local IMAGES = ' + img + '      -- premier n° du pool Images où sont importées les icônes (dossier images-ordre, 34 images), 0 = sans image',
'local U      = 100    -- taille d\'une touche dans le layout',
'local ROWS = {',
rows,
'}',
'',
'local log = {}',
'local function P(f, ...) local t = string.format(f, ...); log[#log + 1] = t; Printf(t) end',
'local function try(f) local ok, r = pcall(f); if ok then return r end return nil end',
'local function setp(o, keys, v) for _, k in ipairs(keys) do if try(function() o:Set(k, v); return true end) then return true end end return false end',
'local function cmd(c) return try(function() return Cmd(c) end) end',
'local function clean(s) return (tostring(s):gsub(\'["%c;]\', \'\')) end',
'local function osc(addr, v) return string.format(\'SendOSC %d "/setlist/%s,i,%d"\', OSC, addr, v) end',
'',
'local function appearance(a, name, rgb, im)',
'  cmd(\'Delete Appearance \' .. a .. \' /NoConfirmation\'); cmd(\'Store Appearance \' .. a)',
'  local o = try(function() return ShowData().Appearances[a] end); if not o then return false end',
'  if not setp(o, {\'Name\'}, name) then cmd(\'Label Appearance \' .. a .. \' "\' .. clean(name) .. \'"\') end',
'  setp(o, {\'BackR\'}, rgb[1]); setp(o, {\'BackG\'}, rgb[2]); setp(o, {\'BackB\'}, rgb[3]); setp(o, {\'BackAlpha\'}, 255)',
'  if IMAGES > 0 and im then local i = try(function() return ShowData().MediaPools.Images[IMAGES + im - 1] end); if i then setp(o, {\'Image\', \'ImageImage\'}, i) end end',
'  return true',
'end',
'',
'local made, el = 0, 0',
'local function macro(n, name, lines, rgb, im, x, y, w, h)',
'  cmd(\'Delete Macro \' .. n .. \' /NoConfirmation\'); cmd(\'Store Macro \' .. n)',
'  local m = try(function() return DataPool().Macros[n] end)',
'  if not m then P(\'Macro %d (%s) : création impossible\', n, name); return end',
'  if not setp(m, {\'Name\'}, name) then cmd(\'Label Macro \' .. n .. \' "\' .. clean(name) .. \'"\') end',
'  for i, c in ipairs(lines) do',
'    local l = try(function() return m:Append() end) or try(function() return m:Acquire() end) or try(function() return m:Create(i) end)',
'    if not l then P(\'Macro %d : impossible d\\\'ajouter la ligne %d (%s)\', n, i, c); break end',
'    setp(l, {\'Command\'}, c)',
'    if i < #lines and c:find(\'SendOSC\', 1, true) then setp(l, {\'Wait\'}, \'1\') end   -- 1 s après le changement d\'artiste, le temps que la page change de groupe',
'  end',
'  local a = APPEAR + (n - MACRO); made = made + 1   -- apparence n° = macro n° décalé (le Pont régie s\'en sert pour la touche active)',
'  if appearance(a, name, rgb, im) then cmd(\'Assign Appearance \' .. a .. \' At Macro \' .. n) end',
'  cmd(\'Assign Macro \' .. n .. \' At Layout \' .. LAYOUT)',
'  local L = try(function() return DataPool().Layouts[LAYOUT] end)',
'  local e = L and try(function() return L[L:Count()] end)',
'  if e then el = el + 1; setp(e, {\'PosX\', \'X\'}, x); setp(e, {\'PosY\', \'Y\'}, -y); setp(e, {\'PositionW\', \'Width\', \'W\'}, w or U); setp(e, {\'PositionH\', \'Height\', \'H\'}, h or U) end',
'end',
'',
'local BLUE, GREEN, ORANGE, YELLOW, GREY, PURPLE, TEAL, ACTIVE = {74,107,138}, {47,168,79}, {224,138,30}, {201,151,15}, {42,42,42}, {123,75,181}, {0,137,123}, {40,200,90}',
'',
'local function Main()',
'  cmd(\'Delete Layout \' .. LAYOUT .. \' /NoConfirmation\'); cmd(\'Store Layout \' .. LAYOUT)',
'  local L = try(function() return DataPool().Layouts[LAYOUT] end)',
'  if L then setp(L, {\'Name\'}, \'Setlist\') else cmd(\'Label Layout \' .. LAYOUT .. \' "Setlist"\') end',
'  local g = U + 10',
'  -- écran NDI : macro vide, à habiller avec l\'apparence de la vidéo NDI (pool Videos ▸ Source NDI)',
'  macro(MACRO, \'Écran NDI\', {}, GREY, 6, 0, 0, 6 * g - 10, math.floor((6 * g - 10) * 9 / 16))',
'  local X = 6 * g + 10',
'  macro(MACRO + 1, \'Précédent\', {osc(\'prev\', 1)}, BLUE, 1, X, 0)',
'  macro(MACRO + 2, \'Suivant\', {osc(\'next\', 1)}, BLUE, 2, X + g, 0)',
'  macro(MACRO + 3, \'Top / reprise\', {osc(\'start\', 1)}, GREEN, 3, X, g)',
'  macro(MACRO + 4, \'Pause\', {osc(\'stop\', 1)}, ORANGE, 4, X + g, g)',
'  macro(MACRO + 5, \'Lecture / pause\', {osc(\'play\', 1)}, YELLOW, 5, X, 2 * g)',
'  -- lowlight = valeurs de highlight de chaque projecteur, mais en bleu (pan / tilt : pas de valeur de highlight, donc inchangés)',
'  macro(MACRO + 6, \'Lowlight bleu\', {\'ClearAll\', \'Fixture Thru\', \'At Highlight\', \'Attribute "ColorRGB_R" At 0\', \'Attribute "ColorRGB_G" At 0\', \'Attribute "ColorRGB_B" At 100\', \'Store Lowlight\', \'ClearAll\'}, {30, 60, 200}, nil, X + g, 2 * g)',
'  local Y = math.floor((6 * g - 10) * 9 / 16) + 30',
'  for k, r in ipairs(ROWS) do',
'    local base = MACRO + 20 * k',
'    macro(base, r.name, {osc(\'artist\', k)}, PURPLE, k <= 8 and 6 + k or nil, 0, Y + (k - 1) * g)',
'    appearance(APPEAR + 20 * k + 19, r.name .. \' (en cours)\', ACTIVE, k <= 8 and 26 + k or nil)   -- couleur « artiste en cours », posée par le Pont régie',
'    for j, s in ipairs(r.songs) do',
'      macro(base + j, s, {osc(\'artist\', k), osc(\'go\', j)}, TEAL, j <= 12 and 14 + j or nil, j * g, Y + (k - 1) * g)',
'    end',
'  end',
'  P(\'Setlist layout : %d macros (%d à %d), layout %d (%d éléments), apparences %d à %d.\', made, MACRO, MACRO + 20 * #ROWS + 19, LAYOUT, el, APPEAR, APPEAR + 20 * #ROWS + 19)',
'  if el < made then P(\'Positions non réglées : placer les éléments à la main dans le layout %d.\', LAYOUT) end',
'end',
'',
'return Main',
''].join('\n');
  }

  function xml(){ return '<?xml version="1.0" encoding="UTF-8"?>\n<GMA3 DataVersion="2.0.0.0">\n  <Plugin Name="Setlist layout" Version="1.0.0.0">\n    <ComponentLua Name="SetlistLayout" FileName="setlist_layout.lua"/>\n  </Plugin>\n</GMA3>\n'; }

  // zip sans compression (stored), pour livrer les deux fichiers ensemble
  var CRC = null;
  function crc32(u){ if (!CRC){ CRC = []; for (var n = 0; n < 256; n++){ var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) x = CRC[(x ^ u[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0; }
  function zip(files){ var enc = new TextEncoder(), parts = [], cen = [], off = 0;
    function h(n, b){ var a = []; for (var i = 0; i < b; i++) a.push((n >>> (8 * i)) & 255); return a; }
    files.forEach(function(f){ var nm = enc.encode(f[0]), d = typeof f[1] === 'string' ? enc.encode(f[1]) : f[1], c = crc32(d);
      var loc = [].concat(h(0x04034b50, 4), h(20, 2), h(0x0800, 2), h(0, 2), h(0, 2), h(0x21, 2), h(c, 4), h(d.length, 4), h(d.length, 4), h(nm.length, 2), h(0, 2));
      parts.push(new Uint8Array(loc), nm, d);
      cen.push(new Uint8Array([].concat(h(0x02014b50, 4), h(20, 2), h(20, 2), h(0x0800, 2), h(0, 2), h(0, 2), h(0x21, 2), h(c, 4), h(d.length, 4), h(d.length, 4), h(nm.length, 2), h(0, 2), h(0, 2), h(0, 2), h(0, 2), h(0, 4), h(off, 4))), nm);
      off += loc.length + nm.length + d.length; });
    var cs = 0; cen.forEach(function(p){ cs += p.length; });
    var end = new Uint8Array([].concat(h(0x06054b50, 4), h(0, 2), h(0, 2), h(files.length, 2), h(files.length, 2), h(cs, 4), h(off, 4), h(0, 2)));
    return new Blob(parts.concat(cen, [end]), { type: 'application/zip' }); }

  var LISEZ = 'Plugin grandMA3 « Setlist layout »\r\n\r\n1. Copier les deux fichiers sur une clé, dans gma3_library/datapools/plugins/.\r\n2. Pool Plugins ▸ Import ▸ setlist_layout.xml, puis lancer le plugin.\r\n'
    + '3. Il crée les macros (SendOSC vers le Pont régie), leurs apparences et le layout « Setlist ». Relancer = remplacer.\r\n'
    + '4. Écran NDI : pool Videos ▸ objet vide ▸ Source NDI ▸ « Setlist … » ; mettre cette vidéo dans l\'apparence de la macro « Écran NDI ».\r\n'
    + '5. Icônes (facultatif) : importer le dossier images-ordre de tools/gma3-layout dans le pool Images à la suite, puis régler IMAGES en tête de setlist_layout.lua et relancer.\r\n\r\n'
    + '6. Artiste en cours en couleur : sur la console, ligne OSC avec Receive Command ; dans la setlist (panneau Pont régie ▸ grandMA3) cocher « Retour vers la console » avec l\'IP de la console. Pont régie 1.8 ou plus.\r\n\r\n'
    + 'Touches : artiste = met son 1er morceau en attente ; morceau = choisit l\'artiste puis lance ce morceau (1 s plus tard).\r\nSécurité : si un morceau d\'un autre groupe tourne (pas en pause), il faut appuyer deux fois sur l\'artiste (dans les 4 s).\r\nNumeros, ligne OSC et taille : en tête de setlist_layout.lua.\r\nNon testé sur console : essayer d\'abord sur grandMA3 onPC.\r\n';
  window.GMA3_PLUGIN = function(B, o){ var L = lua(B, o), X = xml(); return { lua: L, xml: X, zip: function(){ return zip([['setlist_layout.xml', X], ['setlist_layout.lua', L], ['LISEZ-MOI.txt', LISEZ]]); } }; };
})();
