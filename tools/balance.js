#!/usr/bin/env node
/* Балансный прогон: играет N партий ботом поверх настоящего движка.
   Запуск: multitool-node tools/balance.js [--runs 40] [--class dwarf] */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var args = process.argv.slice(2);
function arg(name, fallback) {
  var i = args.indexOf("--" + name);
  return i === -1 ? fallback : args[i + 1];
}
var RUNS = Number(arg("runs", 40));
var TRACE = args.indexOf("--trace") !== -1;
var CLASS_ID = arg("class", "");
var SEED = Number(arg("seed", 1));

var root = path.join(__dirname, "..");

/* Детерминированный ГПСЧ: прогоны должны воспроизводиться. */
var sandbox = {
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout
};
sandbox.window = sandbox;
sandbox.localStorage = {
  _d: {},
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem: function (k, v) { this._d[k] = String(v); },
  removeItem: function (k) { delete this._d[k]; }
};
vm.createContext(sandbox);
/* ГПСЧ и время задаём внутри контекста: у vm свой Math/Date. Иначе прогоны
   с одним --seed дают разные результаты. */
vm.runInContext(
  "var __seed = " + (SEED >>> 0) + ";\n" +
  "Math.random = function () { __seed = (__seed * 1664525 + 1013904223) >>> 0; return __seed / 4294967296; };\n" +
  "Date.now = function () { return 1700000000000; };",
  sandbox
);

["rules.js", "data.js", "scenes.js", "presets.js", "engine.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(root, "src", f), "utf8"), sandbox, { filename: f });
});

var E = sandbox.Engine;
var D = sandbox.DATA;
var H = E.helpers;

/* --- Бот ---------------------------------------------------------------- */

/* Маршрут по цене: комнаты с сильной нежитью бот обходит, если есть путь. */
function laneCost(id) {
  var def = D.ROOMS[id];
  var m = def && def.monster ? H.monsterDef(def.monster) : null;
  if (!m) return 1;
  var hd = parseFloat(String(m.hd)) || 1;
  return m.boss || hd >= 5 ? 6 : 2;
}

function lanesBfs(from, isGoal) {
  var best = {};
  var queue = [[from, []]];
  best[from] = 0;
  while (queue.length) {
    queue.sort(function (a, b) { return a[2] - b[2]; });
    var cur = queue.shift();
    var roomId = cur[0];
    var route = cur[1];
    var cost = cur[2];
    if (cost > (best[roomId] || 0)) continue;
    if (isGoal(roomId)) return route;
    H.roomExits(roomId).forEach(function (e) {
      if (e.to === from) return;
      var next = cost + laneCost(e.to);
      if (best[e.to] !== undefined && best[e.to] <= next) return;
      best[e.to] = next;
      queue.push([e.to, route.concat([e.dir]), next]);
    });
  }
  return null;
}

function pickVow() {
  /* Обет даёт печать; выбор по классу — то, что сделал бы игрок. */
  var s = E.getState();
  var id = s.hero.classId;
  if (id === "cleric") return "ash";
  if (id === "thief") return "ember";
  return "bone";
}

function playOne() {
  var preset = CLASS_ID
    ? sandbox.PRESETS.filter(function (p) { return p.classId === CLASS_ID || p.id === CLASS_ID; })[0]
    : null;
  if (!preset) {
    preset = sandbox.PRESETS.filter(function (p) {
      return p.classId === (CLASS_ID || "dwarf");
    })[0] || sandbox.PRESETS[0];
  }
  E.start("ru");
  E.begin({
    presetId: preset.id,
    raceId: preset.classId,
    classId: preset.classId,
    abilities: preset.abilities,
    name: "Bot"
  });

  var s = E.getState();
  var done = {};
  var steps = 0;
  while (!s.over && steps < 500) {
    steps++;
    var h = s.hero;
    var here = D.ROOMS[h.location];

    if (s.pending) {
      var low = s.pending.min || 1;
      var sides = s.pending.sides || 6;
      E.resolvePending(Math.min(sides, Math.max(low, Math.round((low + sides) / 2))));
      continue;
    }

    if (s.pendingVow) { E.act("vow", pickVow()); continue; }

    if (H.monsterAlive() && H.monsterHp(h.location) > 0) {
      var ratio = h.hp / h.maxHp;
      var foe = H.monsterDef(H.monsterHere());
      var tough = foe && (foe.boss || (foe.hd && parseFloat(String(foe.hd)) >= 5));
      if (ratio < 0.3 && h.potions > 0) { E.act("drink"); continue; }
      if (ratio < 0.22 && tough) { E.act("flee"); continue; }
      E.act("attack");
      continue;
    }

    if (here.items && here.items.length && s.loot.indexOf(h.location) === -1) {
      E.act("pickup");
      continue;
    }

    /* Свет — ресурс: при исходе огня отдыхаем у очага, а не в темноте. */
    if (s.light <= 2 && h.hp < h.maxHp) { E.act("rest"); continue; }

    if (h.location === "village" && h.gold >= 10 && h.potions < 3) {
      E.act("buy", "potion");
      continue;
    }

    var vaults = ["crypt", "ossuary", "choir"].filter(function (id) { return !done[id]; });
    var goal = h.seals >= 3 ? "throne" : (vaults[0] || "throne");
    var route = lanesBfs(h.location, function (id) { return id === goal; });
    if (!route || !route.length) {
      done[goal] = true;
      goal = vaults[1] || "throne";
      route = lanesBfs(h.location, function (id) { return id === goal; });
      if (!route || !route.length) break;
    }
    var from = h.location;
    if (TRACE) console.log("  [" + steps + "] " + from + " -> " + route[0] + " (цель " + goal + ", печати " + h.seals + ")");
    try { E.act("move", route[0]); } catch (e) { break; }
    if (E.getState().hero.location === from) break;
    if (vaults.indexOf(E.getState().hero.location) !== -1) done[E.getState().hero.location] = true;
  }

  return {
    over: s.over || "timeout",
    ending: s.ending || null,
    turns: s.hero.turn,
    seals: s.hero.seals || 0,
    gold: s.hero.gold || 0,
    kills: s.hero.kills || 0,
    rooms: Object.keys(s.visitedBefore || {}).length,
    twists: Object.keys(s.twistsSeen || {}).length,
    hp: s.hero.hp,
    maxHp: s.hero.maxHp,
    light: s.light,
    deathCause: s.deathCause || null,
    loc: s.hero.location
  };
}

var results = [];
for (var i = 0; i < RUNS; i++) results.push(playOne());

function median(list) {
  if (!list.length) return 0;
  var sorted = list.slice().sort(function (a, b) { return a - b; });
  var mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

var byOver = {};
results.forEach(function (r) { byOver[r.over] = (byOver[r.over] || 0) + 1; });
var wins = results.filter(function (r) { return r.over === "won"; });

console.log("Класс: " + (results[0] ? "см. preset" : "—") + ", партий: " + RUNS + ", seed " + SEED);
console.log("Исходы: " + Object.keys(byOver).map(function (k) { return k + "=" + byOver[k]; }).join(", "));
console.log("Печати: медиана " + median(results.map(function (r) { return r.seals; })) +
  ", максимум " + Math.max.apply(null, results.map(function (r) { return r.seals; })));
console.log("Комнат: медиана " + median(results.map(function (r) { return r.rooms; })) +
  ", максимум " + Math.max.apply(null, results.map(function (r) { return r.rooms; })));
console.log("Ходы: медиана " + median(results.map(function (r) { return r.turns; })) +
  ", максимум " + Math.max.apply(null, results.map(function (r) { return r.turns; })));
console.log("Золото: медиана " + median(results.map(function (r) { return r.gold; })) +
  ", максимум " + Math.max.apply(null, results.map(function (r) { return r.gold; })));
console.log("Убийства: медиана " + median(results.map(function (r) { return r.kills; })));
console.log("Повороты судьбы: медиана " + median(results.map(function (r) { return r.twists || 0; })) +
  ", максимум " + Math.max.apply(null, results.map(function (r) { return r.twists || 0; })));
console.log("Побед: " + wins.length + "/" + RUNS +
  (wins.length ? " (медиана ходов " + median(wins.map(function (r) { return r.turns; })) + ")" : ""));
var deaths = {};
results.filter(function (r) { return r.over === "dead"; }).forEach(function (r) {
  var c = r.deathCause || {};
  var key = (c.name || "неизвестно") + " / " + (c.room || r.loc);
  deaths[key] = (deaths[key] || 0) + 1;
});
if (Object.keys(deaths).length) {
  console.log("Смерти: " + Object.keys(deaths).map(function (k) { return k + "=" + deaths[k]; }).join(", "));
}
if (args.indexOf("--verbose") !== -1) {
  results.forEach(function (r, n) {
    console.log("  #" + (n + 1) + " " + JSON.stringify(r));
  });
}
