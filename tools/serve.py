#!/usr/bin/env python
"""Local dev server that never caches, so a plain refresh always shows your
latest edit. Also serves /programs, /program/<slug> etc. from index.html, the
same way Vercel will once the site uses real paths.

    python tools/serve.py          # http://localhost:8000
    python tools/serve.py 8080 lan # also reachable from your phone on WiFi
"""
import http.server, os, socket, socketserver, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
HOST = "0.0.0.0" if "lan" in sys.argv else "127.0.0.1"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def send_head(self):
        # SPA fallback: an extensionless path that is not a real file -> index.html
        p = self.translate_path(self.path.split("?")[0])
        if not os.path.exists(p) and "." not in os.path.basename(p):
            self.path = "/index.html"
        return super().send_head()

    def log_message(self, fmt, *args):
        if "304" not in (args[1] if len(args) > 1 else ""):
            sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer((HOST, PORT), Handler) as httpd:
    print("serving %s" % ROOT)
    print("  http://localhost:%d" % PORT)
    if HOST == "0.0.0.0":
        ip = socket.gethostbyname(socket.gethostname())
        print("  http://%s:%d   (phone, same WiFi)" % (ip, PORT))
    print("no-store caching | SPA fallback on | Ctrl+C to stop")
    httpd.serve_forever()
