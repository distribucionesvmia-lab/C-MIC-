"""Junta toda la web en un solo archivo (demo-comic.html) para enviarla o abrirla sin internet."""
import base64, pathlib, re
R = pathlib.Path(__file__).parent
b64 = lambda p, m: f"data:{m};base64,{base64.b64encode((R / p).read_bytes()).decode()}"
css = re.sub(r"url\(\.\./(fonts/[^)]+)\)", lambda m: f"url({b64(m[1], 'font/woff2')})", (R / "css/estilos.css").read_text("utf-8"))
html = (R / "index.html").read_text("utf-8")
html = html.replace('<link rel="stylesheet" href="css/estilos.css">', f"<style>{css}</style>")
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: "<script>" + (R / m[1]).read_text("utf-8") + "</script>", html)
html = re.sub(r"img/[\w-]+\.jpg", lambda m: b64(m[0], "image/jpeg"), html)
(R / "demo-comic.html").write_text(html, "utf-8")
print("demo-comic.html", round(len(html) / 1024), "KB")
