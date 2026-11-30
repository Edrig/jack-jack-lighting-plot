/* Consignes lumière : liste propre à chaque salle (ajout, renommage, suppression),
   partagée par tous les groupes ; un groupe peut aussi avoir ses propres consignes hors liste. */
(function(){
  'use strict';
  var DEF = ['Strobe OK', 'Pas de strobe', 'Fumée OK', 'Pas de fumée', 'Blinders OK', 'Pas de blinders', 'Noir entre les morceaux', 'Pas de noir', 'Face douce', 'Pas de face sur le chant', 'Contres très présents', 'Ambiance chaude', 'Ambiance froide', 'Pas de rouge', 'Suivre le chant', 'Batteur éclairé', 'Ambiance salle pendant le set', 'Gros final'];
  var OPP = { 'Strobe OK': 'Pas de strobe', 'Fumée OK': 'Pas de fumée', 'Blinders OK': 'Pas de blinders', 'Noir entre les morceaux': 'Pas de noir', 'Ambiance chaude': 'Ambiance froide' };
  function key(salle){ return 'lt-tags:' + salle; }
  function J(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function W(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function list(salle){ var l = J(key(salle)); return Array.isArray(l) ? l : DEF.slice(); }
  function save(salle, l){ W(key(salle), l); }
  function same(a, b){ return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); }
  // contraires : seulement pour les consignes d'origine
  function opposite(t){ for (var a in OPP){ if (t === a) return OPP[a]; if (t === OPP[a]) return a; } return null; }
  function toggle(sel, t){ var k = sel.indexOf(t); if (k >= 0){ sel.splice(k, 1); return; } sel.push(t); var o = opposite(t); if (o){ var j = sel.indexOf(o); if (j >= 0) sel.splice(j, 1); } }
  // renommer partout : liste, soirée, groupe en cours, bibliothèque
  function renameEverywhere(salle, implKey, from, to){
    var l = list(salle).map(function(x){ return x === from ? to : x; }); save(salle, l);
    function fix(lt){ if (lt && lt.tags) lt.tags = lt.tags.map(function(x){ return x === from ? to : x; }); return lt; }
    if (implKey){ var so = J(implKey + '-soiree'); if (so && so.groups){ so.groups.forEach(function(g){ fix(g.lt); }); W(implKey + '-soiree', so); }
      var c = J(implKey + '-consignes'); if (c){ fix(c); W(implKey + '-consignes', c); } }
    var lib = J('lib:' + salle); if (lib){ Object.keys(lib).forEach(function(k){ var e = lib[k]; if (e.lum) fix(e.lum.lt); if (e.fiche && e.fiche.tags) e.fiche.tags = e.fiche.tags.map(function(x){ return x === from ? to : x; }); }); W('lib:' + salle, lib); }
  }
  var CSS = '.tc{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tc button,.tc input{font:12px var(--fb,sans-serif);border:1px solid var(--rule,#C8B888);background:#fff;color:var(--ink-mid,#5C4A28);padding:5px 10px;border-radius:14px;cursor:pointer;min-height:30px}'
    + '.tc button.on{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}.tc button.ex{border-style:dashed}.tc button.ex.on{border-style:solid;box-shadow:inset 0 0 0 2px var(--gold,#B8860B)}'
    + '.tc .add{border-style:dashed;color:var(--gold,#B8860B)}.tc .mg{background:none;border:none;color:var(--ink-light,#9B8560);text-decoration:underline;padding:5px 4px}'
    + '.tc.manage button.tg{padding-right:4px}.tc.manage button.tg i{font-style:normal;margin-left:6px;padding:0 5px;border-radius:50%;background:var(--paper-dark,#E8DFC8);color:#A12A1F}.tc.manage button.tg b{font-weight:400;margin-left:4px;color:var(--gold,#B8860B)}'
    + '.tc input{cursor:text;min-width:150px;border-color:var(--gold,#B8860B)}.tc .hint{font:11px var(--fn,monospace);color:var(--ink-light,#9B8560);width:100%}'
    + '@media (pointer:coarse){.tc button,.tc input{padding:8px 12px;font-size:13px}}';
  var styled = false;
  /* opts : { salle, implKey, selected: [] (modifié sur place), onChange(), compact } */
  function render(box, opts){
    if (!styled){ styled = true; var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    var sel = opts.selected, manage = !!box._manage;
    box.innerHTML = ''; box.className = 'tc' + (manage ? ' manage' : '');
    function mk(t, cls, txt){ var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = txt != null ? txt : t; box.appendChild(b); return b; }
    var cat = list(opts.salle), extra = sel.filter(function(t){ return !cat.some(function(c){ return same(c, t); }); });
    cat.forEach(function(t){ var b = mk(t, 'tg' + (sel.indexOf(t) >= 0 ? ' on' : ''));
      if (!manage){ b.onclick = function(){ toggle(sel, t); opts.onChange(); render(box, opts); }; return; }
      var x = document.createElement('i'); x.textContent = '✕'; x.title = 'Retirer de la liste'; b.appendChild(x);
      x.onclick = function(ev){ ev.stopPropagation(); save(opts.salle, list(opts.salle).filter(function(c){ return c !== t; })); render(box, opts); };
      b.onclick = function(){ edit(b, t, function(v){ if (!v || v === t) return; if (list(opts.salle).some(function(c){ return same(c, v); })) return; renameEverywhere(opts.salle, opts.implKey, t, v); var k = sel.indexOf(t); if (k >= 0) sel[k] = v; opts.onChange(true); }); }; });
    // consignes propres au groupe (hors liste de la salle)
    extra.forEach(function(t){ var b = mk(t, 'tg ex on'); b.title = 'Consigne propre à ce groupe (hors liste de la salle)';
      if (!manage){ b.onclick = function(){ toggle(sel, t); opts.onChange(); render(box, opts); }; return; }
      var p = document.createElement('b'); p.textContent = '+ liste'; p.title = 'Ajouter à la liste de la salle'; b.appendChild(p);
      p.onclick = function(ev){ ev.stopPropagation(); var l = list(opts.salle); l.push(t); save(opts.salle, l); render(box, opts); };
      b.onclick = function(){ edit(b, t, function(v){ var k = sel.indexOf(t); if (k < 0) return; if (v) sel[k] = v; else sel.splice(k, 1); opts.onChange(); }); }; });
    var add = mk('', 'add', '+ Consigne'); add.title = 'Nouvelle consigne pour ce groupe (et dans la liste de la salle)';
    add.onclick = function(){ edit(add, '', function(v){ if (!v) return; var l = list(opts.salle), ex = l.filter(function(c){ return same(c, v); })[0];
      if (!ex){ l.push(v); save(opts.salle, l); ex = v; } if (sel.indexOf(ex) < 0) sel.push(ex); opts.onChange(); }); };
    var mg = mk('', 'mg', manage ? '✓ Terminé' : '✎ Gérer la liste'); mg.onclick = function(){ box._manage = !manage; render(box, opts); };
    if (manage){ var rs = mk('', 'mg', 'Liste par défaut'); rs.onclick = function(){ var l = list(opts.salle); DEF.forEach(function(d){ if (!l.some(function(c){ return same(c, d); })) l.push(d); }); save(opts.salle, l); render(box, opts); };
      var h = document.createElement('div'); h.className = 'hint'; h.textContent = 'Toucher une consigne pour la renommer (partout : soirée, bibliothèque) · ✕ la retire de la liste de la salle (les groupes qui l\'ont cochée la gardent) · « + liste » range une consigne de groupe dans la liste.'; box.appendChild(h); }
    function edit(btn, val, done){ var inp = document.createElement('input'); inp.value = val; inp.placeholder = 'nouvelle consigne'; box.replaceChild(inp, btn); inp.focus(); inp.select();
      var fin = false; function end(ok){ if (fin) return; fin = true; var v = inp.value.trim().replace(/\s+/g, ' ').slice(0, 48); if (ok) done(v); render(box, opts); }
      inp.onkeydown = function(e){ if (e.key === 'Enter'){ e.preventDefault(); end(true); } else if (e.key === 'Escape') end(false); }; inp.onblur = function(){ end(true); }; }
  }
  window.TAGCAT = { list: list, save: save, render: render, toggle: toggle, DEF: DEF };
})();
