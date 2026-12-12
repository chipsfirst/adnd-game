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
          outcome: { ru: "«Три печати, — говорит он, не поднимая глаз. — Кость в крипте, кровь в костехранилище, сталь в галерее. Кто возьмёт — тот и хозяин». Он врёт только про хозяина.", en: "'Three seals,' he says without looking up. 'Bone in the crypt, blood in the ossuary, steel in the gallery. Take them and the House is yours.' Only the last part is a lie." },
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
          label: { ru: "Раскопать свежую могилу", en: "Dig up the fresh grave" },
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
      glyph: "↟",
      omen: { ru: "Кровь дышит в такт вашим шагам.", en: "The blood breathes in time with your steps." }
    },
    gate: {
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
      glyph: "⚔",
      desc: {
        ru: "Стойки пусты, крюки выгнуты — оружие снимали в спешке. В углу под паутиной лежит меч с клеймом оружейника: клинок тусклый, но в нём ещё живёт злость.\n\nВ воздухе гудит, будто рядом пчелиный рой. Источник гула не виден, и это хуже всего.",
        en: "The weapon racks are bare and the hooks bent — the arms were taken in a hurry. In the corner, under cobwebs, lies a sword bearing an armourer's mark: its edge is dull, but an old anger still lives in the steel.\n\nSomething buzzes in the air like a distant swarm. The source is not visible, and that is the worst part."
      },
      omen: { ru: "Под потолком что-то шевелится.", en: "Something stirs under the ceiling." },
      after: { ru: "Гул обрывается. Паутина качается без ветра.", en: "The buzzing stops. The cobwebs sway without wind." }
    },

    cell: {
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
          label: { ru: "Открыть саркофаг", en: "Open the sarcophagus" },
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
      glyph: "♨",
      desc: {
        ru: "Огромная печь ещё дышит жаром, хотя топки давно пусты. Из углей медленно поднимается фигура из шлака и сажи.\n\nЗа ней, в огне, лежит третья печать. Жар идёт волнами, и воздух над полом дрожит.",
        en: "The great furnace still breathes heat though its fires died long ago. From the coals a figure of slag and cinder slowly rises.\n\nBehind it, in the flame, lies the third seal. The heat comes in waves, and the air above the floor shivers."
      },
      omen: { ru: "Жар бьёт в лицо, хотя печь мертва.", en: "Heat strikes your face, though the furnace is dead." },
      after: { ru: "Шлак остывает и трескается. Печать обжигает пальцы.", en: "The slag cools and cracks. The seal burns your fingers." }
    },

    choir: {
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
      glyph: "◈",
      desc: {
        ru: "Пыльная комната без окон. На постаменте — шкатулка с золотом, рядом два зелья и щит.\n\nВ углу стоит статуя — слишком живая на вид, но она не двигается. На её плече осела пыль столетий.",
        en: "A dusty windowless room. On a pedestal lies a strongbox of gold, two potions and a shield beside it.\n\nA statue stands in the corner — far too alive to look at, but it does not move. Centuries of dust have settled on its shoulders."
      },
      omen: { ru: "Пыль здесь не поднимается — её что-то держит.", en: "The dust will not rise here — something holds it down." }
    },

    tomb: {
      glyph: "⚰",
      desc: {
        ru: "Саркофаги стоят вплотную, и на каждом вырезано одно и то же имя. Плиты сдвинуты изнутри.\n\nВ дальнем конце, в клубах пыли, стоит забинтованная фигура. Она не дышит, но ждёт.",
        en: "Sarcophagi stand shoulder to shoulder, each carved with the same name. The lids were pushed aside from within.\n\nAt the far end, in a cloud of dust, stands a bandaged figure. It does not breathe, but it waits."
      },
      omen: { ru: "Бинты пахнут смолой и сушёным мясом.", en: "The bandages smell of resin and dried meat." },
      after: { ru: "Бинты оседают грудой. Пыль наконец опускается.", en: "The bandages slump into a heap. The dust settles at last." }
    },

    pen: {
      glyph: "❖",
      desc: {
        ru: "Псарня, разломанная изнутри. Солома, кости, глубокие борозды в полу.\n\nВ темноте горят два глаза, и слышно дыхание размером с кузнечный мех.",
        en: "A kennel broken from the inside. Straw, bones, deep grooves in the floor.\n\nTwo eyes burn in the dark, and the breathing sounds like a blacksmith's bellows."
      },
      omen: { ru: "Солома хрустит не под вашими ногами.", en: "The straw crunches under something that is not you." },
      after: { ru: "Дыхание стихает. Остаётся запах мокрой шерсти.", en: "The breathing stops. Only the smell of wet hide remains." }
    },

    tower: {
      glyph: "♜",
      desc: {
        ru: "Телескоп давно упал и треснул. На стенах — царапины, будто кто-то считал дни.\n\nВ нише сидит гаргулья. Нельзя понять, статуя это или нет — и от этого холодеют руки.",
        en: "The telescope fell long ago and its mirror cracked. The walls are scratched as if someone counted the days.\n\nA gargoyle sits in the niche. There is no telling whether it is a statue, and that is what makes your hands cold."
      },
      omen: { ru: "Царапины на стене свежие.", en: "The scratches on the wall are fresh." },
      after: { ru: "Камень осыпается. В нише пусто, и это хуже.", en: "The stone crumbles away. The niche is empty, and that is worse." }
    },

    pit: {
      glyph: "▽",
      desc: {
        ru: "Ступени ведут вниз, в комнату, где пахнет мокрой шкурой и железом.\n\nЗдесь что-то ело — и продолжает есть. Кости сложены аккуратной кучкой, будто в шутку.",
        en: "Steps lead down into a room that smells of wet hide and iron.\n\nSomething has been eating here — and is still eating. The bones are stacked in a neat little pile, as if for a joke."
      },
      omen: { ru: "Снизу доносится чавканье.", en: "Wet chewing drifts up from below." },
      after: { ru: "Частое дыхание обрывается. Кости остаются лежать.", en: "The quick breathing stops. The bones stay where they are." }
    }
  };

  Object.keys(SCENES).forEach(function (id) {
    if (root.DATA.ROOMS[id]) Object.assign(root.DATA.ROOMS[id], SCENES[id]);
  });

  root.DATA.SCENES = SCENES;
})(window);
