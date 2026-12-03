# -*- coding: utf-8 -*-
"""PlanFeu : Ableton Live 11 → page setlist du plan feu, en direct.

Ce script tourne dans Live (Préférences ▸ Link, Tempo & MIDI ▸ Surface de contrôle ▸ PlanFeu).
Il ouvre un petit serveur WebSocket sur l'ordinateur lui-même (127.0.0.1:20810) et envoie à la page :
  - lecture / arrêt, tempo, position du morceau (temps) ;
  - la piste et le clip audio en cours : noms, position dans le clip (secondes si Warp coupé), longueur ;
  - la forme d'onde du fichier du clip (WAV / AIFF), calculée en tâche de fond.
La page peut envoyer : play, stop, continue.

Écrit pour le Python embarqué de Live 11 (3.7) : bibliothèque standard uniquement.
Rien n'est accessible depuis le réseau : écoute sur 127.0.0.1, origine de page vérifiée.
"""
from __future__ import absolute_import, print_function

import base64
import json
import os
import socket
import struct
import time

# Le Python embarqué de Live n'a pas forcément tous les modules : rien d'indispensable ne doit faire échouer le chargement
try:
    import threading
except Exception:
    threading = None
try:
    import hashlib
    _sha1 = lambda b: hashlib.sha1(b).digest()
    _sha1(b'')
except Exception:
    def _sha1(data):
        """SHA-1 en Python pur (repli si hashlib manque)."""
        h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0]
        ml = len(data) * 8
        data = bytes(data) + b'\x80' + b'\x00' * ((55 - len(data)) % 64) + struct.pack('>Q', ml)
        rol = lambda x, n: ((x << n) | (x >> (32 - n))) & 0xFFFFFFFF
        for i in range(0, len(data), 64):
            w = list(struct.unpack('>16I', data[i:i + 64]))
            for j in range(16, 80):
                w.append(rol(w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16], 1))
            a, b, c, d, e = h
            for j in range(80):
                if j < 20:
                    f, k = (b & c) | (~b & d), 0x5A827999
                elif j < 40:
                    f, k = b ^ c ^ d, 0x6ED9EBA1
                elif j < 60:
                    f, k = (b & c) | (b & d) | (c & d), 0x8F1BBCDC
                else:
                    f, k = b ^ c ^ d, 0xCA62C1D6
                a, b, c, d, e = (rol(a, 5) + f + e + k + w[j]) & 0xFFFFFFFF, a, rol(b, 30), c, d
            h = [(x + y) & 0xFFFFFFFF for x, y in zip(h, [a, b, c, d, e])]
        return b''.join(struct.pack('>I', x) for x in h)

HOST, PORT = '127.0.0.1', 20810
ORIGINS = ('https://edrig.github.io', 'http://localhost:8765', 'http://127.0.0.1:8765')
GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
NPEAKS = 600
SEND_EVERY = 0.1          # s : 10 états par seconde


# ── WebSocket minimal (texte seulement) ──
class Client(object):
    def __init__(self, sock):
        self.sock = sock
        self.buf = b''
        self.ok = False      # poignée de main faite
        self.out = b''
        self.dead = False

    def send_text(self, txt):
        data = txt.encode('utf-8')
        n = len(data)
        if n < 126:
            head = struct.pack('!BB', 0x81, n)
        elif n < 65536:
            head = struct.pack('!BBH', 0x81, 126, n)
        else:
            head = struct.pack('!BBQ', 0x81, 127, n)
        self.out += head + data
        if len(self.out) > 4 * 1024 * 1024:   # page qui ne lit plus : on coupe
            self.dead = True

    def flush(self):
        if not self.out or self.dead:
            return
        try:
            n = self.sock.send(self.out)
            self.out = self.out[n:]
        except (BlockingIOError, InterruptedError):
            pass
        except Exception:
            self.dead = True

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass
        self.dead = True


def handshake(cl):
    """Renvoie True quand la poignée de main est faite ; ferme si refusée."""
    if b'\r\n\r\n' not in cl.buf:
        if len(cl.buf) > 8192:
            cl.close()
        return False
    head, cl.buf = cl.buf.split(b'\r\n\r\n', 1)
    lines = head.decode('latin-1').split('\r\n')
    h = {}
    for l in lines[1:]:
        if ':' in l:
            k, v = l.split(':', 1)
            h[k.strip().lower()] = v.strip()
    key, origin = h.get('sec-websocket-key'), h.get('origin', '')
    if not key or h.get('upgrade', '').lower() != 'websocket' or (origin and origin not in ORIGINS):
        try:
            cl.sock.send(b'HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n')
        except Exception:
            pass
        cl.close()
        return False
    acc = base64.b64encode(_sha1((key + GUID).encode('ascii'))).decode('ascii')
    cl.out += ('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
               'Sec-WebSocket-Accept: %s\r\n\r\n' % acc).encode('ascii')
    cl.ok = True
    return True


def frames(cl):
    """Messages texte complets reçus de la page (masqués, non fragmentés)."""
    out = []
    while True:
        b = cl.buf
        if len(b) < 2:
            break
        op, ln = b[0] & 0x0F, b[1] & 0x7F
        masked, i = b[1] & 0x80, 2
        if ln == 126:
            if len(b) < 4:
                break
            ln, i = struct.unpack('!H', b[2:4])[0], 4
        elif ln == 127:
            if len(b) < 10:
                break
            ln, i = struct.unpack('!Q', b[2:10])[0], 10
        if ln > 65536:
            cl.close()
            break
        if masked:
            if len(b) < i + 4 + ln:
                break
            mask, data = b[i:i + 4], bytearray(b[i + 4:i + 4 + ln])
            for k in range(ln):
                data[k] ^= mask[k % 4]
            cl.buf = b[i + 4 + ln:]
        else:
            if len(b) < i + ln:
                break
            data, cl.buf = bytearray(b[i:i + ln]), b[i + ln:]
        if op == 0x8:
            cl.close()
            break
        if op == 0x9:      # ping → pong
            cl.out += struct.pack('!BB', 0x8A, len(data)) + bytes(data)
            continue
        if op == 0x1:
            try:
                out.append(data.decode('utf-8'))
            except Exception:
                pass
    return out


# ── forme d'onde d'un fichier WAV / AIFF, en Python pur (le Python de Live n'a pas forcément audioop / wave) ──
def _ext80(b):
    """Flottant 80 bits (fréquence d'échantillonnage AIFF)."""
    e = ((b[0] & 0x7F) << 8) | b[1]
    m = int.from_bytes(b[2:10], 'big')
    return m * 2.0 ** (e - 16383 - 63) if m else 0.0


def _layout(f, path):
    """(début des données, octets, canaux, bits, fréquence, gros-boutiste, flottant) ou message d'erreur."""
    head = f.read(12)
    if len(head) < 12:
        return 'fichier vide'
    if head[:4] == b'RIFF' and head[8:12] == b'WAVE':
        fmt = None
        while True:
            ch = f.read(8)
            if len(ch) < 8:
                return 'WAV sans données'
            cid, size = ch[:4], struct.unpack('<I', ch[4:])[0]
            if cid == b'fmt ':
                d = f.read(size)
                tag, nch, rate, _, _, bits = struct.unpack('<HHIIHH', d[:16])
                if tag == 0xFFFE and len(d) >= 26:
                    tag = struct.unpack('<H', d[24:26])[0]
                fmt = (tag, nch, rate, bits)
                if size % 2:
                    f.read(1)
            elif cid == b'data':
                if not fmt:
                    return 'WAV sans format'
                tag, nch, rate, bits = fmt
                if tag not in (1, 3):
                    return 'WAV compressé'
                return (f.tell(), size, nch, bits, rate, False, tag == 3)
            else:
                f.seek(size + (size % 2), 1)
    if head[:4] == b'FORM' and head[8:12] in (b'AIFF', b'AIFC'):
        comm = None
        while True:
            ch = f.read(8)
            if len(ch) < 8:
                return 'AIFF sans données'
            cid, size = ch[:4], struct.unpack('>I', ch[4:])[0]
            if cid == b'COMM':
                d = f.read(size)
                nch, _, bits = struct.unpack('>hIh', d[:8])
                comp = d[18:22] if head[8:12] == b'AIFC' and len(d) >= 22 else b'NONE'
                if comp not in (b'NONE', b'sowt', b'fl32', b'FL32'):
                    return 'AIFF compressé'
                comm = (nch, bits, _ext80(d[8:18]), comp == b'sowt', comp in (b'fl32', b'FL32'))
                if size % 2:
                    f.read(1)
            elif cid == b'SSND':
                off = struct.unpack('>I', f.read(8)[:4])[0]
                if not comm:
                    return 'AIFF sans format'
                nch, bits, rate, little, flt = comm
                return (f.tell() + off, size - 8 - off, nch, bits, rate, not little, flt)
            else:
                f.seek(size + (size % 2), 1)
    return 'format non lu (FLAC, OGG… : WAV, AIFF ou MP3)'


def peaks_pcm(path, n=NPEAKS):
    """Pics de n tranches du fichier : on lit un court extrait au début de chaque tranche (rapide, sans décodage complet)."""
    with open(path, 'rb') as f:
        lay = _layout(f, path)
        if isinstance(lay, str):
            return lay
        start, size, nch, bits, rate, big, flt = lay
        bps = bits // 8
        if bps not in (1, 2, 3, 4) or not nch or not rate:
            return 'format audio inattendu'
        fsz = bps * nch
        total = size // fsz
        if not total:
            return 'fichier sans échantillons'
        win, stride, nwin = 512, 4, 6              # 6 extraits de 512 images répartis dans chaque tranche, une image sur 4
        e = '>' if big else '<'
        out = []
        for i in range(n * nwin):
            if i % nwin == 0:
                out.append(0.0)
            f.seek(start + (total * i // (n * nwin)) * fsz)
            b = f.read(win * fsz)
            m = 0.0
            if bps == 2:
                v = struct.unpack(e + '%dh' % (len(b) // 2), b[:len(b) // 2 * 2])
                m = max([abs(x) for x in v[::stride * nch]] or [0]) / 32768.0
            elif bps == 4 and flt:
                v = struct.unpack(e + '%df' % (len(b) // 4), b[:len(b) // 4 * 4])
                m = max([abs(x) for x in v[::stride * nch]] or [0])
            elif bps == 4:
                v = struct.unpack(e + '%di' % (len(b) // 4), b[:len(b) // 4 * 4])
                m = max([abs(x) for x in v[::stride * nch]] or [0]) / 2147483648.0
            elif bps == 3:
                order = 'big' if big else 'little'
                for k in range(0, len(b) - 2, 3 * stride * nch):
                    x = abs(int.from_bytes(b[k:k + 3], order, signed=True))
                    if x > m:
                        m = x
                m /= 8388608.0
            else:
                m = max([abs(x - 128) for x in b[::stride * nch]] or [0]) / 128.0
            if m > out[-1]:
                out[-1] = m
        top = max(out) or 1.0
        return {'p': [round(v / top, 3) for v in out], 'd': round(total / float(rate), 3)}


# MP3 sans décodeur : chaque trame donne un « gain global » par granule (échelle de quantification),
# qui suit le niveau du son. On en tire l'enveloppe, largement suffisante pour une forme d'onde de repérage.
_BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
_BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
_SR = {3: (44100, 48000, 32000), 2: (22050, 24000, 16000), 0: (11025, 12000, 8000)}


def _bits(b, pos, n):
    v = 0
    for k in range(n):
        i = pos + k
        v = (v << 1) | ((b[i >> 3] >> (7 - (i & 7))) & 1)
    return v


def peaks_mp3(path, n=NPEAKS):
    with open(path, 'rb') as f:
        data = f.read()
    i = 0
    if data[:3] == b'ID3' and len(data) > 10:
        i = 10 + ((data[6] & 0x7F) << 21 | (data[7] & 0x7F) << 14 | (data[8] & 0x7F) << 7 | (data[9] & 0x7F))
        if data[5] & 0x10:
            i += 10
    L = len(data)
    amps, spf, rate = [], 1152, 0
    while i + 4 <= L:
        if data[i] != 0xFF or (data[i + 1] & 0xE0) != 0xE0:
            i += 1
            continue
        h = struct.unpack('>I', data[i:i + 4])[0]
        ver, lay, prot = (h >> 19) & 3, (h >> 17) & 3, (h >> 16) & 1
        bri, sri, pad, mode = (h >> 12) & 15, (h >> 10) & 3, (h >> 9) & 1, (h >> 6) & 3
        if ver == 1 or lay != 1 or bri in (0, 15) or sri == 3:
            i += 1
            continue
        sr = _SR[ver][sri]
        if ver == 3:
            size, spf = 144000 * _BR1[bri] // sr + pad, 1152
        else:
            size, spf = 72000 * _BR2[bri] // sr + pad, 576
        if size < 21 or i + size > L:
            break
        rate = sr
        nch = 1 if mode == 3 else 2
        side = data[i + 4 + (0 if prot else 2): i + 4 + (0 if prot else 2) + 32]
        best = 0
        if ver == 3:
            base = 9 + (5 if nch == 1 else 3) + (4 if nch == 1 else 8)
            for g in range(2 * nch):
                off = base + g * 59
                if _bits(side, off + 12, 9):                    # big_values : 0 = granule silencieux
                    best = max(best, _bits(side, off + 21, 8))
        else:
            base = 8 + (1 if nch == 1 else 2)
            for c in range(nch):
                off = base + c * 63
                if _bits(side, off + 12, 9):
                    best = max(best, _bits(side, off + 21, 8))
        amps.append(2.0 ** ((best - 210) / 12.0) if best else 0.0)   # racine cubique de l'échelle : plus proche du niveau perçu
        i += size
    if not amps or not rate:
        return 'MP3 illisible'
    N = len(amps)
    out = [max(amps[N * k // n: max(N * k // n + 1, N * (k + 1) // n)] or [0.0]) for k in range(n)]
    top = max(out) or 1.0
    return {'p': [round(v / top, 3) for v in out], 'd': round(N * spf / float(rate), 3)}


def peaks_of(path, n=NPEAKS):
    if os.path.splitext(path)[1].lower() == '.mp3':
        return peaks_mp3(path, n)
    return peaks_pcm(path, n)


class PlanFeu(object):
    def __init__(self, c_instance):
        self._c = c_instance
        self._clients = []
        self._last = 0.0
        self._peaks = {}           # chemin → pics (dict) ou raison (texte) si illisible
        self._busy = set()
        self._queue = []           # fichiers à analyser, dans l'ordre
        self._fresh = []           # formes d'onde prêtes, à envoyer aux pages
        self._scan_t = 0.0
        self._worker = None
        self._srv = None
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            s.bind((HOST, PORT))
            s.listen(4)
            s.setblocking(False)
            self._srv = s
            self._msg('PlanFeu : page setlist connectable (127.0.0.1:%d)' % PORT)
        except Exception as e:
            self._msg('PlanFeu : port %d indisponible (%s)' % (PORT, e))

    # ── interface attendue par Live ──
    def disconnect(self):
        for cl in self._clients:
            cl.close()
        self._clients = []
        if self._srv:
            try:
                self._srv.close()
            except Exception:
                pass
            self._srv = None

    def connect_script_instances(self, instances):
        pass

    def refresh_state(self):
        pass

    def build_midi_map(self, midi_map_handle):
        pass

    def receive_midi(self, midi_bytes):
        pass

    def can_lock_to_devices(self):
        return False

    def suggest_input_port(self):
        return ''

    def suggest_output_port(self):
        return ''

    def suggest_map_mode(self, cc_no, channel):
        return -1

    def port_settings_changed(self):
        pass

    def update_display(self):
        """Appelé par Live environ toutes les 100 ms : réseau non bloquant + envoi de l'état."""
        try:
            self._poll()
            now = time.time()
            if now - self._scan_t >= 3.0:        # toutes les 3 s : formes d'onde de tous les clips audio du set, d'avance
                self._scan_t = now
                self._scan()
            while self._fresh:
                path = self._fresh.pop(0)
                pk = self._peaks.get(path)
                if isinstance(pk, dict):
                    self._broadcast(json.dumps({'k': 'peaks', 'path': path, 'p': pk['p'], 'd': pk['d']}))
            if now - self._last >= SEND_EVERY and any(c.ok for c in self._clients):
                self._last = now
                self._broadcast(json.dumps(self._state()))
            for cl in self._clients:
                cl.flush()
            self._clients = [c for c in self._clients if not c.dead]
        except Exception as e:
            self._msg('PlanFeu : %s' % e)

    # ── réseau ──
    def _poll(self):
        if not self._srv:
            return
        while len(self._clients) < 8:
            try:
                sock, addr = self._srv.accept()
            except (BlockingIOError, InterruptedError, socket.error):
                break
            if addr[0] != '127.0.0.1':
                sock.close()
                continue
            sock.setblocking(False)
            self._clients.append(Client(sock))
        for cl in self._clients:
            try:
                data = cl.sock.recv(65536)
                if not data:
                    cl.close()
                    continue
                cl.buf += data
            except (BlockingIOError, InterruptedError):
                pass
            except Exception:
                cl.close()
                continue
            if not cl.ok:
                if not handshake(cl):
                    continue
                for path, pk in list(self._peaks.items()):     # nouvelle page : toutes les formes d'onde déjà prêtes
                    if isinstance(pk, dict):
                        cl.send_text(json.dumps({'k': 'peaks', 'path': path, 'p': pk['p'], 'd': pk['d']}))
                cl.flush()
            for txt in frames(cl):
                self._command(txt, cl)

    def _broadcast(self, txt):
        for cl in self._clients:
            if cl.ok and not cl.dead:
                cl.send_text(txt)

    def _command(self, txt, cl):
        try:
            m = json.loads(txt)
        except ValueError:
            return
        if not isinstance(m, dict):
            return
        song = self._c.song()
        c = m.get('cmd')
        if c == 'play':
            song.start_playing()
        elif c == 'stop':
            song.stop_playing()
        elif c == 'continue':
            song.continue_playing()
        elif c == 'seek' and isinstance(m.get('sec'), (int, float)):
            self._seek(song, float(m['sec']))
        elif c == 'peaks' and isinstance(m.get('path'), str):
            p = self._peaks.get(m['path'])
            if isinstance(p, dict):
                cl.send_text(json.dumps({'k': 'peaks', 'path': m['path'], 'p': p['p'], 'd': p['d']}))

    def _seek(self, song, sec):
        """Aller à « sec » secondes dans le clip audio en cours (clic sur la forme d'onde de la page)."""
        t, clip = self._playing_clip(song)
        if clip is None:
            self._msg('PlanFeu : lance le clip avant de te déplacer dedans')
            return
        sec = max(0.0, sec)
        try:
            if clip.warping:
                target = clip.sample_to_beat_time(sec * float(clip.sample_rate))
            else:
                target = sec
            clip.move_playing_pos(target - clip.playing_position)
        except Exception as e:
            self._msg('PlanFeu : déplacement impossible (%s)' % e)

    # ── état de Live ──
    def _playing_clip(self, song):
        """Clip audio en cours de lecture (le premier trouvé, pistes de gauche à droite)."""
        for t in song.tracks:
            try:
                i = t.playing_slot_index
            except Exception:
                continue
            if i is None or i < 0:
                continue
            slot = t.clip_slots[i]
            clip = slot.clip if slot.has_clip else None
            if clip is not None and clip.is_audio_clip:
                return t, clip
        return None, None

    def _state(self):
        song = self._c.song()
        st = {'k': 'live', 'play': bool(song.is_playing), 'tempo': round(song.tempo, 3),
              'beat': round(song.current_song_time, 4)}
        t, clip = self._playing_clip(song)
        if clip is not None:
            warp = bool(clip.warping)
            pos = clip.playing_position
            if not warp:              # Warp coupé : Live donne déjà des secondes
                sec, length = pos, clip.length
            else:                     # Warp actif : temps du clip → position réelle dans le fichier (marqueurs de warp)
                try:
                    sr = float(clip.sample_rate)
                    sec = clip.beat_to_sample_time(pos) / sr
                    length = clip.sample_length / sr
                except Exception:
                    sec, length = pos * 60.0 / song.tempo, clip.length * 60.0 / song.tempo
            st.update({'track': t.name, 'clip': clip.name, 'warp': warp, 'pos': round(sec, 3), 'len': round(length, 3)})
            path = getattr(clip, 'file_path', '') or ''
            st['path'] = path
            if path and path not in self._peaks and path not in self._busy:
                self._want(path, first=True)     # le clip en cours passe devant
            pk = self._peaks.get(path)
            st['peaks'] = isinstance(pk, dict)
            if isinstance(pk, str):
                st['perr'] = pk
            elif not path:
                st['perr'] = 'clip sans fichier'
        return st

    def _want(self, path, first=False):
        if path in self._peaks or path in self._busy:
            if first and path in self._queue:
                self._queue.remove(path)
                self._queue.insert(0, path)
            return
        self._busy.add(path)
        if first:
            self._queue.insert(0, path)
        else:
            self._queue.append(path)
        if threading is None:
            while self._queue:
                self._compute(self._queue.pop(0))
        elif self._worker is None or not self._worker.is_alive():
            self._worker = threading.Thread(target=self._work)
            self._worker.daemon = True
            self._worker.start()

    def _work(self):
        while self._queue:
            try:
                path = self._queue.pop(0)
            except IndexError:
                break
            self._compute(path)

    def _scan(self):
        try:
            for t in self._c.song().tracks:
                for slot in t.clip_slots:
                    if slot.has_clip and slot.clip.is_audio_clip:
                        path = getattr(slot.clip, 'file_path', '') or ''
                        if path:
                            self._want(path)
        except Exception:
            pass

    def _compute(self, path):
        try:
            self._peaks[path] = peaks_of(path)
        except Exception as e:
            self._peaks[path] = 'lecture impossible : %s' % e
        self._busy.discard(path)
        self._fresh.append(path)

    def _msg(self, txt):
        try:
            self._c.show_message(txt)
        except Exception:
            pass
