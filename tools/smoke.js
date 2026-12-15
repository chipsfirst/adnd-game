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
var D = sandbox.DATA;
var R = sandbox.RULES;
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


/* 6. Целостность данных: новые комнаты, монстры и повороты. */
(function () {
  console.log("\nДанные");
  var bad = [];
  Object.keys(D.ROOMS).forEach(function (id) {
    var r = D.ROOMS[id];
    ["exits", "secretExits"].forEach(function (k) {
      Object.keys(r[k] || {}).forEach(function (dir) {
        if (!D.ROOMS[r[k][dir]]) bad.push(id + "." + dir + "->" + r[k][dir]);
      });
    });
    if (r.monster && !R.MONSTERS[r.monster]) bad.push(id + " monster " + r.monster);
  });
  check("все выходы и монстры комнат существуют", bad.length === 0, bad.join(", "));
  var badTwist = [];
  D.TWISTS.forEach(function (tw) {
    if (!tw.id || !tw.text) badTwist.push(tw.id || "?");
    if (tw.sides) {
      var outs = tw.outcomes || [];
      if (!outs.length || outs[outs.length - 1].max !== tw.sides) badTwist.push(tw.id + " outcomes");
      outs.forEach(function (o) { if (!o.text) badTwist.push(tw.id + " text"); });
    }
  });
  check("у поворотов корректные броски и исходы", badTwist.length === 0, badTwist.join(", "));
  check("новых комнат пять", ["well", "belfry", "mirror", "hermit", "cistern"].every(function (id) { return !!D.ROOMS[id]; }));
  check("новый монстр в бестиарии", !!R.MONSTERS.drowned && !!R.MONSTERS.drowned.name.ru && !!R.MONSTERS.drowned.name.en);
})();

/* 7. Броски судьбы в комнатах и три истинных имени. */
(function () {
  console.log("\nБроски судьбы и имена");
  var st = fresh();
  st.hero.maxHp = 100; st.hero.hp = 100;
  E.act("move", "west");
  check("колодец доступен из деревни", st.hero.location === "well", st.hero.location);
  E.act("choose", "call");
  check("выбор с броском открывает запрос", !!st.pending && st.pending.kind === "choice" && st.pending.sides === 6, JSON.stringify(st.pending));
  check("в журнале просьба ввести бросок", /Бросьте d6/.test(st.log[st.log.length - 1] || ""), st.log[st.log.length - 1]);
  E.resolvePending(0);
  check("недопустимое значение не принимается", !!st.pending);
  E.resolvePending(7);
  check("слишком большое значение не принимается", !!st.pending);
  E.resolvePending(6);
  check("после броска запрос снят", st.pending === null);
  check("имя Аскета найдено", st.hero.namesFound.ascetic === true, JSON.stringify(st.hero.namesFound));
  check("в журнале есть имя Верес", st.log.some(function (l) { return /Верес/.test(l); }));
  E.act("choose", "water");
  check("повторный выбор в комнате закрыт", /Выбор уже сделан/.test(st.log[st.log.length - 1] || ""), st.log[st.log.length - 1]);

  st.hero.location = "belfry";
  E.act("choose", "ring");
  check("колокольня просит бросок d6", !!st.pending && st.pending.kind === "choice");
  E.resolvePending(5);
  check("имя Певца найдено", st.hero.namesFound.singer === true);
  st.hero.location = "mirror";
  E.act("choose", "look");
  check("зеркало просит бросок d6", !!st.pending && st.pending.kind === "choice");
  E.resolvePending(4);
  check("имя Садовника найдено", st.hero.namesFound.gardener === true);
  check("все три имени собраны", H.namesAll() === true);
  E.act("names");
  var tail = st.log.slice(-2).join(" | ");
  check("команда «имена» перечисляет имена", /Верес/.test(tail) && /Лиан/.test(tail) && /Корн/.test(tail), tail);
})();

/* 8. Неожиданные повороты: случаются сами и ждут введённый бросок. */
(function () {
  console.log("\nПовороты судьбы");
  var st = fresh();
  st.seed = 123456789;
  st.hero.maxHp = 500; st.hero.hp = 500;
  var seenTwist = false, sawPending = false, resolved = 0, bad = false;
  for (var i = 0; i < 45 && !st.over; i++) {
    if (st.pending) {
      if (st.pending.kind !== "twist") { bad = true; break; }
      sawPending = true;
      var val = Math.min(st.pending.sides, Math.max(st.pending.min || 1, 4));
      E.resolvePending(val);
      if (st.pending) { bad = true; break; }
      resolved++;
      continue;
    }
    E.act("wait");
    if (Object.keys(st.twistsSeen || {}).length) seenTwist = true;
  }
  check("поворот случается в партии", seenTwist, JSON.stringify(st.twistsSeen || {}));
  check("поворот с броском ждёт значения", sawPending, Object.keys(st.twistsSeen || {}).join(","));
  check("введённый бросок закрывает поворот", resolved > 0 && !st.pending, "resolved=" + resolved);
  check("состояние не сломалось", !bad && st.hero.turn > 0, "turn=" + st.hero.turn);
})();

/* 9. Ручные броски боя по-прежнему работают. */
(function () {
  console.log("\nРучные броски");
  var st = fresh();
  st.hero.maxHp = 200; st.hero.hp = 200;
  E.act("toggleManual");
  check("ручной режим включён", st.manualRolls === true);
  E.act("move", "north");
  E.act("move", "east");
  check("герой у погоста", st.hero.location === "graveyard", st.hero.location);
  E.act("attack");
  st = E.getState();
  check("атака просит d20", !!st.pending && st.pending.sides === 20, JSON.stringify(st.pending));
  var guard = 0;
  while (st.pending && guard < 6) {
    var low = st.pending.min || 1;
    var sides = st.pending.sides;
    E.resolvePending(low + (sides - low));
    st = E.getState();
    guard++;
  }
  check("ручная атака завершилась", !st.pending && guard > 0, "guard=" + guard);
  check("журнал боя пополнился", st.log.some(function (l) { return /попадаете|промахиваетесь|урона/.test(l); }));
})();

console.log("\nИтого: " + passed + " ok, " + failed + " fail");
process.exit(failed ? 1 : 0);
