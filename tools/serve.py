"""本地预览服务器：python tools/serve.py [端口]，默认 8000，根目录是 site/。

和 python -m http.server 的区别是支持 HTTP Range 请求。
Java 课用的 CheerpJ 会分段读取 jar 文件，不支持 Range 的服务器会让它一直卡住。
"""
import http.server, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_head(self):
        m = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", ""))
        path = self.translate_path(self.path)
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        start = int(m.group(1)) if m.group(1) else max(0, size - int(m.group(2) or 0))
        end = int(m.group(2)) if m.group(1) and m.group(2) else size - 1
        end = min(end, size - 1)
        if start > end:
            self.send_error(416)
            return None
        f = open(path, "rb")
        f.seek(start)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        self._remain = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        remain = getattr(self, "_remain", None)
        if remain is None:
            return super().copyfile(source, outputfile)
        while remain > 0:
            buf = source.read(min(65536, remain))
            if not buf:
                break
            outputfile.write(buf)
            remain -= len(buf)
        self._remain = None


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"打开 http://localhost:{port}")
    http.server.ThreadingHTTPServer(("", port), Handler).serve_forever()
