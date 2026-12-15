/* Сценические тексты: развёрнутые описания, реплики при входе и после боя.
   Наложены поверх базовых комнат из data.js. */
(function (root) {
  "use strict";

  var SCENES = {
    village: {
      choices: [
        {
          id: "ask",
          label: { ru: "Спросить смотрителя о печатях", en: "Ask the gatekeeper about the seals" },
          outcome: { ru: "«Три печати, — говорит он, не поднимая глаз. — Кость в крипте, кровь в костехранилище, сталь в галерее. Кто возьмёт — тот и хозяин». Он говорит это ровно, как считают дни.", en: "'Three seals,' he says without looking up. 'Bone in the crypt, blood in the ossuary, steel in the gallery. Take them and the House is yours.' He says it evenly, the way one counts days." },
          effect: { xp: 20, faction: "hunters" }
        },
        {
          id: "water",
          label: { ru: "Попросить воды", en: "Ask for water" },
          outcome: { ru: "Он зачерпывает из ведра и подаёт ковш. Вода отдаёт железом, но горло отпускает.", en: "He dips a ladle into the bucket and hands it over. The water tastes of iron, but your throat eases." },
          effect: { hp: 2, faction: "servants" }
        }
      ],
      glyph: "⌂",
      omen: { ru: "Фонарь на столбе гаснет, как только вы отходите.", en: "The lantern on the gatepost goes out the moment you step away." }
    },
    chapel: {
      choices: [
        {
          id: "coins",
          label: { ru: "Взять три монеты", en: "Take the three coins" },
          outcome: { ru: "Монеты холодные. Стол не возражает — он вообще не отвечает.", en: "The coins are cold. The table does not object — it does not answer at all." },
          effect: { gold: 10, faction: "court" }
        },
        {
          id: "leave",
          label: { ru: "Оставить монеты как обет", en: "Leave the coins as a vow" },
          outcome: { ru: "Вы кладёте монеты обратно. Дышать становится легче.", en: "You put the coins back. Breathing comes easier." },
          effect: { maxHp: 2, hp: 2, faction: "servants" }
        }
      ],
      glyph: "✟",
      omen: { ru: "На столе три монеты — по одной за каждый обет.", en: "Three coins on the table — one for each vow." }
    },
    graveyard: {
      choices: [
        {
          id: "dig",
          label: { ru: "Раскопать просевшую землю", en: "Dig the sunken earth" },
          outcome: { ru: "В яме — кошель и чьи-то ногти. Земля не хочет отпускать лопату.", en: "In the pit lie a purse and someone's fingernails. The earth does not want to let the spade go." },
          effect: { gold: 14, hp: -3, faction: "hunters" }
        },
        {
          id: "pray",
          label: { ru: "Постоять над плитами", en: "Stand over the slabs" },
          outcome: { ru: "Вы стоите молча, пока не перестаёт звенеть в ушах.", en: "You stand in silence until the ringing in your ears stops." },
          effect: { hp: 2, faction: "servants" }
        }
      ],
      glyph: "⚰",
      omen: { ru: "Плиты тёплые, будто под ними ещё дышат.", en: "The slabs are warm, as if something still breathed beneath them." }
    },
    road: {
      choices: [
        {
          id: "listen",
          label: { ru: "Прислушаться к реке", en: "Listen to the river" },
          outcome: { ru: "Под водой звенит колокол — ровно, как метроном. Вы считаете удары, пока не сбиваетесь.", en: "A bell rings under the water, steady as a metronome. You count the strokes until you lose count." },
          effect: {"xp": 10, "faction": "servants"}
        },
        {
          id: "hedge",
          label: { ru: "Разобрать сухую изгородь", en: "Pull apart the dead hedge" },
          outcome: { ru: "В ветках — детский башмак и две монеты. Вы не берёте башмак.", en: "A child shoe and two coins are caught in the branches. You leave the shoe." },
          effect: {"gold": 2, "xp": 5, "faction": "hunters"}
        }
      ],
      glyph: "↟",
      omen: { ru: "Кровь дышит в такт вашим шагам.", en: "The blood breathes in time with your steps." }
    },
    gate: {
      choices: [
        {
          id: "read",
          label: { ru: "Прочитать надпись вслух", en: "Read the carving aloud" },
          outcome: { ru: "Слова оседают на языке, как железо. На миг кажется, что врата вас запомнили.", en: "The words settle on your tongue like iron. For a moment the gate seems to remember you." },
          effect: {"xp": 10, "ash": 1, "faction": "court"}
        },
        {
          id: "spit",
          label: { ru: "Плюнуть на створку", en: "Spit on the gate" },
          outcome: { ru: "Железо отвечает привкусом крови. Туман за воротами на миг отступает.", en: "The iron answers with the taste of blood. The fog beyond the gate pulls back for a moment." },
          effect: {"hp": -1, "light": 2, "faction": "hunters"}
        }
      ],
      glyph: "⛓",
      desc: {
        ru: "Кованые створки проржавели насквозь, но всё ещё держат туман. За спиной — сырой свет дня, впереди — двор, заросший чёрной травой.\n\nНа камне выбито: «Кто войдёт — не выйдет тем же». Буквы стёрты ладонями — слишком многие проверяли эту надпись на себе.",
        en: "The iron gates have rusted through, yet they still hold back the fog. Daylight glimmers behind you; ahead lies a courtyard choked with black grass.\n\nThe stone is carved: 'Who enters shall not leave the same.' The letters are worn smooth by hands — too many people have tested that promise."
      },
      omen: { ru: "Створки закрываются за спиной без скрипа.", en: "The gates close behind you without a sound." }
    },

    courtyard: {
      choices: [
        {
          id: "grass",
          label: { ru: "Собрать чёрную траву", en: "Gather the black grass" },
          outcome: { ru: "Трава хрустит и липнет к пальцам. Пахнет лекарством.", en: "The grass crunches and sticks to your fingers. It smells of medicine." },
          effect: { potions: 1, faction: "hunters" }
        },
        {
          id: "circle",
          label: { ru: "Обойти кольцо следов", en: "Walk the ring of tracks" },
          outcome: { ru: "Круг замыкается. Тот, кто ходил здесь, ходил до конца.", en: "The circle closes. Whoever walked here walked it to the end." },
          effect: { hp: 2, faction: "rebels" }
        }
      ],
      glyph: "⚱",
      desc: {
        ru: "Чёрная трава хрустит под ногами, будто битое стекло. Посреди двора — сухой фонтан с фигурой в ливрее; из её рта тонкой струйкой сочится кровь.\n\nВ траве видны следы: кто-то ходил здесь кругами, пока не вытоптал кольцо. У края кольца лежит оброненное копьё — древко обглодано.",
        en: "Black grass crunches underfoot like broken glass. In the middle of the courtyard stands a dry fountain with a liveried figure; blood trickles in a thin stream from its mouth.\n\nTracks are pressed into the grass: someone walked in circles until a ring was worn bare. A dropped spear lies at its edge, the shaft gnawed."
      },
      omen: { ru: "Из фонтана тянет холодной кровью.", en: "Cold blood drifts from the fountain." },
      after: { ru: "Двор затихает. Кровь всё сочится из каменного рта.", en: "The courtyard falls quiet. Blood keeps trickling from the stone mouth." }
    },

    nave: {
      choices: [
        {
          id: "water",
          label: { ru: "Зачерпнуть воды", en: "Scoop up the water" },
          outcome: { ru: "Вода отдаёт железом, но горло отпускает. На дне чаши блестит чужая монета.", en: "The water tastes of iron, but your throat eases. A stranger coin glints at the bottom of the bowl." },
          effect: {"hp": 2, "gold": 1, "faction": "servants"}
        },
        {
          id: "shell",
          label: { ru: "Осмотреть раковину", en: "Examine the seashell" },
          outcome: { ru: "Внутри шумит океан, которого здесь нет. Вы слушаете дольше, чем следовало.", en: "An ocean that is not here roars inside it. You listen longer than you should." },
          effect: {"xp": 15, "ash": 1, "faction": "court"}
        }
      ],
      glyph: "✟",
      desc: {
        ru: "Вода стоит по колено и пахнет железом. Потолок теряется в темноте, и кажется, что зал длиннее, чем стены снаружи.\n\nСтулья прогнили, на возвышении лежит морская раковина — здесь молились не только камню. Рядом каменная чаша для подношений, и золото в ней ещё имеет вес.",
        en: "Water stands knee-deep and smells of iron. The ceiling dissolves into darkness, and the great hall feels longer than the walls outside.\n\nThe chairs have rotted, and a seashell rests on the dais: they prayed to more than stone here. Beside it stands a stone offering bowl, and gold still has weight in it."
      },
      omen: { ru: "В воде отражается не тот свод, что над головой.", en: "The water reflects a vault that is not above you." },
      after: { ru: "Вода успокаивается. Где-то капает — размеренно, как часы.", en: "The water settles. Somewhere it drips, steady as a clock." }
    },

    hall: {
      choices: [
        {
          id: "sit",
          label: { ru: "Сесть на отодвинутый стул", en: "Sit on the pushed-back chair" },
          outcome: { ru: "Стул принимает вас, как будто ждал. На миг кажется, что за столом кто-то есть, и это не враги.", en: "The chair takes you as if it had been waiting. For a moment the table seems to have company, and not hostile." },
          effect: { hp: 3, faction: "court" }
        },
        {
          id: "sideboard",
          label: { ru: "Открыть буфет", en: "Open the sideboard" },
          outcome: { ru: "За посудой — кошель, забытый так давно, что ткань срослась с деревом.", en: "Behind the crockery lies a purse, forgotten so long the cloth has grown into the wood." },
          effect: { gold: 12, faction: "rebels" }
        }
      ],
      glyph: "❧",
      desc: {
        ru: "Длинные столы накрыты на десятки гостей, но тарелки пусты, а свечи оплыли столетия назад. Пахнет воском и мокрой шерстью.\n\nОдин стул отодвинут, будто кто-то встал и не вернулся. Под столом шуршит — тихо, но не переставая.",
        en: "Long tables are laid for dozens of guests, but the plates are empty and the candles guttered out centuries ago. It smells of wax and wet wool.\n\nOne chair is pushed back, as if someone stood up and never returned. Something rustles under the table — quietly, without stopping."
      },
      omen: { ru: "Фитили ещё тёплые, хотя свечи мертвы.", en: "The wicks are still warm, though the candles are dead." },
      after: { ru: "Шуршание стихает. Слышно собственное дыхание.", en: "The rustling stops. You can hear your own breathing." }
    },

    armory: {
      choices: [
        {
          id: "oil",
          label: { ru: "Взять банку с маслом", en: "Take the jar of oil" },
          outcome: { ru: "Масло ещё жидкое. Вы смазываете факел и прячете банку за пазуху.", en: "The oil is still liquid. You grease your torch and tuck the jar away." },
          effect: {"light": 4, "faction": "rebels"}
        },
        {
          id: "racks",
          label: { ru: "Обыскать стойки", en: "Search the racks" },
          outcome: { ru: "Под дальней стойкой — точильный камень и горсть монет. Кто-то бросил их второпях.", en: "Under the far rack lie a whetstone and a handful of coins. Someone dropped them in a hurry." },
          effect: {"gold": 4, "xp": 5, "faction": "rebels"}
        }
      ],
      glyph: "⚔",
      desc: {
        ru: "Стойки пусты, крюки выгнуты — оружие снимали в спешке. В углу под паутиной лежит меч с клеймом оружейника: клинок тусклый, но в нём ещё живёт злость.\n\nВ воздухе гудит, будто рядом пчелиный рой. Источник гула не виден, и это хуже всего.",
        en: "The weapon racks are bare and the hooks bent — the arms were taken in a hurry. In the corner, under cobwebs, lies a sword bearing an armourer's mark: its edge is dull, but an old anger still lives in the steel.\n\nSomething buzzes in the air like a distant swarm. The source is not visible, and that is the worst part."
      },
      omen: { ru: "Под потолком что-то шевелится.", en: "Something stirs under the ceiling." },
      after: { ru: "Гул обрывается. Паутина качается без ветра.", en: "The buzzing stops. The cobwebs sway without wind." }
    },

    cell: {
      choices: [
        {
          id: "cot",
          label: { ru: "Разобрать койку", en: "Strip the cot" },
          outcome: { ru: "Под соломой — сухая роза и три монеты. Роза пахнет пылью, а не цветком.", en: "Under the straw lie a dried rose and three coins. The rose smells of dust, not flowers." },
          effect: {"gold": 3, "hp": 1, "faction": "servants"}
        },
        {
          id: "notches",
          label: { ru: "Сосчитать зарубки", en: "Count the notches" },
          outcome: { ru: "Сорок семь. Последняя — свежая, и рядом кто-то нацарапал ваше имя.", en: "Forty-seven. The last is fresh, and beside it someone has scratched your name." },
          effect: {"xp": 10, "ash": 1, "faction": "court"}
        }
      ],
      glyph: "⛓",
      desc: {
        ru: "Узкая комната: продавленная койка, портрет хозяйки лицом к стене, на гвозде — кольчуга, зашитая грубой нитью.\n\nКто-то готовился уходить: у двери сложены вещи, но пыль на них не тронута. Уйти он не успел.",
        en: "A narrow room: a sagging cot, the mistress's portrait turned to the wall, and a chain shirt on a nail, mended with coarse thread.\n\nSomeone meant to leave: a bundle sits by the door, its dust undisturbed. They never made it out."
      },
      omen: { ru: "Кольчуга ещё пахнет маслом.", en: "The chain shirt still smells of oil." },
      after: { ru: "Кости оседают на пол. В комнате тесно от тишины.", en: "The bones settle to the floor. The cell feels crowded with silence." }
    },

    crypt: {
      choices: [
        {
          id: "open",
          label: { ru: "Осмотреть плиту под фигурой", en: "Inspect the slab beneath the figure" },
          outcome: { ru: "Крышка сдвигается легко. Внутри золото и проволока, натянутая от края.", en: "The lid slides easily. Inside lie gold and a wire stretched from the rim." },
          effect: { gold: 18, hp: -4, faction: "court" }
        },
        {
          id: "leave",
          label: { ru: "Оставить усыпальницу в покое", en: "Leave the tomb alone" },
          outcome: { ru: "Вы отходите. Холод остаётся позади, но не исчезает.", en: "You step back. The cold stays behind — but it does not go away." },
          effect: { hp: 2, faction: "servants" }
        }
      ],
      glyph: "✝",
      desc: {
        ru: "Каменные ниши уходят рядами в темноту. На дальней плите сидит фигура в доспехе из костей и медленно поворачивает голову.\n\nНад ней, в трещине, светится печать. Свет холодный, и от него ноют зубы.",
        en: "Stone niches recede in rows into the dark. On the far slab sits a figure in armor of bone, slowly turning its head.\n\nAbove it, in a crack, a seal glimmers. The light is cold, and it makes your teeth ache."
      },
      omen: { ru: "Из ниш тянет землёй и старым железом.", en: "The niches breathe earth and old iron." },
      after: { ru: "Фигура рассыпается. Печать тяжелее, чем кажется.", en: "The figure crumbles. The seal is heavier than it looks." }
    },

    library: {
      choices: [
        {
          id: "candles",
          label: { ru: "Забрать свечи из шкафа", en: "Take the candles from the cabinet" },
          outcome: { ru: "Свечи сухие, фитили целые. В библиотеке стало светлее, чем было.", en: "The candles are dry and the wicks whole. The library is brighter than it was." },
          effect: { light: 8, faction: "rebels" }
        },
        {
          id: "shelves",
          label: { ru: "Обыскать полки", en: "Search the shelves" },
          outcome: { ru: "За корешками — тайник с монетами. Пыль оседает на плечи, как годы.", en: "Behind the spines is a cache of coins. Dust settles on your shoulders like years." },
          effect: { gold: 10, ash: 2, faction: "court" }
        }
      ],
      glyph: "✎",
      desc: {
        ru: "Книги разбухли от сырости, страницы слиплись в серые комья. На конторке уцелел дневник: «Печати не запирают его. Они держат нас внутри».\n\nЗа корешками что-то блестит. Пыль на полках лежит ровно — кроме одной, где её стёрли.",
        en: "The books are swollen with damp, their pages clotted into grey lumps. A diary survives on the desk: 'The seals do not lock him in. They keep us inside.'\n\nSomething glints behind the spines. The dust lies evenly on every shelf — except one, where it has been wiped away."
      },
      omen: { ru: "Бумага пахнет грибницей.", en: "The paper smells of mildew." },
      after: { ru: "Последняя страница дневника вырвана — давно.", en: "The diary's last page was torn out long ago." }
    },

    ossuary: {
      choices: [
        {
          id: "skulls",
          label: { ru: "Поправить черепа", en: "Set the skulls straight" },
          outcome: { ru: "Кости ложатся ровно, и в зале становится тише. Черепа будто кивают.", en: "The bones settle straight, and the hall grows quieter. The skulls seem to nod." },
          effect: {"hp": 2, "xp": 10, "faction": "servants"}
        },
        {
          id: "bone",
          label: { ru: "Взять кость на память", en: "Take a bone as a keepsake" },
          outcome: { ru: "Кость тёплая, будто её только что держали. Вы прячете её за пазуху.", en: "The bone is warm, as if someone had just held it. You tuck it away." },
          effect: {"xp": 5, "ash": 1, "faction": "hunters"}
        }
      ],
      glyph: "☠",
      desc: {
        ru: "Стены сложены из черепов, и пустые глазницы смотрят в одну точку — вверх. В центре зала парит фигура в лохмотьях, сжимая вторую печать.\n\nПод ней на полу прочерчен круг. Внутри круга нет ни пыли, ни костей — только гладкий камень.",
        en: "The walls are stacked from skulls, and every empty socket stares at one point: upward. At the center of the hall drifts a figure in rags, clutching the second seal.\n\nA circle is cut into the floor beneath it. Inside the circle there is neither dust nor bone — only smooth stone."
      },
      omen: { ru: "Черепа стучат друг о друга, хотя ветра нет.", en: "The skulls knock together, though there is no wind." },
      after: { ru: "Лохмотья оседают. Круг гаснет.", en: "The rags collapse. The circle goes dark." }
    },

    scriptorium: {
      choices: [
        {
          id: "ink",
          label: { ru: "Забрать чернила и перья", en: "Take the ink and quills" },
          outcome: { ru: "Чернила ещё не высохли. Кто-то писал здесь совсем недавно.", en: "The ink has not dried. Someone wrote here very recently." },
          effect: { gold: 6, faction: "rebels" }
        },
        {
          id: "burn",
          label: { ru: "Сжечь бумаги", en: "Burn the papers" },
          outcome: { ru: "Огонь идёт по стопкам ровно, как по свечам. Дым поднимается.", en: "The fire walks the stacks evenly, as if along candles. Smoke rises." },
          effect: { light: 6, ash: 4, faction: "hunters" }
        }
      ],
      glyph: "✒",
      desc: {
        ru: "Конторки стоят рядами, как надгробия. По полу тянется бурый след к лестнице наверх — его не заметали.\n\nВ шкафу уцелела склянка с зельем. Рядом пустые чернильницы, все до одной.",
        en: "Desks stand in rows like headstones. A brown trail crosses the floor toward the stairs above — no one tried to hide it.\n\nA vial of medicine survives in a cabinet. Beside it, every inkpot is empty."
      },
      omen: { ru: "Чернила на конторках ещё липкие.", en: "The ink on the desks is still sticky." },
      after: { ru: "След обрывается у лестницы. Дальше — темно.", en: "The trail ends at the stairs. Beyond is dark." }
    },

    furnace: {
      choices: [
        {
          id: "coals",
          label: { ru: "Заглянуть в топку", en: "Look into the firebox" },
          outcome: { ru: "В саже проступает имя, написанное пальцем. Вы не успеваете его прочитать.", en: "A name appears in the soot, written by a finger. You do not have time to read it." },
          effect: {"xp": 10, "ash": 1, "faction": "court"}
        },
        {
          id: "tongs",
          label: { ru: "Взять щипцы", en: "Take the tongs" },
          outcome: { ru: "Щипцы тяжёлые и ещё тёплые. На рукояти — чужие вмятины от пальцев.", en: "The tongs are heavy and still warm. Someone else fingerprints are pressed into the handle." },
          effect: {"gold": 3, "xp": 5, "faction": "rebels"}
        }
      ],
      glyph: "♨",
      desc: {
        ru: "Огромная печь ещё дышит жаром, хотя топки давно пусты. Из углей медленно поднимается фигура из шлака и сажи.\n\nЗа ней, в огне, что-то блестит. Жар идёт волнами, и воздух над полом дрожит.",
        en: "The great furnace still breathes heat though its fires died long ago. From the coals a figure of slag and cinder slowly rises.\n\nBehind it, something glints in the flame. The heat comes in waves, and the air above the floor shivers."
      },
      omen: { ru: "Жар бьёт в лицо, хотя печь мертва.", en: "Heat strikes your face, though the furnace is dead." },
      after: { ru: "Шлак остывает и трескается. Печать обжигает пальцы.", en: "The slag cools and cracks. The seal burns your fingers." }
    },

    choir: {
      choices: [
        {
          id: "listen",
          label: { ru: "Слушать пение", en: "Listen to the singing" },
          outcome: { ru: "Столбы крови поворачиваются к вам. В голове звучит гимн, которого вы не знаете.", en: "The pillars of blood turn toward you. A hymn you do not know sounds in your head." },
          effect: {"xp": 15, "ash": 1, "faction": "court"}
        },
        {
          id: "bench",
          label: { ru: "Обыскать банкетку", en: "Search the bench" },
          outcome: { ru: "Под скамьёй — склянка и обрывок нот. Ноты написаны кровью.", en: "Under the bench lie a vial and a scrap of music. The notes are written in blood." },
          effect: {"potions": 1, "xp": 5, "faction": "rebels"}
        }
      ],
      glyph: "♪",
      desc: {
        ru: "Потолок вздымается вверх, как рёбра кита. Вдоль стен стоят фигуры в капюшонах — не люди, а столбы крови. Они поют без звука, и от этого ноют зубы.\n\nВосточная стена отзывается пустотой, если постучать. У ближней скамьи кто-то обронил склянку.",
        en: "The ceiling rises like a whale's ribs. Hooded figures stand along the walls — not people, but pillars of blood. They sing without sound, and it makes your teeth ache.\n\nThe eastern wall sounds hollow when struck. Someone dropped a vial by the nearest bench."
      },
      omen: { ru: "Пение без звука слышно зубами.", en: "You hear the soundless singing in your teeth." },
      after: { ru: "Пение обрывается, и в ушах звенит.", en: "The singing stops, and your ears ring." }
    },

    throne: {
      glyph: "♛",
      desc: {
        ru: "Кровь стоит по колено, и в ней угадываются очертания придворных. На троне из обугленного дуба сидит тот, кто не согласился умирать.\n\nКорона из чёрного стекла, вместо сердца — пульсирующий сгусток. Он поднимает голову, и кровь вокруг вздрагивает.",
        en: "Blood stands knee-deep here, and the shapes of courtiers can be guessed within it. On a throne of charred oak sits one who refused to die.\n\nA crown of black glass, a pulsing clot where his heart used to be. He lifts his head, and the blood around him shivers."
      },
      omen: { ru: "Сгусток в его груди бьётся чаще.", en: "The clot in his chest beats faster." },
      after: { ru: "Сгусток гаснет. Дом выдыхает — впервые за века.", en: "The clot goes dark. The House exhales for the first time in centuries." }
    },

    vault: {
      choices: [
        {
          id: "box",
          label: { ru: "Открыть шкатулку", en: "Open the strongbox" },
          outcome: { ru: "Внутри золото и записка: «Всё, что здесь есть, уже ваше. Это и есть цена».", en: "Inside lie gold and a note: \"Everything here is already yours. That is the price.\"" },
          effect: {"gold": 5, "xp": 10, "faction": "court"}
        },
        {
          id: "statue",
          label: { ru: "Коснуться статуи", en: "Touch the statue" },
          outcome: { ru: "Камень тёплый. Под ладонью что-то бьётся — медленно, как сердце.", en: "The stone is warm. Something beats under your palm — slowly, like a heart." },
          effect: {"hp": -2, "xp": 15, "ash": 1, "faction": "hunters"}
        }
      ],
      glyph: "◈",
      desc: {
        ru: "Пыльная комната без окон. На постаменте — шкатулка с золотом, рядом два зелья и щит.\n\nВ углу стоит статуя — слишком живая на вид, но она не двигается. На её плече осела пыль столетий.",
        en: "A dusty windowless room. On a pedestal lies a strongbox of gold, two potions and a shield beside it.\n\nA statue stands in the corner — far too alive to look at, but it does not move. Centuries of dust have settled on its shoulders."
      },
      omen: { ru: "Пыль здесь не поднимается — её что-то держит.", en: "The dust will not rise here — something holds it down." },
      after: { ru: "Пыль оседает. Статуя стоит нетронутой — но теперь вы уверены, что она смотрит.", en: "The dust settles. The statue stands untouched — but now you are certain it is watching." }
    },

    tomb: {
      choices: [
        {
          id: "name",
          label: { ru: "Прочитать имя на саркофаге", en: "Read the name on the sarcophagus" },
          outcome: { ru: "Одно и то же имя на всех плитах. Вы произносите его вслух — и пыль на миг замирает.", en: "The same name on every slab. You say it aloud, and the dust pauses." },
          effect: {"xp": 10, "ash": 1, "faction": "servants"}
        },
        {
          id: "lid",
          label: { ru: "Сдвинуть крышку", en: "Shift a lid" },
          outcome: { ru: "Под крышкой — золото и сухая рука, сжимающая его. Вы разжимаете пальцы.", en: "Beneath the lid lie gold and a dry hand clutching it. You pry the fingers open." },
          effect: {"gold": 4, "hp": -2, "faction": "hunters"}
        }
      ],
      glyph: "⚰",
      desc: {
        ru: "Саркофаги стоят вплотную, и на каждом вырезано одно и то же имя. Плиты сдвинуты изнутри.\n\nВ дальнем конце, в клубах пыли, стоит забинтованная фигура. Она не дышит, но ждёт.",
        en: "Sarcophagi stand shoulder to shoulder, each carved with the same name. The lids were pushed aside from within.\n\nAt the far end, in a cloud of dust, stands a bandaged figure. It does not breathe, but it waits."
      },
      omen: { ru: "Бинты пахнут смолой и сушёным мясом.", en: "The bandages smell of resin and dried meat." },
      after: { ru: "Бинты оседают грудой. Пыль наконец опускается.", en: "The bandages slump into a heap. The dust settles at last." }
    },

    pen: {
      choices: [
        {
          id: "straw",
          label: { ru: "Разворошить солому", en: "Rake the straw" },
          outcome: { ru: "В соломе — костяной свисток и клочок шерсти. Свисток отзывается низким звуком.", en: "A bone whistle and a tuft of wool lie in the straw. The whistle answers with a low note." },
          effect: {"xp": 5, "faction": "rebels"}
        },
        {
          id: "call",
          label: { ru: "Позвать в темноту", en: "Call into the dark" },
          outcome: { ru: "Темнота отвечает дыханием. Вы отступаете на шаг — она на шаг ближе.", en: "The dark answers with breathing. You step back; it comes a step closer." },
          effect: {"hp": -1, "xp": 10, "ash": 1, "faction": "hunters"}
        }
      ],
      glyph: "❖",
      desc: {
        ru: "Псарня, разломанная изнутри. Солома, кости, глубокие борозды в полу.\n\nВ темноте горят два глаза, и слышно дыхание размером с кузнечный мех.",
        en: "A kennel broken from the inside. Straw, bones, deep grooves in the floor.\n\nTwo eyes burn in the dark, and the breathing sounds like a blacksmith's bellows."
      },
      omen: { ru: "Солома хрустит не под вашими ногами.", en: "The straw crunches under something that is not you." },
      after: { ru: "Дыхание стихает. Остаётся запах мокрой шерсти.", en: "The breathing stops. Only the smell of wet hide remains." }
    },

    tower: {
      choices: [
        {
          id: "scope",
          label: { ru: "Заглянуть в треснувший телескоп", en: "Look through the cracked telescope" },
          outcome: { ru: "Багровая луна ближе, чем должна быть. В трещине стекла — чей-то зрачок.", en: "The crimson moon is closer than it should be. In the crack of the lens, someone pupil." },
          effect: {"xp": 15, "ash": 1, "faction": "court"}
        },
        {
          id: "rule",
          label: { ru: "Забрать медную линейку", en: "Take the brass rule" },
          outcome: { ru: "Линейка тяжёлая, с делениями не в ту сторону. Вы всё равно её берёте.", en: "The rule is heavy, its markings running the wrong way. You take it anyway." },
          effect: {"gold": 2, "xp": 5, "faction": "rebels"}
        }
      ],
      glyph: "♜",
      desc: {
        ru: "Телескоп давно упал и треснул. На стенах — царапины, будто кто-то считал дни.\n\nВ нише сидит гаргулья. Нельзя понять, статуя это или нет — и от этого холодеют руки.",
        en: "The telescope fell long ago and its mirror cracked. The walls are scratched as if someone counted the days.\n\nA gargoyle sits in the niche. There is no telling whether it is a statue, and that is what makes your hands cold."
      },
      omen: { ru: "Царапины на стене свежие.", en: "The scratches on the wall are fresh." },
      after: { ru: "Камень осыпается. В нише пусто, и это хуже.", en: "The stone crumbles away. The niche is empty, and that is worse." }
    },

    pit: {
      choices: [
        {
          id: "keys",
          label: { ru: "Разобрать ключи", en: "Sort the keys" },
          outcome: { ru: "Один ключ тёплый. Вы не знаете, что он открывает, но прячете его отдельно.", en: "One key is warm. You do not know what it opens, but you keep it apart." },
          effect: {"xp": 10, "faction": "rebels"}
        },
        {
          id: "chains",
          label: { ru: "Подёргать цепи", en: "Tug the chains" },
          outcome: { ru: "Цепи отвечают звоном из темноты. Кто-то ещё держит другой конец.", en: "The chains answer with a clink from the dark. Someone is holding the other end." },
          effect: {"hp": -1, "xp": 5, "ash": 1, "faction": "servants"}
        }
      ],
      glyph: "▽",
      desc: {
        ru: "Ступени ведут вниз, в комнату, где пахнет мокрой шкурой и железом.\n\nЗдесь что-то ело — и продолжает есть. Кости сложены аккуратной кучкой, будто в шутку.",
        en: "Steps lead down into a room that smells of wet hide and iron.\n\nSomething has been eating here — and is still eating. The bones are stacked in a neat little pile, as if for a joke."
      },
      omen: { ru: "Снизу доносится чавканье.", en: "Wet chewing drifts up from below." },
      after: { ru: "Частое дыхание обрывается. Кости остаются лежать.", en: "The quick breathing stops. The bones stay where they are." }
    },

    well: {
      choices: [
        {
          id: "call",
          label: { ru: "Окликнуть глубину", en: "Call into the depths" },
          roll: {
            sides: 6,
            label: { ru: "Колодец", en: "The Well" },
            ask: { ru: "Вы окликаете колодец. Бросьте d6 и введите результат.", en: "You call down the well. Roll d6 and enter the result." },
            outcomes: [
              {
                max: 2,
                text: { ru: "Вам отвечает собственный голос — но не вашими словами. На миг вы забываете, как вас зовут.", en: "Your own voice answers — but not with your words. For a moment you forget your name." },
                effect: { ash: 1, hp: -1 }
              },
              {
                max: 4,
                text: { ru: "Из глубины поднимается холодное дыхание. У края сруба оседает иней.", en: "Cold breath rises from the depths. Frost settles on the rim of the frame." },
                effect: { xp: 5 }
              },
              {
                max: 6,
                text: { ru: "Глубина перестаёт перечислять и отчётливо произносит: «Верес». Это имя остаётся на языке, как соль.", en: "The depths stop reciting and say clearly: 'Vares.' The name stays on your tongue like salt." },
                effect: { name: "ascetic", xp: 10 }
              }
            ]
          }
        },
        {
          id: "water",
          label: { ru: "Набрать воды", en: "Draw water" },
          outcome: { ru: "Вы черпаете воду в пригоршню. Она отдаёт железом, но горло отпускает.", en: "You scoop water into your hands. It tastes of iron, but your throat eases." },
          effect: { hp: 2, faction: "servants" }
        }
      ],
      glyph: "◉",
      omen: { ru: "Цепь в колодце звенит в такт вашему дыханию.", en: "The chain in the well rings in time with your breathing." },
      after: { ru: "Цепь ещё качается, хотя вы не касались ворота.", en: "The chain still swings, though you never touched the windlass." }
    },

    belfry: {
      choices: [
        {
          id: "ring",
          label: { ru: "Ударить в колокол", en: "Strike the bell" },
          roll: {
            sides: 6,
            label: { ru: "Колокольня", en: "The Belfry" },
            ask: { ru: "Вы берётесь за верёвку. Бросьте d6 и введите результат.", en: "You take hold of the rope. Roll d6 and enter the result." },
            outcomes: [
              {
                max: 2,
                text: { ru: "Колокол бьёт глухо, и металл обжигает ладонь. Мальчик исчезает, а на полу вместо мела проступает имя: Лиан.", en: "The bell tolls dull, and the metal burns your palm. The boy vanishes; in place of the chalk a name appears on the floor: Lian." },
                effect: { name: "singer", hp: -1 }
              },
              {
                max: 4,
                text: { ru: "Колокол звучит ровно, и на миг кажется, что поёт женский голос. Имя приходит само: Лиан.", en: "The bell sounds true, and for a moment a woman's voice seems to sing. The name comes by itself: Lian." },
                effect: { name: "singer", xp: 10 }
              },
              {
                max: 6,
                text: { ru: "Удар раскатывается над холмом, и тени внизу отступают. Вы слышите имя: Лиан — и ещё одно, тёплое: Морна.", en: "The stroke rolls over the hill and the shadows below retreat. You hear a name: Lian — and another, warm one: Morna." },
                effect: { name: "singer", light: 2, xp: 15, faction: "servants" }
              }
            ]
          }
        },
        {
          id: "listen",
          label: { ru: "Слушать колокол", en: "Listen to the bell" },
          outcome: { ru: "Колокол молчит, но мальчик шепчет, не разжимая ладоней: «Он звонит в третий раз. Не надо было».", en: "The bell is silent, but the boy whispers through his hands: 'It rings for the third time. You should not have come.'" },
          effect: { xp: 5, faction: "servants" }
        }
      ],
      glyph: "♫",
      omen: { ru: "На колоколе нет трещин, а на полу — осколки.", en: "The bell has no crack, yet the floor is strewn with shards." },
      after: { ru: "Верёвка ещё качается, хотя ветра нет.", en: "The rope still sways, though there is no wind." }
    },

    mirror: {
      choices: [
        {
          id: "look",
          label: { ru: "Заглянуть в большое зеркало", en: "Look into the great mirror" },
          roll: {
            sides: 6,
            label: { ru: "Зеркало", en: "The Mirror" },
            ask: { ru: "Вы смотрите в стекло. Бросьте d6 и введите результат.", en: "You look into the glass. Roll d6 and enter the result." },
            outcomes: [
              {
                max: 2,
                text: { ru: "Садовник царапает стекло быстрее, чем вы успеваете прочитать. Имя — Корн — остаётся, но из зеркала вслед вам смотрит кто-то ещё.", en: "The gardener scratches the glass faster than you can read. The name — Korn — remains, but someone else looks out of the mirror after you." },
                effect: { name: "gardener", hp: -2 }
              },
              {
                max: 4,
                text: { ru: "Садовник кивает и опускает ножницы. Имя Корн проступает на стекле, как выдох.", en: "The gardener nods and lowers the shears. The name Korn rises on the glass like a breath." },
                effect: { name: "gardener", xp: 10 }
              },
              {
                max: 6,
                text: { ru: "За вашим отражением стоят ещё двое, и сад за стеклом цветёт. Имя Корн приходит вместе с теплом.", en: "Two others stand behind your reflection, and the garden beyond the glass is in bloom. The name Korn arrives with warmth." },
                effect: { name: "gardener", hp: 1, xp: 15 }
              }
            ]
          }
        },
        {
          id: "break",
          label: { ru: "Разбить ближнее зеркало", en: "Break the nearest mirror" },
          outcome: { ru: "Стекло рассыпается, и в нише за ним лежат сухая роза и кошель.", en: "The glass shatters, and in the niche behind it lie a dried rose and a purse." },
          effect: { gold: 6, xp: 5, ash: 1, faction: "rebels" }
        }
      ],
      glyph: "◫",
      omen: { ru: "Ваше отражение моргает раньше вас.", en: "Your reflection blinks before you do." },
      after: { ru: "Зеркала стоят пустые; только в одном кто-то тихо считает.", en: "The mirrors stand empty; in one of them someone is quietly counting." }
    },

    hermit: {
      choices: [
        {
          id: "ask",
          label: { ru: "Спросить о трёх именах", en: "Ask about the three names" },
          outcome: { ru: "«Аскет, Певец, Садовник, — говорит старик. — Так их звали в Терне после того, как имена стёрли. Настоящие имена Дом хранит в трёх местах: в колодце, в колоколе и в зеркале. Назовёшь все три — Дом тебя услышит».", en: "'The Ascetic, the Singer, the Gardener,' says the old man. 'That is what Thurn called them after the names were erased. The House keeps their true names in three places: in the well, in the bell and in the mirror. Name all three and the House will hear you.'" },
          effect: { xp: 20, faction: "servants" }
        },
        {
          id: "bless",
          label: { ru: "Попросить благословения", en: "Ask for a blessing" },
          outcome: { ru: "Старик чертит в земле круг, даёт вам горсть соли и склянку из-под свечи. «Это тебе на дорогу».", en: "The old man draws a circle in the earth and gives you a pinch of salt and a vial from beneath the candle. 'For the road.'" },
          effect: { hp: 2, potions: 1, xp: 10, faction: "servants" }
        }
      ],
      glyph: "⌂",
      omen: { ru: "Свеча горит, не тая.", en: "The candle burns without melting." },
      after: { ru: "Старик снова принимается раскладывать землю.", en: "The old man returns to sorting his earth." }
    },

    cistern: {
      choices: [
        {
          id: "woman",
          label: { ru: "Спросить утопленницу об имени", en: "Ask the drowned woman's name" },
          outcome: { ru: "Вода вокруг неё расходится кругом, и она шепчет одно слово: «Морна». Потом её платье опускается в воду, будто никого и не было.", en: "The water circles around her and she whispers one word: 'Morna.' Then her dress sinks into the water as if she had never been." },
          effect: { xp: 15, faction: "servants" }
        },
        {
          id: "wall",
          label: { ru: "Осмотреть каменный жёлоб", en: "Inspect the stone channel" },
          outcome: { ru: "В щели под ряской — обручальное кольцо и горсть монет. Кольцо тяжёлое, как будто его долго носили в воде.", en: "In a crack under the duckweed lie a wedding ring and a handful of coins. The ring is heavy, as if long worn in water." },
          effect: { gold: 8, xp: 5, faction: "court" }
        }
      ],
      glyph: "≈",
      omen: { ru: "Ряска расходится кругом, хотя вода неподвижна.", en: "The duckweed parts in a ring, though the water is still." },
      after: { ru: "Вода снова спокойна. Где-то капает.", en: "The water is calm again. Somewhere it drips." }
    }
  };

  Object.keys(SCENES).forEach(function (id) {
    if (root.DATA.ROOMS[id]) Object.assign(root.DATA.ROOMS[id], SCENES[id]);
  });

  root.DATA.SCENES = SCENES;
})(window);
