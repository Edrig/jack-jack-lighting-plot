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


# ── forme d'onde d'un fichier WAV / AIFF ──
def peaks_of(path, n=NPEAKS):
    try:
        import audioop
        import wave
    except Exception:
        return None        # modules absents du Python de Live : pas de forme d'onde, le reste marche
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.wav', '.wave'):
        f = wave.open(path, 'rb')
        big = False
    elif ext in ('.aif', '.aiff'):
        try:
            import aifc
        except ImportError:
            return None
        f = aifc.open(path, 'rb')
        big = True
    else:
        return None        # MP3 / FLAC… : pas de décodeur dans la bibliothèque standard
    try:
        width, nch, total, sr = f.getsampwidth(), f.getnchannels(), f.getnframes(), f.getframerate()
        if not total or width not in (1, 2, 3, 4):
            return None
        per = max(1, total // n)
        out = []
        for _ in range(n):
            chunk = f.readframes(per)
            if not chunk:
                break
            if big:
                chunk = audioop.byteswap(chunk, width) if hasattr(audioop, 'byteswap') else chunk
            out.append(audioop.max(chunk, width))
        top = float(max(out) or 1)
        return {'p': [round(v / top, 3) for v in out], 'd': round(total / float(sr), 3)}
    finally:
        f.close()


class PlanFeu(object):
    def __init__(self, c_instance):
        self._c = c_instance
        self._clients = []
        self._last = 0.0
        self._peaks = {}           # chemin → pics (ou None si illisible)
        self._busy = set()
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
        elif c == 'peaks' and isinstance(m.get('path'), str):
            p = self._peaks.get(m['path'])
            if p:
                cl.send_text(json.dumps({'k': 'peaks', 'path': m['path'], 'p': p['p'], 'd': p['d']}))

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
            st.update({'track': t.name, 'clip': clip.name, 'warp': warp,
                       # Warp coupé : Live donne la position en secondes ; sinon en temps
                       'pos': round(pos if not warp else pos * 60.0 / song.tempo, 3),
                       'len': round(clip.length if not warp else clip.length * 60.0 / song.tempo, 3)})
            path = getattr(clip, 'file_path', '') or ''
            st['path'] = path
            if path and path not in self._peaks and path not in self._busy:
                self._busy.add(path)
                if threading is None:
                    self._peaks[path] = None
                else:
                    th = threading.Thread(target=self._compute, args=(path,))
                    th.daemon = True
                    th.start()
            st['peaks'] = bool(self._peaks.get(path))
        return st

    def _compute(self, path):
        try:
            self._peaks[path] = peaks_of(path)
        except Exception:
            self._peaks[path] = None
        self._busy.discard(path)

    def _msg(self, txt):
        try:
            self._c.show_message(txt)
        except Exception:
            pass
