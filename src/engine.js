/* Движок Old-School Essentials: d20 против AC, таблицы атаки и спасбросков,
   опыт за золото и монстров, раса-как-класс. */
(function (root) {
  "use strict";

  var D = root.DATA;
  var R = root.RULES;
  var SAVE_KEY = "ashen-monastery-save-v3";
  var LANG_KEY = "ashen-lang";
  var MAX_LOG = 40;

  var state = null;
  var listeners = [];
  var pendingRolls = null;

  /* Ручной бросок: если включён ручной режим, значение берём из очереди,
     иначе просим игрока бросить (через исключение и перерисовку). */
  function needRoll(sides, label, min) {
    if (!state.manualRolls) return d(sides);
    if (pendingRolls && pendingRolls.length) {
      var value = pendingRolls.shift();
      say(fmt(t("manualRoll"), label, value));
      return value;
    }
    var request = { __rollRequest: true, sides: sides, label: label, min: min || 1 };
    throw request;
  }

  /* Диапазон для записи «2d4+2» — чтобы при вводе вручную принимать
     значения от минимума до максимума, а не только 1..N. */
  function diceRange(expr) {
    var m = /^(\d*)d(\d+)([+-]\d+)?$/.exec(String(expr).replace(/\s/g, ""));
    if (!m) return { min: Number(expr) || 0, max: Number(expr) || 0 };
    var count = m[1] ? Number(m[1]) : 1;
    var sides = Number(m[2]);
    var bonus = m[3] ? Number(m[3]) : 0;
    return { min: Math.max(1, count + bonus), max: count * sides + bonus };
  }

  function rollDamage(expr, label) {
    if (!state.manualRolls) return rollDice(expr);
    var range = diceRange(expr);
    return needRoll(range.max, label, range.min);
  }

  /* --- Базовые помощники ------------------------------------------------ */

  /* Детерминированный ГПСЧ: сид лежит в состоянии, поэтому откат к
     ручному броску повторяет те же автоматические броски монстров. */
  function nextRandom() {
    if (!state || typeof state.seed !== "number") {
      if (state) state.seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
      return Math.random();
    }
    var x = state.seed >>> 0;
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    state.seed = x;
    return (x >>> 0) / 4294967296;
  }

  function d(n) { return Math.floor(nextRandom() * n) + 1; }  function pick(pair) { if (!pair) return ""; return pair[state.lang] || pair.ru || ""; }
  function t(key) { return D.UI[state.lang][key]; }
  function fmt() {
    var args = Array.prototype.slice.call(arguments, 1), i = 0;
    return String(arguments[0]).replace(/%d|%s/g, function () { return String(args[i++]); });
  }
  function rollDice(expr) {
    var m = /^(\d*)d(\d+)([+-]\d+)?$/.exec(String(expr).replace(/\s/g, ""));
    if (!m) return Number(expr) || 0;
    var count = m[1] ? Number(m[1]) : 1;
    var sides = Number(m[2]);
    var bonus = m[3] ? Number(m[3]) : 0;
    var total = 0;
    for (var i = 0; i < count; i++) total += d(sides);
    return total + bonus;
  }
  function notify() { listeners.forEach(function (fn) { fn(state); }); }
  function onChange(fn) { listeners.push(fn); }

  /* --- Доступ к правилам ------------------------------------------------ */

  function race(id) { return R.RACES.filter(function (r) { return r.id === id; })[0]; }
  function klass(id) { return R.CLASSES.filter(function (c) { return c.id === id; })[0]; }
  function monsterDef(id) { return R.MONSTERS[id]; }
  function room(id) { return D.ROOMS[id]; }
  function itemDef(id) { return D.ITEMS[id]; }

  function levelLimit(classId) {
    var c = klass(classId);
    return (c && c.maxLevel) || 14;
  }

  /* --- Производные значения -------------------------------------------- */

  function hero() { return state.hero; }

  function weaponHitBonus() {
    var h = hero();
    var bonus = 0;
    if (h.items.sword) bonus += 1;
    return bonus;
  }

  function ac() {
    var h = hero();
    var c = klass(h.classId);
    /* OSE: без брони AC 9, кольчуга 5, пластинчатый доспех 3, щит −1. */
    var base = h.items.armor ? 3 : c.baseAc;
    var value = base
      - R.dexAc(h.abilities.dex)
      - (h.items.shield ? 1 : 0)
      - (h.effects.shield ? 4 : 0)
      - (h.effects.blur ? 2 : 0)
      - (h.effects.protection ? 1 : 0);
    if (h.effects.parry) value -= 2;
    return value;
  }

  /* Бросок, нужный для попадания по AC 0 (таблица OSE). */
  function thac0() {
    var h = hero();
    var c = klass(h.classId);
    var base = R.atLevel(c.attack, h.level);
    return base - R.strHit(h.abilities.str) - weaponHitBonus() - (h.effects.bless ? 1 : 0);
  }

  function saves() {
    var h = hero();
    var c = klass(h.classId);
    var row = R.atLevel(c.saves, h.level);
    var ash = h.vowCounts ? (h.vowCounts.ash || 0) : (h.vows && h.vows.ash ? 1 : 0);
    var out = {};
    ["ppd", "pp", "rsw", "bw", "sp"].forEach(function (k, i) {
      var v = row[i] - (h.items.amulet ? 1 : 0) - (h.effects.protection ? 1 : 0) - ash;
      out[k] = Math.max(2, v);
    });
    return out;
  }

  function slots() {
    var h = hero();
    var c = klass(h.classId);
    if (!c.spells) return [];
    var table = c.slots || R.SPELL_SLOTS[c.spells] || R.SPELL_SLOTS.cleric;
    var row = table[Math.min(h.level, table.length) - 1] || [];
    return row.slice();
  }

  function spellsKnown() {
    var c = klass(hero().classId);
    if (!c.spells) return [];
    return Object.keys(R.SPELLS).map(function (k) { return R.SPELLS[k]; })
      .filter(function (s) { return s.classes.indexOf(c.spells) !== -1; });
  }

  function spellSlotsLeft() {
    var h = hero();
    var total = slots();
    return total.map(function (n, i) { return Math.max(0, n - (h.slotsUsed[i] || 0)); });
  }

  function canCast(spell) {
    var left = spellSlotsLeft();
    return (left[spell.level - 1] || 0) > 0;
  }

  function thiefSkill(id) {
    var h = hero();
    var skill = R.THIEF_SKILLS.filter(function (s) { return s.id === id; })[0];
    if (!skill) return 0;
    var c = klass(h.classId);
    if (!c.abilities || c.abilities.indexOf("thiefSkills") === -1) return 0;
    return Math.min(95, skill.base + skill.step * (h.level - 1));
  }

  function xpNext() {
    var h = hero();
    var table = klass(h.classId).xp;
    if (h.level >= table.length) return null;
    return table[h.level];
  }

  /* kind — тип записи для оформления журнала: room, fight, system, event.
     Лог остаётся массивом строк, типы лежат рядом, чтобы старые сейвы читались. */
  function say(text, kind) {
    state.log.push(text);
    if (!state.logKinds) state.logKinds = [];
    state.logKinds.push(kind || "");
    state.logVersion = (state.logVersion || 0) + 1;
    if (state.log.length > MAX_LOG) {
      var extra = state.log.length - MAX_LOG;
      state.log.splice(0, extra);
      state.logKinds.splice(0, extra);
    }
  }

  function playing() { return state && state.phase === "play" && !state.over; }
  function currentRoom() { return room(hero().location); }
  function monsterHere() {
    var r = currentRoom();
    return r.monster ? monsterDef(r.monster) : null;
  }
  function monsterHp(id) { return state.monsterHp[id] || 0; }
  function monsterAlive() {
    var m = monsterHere();
    return !!m && monsterHp(hero().location) > 0;
  }
  function monsterStatus() {
    var id = hero().location;
    if (!state.monsterStatus[id]) state.monsterStatus[id] = { sleep: 0, held: 0, stun: 0, daze: 0, moraleChecked: false };
    return state.monsterStatus[id];
  }

  /* --- Создание героя --------------------------------------------------- */

  function rollAbilities() {
    var out = {};
    R.ABILITY_ORDER.forEach(function (key) {
      var rolls = [d(6), d(6), d(6), d(6)].sort(function (a, b) { return a - b; });
      out[key] = rolls[1] + rolls[2] + rolls[3];
    });
    return out;
  }

  function applyRacialMods(abilities, raceId) {
    var mods = race(raceId).mods || {};
    var out = {};
    R.ABILITY_ORDER.forEach(function (key) {
      out[key] = Math.max(3, Math.min(19, abilities[key] + (mods[key] || 0)));
    });
    return out;
  }

  function newHero(raceId, classId, abilities, name) {
    var c = klass(classId);
    var scores = applyRacialMods(abilities, c.raceId || raceId);
    /* Соло-игра: герой начинает третьим уровнем. Первый уровень в одиночку
       против подземелья не выживает — это честно по правилам, но не играбельно. */
    var level = 3;
    /* Хрупким классам добавляем по 2 HP за уровень: в одиночку d4 не тянет. */
    var frail = c.hd <= 4 ? 2 : 0;
    var hp = Math.max(1, c.hd + R.conHp(scores.con) + frail);
    for (var i = 1; i < level; i++) {
      hp += Math.max(1, d(c.hd) + R.conHp(scores.con) + frail);
    }
    hp += 4;
    return {
      name: name || D.UI[state.lang].namePlaceholder,
      raceId: c.raceId || raceId,
      classId: classId,
      level: level,
      xp: c.xp[level - 1] || 0,
      hp: hp,
      maxHp: hp,
      abilities: scores,
      gold: 0,
      potions: 3,
      items: { sword: false, armor: false, shield: false, amulet: false },
      slotsUsed: [0, 0, 0, 0, 0],
      layUsed: false,
      effects: {},
      hidden: false,
      paralysed: 0,
      diseased: false,
      turn: 0,
      kills: 0,
      seals: 0,
      vows: { bone: false, ash: false, ember: false },
      vowCounts: { bone: 0, ash: 0, ember: 0 },
      vowHit: 0,
      namesFound: { ascetic: false, singer: false, gardener: false },
      location: "village",
      dead: false
    };
  }

  function begin(config) {
    if (!config || !config.classId) return false;
    var c = klass(config.classId);
    if (!c) return false;
    var raceId = c.raceId || config.raceId || "human";
    if (!config.abilities) return false;
    state.phase = "play";
    state.over = null;
    state.hero = newHero(raceId, config.classId, config.abilities, config.name);
    state.hero.presetId = config.presetId || null;
    state.mapKnown = false;
    state.light = 16;
    state.ash = 0;
    state.peril = 0;
    state.darkSaid = false;
    state.lightWarn6 = false;
    state.lightWarn3 = false;
    state.nearDeathSaid = false;
    state.torchTurns = 0;
    state.deadline = 60;
    state.combatHintShown = false;
    state.variants = {};
    state.chosen = {};
    state.factions = { court: 0, rebels: 0, hunters: 0, servants: 0 };
    state.ending = null;
    state.twistsSeen = {};
    state.lastTwistTurn = null;
    state.libraryNote = false;
    state.deathCause = null;
    state.visited = ["village"];
    state.visitedBefore = { village: true };
    state.monsterHp = {};
    Object.keys(D.ROOMS).forEach(function (id) {
      var r = D.ROOMS[id];
      if (r.monster) state.monsterHp[id] = monsterDef(r.monster).hp;
    });
    state.loot = [];
    state.found = [];
    state.monsterStatus = {};
    state.log = [];
    say(fmt(D.UI[state.lang].introLine, hero().name, pick(c.name)));
    say(D.UI[state.lang].introLine2);
    var rumors = (D.UI[state.lang] && D.UI[state.lang].rumors) || [];
    if (rumors.length) say(rumors[d(rumors.length) - 1]);
    if (room(state.hero.location).desc) describeRoom(room(state.hero.location));
    var startExtra = roomExtra(state.hero.location, true);
    if (startExtra) say(pick(startExtra), "room");
    logChoices(state.hero.location);
    notify();
    save(true);
    return true;
  }

  function start(lang) {
    state = {
      lang: lang || storedLang(),
      phase: "menu",
      over: null,
      hero: null,
      visited: [],
      monsterHp: {},
      monsterStatus: {},
      loot: [],
      found: [],
      mapKnown: false,
      log: [],
      logKinds: [],
      logVersion: 0,
      deadline: 60,
      variants: {},
      seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0,
      manualRolls: false,
      verbose: false,
      pending: null,
      pendingVow: null,
      chosen: {},
      factions: { court: 0, rebels: 0, hunters: 0, servants: 0 },
      ending: null,
      twistsSeen: {},
      lastTwistTurn: null,
      libraryNote: false,
      ash: 0,
      light: 16,
      peril: 0,
      darkSaid: false,
      lightWarn6: false,
      lightWarn3: false,
      nearDeathSaid: false,
      menu: { classId: "fighter", abilities: null }
    };
    notify();
  }

  function toMenu() {
    var lang = state ? state.lang : "ru";
    start(lang);
  }

  function restart() {
    if (!state) return;
    start(state.lang);
  }

  function toggleLang() {
    if (!state) return;
    state.lang = state.lang === "ru" ? "en" : "ru";
    storeLang(state.lang);
    if (state.hero) {
      if (state.hero.name === "Безымянный" || state.hero.name === "Nameless") {
        state.hero.name = state.lang === "ru" ? "Безымянный" : "Nameless";
      }
      say(state.lang === "ru" ? "Язык: русский." : "Language: English.");
    }
    notify();
  }

  /* --- Опыт и уровни ---------------------------------------------------- */

  function gainXp(amount) {
    if (!amount || amount <= 0) return;
    var h = hero();
    var c = klass(h.classId);
    /* Бонус опыта за главную характеристику (OSE: +5% / +10%). */
    amount = Math.round(amount * (1 + R.xpBonus(c.prime, h.abilities)));
    h.xp += amount;
    var table = c.xp;
    var limit = levelLimit(h.classId);
    while (h.level < table.length && h.level < limit && h.xp >= table[h.level]) {
      h.level += 1;
      var frail = c.hd <= 4 ? 2 : 0;
      var gained = Math.max(1, d(c.hd) + R.conHp(h.abilities.con) + frail);
      h.maxHp += gained;
      h.hp += gained;
      say(fmt(t("levelUp"), h.level, gained));
    }
    if (h.level >= limit && h.level < table.length && h.xp >= table[h.level]) {
      if (!state.limitWarned) { say(t("levelLimit")); state.limitWarned = true; }
    }
  }

  function gainGold(amount) {
    if (!amount) return;
    hero().gold += amount;
    say(fmt(t("foundGold"), amount));
    gainXp(amount);
  }

  /* --- Предметы --------------------------------------------------------- */

  function applyItems(items) {
    var h = hero();
    (items || []).forEach(function (entry) {
      var def = itemDef(entry.type);
      if (entry.type === "potion") {
        h.potions += entry.n;
        say(fmt(t("foundPotion"), entry.n));
      } else if (entry.type === "torch") {
        state.light = Math.min(24, (state.light || 0) + 6 * entry.n);
        say(fmt(t("foundTorch"), 6 * entry.n));
      } else if (entry.type === "gold") {
        gainGold(entry.n);
      } else if (entry.type === "sword" && !h.items.sword) {
        h.items.sword = true;
        say(t("foundSword"));
      } else if (entry.type === "armor" && !h.items.armor) {
        h.items.armor = true;
        say(t("foundArmor"));
      } else if (entry.type === "shield" && !h.items.shield) {
        h.items.shield = true;
        say(t("foundShield"));
      } else if (entry.type === "amulet" && !h.items.amulet) {
        h.items.amulet = true;
        say(t("foundAmulet"));
      } else if (def && def.type === "gold") {
        gainGold(entry.n);
      }
    });
  }

  /* --- Бой -------------------------------------------------------------- */

  function saveThrow(category) {
    var need = saves()[category];
    var roll = needRoll(20, fmt(t("rollSaveNeed"), t("saveNames")[category], need));
    var ok = roll >= need;
    say(fmt(ok ? t("saveMade") : t("saveFailed"), roll));
    return ok;
  }
  function levelDrain() {
    var h = hero();
    var st = monsterStatus();
    /* Один уровень за бой и не ниже третьего: иначе соло-партия рассыпается. */
    if (st.drained || h.level <= 3) {
      st.drained = true;
      h.hp = Math.max(1, h.hp - 3);
      say(t("drainedSoft"));
      return;
    }
    st.drained = true;
    h.level -= 1;
    h.maxHp = Math.max(1, h.maxHp - 3);
    h.hp = Math.min(h.hp, h.maxHp);
    say(t("drained"));
  }

  function die() {
    state.over = "dead";
    state.phase = "end";
    if (!state.deathCause) state.deathCause = { name: null, room: state.hero ? state.hero.location : null };
    say(t("youDie"));
  }

  function monsterAttack() {
    var h = hero();
    var m = monsterHere();
    if (!m) return;
    var st = monsterStatus();

    if (st.sleep > 0) { st.sleep -= 1; say(fmt(t("asleepSkip"), pick(m.name))); return; }
    if (st.held > 0) { st.held -= 1; say(fmt(t("heldSkip"), pick(m.name))); return; }
    if (st.stun > 0) { st.stun -= 1; say(fmt(t("stunned"), pick(m.name))); return; }
    if (st.daze > 0) { st.daze -= 1; say(fmt(t("dazed"), pick(m.name))); return; }

    if (h.effects.images > 0) {
      h.effects.images -= 1;
      say(fmt(t("imagesDodge"), pick(m.name)), "fight");
      return;
    }

    if (m.special === "petrify" && h.turn % 2 === 0) {
      if (saveThrow("rsw")) {
        h.petrifying = false;
      } else if (h.petrifying) {
        say(t("petrified")); h.hp = 0; die(); return;
      } else {
        h.petrifying = true;
        say(t("petrifying"));
        return;
      }
    }
    if (m.special === "regeneration" && monsterHp(h.location) < m.hp) {
      var regen = Math.min(3, m.hp - monsterHp(h.location));
      state.monsterHp[h.location] += regen;
      say(fmt(t("regenerated"), pick(m.name), regen));
    }
    /* Телеграф: сильный враг тратит ход на замах, следующий удар — тяжелее.
       У игрока появляется окно на защиту, факел или отступление. */
    var hd = parseFloat(String(m.hd)) || 1;
    if (m.boss || hd >= 4) {
      if (st.windup) {
        st.windup = 0;
      } else if (d(6) <= 2) {
        st.windup = 1;
        say(fmt(t("windupTell"), pick(m.name)), "fight");
        return;
      }
    }

    if (m.spells && h.turn % 3 === 2) {
      var blast = rollDice("1d6+1");
      var half = saveThrow("sp");
      var dmgBlast = half ? Math.ceil(blast / 2) : blast;
      h.hp -= dmgBlast;
      state.deathCause = { name: pick(m.name), room: h.location, dmg: dmgBlast };
      say(fmt(t("enemyHit"), pick(m.name), dmgBlast, Math.max(0, h.hp)), "fight");
      if (h.hp <= 0) { die(); return; }
      return;
    }

    var attacks = m.attacks || ["1d4"];
    attacks.forEach(function (dice) {
      if (state.over) return;
      var roll = d(20);
      var attAc = ac();
      var need = m.thac0 - attAc;
      var hit = roll === 20 || (roll !== 1 && roll >= need);
      if (!hit) { say(fmt(t("enemyMiss"), pick(m.name)), "fight"); return; }

      var dmg = rollDice(dice);
      if (st.windup) { dmg = Math.ceil(dmg * 1.5); }
      h.hp -= dmg;
      state.deathCause = { name: pick(m.name), room: h.location, dmg: dmg };
      say(fmt(t("enemyHit"), pick(m.name), dmg, Math.max(0, h.hp)), "fight");
      if (h.hp <= 0) { die(); return; }
      if (!state.over && h.hp <= h.maxHp / 4 && !state.nearDeathSaid) {
        state.nearDeathSaid = true;
        say(t("nearDeath"), "event");
      }
      if (m.special === "paralysis" && !state.over && d(6) <= 3) {
        if (!saveThrow("rsw")) {
          h.paralysed = 1;
          say(t("paralysed"));
        }
      }
      if (m.special === "drain" && !state.over) {
        if (!saveThrow("ppd")) levelDrain();
        else h.hp = Math.max(1, h.hp);
        var heal = Math.min(4, m.hp - monsterHp(h.location));
        if (heal > 0) state.monsterHp[h.location] += heal;
      }
      if (m.special === "disease" && !state.over) {
        if (!saveThrow("ppd")) { h.diseased = true; say(fmt(t("diseased"), 1)); h.hp -= 1; }
      }
      if (m.special === "mummyRot" && !state.over) {
        if (!saveThrow("ppd")) { h.diseased = true; say(fmt(t("diseased"), 2)); h.hp -= 2; }
      }
    });
    if (h.hp <= 0 && !state.over) die();
    h.effects.parry = false;
  }

  var ASH_STEP = 10;

  /* Луна — часы Дома. Каждый ход она поднимается; на порогах — омен и беда. */
  function addAsh(n) {
    state.ash = (state.ash || 0) + n;
    var step = Math.floor(state.ash / ASH_STEP);
    if (step > (state.peril || 0)) {
      state.peril = Math.min(step, 5);
      var omens = (D.UI[state.lang] && D.UI[state.lang].ashOmens) || [];
      if (omens.length) say(pick(omens[Math.min(state.peril - 1, omens.length - 1)]));
    }
  }

  function runHappening() {
    var list = (D.UI[state.lang] && D.UI[state.lang].happenings) || [];
    if (!list.length) return;
    var ev = list[d(list.length) - 1];
    say(ev.text);
    if (ev.light) state.light = Math.max(0, (state.light || 0) + ev.light);
    if (ev.ash) addAsh(ev.ash);
    if (ev.gold) gainGold(ev.gold);
    if (ev.xp) gainXp(ev.xp);
    if (ev.hp) {
      var hh = hero();
      hh.hp = Math.max(1, hh.hp + ev.hp);
    }
  }

  /* Ход: время идёт, свет горит. */
  function tick() {
    var h = hero();
    h.turn = (h.turn || 0) + 1;
    if (state.deadline) {
      var left = state.deadline - h.turn;
      if (left === 10) say(t("dawnWarn10"));
      if (left === 5) say(t("dawnWarn5"));
      if (left <= 0 && playing()) {
        state.over = "dawn";
        state.phase = "end";
        state.deathCause = { name: null, room: h.location, dawn: true };
        say(t("dawnLine"));
        notify();
        return;
      }
    }
    if (state.torchTurns > 0) state.torchTurns -= 1;
    addAsh(1);
    if ((state.light || 0) > 0) {
      state.light -= 1;
      if (state.light <= 6 && !state.lightWarn6) {
        state.lightWarn6 = true;
        say(t("lightLow"));
      }
      if (state.light <= 3 && !state.lightWarn3) {
        state.lightWarn3 = true;
        say(t("lightLower"));
      }
      if (state.light === 0 && !state.darkSaid) {
        state.darkSaid = true;
        say(t("lightOut"));
      }
    }
    if (d(6) === 1) runHappening();
    if (h.turn === 1) say(t("pro1"));
    if (h.turn === 2) say(t("pro2"));
    if (h.turn === 3) say(t("pro3"));
  }

  function addFaction(key, amount) {
    if (!state.factions || typeof state.factions[key] !== "number") return;
    state.factions[key] = Math.max(0, Math.min(6, state.factions[key] + (amount || 1)));
    say(t("factionNote_" + key));
  }

  function vowEnding(h) {
    var c = (h && h.vowCounts) || {};
    var best = null;
    var bestVal = 1;
    var tie = false;
    ["bone", "ash", "ember"].forEach(function (k) {
      var v = c[k] || 0;
      if (v > bestVal) { best = k; bestVal = v; tie = false; }
      else if (v === bestVal && v > 0) { tie = true; }
    });
    if (!best || tie || bestVal < 2) return null;
    return "vow" + best.charAt(0).toUpperCase() + best.slice(1);
  }

  function endingKey() {
    /* Обеты решают финал: два и более одинаковых обета задают концовку.
       Ничья (по одному обету) отдаёт выбор фракциям. */
    if (namesAll()) return "names";
    var vow = vowEnding(state.hero);
    if (vow) return vow;
    var f = state.factions || {};
    var best = "keeper";
    var bestVal = 2;
    ["hunters", "rebels", "servants"].forEach(function (k) {
      if ((f[k] || 0) > bestVal) { bestVal = f[k]; best = k; }
    });
    if (best === "hunters") return "burn";
    if (best === "rebels") return "throne";
    if (best === "servants") return "freedom";
    return "keeper";
  }

  function awardSeal() {
    var r = currentRoom();
    if (!r.seal) return;
    if (state.pendingVow) return;
    /* Печать не считается сама: сперва игрок выбирает обет. */
    state.pendingVow = { seal: r.seal };
    var nm = R.SEALS[r.seal] ? pick(R.SEALS[r.seal]) : r.seal;
    say(fmt(t("spReward"), nm));
    say(t("vowPrompt"));
  }

  function slay() {
    var h = hero();
    var m = monsterHere();
    if (!m) return;
    var r = currentRoom();
    state.monsterHp[h.location] = 0;
    state.monsterStatus[h.location] = { sleep: 0, held: 0, stun: 0, daze: 0, moraleChecked: true };
    h.kills += 1;
    if (!state.combatHintShown) { state.combatHintShown = true; say(t("combatHint")); }
    say(fmt(t("slainLine"), pick(m.name)), "fight");
    gainGold(2 + Math.floor((m.xp || 0) / 5));
    awardSeal();
    gainXp(m.xp || 0);
    if (r.boss) {
      state.over = "won";
      state.phase = "end";
      state.ending = endingKey();
      var taken = ["bone", "ash", "ember"].filter(function (v) { return h.vows && h.vows[v]; });
      if (taken.length) {
        say(fmt(t("winVows"), taken.map(function (v) {
          var n = (h.vowCounts && h.vowCounts[v]) || 1;
          return t(v === "bone" ? "vowBone" : v === "ash" ? "vowAsh" : "vowEmber") + (n > 1 ? " \u00d7" + n : "");
        }).join(", ")));
      }
      say(t("winText"));
    } else if (r.after) {
      say(pick(r.after));
    }
    logChoices(h.location);
    h.effects = {};
  }

  function checkMorale() {
    var m = monsterHere();
    if (!m) return false;
    var st = monsterStatus();
    var hp = monsterHp(hero().location);
    if (st.moraleChecked || hp <= 0) return false;
    if (hp > m.hp / 2) return false;
    st.moraleChecked = true;
    var roll = d(6) + d(6);
    if (roll > (m.morale || 9)) {
      state.monsterHp[hero().location] = 0;
      say(fmt(t("monsterFlees"), pick(m.name)));
      awardSeal();
      gainXp(Math.floor((m.xp || 0) / 2));
      logChoices(hero().location);
      return true;
    }
    return false;
  }

  function playerStrike(opts) {
    opts = opts || {};
    var h = hero();
    var m = monsterHere();
    if (!m) return;
    /* OSE: воин бьёт дважды с 4-го уровня. */
    var strikes = (h.classId === "fighter" && h.level >= 4) ? 2 : 1;
    for (var s = 0; s < strikes; s++) {
      if (!monsterHere() || monsterHp(h.location) <= 0) return true;
      if (!singleStrike(opts)) return false;
    }
    return true;
  }

  function singleStrike(opts) {
    var h = hero();
    var m = monsterHere();
    if (!m) return false;
    var hidden = h.hidden;
    var bonusToHit = (hidden ? 4 : 0) + (h.effects.bless ? 1 : 0) - (h.diseased ? 1 : 0)
      + (h.vowHit || 0) - ((state.light || 0) <= 0 ? 2 : 0);
    var need = thac0() - m.ac - bonusToHit;
    var roll = needRoll(20, fmt(t("rollAttackNeed"), need));
    var hit = roll === 20 || (roll !== 1 && roll >= need);
    if (hidden) h.hidden = false;
    if (!hit) {
      say(fmt(t("yourMiss"), roll, need), "fight");
      if (opts.spellBonus) { /* no-op */ }
      return false;
    }
    var dice = opts.dice || klass(h.classId).weapon;
    var dmg = rollDamage(dice, t("rollDamage")) + R.strDmg(h.abilities.str) + weaponHitBonus() + (h.vowHit || 0);
    if (hidden && (klass(h.classId).abilities || []).indexOf("backstab") !== -1) {
      dmg *= 2;
      say(t("backstab"));
    }
    if (m.magicToHit && !h.items.sword) {
      say(t("magicToHit"));
      return false;
    }
    if (m.weakness === "blunt" && opts.blunt) { dmg += 2; say(t("weakBlunt")); }
    if (m.weakness === "light" && (state.light || 0) >= 6) { dmg += 2; say(t("weakLight")); }
    if (m.weakness === "fire" && (state.torchTurns || 0) > 0) { dmg += 3; say(t("weakFire")); }
    if (m.halfFromEdged && !opts.blunt) dmg = Math.max(0, Math.floor(dmg / 2));
    dmg = Math.max(0, dmg);
    state.monsterHp[h.location] = Math.max(0, monsterHp(h.location) - dmg);
    var left = state.monsterHp[h.location];
    say(fmt(roll === 20 ? t("yourCrit") : t("yourHit"), dmg, left), "fight");
    if (left <= 0) slay();
    return true;
  }

  function round(playerAction) {
    var h = hero();
    if (!playing()) return;

    if (h.paralysed > 0) {
      h.paralysed -= 1;
      say(t("paralysed"));
      monsterAttack();
      return;
    }

    var m = monsterHere();
    if (!m || monsterHp(h.location) <= 0) {
      playerAction();
      return;
    }

    var initPlayer = d(6) + (h.raceId === "halfling" ? 1 : 0);
    var initMonster = d(6);
    var monsterFirst = initMonster > initPlayer;

    if (monsterFirst) {
      say(t("initLose"));
      monsterAttack();
      if (state.over) return;
      playerAction();
    } else {
      say(t("initWin"));
      playerAction();
      if (state.over) return;
      if (monsterHp(h.location) > 0) monsterAttack();
    }
    if (state.over) return;
    checkMorale();
    tick();
    if (playing() && !state.pending) maybeTwist("slay");
  }

  /* --- Действия --------------------------------------------------------- */

  var actions = {
    toggleManual: function () {
      state.manualRolls = !state.manualRolls;
      say(state.manualRolls ? t("manualOn") : t("manualOff"));
    },

    examine: function () {
      if (!playing()) return;
      var m = monsterHere();
      if (!m || monsterHp(hero().location) <= 0) { say(t("noEnemy")); return; }
      var w = m.weakness;
      if (!w) { say(fmt(t("enemyNoWeak"), pick(m.name))); return; }
      var name = w === "blunt" ? t("weakNameBlunt") : w === "light" ? t("weakNameLight") : t("weakNameFire");
      say(fmt(t("enemyWeak"), pick(m.name), name));
      notify();
    },

    shop: function () {
      if (!playing()) return;
      say(t("shopIntro"));
      say(t("shopList"));
      notify();
    },

    buy: function (kind) {
      if (!playing()) return;
      var h = hero();
      var prices = { potion: 10, torch: 5, shield: 15, rumor: 6 };
      var price = prices[kind];
      if (!price) { say(t("shopUnknown")); return; }
      if (kind === "shield" && h.items.shield) { say(t("shopHaveShield")); return; }
      if ((h.gold || 0) < price) { say(t("noGold")); return; }
      h.gold -= price;
      var name = kind === "potion" ? t("invPotion2") : kind === "torch" ? t("invTorch2")
        : kind === "shield" ? t("invShield") : t("invRumor");
      if (kind === "potion") h.potions += 1;
      if (kind === "torch") state.light = Math.min(30, (state.light || 0) + 6);
      if (kind === "shield") h.items.shield = true;
      if (kind === "rumor") {
        var rumors = t("shopRumors") || [];
        if (rumors.length) say(rumors[d(rumors.length) - 1], "event");
      }
      say(fmt(t("shopBought"), name));
      notify();
      save(true);
    },

    wait: function () {
      if (!playing()) return;
      tick();
      say(t("youWait"));
      if (playing() && !state.pending) maybeTwist("wait");
    },

    where: function () {
      if (!playing()) return;
      var h = hero();
      say(fmt(t("whereHere"), pick(currentRoom().name)));
      var seen = (state.visited || []).map(function (id) {
        return D.ROOMS[id] ? pick(D.ROOMS[id].name) : id;
      });
      if (seen.length) say(fmt(t("whereSeen"), seen.join(", ")));
      var fresh = roomExits(h.location).filter(function (e) {
        return !state.visitedBefore || !state.visitedBefore[e.to];
      }).map(function (e) {
        var dir = R.DIRS.filter(function (x) { return x.id === e.dir; })[0];
        return (dir ? pick(dir) : e.dir) + " \u2192 " + pick(D.ROOMS[e.to].name);
      });
      if (fresh.length) say(fmt(t("whereNew"), fresh.join("; ")));
      notify();
    },

    goal: function () {
      if (!state || !state.hero) return;
      var h = hero();
      say(fmt(t("goalLine"), h.seals || 0));
      if ((h.seals || 0) >= 3) { say(t("goalDone")); notify(); return; }
      var places = [];
      Object.keys(D.ROOMS).forEach(function (id) {
        var r = D.ROOMS[id];
        if (r.seal && state.visitedBefore && !state.visitedBefore[id]) places.push(pick(r.name));
      });
      if (places.length) say(fmt(t("goalHint"), places.slice(0, 3).join(", ")));
      notify();
    },

    inventory: function () {
      if (!state || !state.hero) return;
      var h = hero();
      var out = [];
      if (h.potions) out.push(fmt(t("invPotion"), h.potions));
      if (h.items) {
        if (h.items.sword) out.push(t("invSword"));
        if (h.items.armor) out.push(t("invArmor"));
        if (h.items.shield) out.push(t("invShield"));
        if (h.items.amulet) out.push(t("invAmulet"));
      }
      out.push(fmt(t("invGold"), h.gold || 0));
      say(t("invTitle") + " " + (out.length ? out.join("; ") : t("invEmpty")));
      notify();
    },

    score: function () {
      if (!state || !state.hero) return;
      var h = hero();
      say(fmt(t("scoreLine"), h.gold || 0, h.kills || 0, h.seals || 0, h.turn || 0));
      notify();
    },

    toggleVerbose: function () {
      if (!state) return;
      state.verbose = state.verbose === false;
      say(state.verbose ? t("briefOff") : t("briefOn"));
      notify();
      save(true);
    },

    roll: function (sides) {
      var n = Number(sides) || 20;
      say(fmt(t("diceRoll"), n, d(n)));
    },

    attack: function () {
      if (!playing()) return;
      if (!monsterAlive()) { say(t("noEnemy")); return; }
      var blunt = hero().classId === "cleric";
      round(function () { playerStrike({ blunt: blunt }); });
    },

    cast: function (spellId) {
      if (!playing()) return;
      var h = hero();
      var spell = R.SPELLS[spellId];
      if (!spell || !canCast(spell)) { say(t("noSlots")); return; }
      var m = monsterHere();
      var needsEnemy = spell.target === "enemy";
      if (needsEnemy && (!m || monsterHp(h.location) <= 0)) { say(t("noEnemy")); return; }
      if (spell.effect === "sleep" && m) {
        var hd = parseFloat(String(m.hd));
        if (hd > 4) { say(t("tooStrong")); return; }
      }
      round(function () { castSpell(spell); });
    },

    flee: function () {
      if (!playing()) return;
      if (state.pendingVow) { say(t("vowFirst")); return; }
      if (!monsterAlive()) { say(t("noEnemy")); return; }
      var h = hero();
      var exits = roomExits(h.location);
      if (!exits.length) { say(t("noEscape")); return; }
      var roll = d(6) + (h.raceId === "halfling" ? 1 : 0);
      if (roll >= 4) {
        var exit = exits[d(exits.length) - 1];
        say(t("fled"));
        enter(exit.to);
      } else {
        say(t("fleeFail"));
        monsterAttack();
        if (!state.over) tick();
      }
    },

    throwTorch: function () {
      if (!playing()) return;
      if (!monsterAlive()) { say(t("noEnemy")); return; }
      if ((state.light || 0) < 4) { say(t("noTorch")); return; }
      round(function () {
        state.light = Math.max(0, (state.light || 0) - 4);
        say(t("torchThrown"));
        monsterStatus().daze = 2;
        state.torchTurns = 2;
        say(fmt(t("dazed"), pick(monsterHere().name)));
      });
    },

    parry: function () {
      if (!playing()) return;
      var h = hero();
      h.effects.parry = true;
      round(function () { say(t("parry")); });
    },

    drink: function () {
      if (!playing()) return;
      var h = hero();
      if (h.potions <= 0) { say(t("noPotion")); return; }
      if (h.hp >= h.maxHp) { say(t("fullHp")); return; }
      round(function () {
        h.potions -= 1;
        var heal = Math.min(rollDamage("2d4+2", t("rollHeal")), h.maxHp - h.hp);
        h.hp += heal;
        say(fmt(t("drank"), heal), "system");
      });
    },

    pickup: function () {
      if (!playing()) return;
      var h = hero();
      var r = currentRoom();
      if (state.loot.indexOf(h.location) !== -1) { say(t("empty")); return; }
      if (!r.items || !r.items.length) { say(t("nothingToTake")); return; }
      applyItems(r.items);
      state.loot.push(h.location);
      tick();
    },

    search: function () {
      if (!playing()) return;
      var h = hero();
      var r = currentRoom();
      if ((state.light || 0) <= 0) { say(t("searchDark")); return; }
      if (state.found.indexOf(h.location) !== -1) { say(t("searchNothing")); return; }
      var stash = r.stash;
      var passages = r.secretExits ? Object.keys(r.secretExits) : [];
      var trapSkill = thiefSkill("traps");
      if (!stash && !passages.length) {
        state.found.push(h.location);
        if (trapSkill && d(100) <= trapSkill) {
          gainGold(d(6) + 1);
          say(t("trapFound"), "system");
        } else {
          say(t("searchNothing"), "system");
        }
        tick();
        return;
      }
      state.found.push(h.location);
      if (stash) { say(t("searchFound"), "system"); applyItems(stash); }
      passages.forEach(function (dir) {
        var dname = R.DIRS ? R.DIRS.filter(function (x) { return x.id === dir; })[0] : null;
        say(fmt(t("searchPass"), dname ? pick(dname) : dir));
      });
      tick();
    },

    rest: function () {
      if (!playing()) return;
      var h = hero();
      if (monsterAlive()) { say(t("restBlocked")); return; }
      var healBase = Math.max(2, Math.ceil(h.maxHp / 3));
      if ((state.peril || 0) >= 2) healBase = Math.ceil(healBase / 2);
      var heal = Math.min(healBase, h.maxHp - h.hp);
      h.hp += heal;
      state.light = Math.min(30, (state.light || 0) + 4);
      h.slotsUsed = [0, 0, 0, 0, 0];
      h.layUsed = false;
      h.diseased = false;
      h.paralysed = 0;
      h.effects = {};
      tick();
      /* Отдых — это время: луна поднимается быстрее, и что-то может пробудиться. */
      addAsh(4);
      if (d(6) === 1) { state.peril = Math.min(5, (state.peril || 0) + 1); say(t("restRoused")); }
      say(t("restDone"), "system");
      if (heal > 0) say(fmt(t("restHeal"), heal), "system");
      if (playing() && !state.pending) maybeTwist("rest");
    },

    turn: function () {
      if (!playing()) return;
      var h = hero();
      if ((klass(h.classId).abilities || []).indexOf("turnUndead") === -1) { say(t("turnNone")); return; }
      var m = monsterHere();
      if (!m || monsterHp(h.location) <= 0 || !m.undead) { say(t("turnNone")); return; }
      if (m.boss) { say(t("turnBoss")); return; }
      /* OSE: 2d6 против таблицы изгнания. Упрощённо: 7 + 2 за каждую HD
         нежити сверх первой минус 2 за каждый уровень клирика сверх первого. */
      var hd = Math.max(1, Math.floor(parseFloat(String(m.hd)) || 1));
      var need = 7 + 2 * (hd - 1) - 2 * (h.level - 1);
      if (need <= 2) { say(t("turnSuccess")); state.monsterHp[h.location] = 0; awardSeal(); gainXp(Math.floor((m.xp || 0) / 2)); logChoices(h.location); tick(); return; }
      if (need > 12) { say(t("turnFail")); tick(); return; }
      var roll = needRoll(6, t("turnBtn"));
      var extra = needRoll(6, t("turnBtn"));
      if (roll + extra >= need) {
        state.monsterHp[h.location] = 0;
        say(t("turnSuccess"));
        awardSeal();
        gainXp(Math.floor((m.xp || 0) / 2));
        logChoices(h.location);
      } else {
        say(t("turnFail"));
      }
      tick();
    },

    hide: function () {
      if (!playing()) return;
      var h = hero();
      var chance = thiefSkill("hide");
      if (!chance) { say(t("hideFail")); return; }
      var ok = d(100) <= chance;
      h.hidden = ok;
      say(ok ? t("hidden") : t("hideFail"));
      if (!ok) { monsterAttack(); tick(); }
    },

    lay: function () {
      if (!playing()) return;
      var h = hero();
      if ((klass(h.classId).abilities || []).indexOf("layOnHands") === -1) return;
      if (h.layUsed) { say(t("notEnough")); return; }
      var heal = Math.min(2 * h.level, h.maxHp - h.hp);
      h.hp += heal;
      h.layUsed = true;
      say(fmt(t("layHeal"), heal));
      tick();
    },

    offering: function () {
      if (!playing()) return;
      var h = hero();
      var r = currentRoom();
      if (!r.altar) { say(t("noAltar")); return; }
      if (h.gold < 10) { say(fmt(t("needGold"), 10)); return; }
      h.gold -= 10;
      h.maxHp += 1;
      h.hp += 1;
      tick();
      say(t("offered"));
    },

    choose: function (id) {
      if (!playing()) return;
      var h = hero();
      var r = currentRoom();
      if (!r.choices || !r.choices.length) return;
      if (monsterAlive()) return;
      state.chosen = state.chosen || {};
      if (state.chosen[h.location]) { say(t("choiceDone")); return; }
      var ch = r.choices.filter(function (c) { return c.id === id; })[0];
      if (!ch) return;
      state.chosen[h.location] = id;
      if (ch.roll) {
        var sides = ch.roll.sides || 6;
        say(ch.roll.ask ? pick(ch.roll.ask) : fmt(t("fateAsk"), sides), "twist");
        state.pending = {
          kind: "choice",
          room: h.location,
          choice: id,
          sides: sides,
          min: 1,
          label: pick(ch.roll.label || ch.label)
        };
        return;
      }
      applyEffect(ch.effect);
      say(pick(ch.outcome));
      tick();
      if (playing() && !state.pending) maybeTwist("choose");
    },

    vow: function (which) {
      if (!playing() || !state.pendingVow) return;
      if (["bone", "ash", "ember"].indexOf(which) === -1) return;
      var h = hero();
      if (!h.vowCounts) h.vowCounts = { bone: 0, ash: 0, ember: 0 };
      h.vows[which] = true;
      h.vowCounts[which] = (h.vowCounts[which] || 0) + 1;
      h.seals = (h.seals || 0) + 1;
      if (which === "bone") { h.maxHp += 2; h.hp += 2; }
      if (which === "ember") { h.vowHit = h.vowCounts.ember; }
      state.pendingVow = null;
      say(fmt(t("vowMade"), t(which === "bone" ? "vowBone" : which === "ash" ? "vowAsh" : "vowEmber")));
      say(t(which === "bone" ? "vowGainBone" : which === "ash" ? "vowGainAsh" : "vowGainEmber"));
      if (h.seals === 1) say(t("sealFirst"), "event");
      else if (h.seals === 2) say(t("sealSecond"), "event");
      else if (h.seals === 3) say(t("sealThird"), "event");
      tick();
      if (playing() && !state.pending) maybeTwist("seal");
    },

    names: function () {
      if (!state || !state.hero) return;
      var h = hero();
      var found = [];
      ["ascetic", "singer", "gardener"].forEach(function (k) {
        if (h.namesFound && h.namesFound[k]) found.push(pick(D.NAMES[k]));
      });
      if (!found.length) {
        say(t("namesNone"));
        say(t("namesHint"));
      } else {
        say(fmt(t("namesLine"), found.join(", ")));
        if (namesAll()) say(t("namesAll"));
        else say(t("namesHint"));
      }
      notify();
    },

    move: function (dir) {
      if (!playing()) return;
      if (state.pendingVow) { say(t("vowFirst")); return; }
      var h = hero();
      var exits = roomExits(h.location);
      var dest = null;
      exits.forEach(function (e) { if (e.dir === dir) dest = e.to; });
      if (!dest) { say(t("noWay")); return; }
      /* Боевой режим: из комнаты с живым врагом выйти нельзя — только бой
         или отступление отдельным действием. */
      if (monsterAlive() && monsterHp(h.location) > 0) {
        say(fmt(t("exitBlockedFoe"), pick(monsterHere().name)), "foe");
        return;
      }
      var req = room(dest).sealsRequired;
      if (req && (h.seals || 0) < req) { say(fmt(t("sealed"), h.seals || 0)); return; }
      enter(dest);
    }
  };

  function castSpell(spell) {
    var h = hero();
    var m = monsterHere();
    h.slotsUsed[spell.level - 1] = (h.slotsUsed[spell.level - 1] || 0) + 1;
    switch (spell.effect) {
      case "heal": {
        var heal = Math.min(rollDamage(spell.dice, t("rollHeal")), h.maxHp - h.hp);
        h.hp += heal;
        say(fmt(t("drank"), heal));
        break;
      }
      case "bless":
        h.effects.bless = true;
        say(t("blessed"));
        break;
      case "protection":
        h.effects.protection = true;
        say(t("protected"));
        break;
      case "shield":
        h.effects.shield = true;
        say(t("shielded"));
        break;
      case "blur":
        h.effects.blur = true;
        say(t("blurred"));
        break;
      case "images":
        h.effects.images = 2;
        say(t("images"));
        break;
      case "hold": {
        if (saveThrow(spell.save || "sp")) break;
        monsterStatus().held = spell.rounds || 3;
        say(fmt(t("held"), pick(m.name)));
        break;
      }
      case "sleep": {
        monsterStatus().sleep = 3;
        say(fmt(t("asleep"), pick(m.name)));
        break;
      }
      case "stun":
        monsterStatus().stun = 1;
        say(fmt(t("stunned"), pick(m.name)));
        break;
      case "daze":
        monsterStatus().daze = 1;
        say(fmt(t("dazed"), pick(m.name)));
        break;
      case "autoDamage": {
        var shots = spell.id === "magicMissile" ? 1 + Math.floor((h.level - 1) / 2) : 1;
        var dmg = 0;
        for (var i = 0; i < shots; i++) dmg += rollDamage(spell.dice, t("rollSpellDamage"));
        var left = Math.max(0, monsterHp(h.location) - dmg);
        state.monsterHp[h.location] = left;
        say(fmt(t("spellDamage"), pick(spell.name), dmg, left));
        if (left <= 0) slay();
        break;
      }
      case "hammer": {
        var hdmg = rollDice("1d6+1");
        var hleft = Math.max(0, monsterHp(h.location) - hdmg);
        state.monsterHp[h.location] = hleft;
        say(fmt(t("spellDamage"), pick(spell.name), hdmg, hleft));
        if (hleft <= 0) slay();
        break;
      }
      default:
        break;
    }
  }

  function roomExits(id) {
    var r = room(id);
    var out = [];
    R.DIRS.forEach(function (dir) {
      if (r.exits && r.exits[dir.id]) out.push({ dir: dir.id, to: r.exits[dir.id] });
    });
    if (r.secretExits && state.found.indexOf(id) !== -1) {
      Object.keys(r.secretExits).forEach(function (dir) {
        out.push({ dir: dir, to: r.secretExits[dir], secret: true });
      });
    }
    return out;
  }

  function roomExtra(id, fixed) {
    state.variants = state.variants || {};
    if (state.variants[id] === undefined) state.variants[id] = fixed ? 0 : d(2) - 1;
    var alt = state.variants[id] === 1 && D.EXTRA_ALT && D.EXTRA_ALT[id];
    return alt || (D.EXTRA && D.EXTRA[id]) || null;
  }

  function describeRoom(r) {
    var parts = String(pick(r.desc)).split("\n\n");
    /* Журнал растёт вниз: абзацы идут в естественном порядке. */
    for (var i = 0; i < parts.length; i++) say(parts[i], "room");
  }

  /* Блок «Что вы сделаете?» дублируется в журнал один раз на комнату,
     когда выбор доступен: нет живого врага и вариант ещё не выбран. */
  function logChoices(id) {
    var r = room(id);
    if (!r || !r.choices || !r.choices.length) return;
    if (state.over) return;
    if (state.chosen && state.chosen[id]) return;
    if (r.monster && (state.monsterHp[id] || 0) > 0) return;
    /* Блок уже в журнале — не дублируем; если он вытеснен старыми
       записями, при входе в комнату покажем варианты снова. */
    var first = "[" + 1 + "] " + pick(r.choices[0].label);
    if (state.log.indexOf(first) !== -1) return;
    say(t("choicePrompt"), "choice");
    r.choices.forEach(function (ch, i) {
      say("[" + (i + 1) + "] " + pick(ch.label), "choice");
    });
    say(t("choiceHint"), "choice");
  }

  function namesAll() {
    var nf = (hero() && hero().namesFound) || {};
    return !!(nf.ascetic && nf.singer && nf.gardener);
  }

  function learnName(key) {
    var h = hero();
    if (!h.namesFound) h.namesFound = { ascetic: false, singer: false, gardener: false };
    if (h.namesFound[key]) return;
    h.namesFound[key] = true;
    var nm = D.NAMES && D.NAMES[key] ? pick(D.NAMES[key]) : key;
    say(fmt(t("nameFound"), nm), "event");
    if (namesAll()) say(t("namesAll"), "twist");
  }

  function applyEffect(e) {
    if (!e) return;
    var h = hero();
    if (e.gold) gainGold(e.gold);
    if (e.hp) h.hp = Math.max(1, Math.min(h.maxHp, h.hp + e.hp));
    if (e.maxHp) { h.maxHp += e.maxHp; h.hp = Math.min(h.maxHp, h.hp + e.maxHp); }
    if (e.light) state.light = Math.max(0, Math.min(24, (state.light || 0) + e.light));
    if (e.potions) h.potions += e.potions;
    if (e.ash) addAsh(e.ash);
    if (e.xp) gainXp(e.xp);
    if (e.faction) addFaction(e.faction, e.amount || 1);
    if (e.name) learnName(e.name);
  }

  function twistEligible(tw) {
    if (!tw || !tw.id) return false;
    if (state.twistsSeen && state.twistsSeen[tw.id]) return false;
    var h = hero();
    if (tw.minTurn && (h.turn || 0) < tw.minTurn) return false;
    if (tw.maxTurn && (h.turn || 0) > tw.maxTurn) return false;
    if (typeof tw.minSeals === "number" && (h.seals || 0) < tw.minSeals) return false;
    if (typeof tw.maxSeals === "number" && (h.seals || 0) > tw.maxSeals) return false;
    return true;
  }

  function twistList(trigger) {
    return (D.TWISTS || []).filter(function (tw) {
      if (!twistEligible(tw)) return false;
      var tr = tw.trigger || "any";
      if (tr === "any") return true;
      if (Array.isArray(tr)) return tr.indexOf(trigger) !== -1;
      return tr === trigger;
    });
  }

  function twistOutcome(tw, value) {
    var list = (tw && tw.outcomes) || [];
    for (var i = 0; i < list.length; i++) {
      if (value <= list[i].max) return list[i];
    }
    return list.length ? list[list.length - 1] : null;
  }

  function fireTwist(tw) {
    if (!tw || !playing()) return;
    state.twistsSeen = state.twistsSeen || {};
    state.twistsSeen[tw.id] = true;
    state.lastTwistTurn = hero().turn || 0;
    if (tw.text) say(pick(tw.text), "twist");
    if (tw.sides) {
      var label = tw.label ? pick(tw.label) : t("fateLabel");
      say(fmt(t("fateAsk"), tw.sides), "twist");
      state.pending = { kind: "twist", twist: tw.id, sides: tw.sides, min: 1, label: label };
      return;
    }
    applyEffect(tw.effect);
  }

  /* Поворот срабатывает нечасто: пауза после прошлого и бросок d6 на шанс. */
  function maybeTwist(trigger) {
    if (!playing() || state.pending || state.pendingVow) return;
    if (state.over) return;
    if (monsterAlive()) return;
    var h = hero();
    if ((h.turn || 0) < 2) return;
    var last = typeof state.lastTwistTurn === "number" ? state.lastTwistTurn : 0;
    var since = (h.turn || 0) - last;
    if (since < 4) return;
    var list = twistList(trigger);
    if (!list.length) return;
    var chance = since >= 16 ? 3 : since >= 8 ? 2 : 1;
    if (trigger === "seal") chance = Math.max(chance, 3);
    else if (trigger === "slay") chance = Math.min(6, chance + 1);
    if (d(6) > chance) return;
    fireTwist(list[d(list.length) - 1]);
  }

  function resolveTwist(p, value) {
    var tw = (D.TWISTS || []).filter(function (x) { return x.id === p.twist; })[0];
    if (!tw) return;
    var out = twistOutcome(tw, value);
    if (!out) return;
    say(pick(out.text), "twist");
    applyEffect(out.effect);
    logChoices(hero().location);
  }

  function resolveChoiceRoll(p, value) {
    var r = room(p.room);
    if (!r || !r.choices) return;
    var ch = r.choices.filter(function (c) { return c.id === p.choice; })[0];
    if (!ch || !ch.roll) return;
    var out = twistOutcome(ch.roll, value);
    if (!out) return;
    say(pick(out.text), "event");
    applyEffect(out.effect);
    tick();
    logChoices(hero().location);
  }

  function briefLine(r) {
    var names = [];
    roomExits(r.id).forEach(function (e) {
      var d = R.DIRS.filter(function (x) { return x.id === e.dir; })[0];
      if (d) names.push(pick(d));
    });
    var tail = names.length ? fmt(t("cmdExits"), names.join(", ")) : t("cmdNoExits");
    var seen = state.visitedBefore && state.visitedBefore[r.id];
    return pick(r.name) + ". " + tail + (seen ? " " + t("beenHere") : "");
  }

  function roomObjects(r) {
    var out = [];
    if (r.items && r.items.length && state.loot.indexOf(r.id) === -1) {
      r.items.forEach(function (entry) {
        var def = D.ITEMS[entry.type];
        if (def) out.push(pick(def.name));
      });
    }
    if (r.altar) out.push(t("altarName"));
    if (r.seal && (state.hero.seals || 0) < 3) out.push(t("sealHere"));
    return out;
  }

  function exitsLine(here) {
    var seen = [];
    var fresh = [];
    roomExits(here.id).forEach(function (e) {
      var d = R.DIRS ? R.DIRS.filter(function (x) { return x.id === e.dir; })[0] : null;
      var item = (d ? pick(d) : e.dir) + " — " + pick(room(e.to).name);
      if (state.visited.indexOf(e.to) !== -1) seen.push(item);
      else fresh.push(item);
    });
    var out = "";
    if (seen.length) out = fmt(t("cmdExits"), seen.join(", "));
    if (fresh.length) {
      var tail = fmt(t(seen.length ? "cmdExitsFresh" : "cmdExitsFreshOnly"), fresh.join(", "));
      out = out ? out + " " + tail : tail;
    }
    return out || t("cmdNoExits");
  }

  function enter(id) {
    var h = hero();
    h.location = id;
    if (state.visited.indexOf(id) === -1) state.visited.push(id);
    h.effects = {};
    h.paralysed = 0;
    if (!state.visitedBefore) state.visitedBefore = {};
    var firstVisit = !state.visitedBefore[id];
    if (firstVisit) state.visitedBefore[id] = true;
    var here = room(id);
    var full = firstVisit || state.verbose === true;
    /* Журнал растёт вниз: сначала место и описание, затем время и враг. */
    say(fmt(t("enterLine"), pick(here.name)), "place");
    if (firstVisit && here.omen) say(pick(here.omen), "event");
    if (full && here.desc) {
      describeRoom(here);
    } else {
      say(briefLine(here), "room");
    }
    if (firstVisit) {
      var extra = roomExtra(id);
      if (extra) say(pick(extra), "room");
    }
    if (here.air) say(t("airLine") + " " + pick(here.air) + ".", "air");
    if (firstVisit) {
      var objs = roomObjects(here);
      if (objs.length) say(fmt(t("roomHere"), objs.join(", ")), "system");
    }
    if (full) say(exitsLine(here), "system");
    if (full) say(t("whatNow"), "system");

    if (firstVisit) gainXp(25);
    if (id === "library" && !state.libraryNote) {
      state.libraryNote = true;
      say(t("libraryNote"), "event");
    }
    tick();
    if (state.over) return;

    var m = monsterHere();
    if (m && monsterHp(id) > 0) {
      say(fmt(t("blocksLine"), pick(m.name)), "foe");
      if (firstVisit && m.cry) say(pick(m.cry), "foe");
      /* Чем выше луна, тем чаще твари застают врасплох. */
      if (d(6) <= Math.min(4, 2 + (state.peril || 0))) { say(t("surprise")); monsterAttack(); }
    }
    logChoices(id);
    if (playing() && !state.pending) maybeTwist("enter");
  }

  /* --- Карта ------------------------------------------------------------ */

  function knownIds() {
    var out = [];
    state.visited.forEach(function (id) {
      if (out.indexOf(id) === -1) out.push(id);
      roomExits(id).forEach(function (e) { if (out.indexOf(e.to) === -1) out.push(e.to); });
    });
    return out;
  }

  /* --- Сохранения ------------------------------------------------------- */

  function storage() {
    try {
      window.localStorage.setItem("__probe__", "1");
      window.localStorage.removeItem("__probe__");
      return window.localStorage;
    } catch (e) { return null; }
  }

  function storedLang() {
    var ls = storage();
    if (!ls) return "ru";
    try { return ls.getItem(LANG_KEY) === "en" ? "en" : "ru"; } catch (e) { return "ru"; }
  }

  function storeLang(lang) {
    var ls = storage();
    if (!ls) return;
    try { ls.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
  }
  function slotKey(slot) {
    var n = Number(slot) || 1;
    return n > 1 ? SAVE_KEY + ":" + n : SAVE_KEY;
  }
  function hasSave(slot) {
    var ls = storage();
    if (!ls) return false;
    try { return !!ls.getItem(slotKey(slot)); } catch (e) { return false; }
  }
  function save(silent, slot) {
    var ls = storage();
    if (!ls) return false;
    try {
      ls.setItem(slotKey(slot), JSON.stringify({ version: 2, savedAt: Date.now(), state: state }));
      if (!silent && state && state.hero) { say(t("saved")); notify(); }
      return true;
    } catch (e) { return false; }
  }
  function load(slot) {
    var ls = storage();
    if (!ls) return false;
    var raw;
    try { raw = ls.getItem(slotKey(slot)); } catch (e) { return false; }
    if (!raw) return false;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 2 || !parsed.state || !parsed.state.hero) return false;
      var s = parsed.state;
      if (!D.ROOMS[s.hero.location]) return false;
      var c = klass(s.hero.classId);
      if (!c) return false;
      s.hero.raceId = c.raceId;
      if (!s.hero.vows) s.hero.vows = { bone: false, ash: false, ember: false };
      if (!s.hero.vowCounts) {
        s.hero.vowCounts = { bone: 0, ash: 0, ember: 0 };
        ["bone", "ash", "ember"].forEach(function (k) {
          if (s.hero.vows[k]) s.hero.vowCounts[k] = 1;
        });
        if (typeof s.hero.vowHit === "number" && s.hero.vowHit > s.hero.vowCounts.ember) {
          s.hero.vowCounts.ember = s.hero.vowHit;
        }
      }
      if (typeof s.hero.vowHit !== "number") s.hero.vowHit = s.hero.vowCounts.ember || 0;
      if (typeof s.ash !== "number") s.ash = 0;
      if (typeof s.light !== "number") s.light = 12;
      if (typeof s.peril !== "number") s.peril = 0;
      if (typeof s.darkSaid !== "boolean") s.darkSaid = false;
      if (typeof s.pendingVow === "undefined") s.pendingVow = null;
      if (!s.chosen) s.chosen = {};
      if (!s.factions) s.factions = { court: 0, rebels: 0, hunters: 0, servants: 0 };
      if (typeof s.ending === "undefined") s.ending = null;
      if (!s.twistsSeen || typeof s.twistsSeen !== "object") s.twistsSeen = {};
      if (typeof s.lastTwistTurn === "undefined") s.lastTwistTurn = null;
      if (typeof s.libraryNote !== "boolean") s.libraryNote = false;
      if (!s.hero.namesFound || typeof s.hero.namesFound !== "object") {
        s.hero.namesFound = { ascetic: false, singer: false, gardener: false };
      }
      if (s.pending && (typeof s.pending !== "object" || !s.pending.sides)) s.pending = null;
      if (!Array.isArray(s.hero.slotsUsed) || s.hero.slotsUsed.length < 5) s.hero.slotsUsed = [0, 0, 0, 0, 0];
      s.phase = s.over ? "end" : "play";
      if (typeof s.seed !== "number") s.seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
      state = s;
      logChoices(state.hero.location);
      notify();
      return true;
    } catch (e) { return false; }
  }
  /* Короткая сводка сохранения для стартового экрана: без загрузки партии. */
  function peekSave(slot) {
    var ls = storage();
    if (!ls) return null;
    var raw;
    try { raw = ls.getItem(slotKey(slot)); } catch (e) { return null; }
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      var h = parsed && parsed.state && parsed.state.hero;
      if (!h || !D.ROOMS[h.location] || !klass(h.classId)) return null;
      return {
        name: h.name,
        raceId: h.raceId,
        classId: h.classId,
        level: h.level,
        turn: h.turn,
        seals: h.seals || 0,
        savedAt: parsed.savedAt || 0
      };
    } catch (e) { return null; }
  }

  function clearSave() {
    var ls = storage();
    if (!ls) return;
    for (var n = 1; n <= 3; n++) {
      try { ls.removeItem(slotKey(n)); } catch (e) { /* ignore */ }
    }
  }

  /* --- Публичный интерфейс ---------------------------------------------- */

  root.Engine = {
    onChange: onChange,
    getState: function () { return state; },
    start: start,
    begin: begin,
    toMenu: toMenu,
    restart: restart,
    toggleLang: toggleLang,
    act: function (name, arg, opts) {
      if (!actions[name]) return;
      /* Пока висит незакрытый бросок, остальные действия заблокированы. */
      if (state && state.pending) return;
      opts = opts || {};
      /* Снимок нужен только для отката к ручному броску. В авторежиме
         ни одно действие не бросает запрос, поэтому не сериализуем состояние. */
      var snapshot = state.manualRolls ? JSON.stringify(state) : null;
      pendingRolls = opts.rolls ? opts.rolls.slice() : [];
      try {
        actions[name](arg);
      } catch (err) {
        pendingRolls = null;
        if (err && err.__rollRequest && snapshot) {
          state = JSON.parse(snapshot);
          state.pending = {
            label: err.label,
            sides: err.sides,
            min: err.min || 1,
            action: name,
            arg: arg,
            rolls: opts.rolls || []
          };
          notify();
          return;
        }
        throw err;
      }
      pendingRolls = null;
      notify();
      if (state && state.hero) save(true);
    },

    resolvePending: function (value) {
      if (!state || !state.pending) return;
      var p = state.pending;
      var roll = Number(value);
      var low = p.min || 1;
      if (!roll || roll < low || roll > p.sides) return;
      if (p.kind === "twist") {
        state.pending = null;
        resolveTwist(p, roll);
        notify();
        save(true);
        return;
      }
      if (p.kind === "choice") {
        state.pending = null;
        resolveChoiceRoll(p, roll);
        notify();
        save(true);
        return;
      }
      var rolls = (p.rolls || []).concat([roll]);
      state.pending = null;
      root.Engine.act(p.action, p.arg, { rolls: rolls });
    },
    note: function (text) {
      if (!state) return;
      say(text);
      notify();
      save(true);
    },
    describe: function () {
      if (!state || !state.hero) return;
      describeRoom(currentRoom());
      notify();
      save(true);
    },
    save: save,
    load: load,
    hasSave: hasSave,
    peekSave: peekSave,
    clearSave: clearSave,
    rollAbilities: rollAbilities,
    helpers: {
      t: t,
      pick: pick,
      fmt: fmt,
      race: race,
      klass: klass,
      monsterDef: monsterDef,
      room: room,
      itemDef: itemDef,
      roomExits: roomExits,
      knownIds: knownIds,
      monsterHere: monsterHere,
      monsterHp: monsterHp,
      monsterAlive: monsterAlive,
      monsterStatus: monsterStatus,
      ac: ac,
      thac0: thac0,
      saves: saves,
      slots: slots,
      spellSlotsLeft: spellSlotsLeft,
      spellsKnown: spellsKnown,
      canCast: canCast,
      thiefSkill: thiefSkill,
      xpNext: xpNext,
      levelLimit: levelLimit,
      namesAll: namesAll,
      playing: playing,
      currentRoom: currentRoom
    }
  };
})(window);
