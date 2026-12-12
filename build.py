"""Собирает один автономный index.html из src/."""
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"


def read(name):
    return (SRC / name).read_text(encoding="utf-8").lstrip("\ufeff")


html = (SRC / "index.html").read_text(encoding="utf-8").lstrip("\ufeff")

css = read("style.css")
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + css + "\n</style>")

for name in re.findall(r'<script src="([^"]+)"></script>', html):
    js = read(name)
    html = html.replace('<script src="%s"></script>' % name, "<script>\n" + js + "\n</script>", 1)

(ROOT / "index.html").write_text(html, encoding="utf-8")
print("index.html:", len(html.encode("utf-8")), "bytes")
