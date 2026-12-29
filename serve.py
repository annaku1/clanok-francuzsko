#!/usr/bin/env python3
"""Lokálny server na úpravu článku priamo v prehliadači.

Spustenie:  python3 serve.py   (potom otvor http://localhost:8766)

Server zobrazuje súbory z tohto priečinka a navyše prijíma uloženie
upraveného článku z tlačidla „Uložiť" na stránke. Pred každým uložením
odloží predchádzajúcu verziu index.html do priečinka zalohy/.
Počúva len na tomto počítači (127.0.0.1), zvonka nie je dostupný.
"""
import json
import re
import shutil
import sys
from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "index.html"
BACKUPS = ROOT / "zalohy"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766

ARTICLE_RE = re.compile(r"(<article>)(.*?)(</article>)", re.S)
TITLE_RE = re.compile(r"(<title>)(.*?)(</title>)", re.S)


def html_escape(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Always serve the latest saved version.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/__edit":
            return self._json(200, {"ok": True})
        return super().do_GET()

    def do_POST(self):
        if self.path != "/__save":
            return self._json(404, {"ok": False, "error": "Neznáma adresa."})
        try:
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            article = data["article"]
            title = data.get("title", "").strip()

            source = INDEX.read_text(encoding="utf-8")
            if not ARTICLE_RE.search(source):
                return self._json(500, {"ok": False, "error": "V index.html chýba <article>."})

            BACKUPS.mkdir(exist_ok=True)
            stamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
            shutil.copy2(INDEX, BACKUPS / f"index_{stamp}.html")

            updated = ARTICLE_RE.sub(lambda m: m.group(1) + article + m.group(3), source, count=1)
            if title:
                updated = TITLE_RE.sub(lambda m: m.group(1) + html_escape(title) + m.group(3), updated, count=1)
            INDEX.write_text(updated, encoding="utf-8")
            return self._json(200, {"ok": True, "backup": f"zalohy/index_{stamp}.html"})
        except Exception as exc:  # report any failure to the page
            return self._json(500, {"ok": False, "error": str(exc)})


if __name__ == "__main__":
    handler = partial(Handler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    print(f"Článok: http://localhost:{PORT}  (ukončíš klávesmi Ctrl+C)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
