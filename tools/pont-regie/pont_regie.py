#!/usr/bin/env python3
"""Pont régie : OSC → setlist, et écran du concert → NDI.

Petit programme pour Mac et Windows, à lancer sur l'ordinateur où la setlist est ouverte (Chrome / Edge).
  • OSC : reçoit l'OSC du réseau (grandMA3, QLab, TouchOSC…) et passe les commandes à la page
    (/setlist/next, /prev, /go n, /start, /stop, /play, /artist n).
  • NDI : la page dessine l'écran du concert (sans boutons) et l'envoie ici ; il est publié comme
    source NDI sur le réseau (OBS, vMix, Resolume, NDI Studio Monitor…), avec fond transparent possible.

La page se connecte en local seulement (127.0.0.1:20811). Version Python : pip install websockets cyndilib numpy pillow
puis python pont_regie.py  (options : --port 9000, --nogui).

NDI® est une marque déposée de Vizrt NDI AB — https://ndi.video/
"""
import asyncio, io, json, math, os, re, socket, struct, sys, threading, time

try:
    import websockets
except ImportError:
    sys.exit('Il manque un module : pip install websockets')

try:   # NDI facultatif : sans lui, le pont fait seulement l'OSC
    import numpy as np
    from fractions import Fraction
    from PIL import Image, ImageDraw, ImageFont, ImageColor
    from cyndilib.sender import Sender
    from cyndilib.video_frame import VideoSendFrame
    from cyndilib.wrapper.ndi_structs import FourCC
    NDI_OK, NDI_ERR = True, ''
except ImportError as e:   # lancé avec Python sans les modules : dire quoi installer
    NDI_OK, NDI_ERR = False, ('modules manquants : pip install -r requirements.txt (ou prends l\'application de la release)' if getattr(e, 'name', '') in ('cyndilib', 'numpy', 'PIL') else str(e))
except Exception as e:   # bibliothèque NDI introuvable
    NDI_OK, NDI_ERR = False, str(e)

VERSION = '1.13'
WS_HOST, WS_PORT = '127.0.0.1', 20811
ORIGINS = ['https://edrig.github.io', 'http://localhost:8765', None]
CMDS = {'next', 'prev', 'go', 'start', 'stop', 'pause', 'play', 'artist'}
CONF = os.path.join(os.path.expanduser('~'), '.pont-regie.json')


def conf_load():
    try:
        with open(CONF, encoding='utf-8') as f:
            c = json.load(f)
        return c if isinstance(c, dict) else {}
    except Exception:
        return {}


def conf_save(c):
    try:
        with open(CONF, 'w', encoding='utf-8') as f:
            json.dump(c, f)
    except Exception:
        pass


class State:
    """Ce que montre la fenêtre (lu par l'interface, écrit par le réseau)."""
    def __init__(self):
        self.lock = threading.Lock()
        self.osc_port = 8000
        self.osc_err = ''
        self.pages = 0
        self.last = ''
        self.ndi_name = ''
        self.ndi_on = False
        self.ndi_res = ''
        self.ndi_rx = 0
        self.ndi_fps = 0.0

    def set(self, **kw):
        with self.lock:
            for k, v in kw.items():
                setattr(self, k, v)

    def snap(self):
        with self.lock:
            return dict(self.__dict__, lock=None)


ST = State()


# ── OSC ──────────────────────────────────────────────────────────────────────
def osc_str(b, o):
    e = b.index(b'\0', o)
    return b[o:e].decode('utf-8', 'replace'), (e + 4) & ~3


def osc_parse(b):
    """Messages OSC d'un paquet (bundles compris) : [(adresse, [arguments])]."""
    if b.startswith(b'#bundle'):
        out, o = [], 16
        while o + 4 <= len(b):
            n = struct.unpack('>i', b[o:o + 4])[0]
            o += 4
            if n <= 0 or o + n > len(b):
                break
            out += osc_parse(b[o:o + n])
            o += n
        return out
    addr, o = osc_str(b, 0)
    if o >= len(b):
        return [(addr, [])]
    tags, o = osc_str(b, o)
    args = []
    for t in tags[1:]:
        if t == 'i':
            args.append(struct.unpack('>i', b[o:o + 4])[0]); o += 4
        elif t == 'f':
            args.append(round(struct.unpack('>f', b[o:o + 4])[0], 4)); o += 4
        elif t == 'd':
            args.append(struct.unpack('>d', b[o:o + 8])[0]); o += 8
        elif t == 'h':
            args.append(struct.unpack('>q', b[o:o + 8])[0]); o += 8
        elif t == 's':
            s, o = osc_str(b, o); args.append(s)
        elif t == 'T':
            args.append(1)
        elif t == 'F':
            args.append(0)
        else:
            break
    return [(addr, args)]


def osc_command(addr, args):
    """Adresse OSC → commande pour la page, ou None."""
    parts = [p for p in addr.lower().split('/') if p]
    if parts and parts[0] == 'setlist':
        parts = parts[1:]
    if len(parts) != 1 or parts[0] not in CMDS:
        return None
    # un bouton envoie souvent 1 à l'appui et 0 au relâché : on ne garde que l'appui
    if parts[0] in ('next', 'prev', 'start', 'stop', 'pause', 'play') and args and isinstance(args[0], (int, float)) and args[0] == 0:
        return None
    m = {'k': 'osc', 'c': parts[0]}
    if parts[0] in ('go', 'artist'):
        try:
            m['n'] = max(1, min(999, int(float(args[0]))))
        except (IndexError, ValueError, TypeError):
            return None
    return m


# ── retour vers grandMA3 : la touche de l'artiste en cours prend sa couleur « actif » ──
class GmaFeedback:
    """La page dit quel groupe est en cours ; le pont envoie à la console « /cmd » (OSC, Receive Command activé sur la ligne OSC)
    les commandes Assign Appearance qui colorent la touche de l'artiste en cours. Le pont fabrique lui-même les commandes à partir de nombres."""
    def __init__(self):
        self.cfg = None
        self.sent = None
        self.sent_bpm = None
        self.sent_lab = {}   # (console, n° de macro) → nom déjà envoyé
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

    @staticmethod
    def nums(v):
        # liste de numéros du pool (macros ou apparences des touches faites à la main) ; liste vide = numéros du plugin
        v = v or []
        if not isinstance(v, list) or len(v) > 20:
            raise ValueError
        v = tuple(int(x) for x in v)
        if any(not 1 <= x <= 9999 for x in v):
            raise ValueError
        return v

    @staticmethod
    def clean(m):
        try:
            host = str(m.get('host') or '').strip()
            if not re.fullmatch(r'\d{1,3}(\.\d{1,3}){3}', host) or any(int(x) > 255 for x in host.split('.')):
                return None
            port, mac, app, n, cur = (int(m.get(k)) for k in ('port', 'mac', 'app', 'n', 'cur'))
            pre = str(m.get('pre') or '')
            if not (1 <= port <= 65535 and 1 <= mac <= 9000 and 1 <= app <= 9000 and 0 <= n <= 20 and -1 <= cur < max(n, 1) and re.fullmatch(r'[A-Za-z0-9_-]{0,20}', pre)):
                return None
            return (host, port, pre, mac, app, n, cur) + tuple(GmaFeedback.nums(m.get(k)) for k in ('macs', 'apn', 'apa'))
        except (TypeError, ValueError, AttributeError):
            return None

    def update(self, m):
        c = self.clean(m) if m.get('on') else None
        if c is None:
            self.sent = self.sent_bpm = None
            self.sent_lab = {}
            return
        self.speed(c, m)
        self.labels(c, m.get('lab'))
        if c == self.sent:
            return
        host, port, pre, mac, app, n, cur, macs, apn, apa = c
        addr = ('/' + pre if pre else '') + '/cmd'
        try:
            for k in range(1, (min(n, len(macs)) if macs else n) + 1):
                on = k - 1 == cur
                own = apa if on else apn   # apparences choisies : une par artiste, ou une seule pour tous
                if own:
                    a = own[k - 1] if k <= len(own) else own[-1]
                else:
                    a = app + 20 * k + (19 if on else 0)   # apparence normale, ou « actif » (numéro + 19), créées par le plugin
                self.sock.sendto(osc_msg(addr, 'Assign Appearance %d At Macro %d' % (a, macs[k - 1] if macs else mac + 20 * k)), (host, port))
            self.sent = c
            ST.set(last='grandMA3 : artiste en cours = %s' % (cur + 1 if cur >= 0 else 'aucun'))
        except OSError as e:
            ST.set(last='grandMA3 : envoi impossible vers %s:%d (%s)' % (host, port, e.strerror or e))


    @staticmethod
    def label(v):
        # le nom part dans une ligne de commande de la console : aucun guillemet ni caractère de commande ne passe
        v = ''.join(' ' if ord(ch) < 32 or ch in '"\\;$`<>{}[]|@' else ch for ch in str(v))
        return re.sub(r'\s+', ' ', v).strip()[:40]

    def labels(self, c, lab):
        # noms des groupes et des morceaux → « Label Macro n "nom" », seulement ceux qui changent
        if not isinstance(lab, list):
            self.sent_lab = {}
            return
        host, port, pre = c[:3]
        addr, k = ('/' + pre if pre else '') + '/cmd', 0
        for x in lab[:400]:
            try:
                n, name = int(x[0]), self.label(x[1])
            except (TypeError, ValueError, IndexError, KeyError):
                continue
            key = (host, port, pre, n)
            if not (1 <= n <= 9999 and name) or self.sent_lab.get(key) == name:
                continue
            try:
                self.sock.sendto(osc_msg(addr, 'Label Macro %d "%s"' % (n, name)), (host, port))
            except OSError as e:
                ST.set(last='grandMA3 : envoi impossible vers %s:%d (%s)' % (host, port, e.strerror or e))
                return
            self.sent_lab[key] = name
            k += 1
            time.sleep(0.002)   # la console traite les commandes une par une
        if k:
            ST.set(last='grandMA3 : %d nom%s de macro envoyé%s' % (k, 's' if k > 1 else '', 's' if k > 1 else ''))

    def speed(self, c, m):
        # BPM du morceau → speed master de la console (« Master 3.n At BPM x », 0 à 225 BPM), quand il change
        try:
            sm, bpm = int(m.get('sm') or 0), float(m.get('bpm') or 0)
        except (TypeError, ValueError):
            return
        if not (1 <= sm <= 16 and 0 < bpm <= 225):
            return
        bpm = round(bpm, 1)
        key = c[:3] + (sm, bpm)
        if key == self.sent_bpm:
            return
        host, port, pre = c[:3]
        try:
            self.sock.sendto(osc_msg(('/' + pre if pre else '') + '/cmd', 'Master 3.%d At BPM %s' % (sm, ('%g' % bpm))), (host, port))
            self.sent_bpm = key
            ST.set(last='grandMA3 : speed master %d à %g BPM' % (sm, bpm))
        except OSError as e:
            ST.set(last='grandMA3 : envoi impossible vers %s:%d (%s)' % (host, port, e.strerror or e))


def osc_msg(addr, s):
    def pad(b):
        return b + b'\0' * (4 - len(b) % 4)
    return pad(addr.encode()) + pad(b',s') + pad(s.encode('utf-8'))


GMA = GmaFeedback()


# ── NDI ──────────────────────────────────────────────────────────────────────
class NDIOut:
    """Une source NDI ; la dernière image reçue de la page est renvoyée en continu (25 images / s)."""
    FPS = 25

    def __init__(self):
        self.lock = threading.Lock()
        self.frame = None        # tableau RGBA (h, w, 4)
        self.name = ''
        self.want = False
        self.sender = None
        self.size = None
        self.count = 0
        threading.Thread(target=self.run, daemon=True).start()

    def config(self, on, name):
        name = ''.join(ch for ch in str(name or '') if ch.isprintable())[:60].strip() or 'Setlist'
        with self.lock:
            self.want = bool(on) and NDI_OK
            if name != self.name:
                self.name = name
                self.size = None   # nouveau nom : on recrée la source
            if not self.want:
                self.frame = None

    def push(self, data):
        if not NDI_OK or not self.want or len(data) > 16_000_000:
            return
        try:
            im = Image.open(io.BytesIO(data))
            im.load()
            if im.width > 3840 or im.height > 2160:
                return
            arr = np.array(im.convert('RGBA'), dtype=np.uint8, order='C')   # copie modifiable (NDI refuse un tableau en lecture seule)
        except Exception:
            return
        with self.lock:
            self.frame = arr

    def _close(self):
        if self.sender is not None:
            try:
                self.sender.close()
            except Exception:
                pass
        self.sender = None
        self.size = None

    def run(self):
        t_stat, n_stat = time.time(), 0
        while True:
            with self.lock:
                want, frame, name = self.want, self.frame, self.name
            if not want or frame is None:
                if self.sender is not None:
                    self._close()
                ST.set(ndi_on=False, ndi_rx=0, ndi_fps=0.0, ndi_res='')
                time.sleep(0.2)
                continue
            h, w = frame.shape[:2]
            if self.sender is None or self.size != (w, h, name):
                self._close()
                try:
                    vf = VideoSendFrame()
                    vf.set_resolution(w, h)
                    vf.set_frame_rate(Fraction(self.FPS, 1))
                    vf.set_fourcc(FourCC.RGBA)
                    s = Sender(name)
                    s.set_video_frame(vf)
                    s.open()
                    self.sender, self.size = s, (w, h, name)
                    ST.set(ndi_name=name, ndi_res='%d×%d' % (w, h))
                except Exception as e:
                    ST.set(ndi_on=False, last='NDI impossible : %s' % e)
                    time.sleep(2)
                    continue
            try:
                self.sender.write_video(frame.ravel())   # cadencé par NDI (25 images / s)
            except Exception as e:
                ST.set(last='NDI : envoi impossible (%s)' % e)
                self._close()
                time.sleep(1)
                continue
            n_stat += 1
            now = time.time()
            if now - t_stat >= 1:
                try:
                    rx = self.sender.get_num_connections(0)
                except Exception:
                    rx = 0
                ST.set(ndi_on=True, ndi_rx=rx, ndi_fps=round(n_stat / (now - t_stat), 1))
                t_stat, n_stat = now, 0


NDI = NDIOut()


# ── écran du concert dessiné par le pont (la page envoie seulement l'état) ───
FONT_FILES = {
    True: ['C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
           '/Library/Fonts/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'],
    False: ['C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/arial.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf',
            '/Library/Fonts/Arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'],
}
_fonts = {}


def font(px, bold=True):
    px = max(8, int(px))
    k = (px, bold)
    if k not in _fonts:
        f = None
        for p in FONT_FILES[bold]:
            if os.path.isfile(p):
                try:
                    f = ImageFont.truetype(p, px)
                    break
                except Exception:
                    pass
        if f is None:
            try:
                f = ImageFont.load_default(size=px)
            except Exception:
                f = ImageFont.load_default()
        _fonts[k] = f
    return _fonts[k]


def mmss(sec):
    sec = max(0, int(sec))
    return '%d:%02d' % (sec // 60, sec % 60)


def col(c, dflt=(68, 68, 68)):
    try:
        return ImageColor.getrgb(str(c))[:3]
    except Exception:
        return dflt


def ec(c):
    # couleurs d'événement lisibles sur fond noir (comme la page)
    c = str(c or '').lower()
    return '#bbbbbb' if c == '#444444' else '#b58cf2' if c == '#8a3fd1' else (c or '#bbbbbb')


def render_scene(sc, W, H, bg, now):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0 if bg == 'alpha' else 255))
    g = ImageDraw.Draw(im)
    k = H / 720

    def tw(t, f):
        return g.textlength(t, font=f)

    def txt(t, x, y, px, c, bold=True, al='left', maxw=None):
        t = str(t)
        sz = px
        f = font(sz * k, bold)
        while maxw and sz > 12 and tw(t, f) > maxw:
            sz -= 2
            f = font(sz * k, bold)
        w = tw(t, f)
        xx = x - w if al == 'right' else x - w / 2 if al == 'center' else x
        g.text((xx, y), t, font=f, fill=col(c, (255, 255, 255)), anchor='ls')
        return w

    if not sc:
        txt('En attente du concert', W / 2, H / 2, 48, '#666666', al='center')
        return im
    run = bool(sc.get('run'))
    hold = sc.get('hold')
    se = (float(hold) if hold is not None else max(0.0, now - float(sc.get('s0') or 0) / 1000)) if run else 0.0
    dur = float(sc.get('dur') or 0)
    x0, wmax = 48 * k, W - 96 * k
    txt(('PERF · ' if sc.get('drag') else '') + str(sc.get('grp') or '').upper(), x0, 64 * k, 36, '#f0b44c', maxw=wmax - 200 * k)
    txt(sc.get('pos') or '', W - x0, 64 * k, 28, '#999999', al='right')
    bands = [b for b in (sc.get('bands') or []) if b][:12]
    if run:   # événement « Couleur » en cours : ses couleurs remplacent celles de l'ambiance (comme sur la page)
        cc = [e for e in (sc.get('ev') or []) if isinstance(e, list) and len(e) > 4 and e[4] and float(e[0]) <= se]
        if cc:
            bands = list(cc[-1][4])[:12]
    for i, b in enumerate(bands):
        g.rectangle([x0 + i * wmax / len(bands), 88 * k, x0 + (i + 1) * wmax / len(bands), 102 * k], fill=col(b))
    txt(sc.get('title') or '—', x0, 210 * k, 104, '#ffffff', maxw=wmax)
    try:
        bpm = float(sc.get('bpm') or 0)
    except (TypeError, ValueError):
        bpm = 0
    bw0 = 0
    if 0 < bpm <= 400:   # BPM du morceau, à droite de la ligne d'ambiance, avec un point qui bat au tempo pendant le morceau
        bt = '%g BPM' % round(bpm, 1)
        bw0 = txt(bt, W - x0, 268 * k, 40, '#ffffff', al='right') + 40 * k
        if run and int((se * bpm / 60.0) * 2) % 2 == 0:
            r0 = 11 * k
            g.ellipse([W - x0 - bw0 + 4 * k, 254 * k - r0, W - x0 - bw0 + 4 * k + 2 * r0, 254 * k + r0], fill=(240, 180, 76))
    if sc.get('amb'):
        txt(sc['amb'], x0, 268 * k, 40, '#f0b44c', False, maxw=wmax - bw0)
    if sc.get('arm'):
        txt('EN ATTENTE', x0, 420 * k, 96, '#f0b44c')
    elif run:
        cw = txt(mmss(se), x0, 420 * k, 120, '#ffffff')
        if sc.get('durTxt'):
            txt('/ ' + str(sc['durTxt']), x0 + cw + 24 * k, 420 * k, 44, '#888888', False)
    else:
        txt(sc.get('durTxt') or '', x0, 420 * k, 60, '#888888', False)
    notes = str(sc.get('notes') or '').strip()
    if notes:   # option de la page : notes du morceau, à droite du chrono
        nx0, nw = x0 + wmax * 0.52, wmax * 0.48
        txt('NOTES', nx0, 306 * k, 20, '#f0b44c')
        wrap_n = notes.replace('\n', ' ')
        f = font(28 * k, False)
        words, L, cur = wrap_n.split(), [], ''
        for wd in words:
            t2 = (cur + ' ' + wd) if cur else wd
            if tw(t2, f) > nw and cur:
                L.append(cur)
                cur = wd
            else:
                cur = t2
        if cur:
            L.append(cur)
        if len(L) > 4:
            L = L[:4]
            L[-1] = L[-1][:-1] + '…'
        for n, l in enumerate(L):
            g.text((nx0, 342 * k + n * 33 * k), l, font=f, fill=(255, 255, 255), anchor='ls')
    py = 450 * k
    g.rectangle([x0, py, x0 + wmax, py + 10 * k], fill=(51, 51, 51))
    if dur and run:
        g.rectangle([x0, py, x0 + min(1, se / dur) * wmax, py + 10 * k], fill=(240, 180, 76))
    ev = [e for e in (sc.get('ev') or []) if isinstance(e, list) and len(e) >= 2][:200]
    if dur:
        for e in ev:
            x = x0 + min(1, float(e[0]) / dur) * wmax
            g.rectangle([x - 2 * k, py - 8 * k, x + 2 * k, py + 18 * k], fill=col(e[3] if len(e) > 3 else '#888'))

    def box(x, y, w, h, fill, bd):
        g.rounded_rectangle([x, y, x + w, y + h], radius=10 * k, fill=col(fill), outline=col(bd), width=max(1, int(2 * k)))

    def wrap(t, x, y, px, c, maxw, lines):
        f = font(px * k, False)
        words, L, cur = str(t or '').split(), [], ''
        for wd in words:
            t2 = (cur + ' ' + wd) if cur else wd
            if tw(t2, f) > maxw and cur:
                L.append(cur)
                cur = wd
            else:
                cur = t2
        if cur:
            L.append(cur)
        if len(L) > lines:
            L = L[:lines]
            lt = L[-1]
            while lt and tw(lt + '…', f) > maxw:
                lt = lt[:-1]
            L[-1] = lt + '…'
        for n, l in enumerate(L):
            g.text((x, y + n * px * 1.18 * k), l, font=f, fill=col(c, (255, 255, 255)), anchor='ls')

    def lab(e, x, y, maxw):
        txt('● ' + str(e[1]), x, y, 32, ec(e[3] if len(e) > 3 else ''), maxw=maxw)
        if len(e) > 2 and e[2]:
            wrap(e[2], x, y + 34 * k, 24, '#ffffff', maxw, 2)

    by, bh, gap, ix = 468 * k, 154 * k, 16 * k, 18 * k
    bw = (wmax - gap) / 2
    if sc.get('arm'):
        box(x0, by, wmax, bh, '#21190a', '#f0b44c')
        txt('PROCHAINE PERF', x0 + ix, by + 32 * k, 22, '#f0b44c')
        txt('« Lancer la perf » quand elle démarre', x0 + ix, by + 86 * k, 34, '#ffffff', False, maxw=wmax - 2 * ix)
    elif ev:
        cu = [e for e in ev if run and float(e[0]) <= se]
        cu = cu[-1] if cu else None
        nxl = [e for e in ev if float(e[0]) > se or not run]
        nx = nxl[0] if nxl else None
        box(x0, by, bw, bh, '#151515', '#2a2a2a')
        txt('EN COURS' + (' · depuis ' + mmss(cu[0]) if cu else ''), x0 + ix, by + 32 * k, 22, '#888888')
        if cu:
            lab(cu, x0 + ix, by + 72 * k, bw - 2 * ix)
        else:
            txt('—', x0 + ix, by + 72 * k, 32, '#666666', False)
        bx = x0 + bw + gap
        if nx:
            left = float(nx[0]) - se
            frm = float(cu[0]) if cu else 0
            fr = max(0, min(1, (se - frm) / max(1, float(nx[0]) - frm))) if run else 0
            st = '' if not run else 'go' if left <= 3 else 'sb' if left <= 10 else ''
            blink = st == 'go' and int(now * 2) % 2
            bgc = ('#4a1410' if blink else '#2a0f0c') if st == 'go' else '#21190a' if st == 'sb' else '#151515'
            bd = '#ff5b4b' if st == 'go' else '#f0b44c' if st == 'sb' else '#2a2a2a'
            hc = '#ff6b5b' if st == 'go' else '#f0b44c' if st == 'sb' else '#888888'
            box(bx, by, bw, bh, bgc, bd)
            txt(('GO' if st == 'go' else 'STANDBY' if st == 'sb' else 'SUIVANTE') + ' · ' + mmss(nx[0]), bx + ix, by + 32 * k, 22, hc)
            cd = ('%.1f' % max(0, left) if left < 10 else mmss(math.ceil(left))) if run else ''
            if cd:
                txt(cd, bx + bw - ix, by + 50 * k, 52, hc if st else '#ffffff', al='right')
            lab(nx, bx + ix, by + 72 * k, bw - 2 * ix - (150 * k if cd else 0))
            if fr > 0:
                g.rectangle([bx + 2 * k, by + bh - 7 * k, bx + 2 * k + (bw - 4 * k) * fr, by + bh - 2 * k], fill=col('#ff5b4b' if st == 'go' else '#f0b44c' if st == 'sb' else '#555555'))
        else:
            box(bx, by, bw, bh, '#151515', '#2a2a2a')
            txt('SUIVANTE', bx + ix, by + 32 * k, 22, '#888888')
            txt('plus de consigne', bx + ix, by + 72 * k, 28, '#666666', False)
    g.rectangle([0, H - 92 * k, W, H - 91 * k], fill=(34, 34, 34))
    msg = sc.get('msg') if isinstance(sc.get('msg'), dict) else None
    if msg and msg.get('t'):   # option de la page : dernière consigne du tchat, 20 s à la place de « Ensuite »
        a = float(msg.get('a') or 0)
        blink = a < 4 and int(now * 2) % 2
        g.rectangle([0, H - 91 * k, W, H], fill=(200, 60, 40) if blink else (150, 40, 25))
        who = str(msg.get('n') or '')[:30]
        ww = txt(who + ' :', x0, H - 32 * k, 34, '#ffd7cf', maxw=300 * k) if who else 0
        txt(str(msg.get('t'))[:140], x0 + ww + (16 * k if who else 0), H - 30 * k, 44, '#ffffff', maxw=wmax - ww - 16 * k)
        return im
    nt = sc.get('next') or ''
    txt('Ensuite : ' + nt if nt else (sc.get('end') or 'Fin du set'), x0, H - 36 * k, 36, '#aaaaaa', False, maxw=wmax)
    return im


# ── synchro entre appareils (relais ntfy.sh chiffré, code 🔗 de la setlist) : le pont la suit lui-même ──
try:
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    SYNC_OK, SYNC_ERR = True, ''
except Exception as e:
    SYNC_OK, SYNC_ERR = False, str(e)


def sync_keys(code):
    import hashlib
    topic = 'ttzs' + hashlib.sha256(('ttz-sync:' + code).encode()).hexdigest()[:28]
    key = hashlib.pbkdf2_hmac('sha256', code.encode(), b'ttz-setlist-sync', 50000, 32)
    return topic, key


class Sync:
    """Écoute le salon de synchro (mêmes messages que les pages) : morceau, groupe et chrono envoyés par les autres appareils."""
    def __init__(self):
        self.lock = threading.Lock()
        self.code = ''
        self.st = None           # dernier état reçu : {g, gi, i, t0, s0, hold, at}
        self.ok = False
        self.gen = 0
        threading.Thread(target=self.run, daemon=True).start()

    def set_code(self, code):
        code = ''.join(ch for ch in str(code or '') if ch.isalnum())[:16].lower()
        with self.lock:
            if code != self.code:
                self.code, self.gen, self.st, self.ok = code, self.gen + 1, None, False

    def run(self):
        import ssl, urllib.request, base64
        try:
            import certifi
            ctx = ssl.create_default_context(cafile=certifi.where())   # certificats fournis avec l'application (Mac compris)
        except Exception:
            ctx = ssl.create_default_context()
        while True:
            with self.lock:
                code, gen = self.code, self.gen
            if not code or not SYNC_OK:
                time.sleep(1)
                continue
            topic, key = sync_keys(code)
            try:
                req = urllib.request.Request('%s/%s/json?since=20s' % (os.environ.get('PONT_NTFY', 'https://ntfy.sh').rstrip('/'), topic), headers={'User-Agent': 'pont-regie/' + VERSION})
                with urllib.request.urlopen(req, timeout=70, context=ctx) as r:
                    self.ok = True
                    for line in r:
                        with self.lock:
                            if gen != self.gen:
                                break
                        try:
                            n = json.loads(line)
                            if n.get('event') != 'message' or not n.get('message'):
                                continue
                            raw = base64.b64decode(n['message'])
                            d = json.loads(AESGCM(key).decrypt(raw[:12], raw[12:], None))
                        except Exception:
                            continue
                        if not isinstance(d, dict) or d.get('k') != 'state' or abs(time.time() * 1000 - float(d.get('ts') or 0)) > 15000:
                            continue
                        lv = d.get('lv') if isinstance(d.get('lv'), dict) else None
                        ph = d.get('ph')   # pause de la page (télécommande) : chrono figé à ph secondes
                        hold = float(ph) if isinstance(ph, (int, float)) else float(lv.get('pos') or 0) if lv and not lv.get('play') and lv.get('pos') is not None else None
                        with self.lock:
                            self.st = {'g': str(d.get('g') or ''), 'gi': d.get('gi'), 'i': d.get('i'), 't0': d.get('t0'), 's0': d.get('s0'), 'hold': hold, 'at': time.time()}
                        ST.set(last='Synchro : %s · morceau %s' % (d.get('g') or '?', (d.get('i') or 0) + 1))
            except Exception:
                self.ok = False
                time.sleep(3)


SYNC = Sync()


def scene_from(bundle, st):
    # l'écran du concert recalculé à partir de la soirée (envoyée par la page) et du dernier état de la synchro
    G = bundle.get('groups') or []
    gi = next((k for k, g in enumerate(G) if str(g.get('name') or '').lower() == st['g'].lower()), None)
    if gi is None and isinstance(st.get('gi'), int) and 0 <= st['gi'] < len(G):
        gi = st['gi']
    if gi is None:
        return None
    rows = G[gi].get('rows') or []
    try:
        i = max(0, min(len(rows) - 1, int(st.get('i') or 0)))
    except (TypeError, ValueError):
        i = 0
    if not rows:
        return None
    r = rows[i]
    drag = bool(bundle.get('drag'))
    s0 = float(st.get('s0') or 0)
    arm = drag and not s0
    nt = ''
    ordl = [tuple(x) for x in (bundle.get('ord') or []) if isinstance(x, list) and len(x) == 2]
    if drag and ordl and (gi, i) in ordl:
        k = ordl.index((gi, i)) + 1
        if k < len(ordl):
            g2, i2 = ordl[k]
            try:
                nt = ((G[g2]['name'] + ' · ') if g2 != gi else '') + G[g2]['rows'][i2]['t']
            except Exception:
                nt = ''
    elif i + 1 < len(rows):
        nt = rows[i + 1].get('t') or ''
    elif drag and gi + 1 < len(G):
        nt = G[gi + 1].get('name') or ''
    return {'grp': G[gi].get('name') or '', 'drag': 1 if drag else 0, 'pos': '%d / %d' % (i + 1, len(rows)), 'bands': r.get('bands') or [],
            'title': r.get('t') or '—', 'amb': r.get('amb') or '', 'dur': r.get('dur') or 0, 'durTxt': r.get('durTxt') or '', 'arm': 1 if arm else 0,
            'run': 1 if (st.get('t0') and s0 and not arm) else 0, 's0': s0, 'hold': st.get('hold'), 'ev': r.get('ev') or [], 'next': nt,
            'end': 'Fin du show' if drag else 'Fin du set'}


class Scene:
    """État du concert reçu de la page ; un fil le dessine 10 fois par seconde pour la source NDI, même si la page se ferme."""
    def __init__(self):
        self.lock = threading.Lock()
        self.on = False          # la page a envoyé un état : c'est le pont qui dessine
        self.sc, self.w, self.h, self.bg = None, 1280, 720, 'black'
        self.at = 0              # dernière fois que la page a envoyé l'état
        self.bundle = None       # toute la soirée (pour suivre la synchro sans la page)
        threading.Thread(target=self.run, daemon=True).start()

    def set(self, sc, w, h, bg):
        try:
            w, h = int(w), int(h)
        except (TypeError, ValueError):
            w, h = 1280, 720
        if (w, h) not in ((1280, 720), (1920, 1080)):
            w, h = 1280, 720
        with self.lock:
            self.on = True
            self.sc = sc if isinstance(sc, dict) else None
            self.w, self.h, self.bg = w, h, 'alpha' if bg == 'alpha' else 'black'
            self.at = time.time()
        ST.set(last='Écran du concert : ' + ((self.sc or {}).get('title') or 'en attente'))

    def set_bundle(self, b):
        if isinstance(b, dict) and isinstance(b.get('groups'), list):
            with self.lock:
                self.bundle = b
            SYNC.set_code(b.get('code'))

    def current(self):
        # la page envoie l'état (toutes les 3 s au moins) : c'est lui qui compte ; sinon la synchro plus récente que la page
        with self.lock:
            sc, at, b = self.sc, self.at, self.bundle
        st = SYNC.st
        if b and st and st['at'] > at + 1 and time.time() - at > 4:
            try:
                return scene_from(b, st) or sc
            except Exception:
                return sc
        return sc

    def run(self):
        while True:
            with self.lock:
                on, w, h, bg = self.on, self.w, self.h, self.bg
            sc = self.current() if on else None
            if on and NDI_OK and NDI.want:
                try:
                    arr = np.array(render_scene(sc, w, h, bg, time.time()), dtype=np.uint8, order='C')
                    with NDI.lock:
                        NDI.frame = arr
                except Exception as e:
                    ST.set(last='Dessin de l\'écran impossible : %s' % e)
                    time.sleep(1)
            time.sleep(0.1)


SCENE = Scene()


# ── réseau (asyncio, dans un fil à part) ─────────────────────────────────────
class Bridge:
    def __init__(self, port):
        self.port = port
        self.clients = set()
        self.loop = None
        self.udp = None

    async def send_all(self, m):
        raw = json.dumps(m)
        for ws in list(self.clients):
            try:
                await ws.send(raw)
            except Exception:
                self.clients.discard(ws)

    def osc_in(self, data):
        try:
            msgs = osc_parse(data)
        except Exception:
            return
        for a, args in msgs:
            m = osc_command(a, args)
            if m is None:
                ST.set(last='OSC ignoré : %s %s' % (a, ' '.join(map(str, args))))
                continue
            ST.set(last='OSC %s %s%s' % (a, ' '.join(map(str, args)), '' if self.clients else ' (aucune page connectée)'))
            asyncio.ensure_future(self.send_all(m))

    async def osc_listen(self, port):
        if self.udp is not None:
            self.udp.close()
            self.udp = None
        bridge = self

        class P(asyncio.DatagramProtocol):
            def datagram_received(self, data, addr):
                bridge.osc_in(data)
        try:
            self.udp, _ = await self.loop.create_datagram_endpoint(P, local_addr=('0.0.0.0', port))
            self.port = port
            ST.set(osc_port=port, osc_err='')
            await self.send_all({'k': 'hello', 'port': port, 'ndi': NDI_OK, 'draw': 1, 'v': VERSION})
        except OSError as e:
            ST.set(osc_port=port, osc_err='port %d occupé ou refusé (%s)' % (port, e.strerror or e))

    def set_port(self, port):
        if self.loop:
            asyncio.run_coroutine_threadsafe(self.osc_listen(port), self.loop)

    async def handler(self, ws):
        self.clients.add(ws)
        ST.set(pages=len(self.clients))
        try:
            await ws.send(json.dumps({'k': 'hello', 'port': self.port, 'ndi': NDI_OK, 'draw': 1, 'v': VERSION}))
            async for msg in ws:
                if isinstance(msg, (bytes, bytearray)):
                    if not SCENE.on:
                        NDI.push(bytes(msg))   # image de l'écran du concert (ancienne page, qui dessine elle-même)
                    continue
                try:
                    m = json.loads(msg)
                except ValueError:
                    continue
                if isinstance(m, dict) and m.get('k') == 'show':
                    SCENE.set_bundle(m.get('b'))
                    continue
                if isinstance(m, dict) and m.get('k') == 'scene':
                    SCENE.set(m.get('s'), m.get('w'), m.get('h'), m.get('bg'))
                    continue
                if isinstance(m, dict) and m.get('k') == 'gma':
                    GMA.update(m)
                    continue
                if isinstance(m, dict) and m.get('k') == 'ndi':
                    NDI.config(m.get('on'), m.get('name'))
                    s = ST.snap()
                    await ws.send(json.dumps({'k': 'ndist', 'ok': NDI_OK, 'err': NDI_ERR[:200], 'rx': s['ndi_rx']}))
        except Exception:
            pass
        finally:
            self.clients.discard(ws)
            ST.set(pages=len(self.clients))
            if not self.clients and not SCENE.on:
                NDI.config(False, NDI.name)   # plus de page (ancienne page qui dessine elle-même) : la source NDI s'arrête
            # avec l'écran dessiné par le pont : la source NDI reste, avec le dernier état du concert (le chrono continue)

    async def stats(self):
        while True:   # nombre de récepteurs NDI, pour l'afficher dans la page
            await asyncio.sleep(2)
            if self.clients:
                s = ST.snap()
                await self.send_all({'k': 'ndist', 'ok': NDI_OK, 'on': s['ndi_on'], 'rx': s['ndi_rx']})

    async def main(self):
        self.loop = asyncio.get_running_loop()
        await self.osc_listen(self.port)
        async with websockets.serve(self.handler, WS_HOST, WS_PORT, origins=ORIGINS, max_size=16_000_000):
            await self.stats()

    def start(self):
        def run():
            try:
                asyncio.run(self.main())
            except OSError as e:
                ST.set(last='Impossible d\'ouvrir %s:%d (déjà lancé ?) : %s' % (WS_HOST, WS_PORT, e))
        threading.Thread(target=run, daemon=True).start()


# ── fenêtre ──────────────────────────────────────────────────────────────────
def tk_paths():
    # application Windows (PyInstaller) : montrer à Tcl/Tk où sont ses fichiers, même si la variable d'environnement
    # n'est pas posée (sinon « Can't find a usable tk.tcl » au démarrage)
    base = getattr(sys, '_MEIPASS', None) or (os.path.dirname(os.path.abspath(__file__)) if '__compiled__' in globals() else None)
    if not base:
        return
    for var, sub in (('TCL_LIBRARY', '_tcl_data'), ('TK_LIBRARY', '_tk_data')):
        d = os.path.join(base, sub)
        if os.path.isfile(os.path.join(d, 'init.tcl' if sub == '_tcl_data' else 'tk.tcl')):
            os.environ[var] = d
    # Nuitka : dossiers « tcl » et « tk » à côté du programme
    for var, sub, f in (('TCL_LIBRARY', 'tcl', 'init.tcl'), ('TK_LIBRARY', 'tk', 'tk.tcl')):
        d = os.path.join(base, sub)
        if var not in os.environ and os.path.isfile(os.path.join(d, f)):
            os.environ[var] = d


def gui(bridge):
    tk_paths()
    import tkinter as tk
    root = tk.Tk()
    root.title('Pont régie')
    root.resizable(False, False)
    pad = {'padx': 12, 'pady': 4, 'sticky': 'w'}
    tk.Label(root, text='Pont régie — OSC et NDI pour la setlist', font=('TkDefaultFont', 13, 'bold')).grid(row=0, column=0, columnspan=3, **pad)
    tk.Label(root, text='Port OSC :').grid(row=1, column=0, **pad)
    pv = tk.StringVar(value=str(bridge.port))
    tk.Entry(root, textvariable=pv, width=7).grid(row=1, column=1, **pad)

    def apply():
        try:
            p = int(pv.get())
            if not 1 <= p <= 65535:
                raise ValueError
        except ValueError:
            return
        c = conf_load(); c['port'] = p; conf_save(c)
        bridge.set_port(p)
    tk.Button(root, text='Appliquer', command=apply).grid(row=1, column=2, **pad)
    lines = [tk.Label(root, justify='left', anchor='w', width=60, wraplength=470) for _ in range(5)]   # texte long : à la ligne, jamais coupé
    for i, l in enumerate(lines):
        l.grid(row=2 + i, column=0, columnspan=3, **pad)
    tk.Label(root, text='NDI® est une marque déposée de Vizrt NDI AB — ndi.video', fg='#777').grid(row=8, column=0, columnspan=3, **pad)

    def tick():
        s = ST.snap()
        lines[0].config(text='OSC : ' + (s['osc_err'] or 'reçu sur le port %d (toutes les cartes réseau)' % s['osc_port']), fg='#a00' if s['osc_err'] else '#000')
        lines[1].config(text='Page setlist : ' + ('%d connectée(s)' % s['pages'] if s['pages'] else 'aucune — ouvre la setlist dans Chrome ou Edge, sur cet ordinateur'))
        if not NDI_OK:
            lines[2].config(text='NDI : indisponible (%s)' % NDI_ERR[:70], fg='#a00')
        elif s['ndi_on']:
            lines[2].config(text='NDI : « %s » %s · %s img/s · %d récepteur(s)' % (s['ndi_name'], s['ndi_res'], s['ndi_fps'], s['ndi_rx']), fg='#060')
        else:
            lines[2].config(text='NDI : prêt — à activer dans la setlist (🎵 ▸ Pont régie ▸ Écran du concert en NDI)', fg='#000')
        lines[3].config(text='Dernier message : ' + (s['last'] or '—'))
        lines[4].config(text='Version %s · la page se connecte sur %s:%d' % (VERSION, WS_HOST, WS_PORT), fg='#777')
        root.after(500, tick)
    tick()
    root.mainloop()


def main():
    args = sys.argv[1:]
    if '--ndicheck' in args:   # contrôle de l'application construite : la bibliothèque NDI est-elle chargée ?
        with open('ndicheck.txt', 'w', encoding='utf-8') as fh:
            fh.write('ok' if NDI_OK else NDI_ERR)
        sys.exit(0 if NDI_OK else 3)
    if '--synccheck' in args:   # contrôle de l'application construite : déchiffrement de la synchro et certificats HTTPS
        ok = SYNC_OK
        try:
            import certifi, ssl
            ssl.create_default_context(cafile=certifi.where())
        except Exception as e:
            ok = False
            SYNC_ERR2 = str(e)
        with open('synccheck.txt', 'w', encoding='utf-8') as fh:
            fh.write('ok' if ok else SYNC_ERR)
        sys.exit(0 if ok else 4)
    if '--tkcheck' in args:   # contrôle de l'application construite : la fenêtre Tk peut-elle s'ouvrir ?
        tk_paths()
        import tkinter
        tkinter.Tk().destroy()
        sys.exit(0)
    port = conf_load().get('port', 8000)
    if '--port' in args:
        try:
            port = int(args[args.index('--port') + 1])
        except (IndexError, ValueError):
            pass
    elif args and args[0].isdigit():
        port = int(args[0])
    bridge = Bridge(port)
    bridge.start()
    if '--nogui' in args:
        print('Pont régie %s · OSC port %d · page ws://%s:%d · NDI %s · Ctrl+C pour arrêter' % (VERSION, port, WS_HOST, WS_PORT, 'prêt' if NDI_OK else 'indisponible : ' + NDI_ERR))
        try:
            last = ''
            while True:
                time.sleep(1)
                s = ST.snap()
                if s['last'] != last:
                    last = s['last']; print(last)
        except KeyboardInterrupt:
            return
    gui(bridge)


if __name__ == '__main__':
    main()
