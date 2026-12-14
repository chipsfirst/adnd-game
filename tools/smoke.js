#!/usr/bin/env node
/* Smoke-тесты движка: боевой режим, слоты, сброс партии, телеграф атак.
   Запуск: multitool-node tools/smoke.js */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var root = path.join(__dirname, "..");
var sandbox = { console: console, setTimeout: setTimeout, clearTimeout: clearTimeout };
sandbox.window = sandbox;
sandbox.localStorage = {
  _d: {},
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
  setItem: function (k, v) { this._d[k] = String(v); },
  removeItem: function (k) { delete this._d[k]; }
};
vm.createContext(sandbox);
["rules.js", "data.js", "scenes.js", "presets.js", "engine.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(root, "src", f), "utf8"), sandbox, { filename: f });
});

var E = sandbox.Engine;
var H = E.helpers;
var P = sandbox.PRESETS[0];

var passed = 0;
var failed = 0;

function check(name, condition, detail) {
  if (condition) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + (detail ? " — " + detail : "")); }
}

function fresh(name) {
  E.start("ru");
  E.begin({ presetId: P.id, raceId: P.classId, classId: P.classId, abilities: P.abilities, name: name || "Bot" });
  return E.getState();
}

/* 1. Боевой режим: из комнаты с живым врагом не выйти. */
(function () {
  console.log("\nБоевой режим");
  var st = fresh();
  E.act("move", "north");
  E.act("move", "east");
  var at = st.hero.location;
  check("герой дошёл до комнаты с врагом", H.monsterAlive() && H.monsterHp(at) > 0, at);
  E.act("move", "west");
  check("выход закрыт", st.hero.location === at, st.hero.location);
  check("журнал объясняет запрет", /не даёт пройти/.test(st.log[st.log.length - 1] || ""), st.log[st.log.length - 1]);
})();

/* 2. Журнал растёт вниз: старые записи остаются выше, новая — в конце. */
(function () {
  console.log("\nЖурнал");
  var st = fresh();
  check("блок выбора есть в журнале", st.log.indexOf(H.t("choicePrompt")) !== -1 && st.log.some(function (l) { return /^\[1\] /.test(l); }) && st.log.some(function (l) { return /^\[2\] /.test(l); }));
  check("подсказка выбора в конце стартового текста", st.log[st.log.length - 1] === H.t("choiceHint"), st.log[st.log.length - 1]);
  var before = st.log.slice();
  E.act("wait");
  check("старые записи остались выше", before.every(function (line, i) { return st.log[i] === line; }));
  check("новая запись в конце", /Вы ждёте/.test(st.log[st.log.length - 1] || ""), st.log[st.log.length - 1]);
})();

/* 3. Слоты: сохранение и загрузка возвращают состояние. */
(function () {
  console.log("\nСохранения");
  var st = fresh();
  st.hero.gold = 77;
  st.hero.hp = 5;
  check("слот записан", E.save(true, 2) === true);
  check("слот видит героя", E.hasSave(2));
  st.hero.gold = 1;
  st.hero.hp = 1;
  st.hero.location = "crypt";
  check("слот загружен", E.load(2) === true);
  var after = E.getState();
  check("золото вернулось", after.hero.gold === 77, String(after.hero.gold));
  check("хиты вернулись", after.hero.hp === 5, String(after.hero.hp));
})();

/* 4. Новая партия сбрасывает свет, печати и золото. */
(function () {
  console.log("\nНовая партия");
  var st = fresh();
  st.light = 0;
  st.hero.seals = 2;
  st.hero.gold = 50;
  E.restart();
  check("после рестарта меню", E.getState().phase === "menu", E.getState().phase);
  E.begin({ presetId: P.id, raceId: P.classId, classId: P.classId, abilities: P.abilities, name: "Again" });
  var freshState = E.getState();
  check("свет 16", freshState.light === 16, String(freshState.light));
  check("печати 0", freshState.hero.seals === 0, String(freshState.hero.seals));
  check("золото 0", freshState.hero.gold === 0, String(freshState.hero.gold));
})();

/* 5. Телеграф: сильный враг иногда тратит ход на замах. */
(function () {
  console.log("\nТелеграф атак");
  var st = fresh();
  st.hero.location = "tomb";
  st.visited.push("tomb");
  st.monsterHp.tomb = 60;
  st.hero.maxHp = 200;
  st.hero.hp = 200;
  var seen = false;
  for (var i = 0; i < 25 && !st.over; i++) {
    E.act("attack");
    if (st.log.some(function (line) { return /замахивается/.test(line); })) seen = true;
  }
  check("замах появляется в журнале", seen);
  check("бой не сломался", st.hero.turn > 0, String(st.hero.turn));
})();

console.log("\nИтого: " + passed + " ok, " + failed + " fail");
process.exit(failed ? 1 : 0);
