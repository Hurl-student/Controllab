#!/usr/bin/env python3
"""ControlLab 로컬 개발 서버.
브라우저 내 파이썬 실행(Pyodide)은 Web Worker를 쓰므로 file:// 이 아닌
http:// 로 열어야 합니다. 이 스크립트가 정적 파일을 서빙합니다.

실행:  python serve.py   → http://localhost:8000 자동 안내
"""
import http.server
import socketserver
import webbrowser

PORT = 8000


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # 캐시 방지 + (향후 SharedArrayBuffer 대비) 격리 헤더
        self.send_header("Cache-Control", "no-store")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "credentialless")
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}/"
        print(f"ControlLab 실행 중 → {url}")
        print("종료: Ctrl+C")
        try:
            webbrowser.open(url)
        except Exception:
            pass
        httpd.serve_forever()
