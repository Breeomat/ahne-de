#!/usr/bin/env python3
"""Vollansicht „Alles in einem“ im Heimnetz ausliefern (läuft dauerhaft auf dem PC).

Die Seite selbst liegt auf www.ahne.de/alles/. Dieses Skript holt sie von dort (höchstens alle 10 Minuten neu,
sonst die zuletzt gespeicherte Kopie alles.html neben dem Skript) und liefert sie unverschlüsselt im Heimnetz aus.
Nur so dürfen Browser die Heimnetz-Dashboards (http://192.168.178.…) einbetten; per VPN geht es genauso.

Start:    python alles_server.py            (Port 8099)
          python alles_server.py --port 8098
Danach im Browser: http://<Adresse dieses PCs>:8099/
Dauerhaft: alles_server.bat in der Windows-Aufgabenplanung „Beim Start“ bzw. „Bei Anmeldung“ starten.
Nur Python-Standardbibliothek. Liefert nur diese eine Seite aus, sonst nichts.
"""
import argparse
import os
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

QUELLE = "https://www.ahne.de/alles/"
HIER = os.path.dirname(os.path.abspath(__file__))
KOPIE = os.path.join(HIER, "alles.html")
ALTER = 600  # Sekunden
_zwischen = {"zeit": 0.0, "html": b""}


def seite():
    if _zwischen["html"] and time.time() - _zwischen["zeit"] < ALTER:
        return _zwischen["html"]
    try:
        with urllib.request.urlopen(urllib.request.Request(QUELLE, headers={"User-Agent": "alles-server"}), timeout=10) as a:
            html = a.read()
        with open(KOPIE, "wb") as f:
            f.write(html)
    except Exception as e:  # offline oder ahne.de nicht erreichbar → letzte Kopie
        print("ahne.de nicht erreichbar, nehme Kopie:", e)
        html = _zwischen["html"] or (open(KOPIE, "rb").read() if os.path.exists(KOPIE) else b"")
    if html:
        _zwischen.update(zeit=time.time(), html=html)
    return html


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] not in ("/", "/index.html"):
            self.send_error(404)
            return
        html = seite()
        if not html:
            self.send_error(503, "Seite noch nicht geladen (ahne.de nicht erreichbar)")
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        self.wfile.write(html)

    def log_message(self, *args):
        pass


def main():
    ap = argparse.ArgumentParser(description="Vollansicht „Alles in einem“ im Heimnetz ausliefern.")
    ap.add_argument("--port", type=int, default=8099)
    port = ap.parse_args().port
    print(f"Alles in einem: http://<Adresse dieses PCs>:{port}/  (Beenden mit Strg+C)")
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()


if __name__ == "__main__":
    main()
