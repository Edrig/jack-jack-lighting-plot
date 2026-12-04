/* Lecture d'une fiche technique (PDF ou photo) sur l'appareil, rien n'est envoyé.
   FICHE.text(fichier, { progress }) → Promise<{ text, ocr }> : texte du PDF (pdf.js) ; les pages sans texte
   (scannées, ou setlist collée en image) passent à l'OCR (ocr.js) ; une photo passe directement à l'OCR.
   FICHE.setlist(texte) → [lignes « Titre 4:10 »] : la setlist trouvée dans la fiche (titre « Setlist », ou lignes numérotées avec durée). */
(function(){
  'use strict';
  var SRC = (document.currentScript || {}).src || '', ROOT = SRC.replace(/fiche\.js[^\/]*$/, ''), VQ = (/\?v=\d+/.exec(SRC) || [''])[0], PDFJS = null, OCRP = null;   // VQ : même version que fiche.js (le cache du site suit le ?v=)
  function pdfjs(){ if (PDFJS) return PDFJS; var v = ROOT + 'vendor/pdfjs/'; PDFJS = import(v + 'pdf.min.mjs').then(function(m){ m.GlobalWorkerOptions.workerSrc = v + 'pdf.worker.min.mjs'; return m; }); PDFJS.catch(function(){ PDFJS = null; }); return PDFJS; }
  function ocr(){ if (OCRP) return OCRP; OCRP = new Promise(function(ok, ko){ if (window.OCR) return ok(window.OCR); var s = document.createElement('script'); s.src = ROOT + 'ocr.js' + VQ; s.onload = function(){ ok(window.OCR); }; s.onerror = function(){ OCRP = null; ko(new Error('OCR indisponible')); }; document.head.appendChild(s); }); return OCRP; }
  // une page de PDF → lignes, dans l'ordre de lecture (même méthode que l'import de fiche de la page son)
  function pageText(tc){ var rows = {}; tc.items.forEach(function(it){ if (!it.str || !it.str.trim()) return; var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); });
    return Object.keys(rows).sort(function(a, b){ return b - a; }).map(function(y){ var r = rows[y].sort(function(a, b){ return a.transform[4] - b.transform[4]; }), out = '', end = null;
      r.forEach(function(it){ var x = it.transform[4]; if (end != null) out += x - end > 12 ? '  ' : (x - end > 1 ? ' ' : ''); out += it.str; end = x + (it.width || 0); }); return out.replace(/\s+$/, ''); }).join('\n'); }
  function text(file, opt){ opt = opt || {}; var prog = opt.progress || function(){};
    if (!file) return Promise.reject(new Error('aucun fichier')); if (file.size > 25e6) return Promise.reject(new Error('fichier trop lourd (25 Mo max)'));
    if (/^image\//.test(file.type)) { prog('lecture de l\'image (OCR)… la première fois, ça peut prendre 30 s'); return ocr().then(function(O){ return O.read(file, { progress: prog }); }).then(function(t){ return { text: t || '', ocr: true }; }); }
    if (!/pdf/i.test(file.type + file.name)) return Promise.reject(new Error('ni PDF ni photo'));
    prog('lecture du PDF…'); var LAY = [];
    return file.arrayBuffer().then(function(buf){ return pdfjs().then(function(m){ return m.getDocument({ data: new Uint8Array(buf) }).promise; }); }).then(function(doc){
      var n = Math.min(doc.numPages, 12), ps = [];
      for (var i = 1; i <= n; i++) ps.push(doc.getPage(i).then(function(pg){ var vp = pg.getViewport({ scale: 1 }); return pg.getTextContent().then(function(tc){
        LAY.push({ w: vp.width, items: tc.items.filter(function(it){ return it.str && it.str.trim(); }).map(function(it){ return { s: it.str, x: it.transform[4], y: it.transform[5], w: it.width || 0, h: Math.abs(it.transform[3]) || 10 }; }) }); return pageText(tc); }); }).catch(function(){ return ''; }));
      return Promise.all(ps); }).then(function(pages){
      var empty = []; pages.forEach(function(t, i){ if (t.replace(/\s+/g, '').length < 30) empty.push(i + 1); });
      if (!empty.length) return { text: pages.join('\n'), ocr: false, layout: LAY };
      prog(empty.length === pages.length ? 'fiche scannée : lecture de l\'image (OCR)… la première fois, ça peut prendre 30 s' : 'page' + (empty.length > 1 ? 's ' : ' ') + empty.join(', ') + ' en image : lecture (OCR)…');
      return ocr().then(function(O){ return O.read(file, { pdfjs: pdfjs, pages: empty, split: true, progress: prog }); }).then(function(arr){
        empty.slice(0, 8).forEach(function(k, j){ if (arr && arr[j]) pages[k - 1] = arr[j]; }); return { text: pages.join('\n').trim(), ocr: true, layout: LAY }; },
        function(){ return { text: pages.join('\n'), ocr: false, ocrFail: true, layout: LAY }; }); }); }

  /* conduite en tableau (titre | couleurs | ambiance…, transitions écrites entre les lignes) : lue d'après la place des mots sur la page.
     → [{ t: titre, c: [texte de chaque colonne], tr: transition vers le morceau suivant }] ou [] si la page n'a pas cette forme */
  function conduite(r){ var out = [];
    (r && r.layout || []).forEach(function(pg){ var W = pg.w || 595, segs = [];
      var its = pg.items.slice().sort(function(a, b){ return b.y - a.y || a.x - b.x; }), lines = [];
      its.forEach(function(it){ var L = lines[lines.length - 1]; if (L && Math.abs(L.y - it.y) < 3) L.its.push(it); else lines.push({ y: it.y, its: [it] }); });
      lines.forEach(function(L){ L.its.sort(function(a, b){ return a.x - b.x; }); var cur = null;
        L.its.forEach(function(it){ if (cur && it.x - cur.x1 < 15){ cur.s += (it.x - cur.x1 > 1 ? ' ' : '') + it.s; cur.x1 = it.x + it.w; } else { cur = { s: it.s, x0: it.x, x1: it.x + it.w, y: L.y, h: it.h }; segs.push(cur); } }); });
      segs = segs.filter(function(g){ g.s = g.s.replace(/\s+/g, ' ').trim(); return g.s && !/^\d+\s*\/\s*\d+$/.test(g.s); });
      var left = segs.filter(function(g){ return g.x0 < W * 0.3 && (g.x0 + g.x1) / 2 < W * 0.33; }), right = segs.filter(function(g){ return left.indexOf(g) < 0; });
      var T = []; left.forEach(function(g){ var p = T[T.length - 1]; if (p && p.yb - g.y < g.h * 1.7){ p.t += ' ' + g.s; p.yb = g.y; } else T.push({ t: g.s, y: g.y, yb: g.y }); });
      T.forEach(function(t){ t.y = (t.y + t.yb) / 2; });
      if (T.length < 3) return;
      var gaps = []; for (var i = 1; i < T.length; i++) gaps.push(T[i - 1].y - T[i].y); gaps.sort(function(a, b){ return a - b; }); var S = gaps[Math.floor(gaps.length / 2)], thr = S * 0.4;
      var cells = T.map(function(){ return []; }), trs = T.map(function(){ return []; }), hit = 0;
      right.forEach(function(g){ var bi = -1, bd = 1e9; T.forEach(function(t, i){ var d = Math.abs(g.y - t.y); if (d < bd){ bd = d; bi = i; } });
        var caps = g.s.replace(/[^A-Za-zÀ-ÿ]/g, '').length > 3 && g.s === g.s.toUpperCase();
        if (bd <= thr && !(caps && bd > S * 0.3)) cells[bi].push(g);
        else { if (g.y > T[0].y || g.y < T[T.length - 1].y) return; for (var k = 0; k < T.length - 1; k++) if (g.y < T[k].y && g.y > T[k + 1].y){ trs[k].push(g); break; } } });
      cells.forEach(function(c){ if (c.length) hit++; });
      if (hit < T.length * 0.6) return;
      // colonnes : d'après le centre des cases, sur toute la page
      var cs = []; cells.forEach(function(c){ c.forEach(function(g){ cs.push((g.x0 + g.x1) / 2); }); }); cs.sort(function(a, b){ return a - b; });
      var cuts = []; for (var j = 1; j < cs.length; j++) if (cs[j] - cs[j - 1] > W * 0.06) cuts.push((cs[j] + cs[j - 1]) / 2);
      function col(g){ var c = (g.x0 + g.x1) / 2, k = 0; while (k < cuts.length && c > cuts[k]) k++; return k; }
      function join(list){ return list.sort(function(a, b){ return b.y - a.y || a.x0 - b.x0; }).reduce(function(acc, g){ return !acc ? g.s : acc + (/[\/\-]$/.test(acc) ? '' : /^[a-zà-ÿ(]/.test(g.s) ? ' ' : ' · ') + g.s; }, ''); }   // ligne suivante d'une case : suite de phrase (minuscule) ou nouvel élément (« · »)
      T.forEach(function(t, i){ var C = []; for (var k = 0; k <= cuts.length; k++) C.push(join(cells[i].filter(function(g){ return col(g) === k; })));
        out.push({ t: t.t, c: C.filter(Boolean), tr: join(trs[i]) }); }); });
    return out.length >= 3 ? out : []; }
  // une ligne au format « Coller une setlist » : Titre - consignes ; ambiance → transition
  function conduiteLines(rows){ return rows.map(function(r){ var tr = r.tr ? r.tr.charAt(0) + r.tr.slice(1).toLowerCase() : '';
    return r.t + (r.c.length ? ' - ' + r.c.map(function(x){ return x.replace(/\s*[,;]\s*/g, ' · '); }).join(' ; ') : '') + (tr ? ' → ' + tr : ''); }); }

  /* setlist dans le texte d'une fiche */
  var HEAD = /^\s*[#*•\-–]*\s*(set\s*-?\s*list|setlist|titres|morceaux|programme|playlist|ordre de passage des titres)\b\s*[:\-–]?\s*$/i;
  var STOP = /^\s*[#*•\-–]*\s*(input|patch|liste des entr[ée]es|plan de sc[eè]ne|plan de sc[eè]ne|stage ?plot|backline|retours?|monitors?|lumi[eè]re|light|son\b|sound|contacts?|technique|fiche technique|rider|catering|loges?|horaires?|planning|besoins|alimentation|electric|électri)/i;
  var MIC = /\b(SM ?5[78]|Beta ?\d{2}|e ?9\d\d|e ?6\d\d|MD ?421|C ?414|KM ?18\d|D\.?I\.?\b|DI box|kick|snare|tom|overhead|OH\b|hi-?hat|charley|grosse caisse|caisse claire|wedge|retour|XLR|jack 6|fant[ôo]me|48 ?v|phantom)\b/i;
  var DUR = /(?:^|\s)\(?(\d{1,2})\s*[:'’]\s*(\d{2})\)?(?:\s|$)/;
  function clean(l){ return l.replace(/\s{2,}/g, ' ').replace(/^\s*[•\-–*]\s*/, '').trim(); }
  function setlist(t){ var L = String(t || '').split(/\r?\n/), out = [], i, inSet = false, blank = 0;
    for (i = 0; i < L.length; i++){ var l = L[i];
      if (HEAD.test(l) || /^\s*set\s*-?\s*list\s*[:\-–]\s*\S/i.test(l)){ inSet = true; blank = 0; var rest = l.replace(/^\s*[#*•\-–]*\s*set\s*-?\s*list\s*[:\-–]?\s*/i, ''); if (rest && !HEAD.test(l)) out.push(clean(rest)); continue; }
      if (!inSet) continue;
      if (!l.trim()){ if (++blank >= 2 && out.length) inSet = false; continue; } blank = 0;
      if (STOP.test(l) && !DUR.test(l)){ inSet = false; continue; }
      if (/^\s*(page\s*)?\d+\s*(\/\s*\d+)?\s*$/i.test(l)) continue;   // numéro de page
      if (MIC.test(l) && !DUR.test(l)) continue;
      out.push(clean(l)); }
    if (out.length >= 2) return out.slice(0, 60);
    // pas de titre « Setlist » : lignes numérotées avec une durée, hors input list
    out = L.filter(function(l){ return /^\s*\d{1,2}\s*[.)\-–]\s*\S/.test(l) && DUR.test(l) && !MIC.test(l); }).map(clean);
    return out.length >= 3 ? out.slice(0, 60) : []; }
  window.FICHE = { text: text, setlist: setlist, conduite: conduite, conduiteLines: conduiteLines, pdfjs: pdfjs };
})();
