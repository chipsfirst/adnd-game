import base64
import os

root = r"C:\Users\Карташов\Documents\Проект по умолчанию\ashen-monastery"
out_dir = os.path.join(root, "assets-src", "out")
ids = ["fighter", "cleric", "thief", "magic-user", "ranger", "assassin"]

parts = []
parts.append("/* Портреты: фрагменты гравюр из общественного достояния (Wikimedia Commons). */")
parts.append("(function (root) {")
parts.append('  "use strict";')
parts.append("  var ART = {")
for i in ids:
    path = os.path.join(out_dir, i + ".jpg")
    b64 = base64.b64encode(open(path, "rb").read()).decode("ascii")
    parts.append('    "%s": "data:image/jpeg;base64,%s",' % (i, b64))
parts.append("  };")
parts.append("")
parts.append("  var MAP = {")
parts.append('    fighter: "fighter", paladin: "fighter", ranger: "ranger",')
parts.append('    cleric: "cleric", druid: "cleric", monk: "cleric",')
parts.append('    "magic-user": "magic-user", illusionist: "magic-user",')
parts.append('    thief: "thief", assassin: "assassin"')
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
