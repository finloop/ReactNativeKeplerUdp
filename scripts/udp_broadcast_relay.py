#!/usr/bin/env python3
"""
UDP broadcast relay for testing Jellyfin discovery from the Vega emulator.

The emulator can't send to 255.255.255.255, so the app targets the Mac's
host IP on port 7358 (RELAY_PORT). Two sockets avoid conflicting with
Jellyfin (or any other process) already bound to port 7359:

  relay_sock  — port 7358: receives from emulator, sends responses back
  lan_sock    — ephemeral: broadcasts to 255.255.255.255:7359, receives responses

Jellyfin always replies to the source (ip, port) of the broadcast, so
lan_sock catches the reply without needing to bind to 7359.

App change: target 10.0.2.2:7358 instead of 255.255.255.255:7359.

Usage:
    python3 scripts/udp_broadcast_relay.py
"""

import select
import socket

RELAY_PORT = 7358
JELLYFIN_PORT = 7359
DISCOVERY_MSG = "Who is JellyfinServer?"

relay_sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
relay_sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
relay_sock.bind(("", RELAY_PORT))

lan_sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
lan_sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
lan_sock.bind(("", 0))

lan_port = lan_sock.getsockname()[1]
print(f"Relay  :{RELAY_PORT}  ← emulator sends here")
print(f"LAN    :{lan_port}  ← Jellyfin replies here")
print("Waiting for emulator...\n")

emulator_addr = None

while True:
    readable, _, _ = select.select([relay_sock, lan_sock], [], [])
    for s in readable:
        data, addr = s.recvfrom(4096)
        msg = data.decode("utf-8", errors="ignore")

        if s is relay_sock:
            emulator_addr = addr
            print(f"[emulator→relay] {addr}  msg: {msg!r}")
            print(f"[relay→LAN]      broadcasting to 255.255.255.255:{JELLYFIN_PORT}")
            lan_sock.sendto(data, ("255.255.255.255", JELLYFIN_PORT))
        else:
            if emulator_addr is None:
                continue
            print(f"[LAN→relay]      response from Jellyfin at {addr}")
            print(f"[relay→emulator] forwarding to {emulator_addr}")
            relay_sock.sendto(data, emulator_addr)
