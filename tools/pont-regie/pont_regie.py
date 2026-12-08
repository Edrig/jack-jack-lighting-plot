#!/usr/bin/env python3
"""Pont régie : OSC → setlist, et écran du concert → NDI.

Petit programme pour Mac et Windows, à lancer sur l'ordinateur où la setlist est ouverte (Chrome / Edge).
  • OSC : reçoit l'OSC du réseau (grandMA3, QLab, TouchOSC…) et passe les commandes à la page
    (/setlist/next, /prev, /go n, /start, /stop, /artist n).
  • NDI : la page dessine l'écran du concert (sans boutons) et l'envoie ici ; il est publié comme
    source NDI sur le réseau (OBS, vMix, Resolume, NDI Studio Monitor…), avec fond transparent possible.

La page se connecte en local seulement (127.0.0.1:20811). Version Python : pip install websockets cyndilib numpy pillow
puis python pont_regie.py  (options : --port 9000, --nogui).

NDI® est une marque déposée de Vizrt NDI AB — https://ndi.video/
"""
import asyncio, io, json, os, struct, sys, threading, time

try:
    import websockets
except ImportError:
    sys.exit('Il manque un module : pip install websockets')

try:   # NDI facultatif : sans lui, le pont fait seulement l'OSC
    import numpy as np
    from fractions import Fraction
    from PIL import Image
    from cyndilib.sender import Sender
    from cyndilib.video_frame import VideoSendFrame
    from cyndilib.wrapper.ndi_structs import FourCC
    NDI_OK, NDI_ERR = True, ''
except ImportError as e:   # lancé avec Python sans les modules : dire quoi installer
    NDI_OK, NDI_ERR = False, ('modules manquants : pip install -r requirements.txt (ou prends l\'application de la release)' if getattr(e, 'name', '') in ('cyndilib', 'numpy', 'PIL') else str(e))
except Exception as e:   # bibliothèque NDI introuvable
    NDI_OK, NDI_ERR = False, str(e)

VERSION = '1.4'
WS_HOST, WS_PORT = '127.0.0.1', 20811
ORIGINS = ['https://edrig.github.io', 'http://localhost:8765', None]
CMDS = {'next', 'prev', 'go', 'start', 'stop', 'artist'}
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
    if parts[0] in ('next', 'prev', 'start', 'stop') and args and isinstance(args[0], (int, float)) and args[0] == 0:
        return None
    m = {'k': 'osc', 'c': parts[0]}
    if parts[0] in ('go', 'artist'):
        try:
            m['n'] = max(1, min(999, int(float(args[0]))))
        except (IndexError, ValueError, TypeError):
            return None
    return m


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
            await self.send_all({'k': 'hello', 'port': port, 'ndi': NDI_OK, 'v': VERSION})
        except OSError as e:
            ST.set(osc_port=port, osc_err='port %d occupé ou refusé (%s)' % (port, e.strerror or e))

    def set_port(self, port):
        if self.loop:
            asyncio.run_coroutine_threadsafe(self.osc_listen(port), self.loop)

    async def handler(self, ws):
        self.clients.add(ws)
        ST.set(pages=len(self.clients))
        try:
            await ws.send(json.dumps({'k': 'hello', 'port': self.port, 'ndi': NDI_OK, 'v': VERSION}))
            async for msg in ws:
                if isinstance(msg, (bytes, bytearray)):
                    NDI.push(bytes(msg))   # image de l'écran du concert
                    continue
                try:
                    m = json.loads(msg)
                except ValueError:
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
            if not self.clients:
                NDI.config(False, NDI.name)   # plus de page : la source NDI s'arrête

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
