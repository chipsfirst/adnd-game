/* Отрисовка интерфейса и ввод. */
(function (root) {
  "use strict";

  var E = root.Engine;
  var H = E.helpers;
  var D = root.DATA;
  var R = root.RULES;
  var PRESETS = root.PRESETS || [];

  var story = document.getElementById("story");
  var mapCol = document.getElementById("map");
  var actionsCol = document.getElementById("actions");
  var sheetCol = document.getElementById("sheet");
  var journalBar = document.getElementById("journal");
  var tools = document.getElementById("tools");
  var modal = document.getElementById("modal");
  var modalBody = document.getElementById("modal-body");
  var modalTitle = document.getElementById("modal-title");

  var THEMES = [
    { id: "ash", name: { ru: "Пепел", en: "Ash" } },
    { id: "candle", name: { ru: "Свеча", en: "Candle" } },
    { id: "frost", name: { ru: "Иней", en: "Frost" } },
    { id: "parchment", name: { ru: "Пергамент", en: "Parchment" } }
  ];

  var draft = {
    presetId: null,
    custom: null,
    raceId: "human",
    classId: "fighter",
    abilities: null,
    name: ""
  };

  var themeId = readTheme();

  function readTheme() {
    try {
      var saved = localStorage.getItem("ashen-theme");
      if (saved && THEMES.some(function (t) { return t.id === saved; })) return saved;
    } catch (e) { /* ignore */ }
    return "ash";
  }

  function applyTheme() {
    document.documentElement.dataset.theme = themeId;
    try { localStorage.setItem("ashen-theme", themeId); } catch (e) { /* ignore */ }
  }

  function t(key) { return H.t(key); }
  function pick(pair) { return H.pick(pair); }
  function fmt() { return H.fmt.apply(null, arguments); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    var span = el("span", "ico", name);
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function avatar(classId, extra) {
    var span = el("span", "avatar avatar--" + classId + (extra ? " " + extra : ""));
    span.innerHTML = root.AVATARS.build(classId);
    return span;
  }

  function actionButton(label, key, action, opts) {
    opts = opts || {};
    var b = el("button", "act" + (opts.variant ? " act--" + opts.variant : ""));
    b.type = "button";
    b.appendChild(el("span", "act__label", label));
    if (key) b.appendChild(el("kbd", null, key));
    if (opts.title) b.title = opts.title + (key ? " (" + key + ")" : "");
    if (opts.disabled) b.disabled = true;
    else b.addEventListener("click", function () { E.act(action, opts.arg); });
    return b;
  }

  function bar(value, max, variant) {
    var wrap = el("div", "bar" + (variant ? " bar--" + variant : ""));
    var fill = el("div", "bar__fill");
    var ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
    fill.style.width = (ratio * 100).toFixed(2) + "%";
    wrap.appendChild(fill);
    return wrap;
  }

  function hpVariant(c) {
    if (c.hp <= c.maxHp / 3) return "low";
    if (c.hp <= c.maxHp * 0.66) return "warn";
    return "ok";
  }

  var RU_VOWELS = "аеёиоуыэюяАЕЁИОУЫЭЮЯ";

  /* Мягкие переносы для русского: Chrome на Windows не всегда включает
     словарную переноску, поэтому ставим U+00AD по гласным. */
  function hyphenate(text) {
    if (E.getState() && E.getState().lang !== "ru") return text;
    return String(text).replace(/[А-Яа-яЁё]{7,}/g, function (word) {
      var out = "";
      for (var i = 0; i < word.length; i++) {
        out += word.charAt(i);
        if (i >= 2 && word.length - i >= 5 && RU_VOWELS.indexOf(word.charAt(i)) !== -1) {
          out += "\u00AD";
        }
      }
      return out;
    });
  }

  function modsLine(mods) {
    var parts = [];
    R.ABILITY_ORDER.forEach(function (k) {
      if (mods[k]) parts.push(pick(R.ABILITY_NAMES[k].short) + " " + (mods[k] > 0 ? "+" : "") + mods[k]);
    });
    return parts.length ? parts.join(" · ") : "—";
  }

  /* --- Создание героя --------------------------------------------------- */

  function allowedClasses(raceId) {
    return R.CLASSES.filter(function (c) { return E.classAllowed(raceId, c.id); });
  }

  function selectedConfig() {
    if (draft.presetId) {
      var preset = PRESETS.filter(function (p) { return p.id === draft.presetId; })[0];
      if (preset) {
        return {
          presetId: preset.id,
          raceId: preset.raceId,
          classId: preset.classId,
          abilities: preset.abilities,
          name: pick(preset.name)
        };
      }
    }
    if (draft.custom && draft.custom.abilities) return draft.custom;
    return null;
  }

  function presetCard(preset) {
    var active = draft.presetId === preset.id;
    var b = el("button", "preset" + (active ? " preset--on" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", active ? "true" : "false");

    b.appendChild(avatar(preset.classId, "avatar--lg"));

    var body = el("span", "preset__body");
    body.appendChild(el("span", "preset__name", pick(preset.name)));
    body.appendChild(el("span", "preset__meta",
      pick(H.race(preset.raceId).name) + " · " + pick(H.klass(preset.classId).name) + " · " + t("level") + "\u00A03"));
    body.appendChild(el("span", "preset__tag", pick(preset.tagline)));
    b.appendChild(body);

    b.appendChild(el("span", "preset__check", "✓"));
    b.addEventListener("click", function () {
      draft.presetId = preset.id;
      draft.custom = null;
      render();
    });
    return b;
  }

  function buildEnterBar() {
    var config = selectedConfig();
    var bar = el("div", "enterbar");

    var who = el("div", "enterbar__who");
    if (config) {
      who.appendChild(avatar(config.classId, "avatar--sm"));
      var info = el("div", "enterbar__info");
      info.appendChild(el("strong", null, config.name || t("namePlaceholder")));
      info.appendChild(el("span", null, " · " + pick(H.race(config.raceId).name) + " · " + pick(H.klass(config.classId).name)));
      who.appendChild(info);
    } else {
      who.appendChild(el("span", "enterbar__hint", t("needHero")));
    }
    bar.appendChild(who);

    var enter = el("button", "btn btn--primary", t("begin"));
    enter.type = "button";
    enter.disabled = !config;
    if (!config) enter.title = t("needHero");
    enter.addEventListener("click", function () {
      var cfg = selectedConfig();
      if (cfg) E.begin(cfg);
    });
    bar.appendChild(enter);

    if (E.hasSave()) {
      var cont = el("button", "btn", t("continueGame"));
      cont.type = "button";
      cont.addEventListener("click", function () { if (!E.load()) showToast(t("corrupt")); });
      bar.appendChild(cont);
    }
    return bar;
  }

  function renderMenu() {
    var wrap = el("div", "screen screen--menu");
    wrap.appendChild(el("p", "lead", t("lead")));

    var presetPanel = el("section", "panel panel--presets");
    presetPanel.appendChild(el("h2", "panel__title", t("presetsTitle")));
    presetPanel.appendChild(el("p", "hint", t("presetsHint")));
    var grid = el("div", "presetgrid");
    PRESETS.forEach(function (p) { grid.appendChild(presetCard(p)); });
    presetPanel.appendChild(grid);
    wrap.appendChild(presetPanel);
    wrap.appendChild(buildEnterBar());

    var customPanel = el("section", "panel panel--create");
    customPanel.appendChild(el("h2", "panel__title", t("customTitle")));

    var raceGrid = el("div", "racegrid");
    R.RACES.forEach(function (rc) {
      var b = el("button", "racecard" + (draft.raceId === rc.id ? " racecard--on" : ""));
      b.type = "button";
      b.appendChild(el("span", "racecard__name", pick(rc.name)));
      b.appendChild(el("span", "racecard__mods", modsLine(rc.mods)));
      b.addEventListener("click", function () {
        draft.raceId = rc.id;
        if (!E.classAllowed(rc.id, draft.classId)) {
          var first = allowedClasses(rc.id)[0];
          if (first) draft.classId = first.id;
        }
        render();
      });
      raceGrid.appendChild(b);
    });
    customPanel.appendChild(raceGrid);

    var raceInfo = H.race(draft.raceId);
    var traits = el("ul", "traits");
    raceInfo.traits.forEach(function (tr) { traits.appendChild(el("li", null, pick(tr))); });
    customPanel.appendChild(traits);

    var classGrid = el("div", "classgrid");
    allowedClasses(draft.raceId).forEach(function (c) {
      var active = draft.classId === c.id;
      var b = el("button", "classcard classcard--" + c.group + (active ? " classcard--on" : ""));
      b.type = "button";
      var head = el("div", "classcard__head");
      head.appendChild(el("span", "classname", pick(c.name)));
      var lim = H.levelLimit(c.id, draft.raceId);
      head.appendChild(el("span", "classlimit", lim < 99 ? fmt(t("levelLimit"), lim) : "∞"));
      b.appendChild(head);
      b.appendChild(el("span", "classcard__stats", "d" + c.hd + " · THAC0 " + c.thac0[0] + " · AC " + c.baseAc));
      b.appendChild(el("p", "classcard__desc", pick(c.desc)));
      b.addEventListener("click", function () { draft.classId = c.id; render(); });
      classGrid.appendChild(b);
    });
    customPanel.appendChild(classGrid);

    var abGrid = el("div", "abgrid");
    R.ABILITY_ORDER.forEach(function (key) {
      var box = el("div", "abbox");
      box.appendChild(el("span", "abbox__label", pick(R.ABILITY_NAMES[key].short)));
      if (!draft.abilities) {
        box.appendChild(el("span", "abbox__score", "—"));
      } else {
        var final = E.applyRacialMods(draft.abilities, draft.raceId)[key];
        box.appendChild(el("span", "abbox__score", String(final)));
      }
      abGrid.appendChild(box);
    });
    customPanel.appendChild(abGrid);

    var manualAb = el("div", "abgrid abgrid--manual");
    var abInputs = {};
    R.ABILITY_ORDER.forEach(function (key) {
      var inp = el("input", "abinput");
      inp.type = "number";
      inp.min = "3";
      inp.max = "18";
      inp.placeholder = pick(R.ABILITY_NAMES[key].short);
      inp.setAttribute("aria-label", pick(R.ABILITY_NAMES[key].short));
      abInputs[key] = inp;
      manualAb.appendChild(inp);
    });
    customPanel.appendChild(el("p", "hint", t("abilitiesManual")));
    customPanel.appendChild(manualAb);
    var applyAb = el("button", "btn", t("abilitiesApply"));
    applyAb.type = "button";
    applyAb.addEventListener("click", function () {
      var out = {};
      var ok = true;
      R.ABILITY_ORDER.forEach(function (key) {
        var v = Number(abInputs[key].value);
        if (!v || v < 3 || v > 18) ok = false;
        out[key] = v;
      });
      if (!ok) { showToast(t("abilitiesInvalid")); return; }
      draft.abilities = out;
      render();
    });
    customPanel.appendChild(applyAb);

    var rollRow = el("div", "rollrow");
    var rollBtn = el("button", "btn btn--ghost", draft.abilities ? t("reroll") : t("roll"));
    rollBtn.type = "button";
    rollBtn.addEventListener("click", function () {
      draft.abilities = E.rollAbilities();
      render();
    });
    rollRow.appendChild(rollBtn);
    rollRow.appendChild(el("span", "hint", t("rollHint")));
    customPanel.appendChild(rollRow);

    var nameRow = el("label", "namerow");
    nameRow.appendChild(el("span", "label", t("nameLabel")));
    var input = el("input", "nameinput");
    input.type = "text";
    input.maxLength = 24;
    input.id = "hero-name";
    input.placeholder = t("namePlaceholder");
    input.value = draft.name;
    input.addEventListener("input", function () { draft.name = input.value; });
    nameRow.appendChild(input);
    customPanel.appendChild(nameRow);

    var makeBtn = el("button", "btn", t("makeHero"));
    makeBtn.type = "button";
    makeBtn.disabled = !draft.abilities;
    makeBtn.addEventListener("click", function () {
      if (!draft.abilities) return;
      draft.custom = {
        raceId: draft.raceId,
        classId: draft.classId,
        abilities: draft.abilities,
        name: draft.name.trim() || null
      };
      draft.presetId = null;
      E.begin(draft.custom);
    });
    customPanel.appendChild(makeBtn);
    wrap.appendChild(customPanel);

    story.replaceChildren(wrap);
  }

  /* --- Левая колонка ---------------------------------------------------- */

  function renderRoom(r) {
    var sec = el("section", "room");
    if (r.glyph) {
      var sigil = el("span", "room__sigil", r.glyph);
      sigil.setAttribute("aria-hidden", "true");
      sec.appendChild(sigil);
    }
    var y = r.y;
    var act = y < 0 ? t("actPrologue") : (y <= 3 ? t("actMonastery") : t("actDepths"));
    sec.appendChild(el("p", "room__act", act));
    var h = el("h2", "room__name");
    h.appendChild(icon("▍"));
    h.appendChild(document.createTextNode(pick(r.name)));
    sec.appendChild(h);
    String(pick(r.desc)).split("\n\n").forEach(function (text) {
      sec.appendChild(el("p", "room__desc", hyphenate(text)));
    });
    return sec;
  }

  function renderMonster(c, r) {
    var m = H.monsterHere();
    if (!m) return null;
    var hp = H.monsterHp(c.location);
    if (hp <= 0) return null;
    var card = el("section", "enemy");
    var head = el("div", "enemy__head");
    head.appendChild(icon("⚔"));
    head.appendChild(el("span", "enemy__label", t("enemy")));
    head.appendChild(el("span", "enemy__name", pick(m.name)));
    head.appendChild(el("span", "enemy__hp", hp + "/" + m.hp + " HP"));
    card.appendChild(head);
    card.appendChild(el("div", "enemy__meta",
      "AC " + m.ac + " · THAC0 " + m.thac0 + " · HD " + m.hd + " · XP " + m.xp));
    card.appendChild(bar(hp, m.hp, "enemy"));
    if (m.special) {
      card.appendChild(el("p", "enemy__special",
        t("special" + m.special.charAt(0).toUpperCase() + m.special.slice(1))));
    }
    return card;
  }

  function renderStory() {
    var st = E.getState();
    var c = st.hero;
    var r = H.currentRoom();
    var wrap = el("section", "panel panel--story");
    wrap.appendChild(renderRoom(r));
    var monster = renderMonster(c, r);
    if (monster) wrap.appendChild(monster);
    story.replaceChildren(wrap);
  }

  /* --- Центр: карта и действия ----------------------------------------- */

  function mapCell(id, known) {
    var c = E.getState().hero;
    if (!id) return { text: "", cls: "empty" };
    if (id === c.location) return { text: "◉", cls: "current", title: pick(D.ROOMS[id].name) };
    if (known.indexOf(id) === -1) return { text: "", cls: "empty" };
    var r = D.ROOMS[id];
    if (r.sealsRequired && (c.seals || 0) < r.sealsRequired) return { text: "✕", cls: "locked", title: pick(r.name) };
    if (E.getState().visited.indexOf(id) === -1) return { text: "?", cls: "unknown", title: pick(r.name) };
    if (r.monster && H.monsterHp(id) > 0) return { text: "!", cls: "foe", title: pick(r.name) };
    if (r.items && r.items.length && E.getState().loot.indexOf(id) === -1) return { text: "$", cls: "loot", title: pick(r.name) };
    return { text: "·", cls: "clear", title: pick(r.name) };
  }

  function connected(a, b) {
    var ra = D.ROOMS[a];
    if (!ra) return false;
    var dirs = Object.keys(ra.exits || {}).concat(ra.secretExits ? Object.keys(ra.secretExits) : []);
    return dirs.some(function (dir) {
      var to = (ra.exits && ra.exits[dir]) || (ra.secretExits && ra.secretExits[dir]);
      return to === b;
    });
  }

  function renderMapPanel() {
    var st = E.getState();
    var known = H.knownIds();
    var xs = [], ys = [];
    known.forEach(function (id) { xs.push(D.ROOMS[id].x); ys.push(D.ROOMS[id].y); });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var cols = (maxX - minX) * 2 + 1;
    var rows = (maxY - minY) * 2 + 1;

    var panel = el("section", "panel panel--map");
    panel.appendChild(el("h3", "panel__title panel__title--map", t("mapTitle")));

    var grid = el("div", "map");
    var narrow = window.innerWidth < 820;
    var roomSize = narrow
      ? (cols <= 5 ? 42 : 34)
      : (cols <= 5 ? 62 : cols <= 7 ? 54 : 46);
    var rowSizes = [];
    for (var i = 0; i < rows; i++) rowSizes.push((i % 2 === 0 ? roomSize : 14) + "px");
    grid.style.gap = "5px";
    grid.style.gridTemplateColumns = "repeat(" + cols + ", " + roomSize + "px)";
    grid.style.gridTemplateRows = rowSizes.join(" ");
    grid.setAttribute("role", "img");
    grid.setAttribute("aria-label", t("mapTitle"));

    function idAt(x, y) {
      var found = null;
      Object.keys(D.ROOMS).forEach(function (id) {
        var rr = D.ROOMS[id];
        if (rr.x === x && rr.y === y) found = id;
      });
      return found;
    }

    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        var cell = el("div", "map__cell");
        cell.style.gridRow = String(row + 1);
        cell.style.gridColumn = String(col + 1);
        var evenRow = row % 2 === 0, evenCol = col % 2 === 0;
        var x = minX + Math.floor(col / 2);
        var y = maxY - Math.floor(row / 2);
        if (evenRow && evenCol) {
          var info = mapCell(idAt(x, y), known);
          cell.className += " map__room map__room--" + info.cls;
          if (info.text) cell.textContent = info.text;
          if (info.title) { cell.title = info.title; cell.setAttribute("aria-label", info.title); }
        } else if (evenRow && !evenCol) {
          var left = idAt(x, y), right = idAt(x + 1, y);
          if (left && right && known.indexOf(left) !== -1 && known.indexOf(right) !== -1 && connected(left, right)) {
            cell.className += " map__link map__link--h";
          }
        } else if (!evenRow && evenCol) {
          var up = idAt(x, y), down = idAt(x, y - 1);
          if (up && down && known.indexOf(up) !== -1 && known.indexOf(down) !== -1 && connected(up, down)) {
            cell.className += " map__link map__link--v";
          }
        }
        grid.appendChild(cell);
      }
    }
    panel.appendChild(grid);

    var legend = el("ul", "legend");
    [["◉", t("legendYou"), "current"], ["!", t("legendEnemy"), "foe"],
     ["$", t("legendLoot"), "loot"], ["?", t("legendUnknown"), "unknown"],
     ["✕", t("legendLocked"), "locked"], ["·", t("legendClear"), "clear"]].forEach(function (row2) {
      var li = el("li", "legend__item");
      li.appendChild(el("span", "legend__mark legend__mark--" + row2[2], row2[0]));
      li.appendChild(el("span", null, row2[1]));
      legend.appendChild(li);
    });
    panel.appendChild(legend);

    var seals = el("div", "seals");
    for (var s = 0; s < 3; s++) {
      seals.appendChild(el("span", "seal" + (s < (st.hero.seals || 0) ? " seal--open" : ""), s < (st.hero.seals || 0) ? "●" : "○"));
    }
    seals.appendChild(el("span", "seals__count", (st.hero.seals || 0) + "/3"));
    panel.appendChild(seals);

    mapCol.replaceChildren(panel);
    mapCol.hidden = false;
  }

  function renderSpells(c) {
    var known = H.spellsKnown();
    if (!known.length) return null;
    var left = H.spellSlotsLeft();
    var box = el("section", "spellbook");
    var head = el("h3", "section-title", "✧ " + t("spellsTitle"));
    var parts = [];
    left.forEach(function (n, i) {
      if ((H.slots()[i] || 0) > 0) {
        parts.push((E.getState().lang === "ru" ? (i + 1) + "-й" : "L" + (i + 1)) + ": " + n + "/" + H.slots()[i]);
      }
    });
    head.appendChild(el("span", "spellslots", parts.join(" · ")));
    box.appendChild(head);
    var row = el("div", "spellrow");
    known.forEach(function (sp) {
      var uses = left[sp.level - 1] || 0;
      var b = el("button", "spell" + (uses ? "" : " spell--spent"));
      b.type = "button";
      b.appendChild(el("span", "spell__name", pick(sp.name)));
      b.appendChild(el("span", "spell__lvl", "L" + sp.level));
      b.appendChild(el("span", "spell__uses", uses > 0 ? t("prepared") : t("noSlots")));
      b.title = pick(sp.desc);
      b.disabled = uses <= 0;
      b.addEventListener("click", function () { E.act("cast", sp.id); });
      row.appendChild(b);
    });
    box.appendChild(row);
    return box;
  }

  function renderRollPrompt(st) {
    var p = st.pending;
    var panel = el("section", "panel panel--actions panel--roll");
    panel.appendChild(el("h3", "panel__title", t("actionsTitle")));
    panel.appendChild(el("p", "rollbox__label", fmt(t("rollPrompt"), p.label, p.sides)));
    panel.appendChild(el("p", "hint", fmt(t("rollRange"), (p.min || 1), p.sides)));

    var row = el("div", "rollbox__row");
    var input = el("input", "rollinput");
    input.type = "number";
    input.min = String(p.min || 1);
    input.max = String(p.sides);
    input.placeholder = "1–" + p.sides;
    input.id = "roll-input";
    input.setAttribute("aria-label", t("rollInputHint"));
    row.appendChild(input);

    function apply(value) {
      var v = Number(value);
      if (!v || v < 1 || v > p.sides) {
        showToast(fmt(t("rollInvalid"), p.sides));
        return;
      }
      E.resolvePending(v);
    }

    var applyBtn = el("button", "btn btn--primary", t("rollApply"));
    applyBtn.type = "button";
    applyBtn.addEventListener("click", function () { apply(input.value); });
    row.appendChild(applyBtn);

    var randBtn = el("button", "btn", t("rollRandom"));
    randBtn.type = "button";
    randBtn.addEventListener("click", function () {
      apply((p.min || 1) + Math.floor(Math.random() * (p.sides - (p.min || 1) + 1)));
    });
    row.appendChild(randBtn);

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") { event.preventDefault(); apply(input.value); }
    });

    panel.appendChild(row);
    panel.appendChild(el("p", "hint", t("rollHint")));
    panel.appendChild(el("p", "hint", t("pendingNote")));
    actionsCol.replaceChildren(panel);
    actionsCol.hidden = false;
    setTimeout(function () { input.focus(); }, 30);
  }

  function renderDiceTray() {
    var st = E.getState();
    var box = el("section", "dicetray");
    box.appendChild(el("h3", "section-title", "⚄ " + t("diceTitle")));
    var row = el("div", "dice");
    [4, 6, 8, 10, 12, 20, 100].forEach(function (n) {
      var b = el("button", "die", "d" + n);
      b.type = "button";
      b.title = t("diceTitle") + " d" + n;
      b.addEventListener("click", function () { E.act("roll", n); });
      row.appendChild(b);
    });
    var toggle = el("button", "die die--toggle" + (st.manualRolls ? " die--on" : ""),
      t("manualToggle") + (st.manualRolls ? ": ✓" : ""));
    toggle.type = "button";
    toggle.addEventListener("click", function () { E.act("toggleManual"); });
    row.appendChild(toggle);
    box.appendChild(row);
    return box;
  }

  function renderActionsPanel() {
    var st = E.getState();
    var c = st.hero;
    var r = H.currentRoom();
    if (st.pending) { renderRollPrompt(st); return; }
    var panel = el("section", "panel panel--actions");
    panel.appendChild(el("h3", "panel__title", t("actionsTitle")));

    var hint = el("p", "keyhint", t("controlsShort"));
    panel.appendChild(hint);

    var box = el("div", "actions");
    var alive = H.monsterAlive();
    var cls = H.klass(c.classId);
    var abilities = cls.abilities || [];

    if (alive) {
      box.appendChild(actionButton(t("attackBtn"), "f", "attack", { variant: "danger", title: t("attackBtn") }));
      box.appendChild(actionButton(t("parryBtn"), "d", "parry", { variant: "guard", title: t("parryBtn") }));
    }
    if (abilities.indexOf("turnUndead") !== -1) {
      var undeadHere = alive && H.monsterHere() && H.monsterHere().undead && !H.monsterHere().boss;
      box.appendChild(actionButton(t("turnBtn"), "u", "turn", { disabled: !undeadHere, variant: "skill" }));
    }
    if (abilities.indexOf("thiefSkills") !== -1) {
      box.appendChild(actionButton(t("hideBtn"), "b", "hide", {
        disabled: !alive, variant: "skill", title: Math.round(H.thiefSkill("hide")) + "%"
      }));
    }
    if (abilities.indexOf("layOnHands") !== -1) {
      box.appendChild(actionButton(t("layBtn"), "y", "lay", { disabled: c.layUsed || c.hp >= c.maxHp }));
    }
    if (r.items && r.items.length && st.loot.indexOf(c.location) === -1) {
      box.appendChild(actionButton(t("pickupBtn"), "g", "pickup", { variant: "loot" }));
    }
    box.appendChild(actionButton(t("searchBtn"), "x", "search"));
    box.appendChild(actionButton(t("drinkBtn") + " (" + c.potions + ")", "p", "drink", {
      disabled: c.potions <= 0 || c.hp >= c.maxHp
    }));
    if (!alive) box.appendChild(actionButton(t("restBtn"), "r", "rest"));
    if (r.altar) {
      box.appendChild(actionButton(t("offerBtn") + " · 10 " + t("gold"), "o", "offering", { variant: "altar" }));
    }
    panel.appendChild(box);

    panel.appendChild(renderDiceTray());

    var spells = renderSpells(c);
    if (spells) panel.appendChild(spells);

    if (r.items && r.items.length && st.loot.indexOf(c.location) === -1) {
      var loot = el("section", "loot");
      loot.appendChild(el("h3", "section-title", "◈ " + t("here")));
      var ul = el("ul", "lootlist");
      r.items.forEach(function (entry) {
        var def = D.ITEMS[entry.type];
        var li = el("li", "lootlist__item");
        li.textContent = def ? pick(def.name) + (entry.n > 1 || def.type === "potion" || def.type === "gold" ? " ×" + entry.n : "") : entry.type;
        ul.appendChild(li);
      });
      loot.appendChild(ul);
      panel.appendChild(loot);
    }

    if (r.altar) {
      var altar = el("section", "altar");
      altar.appendChild(el("h3", "section-title", "✦ " + t("altar")));
      altar.appendChild(el("p", "altar__text", t("altarLine10")));
      panel.appendChild(altar);
    }

    var exits = el("section", "exits");
    exits.appendChild(el("h3", "section-title", "➤ " + t("exits")));
    var row = el("div", "exits__row");
    var list = H.roomExits(c.location);
    R.DIRS.forEach(function (dir) {
      var exit = null;
      list.forEach(function (e) { if (e.dir === dir.id) exit = e; });
      if (!exit) return;
      var label = pick(dir);
      if (exit.secret) label += " (" + t("secret") + ")";
      var req = D.ROOMS[exit.to].sealsRequired;
      var locked = req && (c.seals || 0) < req;
      if (locked) label += " (" + t("locked") + ")";
      var b = el("button", "exit" + (exit.secret ? " exit--secret" : "") + (locked ? " exit--locked" : ""), label);
      b.type = "button";
      if (locked) { b.disabled = true; b.title = t("needSeals"); }
      else b.addEventListener("click", function () { E.act("move", dir.id); });
      row.appendChild(b);
    });
    exits.appendChild(row);
    panel.appendChild(exits);

    actionsCol.replaceChildren(panel);
    actionsCol.hidden = false;
  }

  /* --- Правая колонка --------------------------------------------------- */

  function renderSheet() {
    var st = E.getState();
    var c = st.hero;
    var cls = H.klass(c.classId);
    var rc = H.race(c.raceId);
    var next = H.xpNext();
    var sv = H.saves();

    var panel = el("section", "panel panel--sheet");
    panel.appendChild(el("h3", "panel__title panel__title--sheet", "▌ " + t("characterTitle")));

    var card = el("div", "herocard");

    var top = el("div", "herocard__top");
    top.appendChild(avatar(c.classId, "avatar--lg"));
    var id = el("div", "herocard__id");
    id.appendChild(el("span", "herocard__name", c.name));
    var meta = el("span", "herocard__meta");
    meta.appendChild(el("span", "heroclass", pick(rc.name)));
    meta.appendChild(document.createTextNode(" · " + pick(cls.name) + " · " + t("level") + " " + c.level));
    id.appendChild(meta);
    top.appendChild(id);
    card.appendChild(top);

    var hpRow = el("div", "hpline");
    hpRow.appendChild(el("span", "label", t("hp")));
    hpRow.appendChild(bar(c.hp, c.maxHp, hpVariant(c)));
    hpRow.appendChild(el("span", "hpnum hpnum--" + hpVariant(c), c.hp + "/" + c.maxHp));
    card.appendChild(hpRow);

    if (next) {
      var xpRow = el("div", "hpline");
      xpRow.appendChild(el("span", "label", t("xp")));
      xpRow.appendChild(bar(c.xp, next, "xp"));
      xpRow.appendChild(el("span", "hpnum", c.xp + "/" + next));
      card.appendChild(xpRow);
    }

    var grid = el("div", "statgrid");
    function stat(label, value, cls2) {
      var rowEl = el("div", "statrow");
      rowEl.appendChild(el("span", "label", label));
      rowEl.appendChild(el("span", "statrow__value" + (cls2 ? " statrow__value--" + cls2 : ""), value));
      grid.appendChild(rowEl);
    }
    stat("AC", String(H.ac()), "sage");
    stat("THAC0", String(H.thac0()));
    stat(t("gold"), String(c.gold), "amber");
    stat(t("kills"), String(c.kills));
    card.appendChild(grid);

    var abGrid = el("div", "abgrid abgrid--compact");
    R.ABILITY_ORDER.forEach(function (key) {
      var box = el("div", "abbox");
      box.appendChild(el("span", "abbox__label", pick(R.ABILITY_NAMES[key].short)));
      box.appendChild(el("span", "abbox__score", String(c.abilities[key])));
      abGrid.appendChild(box);
    });
    card.appendChild(abGrid);

    var savesBox = el("div", "saves");
    savesBox.appendChild(el("h4", "section-title", t("saves")));
    var sgrid = el("div", "savegrid");
    Object.keys(sv).forEach(function (k) {
      var rowEl = el("div", "saverow");
      rowEl.appendChild(el("span", "saverow__label", t("saveNames")[k]));
      rowEl.appendChild(el("span", "saverow__value", String(sv[k])));
      sgrid.appendChild(rowEl);
    });
    savesBox.appendChild(sgrid);
    card.appendChild(savesBox);

    var inv = el("div", "inventory");
    inv.appendChild(el("h4", "section-title", t("inventory")));
    function slot(name, count, have) {
      var rowEl = el("div", "invslot" + (have ? " invslot--have" : " invslot--empty"));
      rowEl.appendChild(el("span", "invslot__name", name));
      rowEl.appendChild(el("span", "invslot__count", count));
      inv.appendChild(rowEl);
    }
    slot(pick(D.ITEMS.potion.name), "×" + c.potions, c.potions > 0);
    slot(pick(D.ITEMS.sword.name), c.items.sword ? "✓" : "—", c.items.sword);
    slot(pick(D.ITEMS.armor.name), c.items.armor ? "✓" : "—", c.items.armor);
    slot(pick(D.ITEMS.shield.name), c.items.shield ? "✓" : "—", c.items.shield);
    slot(pick(D.ITEMS.amulet.name), c.items.amulet ? "✓" : "—", c.items.amulet);
    card.appendChild(inv);

    panel.appendChild(card);
    sheetCol.replaceChildren(panel);
    sheetCol.hidden = false;
  }

  /* --- Журнал ----------------------------------------------------------- */

  function renderJournal() {
    var st = E.getState();
    var panel = el("section", "panel panel--journal");
    var head = el("div", "journal__head");
    head.appendChild(el("h3", "journal__title", "▌ " + t("journal")));
    head.appendChild(el("span", "journal__turn", fmt(t("turnLabel"), st.hero.turn)));
    panel.appendChild(head);

    var ul = el("ul", "journal__list");
    if (!st.log.length) {
      ul.appendChild(el("li", "journal__empty", t("silence")));
    } else {
      st.log.forEach(function (entry, i) {
        ul.appendChild(el("li", i === 0 ? "journal__item journal__item--latest" : "journal__item", hyphenate(entry)));
      });
    }
    panel.appendChild(ul);
    journalBar.replaceChildren(panel);
    journalBar.hidden = false;
    ul.scrollTop = 0;
  }

  /* --- Финал ------------------------------------------------------------ */

  function renderEnd() {
    var st = E.getState();
    var c = st.hero;
    var won = st.over === "won";
    var wrap = el("div", "screen screen--end");
    wrap.appendChild(el("h2", "end__banner " + (won ? "end__banner--win" : "end__banner--lose"),
      won ? t("winTitle") : t("loseTitle")));
    wrap.appendChild(el("p", "end__text", won ? t("winText") : t("loseText")));
    wrap.appendChild(el("p", "end__stats",
      c.name + " · " + pick(H.race(c.raceId).name) + " · " + pick(H.klass(c.classId).name) +
      " · " + t("level") + " " + c.level + " · " + c.xp + " XP"));
    wrap.appendChild(el("p", "end__stats muted", fmt(t("endStats"), c.turn, c.kills, c.gold, c.seals || 0)));
    var row = el("div", "end__actions");
    var again = el("button", "btn btn--primary", t("restart"));
    again.type = "button";
    again.addEventListener("click", function () { E.restart(); });
    row.appendChild(again);
    var menu = el("button", "btn", t("menu"));
    menu.type = "button";
    menu.addEventListener("click", function () { E.toMenu(); });
    row.appendChild(menu);
    wrap.appendChild(row);
    story.replaceChildren(wrap);
  }

  /* --- Инструменты и футер ---------------------------------------------- */

  function renderTools() {
    var st = E.getState();
    var lang = st ? st.lang : "ru";
    var buttons = [];
    var theme = THEMES.filter(function (x) { return x.id === themeId; })[0] || THEMES[0];

    document.documentElement.lang = lang;
    document.getElementById("brand-title").textContent = D.UI[lang].title;
    document.getElementById("brand-sub").textContent = D.UI[lang].subtitle;
    document.getElementById("modal-close").setAttribute("aria-label", D.UI[lang].close);

    function tool(label, handler, cls) {
      var b = el("button", "tool" + (cls ? " " + cls : ""), label);
      b.type = "button";
      b.addEventListener("click", handler);
      buttons.push(b);
    }

    tool(D.UI[lang].langBtn || (lang === "ru" ? "EN" : "RU"), function () { E.toggleLang(); }, "tool--lang");
    tool(t("themeLabel") + ": " + pick(theme.name), function () {
      var idx = THEMES.findIndex(function (x) { return x.id === themeId; });
      themeId = THEMES[(idx + 1) % THEMES.length].id;
      applyTheme();
      render();
    }, "tool--theme");
    tool(t("help"), showHelp);
    if (st && st.hero) {
      tool(t("save"), function () { if (!E.save()) showToast(t("noStorage")); });
      tool(t("load"), function () { if (!E.load()) showToast(t("noSave")); });
      tool(t("menu"), function () { E.toMenu(); });
    }
    tools.replaceChildren.apply(tools, buttons);

    renderFooter(lang);
  }

  function renderFooter(lang) {
    var ui = D.UI[lang];
    document.getElementById("footer-title").textContent = ui.title;
    document.getElementById("footer-text").textContent = ui.footerText;
    document.getElementById("footer-controls-title").textContent = ui.footerControls;
    document.getElementById("footer-about-title").textContent = ui.footerAboutTitle;
    document.getElementById("footer-about").textContent = ui.footerAbout;

    var list = document.getElementById("footer-keys");
    list.replaceChildren();
    (ui.footerKeys || []).forEach(function (pair) {
      var li = el("li", "footer__key");
      li.appendChild(el("kbd", null, pair[0]));
      li.appendChild(el("span", null, pair[1]));
      list.appendChild(li);
    });
  }

  function showToast(text) {
    var node = el("div", "toast", text);
    document.body.appendChild(node);
    setTimeout(function () { node.classList.add("toast--out"); }, 1600);
    setTimeout(function () { node.remove(); }, 2200);
  }

  function showHelp() {
    modalTitle.textContent = t("helpTitle");
    modalBody.innerHTML = t("helpBody");
    modal.hidden = false;
  }
  function hideHelp() { modal.hidden = true; }

  /* --- Перерисовка ------------------------------------------------------ */

  function render() {
    var st = E.getState();
    if (!st) return;
    if (st.phase === "menu") {
      hideChrome();
      renderMenu();
    } else if (st.phase === "end") {
      hideChrome();
      renderEnd();
    } else {
      renderStory();
      renderMapPanel();
      renderActionsPanel();
      renderSheet();
      renderJournal();
    }
    renderTools();
    document.body.dataset.phase = st.phase;
  }

  function hideChrome() {
    mapCol.hidden = true;
    actionsCol.hidden = true;
    sheetCol.hidden = true;
    journalBar.hidden = true;
    mapCol.replaceChildren();
    actionsCol.replaceChildren();
    sheetCol.replaceChildren();
    journalBar.replaceChildren();
  }

  /* --- Ввод ------------------------------------------------------------- */

  var KEYMAP = {
    k: ["move", "north"], ArrowUp: ["move", "north"],
    j: ["move", "south"], ArrowDown: ["move", "south"],
    h: ["move", "west"], ArrowLeft: ["move", "west"],
    l: ["move", "east"], ArrowRight: ["move", "east"],
    f: ["attack"], d: ["parry"], p: ["drink"], g: ["pickup"],
    x: ["search"], r: ["rest"], u: ["turn"], b: ["hide"], y: ["lay"]
  };

  document.addEventListener("keydown", function (event) {
    var st = E.getState();
    if (!st) return;
    if (event.key === "Escape" && !modal.hidden) { hideHelp(); return; }
    var tag = (event.target && event.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (!modal.hidden) return;

    if (event.key === "?") { showHelp(); return; }
    if (event.key === "t") { E.toggleLang(); return; }
    if (event.key === "c" && st.phase === "play") {
      var left = H.spellSlotsLeft();
      var known = H.spellsKnown();
      for (var i = 0; i < known.length; i++) {
        if ((left[known[i].level - 1] || 0) > 0) { E.act("cast", known[i].id); return; }
      }
      return;
    }
    var action = KEYMAP[event.key];
    if (action && st.phase === "play") {
      event.preventDefault();
      E.act(action[0], action[1]);
    }
  });

  document.getElementById("modal-close").addEventListener("click", hideHelp);
  modal.addEventListener("click", function (event) { if (event.target === modal) hideHelp(); });

  (function makeEmbers() {
    var wrap = el("div", "embers");
    wrap.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 16; i++) {
      var spark = el("span", "ember");
      spark.style.left = (Math.random() * 100).toFixed(2) + "%";
      spark.style.animationDelay = (-Math.random() * 18).toFixed(2) + "s";
      spark.style.animationDuration = (12 + Math.random() * 14).toFixed(2) + "s";
      spark.style.opacity = (0.25 + Math.random() * 0.5).toFixed(2);
      wrap.appendChild(spark);
    }
    document.body.appendChild(wrap);
  })();

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var st = E.getState();
      if (st && st.phase === "play") render();
    }, 150);
  });

  applyTheme();
  E.onChange(render);
  E.start("ru");
  render();
})(window);
