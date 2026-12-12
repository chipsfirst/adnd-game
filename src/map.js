/* План подземелья: комнаты, коридоры, двери, туман войны.
   Рисуется в SVG: один лист на текущий ярус в панели и оба яруса в модальном окне. */
(function (root) {
  "use strict";

  var D = root.DATA;

  var CELL_W = 88;
  var CELL_H = 56;
  var PAD = 18;
  var TITLE = 18;
  var SHEET_W = PAD * 2 + 4 * CELL_W;
  var UPPER_H = PAD * 2 + TITLE + 6 * CELL_H;
  var LOWER_H = PAD * 2 + TITLE + 3 * CELL_H;
  var GAP = 44;
  var FULL_W = SHEET_W * 2 + GAP;
  var FULL_H = UPPER_H;

  var ROOM = {
    village: { w: 132, h: 54, outdoor: true },
    road: { w: 34, h: 20, path: true },
    chapel: { w: 44, h: 34 },
    graveyard: { w: 66, h: 40, outdoor: true },
    gate: { w: 86, h: 16, gate: true, dy: -16 },
    courtyard: { w: 76, h: 46, outdoor: true },
    nave: { w: 78, h: 48 },
    hall: { w: 68, h: 40 },
    armory: { w: 54, h: 36 },
    crypt: { w: 68, h: 42 },
    library: { w: 68, h: 40 },
    cell: { w: 42, h: 30 },
    pen: { w: 48, h: 34, outdoor: true },
    ossuary: { w: 68, h: 42 },
    scriptorium: { w: 68, h: 40 },
    furnace: { w: 52, h: 40 },
    tomb: { w: 68, h: 42 },
    choir: { w: 78, h: 48 },
    vault: { w: 42, h: 30, secret: true },
    throne: { w: 78, h: 48 },
    pit: { w: 44, h: 32 },
    tower: { w: 44, h: 44, round: true }
  };

  var OUTDOOR = { village: 1, graveyard: 1, courtyard: 1, pen: 1 };
  var SECRET = { vault: 1 };
  var ROUND = { tower: 1 };

  var C = null;

  /* --- Служебное -------------------------------------------------------- */

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function n(v) { return Math.round(v * 10) / 10; }

  function hash(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function pick(pair) { return C.pick(pair); }
  function t(key) { return C.t(key); }

  function floorOf(id) { return D.ROOMS[id] && D.ROOMS[id].y >= 4 ? "lower" : "upper"; }

  function geom(floor) {
    return {
      x0: PAD,
      y0: PAD + TITLE,
      w: SHEET_W,
      h: floor === "lower" ? LOWER_H : UPPER_H,
      rows: floor === "lower" ? 3 : 6,
      cols: 4
    };
  }

  function rectOf(id, floor) {
    var r = D.ROOMS[id];
    var spec = ROOM[id] || {};
    var g = geom(floor);
    var col = r.x + 1;
    var row = floor === "lower" ? r.y - 4 : r.y + 2;
    var cx = g.x0 + col * CELL_W + CELL_W / 2;
    var cy = g.y0 + row * CELL_H + CELL_H / 2 + (spec.dy || 0);
    var w = spec.w || 60;
    var h = spec.h || 36;
    return {
      id: id, cx: cx, cy: cy, w: w, h: h,
      x: cx - w / 2, y: cy - h / 2,
      spec: spec, floor: floor
    };
  }

  function isVisited(id) { return C.visited.indexOf(id) !== -1; }
  function isKnown(id) { return C.known.indexOf(id) !== -1; }
  function isCurrent(id) { return C.state.hero.location === id; }
  function isFoe(id) {
    var r = D.ROOMS[id];
    return (isVisited(id) || isCurrent(id)) && r.monster && C.helpers.monsterHp(id) > 0;
  }
  function hasLoot(id) {
    var r = D.ROOMS[id];
    return isVisited(id) && r.items && r.items.length && C.state.loot.indexOf(id) === -1;
  }
  function isLocked(id) {
    var r = D.ROOMS[id];
    return !!(r.sealsRequired && (C.state.hero.seals || 0) < r.sealsRequired);
  }

  /* --- SVG примитивы ---------------------------------------------------- */

  function path(d, cls, extra) {
    return '<path class="' + cls + '" d="' + d + '"' + (extra || "") + "/>";
  }

  function rect(x, y, w, h, cls, extra) {
    return '<rect class="' + cls + '" x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) +
      '" height="' + n(h) + '"' + (extra || "") + "/>";
  }

  function line(x1, y1, x2, y2, cls, extra) {
    return '<line class="' + cls + '" x1="' + n(x1) + '" y1="' + n(y1) +
      '" x2="' + n(x2) + '" y2="' + n(y2) + '"' + (extra || "") + "/>";
  }

  function circle(cx, cy, r, cls, extra) {
    return '<circle class="' + cls + '" cx="' + n(cx) + '" cy="' + n(cy) +
      '" r="' + n(r) + '"' + (extra || "") + "/>";
  }

  function text(x, y, value, cls, size, anchor) {
    return '<text class="' + cls + '" x="' + n(x) + '" y="' + n(y) +
      '" font-size="' + (size || 6) + '" text-anchor="' + (anchor || "middle") +
      '">' + esc(value) + "</text>";
  }

  /* --- Лист ------------------------------------------------------------- */

  function ragged(w, h, step, amp) {
    var pts = [];
    var x, y;
    for (x = 0; x < w; x += step) pts.push([x, Math.sin(x * 0.7) * amp]);
    for (y = 0; y < h; y += step) pts.push([w + Math.sin(y * 0.8) * amp, y]);
    for (x = w; x > 0; x -= step) pts.push([x, h + Math.sin(x * 0.6) * amp]);
    for (y = h; y > 0; y -= step) pts.push([Math.sin(y * 0.75) * amp, y]);
    return "M" + pts.map(function (q) { return n(q[0]) + " " + n(q[1]); }).join(" L") + " Z";
  }

  function paper(g, p) {
    var out = [];
    out.push(path(ragged(g.w, g.h, 26, 1.6), "dmap__paper", ' style="fill:url(#' + p + 'sheet)"'));
    out.push(rect(0, 0, g.w, g.h, "dmap__grid", ' style="fill:url(#' + p + 'grid)"'));
    out.push(rect(0, 0, g.w, g.h, "dmap__grain", ' style="fill:url(#' + p + 'grain)"'));
    out.push(path(ragged(g.w - 12, g.h - 12, 30, 1.2), "dmap__border",
      ' transform="translate(6,6)"'));
    out.push(path(ragged(g.w - 20, g.h - 20, 34, 1), "dmap__border dmap__border--inner",
      ' transform="translate(10,10)"'));
    out.push(path("M" + (g.w / 2) + " 8 V" + (g.h - 8), "dmap__fold"));
    return out.join("");
  }

  function head(floor, g) {
    var out = [];
    var label = floor === "lower" ? t("floorDepths") : t("floorMonastery");
    out.push(text(g.x0, 17, label.toUpperCase(), "dmap__title", 8.4, "start"));
    out.push(text(g.x0 + 1, 25, t("mapPlanLabel"), "dmap__micro", 3.8, "start"));
    out.push(compass(g.w - 26, 22));
    return out.join("");
  }

  function compass(cx, cy) {
    var rays = "";
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      var r1 = i % 2 ? 4.2 : 7.4;
      var r2 = i % 2 ? 7.4 : 11.2;
      rays += line(Math.sin(a) * r1, -Math.cos(a) * r1, Math.sin(a) * r2, -Math.cos(a) * r2,
        "dmap__compass-ray");
    }
    return '<g transform="translate(' + n(cx) + ',' + n(cy) + ')">' +
      circle(0, 0, 11.4, "dmap__compass-ring") +
      circle(0, 0, 5.6, "dmap__compass-ring dmap__compass-ring--inner") +
      rays +
      path("M0 -13 L2.4 -1.4 L0 -3.2 L-2.4 -1.4 Z", "dmap__compass-n") +
      path("M0 13 L2 -1.4 L0 1.2 L-2 -1.4 Z", "dmap__compass-s") +
      text(0, -16.5, "N", "dmap__compass-letter", 5.4, "middle") +
      "</g>";
  }

  function scaleBar(g) {
    var x = g.w - 74;
    var y = g.h - 9;
    return '<g class="dmap__scale">' +
      path("M" + x + " " + y + " H" + (x + 30) + " M" + x + " " + (y - 2) + " V" + (y + 2) +
        " M" + (x + 15) + " " + (y - 2) + " V" + (y + 2) +
        " M" + (x + 30) + " " + (y - 2) + " V" + (y + 2), "dmap__scale-line") +
      text(x + 34, y + 2, t("mapScaleShort"), "dmap__micro", 4.6, "start") +
      "</g>";
  }

  function cartouche(floor, g) {
    var here = floorOf(C.state.hero.location) === floor;
    var name = here ? pick(D.ROOMS[C.state.hero.location].name) : t(floor === "lower" ? "floorDepths" : "floorMonastery");
    var label = (here ? t("mapYou") + ": " : "") + name;
    var y = g.h - 9;
    return '<g class="dmap__cartouche">' +
      (here ? circle(g.x0 + 2, y - 2, 2.2, "dmap__you-dot") : "") +
      text(g.x0 + (here ? 7 : 0), y, label, "dmap__cartouche-text", 5.8, "start") +
      "</g>";
  }

  function monasteryWall(g) {
    var y = g.y0 + 2 * CELL_H;
    var x1 = g.x0 - 2;
    var x2 = g.x0 + 4 * CELL_W + 2;
    var gateX = g.x0 + 1 * CELL_W + CELL_W / 2;
    var gap = 34;
    var out = [];
    out.push(line(x1, y, gateX - gap / 2, y, "dmap__wall-line"));
    out.push(line(gateX + gap / 2, y, x2, y, "dmap__wall-line"));
    for (var x = x1 + 4; x < x2 - 2; x += 9) {
      if (Math.abs(x - gateX) < gap / 2 + 4) continue;
      out.push(line(x, y - 3, x, y, "dmap__crenel"));
    }
    out.push(rect(x1, y - 2.6, x2 - x1, 2.6, "dmap__wall-hatch", ' style="fill:url(#' + C.prefix + 'hatch)"'));
    [x1 + 2, gateX - gap / 2 - 5, gateX + gap / 2 + 5, x2 - 2].forEach(function (tx) {
      out.push(rect(tx - 3, y - 7, 6, 14, "dmap__tower"));
    });
    out.push(text(g.x0 + 2, y - 8, t("floorPrologue").toUpperCase(), "dmap__section", 5.2, "start"));
    out.push(text(g.x0 + 2, y + 11, t("floorMonastery").toUpperCase(), "dmap__section", 5.2, "start"));
    return out.join("");
  }

  /* --- Соединения ------------------------------------------------------- */

  function connections(floor) {
    var corridors = [];
    var doors = [];
    var seen = {};

    Object.keys(D.ROOMS).forEach(function (a) {
      if (!isVisited(a) || floorOf(a) !== floor) return;
      C.helpers.roomExits(a).forEach(function (e) {
        var b = e.to;
        if (!b || floorOf(b) !== floor || !isKnown(b)) return;
        var key = a < b ? a + "|" + b : b + "|" + a;
        if (seen[key]) return;
        seen[key] = 1;
        drawConnection(a, b, e, corridors, doors);
      });
    });

    return { corridors: corridors.join(""), doors: doors.join("") };
  }

  function drawConnection(a, b, e, corridors, doors) {
    var ar = rectOf(a, floorOf(a));
    var br = rectOf(b, floorOf(b));
    var bothVisited = isVisited(a) && isVisited(b);
    var secret = !!e.secret;
    var locked = isLocked(b);
    var style = "dmap__corr";
    if (secret) style += " dmap__corr--secret";
    if (locked) style += " dmap__corr--locked";
    if (!bothVisited) style += " dmap__corr--unknown";

    var outdoor = a === "road" || b === "road";
    if (outdoor) {
      var ax = ar.cx, ay = ar.cy;
      var bx = br.cx, by = br.cy;
      var mx = (ax + bx) / 2 + (by - ay) * 0.08;
      var my = (ay + by) / 2 - (bx - ax) * 0.08;
      corridors.push(path("M" + n(ax) + " " + n(ay) + " Q" + n(mx) + " " + n(my) + " " + n(bx) + " " + n(by),
        "dmap__path" + (bothVisited ? "" : " dmap__path--unknown")));
      return;
    }

    var horizontal = e.dir === "east" || e.dir === "west";
    var d = 7;
    if (horizontal) {
      var hx1 = ar.cx < br.cx ? ar.x + ar.w : ar.x;
      var hx2 = ar.cx < br.cx ? br.x : br.x + br.w;
      if (hx2 < hx1) { var tmp = hx1; hx1 = hx2; hx2 = tmp; }
      var hy = ar.cy;
      corridors.push(rect(hx1, hy - d, Math.max(6, hx2 - hx1), d * 2, style));
      if (isVisited(a)) doors.push(door(ar, e.dir, secret, locked));
      if (isVisited(b)) doors.push(door(br, opposite(e.dir), secret, locked));
    } else {
      var vy1 = ar.cy < br.cy ? ar.y + ar.h : ar.y;
      var vy2 = ar.cy < br.cy ? br.y : br.y + br.h;
      if (vy2 < vy1) { var tmp2 = vy1; vy1 = vy2; vy2 = tmp2; }
      var vx = ar.cx;
      corridors.push(rect(vx - d, vy1, d * 2, Math.max(6, vy2 - vy1), style));
      if (isVisited(a)) doors.push(door(ar, e.dir, secret, locked));
      if (isVisited(b)) doors.push(door(br, opposite(e.dir), secret, locked));
    }

    if (locked) {
      var mx2 = (ar.cx + br.cx) / 2;
      var my2 = (ar.cy + br.cy) / 2;
      corridors.push(circle(mx2, my2, 3.6, "dmap__lock-bg"));
      corridors.push(text(mx2, my2 + 2.2, "✕", "dmap__lock", 5, "middle"));
    }
  }

  function opposite(dir) {
    return { north: "south", south: "north", east: "west", west: "east" }[dir];
  }

  function door(r, side, secret, locked) {
    var cls = "dmap__door" + (secret ? " dmap__door--secret" : "") + (locked ? " dmap__door--locked" : "");
    var out = [];
    if (side === "north" || side === "south") {
      var y = side === "north" ? r.y : r.y + r.h;
      out.push(line(r.cx - 7, y, r.cx + 7, y, "dmap__door-gap"));
      out.push(line(r.cx - 6, y, r.cx + 5, y + (side === "north" ? 4 : -4), cls));
    } else {
      var x = side === "west" ? r.x : r.x + r.w;
      out.push(line(x, r.cy - 7, x, r.cy + 7, "dmap__door-gap"));
      out.push(line(x, r.cy - 6, x + (side === "west" ? 4 : -4), r.cy + 5, cls));
    }
    return out.join("");
  }

  /* --- Комнаты ---------------------------------------------------------- */

  function roomPath(r) {
    var j = (hash(r.id) % 3) - 1;
    var x = r.x, y = r.y, w = r.w, h = r.h;
    return "M" + n(x + 1) + " " + n(y - j) +
      " L" + n(x + w - 1) + " " + n(y + 1) +
      " L" + n(x + w + j) + " " + n(y + h - 1) +
      " L" + n(x + 1) + " " + n(y + h + j) + " Z";
  }

  function room(id, floor, full) {
    var r = rectOf(id, floor);
    var visited = isVisited(id);
    var current = isCurrent(id);
    var locked = isLocked(id);
    var secret = !!SECRET[id];
    var outdoor = !!OUTDOOR[id];
    var cls = "dmap__room";
    if (!visited) cls += " dmap__room--unknown";
    if (current) cls += " dmap__room--current";
    if (outdoor) cls += " dmap__room--outdoor";
    if (locked) cls += " dmap__room--locked";
    if (secret) cls += " dmap__room--secret";

    var out = [];
    out.push('<g class="dmap__room-g">');
    out.push("<title>" + esc(pick(D.ROOMS[id].name)) + "</title>");

    if (current) {
      out.push(circle(r.cx, r.cy, r.w * 0.85, "dmap__glow", ' fill="url(#' + C.prefix + 'glow)"'));
    }

    if (ROUND[id]) {
      out.push(circle(r.cx, r.cy, r.w / 2, cls));
    } else if (r.spec.path) {
      out.push(circle(r.cx, r.cy, 7, "dmap__waypoint"));
      out.push(circle(r.cx, r.cy, 2, "dmap__waypoint-dot"));
    } else {
      var wall = { x: r.x - 2.2, y: r.y - 2.2, w: r.w + 4.4, h: r.h + 4.4, id: r.id };
      out.push(path(roomPath(wall), "dmap__room-wall"));
      out.push(path(roomPath(r), cls));
    }

    if (visited) {
      out.push(furniture(id, r));
      out.push(markers(id, r, full));
      out.push(stairs(id, r, floor, full));
    } else {
      out.push(text(r.cx, r.cy + 3, "?", "dmap__unknown-mark", 8, "middle"));
    }

    if (full && visited) out.push(label(id, r));

    if (locked) {
      out.push(circle(r.x + 6, r.y + 6, 3.8, "dmap__lock-bg"));
      out.push(text(r.x + 6, r.y + 8, "✕", "dmap__lock", 5, "middle"));
    }

    out.push("</g>");
    return out.join("");
  }

  function markers(id, r, full) {
    var out = [];
    var foe = isFoe(id);
    var loot = hasLoot(id);
    var secret = !!SECRET[id];

    if (isCurrent(id)) {
      out.push(circle(r.cx, r.cy, 3, "dmap__you-dot"));
    }
    if (foe) {
      var fx = r.x + r.w - 6;
      var fy = r.y + 7;
      out.push(circle(fx, fy, 4.6, "dmap__mark-bg dmap__mark-bg--foe"));
      out.push(text(fx, fy + 2.4, "!", "dmap__mark dmap__mark--foe", 6, "middle"));
    }
    if (loot) {
      var lx = r.x + r.w - 6;
      var ly = foe ? r.y + r.h - 6 : r.y + 7;
      out.push(circle(lx, ly, 4.2, "dmap__mark-bg dmap__mark-bg--loot"));
      out.push(text(lx, ly + 2, "$", "dmap__mark dmap__mark--loot", 5.2, "middle"));
    }
    if (secret) {
      out.push(text(r.x + 7, r.y + 8, "✦", "dmap__mark dmap__mark--secret", 5.2, "middle"));
    }
    return out.join("");
  }

  function stairs(id, r, floor, full) {
    var out = [];
    C.helpers.roomExits(id).forEach(function (e) {
      if (!e.to || floorOf(e.to) === floor) return;
      var down = floor === "upper";
      var x = r.cx;
      var y = r.cy;
      if (e.dir === "north") y = r.y + 6;
      else if (e.dir === "south") y = r.y + r.h - 6;
      else if (e.dir === "west") x = r.x + 7;
      else x = r.x + r.w - 7;

      var g = [];
      g.push(rect(x - 6, y - 4, 12, 8, "dmap__stair"));
      g.push(line(x - 5, y - 1, x + 5, y - 1, "dmap__stair-line"));
      g.push(line(x - 5, y + 2, x + 5, y + 2, "dmap__stair-line"));
      g.push(text(x, y + 2, down ? "↓" : "↑", "dmap__stair-mark", 5.4, "middle"));
      if (full) {
        g.push(text(x, y + 9, down ? t("mapStairsDown") : t("mapStairsUp"), "dmap__micro", 4.2, "middle"));
      }
      out.push('<g class="dmap__stairs">' + g.join("") + "</g>");
    });
    return out.join("");
  }

  function wrapName(name) {
    if (name.length <= 13) return [name];
    var words = name.split(" ");
    if (words.length === 1) return [name];
    var mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }

  function label(id, r) {
    var name = wrapName(pick(D.ROOMS[id].name));
    var size = 6.6;
    var lh = 7.2;
    var width = 0;
    name.forEach(function (s) { width = Math.max(width, s.length * 3.1); });
    var boxW = width + 7;
    var boxH = name.length * lh + 3;
    var x = r.cx - boxW / 2;
    var y = r.cy - boxH / 2 + 2;
    var out = [];
    out.push(rect(x, y, boxW, boxH, "dmap__label-bg", ' rx="1.5"'));
    name.forEach(function (s, i) {
      out.push(text(r.cx, y + 5 + i * lh, s, "dmap__label", size, "middle"));
    });
    return out.join("");
  }

  /* --- Мебель ----------------------------------------------------------- */

  function frect(r, x, y, w, h) { return rect(r.x + x, r.y + y, w, h, "dmap__furn"); }
  function fline(r, x1, y1, x2, y2) { return line(r.x + x1, r.y + y1, r.x + x2, r.y + y2, "dmap__furn"); }
  function fcirc(r, x, y, rad) { return circle(r.x + x, r.y + y, rad, "dmap__furn"); }

  function furniture(id, r) {
    var out = [];
    var w = r.w, h = r.h;
    switch (id) {
      case "village":
        out.push(frect(r, 16, 18, 14, 10));
        out.push(path("M" + (r.x + 14) + " " + (r.y + 18) + " L" + (r.x + 23) + " " + (r.y + 11) + " L" + (r.x + 32) + " " + (r.y + 18), "dmap__furn"));
        out.push(frect(r, 40, 26, 12, 9));
        out.push(path("M" + (r.x + 38) + " " + (r.y + 26) + " L" + (r.x + 46) + " " + (r.y + 20) + " L" + (r.x + 54) + " " + (r.y + 26), "dmap__furn"));
        out.push(frect(r, 92, 18, 14, 10));
        out.push(path("M" + (r.x + 90) + " " + (r.y + 18) + " L" + (r.x + 99) + " " + (r.y + 11) + " L" + (r.x + 108) + " " + (r.y + 18), "dmap__furn"));
        out.push(fcirc(r, 70, 38, 4));
        out.push(fcirc(r, 70, 38, 2));
        break;
      case "chapel":
        out.push(frect(r, w / 2 - 7, 5, 14, 4));
        out.push(fline(r, w / 2, 9, w / 2, 18));
        out.push(fline(r, w / 2 - 4, 13, w / 2 + 4, 13));
        out.push(fline(r, 8, h - 10, w - 8, h - 10));
        out.push(fline(r, 8, h - 6, w - 8, h - 6));
        break;
      case "graveyard":
        for (var gx = 0; gx < 3; gx++) {
          for (var gy = 0; gy < 2; gy++) {
            out.push(frect(r, 12 + gx * 16, 12 + gy * 14, 6, 9));
          }
        }
        out.push(fcirc(r, 54, 34, 5));
        out.push(fline(r, 54, 39, 54, 43));
        break;
      case "road":
        out.push(frect(r, 14, 5, 6, 10));
        out.push(fline(r, 17, 5, 17, 15));
        break;
      case "gate":
        out.push(frect(r, 3, 2, 8, 12));
        out.push(frect(r, w - 11, 2, 8, 12));
        for (var i = 0; i < 6; i++) out.push(fline(r, w / 2 - 10 + i * 4, 4, w / 2 - 10 + i * 4, 12));
        break;
      case "courtyard":
        out.push(fcirc(r, w / 2, h / 2, 8));
        out.push(fcirc(r, w / 2, h / 2, 4));
        out.push(fline(r, w / 2 - 12, h / 2 - 2, w / 2 - 16, h / 2 - 5));
        out.push(fline(r, w / 2 + 12, h / 2 + 2, w / 2 + 16, h / 2 + 5));
        out.push(fline(r, 8, h - 8, 12, h - 12));
        out.push(fline(r, w - 10, 8, w - 6, 12));
        break;
      case "nave":
        for (var cy = 0; cy < 2; cy++) {
          for (var cx = 0; cx < 4; cx++) {
            out.push(fcirc(r, 14 + cx * 16, 12 + cy * 20, 2.2));
          }
        }
        out.push(frect(r, w / 2 - 8, 3, 16, 4));
        out.push(fline(r, w / 2, 7, w / 2, h - 4));
        break;
      case "hall":
        out.push(frect(r, 8, 12, w - 16, 6));
        out.push(frect(r, 8, 25, w - 16, 6));
        out.push(fline(r, 6, 10, 6, 31));
        out.push(fline(r, w - 6, 10, w - 6, 31));
        break;
      case "armory":
        for (var ax = 0; ax < 3; ax++) {
          out.push(fline(r, 10 + ax * 13, 7, 10 + ax * 13, h - 7));
          out.push(fline(r, 7 + ax * 13, 14, 13 + ax * 13, 14));
        }
        break;
      case "cell":
        out.push(frect(r, 6, h - 12, 16, 5));
        out.push(fline(r, w - 10, 6, w - 10, 14));
        out.push(fline(r, w - 13, 10, w - 7, 10));
        break;
      case "crypt":
        for (var ni = 0; ni < 3; ni++) {
          out.push(frect(r, 7, 8 + ni * 11, 7, 7));
          out.push(frect(r, w - 14, 8 + ni * 11, 7, 7));
        }
        out.push(frect(r, w / 2 - 9, h / 2 - 4, 18, 8));
        break;
      case "library":
        for (var bi = 0; bi < 4; bi++) {
          out.push(frect(r, 8 + bi * 13, 6, 9, 4));
          out.push(frect(r, 8 + bi * 13, h - 10, 9, 4));
        }
        out.push(fline(r, w / 2, 18, w / 2, h - 18));
        break;
      case "ossuary":
        for (var si = 0; si < 6; si++) {
          var sx = 8 + si * 9;
          out.push(fcirc(r, sx, 7, 2));
          out.push(fcirc(r, sx - 0.7, 7, 0.4));
          out.push(fcirc(r, sx + 0.7, 7, 0.4));
        }
        out.push(frect(r, w / 2 - 8, h / 2 - 3, 16, 7));
        break;
      case "scriptorium":
        for (var di = 0; di < 3; di++) {
          out.push(frect(r, 8 + di * 17, 10, 11, 5));
          out.push(fline(r, 8 + di * 17, 15, 19 + di * 17, 15));
          out.push(frect(r, 8 + di * 17, h - 16, 11, 5));
        }
        break;
      case "furnace":
        out.push(fcirc(r, w / 2, h / 2, 11));
        out.push(fcirc(r, w / 2, h / 2, 6));
        out.push(fcirc(r, w / 2 - 3, h / 2 + 2, 1.2));
        out.push(fcirc(r, w / 2 + 3, h / 2 - 1, 1.2));
        break;
      case "tomb":
        for (var ti = 0; ti < 3; ti++) {
          out.push(frect(r, 9 + ti * 16, h / 2 - 8, 11, 16));
        }
        break;
      case "choir":
        for (var ci = 0; ci < 2; ci++) {
          for (var cj = 0; cj < 3; cj++) {
            out.push(fcirc(r, 14 + cj * 18, 12 + ci * 22, 2.2));
          }
        }
        out.push(path("M" + (r.x + 8) + " " + (r.y + h - 6) + " Q" + (r.x + w / 2) + " " + (r.y + h - 18) + " " + (r.x + w - 8) + " " + (r.y + h - 6), "dmap__furn"));
        break;
      case "throne":
        out.push(frect(r, 7, 7, w - 14, h - 14));
        out.push(frect(r, w / 2 - 8, 14, 16, 22));
        out.push(frect(r, w / 2 - 5, 17, 10, 15));
        out.push(fcirc(r, 15, 16, 1.4));
        out.push(fcirc(r, w - 15, 16, 1.4));
        break;
      case "vault":
        out.push(frect(r, w / 2 - 8, h / 2 - 6, 16, 11));
        out.push(fline(r, w / 2 - 8, h / 2 - 6, w / 2 + 8, h / 2 - 6));
        out.push(fcirc(r, w / 2, h / 2, 1));
        break;
      case "tower":
        out.push(fcirc(r, w / 2, h / 2, 10));
        out.push(fcirc(r, w / 2, h / 2, 4));
        out.push(fline(r, w / 2, h / 2 - 10, w / 2, h / 2 + 10));
        break;
      case "pit":
        out.push(fline(r, 7, 9, w - 7, 9));
        out.push(fline(r, 9, 15, w - 9, 15));
        out.push(fline(r, 11, 21, w - 11, 21));
        out.push(fcirc(r, w - 10, h - 8, 2));
        break;
      case "pen":
        for (var pi = 0; pi < 4; pi++) {
          out.push(fline(r, 8 + pi * 10, 5, 8 + pi * 10, 11));
        }
        out.push(fline(r, 8, 5, 38, 5));
        out.push(fcirc(r, w - 10, h - 10, 2));
        break;
      default:
        break;
    }
    return out.join("");
  }

  /* --- Сборка ----------------------------------------------------------- */

  function token(cx, cy) {
    return '<g class="dmap__token">' +
      circle(cx, cy, 9, "dmap__token-ring") +
      circle(cx, cy, 6.5, "dmap__token-body") +
      circle(cx, cy, 2.6, "dmap__token-core") +
      path("M" + (cx - 1.6) + " " + (cy - 11) + " L" + (cx + 1.6) + " " + (cy - 11) + " L" + cx + " " + (cy - 14.5) + " Z", "dmap__token-nub") +
      "</g>";
  }

  /* Короткое имя для коробки соседа: до 14 символов, две строки. */
  function shortLabel(name) {
    if (name.length <= 14) return [name];
    var words = name.split(" ");
    if (words.length === 1) return [name.slice(0, 13) + "\u2026"];
    var lines = [], cur = "";
    words.forEach(function (w) {
      if ((cur + " " + w).trim().length <= 14) cur = (cur + " " + w).trim();
      else { if (cur) lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 2);
  }

  function focusRoom(id, floor) {
    var r = rectOf(id, floor);
    var foe = isFoe(id);
    var loot = hasLoot(id);
    var secret = !!SECRET[id];

    var rw = Math.min(r.w, 120);
    var rh = Math.min(r.h, 80);
    var nw = 84, nh = 48;
    var gap = 26;
    var tw = 14;
    var M = 16;

    var cur = { x: -rw / 2, y: -rh / 2, w: rw, h: rh };
    var boxes = [];

    C.helpers.roomExits(id).forEach(function (e) {
      var to = e.to;
      var visited = isVisited(to);
      var known = visited || isKnown(to);
      var blocked = isLocked(to) || (D.ROOMS[to] && D.ROOMS[to].sealsRequired &&
        (C.state.hero.seals || 0) < D.ROOMS[to].sealsRequired);
      var b = { w: nw, h: nh };
      if (e.dir === "north") { b.x = -nw / 2; b.y = cur.y - gap - nh; }
      else if (e.dir === "south") { b.x = -nw / 2; b.y = cur.y + rh + gap; }
      else if (e.dir === "west") { b.x = cur.x - gap - nw; b.y = -nh / 2; }
      else { b.x = cur.x + rw + gap; b.y = -nh / 2; }
      boxes.push({ e: e, box: b, to: to, visited: visited, known: known, blocked: blocked });
    });

    /* Рамка вокруг всей окрестности. */
    var minX = cur.x, maxX = cur.x + rw, minY = cur.y, maxY = cur.y + rh;
    boxes.forEach(function (it) {
      minX = Math.min(minX, it.box.x); maxX = Math.max(maxX, it.box.x + it.box.w);
      minY = Math.min(minY, it.box.y); maxY = Math.max(maxY, it.box.y + it.box.h);
    });
    var ox = -minX + M, oy = -minY + M;
    var S = (maxX - minX) + M * 2;
    var H = (maxY - minY) + M * 2;

    var out = [];
    out.push('<svg class="dmap dmap--focus' + (foe ? " dmap--focus--danger" : "") +
      '" viewBox="0 0 ' + n(S) + " " + n(H) + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      esc(pick(D.ROOMS[id].name)) + '">');
    out.push(defs(C.prefix));
    out.push(rect(0, 0, S, H, "dmap__sheetlight", ' style="fill:url(#' + C.prefix + 'sheet)"'));
    out.push(rect(0, 0, S, H, "dmap__grid", ' style="fill:url(#' + C.prefix + 'grid)"'));
    out.push(rect(0, 0, S, H, "dmap__grain", ' style="fill:url(#' + C.prefix + 'grain)"'));
    out.push('<g transform="translate(' + n(ox) + ',' + n(oy) + ')">');

    /* Коридоры к соседям; неизвестные — пунктиром. */
    boxes.forEach(function (it) {
      var b = it.box, dir = it.e.dir;
      var cls = "dmap__corridor" + (it.visited ? "" : " dmap__corridor--unknown") + (it.blocked ? " dmap__corridor--blocked" : "");
      if (dir === "north" || dir === "south") {
        var y1 = dir === "north" ? cur.y : cur.y + rh;
        var y2 = dir === "north" ? b.y + b.h : b.y;
        var xm = -tw / 2;
        out.push(line(xm, y1, xm, y2, cls));
        out.push(line(xm + tw, y1, xm + tw, y2, cls));
        if (it.blocked) out.push(rect(xm, (y1 + y2) / 2 - 3, tw, 6, "dmap__bar"));
      } else {
        var x1 = dir === "west" ? cur.x : cur.x + rw;
        var x2 = dir === "west" ? b.x + b.w : b.x;
        var ym = -tw / 2;
        out.push(line(x1, ym, x2, ym, cls));
        out.push(line(x1, ym + tw, x2, ym + tw, cls));
        if (it.blocked) out.push(rect((x1 + x2) / 2 - 3, ym, 6, tw, "dmap__bar"));
      }
    });

    /* Коробки соседей. */
    boxes.forEach(function (it) {
      var b = it.box;
      var cls = "dmap__neighbour" +
        (it.visited ? " dmap__neighbour--seen" : " dmap__neighbour--unknown") +
        (it.blocked ? " dmap__neighbour--blocked" : "");
      out.push(rect(b.x, b.y, b.w, b.h, cls, ' rx="0"'));
      if (it.visited) {
        var lines = shortLabel(pick(D.ROOMS[it.to].name));
        var ly = b.y + b.h / 2 - (lines.length - 1) * 5;
        lines.forEach(function (ln, i) {
          out.push(text(b.x + b.w / 2, ly + i * 10, ln, "dmap__nlabel", 8.5, "middle"));
        });
        if (it.blocked) out.push(text(b.x + b.w - 7, b.y + 10, "\u2715", "dmap__nmark", 9, "middle"));
      } else {
        out.push(text(b.x + b.w / 2, b.y + b.h / 2 + 5, "?", "dmap__nmark dmap__nmark--unknown", 15, "middle"));
      }
    });

    /* Текущая комната поверх всего. */
    out.push(rect(cur.x, cur.y, rw, rh, "dmap__room" + (foe ? " dmap__room--foe" : ""), ' rx="0"'));

    if (foe) {
      out.push(circle(cur.x + rw - 10, cur.y + 10, 7, "dmap__badge-bg dmap__badge-bg--foe"));
      out.push(text(cur.x + rw - 10, cur.y + 13, "!", "dmap__badge-txt", 9.5, "middle"));
    }
    if (loot) {
      out.push(circle(cur.x + rw - 10, cur.y + rh - 10, 7, "dmap__badge-bg dmap__badge-bg--loot"));
      out.push(text(cur.x + rw - 10, cur.y + rh - 7, "$", "dmap__badge-txt dmap__badge-txt--loot", 9, "middle"));
    }
    if (secret) out.push(text(cur.x + 10, cur.y + 13, "\u2726", "dmap__badge-txt dmap__badge-txt--secret", 9, "middle"));

    out.push(token(0, 0));
    out.push("</g>");
    out.push("</svg>");
    return out.join("");
  }

  function defs(prefix) {
    return '<defs>' +
      '<radialGradient id="' + prefix + 'glow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/>' +
      '<stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>' +
      "</radialGradient>" +
      '<linearGradient id="' + prefix + 'sheet" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#efe3c8"/>' +
      '<stop offset=".45" stop-color="#e6d7b4"/>' +
      '<stop offset="1" stop-color="#d8c49c"/>' +
      "</linearGradient>" +
      '<pattern id="' + prefix + 'grid" width="10" height="10" patternUnits="userSpaceOnUse">' +
      '<path d="M10 0H0V10" fill="none" stroke="#5a4a36" stroke-width=".45" opacity=".3"/>' +
      "</pattern>" +
      '<pattern id="' + prefix + 'hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<line x1="0" y1="0" x2="0" y2="6" stroke="var(--ink)" stroke-width=".9" opacity=".55"/>' +
      "</pattern>" +
      '<filter id="' + prefix + 'tex" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 .42  0 0 0 0 .33  0 0 0 0 .18  0 0 0 .06 0"/>' +
      "</filter>" +
      '<pattern id="' + prefix + 'grain" width="14" height="14" patternUnits="userSpaceOnUse">' +
      '<circle cx="2" cy="3" r=".5" fill="var(--ink)" opacity=".13"/>' +
      '<circle cx="9" cy="8" r=".35" fill="var(--ink)" opacity=".1"/>' +
      '<circle cx="5" cy="12" r=".6" fill="#8a6b3c" opacity=".08"/>' +
      "</pattern>" +
      "</defs>";
  }

  function section(floor, full) {
    var g = geom(floor);
    if (!full) g.h = C.panelH[floor];
    var out = [];
    out.push(paper(g, C.prefix));
    out.push(head(floor, g));
    if (floor === "upper") out.push(monasteryWall(g));
    var conn = connections(floor);
    out.push(conn.corridors);
    var knownCount = 0;
    Object.keys(D.ROOMS).forEach(function (id) {
      if (floorOf(id) !== floor || !isKnown(id)) return;
      knownCount++;
      out.push(room(id, floor, full));
    });
    if (!knownCount) {
      out.push(text(g.w / 2, g.y0 + g.rows * CELL_H / 2, t("legendUnknown").toUpperCase(), "dmap__empty", 6.2, "middle"));
    }
    out.push(conn.doors);
    out.push(cartouche(floor, g));
    out.push(scaleBar(g));
    return out.join("");
  }

  function render(opts) {
    C = {
      state: opts.state,
      helpers: opts.helpers,
      t: opts.t,
      pick: opts.pick,
      full: !!opts.full,
      focus: !!opts.focus,
      entered: !!opts.entered,
      prefix: (opts.focus ? "fz" : opts.full ? "fm" : "pm")
    };
    C.known = C.helpers.knownIds();
    C.visited = C.state.visited || [];
    C.panelH = {};

    if (C.focus) {
      return focusRoom(C.state.hero.location, floorOf(C.state.hero.location));
    }

    var full = !!opts.full;
    var floor = opts.floor || floorOf(C.state.hero.location);
    ["upper", "lower"].forEach(function (f) {
      var maxBottom = 0;
      Object.keys(D.ROOMS).forEach(function (id) {
        if (floorOf(id) !== f || !isKnown(id)) return;
        var r = rectOf(id, f);
        maxBottom = Math.max(maxBottom, r.y + r.h);
      });
      var base = geom(f).h;
      C.panelH[f] = maxBottom ? Math.min(base, Math.max(220, maxBottom + 30)) : base;
    });

    var w = full ? FULL_W : SHEET_W;
    var h = full ? FULL_H : C.panelH[floor];

    var out = [];
    out.push('<svg class="dmap' + (C.entered && !full ? " dmap--entered" : "") + '" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      esc(full ? t("mapFullTitle") : t("mapTitle")) + '">');
    out.push(defs(C.prefix));

    if (full) {
      out.push('<g transform="translate(0,0)">' + section("upper", true) + "</g>");
      out.push('<g transform="translate(' + (SHEET_W + GAP) + ',0)">' + section("lower", true) + "</g>");
      out.push(notes());
    } else {
      out.push(section(floor, false));
    }

    out.push("</svg>");
    return out.join("");
  }

  function notes() {
    var x = SHEET_W + GAP + PAD;
    var y = LOWER_H + 22;
    var out = [];
    out.push(text(x, y, t("mapStairsTitle").toUpperCase(), "dmap__section", 5, "start"));
    out.push(text(x, y + 9, t("mapStairsHint"), "dmap__micro", 4.2, "start"));
    out.push(text(x, y + 19, t("mapScale"), "dmap__micro", 4.2, "start"));
    return out.join("");
  }

  root.DUNGEON = {
    render: render,
    floorOf: floorOf
  };
})(window);
