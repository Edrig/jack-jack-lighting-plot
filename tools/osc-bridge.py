#!/usr/bin/env python3
"""Passerelle OSC → page setlist (mode concert).

Un navigateur ne reçoit pas d'OSC (UDP) : ce petit programme écoute l'OSC du réseau (grandMA3, QLab,
TouchOSC, Chataigne…) et passe les commandes à la page, sur l'ordinateur lui-même.

Installation (une fois) :   pip install websockets
Lancement :                 python osc-bridge.py          (OSC sur le port 8000)
                            python osc-bridge.py 9000     (autre port)
Dans la page : Setlist ▸ 🎵 Audio / Ableton / Chataigne ▸ OSC (grandMA3…) ▸ Connecter.

Commandes (avec ou sans le préfixe /setlist) :
  /setlist/next            perf / morceau suivant
  /setlist/prev            précédent
  /setlist/go <n>          aller au morceau n (1 = le premier)
  /setlist/start           Top départ, ou « ▶ Lancer la perf » en drag show
  /setlist/stop            pause de la lecture (lecteur de la page, Live ou Chataigne)
  /setlist/artist <n>      drag show : artiste n de la soirée (sa première perf en attente)

OSC reçu sur toutes les cartes réseau ; la page se connecte en local seulement (127.0.0.1:20811).
"""
import asyncio, json, struct, sys

try:
    import websockets
except ImportError:
    sys.exit('Il manque un module : pip install websockets')

OSC_PORT = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8000
WS_HOST, WS_PORT = '127.0.0.1', 20811
CMDS = {'next', 'prev', 'go', 'start', 'stop', 'pause', 'play', 'artist'}
CLIENTS = set()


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


def command(addr, args):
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
            m['n'] = int(float(args[0]))
        except (IndexError, ValueError, TypeError):
            return None
    return m


async def send_all(m):
    raw = json.dumps(m)
    for ws in list(CLIENTS):
        try:
            await ws.send(raw)
        except Exception:
            CLIENTS.discard(ws)


class OSCIn(asyncio.DatagramProtocol):
    def datagram_received(self, data, addr):
        try:
            msgs = osc_parse(data)
        except Exception:
            return
        for a, args in msgs:
            m = command(a, args)
            if m is None:
                print('OSC ignoré  %s %s' % (a, args))
                continue
            print('OSC → page  %s %s%s' % (a, args, '' if CLIENTS else '  (aucune page connectée)'))
            asyncio.ensure_future(send_all(m))


async def handler(ws):
    CLIENTS.add(ws)
    print('page connectée (%d)' % len(CLIENTS))
    try:
        await ws.send(json.dumps({'k': 'hello', 'port': OSC_PORT}))
        async for _ in ws:
            pass
    finally:
        CLIENTS.discard(ws)
        print('page déconnectée (%d)' % len(CLIENTS))


async def main():
    loop = asyncio.get_running_loop()
    await loop.create_datagram_endpoint(OSCIn, local_addr=('0.0.0.0', OSC_PORT))
    print('OSC écouté sur le port %d · page : ws://%s:%d · Ctrl+C pour arrêter' % (OSC_PORT, WS_HOST, WS_PORT))
    # seules la page du site (et un serveur de test local) peuvent se connecter
    async with websockets.serve(handler, WS_HOST, WS_PORT, origins=['https://edrig.github.io', 'http://localhost:8765', None]):
        await asyncio.Future()


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
