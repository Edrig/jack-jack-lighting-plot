#!/usr/bin/env python3
"""Stockage régie sur la Freebox (VM) — un seul fichier, Python 3 sans dépendance.

Deux usages :
  · public, en écriture seule : les groupes envoient leur fiche (+ PDF) depuis le formulaire
      POST /inbox                       → dépose une réponse (jamais relisible sans la clé)
  · régie, avec la clé (en-tête « Authorization: Bearer <clé> ») :
      GET    /inbox                     → liste des réponses
      GET    /inbox/<id>/<fichier>      → un document joint (PDF, PNG, JPEG)
      DELETE /inbox/<id>                → supprime une réponse
      GET    /soirees                   → liste des soirées
      GET    /soirees/<nom>             → une soirée (fichier chiffré par son mot de passe, illisible ici)
      PUT    /soirees/<nom>             → enregistre (en-tête If-Match pour éviter d'écraser une version plus récente)
      DELETE /soirees/<nom>
  GET /ping → {"ok": true} (test de connexion)

Réglages par variables d'environnement :
  REGIE_KEY      clé régie (obligatoire, 24 caractères minimum)
  DATA_DIR       dossier de stockage (défaut : ./data) — ex. le disque de la Freebox monté dans la VM
  PORT           port d'écoute local (défaut : 8787) ; HTTPS assuré par Caddy devant
  ALLOW_ORIGINS  sites autorisés (défaut : https://edrig.github.io)
  NTFY_TOPIC     sujet ntfy pour être prévenu à chaque fiche reçue (facultatif, nom long et secret)
  NTFY_URL       serveur ntfy (défaut : https://ntfy.sh)
  PATH_PREFIX    préfixe d'URL accepté en plus de la racine (défaut : regie → /regie/inbox…)
  TRUST_PROXY    adresses du reverse proxy (défaut : 127.0.0.1/32,::1/128 ; Docker : 172.16.0.0/12)
"""
import base64, hmac, ipaddress, json, os, re, secrets, shutil, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote
import urllib.request

KEY = os.environ.get('REGIE_KEY', '')
DATA = os.path.abspath(os.environ.get('DATA_DIR', 'data'))
PORT = int(os.environ.get('PORT', '8787'))
PREFIX = '/' + os.environ.get('PATH_PREFIX', 'regie').strip('/') if os.environ.get('PATH_PREFIX', 'regie').strip('/') else ''
# notification sur le téléphone quand une fiche arrive (facultatif) : appli ntfy, abonnement au sujet NTFY_TOPIC
NTFY_URL = os.environ.get('NTFY_URL', 'https://ntfy.sh').rstrip('/')
NTFY_TOPIC = os.environ.get('NTFY_TOPIC', '').strip()
NTFY_CLICK = os.environ.get('NTFY_CLICK', 'https://edrig.github.io/jack-jack-lighting-plot/')
# adresses du reverse proxy dont on croit l'en-tête X-Forwarded-For (Docker : réseau du proxy, ex. 172.16.0.0/12)
TRUST = [ipaddress.ip_network(x.strip(), strict=False) for x in os.environ.get('TRUST_PROXY', '127.0.0.1/32,::1/128').split(',') if x.strip()]
ORIGINS = [o.strip().rstrip('/') for o in os.environ.get('ALLOW_ORIGINS', 'https://edrig.github.io').split(',') if o.strip()]

MAX_INBOX = 25 * 1024 * 1024      # une réponse de formulaire, documents compris (base64)
MAX_PDF = 12 * 1024 * 1024        # un document
MAX_INBOX_TOTAL = 2 * 1024 ** 3   # quota disque des fiches reçues (2 Go)
MAX_INBOX_COUNT = 300             # nombre maximum de fiches gardées
MAX_VERSIONS = 20                 # anciennes versions gardées par soirée
BUSY = threading.BoundedSemaphore(4)   # envois de formulaire traités en même temps
MAX_FILES = 5
MAX_SOIREE = 8 * 1024 * 1024
RATE = (8, 600)                   # 8 envois par adresse IP toutes les 10 min
BAD_AUTH = (10, 900)              # 10 clés fausses → IP bloquée 15 min

ID_RE = re.compile(r'^[0-9]{8}-[0-9]{6}-[a-z0-9]{8}$')
SLUG_RE = re.compile(r'^[a-z0-9][a-z0-9-]{0,59}$')
C_RE = re.compile(r'^[A-Za-z0-9_-]{1,400000}$')

_lock = threading.Lock()
_hits, _bad = {}, {}


def now():
    return time.time()


def _window(store, ip, span):
    t = now()
    lst = [x for x in store.get(ip, []) if t - x < span]
    store[ip] = lst
    return lst


KINDS = ((b'%PDF-', '.pdf', 'application/pdf'), (b'\x89PNG\r\n\x1a\n', '.png', 'image/png'), (b'\xff\xd8\xff', '.jpg', 'image/jpeg'))


def kind(b):
    for magic, ext, ct in KINDS:
        if b.startswith(magic):
            return ext, ct
    return None


def safe_name(n, ext=None):
    n = os.path.basename(str(n or 'document'))
    n = re.sub(r'[^A-Za-z0-9._ -]+', '_', n).strip(' .') or 'document'
    if ext and not n.lower().endswith(ext) and not (ext == '.jpg' and n.lower().endswith('.jpeg')):
        n += ext
    return n[:90]


def clip(s, n):
    return str(s or '')[:n]


def notify(meta):
    if not NTFY_TOPIC:
        return
    salle = 'Jack Jack' if meta.get('venue') == 'jj' else 'Toï Toï'
    n = len(meta.get('files') or [])
    msg = '%s · %s%s' % (meta.get('name') or '?', salle, (' · ' + meta['date']) if meta.get('date') else '')
    if n:
        msg += ' · %d document%s' % (n, 's' if n > 1 else '')
    body = json.dumps({'topic': NTFY_TOPIC, 'title': '📨 Fiche reçue', 'message': msg, 'tags': ['incoming_envelope'],
                       'click': NTFY_CLICK, 'priority': 3}).encode()
    def send():
        try:
            urllib.request.urlopen(urllib.request.Request(NTFY_URL, data=body, headers={'Content-Type': 'application/json'}), timeout=8).read()
        except Exception as e:
            sys.stderr.write('notification ntfy impossible : %s\n' % e)
    threading.Thread(target=send, daemon=True).start()


def keep_version(fp, slug, op):
    bk = os.path.join(DATA, 'soirees', '.versions'); os.makedirs(bk, exist_ok=True)
    op(fp, os.path.join(bk, slug + '-' + time.strftime('%Y%m%d-%H%M%S') + '-' + secrets.token_hex(2) + '.json'))
    rx = re.compile('^' + re.escape(slug) + r'-\d{8}-\d{6}-[0-9a-f]{4}\.json$')
    old = sorted(n for n in os.listdir(bk) if rx.match(n))
    for n in old[:-MAX_VERSIONS]:
        os.remove(os.path.join(bk, n))


class H(BaseHTTPRequestHandler):
    server_version = 'regie-store'
    sys_version = ''
    timeout = 20          # connexion lente ou muette : coupée au bout de 20 s

    # ---------- utilitaires ----------
    def route(self):
        # le serveur peut être servi à la racine ou sous un préfixe (ex. https://bobbycorp.freeboxos.fr/regie/…)
        p = self.path.split('?')[0]
        if PREFIX and (p == PREFIX or p.startswith(PREFIX + '/')):
            p = p[len(PREFIX):] or '/'
        return p

    def ip(self):
        # derrière Caddy : X-Forwarded-For posé par le proxy local
        # derrière Caddy : la dernière valeur de X-Forwarded-For est celle ajoutée par Caddy (les précédentes viennent du client)
        f, c = self.headers.get('X-Forwarded-For', ''), self.client_address[0]
        try:
            ok = any(ipaddress.ip_address(c.replace('::ffff:', '')) in n for n in TRUST)
        except ValueError:
            ok = False
        return f.split(',')[-1].strip() if f and ok else c

    def cors(self):
        o = (self.headers.get('Origin') or '').rstrip('/')
        if o in ORIGINS or (o.startswith('http://localhost:') or o.startswith('http://127.0.0.1:')) and os.environ.get('ALLOW_LOCAL') == '1':
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type, If-Match')
            self.send_header('Access-Control-Expose-Headers', 'ETag')
            self.send_header('Access-Control-Max-Age', '600')

    def common(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')

    def js(self, code, obj, extra=None):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.cors(); self.common()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(b)

    def body(self, limit):
        try:
            n = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            return None
        if n <= 0 or n > limit:
            return None
        return self.rfile.read(n)

    def authed(self):
        ip = self.ip()
        self.locked = False
        with _lock:
            if len(_window(_bad, ip, BAD_AUTH[1])) >= BAD_AUTH[0]:
                self.locked = True
                return False
        h = self.headers.get('Authorization', '')
        ok = h.startswith('Bearer ') and hmac.compare_digest(h[7:].encode(), KEY.encode())
        if ok:
            with _lock:
                _bad.pop(ip, None)   # bonne clé : on efface les erreurs précédentes de cette adresse
        if not ok:
            self.log_message('clé refusée (%d caractères reçus)', len(h[7:]) if h.startswith('Bearer ') else 0)
            with _lock:
                _bad.setdefault(ip, []).append(now())
        return ok

    def refuse(self):
        if getattr(self, 'locked', False):
            return self.js(429, {'error': 'trop de clés fausses depuis cette adresse : réessaie dans 15 minutes'})
        return self.js(401, {'error': 'clé régie refusée'})

    def log_message(self, fmt, *a):
        sys.stderr.write('%s %s %s\n' % (time.strftime('%Y-%m-%d %H:%M:%S'), self.ip(), fmt % a))

    # ---------- routes ----------
    def handle_one_request(self):
        # toute erreur imprévue renvoie une réponse lisible (avec CORS) au lieu de couper la connexion
        try:
            super().handle_one_request()
        except PermissionError as e:
            self.log_message('ERREUR droits : %s', e)
            self.fail(500, 'le dossier de données n\'est pas accessible en écriture (droits du volume /data)')
        except (ConnectionError, TimeoutError):
            raise
        except Exception as e:
            self.log_message('ERREUR %s : %s', type(e).__name__, e)
            self.fail(500, 'erreur du serveur régie (%s)' % type(e).__name__)

    def fail(self, code, msg):
        try:
            self.js(code, {'error': msg})
        except Exception:
            pass

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.common(); self.end_headers()

    def do_GET(self):
        p = self.route()
        if p == '/ping':
            return self.js(200, {'ok': True})
        if not self.authed():
            return self.refuse()
        if p == '/inbox':
            out = []
            d = os.path.join(DATA, 'inbox')
            for i in sorted(os.listdir(d), reverse=True) if os.path.isdir(d) else []:
                try:
                    with open(os.path.join(d, i, 'meta.json'), encoding='utf-8') as f:
                        out.append(json.load(f))
                except Exception:
                    pass
            return self.js(200, out)
        m = re.match(r'^/inbox/([^/]+)/([^/]+)$', p)
        if m and ID_RE.match(m.group(1)):
            fn = safe_name(unquote(m.group(2)))
            fp = os.path.join(DATA, 'inbox', m.group(1), 'files', fn)
            if not os.path.isfile(fp):
                return self.js(404, {'error': 'fichier introuvable'})
            with open(fp, 'rb') as f:
                b = f.read()
            k = kind(b)
            self.send_response(200); self.cors(); self.common()
            self.send_header('Content-Type', k[1] if k else 'application/octet-stream')
            self.send_header('Content-Disposition', 'attachment; filename="%s"' % fn.replace('"', ''))
            self.send_header('Content-Security-Policy', "sandbox; default-src 'none'")
            self.send_header('Content-Length', str(len(b)))
            self.end_headers(); self.wfile.write(b)
            return
        if p == '/soirees':
            d = os.path.join(DATA, 'soirees'); out = []
            for n in sorted(os.listdir(d)) if os.path.isdir(d) else []:
                if n.endswith('.json') and SLUG_RE.match(n[:-5]):
                    st = os.stat(os.path.join(d, n))
                    out.append({'name': n[:-5], 'size': st.st_size, 'at': int(st.st_mtime)})
            return self.js(200, out)
        m = re.match(r'^/soirees/([a-z0-9-]+)$', p)
        if m and SLUG_RE.match(m.group(1)):
            fp = os.path.join(DATA, 'soirees', m.group(1) + '.json')
            if not os.path.isfile(fp):
                return self.js(404, {'error': 'introuvable'})
            with open(fp, encoding='utf-8') as f:
                obj = json.load(f)
            return self.js(200, obj, {'ETag': '"%d"' % os.stat(fp).st_mtime_ns})
        return self.js(404, {'error': 'route inconnue'})

    def do_POST(self):
        if self.route() != '/inbox':
            return self.js(404, {'error': 'route inconnue'})
        ip = self.ip()
        with _lock:
            if len(_window(_hits, ip, RATE[1])) >= RATE[0]:
                return self.js(429, {'error': 'trop d\'envois, réessaie dans quelques minutes'})
            _hits[ip].append(now())
        if not BUSY.acquire(blocking=False):
            return self.js(503, {'error': 'régie occupée, réessaie dans un instant'})
        try:
            return self.post_inbox()
        finally:
            BUSY.release()

    def post_inbox(self):
        d0 = os.path.join(DATA, 'inbox')
        if os.path.isdir(d0):
            ids = os.listdir(d0)
            used = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(d0) for f in fs)
            if len(ids) >= MAX_INBOX_COUNT or used >= MAX_INBOX_TOTAL:
                return self.js(507, {'error': 'boîte de la régie pleine : envoie le lien par mail'})
        raw = self.body(MAX_INBOX)
        if raw is None:
            return self.js(413, {'error': 'envoi trop gros (25 Mo max)'})
        try:
            d = json.loads(raw)
            assert isinstance(d, dict)
        except Exception:
            return self.js(400, {'error': 'format invalide'})
        venue = d.get('venue') if d.get('venue') in ('jj', 'tt') else None
        c = d.get('c') if isinstance(d.get('c'), str) and C_RE.match(d.get('c')) else None
        if not venue or not c:
            return self.js(400, {'error': 'fiche incomplète'})
        files = d.get('files') or []
        if not isinstance(files, list) or len(files) > MAX_FILES:
            return self.js(400, {'error': '%d documents maximum' % MAX_FILES})
        pdfs = []
        for f in files:
            try:
                b = base64.b64decode(f.get('b64', ''), validate=True)
            except Exception:
                return self.js(400, {'error': 'document illisible'})
            k = kind(b)
            if len(b) > MAX_PDF or not k or re.search(rb'<\s*(script|html|iframe|svg)', b[:4096], re.I):
                return self.js(400, {'error': 'seuls les PDF et images (PNG, JPEG) de 12 Mo max sont acceptés'})
            pdfs.append((safe_name(f.get('name'), k[0]), b))
        i = time.strftime('%Y%m%d-%H%M%S') + '-' + secrets.token_hex(4)
        d0 = os.path.join(DATA, 'inbox', i)
        os.makedirs(os.path.join(d0, 'files'), exist_ok=True)
        names, seen = [], set()
        for n, b in pdfs:
            base, k = n, 2
            while n in seen:
                r, e = os.path.splitext(base); n = r + ' (%d)' % k + e; k += 1
            seen.add(n); names.append({'name': n, 'size': len(b)})
            with open(os.path.join(d0, 'files', n), 'wb') as fh:
                fh.write(b)
        meta = {'id': i, 'at': int(now()), 'venue': venue, 'name': clip(d.get('name'), 120), 'date': clip(d.get('date'), 40),
                'contact': clip(d.get('ct'), 160), 'c': c, 'files': names}
        with open(os.path.join(d0, 'meta.json'), 'w', encoding='utf-8') as fh:
            json.dump(meta, fh, ensure_ascii=False)
        notify(meta)
        return self.js(201, {'ok': True, 'id': i})

    def do_PUT(self):
        m = re.match(r'^/soirees/([a-z0-9-]+)$', self.route())
        if not (m and SLUG_RE.match(m.group(1))):
            return self.js(404, {'error': 'route inconnue'})
        if not self.authed():
            return self.refuse()
        raw = self.body(MAX_SOIREE)
        if raw is None:
            return self.js(413, {'error': 'soirée trop grosse'})
        try:
            obj = json.loads(raw)
            assert isinstance(obj, dict) and obj.get('enc') and obj.get('data')   # toujours chiffrée
        except Exception:
            return self.js(400, {'error': 'soirée non chiffrée ou invalide'})
        d = os.path.join(DATA, 'soirees'); os.makedirs(d, exist_ok=True)
        fp = os.path.join(d, m.group(1) + '.json')
        with _lock:
            im = self.headers.get('If-Match')
            if im and os.path.isfile(fp) and im.strip('"') != str(os.stat(fp).st_mtime_ns):
                return self.js(409, {'error': 'conflit : la soirée a changé entre-temps'})
            if os.path.isfile(fp):   # garde la version précédente
                keep_version(fp, m.group(1), shutil.copy2)
            tmp = fp + '.tmp'
            with open(tmp, 'w', encoding='utf-8') as fh:
                json.dump(obj, fh)
            os.replace(tmp, fp)
        return self.js(200, {'ok': True}, {'ETag': '"%d"' % os.stat(fp).st_mtime_ns})

    def do_DELETE(self):
        p = self.route()
        if not self.authed():
            return self.refuse()
        m = re.match(r'^/inbox/([^/]+)$', p)
        if m and ID_RE.match(m.group(1)) and os.path.isdir(os.path.join(DATA, 'inbox', m.group(1))):
            shutil.rmtree(os.path.join(DATA, 'inbox', m.group(1)))
            return self.js(200, {'ok': True})
        m = re.match(r'^/soirees/([a-z0-9-]+)$', p)
        if m and SLUG_RE.match(m.group(1)) and os.path.isfile(os.path.join(DATA, 'soirees', m.group(1) + '.json')):
            with _lock:   # jamais d'effacement définitif : la soirée part dans .versions/
                keep_version(os.path.join(DATA, 'soirees', m.group(1) + '.json'), m.group(1), shutil.move)
            return self.js(200, {'ok': True})
        return self.js(404, {'error': 'introuvable'})


if __name__ == '__main__':
    if len(KEY) < 24:
        sys.exit('REGIE_KEY manquante ou trop courte (24 caractères minimum). Générer : python3 -c "import secrets;print(secrets.token_urlsafe(32))"')
    os.makedirs(DATA, exist_ok=True)
    if not os.access(DATA, os.W_OK):
        print('ATTENTION : %s n\'est pas accessible en écriture (utilisateur %d). Donner les droits au volume, ex. : docker run --rm -v <volume>:/d alpine chown 10001:10001 /d' % (DATA, os.getuid()), flush=True)
    ThreadingHTTPServer.daemon_threads = True
    srv = ThreadingHTTPServer(('127.0.0.1' if os.environ.get('LISTEN_ALL') != '1' else '0.0.0.0', PORT), H)
    print('regie-store sur le port %d, données dans %s, sites autorisés : %s' % (PORT, DATA, ', '.join(ORIGINS)), flush=True)
    srv.serve_forever()
