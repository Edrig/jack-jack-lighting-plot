#!/usr/bin/env python3
"""Passerelle Ableton Link → page setlist (mode concert).

Un navigateur ne peut pas parler Link (UDP multicast) : ce petit programme rejoint la session Link
du réseau (Ableton Live, ou toute appli Link) et renvoie à la page, en local, le tempo, le temps (beat),
l'état lecture / arrêt et le nombre de pairs, 20 fois par seconde.

Installation (une fois) :   pip install aalink websockets
Lancement :                 python link-bridge.py
Dans Ableton : Préférences ▸ Link, Tempo & MIDI ▸ Link = Activé, Start Stop Sync = Activé.
Dans la page : Setlist ▸ 🎵 Audio / Ableton ▸ Ableton Link ▸ Connecter.

N'écoute que sur 127.0.0.1 (l'ordinateur lui-même), port 20809.
"""
import asyncio, json, sys

try:
    from aalink import Link
    import websockets
except ImportError:
    sys.exit('Il manque des modules : pip install aalink websockets')

HOST, PORT = '127.0.0.1', 20809
CLIENTS = set()


LINK = None


async def handler(ws):
    CLIENTS.add(ws)
    try:
        async for raw in ws:    # télécommande depuis la page : {"k": "cmd", "play": true|false}
            try:
                m = json.loads(raw)
            except ValueError:
                continue
            if isinstance(m, dict) and m.get('k') == 'cmd' and isinstance(m.get('play'), bool) and LINK is not None:
                LINK.playing = m['play']
    finally:
        CLIENTS.discard(ws)


async def main():
    loop = asyncio.get_running_loop()
    try:
        link = Link(120)            # aalink récent
    except TypeError:
        link = Link(120, loop)      # anciennes versions
    link.quantum = 4
    link.enabled = True
    link.start_stop_sync_enabled = True
    global LINK
    LINK = link
    print('Ableton Link actif · page : ws://%s:%d · Ctrl+C pour arrêter' % (HOST, PORT))
    # seules la page du site (et un serveur de test local) peuvent se connecter
    async with websockets.serve(handler, HOST, PORT, origins=['https://edrig.github.io', 'http://localhost:8765', None]):
        last = None
        while True:
            msg = json.dumps({'k': 'link', 't': round(link.tempo, 3), 'b': round(link.beat, 4),
                              'p': bool(link.playing), 'n': link.num_peers})
            state = (round(link.tempo, 1), bool(link.playing), link.num_peers)
            if state != last:
                print('tempo %.1f · %s · %d pair(s)' % (state[0], 'lecture' if state[1] else 'arrêt', state[2]))
                last = state
            if CLIENTS:
                websockets.broadcast(CLIENTS, msg)
            await asyncio.sleep(0.05)


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
