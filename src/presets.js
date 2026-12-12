/* Готовые герои OSE: класс задаёт расу, характеристики и пара слов о стиле. */
(function (root) {
  "use strict";

  var PRESETS = [
    {
      id: "garth",
      classId: "dwarf",
      name: { ru: "Гарт", en: "Garth" },
      abilities: { str: 16, int: 8, wis: 10, dex: 12, con: 15, cha: 9 },
      tagline: {
        ru: "Топор, кольчуга и каменное упрямство. Держит удар и не отступает.",
        en: "Axe, mail and stone stubbornness. Holds the line and does not step back."
      }
    },
    {
      id: "mira",
      classId: "cleric",
      name: { ru: "Мира", en: "Mira" },
      abilities: { str: 12, int: 10, wis: 16, dex: 12, con: 13, cha: 11 },
      tagline: {
        ru: "Лечит, благословляет и разгоняет нежить молитвой.",
        en: "Heals, blesses, and drives the undead back with prayer."
      }
    },
    {
      id: "raven",
      classId: "thief",
      name: { ru: "Ворон", en: "Raven" },
      abilities: { str: 9, int: 12, wis: 10, dex: 16, con: 13, cha: 11 },
      tagline: {
        ru: "Тени, замки и удар в спину. Лучше не драться, а выиграть.",
        en: "Shadows, locks and a knife in the back. Better to win than to fight."
      }
    },
    {
      id: "tael",
      classId: "elf",
      name: { ru: "Таэль", en: "Tael" },
      abilities: { str: 13, int: 15, wis: 11, dex: 14, con: 12, cha: 10 },
      tagline: {
        ru: "Меч, лук и волшебная стрела. Хрупкий, но бьёт издалека.",
        en: "Sword, bow and magic missile. Fragile, but strikes from afar."
      }
    },
    {
      id: "bran",
      classId: "fighter",
      name: { ru: "Бран", en: "Bran" },
      abilities: { str: 17, int: 9, wis: 10, dex: 13, con: 15, cha: 10 },
      tagline: {
        ru: "Сталь, щит и здравый смысл. С четвёртого уровня бьёт дважды.",
        en: "Steel, shield and common sense. Strikes twice from fourth level."
      }
    },
    {
      id: "selen",
      classId: "magic-user",
      name: { ru: "Селен", en: "Selen" },
      abilities: { str: 8, int: 17, wis: 12, dex: 14, con: 12, cha: 11 },
      tagline: {
        ru: "Сон, щит и волшебная стрела. Знает цену слову.",
        en: "Sleep, shield and magic missile. Knows the price of a word."
      }
    },
    {
      id: "pip",
      classId: "halfling",
      name: { ru: "Пай", en: "Pip" },
      abilities: { str: 10, int: 11, wis: 10, dex: 16, con: 13, cha: 12 },
      tagline: {
        ru: "Мал, увертлив и почти незаметен. Прячется и бьёт из тени.",
        en: "Small, nimble and nearly unseen. Hides and strikes from shadow."
      }
    }
  ];

  root.PRESETS = PRESETS;
})(window);
