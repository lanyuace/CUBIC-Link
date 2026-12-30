from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import base64
import json
import secrets
from threading import Lock
import webbrowser

ROOT = Path(__file__).parent/'device/package'


def serve(device, launch=True, port=8765):
    lock = Lock()
    token = secrets.token_hex(24)
    host = f'127.0.0.1:{port}'
    origin = 'http://'+host

    class Handler(BaseHTTPRequestHandler):
        def respond(self, body, mime='application/json', code=200):
            self.send_response(code)
            self.send_header('Content-Type', mime)
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Content-Security-Policy',f"default-src 'self'; img-src 'self' blob: data: http://{device.host}; media-src 'self' blob: http://{device.host}; frame-ancestors 'none'; object-src 'none'")
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            routes = {'/':('index.html','text/html; charset=utf-8'),'/ui.css':('ui.css','text/css'),
                      '/ui.js':('ui.js','text/javascript'),'/device.js':('device.js','text/javascript'),'/main.png':('main.png','image/png')}
            if self.headers.get('Host')!=host or self.path not in routes:
                return self.send_error(404)
            name,mime = routes[self.path]
            body = (ROOT/name).read_bytes()
            if self.path=='/':
                body = body.replace(b'__TOKEN__',token.encode()).replace(b'__IP__',device.host.encode())
            self.respond(body,mime)

        def do_POST(self):
            if (self.path!='/api' or self.headers.get('Host')!=host or self.headers.get('Origin')!=origin
                    or self.headers.get('X-Link')!=token):
                return self.send_error(403)
            try:
                size = int(self.headers['Content-Length'])
                if not 0 < size <= 90*1024*1024:
                    raise ValueError('请求过大')
                args = json.loads(self.rfile.read(size))
                if 'data' in args:
                    args['data'] = base64.b64decode(args['data'],validate=True)
                    if len(args['data']) > 64*1024*1024:
                        raise ValueError('文件超过 64 MiB')
                with lock:
                    value = device.action(**args)
                if isinstance(value,bytes):
                    return self.respond(value,'application/octet-stream')
                self.respond(json.dumps(value).encode())
            except Exception as error:
                self.respond(json.dumps({'error':str(error)}).encode(),code=400)

    with ThreadingHTTPServer(('127.0.0.1',port),Handler) as server:
        print(origin,flush=True)
        if launch:
            webbrowser.open(origin)
        server.serve_forever()

