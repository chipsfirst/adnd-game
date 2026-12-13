/* План подземелья в терминальной манере: символьная сетка комнат,
   «?» на неразведанном, легенда значков. Один этаж в панели, два — в окне. */
(function (root) {
  "use strict";

  var D = root.DATA;

  var GLYPH = {
    current: "[ @ ]",
    foe: "[ ! ]",
    loot: "[ $ ]",
    locked: "[ ✕ ]",
    seal: "[ ◎ ]",
    unknown: "[ ? ]",
    clear: "[ · ]",
    empty: "     "
  };

  function floorOf(id) {
    var r = D.ROOMS[id];
    return r && r.y >= 4 ? "lower" : "upper";
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function exitsOf(id) {
    var r = D.ROOMS[id];
    var out = {};
    if (!r) return out;
    Object.keys(r.exits || {}).forEach(function (dir) { out[dir] = r.exits[dir]; });
    Object.keys(r.secretExits || {}).forEach(function (dir) { out[dir] = r.secretExits[dir]; });
    return out;
  }

  /* Туман войны: видны посещённые комнаты и всё, что с ними граничит.
     Дальше «?» не расползается, пока туда не дойдёшь. */
  function knownSet(state, helpers) {
    var set = {};
    (helpers.knownIds() || []).forEach(function (id) { set[id] = true; });
    (state.visited || []).forEach(function (id) {
      set[id] = true;
      var e = exitsOf(id);
      Object.keys(e).forEach(function (dir) {
        if (D.ROOMS[e[dir]]) set[e[dir]] = true;
      });
    });
    return set;
  }

  function kindOf(id, state, helpers, known) {
    var h = state.hero;
    if (!id) return "empty";
    if (id === h.location) return "current";
    if (!known[id]) return "empty";
    var r = D.ROOMS[id];
    if (r.sealsRequired && (h.seals || 0) < r.sealsRequired) return "locked";
    if ((state.visited || []).indexOf(id) === -1) return "unknown";
    if (r.seal && (h.seals || 0) < 3) return "seal";
    if (r.monster && helpers.monsterHp(id) > 0) return "foe";
    if (r.items && r.items.length && (state.loot || []).indexOf(id) === -1) return "loot";
    return "clear";
  }

  function linked(a, b, dir) {
    if (!a || !b) return false;
    return exitsOf(a)[dir] === b;
  }

  function cell(id, state, helpers, known, pick, interactive) {
    var kind = id ? kindOf(id, state, helpers, known) : "empty";
    var name = id && state.mapKnown ? pick(D.ROOMS[id].name) : "";
    var title = name ? ' title="' + esc(name) + '" aria-label="' + esc(name) + '"' : "";
    var click = interactive && id && kind !== "empty" && kind !== "current"
      ? ' data-id="' + esc(id) + '" role="button" tabindex="0"'
      : "";
    return '<span class="amap__c amap__c--' + kind + '"' + title + click + ">" +
      GLYPH[kind] + "</span>";
  }

  function stairsFor(floor, state, helpers, known, pick) {
    var out = [];
    Object.keys(D.ROOMS).forEach(function (id) {
      if (!known[id] || floorOf(id) !== floor) return;
      var e = exitsOf(id);
      Object.keys(e).forEach(function (dir) {
        var to = e[dir];
        if (!to || !D.ROOMS[to] || floorOf(to) === floor) return;
        var down = floor === "upper";
        out.push((down ? "↓ " : "↑ ") + pick(D.ROOMS[id].name) + " → " + pick(D.ROOMS[to].name));
      });
    });
    return out;
  }

  function floorGrid(floor, state, helpers, known, pick, interactive, local) {
    var ids = Object.keys(D.ROOMS).filter(function (id) { return floorOf(id) === floor; });
    if (local) {
      var h = state.hero.location;
      var near = {};
      near[h] = true;
      Object.keys(exitsOf(h)).forEach(function (dir) { near[exitsOf(h)[dir]] = true; });
      ids = ids.filter(function (id) { return near[id]; });
    }
    if (!ids.length) return "";

    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    ids.forEach(function (id) {
      var r = D.ROOMS[id];
      minX = Math.min(minX, r.x); maxX = Math.max(maxX, r.x);
      minY = Math.min(minY, r.y); maxY = Math.max(maxY, r.y);
    });

    function idAt(x, y) {
      var found = null;
      ids.forEach(function (id) {
        var r = D.ROOMS[id];
        if (r.x === x && r.y === y) found = id;
      });
      return found;
    }

    function shown(id) {
      return id && kindOf(id, state, helpers, known) !== "empty";
    }

    var rows = [];
    for (var y = maxY; y >= minY; y--) {
      if (y < maxY) {
        var linkRow = [];
        for (var x = minX; x <= maxX; x++) {
          var up = idAt(x, y + 1), down = idAt(x, y);
          var on = shown(up) && shown(down) && (linked(up, down, "south") || linked(down, up, "north"));
          linkRow.push(on ? '<span class="amap__link">  │  </span>' : "     ");
          if (x < maxX) linkRow.push("   ");
        }
        rows.push(linkRow.join(""));
      }
      var row = [];
      for (var x2 = minX; x2 <= maxX; x2++) {
        var id = idAt(x2, y);
        row.push(cell(id, state, helpers, known, pick, interactive));
        if (x2 < maxX) {
          var a = id, b = idAt(x2 + 1, y);
          var onH = shown(a) && shown(b) && (linked(a, b, "east") || linked(b, a, "west"));
          row.push(onH ? '<span class="amap__link">───</span>' : "   ");
        }
      }
      rows.push(row.join(""));
    }

    function blank(row) {
      return !/amap__c--(current|foe|loot|unknown|locked|clear)|amap__link/.test(row);
    }
    while (rows.length && blank(rows[0])) rows.shift();
    while (rows.length && blank(rows[rows.length - 1])) rows.pop();
    return rows.join("\n");
  }

  function legend(t) {
    var rows = [
      ["@", t("legendYou"), "current"],
      ["!", t("legendEnemy"), "foe"],
      ["$", t("legendLoot"), "loot"],
      ["?", t("legendUnknown"), "unknown"],
      ["✕", t("legendLocked"), "locked"],
      ["◎", t("legendSeal"), "seal"],
      ["·", t("legendClear"), "clear"]
    ];
    return '<details class="amap__legendbox"><summary>' + esc(t("legendTitle")) + "</summary>" +
      '<ul class="legend amap__legend">' + rows.map(function (r) {
        return '<li class="legend__item"><span class="legend__mark legend__mark--' + r[2] + '">' +
          r[0] + "</span><span>" + esc(r[1]) + "</span></li>";
      }).join("") + "</ul></details>";
  }

  function block(floor, state, helpers, t, pick, opts) {
    var known = opts.known || knownSet(state, helpers);
    var g = floorGrid(floor, state, helpers, known, pick, opts.interactive, opts.local);
    var here = floorOf(state.hero.location) === floor;
    var title = t(floor === "lower" ? "floorDepths" : "floorMonastery");
    var name = here ? (state.mapKnown ? pick(D.ROOMS[state.hero.location].name) : "?") : "";
    var stairs = stairsFor(floor, state, helpers, known, pick);
    var body = g
      ? '<pre class="amap__grid" role="img" aria-label="' + esc(title) + '">' + g + "</pre>"
      : '<p class="amap__empty">' + esc(t("legendUnknown")) + "</p>";
    var tail = stairs.length
      ? '<p class="amap__stairs">' + stairs.map(esc).join(" · ") + "</p>"
      : "";
    return '<section class="amap">' +
      '<div class="amap__head"><span class="amap__title">' + esc(title.toUpperCase()) + "</span>" +
      (here ? '<span class="amap__here">' + esc(name) + "</span>" : "") +
      "</div>" + body + tail + "</section>";
  }

  function render(opts) {
    var state = opts.state, helpers = opts.helpers, t = opts.t, pick = opts.pick;
    var floor = opts.floor || floorOf(state.hero.location);
    var known = knownSet(state, helpers);
    var single = { interactive: !opts.full, local: !!opts.local, known: known };
    var out = opts.full
      ? block("upper", state, helpers, t, pick, { known: known, interactive: true }) +
        block("lower", state, helpers, t, pick, { known: known, interactive: true })
      : block(floor, state, helpers, t, pick, single);
    return '<div class="amap-set' + (opts.full ? " amap-set--full" : "") + '">' + out +
      legend(t) + "</div>";
  }

  root.DUNGEON = {
    render: render,
    floorOf: floorOf
  };
})(window);
