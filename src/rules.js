/* Правила Old-School Essentials (Classic Fantasy), свободный SRD под OGL 1.0a.
   Семь классов, раса-как-класс, спасброски B/X, опыт и атака по таблицам OSE.
   Тексты, сюжет и оформление игры — оригинальные, см. экран «Лицензии». */
(function (root) {
  "use strict";

  /* --- Характеристики ------------------------------------------------ */

  var ABILITY_NAMES = {
    str: { ru: "Сила", en: "Strength", short: { ru: "СИЛ", en: "STR" } },
    int: { ru: "Интеллект", en: "Intelligence", short: { ru: "ИНТ", en: "INT" } },
    wis: { ru: "Мудрость", en: "Wisdom", short: { ru: "МДР", en: "WIS" } },
    dex: { ru: "Ловкость", en: "Dexterity", short: { ru: "ЛОВ", en: "DEX" } },
    con: { ru: "Телосложение", en: "Constitution", short: { ru: "ТЕЛ", en: "CON" } },
    cha: { ru: "Харизма", en: "Charisma", short: { ru: "ХАР", en: "CHA" } }
  };

  var ABILITY_ORDER = ["str", "int", "wis", "dex", "con", "cha"];

  /* Модификаторы B/X: одинаковые лесенки для Силы, Ловкости и Телосложения.
     3: −3, 4–5: −2, 6–8: −1, 9–12: 0, 13–15: +1, 16–17: +2, 18: +3. */
  var ABILITY_MOD = {
    3: -3, 4: -2, 5: -2, 6: -1, 7: -1, 8: -1,
    9: 0, 10: 0, 11: 0, 12: 0,
    13: 1, 14: 1, 15: 1, 16: 2, 17: 2, 18: 3
  };

  function mod(score) {
    var v = Number(score) || 0;
    if (v <= 3) return -3;
    if (v >= 18) return 3;
    return ABILITY_MOD[v] || 0;
  }

  function strHit(v) { return mod(v); }
  function strDmg(v) { return mod(v); }
  function dexAc(v) { return mod(v); }
  function conHp(v) { return mod(v); }

  /* Бонус опыта за главную характеристику: 13–15 +5%, 16–18 +10%. */
  function xpBonus(prime, scores) {
    var list = [].concat(prime || []);
    var best = 0;
    list.forEach(function (key) {
      var v = scores[key] || 0;
      if (v >= 16) best = Math.max(best, 0.1);
      else if (v >= 13) best = Math.max(best, 0.05);
    });
    return best;
  }

  /* --- Расы (раса-как-класс) ------------------------------------------ */

  var RACES = [
    {
      id: "human",
      name: { ru: "Человек", en: "Human" },
      mods: {},
      infravision: 0,
      traits: [
        { ru: "Люди выбирают один из четырёх базовых классов и не имеют пределов уровня.", en: "Humans choose one of the four core classes and have no level limits." }
      ],
      desc: { ru: "Короткий век, зато ни один потолок их не держит.", en: "Short years, but no ceiling holds them." }
    },
    {
      id: "dwarf",
      name: { ru: "Дварф", en: "Dwarf" },
      mods: {},
      infravision: 60,
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Чует уклон, новую кладку и ловушки в камне: 2 из 6.", en: "Detects slopes, new stonework and stone traps: 2 in 6." },
        { ru: "Крепок телом: спасброски дварфа лучше человеческих.", en: "Hardy: dwarven saving throws are better than human ones." }
      ],
      desc: { ru: "Камень помнит их шаги, а они помнят камень.", en: "Stone remembers their steps, and they remember stone." }
    },
    {
      id: "elf",
      name: { ru: "Эльф", en: "Elf" },
      mods: {},
      infravision: 60,
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Тайные двери: 1 из 6 мимоходом, 2 из 6 при поиске.", en: "Secret doors: 1 in 6 in passing, 2 in 6 when searching." },
        { ru: "Владеет мечом и луком и творит заклинания магистра.", en: "Masters sword and bow, and casts magic-user spells." }
      ],
      desc: { ru: "Живут так долго, что успевают заскучать по чужим войнам.", en: "They live so long they grow bored with other people's wars." }
    },
    {
      id: "halfling",
      name: { ru: "Полурослик", en: "Halfling" },
      mods: {},
      infravision: 30,
      traits: [
        { ru: "Инфравидение 30 футов.", en: "Infravision 30 ft." },
        { ru: "+1 к броскам по дальним целям и к инициативе.", en: "+1 to missile attacks and initiative." },
        { ru: "Прячется в подлеске с шансом 90%.", en: "Hides in undergrowth with a 90% chance." }
      ],
      desc: { ru: "Лучше уйти незамеченным, чем драться за право остаться.", en: "Better to slip away than fight for the right to stay." }
    }
  ];

  function race(id) {
    for (var i = 0; i < RACES.length; i++) if (RACES[i].id === id) return RACES[i];
    return RACES[0];
  }

  /* --- Опыт ------------------------------------------------------------ */

  var XP = {
    cleric: [0, 1500, 3000, 6000, 12000, 24000, 48000, 96000, 192000, 384000, 576000, 768000, 960000, 1152000],
    fighter: [0, 2000, 4000, 8000, 16000, 32000, 64000, 120000, 240000, 360000, 480000, 600000, 720000, 840000],
    "magic-user": [0, 2500, 5000, 10000, 20000, 40000, 80000, 150000, 300000, 450000, 600000, 750000, 900000, 1050000],
    thief: [0, 1200, 2400, 4800, 9600, 19200, 38400, 76800, 153600, 307200, 460800, 614400, 768000, 921600],
    dwarf: [0, 2200, 4400, 8800, 17600, 35200, 70400, 140800, 281600, 563200, 844800, 1126400],
    elf: [0, 4000, 8000, 16000, 32000, 64000, 128000, 256000, 512000, 1024000],
    halfling: [0, 2000, 4000, 8000, 16000, 32000, 64000, 120000]
  };

  /* --- Атака ----------------------------------------------------------- */

  /* Бросок d20, нужный для попадания по AC 0. Таблица OSE/B/X. */
  var ATTACK = {
    fighter: [[1, 19], [4, 17], [7, 14], [10, 12], [13, 10]],
    cleric: [[1, 19], [5, 17], [9, 14], [13, 12]],
    thief: [[1, 19], [5, 17], [9, 14], [13, 12]],
    "magic-user": [[1, 19], [6, 17], [11, 14]]
  };

  /* --- Спасброски ------------------------------------------------------ */

  /* Порядок: смерть/яд, жезлы, паралич/камень, дыхание, заклинания. */
  var SAVES = {
    cleric: [
      [1, [11, 12, 14, 16, 15]], [5, [9, 10, 12, 14, 13]],
      [9, [6, 7, 9, 11, 10]], [13, [3, 5, 7, 8, 8]]
    ],
    fighter: [
      [1, [12, 13, 14, 15, 16]], [4, [10, 11, 12, 13, 14]],
      [7, [8, 9, 10, 11, 12]], [10, [6, 7, 8, 9, 10]], [13, [4, 5, 6, 7, 8]]
    ],
    "magic-user": [
      [1, [13, 14, 13, 16, 15]], [6, [11, 12, 11, 14, 13]], [11, [9, 10, 9, 12, 11]]
    ],
    thief: [
      [1, [13, 14, 13, 16, 15]], [5, [12, 13, 12, 15, 14]],
      [9, [11, 12, 11, 14, 13]], [13, [10, 11, 10, 13, 12]]
    ],
    dwarf: [
      [1, [8, 9, 10, 13, 12]], [4, [6, 7, 8, 11, 10]],
      [7, [4, 5, 6, 9, 8]], [10, [2, 3, 4, 7, 6]]
    ],
    elf: [
      [1, [12, 13, 13, 15, 15]], [4, [10, 11, 11, 13, 13]],
      [7, [8, 9, 9, 11, 11]], [10, [6, 7, 7, 9, 9]]
    ],
    halfling: [
      [1, [8, 9, 10, 13, 12]], [4, [6, 7, 8, 11, 10]], [7, [4, 5, 6, 9, 8]]
    ]
  };

  /* Значение из таблицы «уровень → значение». */
  function atLevel(table, level) {
    var value = table[0][1];
    for (var i = 0; i < table.length; i++) {
      if (level >= table[i][0]) value = table[i][1];
    }
    return value;
  }

  /* --- Заклинания ------------------------------------------------------ */

  var SPELLS = {
    cureWounds: {
      id: "cureWounds", level: 1, classes: ["cleric"],
      name: { ru: "Лечение ран", en: "Cure Light Wounds" },
      effect: "heal", dice: "1d8", target: "self",
      desc: { ru: "Возвращает 1d8 хитов.", en: "Restores 1d8 hit points." }
    },
    bless: {
      id: "bless", level: 1, classes: ["cleric"],
      name: { ru: "Благословение", en: "Bless" },
      effect: "bless", target: "self",
      desc: { ru: "+1 к попаданию до конца боя.", en: "+1 to hit for the rest of the fight." }
    },
    protection: {
      id: "protection", level: 1, classes: ["cleric"],
      name: { ru: "Защита от зла", en: "Protection from Evil" },
      effect: "protection", target: "self",
      desc: { ru: "+1 AC и +1 к спасброскам до конца боя.", en: "+1 AC and +1 to saves for the rest of the fight." }
    },
    holdPerson: {
      id: "holdPerson", level: 2, classes: ["cleric"],
      name: { ru: "Удержание", en: "Hold Person" },
      effect: "hold", target: "enemy", save: "sp",
      desc: { ru: "Обездвиживает гуманоида на 3 раунда (спасбросок).", en: "Paralyses a humanoid for 3 rounds (save)." }
    },
    spiritualHammer: {
      id: "spiritualHammer", level: 2, classes: ["cleric"],
      name: { ru: "Молот", en: "Hammer" },
      effect: "hammer", target: "enemy",
      desc: { ru: "Бьёт 1d6+1 магическим ударом.", en: "Strikes for 1d6+1 with a magical blow." }
    },
    magicMissile: {
      id: "magicMissile", level: 1, classes: ["magic-user"],
      name: { ru: "Стрела", en: "Missile" },
      effect: "autoDamage", dice: "1d4+1", target: "enemy",
      desc: { ru: "Попадает без броска: 1d4+1 урона, с 3-го уровня — две стрелы.", en: "Hits without a roll: 1d4+1 damage; two missiles from 3rd level." }
    },
    sleep: {
      id: "sleep", level: 1, classes: ["magic-user"],
      name: { ru: "Сон", en: "Sleep" },
      effect: "sleep", target: "enemy",
      desc: { ru: "Усыпляет существо до 4 HD на 3 раунда.", en: "Puts a creature of up to 4 HD to sleep for 3 rounds." }
    },
    shield: {
      id: "shield", level: 1, classes: ["magic-user"],
      name: { ru: "Щит", en: "Shield" },
      effect: "shield", target: "self",
      desc: { ru: "+4 AC до конца боя.", en: "+4 AC for the rest of the fight." }
    },
    web: {
      id: "web", level: 2, classes: ["magic-user"],
      name: { ru: "Паутина", en: "Web" },
      effect: "hold", target: "enemy", save: "sp", rounds: 2,
      desc: { ru: "Опутывает врага на 2 раунда (спасбросок).", en: "Entangles the enemy for 2 rounds (save)." }
    },
    mirrorImage: {
      id: "mirrorImage", level: 2, classes: ["magic-user"],
      name: { ru: "Двойники", en: "Mirrors" },
      effect: "images", target: "self",
      desc: { ru: "Два следующих удара проходят мимо.", en: "The next two attacks miss." }
    },
    phantasmalForce: {
      id: "phantasmalForce", level: 2, classes: ["magic-user"],
      name: { ru: "Морок", en: "Phantasm" },
      effect: "daze", target: "enemy",
      desc: { ru: "Враг теряет следующий удар.", en: "The enemy loses its next attack." }
    }
  };

  /* Ячейки заклинаний по уровням (1–5 круги). */
  var SPELL_SLOTS = {
    cleric: [
      [0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [2, 0, 0, 0, 0], [2, 1, 0, 0, 0],
      [2, 2, 0, 0, 0], [2, 2, 1, 0, 0], [3, 2, 2, 0, 0], [3, 3, 2, 0, 0],
      [3, 3, 3, 0, 0], [3, 3, 3, 1, 0], [4, 4, 4, 2, 0], [4, 4, 4, 3, 0],
      [5, 5, 5, 3, 0], [5, 5, 5, 4, 0]
    ],
    "magic-user": [
      [1, 0, 0, 0, 0], [2, 0, 0, 0, 0], [2, 1, 0, 0, 0], [3, 2, 0, 0, 0],
      [3, 3, 1, 0, 0], [4, 3, 2, 0, 0], [4, 4, 2, 0, 0], [4, 4, 3, 1, 0],
      [4, 4, 3, 2, 0], [5, 5, 3, 2, 0], [5, 5, 4, 3, 0], [5, 5, 4, 4, 0],
      [5, 5, 4, 4, 1], [6, 5, 5, 4, 1]
    ]
  };

  /* Навыки вора, проценты на 1-м уровне (B/X). */
  var THIEF_SKILLS = [
    { id: "locks", name: { ru: "Взлом замков", en: "Open Locks" }, base: 15, step: 5 },
    { id: "traps", name: { ru: "Ловушки", en: "Find Traps" }, base: 10, step: 5 },
    { id: "silent", name: { ru: "Бесшумно", en: "Move Silently" }, base: 20, step: 5 },
    { id: "hide", name: { ru: "Скрытность", en: "Hide in Shadows" }, base: 10, step: 5 },
    { id: "climb", name: { ru: "Лазание", en: "Climb Walls" }, base: 87, step: 1 }
  ];

  /* --- Классы ---------------------------------------------------------- */

  var TRAITS = {
    cleric: [
      { ru: "Творит молитвы и изгоняет нежить.", en: "Casts prayers and turns undead." },
      { ru: "Носит доспех и щит, бьёт булавой.", en: "Wears armour and shield, wields a mace." }
    ],
    fighter: [
      { ru: "Лучший бросок атаки и d8 хитов.", en: "The best attack roll and d8 hit dice." },
      { ru: "С 4-го уровня бьёт дважды за раунд.", en: "From 4th level, strikes twice per round." }
    ],
    "magic-user": [
      { ru: "Сильнейшие заклинания, но мало хитов.", en: "The strongest spells, but few hit points." },
      { ru: "Без брони, только кинжал.", en: "No armour, dagger only." }
    ],
    thief: [
      { ru: "Удар в спину: +4 к попаданию и двойной урон.", en: "Backstab: +4 to hit and double damage." },
      { ru: "Взлом, ловушки, скрытность, лазание.", en: "Locks, traps, stealth, climbing." }
    ],
    dwarf: [
      { ru: "Воин подземья с d8 хитов и лучшими спасбросками.", en: "An underground fighter with d8 hit dice and the best saves." },
      { ru: "Чует уклон, кладку и каменные ловушки: 2 из 6.", en: "Detects slopes, stonework and stone traps: 2 in 6." },
      { ru: "Предел уровня — 12.", en: "Level limit: 12." }
    ],
    elf: [
      { ru: "Воин и магистр в одном лице: меч, лук и заклинания.", en: "Warrior and mage in one: sword, bow and spells." },
      { ru: "Тайные двери: 1 из 6 мимоходом, 2 из 6 при поиске.", en: "Secret doors: 1 in 6 in passing, 2 in 6 when searching." },
      { ru: "Предел уровня — 10.", en: "Level limit: 10." }
    ],
    halfling: [
      { ru: "Мал и увертлив: d6 хитов, +1 к дальним атакам и инициативе.", en: "Small and nimble: d6 hit dice, +1 to missile attacks and initiative." },
      { ru: "Прячется в подлеске с шансом 90%.", en: "Hides in undergrowth with a 90% chance." },
      { ru: "Предел уровня — 8.", en: "Level limit: 8." }
    ]
  };

  var CLASSES = [
    {
      id: "cleric", group: "cleric", raceId: "human",
      name: { ru: "Клирик", en: "Cleric" },
      hd: 8, maxLevel: 14, xp: XP.cleric, attack: ATTACK.cleric, saves: SAVES.cleric,
      weapon: "1d6", weaponName: { ru: "булава", en: "mace" },
      baseAc: 4, prime: "wis", spells: "cleric", slots: SPELL_SLOTS.cleric,
      abilities: ["turnUndead"],
      traits: TRAITS.cleric,
      desc: { ru: "Молитва громче клинка.", en: "A prayer is louder than a blade." }
    },
    {
      id: "fighter", group: "fighter", raceId: "human",
      name: { ru: "Воин", en: "Fighter" },
      hd: 8, maxLevel: 14, xp: XP.fighter, attack: ATTACK.fighter, saves: SAVES.fighter,
      weapon: "1d8", weaponName: { ru: "длинный меч", en: "long sword" },
      baseAc: 4, prime: "str",
      traits: TRAITS.fighter,
      desc: { ru: "Сталь, щит и здравый смысл.", en: "Steel, shield and common sense." }
    },
    {
      id: "magic-user", group: "magic-user", raceId: "human",
      name: { ru: "Магистр", en: "Magic-User" },
      hd: 4, maxLevel: 14, xp: XP["magic-user"], attack: ATTACK["magic-user"], saves: SAVES["magic-user"],
      weapon: "1d4", weaponName: { ru: "кинжал", en: "dagger" },
      baseAc: 9, prime: "int", spells: "magic-user", slots: SPELL_SLOTS["magic-user"],
      traits: TRAITS["magic-user"],
      desc: { ru: "Знает цену слову — и платит ею.", en: "Knows the price of a word, and pays it." }
    },
    {
      id: "thief", group: "thief", raceId: "human",
      name: { ru: "Вор", en: "Thief" },
      hd: 4, maxLevel: 14, xp: XP.thief, attack: ATTACK.thief, saves: SAVES.thief,
      weapon: "1d6", weaponName: { ru: "короткий меч", en: "short sword" },
      baseAc: 7, prime: "dex",
      abilities: ["backstab", "thiefSkills"],
      traits: TRAITS.thief,
      desc: { ru: "Замок не запирает, а задаёт вопрос.", en: "A lock does not bar; it asks a question." }
    },
    {
      id: "dwarf", group: "fighter", raceId: "dwarf",
      name: { ru: "Дварф", en: "Dwarf" },
      hd: 8, maxLevel: 12, xp: XP.dwarf, attack: ATTACK.fighter, saves: SAVES.dwarf,
      weapon: "1d8", weaponName: { ru: "боевой топор", en: "battle axe" },
      baseAc: 4, prime: "str",
      abilities: ["stonework"],
      traits: TRAITS.dwarf,
      desc: { ru: "Под землёй нет никого упрямее.", en: "Underground, no one is more stubborn." }
    },
    {
      id: "elf", group: "fighter", raceId: "elf",
      name: { ru: "Эльф", en: "Elf" },
      hd: 8, maxLevel: 10, xp: XP.elf, attack: ATTACK.fighter, saves: SAVES.elf,
      weapon: "1d8", weaponName: { ru: "длинный меч", en: "long sword" },
      baseAc: 5, prime: ["str", "int"], spells: "magic-user", slots: SPELL_SLOTS["magic-user"],
      traits: TRAITS.elf,
      desc: { ru: "Меч и заклинание в одной руке.", en: "Sword and spell in one hand." }
    },
    {
      id: "halfling", group: "thief", raceId: "halfling",
      name: { ru: "Полурослик", en: "Halfling" },
      hd: 6, maxLevel: 8, xp: XP.halfling, attack: ATTACK.fighter, saves: SAVES.halfling,
      weapon: "1d6", weaponName: { ru: "короткий меч", en: "short sword" },
      baseAc: 6, prime: ["dex", "str"],
      abilities: ["hideOutdoors"],
      traits: TRAITS.halfling,
      desc: { ru: "Маленький, но очень трудная цель.", en: "Small, and a very hard target." }
    }
  ];

  function klass(id) {
    for (var i = 0; i < CLASSES.length; i++) if (CLASSES[i].id === id) return CLASSES[i];
    return null;
  }

  /* --- Монстры --------------------------------------------------------- */

  var MONSTERS = {
    kobold: {
      id: "kobold", name: { ru: "Кобольд", en: "Kobold" },
      cry: { ru: 'Стой! Это моё! Всё моё!', en: 'Stop! Mine! All mine!' },
      hd: "1/2", hp: 3, ac: 7, thac0: 19, attacks: ["1d3"], xp: 10, morale: 6,
      desc: { ru: "Мелкий злобный ящеролюд с рогатым шлемом и ржавым копьём.", en: "A small vicious lizard-man in a horned helmet with a rusty spear." }
    },
    rat: {
      id: "rat", name: { ru: "Гигантская крыса", en: "Giant Rat" },
      cry: { ru: 'Из темноты — сухой визг и стук когтей.', en: 'A dry squeal and the click of claws come out of the dark.' },
      hd: "1/2", hp: 4, ac: 7, thac0: 19, attacks: ["1d2"], xp: 12, morale: 5,
      special: "disease",
      desc: { ru: "Размером с собаку, с жёлтыми зубами и дурными намерениями.", en: "Dog-sized, with yellow teeth and bad intentions." }
    },
    goblin: {
      id: "goblin", name: { ru: "Гоблин", en: "Goblin" },
      cry: { ru: 'Ещё один! Бей по коленям!', en: 'Another one! Hit the knees!' },
      hd: "1-1", hp: 4, ac: 6, thac0: 19, attacks: ["1d4"], xp: 20, morale: 7,
      desc: { ru: "Кривой, жилистый, с тесаком и очень плохим характером.", en: "Crooked and wiry, with a cleaver and a very bad temper." }
    },
    stirge: {
      id: "stirge", name: { ru: "Кровосос", en: "Stirge" },
      cry: { ru: 'Кровосос садится на потолок и ждёт.', en: 'The stirge settles on the ceiling and waits.' },
      hd: "1+1", hp: 5, ac: 8, thac0: 18, attacks: ["1d3"], xp: 40, morale: 8,
      special: "drain",
      desc: { ru: "Кожистый комар величиной с кошку, пьёт кровь.", en: "A leathery mosquito the size of a cat, drinking blood." }
    },
    skeleton: {
      id: "skeleton", name: { ru: "Скелет", en: "Skeleton" }, weakness: "blunt",
      cry: { ru: 'Кости стучат, как счётчик: раз, два, три.', en: 'The bones click like a counter: one, two, three.' },
      hd: "1", hp: 6, ac: 7, thac0: 19, attacks: ["1d6"], xp: 30, morale: 12,
      undead: true, halfFromEdged: true,
      desc: { ru: "Кости, собранные чужой волей; не спит и не отступает.", en: "Bones assembled by another's will; it neither sleeps nor retreats." }
    },
    orc: {
      id: "orc", name: { ru: "Орк", en: "Orc" },
      cry: { ru: 'Орк сплёвывает и поднимает тесак.', en: 'The orc spits and raises its cleaver.' },
      hd: "1", hp: 7, ac: 6, thac0: 19, attacks: ["1d6"], xp: 30, morale: 8,
      desc: { ru: "Тяжёлый, клыкастый, в кольчуге из чужих колец.", en: "Heavy and tusked, in a mail of other people's rings." }
    },
    hobgoblin: {
      id: "hobgoblin", name: { ru: "Хобгоблин", en: "Hobgoblin" },
      cry: { ru: '«Дисциплина», — говорит хобгоблин и поднимает щит.', en: '"Discipline," says the hobgoblin, and raises its shield.' },
      hd: "1+1", hp: 8, ac: 5, thac0: 18, attacks: ["1d6"], xp: 40, morale: 8,
      desc: { ru: "Дисциплинированный и злой: война у него ремесло.", en: "Disciplined and cruel: war is his trade." }
    },
    ghoul: {
      id: "ghoul", name: { ru: "Упырь", en: "Ghoul" }, weakness: "light",
      cry: { ru: 'Оно произносит ваше имя — без голоса.', en: 'It speaks your name without a voice.' },
      hd: "2", hp: 10, ac: 6, thac0: 18, attacks: ["1d4", "1d4"], xp: 90, morale: 9,
      undead: true, special: "paralysis",
      desc: { ru: "Пахнет землёй и мясом; его прикосновение отнимает движение.", en: "Smells of earth and meat; its touch takes away movement." }
    },
    bugbear: {
      id: "bugbear", name: { ru: "Багбир", en: "Bugbear" },
      cry: { ru: 'Багбир выходит из тени там, где её не было.', en: 'The bugbear steps out of a shadow that was not there.' },
      hd: "3+1", hp: 15, ac: 5, thac0: 17, attacks: ["2d4"], xp: 135, morale: 9,
      desc: { ru: "Мохнатая гора мышц, которая умеет подкрадываться.", en: "A shaggy mountain of muscle that knows how to sneak." }
    },
    ogre: {
      id: "ogre", name: { ru: "Огр", en: "Ogre" },
      cry: { ru: '«Маленький. Вкусный. Иди сюда».', en: '"Small. Tasty. Come here."' },
      hd: "4+1", hp: 18, ac: 5, thac0: 16, attacks: ["1d8"], xp: 250, morale: 10,
      desc: { ru: "Дубина, шкуры и аппетит без меры.", en: "A club, hides and an appetite without measure." }
    },
    owlbear: {
      id: "owlbear", name: { ru: "Совомедведь", en: "Owlbear" }, weakness: "fire",
      cry: { ru: 'Совомедведь щёлкает клювом и бьёт лапой в пол.', en: 'The owlbear snaps its beak and strikes the floor.' },
      hd: "5", hp: 20, ac: 5, thac0: 15, attacks: ["1d6", "1d6"], xp: 350, morale: 10,
      special: "hug",
      desc: { ru: "Клюв, перья и медвежья злость; обнимает так, что трещат рёбра.", en: "Beak, feathers and a bear's rage; its hug cracks ribs." }
    },
    wight: {
      id: "wight", name: { ru: "Умертвие", en: "Wight" }, weakness: "light",
      cry: { ru: 'Умертвие поднимает руку: «Останься». Слово пахнет землёй.', en: 'The wight raises a hand: "Stay." The word smells of earth.' },
      hd: "4+3", hp: 12, ac: 6, thac0: 17, attacks: ["1d4"], xp: 450, morale: 11,
      undead: true, special: "drain",
      desc: { ru: "Тёмная фигура в лохмотьях; её касание тянет жизнь.", en: "A dark figure in rags; its touch pulls life away." }
    },
    gargoyle: {
      id: "gargoyle", name: { ru: "Гаргулья", en: "Gargoyle" },
      cry: { ru: 'Камень поворачивает голову. Пыль сыплется с плеч.', en: 'The stone turns its head. Dust falls from its shoulders.' },
      hd: "4+4", hp: 20, ac: 5, thac0: 16, attacks: ["1d4", "1d6"], xp: 400, morale: 11,
      magicToHit: true,
      desc: { ru: "Каменная тварь, которая притворялась статуей.", en: "A stone beast that pretended to be a statue." }
    },
    wraith: {
      id: "wraith", name: { ru: "Призрак", en: "Wraith" },
      cry: { ru: 'Призрак не говорит. В голове звучит: «Ты уже был здесь».', en: 'The wraith does not speak. In your head: "You have been here before."' },
      hd: "5+3", hp: 15, ac: 6, thac0: 16, attacks: ["1d6"], xp: 600, morale: 12,
      undead: true, special: "drain",
      desc: { ru: "Тень без лица, холодная, как чужая могила.", en: "A faceless shadow, cold as another's grave." }
    },
    mummy: {
      id: "mummy", name: { ru: "Мумия", en: "Mummy" }, weakness: "fire",
      cry: { ru: 'Из бинтов вырывается вздох, которому триста лет.', en: 'A sigh three hundred years old escapes the bandages.' },
      hd: "6+3", hp: 20, ac: 5, thac0: 14, attacks: ["1d8"], xp: 700, morale: 12,
      undead: true, special: "mummyRot",
      desc: { ru: "Пропитанная смолой вечность, идущая на тебя.", en: "Resin-soaked eternity walking toward you." }
    },
    troll: {
      id: "troll", name: { ru: "Тролль", en: "Troll" }, weakness: "fire",
      cry: { ru: '«Ещё один обед», — говорит тролль и улыбается.', en: '"Another meal," says the troll, and smiles.' },
      hd: "6+6", hp: 28, ac: 4, thac0: 14, attacks: ["1d4+3", "1d4+3"], xp: 900, morale: 11,
      special: "regeneration",
      desc: { ru: "Регенерирует и не понимает, почему вы ещё живы.", en: "Regenerates, and cannot see why you are still alive." }
    },
    basilisk: {
      id: "basilisk", name: { ru: "Василиск", en: "Basilisk" },
      cry: { ru: 'Василиск моргает. Один раз. Этого достаточно.', en: 'The basilisk blinks. Once. That is enough.' },
      hd: "6+1", hp: 28, ac: 4, thac0: 13, attacks: ["1d8"], xp: 900, morale: 10,
      special: "petrify",
      desc: { ru: "Взгляд обращает в камень; подходить нужно с закрытыми глазами.", en: "Its gaze turns flesh to stone; you must approach blind." }
    },
    lich: {
      id: "lich", name: { ru: "Хозяин Дома", en: "Master of the House" },
      cry: { ru: '«Ты пришёл за именем, — говорит он. — Я его помню».', en: '"You came for a name," he says. "I remember it."' },
      hd: "11", hp: 24, ac: 6, thac0: 15, attacks: ["1d6"], xp: 4000, morale: 15,
      undead: true, special: "paralysis", boss: true, spells: true,
      desc: { ru: "Тот, кто не согласился умирать, и Дом согласился с ним.", en: "One who refused to die, and the House agreed with him." }
    },
    zombie: {
      id: "zombie", name: { ru: "Зомби", en: "Zombie" }, weakness: "blunt",
      cry: { ru: 'Зомби тянется к вам, не поднимая головы.', en: 'The zombie reaches for you without lifting its head.' },
      hd: "2", hp: 9, ac: 8, thac0: 18, attacks: ["1d8"], xp: 20, morale: 12,
      undead: true,
      desc: { ru: "Мёртвый крестьянин, которого подняли без спешки и без воли. Идёт, пока держат ноги.", en: "A dead peasant raised without haste or will. It walks as long as its legs hold." }
    },
    drowned: {
      id: "drowned", name: { ru: "Утопленница", en: "Drowned Woman" }, weakness: "light",
      cry: { ru: 'Из воды по грудь поднимается женщина в мокром платье. Она не дышит.', en: 'A woman in a soaked dress rises waist-deep from the water. She does not breathe.' },
      hd: "3", hp: 14, ac: 7, thac0: 17, attacks: ["1d6"], xp: 85, morale: 12,
      undead: true,
      desc: { ru: "Утонувшая служанка, которая до сих пор ждёт приказа. Вода стекает с неё, не касаясь пола.", en: "A drowned maid who still waits for orders. Water runs off her without touching the floor." }
    },
    carrion: {
      id: "carrion", name: { ru: "Падальщик", en: "Carrion Crawler" },
      cry: { ru: 'Щупальца тянутся к вам раньше, чем тело.', en: 'The tentacles reach you before the body does.' },
      hd: "3+1", hp: 14, ac: 7, thac0: 17, attacks: ["1d4"], xp: 75, morale: 9,
      special: "paralysis",
      desc: { ru: "Многоножка с щупальцами, от прикосновения которых цепенеет тело. Питается тем, что не убежало.", en: "A centipede whose tentacles numb the body. It feeds on whatever fails to run." }
    },
    ghast: {
      id: "ghast", name: { ru: "Упырь-гаст", en: "Ghast" },
      cry: { ru: 'Вонь идёт раньше него. Он уже рядом.', en: 'The stench arrives before it. It is already close.' },
      hd: "4", hp: 18, ac: 4, thac0: 16, attacks: ["1d4", "1d4"], xp: 175, morale: 11,
      undead: true, special: "paralysis",
      desc: { ru: "Упырь, который голодал слишком долго. Вонь идёт раньше него, а паралич — вместе с когтями.", en: "A ghoul that starved too long. Its stench arrives first; paralysis comes with the claws." }
    },
    shadow: {
      id: "shadow", name: { ru: "Тень", en: "Shadow" },
      cry: { ru: 'Тень повторяет ваш шаг и улыбается.', en: 'The shadow repeats your step and smiles.' },
      hd: "3+3", hp: 16, ac: 7, thac0: 17, attacks: ["1d4"], xp: 125, morale: 12,
      undead: true, special: "drain",
      desc: { ru: "Плоская темнота без лица. Её касание тянет не кровь, а силу.", en: "Flat darkness without a face. Its touch pulls not blood but strength." }
    },
    wolf: {
      id: "wolf", name: { ru: "Волк", en: "Wolf" },
      cry: { ru: 'Волк не рычит. Он просто идёт на вас.', en: 'The wolf does not growl. It simply comes at you.' },
      hd: "2+2", hp: 12, ac: 7, thac0: 18, attacks: ["1d6"], xp: 50, morale: 8,
      desc: { ru: "Худой, мокрый и очень голодный. Охотится стаей, даже если стая осталась одна.", en: "Lean, wet and very hungry. It hunts as a pack even when the pack is gone." }
    },
    bandit: {
      id: "bandit", name: { ru: "Разбойник", en: "Bandit" },
      cry: { ru: '«Кошелёк или имя. Выбирай».', en: '"Purse or name. Choose."' },
      hd: "1", hp: 6, ac: 6, thac0: 19, attacks: ["1d6"], xp: 15, morale: 8,
      desc: { ru: "Человек с ножом и своей правдой. Берёт золото, пока не встретит сталь.", en: "A man with a knife and his own truth. Takes gold until he meets steel." }
    },
    cultist: {
      id: "cultist", name: { ru: "Сектант", en: "Cultist" },
      cry: { ru: '«Луна уже смотрит», — говорит сектант и поднимает нож.', en: '"The moon is already watching," says the cultist, and lifts the knife.' },
      hd: "1", hp: 5, ac: 7, thac0: 19, attacks: ["1d6"], xp: 15, morale: 9,
      desc: { ru: "Поёт гимн луне и верит, что та отвечает. Иногда действительно отвечает.", en: "Sings a hymn to the moon and believes it answers. Sometimes it does." }
    },
    werewolf: {
      id: "werewolf", name: { ru: "Оборотень", en: "Werewolf" },
      cry: { ru: '«Уходи, — говорит зверь человеческим голосом. — Пока я прошу».', en: '"Leave," says the beast in a human voice. "While I am asking."' },
      hd: "4", hp: 18, ac: 5, thac0: 16, attacks: ["2d4"], xp: 200, morale: 10,
      magicToHit: true,
      desc: { ru: "Человек, который перестал выбирать, когда меняться. Обычная сталь ему не указ.", en: "A person who stopped choosing when to change. Ordinary steel means nothing to it." }
    },
    minotaur: {
      id: "minotaur", name: { ru: "Минотавр", en: "Minotaur" },
      cry: { ru: 'Рёв бьёт в стены и возвращается втрое громче.', en: 'The roar strikes the walls and returns three times louder.' },
      hd: "6", hp: 27, ac: 6, thac0: 14, attacks: ["1d6", "1d6"], xp: 450, morale: 12,
      desc: { ru: "Бык с человеческими руками и старым лабиринтом в голове. Рвёт и бодает.", en: "A bull with human hands and an old labyrinth in its head. It gores and tears." }
    },
    gelatinous: {
      id: "gelatinous", name: { ru: "Студень", en: "Gelatinous Cube" },
      cry: { ru: 'Студень медленно поворачивает прозрачное тело.', en: 'The cube slowly turns its transparent body.' },
      hd: "4", hp: 18, ac: 8, thac0: 16, attacks: ["2d4"], xp: 125, morale: 12,
      special: "paralysis",
      desc: { ru: "Прозрачный куб, который медленно чистит коридор. Внутри видны чужие кошели и кости.", en: "A transparent cube slowly cleaning the corridor. Other people's purses and bones float inside." }
    },
    spectre: {
      id: "spectre", name: { ru: "Спектр", en: "Spectre" },
      cry: { ru: 'Спектр шепчет список имён. Ваше — в конце.', en: 'The spectre whispers a list of names. Yours is last.' },
      hd: "6+3", hp: 27, ac: 4, thac0: 14, attacks: ["1d8"], xp: 725, morale: 12,
      undead: true, special: "drain",
      desc: { ru: "Тень умершего, которая помнит только голод. Её удар отнимает жизнь вместе с уровнем.", en: "A dead shadow that remembers only hunger. Its blow takes life and a level with it." }
    },
    manticore: {
      id: "manticore", name: { ru: "Мантикора", en: "Manticore" },
      cry: { ru: 'Мантикора смеётся человеческим, слишком человеческим смехом.', en: 'The manticore laughs a human, far too human laugh.' },
      hd: "6+3", hp: 25, ac: 4, thac0: 14, attacks: ["1d4", "1d4", "1d6"], xp: 725, morale: 11,
      desc: { ru: "Лев с крыльями и человечьим лицом. Смеётся и бьёт когтями и хвостом.", en: "A lion with wings and a human face. It laughs and strikes with claws and tail." }
    },
    chimera: {
      id: "chimera", name: { ru: "Химера", en: "Chimera" },
      cry: { ru: 'Три глотки рычат вразнобой, и все смотрят на вас.', en: 'Three throats snarl out of time, and all of them watch you.' },
      hd: "9", hp: 40, ac: 4, thac0: 12, attacks: ["1d4", "1d4", "2d6"], xp: 1100, morale: 12,
      desc: { ru: "Лев, козёл и дракон, собранные в одно злое целое. Рвёт когтями и бодает.", en: "Lion, goat and dragon assembled into one cruel whole. It tears and gores." }
    }
  };

  var DIRS = [
    { id: "north", ru: "вперёд", en: "forward" },
    { id: "east", ru: "вправо", en: "right" },
    { id: "south", ru: "назад", en: "back" },
    { id: "west", ru: "влево", en: "left" }
  ];

  var SEALS = {
    bone: { ru: "Печать Кости", en: "Bone Seal" },
    ash: { ru: "Печать Крови", en: "Blood Seal" },
    ember: { ru: "Печать Стали", en: "Steel Seal" }
  };

  root.RULES = {
    ABILITY_NAMES: ABILITY_NAMES,
    ABILITY_ORDER: ABILITY_ORDER,
    RACES: RACES,
    CLASSES: CLASSES,
    SPELLS: SPELLS,
    SPELL_SLOTS: SPELL_SLOTS,
    THIEF_SKILLS: THIEF_SKILLS,
    MONSTERS: MONSTERS,
    XP_TABLES: XP,
    DIRS: DIRS,
    SEALS: SEALS,
    race: race,
    klass: klass,
    atLevel: atLevel,
    xpBonus: xpBonus,
    mod: mod,
    strHit: strHit,
    strDmg: strDmg,
    dexAc: dexAc,
    conHp: conHp
  };
})(window);
