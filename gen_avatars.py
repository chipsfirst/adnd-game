import base64
import os
import subprocess
import sys
import tempfile

root = os.path.dirname(os.path.abspath(__file__))
out_dir = os.path.join(root, "assets-src", "out")
ids = ["fighter", "cleric", "thief", "magic-user", "dwarf", "elf", "halfling"]

# Портрет показывается в интерфейсе от 30 до 62 px. 128 px хватает
# для Retina и при этом он в несколько раз легче исходного кадра.
SIZE = 128
QUALITY = 62


def compress(source, target):
    """Пережимает JPEG системным sips (macOS). Без sips берёт исходник."""
    if sys.platform == "darwin":
        subprocess.run(
            ["sips", "-Z", str(SIZE), "-s", "format", "jpeg",
             "-s", "formatOptions", str(QUALITY), source, "--out", target],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        with open(source, "rb") as src, open(target, "wb") as dst:
            dst.write(src.read())


parts = []
parts.append("/* Портреты: медальоны из листа иллюстраций автора игры. */")
parts.append("(function (root) {")
parts.append('  "use strict";')
parts.append("  var ART = {")

with tempfile.TemporaryDirectory() as tmp:
    for i in ids:
        source = os.path.join(out_dir, i + ".jpg")
        target = os.path.join(tmp, i + ".jpg")
        compress(source, target)
        with open(target, "rb") as f:
            b64 = base64.b64encode(f.read()).decode("ascii")
        parts.append('    "%s": "data:image/jpeg;base64,%s",' % (i, b64))

parts.append("  };")
parts.append("")
parts.append("  var MAP = {")
parts.append('    fighter: "fighter", dwarf: "dwarf",')
parts.append('    cleric: "cleric",')
parts.append('    "magic-user": "magic-user", elf: "elf",')
parts.append('    thief: "thief", halfling: "halfling"')
parts.append("  };")
parts.append("")
parts.append("  function build(classId) {")
parts.append('    var key = MAP[classId] || "fighter";')
parts.append('    return \'<img class="avatar__img" src="\' + ART[key] + \'" alt="" decoding="async">\';')
parts.append("  }")
parts.append("")
parts.append("  root.AVATARS = { build: build, art: ART };")
parts.append("})(window);")

target = os.path.join(root, "src", "avatars.js")
with open(target, "w", encoding="utf-8", newline="\n") as f:
    f.write("\n".join(parts) + "\n")

print("bytes:", os.path.getsize(target))
