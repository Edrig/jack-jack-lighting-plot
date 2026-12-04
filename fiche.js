/* Lecture d'une fiche technique (PDF ou photo) sur l'appareil, rien n'est envoyé.
   FICHE.text(fichier, { progress }) → Promise<{ text, ocr }> : texte du PDF (pdf.js) ; les pages sans texte
   (scannées, ou setlist collée en image) passent à l'OCR (ocr.js) ; une photo passe directement à l'OCR.
   FICHE.setlist(texte) → [lignes « Titre 4:10 »] : la setlist trouvée dans la fiche (titre « Setlist », ou lignes numérotées avec durée). */
(function(){
  'use strict';
  var ROOT = ((document.currentScript || {}).src || '').replace(/fiche\.js[^\/]*$/, ''), PDFJS = null, OCRP = null;
  function pdfjs(){ if (PDFJS) return PDFJS; var v = ROOT + 'vendor/pdfjs/'; PDFJS = import(v + 'pdf.min.mjs').then(function(m){ m.GlobalWorkerOptions.workerSrc = v + 'pdf.worker.min.mjs'; return m; }); PDFJS.catch(function(){ PDFJS = null; }); return PDFJS; }
  function ocr(){ if (OCRP) return OCRP; OCRP = new Promise(function(ok, ko){ if (window.OCR) return ok(window.OCR); var s = document.createElement('script'); s.src = ROOT + 'ocr.js'; s.onload = function(){ ok(window.OCR); }; s.onerror = function(){ OCRP = null; ko(new Error('OCR indisponible')); }; document.head.appendChild(s); }); return OCRP; }
  // une page de PDF → lignes, dans l'ordre de lecture (même méthode que l'import de fiche de la page son)
  function pageText(tc){ var rows = {}; tc.items.forEach(function(it){ if (!it.str || !it.str.trim()) return; var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); });
    return Object.keys(rows).sort(function(a, b){ return b - a; }).map(function(y){ var r = rows[y].sort(function(a, b){ return a.transform[4] - b.transform[4]; }), out = '', end = null;
      r.forEach(function(it){ var x = it.transform[4]; if (end != null) out += x - end > 12 ? '  ' : (x - end > 1 ? ' ' : ''); out += it.str; end = x + (it.width || 0); }); return out.replace(/\s+$/, ''); }).join('\n'); }
  function text(file, opt){ opt = opt || {}; var prog = opt.progress || function(){};
    if (!file) return Promise.reject(new Error('aucun fichier')); if (file.size > 25e6) return Promise.reject(new Error('fichier trop lourd (25 Mo max)'));
    if (/^image\//.test(file.type)) { prog('lecture de l\'image (OCR)… la première fois, ça peut prendre 30 s'); return ocr().then(function(O){ return O.read(file, { progress: prog }); }).then(function(t){ return { text: t || '', ocr: true }; }); }
    if (!/pdf/i.test(file.type + file.name)) return Promise.reject(new Error('ni PDF ni photo'));
    prog('lecture du PDF…');
    return file.arrayBuffer().then(function(buf){ return pdfjs().then(function(m){ return m.getDocument({ data: new Uint8Array(buf) }).promise; }); }).then(function(doc){
      var n = Math.min(doc.numPages, 12), ps = [];
      for (var i = 1; i <= n; i++) ps.push(doc.getPage(i).then(function(pg){ return pg.getTextContent(); }).then(pageText, function(){ return ''; }));
      return Promise.all(ps); }).then(function(pages){
      var empty = []; pages.forEach(function(t, i){ if (t.replace(/\s+/g, '').length < 30) empty.push(i + 1); });
      if (!empty.length) return { text: pages.join('\n'), ocr: false };
      prog(empty.length === pages.length ? 'fiche scannée : lecture de l\'image (OCR)… la première fois, ça peut prendre 30 s' : 'page' + (empty.length > 1 ? 's ' : ' ') + empty.join(', ') + ' en image : lecture (OCR)…');
      return ocr().then(function(O){ return O.read(file, { pdfjs: pdfjs, pages: empty, split: true, progress: prog }); }).then(function(arr){
        empty.slice(0, 8).forEach(function(k, j){ if (arr && arr[j]) pages[k - 1] = arr[j]; }); return { text: pages.join('\n').trim(), ocr: true }; },
        function(){ return { text: pages.join('\n'), ocr: false, ocrFail: true }; }); }); }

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
  window.FICHE = { text: text, setlist: setlist, pdfjs: pdfjs };
})();
