/* Правила в духе AD&D 1-й редакции: расы, классы, таблицы, заклинания.
   Это упрощённая адаптация, а не перепечатка правил. */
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

  /* Модификаторы: урон/попадание по Силе, AC по Ловкости, HP по Телосложению. */
  var STR_TO_HIT = { 3: -3, 4: -2, 5: -2, 6: -1, 7: -1, 8: 0, 15: 0, 16: 0, 17: 1, 18: 1, 19: 2 };
  var STR_DMG = { 3: -1, 4: -1, 5: -1, 6: 0, 7: 0, 8: 0, 15: 0, 16: 1, 17: 1, 18: 2, 19: 3 };
  var DEX_AC = { 3: -3, 4: -2, 5: -2, 6: -1, 7: -1, 8: 0, 14: 0, 15: 1, 16: 1, 17: 2, 18: 2, 19: 3 };
  var CON_HP = { 3: -2, 4: -1, 5: -1, 6: -1, 7: 0, 14: 0, 15: 1, 16: 2, 17: 2, 18: 2, 19: 3 };

  function tableLookup(table, value) {
    var keys = Object.keys(table).map(Number).sort(function (a, b) { return a - b; });
    var result = 0;
    for (var i = 0; i < keys.length; i++) {
      if (value >= keys[i]) result = table[keys[i]];
    }
    return result;
  }

  function strHit(v) { return tableLookup(STR_TO_HIT, v); }
  function strDmg(v) { return tableLookup(STR_DMG, v); }
  function dexAc(v) { return tableLookup(DEX_AC, v); }
  function conHp(v) { return tableLookup(CON_HP, v); }

  /* --- Расы ----------------------------------------------------------- */

  var RACES = [
    {
      id: "human",
      name: { ru: "Человек", en: "Human" },
      mods: {},
      infravision: 0,
      limits: {},
      classes: null,
      traits: [
        { ru: "Без ограничений по классам и уровням.", en: "No class or level limits." }
      ],
      desc: {
        ru: "Их век короток, зато ни один потолок их не держит.",
        en: "Their years are short, but no ceiling holds them."
      }
    },
    {
      id: "dwarf",
      name: { ru: "Дварф", en: "Dwarf" },
      mods: { con: 1, cha: -1 },
      infravision: 60,
      limits: { fighter: 9, thief: 12, assassin: 9, cleric: 8 },
      classes: ["fighter", "thief", "assassin", "cleric"],
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Чует уклон и каменную кладку: 2 из 6.", en: "Detects slopes and stonework: 2 in 6." },
        { ru: "+1 к спасброскам против магии и яда.", en: "+1 to saves against magic and poison." },
        { ru: "Предел уровней: воин 9, вор 12, убийца 9, клирик 8.", en: "Level limits: fighter 9, thief 12, assassin 9, cleric 8." }
      ],
      desc: {
        ru: "Камень помнит их шаги, а они помнят камень.",
        en: "Stone remembers their steps, and they remember stone."
      }
    },
    {
      id: "elf",
      name: { ru: "Эльф", en: "Elf" },
      mods: { dex: 1, con: -1 },
      infravision: 60,
      limits: { fighter: 7, "magic-user": 11, thief: 12, assassin: 10 },
      classes: ["fighter", "magic-user", "thief", "assassin"],
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Тайные двери: 1 из 6 мимоходом, 2 из 6 при поиске.", en: "Secret doors: 1 in 6 in passing, 2 in 6 when searching." },
        { ru: "Сопротивление сну и очарованию: 90%.", en: "90% resistance to sleep and charm." },
        { ru: "+1 к попаданию мечом и луком.", en: "+1 to hit with sword and bow." },
        { ru: "Предел уровней: воин 7, магистр 11, вор 12, убийца 10.", en: "Level limits: fighter 7, magic-user 11, thief 12, assassin 10." }
      ],
      desc: {
        ru: "Живут так долго, что успевают заскучать по чужим войнам.",
        en: "They live so long they grow bored with other people's wars."
      }
    },
    {
      id: "gnome",
      name: { ru: "Гном", en: "Gnome" },
      mods: { int: 1, wis: -1 },
      infravision: 60,
      limits: { fighter: 6, illusionist: 7, thief: 12, assassin: 8, cleric: 7 },
      classes: ["fighter", "illusionist", "thief", "assassin", "cleric"],
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Чует уклон и кладку: 2 из 6; видит иллюзии насквозь.", en: "Detects slopes and stonework: 2 in 6; sees through illusions." },
        { ru: "+1 к спасброскам против магии.", en: "+1 to saves against magic." },
        { ru: "Предел уровней: воин 6, иллюзионист 7, вор 12, убийца 8.", en: "Level limits: fighter 6, illusionist 7, thief 12, assassin 8." }
      ],
      desc: {
        ru: "Маленькие, упрямые и опасно изобретательные.",
        en: "Small, stubborn and dangerously inventive."
      }
    },
    {
      id: "half-elf",
      name: { ru: "Полуэльф", en: "Half-Elf" },
      mods: { dex: 1 },
      infravision: 60,
      limits: { fighter: 8, ranger: 8, "magic-user": 9, cleric: 7, druid: 9, thief: 12, assassin: 11 },
      classes: ["fighter", "ranger", "magic-user", "cleric", "druid", "thief", "assassin"],
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Тайные двери: 1 из 6 мимоходом, 2 из 6 при поиске.", en: "Secret doors: 1 in 6 in passing, 2 in 6 when searching." },
        { ru: "Сопротивление сну и очарованию: 30%.", en: "30% resistance to sleep and charm." },
        { ru: "Предел уровней: воин 8, следопыт 8, магистр 9, клирик 7.", en: "Level limits: fighter 8, ranger 8, magic-user 9, cleric 7." }
      ],
      desc: {
        ru: "Ни там, ни здесь — и потому всюду чужие.",
        en: "Neither here nor there, and therefore everywhere a stranger."
      }
    },
    {
      id: "halfling",
      name: { ru: "Полурослик", en: "Halfling" },
      mods: { dex: 1, str: -1 },
      infravision: 30,
      limits: { fighter: 6, thief: 12 },
      classes: ["fighter", "thief"],
      traits: [
        { ru: "Инфравидение 30 футов.", en: "Infravision 30 ft." },
        { ru: "+1 к инициативе; трудно заметить в укрытии.", en: "+1 to initiative; hard to spot when hidden." },
        { ru: "+2 к спасброскам против магии и яда.", en: "+2 to saves against magic and poison." },
        { ru: "Предел уровней: воин 6, вор 12.", en: "Level limits: fighter 6, thief 12." }
      ],
      desc: {
        ru: "Лучше уйти незамеченным, чем драться за право остаться.",
        en: "Better to slip away than fight for the right to stay."
      }
    },
    {
      id: "half-orc",
      name: { ru: "Полуорк", en: "Half-Orc" },
      mods: { str: 1, cha: -1 },
      infravision: 60,
      limits: { fighter: 10, thief: 12, assassin: 12, cleric: 5 },
      classes: ["fighter", "thief", "assassin", "cleric"],
      traits: [
        { ru: "Инфравидение 60 футов.", en: "Infravision 60 ft." },
        { ru: "Предел уровней: воин 10, вор 12, убийца 12, клирик 5.", en: "Level limits: fighter 10, thief 12, assassin 12, cleric 5." }
      ],
      desc: {
        ru: "Носит чужое имя, но своё упрямство.",
        en: "Bears another's name, but his own stubbornness."
      }
    }
  ];

  /* --- Классы --------------------------------------------------------- */

  /* Таблицы 1-й редакции, ужатые примерно втрое: в подземелье один герой,
     а не отряд из шести, иначе до 2-го уровня не дожить. */
  var XP_TABLES = {
    fighter: [0, 180, 400, 750, 1300, 2200, 3600, 6000, 9000, 14000, 20000, 28000],
    paladin: [0, 220, 500, 950, 1700, 2900, 5000, 8200, 12500, 19000, 25000, 33000],
    ranger: [0, 200, 460, 880, 1600, 2700, 4800, 7800, 12000, 17500, 23000, 31000],
    cleric: [0, 150, 340, 640, 1100, 1900, 3100, 5200, 8000, 12000, 17000, 23000],
    druid: [0, 180, 400, 750, 1300, 2200, 3600, 6000, 9000, 13000, 18000, 24000],
    "magic-user": [0, 190, 430, 820, 1450, 2500, 4200, 6800, 10000, 15000, 21000, 28000],
    illusionist: [0, 185, 420, 800, 1400, 2400, 4000, 6500, 9800, 14500, 20000, 27000],
    thief: [0, 120, 280, 520, 900, 1500, 2600, 4300, 6800, 10000, 14000, 19000],
    assassin: [0, 150, 340, 640, 1100, 1900, 3200, 5300, 8500, 12500, 17500, 23000],
    monk: [0, 180, 400, 750, 1300, 2200, 3600, 6000, 9000, 13000, 18000, 24000]
  };

  var THAC0 = {
    fighter: [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9],
    cleric: [20, 20, 20, 18, 18, 16, 16, 14, 14, 12, 12, 10],
    thief: [20, 20, 20, 19, 19, 18, 18, 17, 17, 16, 16, 15],
    "magic-user": [20, 20, 20, 20, 19, 19, 19, 18, 18, 18, 17, 17]
  };

  var CLASSES = [
    {
      id: "fighter", group: "fighter",
      name: { ru: "Воин", en: "Fighter" },
      hd: 10, xp: XP_TABLES.fighter, thac0: THAC0.fighter,
      saves: { ppd: 14, pp: 15, rsw: 16, bw: 17, sp: 17 }, saveStep: 2,
      weapon: "1d8", weaponName: { ru: "длинный меч", en: "long sword" },
      baseAc: 3, prime: "str",
      traits: [
        { ru: "Лучший THAC0 и больше всех хитов.", en: "Best THAC0 and the most hit points." },
        { ru: "С 7-го уровня — вторая атака через ход.", en: "From 7th level: a second attack every other round." }
      ],
      desc: { ru: "Сталь, щит и здравый смысл.", en: "Steel, shield and common sense." }
    },
    {
      id: "paladin", group: "fighter",
      name: { ru: "Паладин", en: "Paladin" },
      hd: 10, xp: XP_TABLES.paladin, thac0: THAC0.fighter,
      saves: { ppd: 12, pp: 13, rsw: 14, bw: 15, sp: 15 }, saveStep: 2,
      weapon: "1d8", weaponName: { ru: "длинный меч", en: "long sword" },
      baseAc: 2, prime: "str",
      humanOnly: true,
      abilities: ["layOnHands", "turnUndead", "aura"],
      traits: [
        { ru: "+2 ко всем спасброскам.", en: "+2 to all saving throws." },
        { ru: "Возложение рук: лечит 2 HP за уровень, раз в день.", en: "Lay on hands: heals 2 HP per level, once a day." },
        { ru: "Изгоняет нежить как клирик на два уровня ниже.", en: "Turns undead as a cleric two levels lower." },
        { ru: "Только человек.", en: "Human only." }
      ],
      desc: { ru: "Свет, который слишком ярко горит.", en: "A light that burns too brightly." }
    },
    {
      id: "ranger", group: "fighter",
      name: { ru: "Следопыт", en: "Ranger" },
      hd: 10, xp: XP_TABLES.ranger, thac0: THAC0.fighter,
      saves: { ppd: 14, pp: 15, rsw: 16, bw: 17, sp: 17 }, saveStep: 2,
      weapon: "1d8", weaponName: { ru: "длинный меч", en: "long sword" },
      baseAc: 4, prime: "str",
      abilities: ["giantSlayer", "tracking"],
      races: ["human", "half-elf"],
      traits: [
        { ru: "+1 урона за уровень против великанов и гоблиноидов.", en: "+1 damage per level against giants and goblinoids." },
        { ru: "Читает следы и замечает засады.", en: "Reads tracks and spots ambushes." },
        { ru: "Человек или полуэльф.", en: "Human or half-elf." }
      ],
      desc: { ru: "Дом там, где кончается дорога.", en: "Home is where the road ends." }
    },
    {
      id: "cleric", group: "cleric",
      name: { ru: "Клирик", en: "Cleric" },
      hd: 8, xp: XP_TABLES.cleric, thac0: THAC0.cleric,
      saves: { ppd: 10, pp: 13, rsw: 14, bw: 16, sp: 15 }, saveStep: 3,
      weapon: "1d6+1", weaponName: { ru: "булава", en: "mace" },
      baseAc: 3, prime: "wis",
      spells: "cleric", abilities: ["turnUndead"],
      traits: [
        { ru: "Заклинания, изгнание нежити.", en: "Spells and turning undead." },
        { ru: "Носит доспех и щит, бьёт булавой.", en: "Wears armour and shield, wields a mace." }
      ],
      desc: { ru: "Молитва громче клинка.", en: "A prayer is louder than a blade." }
    },
    {
      id: "druid", group: "cleric",
      name: { ru: "Друид", en: "Druid" },
      hd: 8, xp: XP_TABLES.druid, thac0: THAC0.cleric,
      saves: { ppd: 10, pp: 13, rsw: 14, bw: 16, sp: 15 }, saveStep: 3,
      weapon: "1d6", weaponName: { ru: "серп", en: "sickle" },
      baseAc: 7, prime: "wis",
      spells: "druid",
      traits: [
        { ru: "Заклинания природы: лечение, путы, кора.", en: "Nature spells: healing, entangle, bark skin." },
        { ru: "Не носит металлических доспехов.", en: "Wears no metal armour." }
      ],
      desc: { ru: "Слушает то, что старше людей.", en: "Listens to what is older than people." }
    },
    {
      id: "magic-user", group: "magic-user",
      name: { ru: "Магистр", en: "Magic-User" },
      hd: 4, xp: XP_TABLES["magic-user"], thac0: THAC0["magic-user"],
      saves: { ppd: 14, pp: 13, rsw: 11, bw: 15, sp: 12 }, saveStep: 3,
      weapon: "1d4", weaponName: { ru: "кинжал", en: "dagger" },
      baseAc: 8, prime: "int",
      spells: "magic-user",
      traits: [
        { ru: "Сильнейшие заклинания урона, но мало хитов.", en: "The strongest damage spells, but few hit points." },
        { ru: "Без брони, только кинжал.", en: "No armour, dagger only." }
      ],
      desc: { ru: "Знает цену слову — и платит ею.", en: "Knows the price of a word, and pays it." }
    },
    {
      id: "illusionist", group: "magic-user",
      name: { ru: "Иллюзионист", en: "Illusionist" },
      hd: 4, xp: XP_TABLES.illusionist, thac0: THAC0["magic-user"],
      saves: { ppd: 14, pp: 13, rsw: 11, bw: 15, sp: 12 }, saveStep: 3,
      weapon: "1d4", weaponName: { ru: "кинжал", en: "dagger" },
      baseAc: 8, prime: "int",
      spells: "illusionist",
      races: ["human", "gnome"],
      traits: [
        { ru: "Морок, размытие, цветной веер — бой без крови.", en: "Phantoms, blur, colour spray — a fight without blood." },
        { ru: "Человек или гном.", en: "Human or gnome." }
      ],
      desc: { ru: "Правда — вопрос договорённости.", en: "Truth is a matter of agreement." }
    },
    {
      id: "thief", group: "thief",
      name: { ru: "Вор", en: "Thief" },
      hd: 6, xp: XP_TABLES.thief, thac0: THAC0.thief,
      saves: { ppd: 13, pp: 12, rsw: 14, bw: 16, sp: 15 }, saveStep: 3,
      weapon: "1d6", weaponName: { ru: "короткий меч", en: "short sword" },
      baseAc: 5, prime: "dex",
      abilities: ["backstab", "thiefSkills"],
      traits: [
        { ru: "Удар в спину: вдвое больше урона из укрытия.", en: "Backstab: double damage from hiding." },
        { ru: "Взлом, ловушки, скрытность, лазание.", en: "Locks, traps, stealth, climbing." }
      ],
      desc: { ru: "Замок не запирает, а задаёт вопрос.", en: "A lock does not bar; it asks a question." }
    },
    {
      id: "assassin", group: "thief",
      name: { ru: "Убийца", en: "Assassin" },
      hd: 6, xp: XP_TABLES.assassin, thac0: THAC0.thief,
      saves: { ppd: 13, pp: 12, rsw: 14, bw: 16, sp: 15 }, saveStep: 3,
      weapon: "1d6", weaponName: { ru: "короткий меч", en: "short sword" },
      baseAc: 5, prime: "dex",
      abilities: ["backstab", "thiefSkills", "assassinate"],
      traits: [
        { ru: "Удар в спину и попытка умерщвления.", en: "Backstab and an attempt at instant death." },
        { ru: "Маскировка под чужого.", en: "Disguise as someone else." }
      ],
      desc: { ru: "Работа требует точности, а не злости.", en: "The work asks for precision, not anger." }
    },
    {
      id: "monk", group: "monk",
      name: { ru: "Монах", en: "Monk" },
      hd: 4, xp: XP_TABLES.monk, thac0: THAC0.thief,
      saves: { ppd: 12, pp: 12, rsw: 14, bw: 16, sp: 14 }, saveStep: 3,
      weapon: "1d6", weaponName: { ru: "кулак", en: "open hand" },
      baseAc: 10, prime: "dex",
      abilities: ["monkAc", "monkUnarmed"],
      humanOnly: true,
      traits: [
        { ru: "AC растёт с уровнем, кулак бьёт сильнее.", en: "AC improves with level, and the fist hits harder." },
        { ru: "Не носит доспехов и щитов.", en: "No armour or shields." },
        { ru: "Только человек.", en: "Human only." }
      ],
      desc: { ru: "Дисциплина — это тоже оружие.", en: "Discipline is a weapon too." }
    }
  ];

  /* --- Заклинания ------------------------------------------------------ */

  var SPELLS = {
    cureWounds: {
      id: "cureWounds", level: 1, classes: ["cleric", "druid"],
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
      name: { ru: "Удержание личности", en: "Hold Person" },
      effect: "hold", target: "enemy", save: "sp",
      desc: { ru: "Обездвиживает гуманоида на 3 раунда (спасбросок).", en: "Paralyses a humanoid for 3 rounds (save)." }
    },
    spiritualHammer: {
      id: "spiritualHammer", level: 2, classes: ["cleric"],
      name: { ru: "Духовный молот", en: "Spiritual Hammer" },
      effect: "hammer", target: "enemy",
      desc: { ru: "Бьёт 1d6+1 три раунда, даже если вы защищаетесь.", en: "Strikes for 1d6+1 for three rounds, even while you parry." }
    },
    magicMissile: {
      id: "magicMissile", level: 1, classes: ["magic-user"],
      name: { ru: "Волшебная стрела", en: "Magic Missile" },
      effect: "autoDamage", dice: "1d4+1", target: "enemy",
      desc: { ru: "Попадает без броска: 1d4+1 урона.", en: "Hits without a roll: 1d4+1 damage." }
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
      id: "mirrorImage", level: 2, classes: ["magic-user", "illusionist"],
      name: { ru: "Зеркальный образ", en: "Mirror Image" },
      effect: "images", target: "self",
      desc: { ru: "Два следующих удара проходят мимо.", en: "The next two attacks miss." }
    },
    phantasmalForce: {
      id: "phantasmalForce", level: 1, classes: ["illusionist"],
      name: { ru: "Призрачная сила", en: "Phantasmal Force" },
      effect: "daze", target: "enemy",
      desc: { ru: "Враг теряет следующий удар.", en: "The enemy loses its next attack." }
    },
    blur: {
      id: "blur", level: 1, classes: ["illusionist"],
      name: { ru: "Размытие", en: "Blur" },
      effect: "blur", target: "self",
      desc: { ru: "+2 AC до конца боя.", en: "+2 AC for the rest of the fight." }
    },
    colourSpray: {
      id: "colourSpray", level: 1, classes: ["illusionist"],
      name: { ru: "Цветной веер", en: "Colour Spray" },
      effect: "stun", target: "enemy",
      desc: { ru: "Оглушает врага на один раунд.", en: "Stuns the enemy for one round." }
    }
  };

  /* Ячейки заклинаний по уровням: [1-й круг, 2-й круг]. */
  var SPELL_SLOTS = [
    [1, 0], [2, 0], [3, 1], [3, 2], [4, 2], [4, 3], [5, 3], [5, 4], [6, 4], [6, 5], [7, 5], [7, 5]
  ];

  /* Навыки вора, проценты на 1-м уровне. */
  var THIEF_SKILLS = [
    { id: "locks", name: { ru: "Взлом замков", en: "Open Locks" }, base: 25, step: 5 },
    { id: "traps", name: { ru: "Ловушки", en: "Find Traps" }, base: 20, step: 5 },
    { id: "silent", name: { ru: "Бесшумно", en: "Move Silently" }, base: 15, step: 5 },
    { id: "hide", name: { ru: "Скрытность", en: "Hide in Shadows" }, base: 10, step: 5 },
    { id: "climb", name: { ru: "Лазание", en: "Climb Walls" }, base: 85, step: 1 }
  ];

  /* --- Монстры -------------------------------------------------------- */

  var MONSTERS = {
    kobold: {
      id: "kobold", name: { ru: "Кобольд", en: "Kobold" },
      hd: "1/2", hp: 3, ac: 7, thac0: 20, attacks: ["1d3"], xp: 10, morale: 6,
      desc: { ru: "Мелкий злобный ящеролюд с рогатым шлемом и ржавым копьём.", en: "A small vicious lizard-man in a horned helmet with a rusty spear." }
    },
    rat: {
      id: "rat", name: { ru: "Гигантская крыса", en: "Giant Rat" },
      hd: "1/2", hp: 4, ac: 7, thac0: 20, attacks: ["1d2"], xp: 12, morale: 5,
      special: "disease",
      desc: { ru: "Размером с собаку, с жёлтыми зубами и дурными намерениями.", en: "Dog-sized, with yellow teeth and bad intentions." }
    },
    goblin: {
      id: "goblin", name: { ru: "Гоблин", en: "Goblin" },
      hd: "1-1", hp: 4, ac: 6, thac0: 20, attacks: ["1d4"], xp: 20, morale: 7,
      desc: { ru: "Кривой, жилистый, с тесаком и очень плохим характером.", en: "Crooked and wiry, with a cleaver and a very bad temper." }
    },
    stirge: {
      id: "stirge", name: { ru: "Кровосос", en: "Stirge" },
      hd: "1+1", hp: 5, ac: 8, thac0: 19, attacks: ["1d3"], xp: 40, morale: 8,
      special: "drain",
      desc: { ru: "Кожистый комар величиной с кошку, пьёт кровь.", en: "A leathery mosquito the size of a cat, drinking blood." }
    },
    skeleton: {
      id: "skeleton", name: { ru: "Скелет", en: "Skeleton" },
      hd: "1", hp: 6, ac: 7, thac0: 19, attacks: ["1d6"], xp: 30, morale: 12,
      undead: true, halfFromEdged: true,
      desc: { ru: "Кости, собранные чужой волей; не спит и не отступает.", en: "Bones assembled by another's will; it neither sleeps nor retreats." }
    },
    orc: {
      id: "orc", name: { ru: "Орк", en: "Orc" },
      hd: "1", hp: 7, ac: 6, thac0: 19, attacks: ["1d6"], xp: 30, morale: 8,
      desc: { ru: "Тяжёлый, клыкастый, в кольчуге из чужих колец.", en: "Heavy and tusked, in a mail of other people's rings." }
    },
    hobgoblin: {
      id: "hobgoblin", name: { ru: "Хобгоблин", en: "Hobgoblin" },
      hd: "1+1", hp: 8, ac: 5, thac0: 19, attacks: ["1d6"], xp: 40, morale: 8,
      desc: { ru: "Дисциплинированный и злой: война у него ремесло.", en: "Disciplined and cruel: war is his trade." }
    },
    ghoul: {
      id: "ghoul", name: { ru: "Упырь", en: "Ghoul" },
      hd: "2", hp: 10, ac: 6, thac0: 18, attacks: ["1d4", "1d4"], xp: 90, morale: 9,
      undead: true, special: "paralysis",
      desc: { ru: "Пахнет землёй и мясом; его прикосновение отнимает движение.", en: "Smells of earth and meat; its touch takes away movement." }
    },
    bugbear: {
      id: "bugbear", name: { ru: "Багбир", en: "Bugbear" },
      hd: "3+1", hp: 15, ac: 5, thac0: 17, attacks: ["2d4"], xp: 135, morale: 9,
      desc: { ru: "Мохнатая гора мышц, которая умеет подкрадываться.", en: "A shaggy mountain of muscle that knows how to sneak." }
    },
    ogre: {
      id: "ogre", name: { ru: "Огр", en: "Ogre" },
      hd: "4+1", hp: 18, ac: 5, thac0: 16, attacks: ["1d8"], xp: 250, morale: 10,
      desc: { ru: "Дубина, шкуры и аппетит без меры.", en: "A club, hides and an appetite without measure." }
    },
    owlbear: {
      id: "owlbear", name: { ru: "Совомедведь", en: "Owlbear" },
      hd: "5", hp: 20, ac: 5, thac0: 15, attacks: ["1d6", "1d6"], xp: 350, morale: 10,
      special: "hug",
      desc: { ru: "Клюв, перья и медвежья злость; обнимает так, что трещат рёбра.", en: "Beak, feathers and a bear's rage; its hug cracks ribs." }
    },
    wight: {
      id: "wight", name: { ru: "Умертвие", en: "Wight" },
      hd: "4+3", hp: 16, ac: 5, thac0: 18, attacks: ["1d4"], xp: 450, morale: 11,
      undead: true, special: "drain",
      desc: { ru: "Тёмная фигура в лохмотьях; её касание тянет жизнь.", en: "A dark figure in rags; its touch pulls life away." }
    },
    gargoyle: {
      id: "gargoyle", name: { ru: "Гаргулья", en: "Gargoyle" },
      hd: "4+4", hp: 20, ac: 5, thac0: 16, attacks: ["1d4", "1d6"], xp: 400, morale: 11,
      magicToHit: true,
      desc: { ru: "Каменная тварь, которая притворялась статуей.", en: "A stone beast that pretended to be a statue." }
    },
    wraith: {
      id: "wraith", name: { ru: "Призрак", en: "Wraith" },
      hd: "5+3", hp: 20, ac: 4, thac0: 17, attacks: ["1d6"], xp: 600, morale: 12,
      undead: true, special: "drain",
      desc: { ru: "Тень без лица, холодная, как чужая могила.", en: "A faceless shadow, cold as another's grave." }
    },
    mummy: {
      id: "mummy", name: { ru: "Мумия", en: "Mummy" },
      hd: "6+3", hp: 26, ac: 3, thac0: 14, attacks: ["1d10"], xp: 700, morale: 12,
      undead: true, special: "mummyRot",
      desc: { ru: "Пропитанная смолой вечность, идущая на тебя.", en: "Resin-soaked eternity walking toward you." }
    },
    troll: {
      id: "troll", name: { ru: "Тролль", en: "Troll" },
      hd: "6+6", hp: 28, ac: 4, thac0: 14, attacks: ["1d4+3", "1d4+3"], xp: 900, morale: 11,
      special: "regeneration",
      desc: { ru: "Регенерирует и не понимает, почему вы ещё живы.", en: "Regenerates, and cannot see why you are still alive." }
    },
    basilisk: {
      id: "basilisk", name: { ru: "Василиск", en: "Basilisk" },
      hd: "6+1", hp: 28, ac: 4, thac0: 13, attacks: ["1d8"], xp: 900, morale: 10,
      special: "petrify",
      desc: { ru: "Взгляд обращает в камень; подходить нужно с закрытыми глазами.", en: "Its gaze turns flesh to stone; you must approach blind." }
    },
    lich: {
      id: "lich", name: { ru: "Лич", en: "Lich" },
      hd: "11", hp: 30, ac: 5, thac0: 15, attacks: ["1d6"], xp: 4000, morale: 15,
      undead: true, special: "paralysis", boss: true, spells: true,
      desc: { ru: "Маг, который не согласился умирать, и пепел согласился с ним.", en: "A mage who refused to die, and the ash agreed with him." }
    }
  };

  var DIRS = [
    { id: "north", ru: "север", en: "north" },
    { id: "east", ru: "восток", en: "east" },
    { id: "south", ru: "юг", en: "south" },
    { id: "west", ru: "запад", en: "west" }
  ];

  var SEALS = {
    bone: { ru: "Костяная печать", en: "Bone Seal" },
    ash: { ru: "Пепельная печать", en: "Ash Seal" },
    ember: { ru: "Угольная печать", en: "Ember Seal" }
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
    XP_TABLES: XP_TABLES,
    DIRS: DIRS,
    SEALS: SEALS,
    strHit: strHit,
    strDmg: strDmg,
    dexAc: dexAc,
    conHp: conHp
  };
})(window);

