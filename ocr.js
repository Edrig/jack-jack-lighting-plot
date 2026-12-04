/* Lecture des fiches scannées (OCR) sur l'appareil : Tesseract (vendor/tesseract), français, rien n'est envoyé.
   OCR.read(fichier, { pdfjs: () => Promise<pdf.js>, progress: (texte) => {} }) → Promise<texte>
   PDF : les 4 premières pages (ou opt.pages = [n° de pages], 8 maxi) sont dessinées puis lues ; image (photo d'une fiche) : lue directement. */
(function(){
  'use strict';
  var ROOT = ((document.currentScript || {}).src || '').replace(/ocr\.js[^\/]*$/, ''), V = ROOT + 'vendor/tesseract/';
  var LIB = null, W = null, PROG = null;
  function lib(){ if (LIB) return LIB; LIB = new Promise(function(ok, ko){ if (window.Tesseract) return ok(window.Tesseract); var s = document.createElement('script'); s.src = V + 'tesseract.min.js'; s.onload = function(){ ok(window.Tesseract); }; s.onerror = function(){ LIB = null; ko(new Error('OCR indisponible')); }; document.head.appendChild(s); }); return LIB; }
  function simd(){ try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch(e){ return false; } }
  function worker(){ if (W) return W;
    W = lib().then(function(T){ return T.createWorker('fra', 1, { workerPath: V + 'worker.min.js', corePath: V + (simd() ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'), langPath: V, gzip: true, workerBlobURL: false,
      logger: function(m){ if (PROG && m && m.status) PROG(m.status === 'recognizing text' ? 'lecture ' + Math.round((m.progress || 0) * 100) + ' %' : 'préparation…'); } }); });
    W.catch(function(){ W = null; }); return W; }
  function pdfPages(file, pdfjs, max){ return file.arrayBuffer().then(function(buf){ return pdfjs().then(function(m){ return m.getDocument({ data: new Uint8Array(buf) }).promise; }); }).then(function(doc){
    var n = Math.min(doc.numPages, max || 4), out = [], p = Promise.resolve(), only = Array.isArray(max) ? max : null;
    var ks = only ? only.filter(function(k){ return k >= 1 && k <= doc.numPages; }).slice(0, 8) : []; if (!only) for (var j = 1; j <= n; j++) ks.push(j);
    ks.forEach(function(k){ (function(k){ p = p.then(function(){ return doc.getPage(k); }).then(function(pg){ var vp = pg.getViewport({ scale: 2 }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
      return pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function(){ out.push(cv); }); }); })(k); });
    return p.then(function(){ return out; }); }); }
  function read(file, opt){ opt = opt || {}; PROG = opt.progress || null;
    var isPdf = /pdf$/i.test(file.type) || /\.pdf$/i.test(file.name);
    var srcs = isPdf ? (opt.pdfjs ? pdfPages(file, opt.pdfjs, opt.pages) : Promise.reject(new Error('pdf.js absent'))) : Promise.resolve([file]);
    return Promise.all([srcs, worker()]).then(function(r){ var list = r[0], w = r[1], text = [], p = Promise.resolve();
      list.forEach(function(src, k){ p = p.then(function(){ if (PROG) PROG('page ' + (k + 1) + ' / ' + list.length); return w.recognize(src); }).then(function(res){ text.push((res && res.data && res.data.text) || ''); }); });
      return p.then(function(){ PROG = null; if (opt.split) return text; return text.join('\n').replace(/[ \t]+\n/g, '\n').trim(); }); }); }
  window.OCR = { read: read };
})();
