/* Готовые герои: раса, класс, характеристики и пара слов о стиле игры. */
(function (root) {
  "use strict";

  var PRESETS = [
    {
      id: "garth",
      raceId: "dwarf",
      classId: "fighter",
      name: { ru: "Гарт", en: "Garth" },
      abilities: { str: 17, int: 9, wis: 10, dex: 13, con: 16, cha: 8 },
      tagline: {
        ru: "Щит, кольчуга и упрямство. Держит удар и не отступает.",
        en: "Shield, mail and stubbornness. Holds the line and does not step back."
      }
    },
    {
      id: "mira",
      raceId: "human",
      classId: "cleric",
      name: { ru: "Мира", en: "Mira" },
      abilities: { str: 13, int: 10, wis: 16, dex: 12, con: 14, cha: 11 },
      tagline: {
        ru: "Лечит, благословляет и разгоняет нежить молитвой.",
        en: "Heals, blesses, and drives the undead back with prayer."
      }
    },
    {
      id: "raven",
      raceId: "halfling",
      classId: "thief",
      name: { ru: "Ворон", en: "Raven" },
      abilities: { str: 9, int: 12, wis: 10, dex: 17, con: 14, cha: 12 },
      tagline: {
        ru: "Тени, замки и удар в спину. Лучше не драться, а выиграть.",
        en: "Shadows, locks and a knife in the back. Better to win than to fight."
      }
    },
    {
      id: "tael",
      raceId: "elf",
      classId: "magic-user",
      name: { ru: "Таэль", en: "Tael" },
      abilities: { str: 8, int: 16, wis: 12, dex: 15, con: 12, cha: 11 },
      tagline: {
        ru: "Волшебная стрела, сон и щит. Хрупкий, но бьёт издалека.",
        en: "Magic missile, sleep and shield. Fragile, but strikes from afar."
      }
    },
    {
      id: "rask",
      raceId: "half-orc",
      classId: "assassin",
      name: { ru: "Раск", en: "Rask" },
      abilities: { str: 16, int: 11, wis: 9, dex: 16, con: 14, cha: 8 },
      tagline: {
        ru: "Терпение, яд и точный удар. Не герой, зато живой.",
        en: "Patience, poison and one precise strike. No hero, but alive."
      }
    },
    {
      id: "aelin",
      raceId: "half-elf",
      classId: "ranger",
      name: { ru: "Аэлин", en: "Aelin" },
      abilities: { str: 15, int: 11, wis: 13, dex: 16, con: 13, cha: 10 },
      tagline: {
        ru: "Следопыт: читает следы и бьёт великанов сильнее.",
        en: "A ranger: reads tracks and hits giants harder."
      }
    }
  ];

  root.PRESETS = PRESETS;
})(window);
