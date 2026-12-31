# -*- coding: utf-8 -*-
"""本地开发服务器（带 no-cache 头，改完代码刷新即生效）。

用法: python -X utf8 tools/serve.py [端口]   # 默认 8090
"""
import http.server
import sys


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8090
    # Windows 下默认可能只绑 IPv6，显式绑定保证 127.0.0.1 可访问
    http.server.test(HandlerClass=Handler, port=port, bind="127.0.0.1")
