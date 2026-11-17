"""Local Spotify demo: python3 serve.py, then http://127.0.0.1:8000/"""
import json
import sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).parent), **kwargs)

    def do_GET(self):
        if urlsplit(self.path).path == '/api/slider':
            reader = getattr(self.server, 'slider', None)
            data = reader.snapshot() if reader else {'connected': False, 'raw': None}
            body = json.dumps(data).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if urlsplit(self.path).path == '/callback':
            self.path = '/index.html'
        super().do_GET()

    def log_request(self, code='-', size='-'):
        if urlsplit(self.path).path == '/api/slider':
            return
        # Never log OAuth authorization codes from URL parameters.
        self.log_message('%s %s %s', self.command, urlsplit(self.path).path, code)

if __name__ == '__main__':
    print('Open http://127.0.0.1:8000/ (Ctrl+C to stop)', flush=True)
    server = ThreadingHTTPServer(('127.0.0.1', 8000), Handler)
    if '--slider' in sys.argv:
        from usb_slider import SliderReader
        server.slider = SliderReader()
    server.serve_forever()
