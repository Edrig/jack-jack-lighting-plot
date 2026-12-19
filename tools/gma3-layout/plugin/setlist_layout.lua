-- Setlist layout (plan feu Jack Jack / Toï Toï) : télécommande de la setlist depuis grandMA3, par le Pont régie (OSC).
-- Crée : macros (une par touche), apparences (couleur ; image si les icônes sont dans le pool Images), et un layout
-- avec la place de l'écran NDI. Relancer le plugin remplace ce qu'il a créé (mêmes numéros).
-- Réglages : changer les numéros ci-dessous si ces places sont déjà prises dans le show.
local OSC    = 1      -- n° de la ligne OSC (Menu ▸ In & Out ▸ OSC : IP de l'ordinateur du pont, port 8000, Send)
local MACRO  = 1001   -- premier n° de macro utilisé (jusqu'à MACRO + 179)
local LAYOUT = 101    -- n° du layout
local APPEAR = 1001   -- premier n° d'apparence
local IMAGES = 0      -- premier n° du pool Images où sont importées les icônes (dossier images-ordre, 34 images), 0 = sans image
local U      = 100    -- taille d'une touche dans le layout
local ROWS = {
  { name = "Artiste 1", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 2", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 3", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 4", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 5", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 6", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 7", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
  { name = "Artiste 8", songs = { "Morceau 1", "Morceau 2", "Morceau 3", "Morceau 4", "Morceau 5", "Morceau 6", "Morceau 7", "Morceau 8", "Morceau 9", "Morceau 10", "Morceau 11", "Morceau 12" } },
}

local log = {}
local function P(f, ...) local t = string.format(f, ...); log[#log + 1] = t; Printf(t) end
local function try(f) local ok, r = pcall(f); if ok then return r end return nil end
local function setp(o, keys, v) for _, k in ipairs(keys) do if try(function() o:Set(k, v); return true end) then return true end end return false end
local function cmd(c) return try(function() return Cmd(c) end) end
local function clean(s) return (tostring(s):gsub('["%c;]', '')) end
local function osc(addr, v) return string.format('SendOSC %d "/setlist/%s,i,%d"', OSC, addr, v) end

local function appearance(a, name, rgb, im)
  cmd('Delete Appearance ' .. a .. ' /NoConfirmation'); cmd('Store Appearance ' .. a)
  local o = try(function() return ShowData().Appearances[a] end); if not o then return false end
  if not setp(o, {'Name'}, name) then cmd('Label Appearance ' .. a .. ' "' .. clean(name) .. '"') end
  setp(o, {'BackR'}, rgb[1]); setp(o, {'BackG'}, rgb[2]); setp(o, {'BackB'}, rgb[3]); setp(o, {'BackAlpha'}, 255)
  if IMAGES > 0 and im then local i = try(function() return ShowData().MediaPools.Images[IMAGES + im - 1] end); if i then setp(o, {'Image', 'ImageImage'}, i) end end
  return true
end

local made, el = 0, 0
local function macro(n, name, lines, rgb, im, x, y, w, h)
  cmd('Delete Macro ' .. n .. ' /NoConfirmation'); cmd('Store Macro ' .. n)
  local m = try(function() return DataPool().Macros[n] end)
  if not m then P('Macro %d (%s) : création impossible', n, name); return end
  if not setp(m, {'Name'}, name) then cmd('Label Macro ' .. n .. ' "' .. clean(name) .. '"') end
  for i, c in ipairs(lines) do
    local l = try(function() return m:Append() end) or try(function() return m:Acquire() end) or try(function() return m:Create(i) end)
    if not l then P('Macro %d : impossible d\'ajouter la ligne %d (%s)', n, i, c); break end
    setp(l, {'Command'}, c)
    if i < #lines and c:find('SendOSC', 1, true) then setp(l, {'Wait'}, '1') end   -- 1 s après le changement d'artiste, le temps que la page change de groupe
  end
  local a = APPEAR + (n - MACRO); made = made + 1   -- apparence n° = macro n° décalé (le Pont régie s'en sert pour la touche active)
  if appearance(a, name, rgb, im) then cmd('Assign Appearance ' .. a .. ' At Macro ' .. n) end
  cmd('Assign Macro ' .. n .. ' At Layout ' .. LAYOUT)
  local L = try(function() return DataPool().Layouts[LAYOUT] end)
  local e = L and try(function() return L[L:Count()] end)
  if e then el = el + 1; setp(e, {'PosX', 'X'}, x); setp(e, {'PosY', 'Y'}, -y); setp(e, {'PositionW', 'Width', 'W'}, w or U); setp(e, {'PositionH', 'Height', 'H'}, h or U) end
end

local BLUE, GREEN, ORANGE, YELLOW, GREY, PURPLE, TEAL, ACTIVE = {74,107,138}, {47,168,79}, {224,138,30}, {201,151,15}, {42,42,42}, {123,75,181}, {0,137,123}, {40,200,90}

local function Main()
  cmd('Delete Layout ' .. LAYOUT .. ' /NoConfirmation'); cmd('Store Layout ' .. LAYOUT)
  local L = try(function() return DataPool().Layouts[LAYOUT] end)
  if L then setp(L, {'Name'}, 'Setlist') else cmd('Label Layout ' .. LAYOUT .. ' "Setlist"') end
  local g = U + 10
  -- écran NDI : macro vide, à habiller avec l'apparence de la vidéo NDI (pool Videos ▸ Source NDI)
  macro(MACRO, 'Écran NDI', {}, GREY, 6, 0, 0, 6 * g - 10, math.floor((6 * g - 10) * 9 / 16))
  local X = 6 * g + 10
  macro(MACRO + 1, 'Précédent', {osc('prev', 1)}, BLUE, 1, X, 0)
  macro(MACRO + 2, 'Suivant', {osc('next', 1)}, BLUE, 2, X + g, 0)
  macro(MACRO + 3, 'Top / reprise', {osc('start', 1)}, GREEN, 3, X, g)
  macro(MACRO + 4, 'Pause', {osc('stop', 1)}, ORANGE, 4, X + g, g)
  macro(MACRO + 5, 'Lecture / pause', {osc('play', 1)}, YELLOW, 5, X, 2 * g)
  -- lowlight = valeurs de highlight de chaque projecteur, mais en bleu (pan / tilt : pas de valeur de highlight, donc inchangés)
  macro(MACRO + 6, 'Lowlight bleu', {'ClearAll', 'Fixture Thru', 'At Highlight', 'Attribute "ColorRGB_R" At 0', 'Attribute "ColorRGB_G" At 0', 'Attribute "ColorRGB_B" At 100', 'Store Lowlight', 'ClearAll'}, {30, 60, 200}, nil, X + g, 2 * g)
  local Y = math.floor((6 * g - 10) * 9 / 16) + 30
  for k, r in ipairs(ROWS) do
    local base = MACRO + 20 * k
    macro(base, r.name, {osc('artist', k)}, PURPLE, k <= 8 and 6 + k or nil, 0, Y + (k - 1) * g)
    appearance(APPEAR + 20 * k + 19, r.name .. ' (en cours)', ACTIVE, k <= 8 and 26 + k or nil)   -- couleur « artiste en cours », posée par le Pont régie
    for j, s in ipairs(r.songs) do
      macro(base + j, s, {osc('artist', k), osc('go', j)}, TEAL, j <= 12 and 14 + j or nil, j * g, Y + (k - 1) * g)
    end
  end
  P('Setlist layout : %d macros (%d à %d), layout %d (%d éléments), apparences %d à %d.', made, MACRO, MACRO + 20 * #ROWS + 19, LAYOUT, el, APPEAR, APPEAR + 20 * #ROWS + 19)
  if el < made then P('Positions non réglées : placer les éléments à la main dans le layout %d.', LAYOUT) end
end

return Main
