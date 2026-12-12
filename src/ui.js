/* Отрисовка интерфейса и ввод. */
(function (root) {
  "use strict";

  var E = root.Engine;
  var H = E.helpers;
  var D = root.DATA;
  var R = root.RULES;
  var PRESETS = root.PRESETS || [];

  var nodes = {
    story: document.getElementById("storyBody"),
    map: document.getElementById("map"),
    journal: document.getElementById("journal"),
    cmd: document.getElementById("cmdbar"),
    actions: document.getElementById("actions"),
    sheet: document.getElementById("sheet"),
    tools: document.getElementById("tools"),
    status: document.getElementById("statusbar"),
    mobilebar: document.getElementById("mobilebar"),
    live: document.getElementById("live"),
    modal: document.getElementById("modal"),
    modalBody: document.getElementById("modal-body"),
    modalTitle: document.getElementById("modal-title")
  };

  var THEMES = [
    { id: "ash", name: { ru: "Терминал", en: "Terminal" }, color: "#050505" },
    { id: "parchment", name: { ru: "Бумага", en: "Paper" }, color: "#f4f1e8" },
    { id: "phosphor", name: { ru: "Фосфор", en: "Phosphor" }, color: "#04140a" }
  ];

  var draft = {
    presetId: (window.PRESETS && window.PRESETS[0]) ? window.PRESETS[0].id : null,
    custom: null,
    classId: "fighter",
    abilities: null,
    name: ""
  };

  var themeId = readTheme();
  var lastHp = null;
  var lastMapLoc = null;
  var activeView = "room";
  var lastCommand = "";
  var scanOn = readFlag("ashen-scan");
  var soundOn = readFlag("ashen-sound");
  /* Режим печати: auto уважает «меньше движения», on/off — по выбору игрока. */
  var typeMode = "auto";
  try { typeMode = localStorage.getItem("ashen-type") || "auto"; } catch (e) { /* ignore */ }
  function setTypeMode(mode) {
    typeMode = mode;
    try { localStorage.setItem("ashen-type", mode); } catch (e) { /* ignore */ }
  }
  function typeModeLabel() {
    if (typeMode === "on") return t("on");
    if (typeMode === "off") return t("off");
    return t("typeAuto");
  }
  var audioCtx = null;

  function readFlag(key) {
    try { return localStorage.getItem(key) === "1"; } catch (e) { return false; }
  }
  function writeFlag(key, value) {
    try { localStorage.setItem(key, value ? "1" : "0"); } catch (e) { /* ignore */ }
  }
  function applyScan() {
    document.body.dataset.scan = scanOn ? "on" : "off";
  }
  function sound(kind) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      var now = audioCtx.currentTime;
      var freq = 1500 + Math.random() * 300;
      var len = 0.035;
      var vol = 0.015;
      o.type = "square";
      if (kind === "step") { freq = 150 + Math.random() * 40; len = 0.05; vol = 0.05; o.type = "triangle"; }
      else if (kind === "door") { freq = 90; len = 0.22; vol = 0.06; o.type = "sawtooth"; }
      else if (kind === "hit") { freq = 70 + Math.random() * 20; len = 0.12; vol = 0.08; o.type = "square"; }
      o.frequency.value = freq;
      g.gain.value = vol;
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      o.stop(now + len + 0.01);
    } catch (e) { /* ignore */ }
  }

  function clickSound() { sound("click"); }
  var lastLive = null;
  var keepOpen = {};
  var modalReturnFocus = null;
  var lastWidth = window.innerWidth;

  /* --- Помощники -------------------------------------------------------- */

  function t(key) { return H.t(key); }
  function pick(pair) { return H.pick(pair); }
  function fmt() { return H.fmt.apply(null, arguments); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function add(parent) {
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) parent.appendChild(arguments[i]);
    }
    return parent;
  }

  function clear(node) { node.replaceChildren(); }

  function plural(n, forms) {
    var f = String(forms).split("|");
    var a = Math.abs(n) % 100;
    var b = a % 10;
    if (a > 10 && a < 20) return f[2];
    if (b > 1 && b < 5) return f[1];
    if (b === 1) return f[0];
    return f[2];
  }

  function avatar(classId, size) {
    var span = el("span", "avatar avatar--" + (size || "md"));
    span.innerHTML = root.AVATARS.build(classId);
    return span;
  }

  function bar(value, max, variant, size) {
    var wrap = el("div", "bar bar--" + variant + (size ? " bar--" + size : ""));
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

  function hyphenate(text) {
    var st = E.getState();
    if (!st || st.lang !== "ru") return text;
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

  /* --- Тема ------------------------------------------------------------- */

  function readTheme() {
    try {
      var saved = localStorage.getItem("ashen-theme");
      if (saved && THEMES.some(function (x) { return x.id === saved; })) return saved;
    } catch (e) { /* ignore */ }
    return "ash";
  }

  function applyTheme() {
    document.documentElement.dataset.theme = themeId;
    var theme = THEMES.filter(function (x) { return x.id === themeId; })[0] || THEMES[0];
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.color);
    try { localStorage.setItem("ashen-theme", themeId); } catch (e) { /* ignore */ }
  }

  /* --- Сцена в SVG ------------------------------------------------------ */

  function artSvg(prefix) {
    var parts = [];
    parts.push('<svg class="art" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">');
    parts.push('<defs>');
    parts.push('<linearGradient id="sky-__ID__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--art-sky-1)"/><stop offset="1" stop-color="var(--art-sky-2)"/></linearGradient>');
    parts.push('<radialGradient id="moon-__ID__" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--art-moon)" stop-opacity=".5"/><stop offset=".4" stop-color="var(--art-moon)" stop-opacity=".13"/><stop offset="1" stop-color="var(--art-moon)" stop-opacity="0"/></radialGradient>');
    parts.push('<linearGradient id="fade-__ID__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--art-near)" stop-opacity="0"/><stop offset="1" stop-color="var(--art-near)" stop-opacity=".92"/></linearGradient>');
    parts.push('</defs>');
    parts.push('<rect width="1200" height="420" fill="url(#sky-__ID__)"/>');
    parts.push('<circle cx="812" cy="118" r="158" fill="url(#moon-__ID__)"/>');
    parts.push('<circle cx="812" cy="118" r="42" fill="var(--art-moon)" opacity=".24"/>');
    parts.push('<circle cx="812" cy="118" r="42" fill="none" stroke="var(--art-moon)" stroke-opacity=".18"/>');
    parts.push('<path d="M0 252 L118 190 L232 242 L344 166 L470 250 L598 204 L722 256 L852 186 L982 246 L1104 200 L1200 250 L1200 420 L0 420 Z" fill="var(--art-far)" opacity=".9"/>');
    parts.push('<path d="M0 302 L150 236 L282 294 L420 226 L558 298 L700 246 L842 302 L982 242 L1120 298 L1200 264 L1200 420 L0 420 Z" fill="var(--art-mid)"/>');
    parts.push('<g fill="var(--art-stone)">');
    parts.push('<rect x="702" y="252" width="236" height="88" rx="2"/>');
    parts.push('<rect x="686" y="240" width="268" height="13" rx="2"/>');
    parts.push('<rect x="720" y="206" width="34" height="48"/>');
    parts.push('<rect x="714" y="198" width="46" height="9"/>');
    parts.push('<path d="M737 148 L762 199 L712 199 Z"/>');
    parts.push('<rect x="882" y="192" width="32" height="60"/>');
    parts.push('<rect x="876" y="184" width="44" height="9"/>');
    parts.push('<path d="M898 138 L922 186 L874 186 Z"/>');
    parts.push('<rect x="790" y="204" width="8" height="48"/>');
    parts.push('<path d="M786 204 L794 186 L802 204 Z"/>');
    parts.push('</g>');
    parts.push('<path d="M702 252 H938" stroke="var(--art-far)" stroke-width="2" opacity=".55"/>');
    parts.push('<g fill="var(--art-lit)" opacity=".72">');
    parts.push('<rect x="748" y="262" width="7" height="13" rx="3.5"/>');
    parts.push('<rect x="812" y="262" width="7" height="13" rx="3.5"/>');
    parts.push('<rect x="896" y="216" width="5" height="11" rx="2.5"/>');
    parts.push('</g>');
    parts.push('<path d="M0 360 L180 320 L322 356 L470 326 L620 362 L780 330 L930 364 L1080 332 L1200 356 L1200 420 L0 420 Z" fill="var(--art-near)"/>');
    parts.push('<path d="M560 420 C 592 382, 614 360, 664 342 L 704 342 C 662 366, 640 392, 628 420 Z" fill="var(--art-path)" opacity=".5"/>');
    parts.push('<rect y="372" width="1200" height="48" fill="url(#fade-__ID__)"/>');
    parts.push('<g fill="var(--art-moon)" opacity=".3">');
    var seeds = [46, 88, 132, 190, 245, 300, 355, 415, 468, 522, 575, 640, 704, 762, 836, 902, 948, 1004, 1058, 1114, 1168];
    for (var i = 0; i < seeds.length; i++) {
      var x = seeds[i];
      var y = 60 + ((x * 37) % 250);
      var r = 1 + (x % 3) * 0.45;
      parts.push('<circle cx="' + x + '" cy="' + y + '" r="' + r.toFixed(1) + '"/>');
    }
    parts.push('</g>');
    parts.push('</svg>');
    return parts.join("").split("__ID__").join(prefix);
  }

  /* --- Создание героя --------------------------------------------------- */

  function allowedClasses(raceId) {
    return R.CLASSES.filter(function (c) { return E.classAllowed(raceId, c.id); });
  }

  /* Класс задаёт расу: дварф, эльф и полурослик — отдельные классы OSE. */
  function classRaceId(classId) {
    var c = H.klass(classId);
    return (c && c.raceId) || "human";
  }

  function selectedPreset() {
    return PRESETS.filter(function (p) { return p.id === draft.presetId; })[0] || null;
  }

  function presetConfig(preset) {
    if (!preset) return null;
    return {
      presetId: preset.id,
      raceId: classRaceId(preset.classId),
      classId: preset.classId,
      abilities: preset.abilities,
      name: pick(preset.name)
    };
  }

  function abilityNote(key, score) {
    if (key === "str") {
      var hit = R.strHit(score);
      var dmg = R.strDmg(score);
      if (!hit && !dmg) return "";
      return (hit ? (hit > 0 ? "+" : "") + hit + " " + t("noteHit") : "") +
        (dmg ? " " + (dmg > 0 ? "+" : "") + dmg + " " + t("noteDmg") : "");
    }
    if (key === "dex") {
      var acm = R.dexAc(score);
      return acm ? "AC −" + acm : "";
    }
    if (key === "con") {
      var hp = R.conHp(score);
      return hp ? (hp > 0 ? "+" : "") + hp + " " + t("noteHp") : "";
    }
    return "";
  }

  function presetCard(preset) {
    var active = draft.presetId === preset.id;
    var b = el("button", "preset" + (active ? " preset--on" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", active ? "true" : "false");
    b.appendChild(avatar(preset.classId, "sm"));

    var body = el("span", "preset__body");
    body.appendChild(el("span", "preset__name", pick(preset.name)));
    body.appendChild(el("span", "preset__meta", pick(H.klass(preset.classId).name)));
    b.appendChild(body);
    b.title = pick(preset.tagline);
    b.appendChild(el("span", "preset__check", "✓"));
    b.addEventListener("click", function () {
      draft.presetId = preset.id;
      draft.custom = null;
      render();
    });
    return b;
  }

  function resumeCard() {
    if (typeof E.peekSave !== "function") return null;
    var info = E.peekSave();
    if (!info) return null;
    var b = el("button", "resume");
    b.type = "button";
    b.appendChild(avatar(info.classId, "sm"));
    var body = el("span", "resume__body");
    body.appendChild(el("span", "resume__title", t("continueGame")));
    body.appendChild(el("span", "resume__meta",
      info.name + " · " + pick(H.klass(info.classId).name) + " · " +
      t("level") + " " + info.level + " · " + fmt(t("turnLabel"), info.turn)));
    b.appendChild(body);
    b.appendChild(el("span", "resume__go", "→"));
    b.addEventListener("click", function () {
      if (!E.load()) showToast(t("corrupt"));
    });
    return b;
  }

  function lobbyPanel() {
    var wrap = el("div", "start");

    wrap.appendChild(el("p", "start__lead", t("lead")));
    wrap.appendChild(el("p", "start__note", t("startNote")));

    var resume = resumeCard();
    if (resume) wrap.appendChild(resume);

    wrap.appendChild(el("p", "start__label", t("startClass")));
    var list = el("div", "start__classes");
    R.CLASSES.forEach(function (c, idx) {
      var active = draft.classId === c.id;
      var b = el("button", "start__class" + (active ? " start__class--on" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.appendChild(el("span", "start__num", "[" + (idx + 1) + "]"));
      b.appendChild(el("span", "start__cname", pick(c.name)));
      var primes = [].concat(c.prime).map(function (k) { return pick(R.ABILITY_NAMES[k].short); }).join("/");
      b.appendChild(el("span", "start__cstat", "d" + c.hd + " \u00b7 " + primes));
      b.addEventListener("click", function () {
        draft.classId = c.id;
        render();
      });
      list.appendChild(b);
    });
    wrap.appendChild(list);

    var nameRow = el("div", "start__row");
    var nameLabel = el("label", "start__label", t("startName"));
    var input = el("input", "start__input");
    input.type = "text";
    input.autocomplete = "off";
    input.maxLength = 24;
    input.value = draft.name || "";
    input.placeholder = t("namePlaceholder");
    input.addEventListener("input", function () { draft.name = input.value; });
    nameLabel.appendChild(input);
    nameRow.appendChild(nameLabel);
    wrap.appendChild(nameRow);

    var actions = el("div", "start__actions");
    var roll = el("button", "start__btn", t("startRoll"));
    roll.type = "button";
    roll.addEventListener("click", function () {
      draft.abilities = E.rollAbilities();
      render();
    });
    actions.appendChild(roll);

    var enter = el("button", "start__btn start__btn--primary", t("startEnter"));
    enter.type = "button";
    enter.addEventListener("click", function () {
      if (!draft.classId) { showToast(t("startPickClass")); return; }
      var abilities = draft.abilities || E.rollAbilities();
      E.begin({
        raceId: classRaceId(draft.classId),
        classId: draft.classId,
        abilities: abilities,
        name: (draft.name || "").trim() || null
      });
    });
    actions.appendChild(enter);
    wrap.appendChild(actions);

    if (draft.abilities) {
      var scores = E.applyRacialMods(draft.abilities, classRaceId(draft.classId));
      var parts = R.ABILITY_ORDER.map(function (k) {
        return pick(R.ABILITY_NAMES[k].short) + " " + scores[k];
      });
      wrap.appendChild(el("p", "start__scores", fmt(t("startRolled"), parts.join("  "))));
    }

    wrap.appendChild(el("p", "start__hint", t("cmdPlaceholder")));

    return wrap;
  }

  function enterBar() {
    var preset = selectedPreset();
    var config = presetConfig(preset);
    var custom = !preset && draft.abilities ? {
      raceId: classRaceId(draft.classId),
      classId: draft.classId,
      abilities: draft.abilities,
      name: draft.name.trim() || null
    } : null;
    var bar = el("div", "enterbar");

    var who = el("div", "enterbar__who");
    if (config) {
      who.appendChild(avatar(config.classId, "sm"));
      var info = el("div", "enterbar__info");
      info.appendChild(el("strong", null, config.name));
      info.appendChild(el("span", null, pick(H.klass(config.classId).name)));
      who.appendChild(info);
    } else if (custom) {
      who.appendChild(avatar(custom.classId, "sm"));
      var cinfo = el("div", "enterbar__info");
      cinfo.appendChild(el("strong", null, custom.name || t("namePlaceholder")));
      cinfo.appendChild(el("span", null, pick(H.klass(custom.classId).name)));
      who.appendChild(cinfo);
    } else {
      who.appendChild(el("span", "enterbar__hint", t("needHero")));
    }
    bar.appendChild(who);

    var enter = el("button", "btn btn--primary", (config || custom) ? t("begin") : t("makeHero"));
    enter.type = "button";
    enter.disabled = !config && !custom;
    if (!config && !custom) enter.title = t("needHero");
    enter.addEventListener("click", function () {
      if (config) E.begin(config);
      else if (custom) E.begin(custom);
    });
    bar.appendChild(enter);

    return bar;
  }

  /* --- Комната ---------------------------------------------------------- */

  function actLabel(r) {
    if (r.y < 0) return t("actPrologue");
    if (r.y <= 3) return t("actMonastery");
    return t("actDepths");
  }

  function renderStory() {
    var c = E.getState().hero;
    var r = H.currentRoom();
    var sec = el("section", "panel panel--story");
    sec.id = "room";

    var room = el("div", "story__room");
    room.appendChild(el("p", "eyebrow", actLabel(r)));

    var title = el("h2", "room__name");
    if (r.glyph) {
      var glyph = el("span", "room__glyph", r.glyph);
      glyph.setAttribute("aria-hidden", "true");
      title.appendChild(glyph);
    }
    title.appendChild(el("span", null, pick(r.name)));
    room.appendChild(title);

    var descText = pick(r.desc);
    if (descText) {
      var desc = el("p", "room__desc", descText);
      desc.title = t("roomDescOpen");
      desc.setAttribute("role", "button");
      desc.setAttribute("tabindex", "0");
      desc.addEventListener("click", function () {
        desc.classList.toggle("is-open");
      });
      desc.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); desc.classList.toggle("is-open"); }
      });
      room.appendChild(desc);
    }

    var foe = renderFoe(c);
    if (foe) room.appendChild(foe);

    sec.appendChild(room);

    return sec;
  }

  function renderRoom() {
    return renderStory();
  }

  function renderFoe(c) {
    var m = H.monsterHere();
    if (!m) return null;
    var hp = H.monsterHp(c.location);
    if (hp <= 0) return null;

    var card = el("section", "foe");
    var head = el("div", "foe__head");
    head.appendChild(el("span", "foe__mark", "!"));
    head.appendChild(el("span", "foe__name", pick(m.name)));
    head.appendChild(el("span", "foe__hp", hp + " / " + m.hp));
    card.appendChild(head);
    card.appendChild(bar(hp, m.hp, "enemy", "sm"));

    var meta = el("p", "foe__meta");
    meta.textContent = [
      "AC " + m.ac,
      t("attackAC0") + " " + m.thac0,
      "HD " + m.hd,
      "XP " + m.xp,
      (m.attacks || []).join(" + ")
    ].join(" \u00b7 ");
    card.appendChild(meta);

    if (m.special) {
      card.appendChild(el("p", "foe__special",
        t("special" + m.special.charAt(0).toUpperCase() + m.special.slice(1))));
    }
    return card;
  }

  /* --- Журнал ----------------------------------------------------------- */

  /* --- Командный ввод --------------------------------------------------- */

  var CMD_VERBS = [
    [/^(атак|бей|бить|удар|напад|fight|attack|hit)/, "attack"],
    [/^(защ|парир|блок|defend|parry|block)/, "parry"],
    [/^(осмотр.*враг|присмотр|изуч|examine)/, "examine"],
    [/^(отступ|беж|беги|уйти|убеж|flee|retreat)/, "flee"],
    [/^(факел|кинуть факел|швырн|throw)/, "throwTorch"],
    [/^(зел|пить|выпи|drink|potion)/, "drink"],
    [/^(взят|подня|подобр|забра|take|pick|loot|get)/, "pickup"],
    [/^(обыск|искать|поиск|search)/, "search"],
    [/^(отдых|отдохн|спать|ждать|rest|sleep|wait)/, "rest"],
    [/^(изгн|turn)/, "turn"],
    [/^(прят|скры|спрят|hide|sneak)/, "hide"],
    [/^(возлож|лечи|lay)/, "lay"],
    [/^(поднос|жертв|offer|sacrifice)/, "offering"],
    [/^(закл|колд|cast|spell)/, "cast"]
  ];

  var CMD_DIRS = {
    north: ["вперёд", "вперед", "вп", "forward", "fwd", "север", "сев", "с", "n", "north"],
    south: ["назад", "наз", "back", "b", "юг", "ю", "s", "south"],
    west: ["влево", "влев", "left", "l", "запад", "зап", "з", "w", "west"],
    east: ["вправо", "вправ", "right", "r", "восток", "вос", "в", "e", "east"]
  };

  var itemWords = [
    ["potion", /зел|пить|potion/i],
    ["sword", /меч|sword/i],
    ["armor", /кольчуг|брон|armor|mail/i],
    ["shield", /щит|shield/i],
    ["amulet", /амулет|amulet/i],
    ["torch", /факел|torch/i]
  ];

  function itemKey(text) {
    for (var i = 0; i < itemWords.length; i++) {
      if (itemWords[i][1].test(text)) return itemWords[i][0];
    }
    return null;
  }

  function itemDesc(key) {
    var st = E.getState();
    var h = st.hero;
    var has = key === "potion" ? h.potions > 0
      : key === "torch" ? (st.torches || 0) > 0
      : !!(h.items && h.items[key]);
    if (!has) return t("noSuchItem");
    var def = D.ITEMS[key];
    return def ? pick(def.name) + ". " + pick(def.desc) : t("noSuchItem");
  }

  function runCommand(text) {
    var st = E.getState();
    if (!st || st.phase !== "play") return;
    var norm = String(text || "").toLowerCase().replace(/ё/g, "е").trim();
    if (!norm) return;
    var tokens = norm.split(/\s+/).filter(Boolean);
    if (!/^(повтор|повтори|еще|ещё|again|g)/.test(tokens[0])) { lastCommand = norm; }


    /* Число — выбор в комнате. */
    if (tokens.length === 1 && /^\d+$/.test(tokens[0])) {
      var roomNow = H.currentRoom();
      var idx = Number(tokens[0]);
      if (roomNow.choices && roomNow.choices.length && !H.monsterAlive() &&
          !(st.chosen && st.chosen[roomNow.id]) && idx >= 1 && idx <= roomNow.choices.length) {
        E.act("choose", roomNow.choices[idx - 1].id);
        return;
      }
      E.note(t("cmdNoChoice"));
      return;
    }

    /* Осмотреться — повтор описания и выходы. */
    if (/^(осмотр|огляд|смотр|осмотрись|оглянись|look|examine|see)/.test(tokens[0])) {
      var around = tokens.slice(1).join(" ");
      if (around) {
        var aroundKey = itemKey(around);
        E.note(aroundKey ? itemDesc(aroundKey) : t("noSuchItem"));
        return;
      }
      E.describe();
      var exits = H.roomExits(st.hero.location).map(function (e) {
        var d = R.DIRS.filter(function (x) { return x.id === e.dir; })[0];
        return d ? pick(d) : e.dir;
      });
      if (exits.length) E.note(fmt(t("cmdExits"), exits.join(", ")));
      return;
    }

    /* Терминальные команды. */
    if (/^(i|и|инв|инвентар|inv|inventory)$/.test(tokens[0])) { E.act("inventory"); return; }
    if (/^(счет|счёт|score|очк)/.test(tokens[0])) { E.act("score"); return; }
    if (/^(цел|цель|goal|квест|quest)/.test(tokens[0])) { E.act("goal"); return; }
    if (/^(где|where)/.test(tokens[0])) { E.act("where"); return; }
    if (/^(торгов|shop|магазин|лавоч)/.test(tokens[0])) { E.act("shop"); return; }
    if (/^(куп|buy)/.test(tokens[0])) {
      var goods = tokens.slice(1).join(" ");
      if (/зел|potion/.test(goods)) { E.act("buy", "potion"); return; }
      if (/факел|torch/.test(goods)) { E.act("buy", "torch"); return; }
      E.act("shop");
      return;
    }
    if (/^(ждать|жду|wait|z)$/.test(tokens[0])) { E.act("wait"); return; }
    if (/^(кратко|brief|verbose|подробно)/.test(tokens[0])) { E.act("toggleVerbose"); return; }
    if (/^(повтор|повтори|еще|ещё|again|g)/.test(tokens[0])) {
      if (lastCommand) { runCommand(lastCommand); return; }
      E.note(t("againNothing"));
      return;
    }
    if (/^(использ|примен|use)/.test(tokens[0])) {
      var use = tokens.slice(1).join(" ");
      if (!use) { E.note(t("useWhat")); return; }
      var useKey = itemKey(use);
      if (useKey === "potion") { E.act("drink"); return; }
      E.note(useKey ? t("useNothing") : t("noSuchItem"));
      return;
    }

    /* Команды интерфейса. */
    if (/^(карт|map)/.test(tokens[0])) { showMap(); return; }
    if (/^(лист|персонаж|sheet)/.test(tokens[0])) { activeView = "sheet"; renderNow(); return; }
    if (/^(кост|dice)/.test(tokens[0])) {
      var dice = document.querySelector(".dicetray");
      if (dice) dice.open = !dice.open;
      return;
    }
    if (/^(справк|помощ|help)/.test(tokens[0])) { showHelp(); return; }
    if (/^(язык|language|lang)/.test(tokens[0])) { E.toggleLang(); return; }

    /* Бросок факела — раньше общего броска кубика. */
    if (/факел/.test(norm) && /(брос|кинь|швырн|throw)/.test(norm)) { E.act("throwTorch"); return; }

    /* Бросок. */
    if (/^(брос|кинь|roll)/.test(tokens[0])) {
      var m = norm.match(/(\d{1,3})/);
      var sides = m ? Number(m[1]) : 20;
      if (sides >= 2 && sides <= 100) { E.act("roll", sides); return; }
    }

    /* Направление. */
    var dir = null;
    var single = tokens.length === 1;
    Object.keys(CMD_DIRS).forEach(function (key) {
      if (dir) return;
      CMD_DIRS[key].forEach(function (word) {
        if (dir) return;
        if (single && word.length === 1) { if (tokens[0] === word) dir = key; }
        else if (tokens.indexOf(word) !== -1) dir = key;
      });
    });
    if (dir) { E.act("move", dir); return; }

    /* По названию комнаты. */
    var roomExits = H.roomExits(st.hero.location);
    for (var i = 0; i < roomExits.length; i++) {
      var nm = pick(D.ROOMS[roomExits[i].to].name).toLowerCase().replace(/ё/g, "е");
      if (nm && norm.indexOf(nm) !== -1) { E.act("move", roomExits[i].dir); return; }
    }

    /* Глаголы. */
    for (var v = 0; v < CMD_VERBS.length; v++) {
      if (CMD_VERBS[v][0].test(tokens[0])) {
        var name = CMD_VERBS[v][1];
        if (name === "cast") {
          var left = H.spellSlotsLeft();
          var known = H.spellsKnown();
          for (var j = 0; j < known.length; j++) {
            if ((left[known[j].level - 1] || 0) > 0) { E.act("cast", known[j].id); return; }
          }
          E.note(t("noSlots"));
          return;
        }
        E.act(name);
        return;
      }
    }

    E.note(t("cmdUnknown"));
  }

  var cmdHistory = [];
  var histPos = 0;

  var CMD_WORDS = [
    "осмотреться", "идти", "вперёд", "назад", "влево", "вправо",
    "атаковать", "защита", "зелье", "взять", "обыскать", "отдых",
    "изгнать", "спрятаться", "подношение", "заклинание",
    "карта", "лист", "кости", "справка", "язык",
    "счёт", "цели", "где", "торговец", "купить", "ждать", "повторить", "инвентарь", "кратко", "подробно"
  ];

  function buildCmdBar() {
    if (!nodes.cmd) return;
    var form = el("form", "cmd");
    form.appendChild(el("span", "cmd__prompt", ">"));
    var inp = el("input", "cmd__input");
    inp.type = "text";
    inp.autocomplete = "off";
    inp.spellcheck = false;
    inp.placeholder = t("cmdPlaceholder");
    inp.setAttribute("aria-label", t("cmdPlaceholder"));
    var btn = el("button", "cmd__send", "\u2192");
    btn.type = "submit";
    form.appendChild(inp);
    form.appendChild(btn);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      clickSound();
      var text = String(inp.value || "").trim();
      if (text) {
        if (cmdHistory[cmdHistory.length - 1] !== text) cmdHistory.push(text);
        if (cmdHistory.length > 40) cmdHistory.shift();
      }
      histPos = cmdHistory.length;
      runCommand(text);
      inp.value = "";
      inp.focus();
    });
    inp.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (!cmdHistory.length) return;
        histPos = Math.max(0, (histPos === -1 ? cmdHistory.length : histPos) - 1);
        inp.value = cmdHistory[histPos] || "";
      } else if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (!cmdHistory.length) return;
        histPos = Math.min(cmdHistory.length, histPos + 1);
        inp.value = cmdHistory[histPos] || "";
      } else if (ev.key === "Tab") {
        ev.preventDefault();
        var head = String(inp.value || "").trim().toLowerCase();
        if (!head) return;
        var pool = CMD_WORDS.filter(function (w) { return w.indexOf(head) === 0; });
        if (!pool.length) return;
        inp.value = pool[0] + (pool.length > 1 ? " " : "");
      }
    });
    nodes.cmd.replaceChildren(form);
    nodes.cmd.__input = inp;
  }

  function renderChoice(st) {
    var r = H.currentRoom();
    if (!r.choices || !r.choices.length || H.monsterAlive()) return null;
    var chosenId = (st.chosen || {})[r.id];
    var box = el("section", "choice");
    if (chosenId) {
      var made = r.choices.filter(function (ch) { return ch.id === chosenId; })[0];
      if (made) box.appendChild(el("p", "choice__done", pick(made.outcome)));
      return box;
    }
    box.appendChild(el("p", "choice__title", t("choicePrompt")));
    var row = el("div", "choice__row");
    r.choices.forEach(function (ch, i) {
      var b = el("button", "choice__btn");
      b.type = "button";
      b.appendChild(el("span", "choice__key", "[" + (i + 1) + "]"));
      b.appendChild(el("span", null, pick(ch.label)));
      b.addEventListener("click", function () { E.act("choose", ch.id); });
      row.appendChild(b);
    });
    box.appendChild(row);
    return box;
  }

  var seenLogVersion = null;
  var journalKey = null;
  var typeRun = 0;

  /* Печатающийся текст: символ за символом, но не дольше секунды.
     Системную настройку «меньше движения» уважаем и показываем сразу. */
  function typeInto(node, text) {
    var run = ++typeRun;
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeMode === "off" || (typeMode === "auto" && still) || document.hidden || !text || text.length < 6) {
      node.textContent = text;
      return;
    }
    var duration = Math.min(2200, Math.max(460, text.length * 20));
    var step = Math.max(1, Math.ceil(text.length / (duration / 16)));
    var shown = 0;
    node.classList.add("is-typing");
    node.textContent = "";
    var timer = setInterval(function () {
      if (run !== typeRun) { clearInterval(timer); return; }
      shown = Math.min(text.length, shown + step);
      node.textContent = text.slice(0, shown);
      var sc = node.closest ? node.closest(".journal__list") : null;
      if (sc) sc.scrollTop = sc.scrollHeight;
      if (shown >= text.length) {
        clearInterval(timer);
        node.classList.remove("is-typing");
      }
    }, 16);
  }

  function renderJournal() {
    var st = E.getState();
    var key = [st.logVersion || 0, st.hero.turn, st.pendingVow ? 1 : 0, st.lang].join("|");
    if (key === journalKey) return;
    journalKey = key;
    typeRun += 1;

    var panel = el("section", "panel panel--journal");
    var head = el("div", "panel__head");
    head.appendChild(el("h3", "panel__title", t("journal")));
    head.appendChild(el("span", "panel__meta", fmt(t("turnLabel"), st.hero.turn)));
    panel.appendChild(head);

    var choice = renderChoice(st);
    if (choice) panel.appendChild(choice);

    var list = el("ol", "journal__list");
    list.setAttribute("aria-label", t("journal"));
    if (!st.log.length) {
      list.appendChild(el("li", "journal__empty", t("silence")));
    } else {
      var fresh = seenLogVersion === null ? 0 : Math.max(0, (st.logVersion || 0) - seenLogVersion);
      fresh = Math.min(fresh, st.log.length, 8);
      var kinds = st.logKinds || [];
      /* Лог хранит новые записи сверху. В журнале они идут хронологически:
         старые выше, новые ниже, и лента сама прокручивается к концу. */
      for (var i = st.log.length - 1; i >= 0; i--) {
        var entry = st.log[i];
        var kind = kinds[i] || "";
        var cls = "journal__item";
        if (kind) cls += " journal__item--" + kind;
        if (i < fresh) cls += " journal__item--new";
        if (i === 0) cls += " journal__item--latest";
        var li = el("li", cls);
        var text = hyphenate(entry);
        list.appendChild(li);
        if (i === 0 && fresh > 0) typeInto(li, text);
        else li.textContent = text;
      }
      seenLogVersion = st.logVersion || 0;
    }
    panel.appendChild(list);

    nodes.journal.replaceChildren(panel);
    nodes.journal.hidden = false;
    var listEl = nodes.journal.querySelector(".journal__list");
    if (listEl) {
      /* Догнать конец ленты: на мобильном высота списка считается после
         раскладки, поэтому повторяем прокрутку на следующем кадре. */
      listEl.scrollTop = listEl.scrollHeight;
      setTimeout(function () {
        if (listEl.isConnected) listEl.scrollTop = listEl.scrollHeight;
      }, 60);
    }
  }

  /* --- Карта ------------------------------------------------------------ */

  function mapLegend() {
    var ul = el("ul", "legend map-legend");
    [
      ["◉", t("legendYou"), "current"],
      ["!", t("legendEnemy"), "foe"],
      ["$", t("legendLoot"), "loot"],
      ["✕", t("legendLocked"), "locked"],
      ["→", t("legendExit"), "current"]
    ].forEach(function (row) {
      var li = el("li", "legend__item");
      li.appendChild(el("span", "legend__mark legend__mark--" + row[2], row[0]));
      li.appendChild(el("span", null, row[1]));
      ul.appendChild(li);
    });
    return ul;
  }

  function mapSeals(st) {
    var seals = el("div", "seals");
    seals.appendChild(el("span", "seals__label", t("sealsTitle")));
    for (var s = 0; s < 3; s++) {
      seals.appendChild(el("span", "seal" + (s < (st.hero.seals || 0) ? " seal--open" : ""), "✦"));
    }
    seals.appendChild(el("span", "seals__count", (st.hero.seals || 0) + " / 3"));
    return seals;
  }

  function renderMap() {
    var st = E.getState();
    var panel = el("section", "panel panel--map");

    var head = el("div", "panel__head");
    head.appendChild(el("h3", "panel__title", t("mapTitle")));

    var danger = false;
    var flags = el("div", "mapflags");
    if (H.monsterAlive()) { flags.appendChild(el("span", "mapflag mapflag--foe", t("mapFoe"))); danger = true; }
    if ((st.light || 0) <= 0) { flags.appendChild(el("span", "mapflag mapflag--dark", t("mapDark"))); danger = true; }
    if (st.pendingVow) flags.appendChild(el("span", "mapflag mapflag--vow", t("mapVow")));
    var here = H.currentRoom();
    if (here.items && here.items.length && st.loot.indexOf(st.hero.location) === -1) {
      flags.appendChild(el("span", "mapflag mapflag--loot", t("mapLoot")));
    }
    if (!flags.children.length) flags.appendChild(el("span", "mapflag mapflag--clear", t("mapClear")));
    head.appendChild(flags);
    if (danger) panel.classList.add("panel--map--alert");
    panel.appendChild(head);

    var body = el("div", "map-panel__body");

    var entered = lastMapLoc !== null && lastMapLoc !== st.hero.location;
    var stepX = 0, stepY = 0;
    if (entered) {
      var from = D.ROOMS[lastMapLoc], to = D.ROOMS[st.hero.location];
      if (from && to) {
        stepX = (to.x < from.x ? 1 : to.x > from.x ? -1 : 0) * 10;
        stepY = (to.y < from.y ? 1 : to.y > from.y ? -1 : 0) * 10;
      }
    }
    lastMapLoc = st.hero.location;

    var sheet = el("div", "map-sheet" + (entered ? " map-sheet--enter" : ""));
    if (entered) {
      sheet.style.setProperty("--step-x", stepX + "px");
      sheet.style.setProperty("--step-y", stepY + "px");
    }
    sheet.innerHTML = root.DUNGEON.render({
      state: st, helpers: H, t: t, pick: pick, focus: true, entered: entered
    });
    body.appendChild(sheet);

    var arrows = { north: "\u2191", south: "\u2193", west: "\u2190", east: "\u2192" };
    var exitsLine = el("div", "exitline");
    H.roomExits(st.hero.location).forEach(function (e) {
      var visited = st.visited.indexOf(e.to) !== -1;
      var nm = visited ? pick(D.ROOMS[e.to].name) : "?";
      var blocked = e.to && (D.ROOMS[e.to].sealsRequired || 0) > (st.hero.seals || 0);
      exitsLine.appendChild(el("span", "exitline__item" + (visited ? "" : " exitline__item--unknown"),
        arrows[e.dir] + " " + nm + (blocked ? " \u2715" : "")));
    });
    if (exitsLine.children.length) body.appendChild(exitsLine);

    body.appendChild(mapLegend());

    panel.appendChild(body);
    nodes.map.replaceChildren(panel);
    nodes.map.hidden = false;
  }

  /* --- Действия --------------------------------------------------------- */

  function actionButton(label, key, action, opts) {
    opts = opts || {};
    var b = el("button", "act" + (opts.variant ? " act--" + opts.variant : ""));
    b.type = "button";
    b.appendChild(el("span", "act__label", label));
    if (key) b.appendChild(el("kbd", null, key));
    if (opts.title) b.title = opts.title + (key ? " (" + key + ")" : "");
    if (opts.disabled) b.disabled = true;
    else b.addEventListener("click", function () {
      sound(action === "attack" ? "hit" : action === "move" ? "step" : "click");
      E.act(action, opts.arg);
    });
    return b;
  }

  function group(title, buttons) {
    if (!buttons.length) return null;
    var g = el("div", "actgroup");
    g.appendChild(el("p", "actgroup__title", title));
    var row = el("div", "actions");
    buttons.forEach(function (b) { row.appendChild(b); });
    g.appendChild(row);
    return g;
  }

  function renderCompass(c) {
    var exits = H.roomExits(c.location);
    var box = el("div", "compass");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", t("exits"));

    R.DIRS.forEach(function (dir) {
      var exit = null;
      exits.forEach(function (e) { if (e.dir === dir.id) exit = e; });
      var b = el("button", "compass__btn compass__btn--" + dir.id.charAt(0) +
        (exit && exit.secret ? " compass__btn--secret" : ""));
      b.type = "button";
      b.appendChild(el("span", "compass__arrow", { north: "↑", east: "→", south: "↓", west: "←" }[dir.id]));
      var label = pick(dir);
      if (exit && exit.secret) label += " ✦";
      b.appendChild(el("span", "compass__label", label));

      if (!exit) {
        b.disabled = true;
        b.title = t("noWay");
      } else {
        var req = D.ROOMS[exit.to].sealsRequired;
        var locked = req && (c.seals || 0) < req;
        b.title = pick(D.ROOMS[exit.to].name) + (locked ? " · " + t("needSeals") : "");
        if (locked) b.disabled = true;
        else b.addEventListener("click", function () { E.act("move", dir.id); });
      }
      box.appendChild(b);
    });

    var center = el("div", "compass__center");
    center.appendChild(el("span", "compass__dot"));
    center.appendChild(el("span", null, t("youHereShort")));
    box.appendChild(center);
    return box;
  }

  function renderSpells(c) {
    var known = H.spellsKnown();
    if (!known.length) return null;
    var left = H.spellSlotsLeft();
    var totals = H.slots();
    var box = el("section", "spellbook");
    var head = el("h3", "section-title", t("spellsTitle"));
    box.appendChild(head);

    var row = el("div", "spellrow");
    known.forEach(function (sp) {
      var uses = left[sp.level - 1] || 0;
      var total = totals[sp.level - 1] || 0;
      var b = el("button", "spell");
      b.type = "button";
      b.appendChild(el("span", "spell__name", pick(sp.name)));
      b.appendChild(el("span", "spell__meta", sp.level + " · " + uses + "/" + total));
      b.title = pick(sp.desc);
      b.disabled = uses <= 0;
      b.addEventListener("click", function () { E.act("cast", sp.id); });
      row.appendChild(b);
    });
    box.appendChild(row);
    return box;
  }

  function renderDiceTray(st) {
    var box = el("details", "dicetray");
    box.dataset.keep = "dice";
    box.open = keepOpen.dice === true;

    var summary = el("summary");
    summary.appendChild(el("span", null, t("diceShort")));
    summary.appendChild(el("span", "dicetray__state" + (st.manualRolls ? " dicetray__state--on" : ""),
      "\u00b7 " + (st.manualRolls ? t("manualShort") : t("autoShort"))));
    box.appendChild(summary);

    box.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("summary")) keepOpen.dice = !box.open;
    });

    var body = el("div", "dicetray__body");
    var row = el("div", "dice");
    [4, 6, 8, 10, 12, 20, 100].forEach(function (n) {
      var b = el("button", "die", "d" + n);
      b.type = "button";
      b.title = t("diceTitle") + " d" + n;
      b.addEventListener("click", function () { E.act("roll", n); });
      row.appendChild(b);
    });
    body.appendChild(row);

    var toggle = el("button", "switch");
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", st.manualRolls ? "true" : "false");
    toggle.appendChild(el("span", null, t("manualToggle")));
    var knob = el("span", "switch__knob");
    knob.setAttribute("aria-hidden", "true");
    toggle.appendChild(knob);
    toggle.addEventListener("click", function () { E.act("toggleManual"); });
    body.appendChild(toggle);
    body.appendChild(el("p", "hint", t("rollHint")));

    box.appendChild(body);
    return box;
  }

  function renderRollPrompt(st) {
    var p = st.pending;
    var panel = el("section", "panel panel--roll");

    var head = el("div", "panel__head");
    head.appendChild(el("h3", "panel__title", t("rollTitle")));
    head.appendChild(el("span", "panel__meta", t("pendingNote")));
    panel.appendChild(head);

    var row = el("div", "roll__head");
    row.appendChild(el("span", "roll__die", "d" + p.sides));
    var labelBox = el("div");
    labelBox.appendChild(el("p", "roll__label", p.label));
    labelBox.appendChild(el("p", "roll__hint", fmt(t("rollRange"), (p.min || 1), p.sides)));
    row.appendChild(labelBox);
    panel.appendChild(row);

    var input = el("input", "rollinput");
    input.type = "number";
    input.min = String(p.min || 1);
    input.max = String(p.sides);
    input.placeholder = (p.min || 1) + "–" + p.sides;
    input.id = "roll-input";
    input.setAttribute("aria-label", t("rollInputHint"));

    function apply(value) {
      var v = Number(value);
      if (!v || v < 1 || v > p.sides) {
        showToast(fmt(t("rollInvalid"), p.sides));
        return;
      }
      E.resolvePending(v);
    }

    var inputRow = el("div", "roll__row");
    inputRow.appendChild(input);

    var applyBtn = el("button", "btn btn--primary", t("rollApply"));
    applyBtn.type = "button";
    applyBtn.addEventListener("click", function () { apply(input.value); });
    inputRow.appendChild(applyBtn);

    var randBtn = el("button", "btn btn--ghost", t("rollRandom"));
    randBtn.type = "button";
    randBtn.addEventListener("click", function () {
      apply((p.min || 1) + Math.floor(Math.random() * (p.sides - (p.min || 1) + 1)));
    });
    inputRow.appendChild(randBtn);
    panel.appendChild(inputRow);

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") { event.preventDefault(); apply(input.value); }
    });

    panel.appendChild(el("p", "hint", t("manualNote")));

    nodes.actions.replaceChildren(panel);
    nodes.actions.hidden = false;
    setTimeout(function () { input.focus(); }, 30);
  }

  function renderActions() {
    var st = E.getState();
    var c = st.hero;
    var r = H.currentRoom();
    if (st.pending) { renderRollPrompt(st); return; }

    var panel = el("section", "panel panel--actions");
    var head = el("div", "panel__head");
    head.appendChild(el("h3", "panel__title", t("actionsTitle")));
    head.appendChild(el("span", "panel__meta", fmt(t("turnLabel"), c.turn)));
    panel.appendChild(head);

    var top = el("div", "actiontop");
    var groups = el("div", "actgroups");
    var alive = H.monsterAlive();
    var cls = H.klass(c.classId);
    var abilities = cls.abilities || [];

    if (st.pendingVow) {
      var vowButtons = [["bone", "vowBone"], ["ash", "vowAsh"], ["ember", "vowEmber"]].map(function (p) {
        return actionButton(t(p[1]), null, "vow", { arg: p[0], variant: "skill" });
      });
      groups.appendChild(group(t("vowPrompt"), vowButtons));
    }

    var combat = [];
    if (alive) {
      combat.push(actionButton(t("attackBtn"), "F", "attack", { variant: "danger", title: t("attackHint") }));
      combat.push(actionButton(t("parryBtn"), "D", "parry", { variant: "guard", title: t("parryHint") }));
      if ((st.light || 0) >= 4) {
        combat.push(actionButton(t("torchBtn"), null, "throwTorch", { title: t("torchHint") }));
      }
      combat.push(actionButton(t("examineBtn"), null, "examine", { title: t("examineHint") }));
      if (H.roomExits(c.location).length) {
        combat.push(actionButton(t("fleeBtn"), null, "flee", { title: t("fleeHint") }));
      }
    }
    if (abilities.indexOf("turnUndead") !== -1) {
      var undeadHere = alive && H.monsterHere() && H.monsterHere().undead && !H.monsterHere().boss;
      combat.push(actionButton(t("turnBtn"), "U", "turn", { disabled: !undeadHere, variant: "skill", title: t("turnHint") }));
    }
    if (abilities.indexOf("thiefSkills") !== -1) {
      combat.push(actionButton(t("hideBtn"), "B", "hide", {
        disabled: !alive, variant: "skill", title: Math.round(H.thiefSkill("hide")) + "%"
      }));
    }
    if (abilities.indexOf("layOnHands") !== -1) {
      combat.push(actionButton(t("layBtn"), "Y", "lay", { disabled: c.layUsed || c.hp >= c.maxHp }));
    }
    var combatGroup = group(t("combatGroup"), combat);
    if (combatGroup) groups.appendChild(combatGroup);

    if (c.location === "village") {
      groups.appendChild(group(t("shopBtn"), [actionButton(t("shopBtn"), null, "shop")]));
    }

    var travel = [];
    if (r.items && r.items.length && st.loot.indexOf(c.location) === -1) {
      var lootNames = r.items.map(function (entry) {
        var def = D.ITEMS[entry.type];
        var name = def ? pick(def.name) : entry.type;
        return name + (entry.n > 1 ? " ×" + entry.n : "");
      }).join(", ");
      travel.push(actionButton(t("pickupBtn"), "G", "pickup", { variant: "loot", title: lootNames }));
    }
    travel.push(actionButton(t("searchBtn"), "X", "search"));
    var potionBlocked = c.potions <= 0 ? t("noPotion") : (c.hp >= c.maxHp ? t("fullHp") : "");
    travel.push(actionButton(t("drinkBtn") + " · " + c.potions, "P", "drink", {
      disabled: c.potions <= 0 || c.hp >= c.maxHp,
      title: potionBlocked
    }));
    if (!alive) travel.push(actionButton(t("restBtn"), "R", "rest"));
    var travelGroup = group(t("travelGroup"), travel);
    if (travelGroup) groups.appendChild(travelGroup);

    top.appendChild(groups);
    top.appendChild(renderCompass(c));
    panel.appendChild(top);

    var spells = renderSpells(c);
    if (spells) panel.appendChild(spells);

    if (r.altar) {
      var altar = el("details", "altar");
      altar.dataset.keep = "altar";
      altar.open = keepOpen.altar === true;
      altar.addEventListener("click", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest("summary")) keepOpen.altar = !altar.open;
      });
      altar.appendChild(el("summary", null, t("altar")));
      var altarBody = el("div", "altar__body");
      altarBody.appendChild(el("p", "altar__text", t("altarLine10")));
      altarBody.appendChild(actionButton(t("offerBtn") + " \u00b7 10", "O", "offering", { variant: "altar" }));
      altar.appendChild(altarBody);
      panel.appendChild(altar);
    }

    nodes.actions.replaceChildren(panel);
    nodes.actions.hidden = false;
  }

  /* --- Лист персонажа --------------------------------------------------- */

  function heroDamageDice(c, cls) {
    return cls.weapon;
  }

  function renderSheet() {
    var st = E.getState();
    var c = st.hero;
    var cls = H.klass(c.classId);
    var next = H.xpNext();
    var sv = H.saves();

    var panel = el("section", "panel panel--sheet");
    var head = el("div", "panel__head");
    head.appendChild(el("h3", "panel__title", t("characterTitle")));
    head.appendChild(el("span", "panel__meta", c.presetId ? t("presetShort") : t("customShort")));
    panel.appendChild(head);

    var hero = el("div", "hero");
    hero.appendChild(avatar(c.classId, "lg"));
    var id = el("div", "hero__id");
    id.appendChild(el("h2", "hero__name", c.name));
    var meta = el("div", "hero__meta");
    meta.appendChild(el("span", "heroclass heroclass--" + cls.group, pick(cls.name)));
    id.appendChild(meta);
    hero.appendChild(id);
    var lv = el("span", "hero__level", String(c.level));
    lv.title = t("level") + " " + c.level;
    hero.appendChild(lv);
    panel.appendChild(hero);

    var vitals = el("div", "vitals");
    var hpRow = el("div");
    var hpTop = el("div", "vital__row");
    hpTop.appendChild(el("span", "vital__label", t("hp")));
    var hpNum = el("span", "vital__num vital__num--hp vital__num--" + hpVariant(c), c.hp + " / " + c.maxHp);
    if (lastHp !== null && lastHp !== c.hp) hpNum.classList.add("hp-flash");
    hpTop.appendChild(hpNum);
    hpRow.appendChild(hpTop);
    hpRow.appendChild(bar(c.hp, c.maxHp, hpVariant(c), "lg"));
    vitals.appendChild(hpRow);

    if (next) {
      var xpRow = el("div");
      var xpTop = el("div", "vital__row");
      xpTop.appendChild(el("span", "vital__label", t("xp")));
      xpTop.appendChild(el("span", "vital__num", c.xp + " / " + next));
      xpRow.appendChild(xpTop);
      xpRow.appendChild(bar(c.xp, next, "xp", "sm"));
      vitals.appendChild(xpRow);
    }
    panel.appendChild(vitals);

    var factions = el("section", "factions");
    factions.appendChild(el("h4", "section-title", t("factionsTitle")));
    ["court", "rebels", "hunters", "servants"].forEach(function (key) {
      var v = (st.factions || {})[key] || 0;
      var row = el("div", "factionrow");
      row.appendChild(el("span", "factionrow__name", t("faction_" + key)));
      var pips = el("span", "factionrow__pips");
      for (var fi = 0; fi < 6; fi++) {
        pips.appendChild(el("i", "factionpip" + (fi < v ? " factionpip--on" : "")));
      }
      row.appendChild(pips);
      factions.appendChild(row);
    });
    panel.appendChild(factions);

    var grid = el("div", "statgrid");
    function stat(label, value, modifier, title) {
      var box = el("div", "stat" + (modifier ? " stat--" + modifier : ""));
      box.appendChild(el("span", "stat__label", label));
      box.appendChild(el("span", "stat__value", value));
      if (title) box.title = title;
      grid.appendChild(box);
    }
    stat("AC", String(H.ac()), "ac", t("acHint"));
    stat(t("attackLabel"), String(H.thac0()), null, t("attackHint"));
    var dmgBonus = R.strDmg(c.abilities.str) + (c.items.sword ? 1 : 0);
    stat(t("damageLabel"), heroDamageDice(c, cls) + (dmgBonus ? (dmgBonus > 0 ? "+" : "") + dmgBonus : ""), null, t("damageHint"));
    stat(t("gold"), String(c.gold), "gold", t("goldHint"));
    stat(t("lightLabel"), String(st.light || 0), (st.light || 0) <= 0 ? "danger" : null, t("lightHint"));
    stat(t("ashLabel"), String(st.ash || 0), null, t("ashHint"));
    panel.appendChild(grid);

    var subline = el("p", "hint");
    subline.textContent = t("kills") + " " + c.kills + " · " + t("turn") + " " + c.turn;
    panel.appendChild(subline);

    var abGrid = el("div", "abilitygrid");
    R.ABILITY_ORDER.forEach(function (key) {
      var box = el("div", "ability");
      box.appendChild(el("span", "ability__label", pick(R.ABILITY_NAMES[key].short)));
      box.appendChild(el("span", "ability__score", String(c.abilities[key])));
      var note = abilityNote(key, c.abilities[key]);
      if (note) box.appendChild(el("span", "ability__note", note));
      abGrid.appendChild(box);
    });
    panel.appendChild(abGrid);

    var effects = renderEffects(c);
    if (effects) panel.appendChild(effects);

    var foldSaves = el("details", "sheetfold");
    foldSaves.appendChild(el("summary", null, t("saves")));
    var saves = el("section", "saves");
    Object.keys(sv).forEach(function (k) {
      var rowEl = el("div", "saverow");
      rowEl.appendChild(el("span", "saverow__label", t("saveNames")[k]));
      rowEl.appendChild(el("span", "saverow__value", String(sv[k])));
      saves.appendChild(rowEl);
    });
    foldSaves.appendChild(saves);
    panel.appendChild(foldSaves);

    var foldInv = el("details", "sheetfold");
    foldInv.appendChild(el("summary", null, t("inventory")));
    var inv = el("section", "inventory");
    function slot(name, count, have) {
      var rowEl = el("div", "invslot " + (have ? "invslot--have" : "invslot--empty"));
      rowEl.appendChild(el("span", "invslot__name", name));
      rowEl.appendChild(el("span", "invslot__count", count));
      inv.appendChild(rowEl);
    }
    slot(pick(D.ITEMS.potion.name), "×" + c.potions, c.potions > 0);
    slot(pick(D.ITEMS.sword.name), c.items.sword ? "✓" : "—", c.items.sword);
    slot(pick(D.ITEMS.armor.name), c.items.armor ? "✓" : "—", c.items.armor);
    slot(pick(D.ITEMS.shield.name), c.items.shield ? "✓" : "—", c.items.shield);
    slot(pick(D.ITEMS.amulet.name), c.items.amulet ? "✓" : "—", c.items.amulet);
    foldInv.appendChild(inv);
    panel.appendChild(foldInv);

    if ((cls.abilities || []).indexOf("thiefSkills") !== -1) {
      var foldSkills = el("details", "sheetfold");
      foldSkills.appendChild(el("summary", null, t("skillsTitle")));
      var skills = el("section", "skills");
      R.THIEF_SKILLS.forEach(function (skill) {
        var value = H.thiefSkill(skill.id);
        var rowEl = el("div", "skillrow");
        rowEl.appendChild(el("span", "skillrow__name", pick(skill.name)));
        rowEl.appendChild(el("span", "skillrow__value", value + "%"));
        var b = el("div", "skillrow__bar");
        var f = el("i", "skillrow__fill");
        f.style.width = value + "%";
        b.appendChild(f);
        rowEl.appendChild(b);
        skills.appendChild(rowEl);
      });
      foldSkills.appendChild(skills);
      panel.appendChild(foldSkills);
    }

    var dice = el("section", "panel panel--dice");
    dice.appendChild(renderDiceTray(st));
    lastHp = c.hp;
    return [panel, dice];
  }

  function renderEffects(c) {
    var list = [];
    var e = c.effects || {};
    if (e.bless) list.push([t("effectBless"), false]);
    if (e.protection) list.push([t("effectProtection"), false]);
    if (e.shield) list.push([t("effectShield"), false]);
    if (e.blur) list.push([t("effectBlur"), false]);
    if (e.parry) list.push([t("effectParry"), false]);
    if (e.images) list.push([fmt(t("effectImages"), e.images), false]);
    if (c.hidden) list.push([t("effectHidden"), false]);
    if (c.diseased) list.push([t("effectDiseased"), true]);
    if (c.paralysed > 0) list.push([t("effectParalysed"), true]);
    if (c.petrifying) list.push([t("effectPetrifying"), true]);
    if (!list.length) return null;

    var box = el("div", "effects");
    list.forEach(function (row) {
      box.appendChild(el("span", "effect" + (row[1] ? " effect--bad" : ""), row[0]));
    });
    return box;
  }

  /* --- Финал ------------------------------------------------------------ */

  function renderFinal() {
    var st = E.getState();
    var c = st.hero;
    var won = st.over === "won";

    var wrap = el("div", "final " + (won ? "final--win" : "final--lose"));
    var art = el("div", "final__art");
    art.innerHTML = artSvg("final");
    wrap.appendChild(art);

    var inner = el("div", "final__inner");

    var hero = el("div", "final__hero");
    hero.appendChild(avatar(c.classId, "md"));
    var id = el("div");
    id.appendChild(el("strong", null, c.name));
    id.appendChild(el("div", "muted", pick(H.klass(c.classId).name) + " · " + t("level") + " " + c.level));
    hero.appendChild(id);
    inner.appendChild(hero);

    var lang = st.lang || "ru";
    var endings = D.UI[lang] && D.UI[lang].endings;
    var ending = won && st.ending && endings ? endings[st.ending] : null;
    inner.appendChild(el("h2", "final__banner",
      won ? (ending ? ending.title : t("winTitle")) : t("loseTitle")));
    inner.appendChild(el("p", "final__text",
      won ? (ending ? ending.text : t("winText")) : t("loseText")));

    if (!won && st.deathCause) {
      var cause = st.deathCause;
      var roomName = cause.room && D.ROOMS[cause.room] ? pick(D.ROOMS[cause.room].name) : "?";
      var causeText = cause.dawn ? t("dawnDeath")
        : cause.name ? fmt(t("deathBy"), cause.name, roomName)
        : t("deathUnknown");
      inner.appendChild(el("p", "final__cause", causeText));
      var epitaph = cause.dawn ? t("epitaphDawn")
        : cause.name ? fmt(t("epitaphMonster"), cause.name)
        : null;
      if (epitaph) inner.appendChild(el("p", "final__epitaph", epitaph));
    }

    var score = (c.gold || 0) + (c.seals || 0) * 50 + (c.kills || 0) * 10;
    var best = 0;
    try { best = Number(localStorage.getItem("ashen-best") || 0) || 0; } catch (e) { best = 0; }
    if (score > best) {
      try { localStorage.setItem("ashen-best", String(score)); } catch (e) { /* ignore */ }
      inner.appendChild(el("p", "final__best", t("newRecord") + " " + score));
    } else if (best) {
      inner.appendChild(el("p", "final__best", fmt(t("bestLine"), best)));
    }

    var stats = el("div", "final__stats");
    [
      [t("turn"), String(c.turn)],
      [t("kills"), String(c.kills)],
      [t("gold"), String(c.gold)],
      [t("sealsTitle"), (c.seals || 0) + "/3"],
      ["XP", String(c.xp)]
    ].forEach(function (row) {
      stats.appendChild(el("span", "chip", row[0] + " " + row[1]));
    });
    Object.keys(st.factions || {}).forEach(function (key) {
      if (st.factions[key]) stats.appendChild(el("span", "chip", t("faction_" + key) + " " + st.factions[key]));
    });
    inner.appendChild(stats);

    var actions = el("div", "final__actions");
    var again = el("button", "btn btn--primary", t("restart"));
    again.type = "button";
    again.addEventListener("click", function () { E.restart(); });
    actions.appendChild(again);
    var menu = el("button", "btn", t("menu"));
    menu.type = "button";
    menu.addEventListener("click", function () { E.toMenu(); });
    actions.appendChild(menu);
    inner.appendChild(actions);

    wrap.appendChild(inner);
    nodes.story.replaceChildren(wrap);
  }

  /* --- Шапка, статус, футер --------------------------------------------- */

  function toolButton(label, handler, opts) {
    opts = opts || {};
    var b = el("button", "tool" + (opts.cls ? " " + opts.cls : ""));
    b.type = "button";
    b.appendChild(el("span", opts.text ? "tool__text" : null, label));
    if (opts.title) b.title = opts.title;
    if (opts.pressed != null) b.setAttribute("aria-pressed", opts.pressed ? "true" : "false");
    b.addEventListener("click", handler);
    return b;
  }

  function moreMenu(st) {
    var wrap = el("div", "menu-wrap");
    var btn = el("button", "tool tool--more");
    btn.type = "button";
    btn.title = t("more");
    btn.appendChild(el("span", null, "\u2630"));
    btn.appendChild(el("span", "tool__text", t("menu")));
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      wrap.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", wrap.classList.contains("is-open") ? "true" : "false");
    });
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    wrap.appendChild(btn);

    var pop = el("div", "menu-pop");
    function item(label, handler) {
      var b = el("button", null, label);
      b.type = "button";
      b.addEventListener("click", function () {
        wrap.classList.remove("is-open");
        handler();
      });
      pop.appendChild(b);
    }
    item(t("bestiaryOpen"), showBestiary);
    item(t("scanLabel") + ": " + (scanOn ? t("on") : t("off")), function () {
      scanOn = !scanOn;
      writeFlag("ashen-scan", scanOn);
      applyScan();
      renderNow();
    });
    item(t("soundLabel") + ": " + (soundOn ? t("on") : t("off")), function () {
      soundOn = !soundOn;
      writeFlag("ashen-sound", soundOn);
      clickSound();
      renderNow();
    });
    item(t("typeLabel") + ": " + typeModeLabel(), function () {
      setTypeMode(typeMode === "auto" ? "on" : typeMode === "on" ? "off" : "auto");
      renderNow();
    });
    [1, 2, 3].forEach(function (n) {
      var saveRow = el("div", "menu-slots");
      saveRow.appendChild(el("span", "menu-slots__label", t("slot") + " " + n));
      var doSave = el("button", null, t("saveShort"));
      doSave.type = "button";
      doSave.className = "menu-slots__btn";
      doSave.addEventListener("click", function () {
        wrap.classList.remove("is-open");
        if (!E.save(false, n)) showToast(t("noStorage"));
      });
      var doLoad = el("button", null, t("loadShort"));
      doLoad.type = "button";
      doLoad.className = "menu-slots__btn";
      doLoad.disabled = !E.hasSave(n);
      doLoad.addEventListener("click", function () {
        wrap.classList.remove("is-open");
        if (!E.load(n)) showToast(t("noSave"));
      });
      saveRow.appendChild(doSave);
      saveRow.appendChild(doLoad);
      pop.appendChild(saveRow);
    });
    item(t("menu"), function () { E.toMenu(); });
    wrap.appendChild(pop);
    return wrap;
  }

  function renderTools(st) {
    var lang = st ? st.lang : "ru";
    document.documentElement.lang = lang;
    document.getElementById("brand-title").textContent = D.UI[lang].title;
    document.getElementById("brand-sub").textContent = D.UI[lang].subtitle;
    document.getElementById("modal-close").setAttribute("aria-label", D.UI[lang].close);

    var theme = THEMES.filter(function (x) { return x.id === themeId; })[0] || THEMES[0];
    var list = [];

    var themeBtn = el("button", "tool tool--theme");
    themeBtn.type = "button";
    themeBtn.title = t("themeLabel");
    var themeIcon = el("span", null, "◐");
    themeIcon.setAttribute("aria-hidden", "true");
    themeBtn.appendChild(themeIcon);
    themeBtn.appendChild(el("span", "tool__text", t("themeLabel") + ": " + pick(theme.name)));
    themeBtn.addEventListener("click", function () {
      var idx = THEMES.findIndex(function (x) { return x.id === themeId; });
      themeId = THEMES[(idx + 1) % THEMES.length].id;
      applyTheme();
      render();
    });
    list.push(themeBtn);

    list.push(toolButton(lang === "ru" ? "EN" : "RU", function () { E.toggleLang(); },
      { cls: "tool--lang", title: t("langTitle") }));

    list.push(toolButton("?", showHelp, { cls: "tool--icon", title: t("help") }));
    list.push(toolButton("©", showLicenses, { cls: "tool--icon", title: t("licensesTitle") }));

    if (st && st.phase === "play") {
      var mapBtn = el("button", "tool tool--map");
      mapBtn.type = "button";
      mapBtn.title = t("mapOpenHint");
      var mapIcon = el("span", null, "▦");
      mapIcon.setAttribute("aria-hidden", "true");
      mapBtn.appendChild(mapIcon);
      mapBtn.appendChild(el("span", "tool__text", t("mapTitle")));
      mapBtn.addEventListener("click", showMap);
      list.push(mapBtn);

      var sheetBtn = el("button", "tool tool--sheet");
      sheetBtn.type = "button";
      sheetBtn.title = t("sheetOpenHint");
      var sheetIcon = el("span", null, "▤");
      sheetIcon.setAttribute("aria-hidden", "true");
      sheetBtn.appendChild(sheetIcon);
      sheetBtn.appendChild(el("span", "tool__text", t("characterTitle")));
      sheetBtn.addEventListener("click", showSheet);
      list.push(sheetBtn);
      list.push(moreMenu(st));
    }

    nodes.tools.replaceChildren.apply(nodes.tools, list);
  }

  function renderStatus(st) {
    if (!st || st.phase !== "play" || !st.hero) {
      nodes.status.hidden = true;
      return;
    }
    nodes.status.hidden = false;
    var c = st.hero;
    var r = H.currentRoom();
    var pieces = [];

    pieces.push(el("span", "statusbar__act", actLabel(r)));
    var hpEl = el("span", "statusbar__hp", "\u2665 " + c.hp + "/" + c.maxHp);
    hpEl.title = t("hp");
    pieces.push(hpEl);

    var seals = el("span", "statusbar__seals");
    for (var i = 0; i < 3; i++) {
      seals.appendChild(el("span", "seal-dot" + (i < (c.seals || 0) ? " seal-dot--on" : "")));
    }
    pieces.push(seals);
    var sealEl = el("span", "statusbar__count", "\u25c8 " + (c.seals || 0) + "/3");
    sealEl.title = t("sealsTitle");
    pieces.push(sealEl);
    var lightEl = el("span", "statusbar__light", "\u2600 " + (st.light || 0));
    lightEl.title = t("lightLabel");
    pieces.push(lightEl);
    var ashEl = el("span", "statusbar__ash", "\u263e " + (st.ash || 0));
    ashEl.title = t("ashLabel");
    pieces.push(ashEl);
    if (st.deadline) {
      var leftEl = el("span", "statusbar__dawn", "\u263c " + fmt(t("dawnLeft"), Math.max(0, st.deadline - c.turn)));
      leftEl.title = t("dawnLeft");
      pieces.push(leftEl);
    }
    var turnEl = el("span", null, "\u00b7 " + c.turn);
    turnEl.title = t("turn");
    pieces.push(turnEl);

    nodes.status.replaceChildren.apply(nodes.status, pieces);
  }

  function renderFooter(lang) {
    var ui = D.UI[lang];
    document.getElementById("footer-title").textContent = ui.title;
    document.getElementById("footer-text").textContent = ui.footerText;
    document.getElementById("footer-controls-title").textContent = ui.footerControls;
    document.getElementById("footer-about-title").textContent = ui.footerAboutTitle;
    document.getElementById("footer-about").textContent = ui.footerAbout;

    var list = document.getElementById("footer-keys");
    clear(list);
    (ui.footerKeys || []).forEach(function (pair) {
      var li = el("li", "footer__key");
      li.appendChild(el("kbd", null, pair[0]));
      li.appendChild(el("span", null, pair[1]));
      list.appendChild(li);
    });
  }

  function renderMobilebar(st) {
    if (!st || st.phase !== "play") {
      nodes.mobilebar.hidden = true;
      clear(nodes.mobilebar);
      return;
    }
    nodes.mobilebar.hidden = false;
    var items = [
      ["room", "⌂", t("mobileRoom")],
      ["sheet", "▤", t("mobileSheet")]
    ];
    var buttons = items.map(function (item) {
      var b = el("button", "mobilebar__btn" + (activeView === item[0] ? " mobilebar__btn--on" : ""));
      b.type = "button";
      b.dataset.go = item[0];
      if (activeView === item[0]) b.setAttribute("aria-current", "page");
      b.appendChild(el("span", null, item[1]));
      b.appendChild(el("span", null, item[2]));
      b.addEventListener("click", function () {
        activeView = item[0];
        renderNow();
      });
      return b;
    });
    nodes.mobilebar.replaceChildren.apply(nodes.mobilebar, buttons);
  }

  /* --- Сборка страницы -------------------------------------------------- */

  function hideGame() {
    [nodes.map, nodes.journal, nodes.actions, nodes.sheet].forEach(function (n) {
      if (!n) return;
      n.hidden = true;
      clear(n);
    });
  }

  function renderGame() {
    if (nodes.map) nodes.map.hidden = true;
    nodes.journal.hidden = false;
    nodes.actions.hidden = false;
    if (nodes.sheet) nodes.sheet.hidden = true;
    renderJournal();
    renderActions();
  }

  function syncLive(st) {
    var text = st && st.log && st.log.length && st.phase === "play" ? st.log[0] : "";
    if (text !== lastLive) {
      lastLive = text;
      nodes.live.textContent = text;
    }
  }

  function renderNow() {
    var st = E.getState();
    if (!st) return;
    if (st.phase !== "play") activeView = "room";
    if (activeView === "actions") activeView = "room";
    document.body.dataset.phase = st.phase;
    document.body.dataset.view = activeView;
    if (nodes.cmd) {
      nodes.cmd.hidden = st.phase !== "play";
      if (nodes.cmd.__input) nodes.cmd.__input.placeholder = t("cmdPlaceholder");
    }

    if (st.phase === "menu") {
      hideGame();
      nodes.story.replaceChildren(lobbyPanel());
      lastHp = null;
    } else if (st.phase === "end") {
      hideGame();
      renderFinal();
    } else {
      renderGame();
      /* Живая карта справа: на узких экранах её прячет CSS, на широких она
         всегда развёрнута и обновляется вместе с комнатой. */
      renderMap();
      if (nodes.map) nodes.map.hidden = false;
    }

    renderTools(st);
    renderStatus(st);
    renderFooter(st.lang);
    renderMobilebar(st);
    syncLive(st);
  }

  function render() {
    /* Синхронно: кадр requestAnimationFrame не приходит в фоновой вкладке,
       и интерфейс расходился бы с состоянием игры. Полная перерисовка
       занимает около 10 мс. */
    renderNow();
  }

  /* --- Служебное -------------------------------------------------------- */

  function showToast(text) {
    var node = el("div", "toast", text);
    document.body.appendChild(node);
    setTimeout(function () { node.classList.add("toast--out"); }, 1600);
    setTimeout(function () { node.remove(); }, 2200);
  }

  function showSheet() {
    var st = E.getState();
    if (!st || !st.hero) return;
    modalReturnFocus = document.activeElement;
    nodes.modal.classList.remove("modal--map", "modal--bestiary", "modal--sheet");
    nodes.modal.classList.add("modal--sheet");
    nodes.modalTitle.textContent = t("characterTitle");
    var wrap = el("div", "sheet-modal");
    renderSheet().forEach(function (node) { wrap.appendChild(node); });
    nodes.modalBody.replaceChildren(wrap);
    nodes.modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function showHelp() {
    modalReturnFocus = document.activeElement;
    nodes.modal.classList.remove("modal--map", "modal--bestiary", "modal--sheet");
    nodes.modalTitle.textContent = t("helpTitle");
    nodes.modalBody.innerHTML = t("helpBody");
    nodes.modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function specialName(key) {
    return t("special" + key.charAt(0).toUpperCase() + key.slice(1)) || key;
  }

  function showBestiary() {
    modalReturnFocus = document.activeElement;
    nodes.modal.classList.remove("modal--map", "modal--sheet");
    nodes.modal.classList.add("modal--bestiary");
    nodes.modalTitle.textContent = t("bestiaryTitle");

    var wrap = el("div", "bestiary");
    wrap.appendChild(el("p", "hint", t("bestiaryLead")));
    var grid = el("div", "beastgrid");
    Object.keys(R.MONSTERS).map(function (id) { return R.MONSTERS[id]; })
      .sort(function (a, b) { return (a.xp || 0) - (b.xp || 0); })
      .forEach(function (m) {
        var card = el("section", "beast");
        var head = el("div", "beast__head");
        head.appendChild(el("h3", "beast__name", pick(m.name)));
        head.appendChild(el("span", "beast__xp", "XP " + m.xp));
        card.appendChild(head);
        card.appendChild(el("p", "beast__stats",
          fmt(t("bestiaryStats"), m.hd, m.ac, (m.attacks || []).join(" + "), m.xp)));
        card.appendChild(el("p", "beast__desc", pick(m.desc)));
        if (m.special) card.appendChild(el("span", "beast__special", t("bestiarySpecial") + ": " + specialName(m.special)));
        grid.appendChild(card);
      });
    wrap.appendChild(grid);
    nodes.modalBody.replaceChildren(wrap);
    nodes.modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function showLicenses() {
    modalReturnFocus = document.activeElement;
    nodes.modal.classList.remove("modal--map", "modal--bestiary", "modal--sheet");
    nodes.modalTitle.textContent = t("licensesTitle");
    var box = el("div", "licenses");
    var data = root.LICENSES || {};
    box.appendChild(el("p", "licenses__notice", pick(data.notice)));
    var pre = el("pre", "licenses__text");
    pre.textContent = data.text || "";
    box.appendChild(pre);
    nodes.modalBody.replaceChildren(box);
    nodes.modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function showMap() {
    var st = E.getState();
    if (!st || !st.hero) return;
    modalReturnFocus = document.activeElement;
    nodes.modal.classList.remove("modal--bestiary", "modal--sheet");
    nodes.modal.classList.add("modal--map");
    nodes.modalTitle.textContent = t("mapFullTitle");

    var wrap = el("div", "map-full");
    wrap.appendChild(el("p", "hint", t("mapFullLead")));
    wrap.appendChild(el("p", "hint map-full__hint", t("mapScrollHint")));
    var sheet = el("div", "map-full__sheet");
    sheet.innerHTML = root.DUNGEON.render({ state: st, helpers: H, t: t, pick: pick, full: true });
    wrap.appendChild(sheet);
    wrap.appendChild(mapLegend());
    nodes.modalBody.replaceChildren(wrap);

    nodes.modal.hidden = false;
    document.getElementById("modal-close").focus();
  }

  function hideHelp() {
    nodes.modal.hidden = true;
    nodes.modal.classList.remove("modal--map", "modal--bestiary", "modal--sheet");
    if (modalReturnFocus && modalReturnFocus.focus) modalReturnFocus.focus();
    modalReturnFocus = null;
  }

  /* --- Ввод ------------------------------------------------------------- */

  /* Физические клавиши: работают и в латинской, и в русской раскладке. */
  var KEYCODE = {
    KeyK: ["move", "north"], KeyJ: ["move", "south"],
    KeyH: ["move", "west"], KeyL: ["move", "east"],
    KeyF: ["attack"], KeyD: ["parry"], KeyP: ["drink"], KeyG: ["pickup"],
    KeyX: ["search"], KeyR: ["rest"], KeyU: ["turn"], KeyB: ["hide"]
  };
  var KEYMAP = {
    ArrowUp: ["move", "north"], ArrowDown: ["move", "south"],
    ArrowLeft: ["move", "west"], ArrowRight: ["move", "east"]
  };

  document.addEventListener("keydown", function (event) {
    var st = E.getState();
    if (!st) return;

    if (event.key === "Escape") {
      if (!nodes.modal.hidden) { hideHelp(); return; }
      var open = document.querySelector(".menu-wrap.is-open");
      if (open) { open.classList.remove("is-open"); return; }
    }

    var tag = (event.target && event.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!nodes.modal.hidden) return;

    if (event.key === "?") { showHelp(); return; }
    if (event.code === "KeyT") { E.toggleLang(); return; }
    if (event.code === "KeyM" && st.phase === "play") { showMap(); return; }
    if (event.code === "KeyI") {
      var dice = document.querySelector(".dicetray");
      if (dice) { dice.open = !dice.open; if (dice.open) dice.scrollIntoView({ block: "nearest" }); }
      return;
    }
    if (event.code === "KeyC" && st.phase === "play") {
      var left = H.spellSlotsLeft();
      var known = H.spellsKnown();
      for (var i = 0; i < known.length; i++) {
        if ((left[known[i].level - 1] || 0) > 0) { E.act("cast", known[i].id); return; }
      }
      return;
    }
    if (st.phase === "play" && !st.pending) {
      var cr = H.currentRoom();
      if (cr.choices && cr.choices.length && !H.monsterAlive() && !(st.chosen && st.chosen[cr.id])) {
        var idx = /^[1-9]$/.test(event.key) ? Number(event.key)
          : (event.code && /^Digit[1-9]$/.test(event.code) ? Number(event.code.slice(5)) : 0);
        if (idx >= 1 && idx <= cr.choices.length) {
          event.preventDefault();
          E.act("choose", cr.choices[idx - 1].id);
          return;
        }
      }
    }

    var action = KEYCODE[event.code] || KEYMAP[event.key];
    if (action && st.phase === "play") {
      event.preventDefault();
      E.act(action[0], action[1]);
    }
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest || !event.target.closest(".menu-wrap")) {
      document.querySelectorAll(".menu-wrap.is-open").forEach(function (m) { m.classList.remove("is-open"); });
    }
  });

  document.addEventListener("toggle", function (event) {
    var d = event.target;
    if (d && d.tagName === "DETAILS" && d.dataset.keep) {
      keepOpen[d.dataset.keep] = d.open;
    }
  }, true);

  document.getElementById("modal-close").addEventListener("click", hideHelp);
  nodes.modal.addEventListener("click", function (event) {
    if (event.target === nodes.modal) hideHelp();
  });

  (function makeEmbers() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var wrap = el("div", "embers");
    wrap.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 12; i++) {
      var spark = el("span", "ember");
      spark.style.left = (Math.random() * 100).toFixed(2) + "%";
      spark.style.animationDelay = (-Math.random() * 18).toFixed(2) + "s";
      spark.style.animationDuration = (13 + Math.random() * 14).toFixed(2) + "s";
      spark.style.opacity = (0.2 + Math.random() * 0.45).toFixed(2);
      wrap.appendChild(spark);
    }
    document.body.appendChild(wrap);
  })();

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var width = window.innerWidth;
      var st = E.getState();
      if (st && st.phase === "play" && (width !== lastWidth || width < 940)) {
        lastWidth = width;
        renderNow();
      } else {
        lastWidth = width;
      }
    }, 160);
  });

  var touchX = 0, touchY = 0, touchOn = false;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { touchOn = false; return; }
    var tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "BUTTON" || tag === "A") { touchOn = false; return; }
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
    touchOn = true;
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!touchOn) return;
    touchOn = false;
    var st = E.getState();
    if (!st || st.phase !== "play" || !nodes.modal.hidden) return;
    var t = e.changedTouches && e.changedTouches[0];
    if (!t) return;
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    E.act("move", dx > 0 ? "north" : "south");
  }, { passive: true });

  applyTheme();
  applyScan();
  E.start();
  E.onChange(render);
  buildCmdBar();
  renderNow();
})(window);
