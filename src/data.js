/* Мир и тексты интерфейса. Расы, классы и монстры — в rules.js. */
(function (root) {
  "use strict";

  var ROOMS = {
    village: {
      id: "village", x: 0, y: -2,
      name: { ru: "Деревня у моста", en: "Village by the Bridge" },
      air: { ru: "сырой землёй, дымом и мокрой шерстью", en: "of wet earth, smoke and damp wool" },
      desc: {
        ru: "Дома стоят по склону, и над каждым висит багровая дымка — ровным слоем, будто где-то горит небо. Колодец затянут коркой, вёдра пусты, ставни закрыты в третью ночь подряд.\n\nЗа мостом начинается аллея. На столбе у въезда висит фонарь, и в его свете отпечатались чужие шаги — все вели вверх и ни одни обратно.\n\nВыше крыш, в багровой дымке, темнеет стена монастыря — и кажется ближе, чем должна быть. Над воротами не кружат птицы. У ближнего дома под крыльцом лежит собака и не поднимает головы; на двери мелом нарисованы три круга — кость, кровь и сталь. У моста, под фонарём, сидит смотритель — единственный, кто ещё поднимает глаза; у ног его ведро с водой.",
        en: "Houses climb the slope, each with a crimson haze on its roof — like smoke that will not rise. The well is crusted over, the buckets empty, the shutters shut for the third night running.\n\nThe drive begins beyond the bridge. A lantern hangs from the gatepost, and in its light the mud holds footprints — every one leading up, not a single one coming back.\n\nAbove the roofs, in the crimson haze, the monastery wall darkens — and seems closer than it should be. No birds circle the gate. Under the porch of the nearest house a dog lies with its head down; on the door three circles are drawn in chalk — bone, blood and steel. By the bridge, under the lantern, sits the gatekeeper — the only one who still looks up; a bucket of water stands at his feet."
      },
      items: [{ type: "potion", n: 1 }],
      exits: { north: "road", west: "well" }
    },
    chapel: {
      id: "chapel", x: -1, y: -1,
      name: { ru: "Часовня обетов", en: "Chapel of Vows" },
      air: { ru: "ладаном, старым воском и холодным камнем", en: "of incense, old wax and cold stone" },
      desc: {
        ru: "Часовня мала, но стены расписаны в три яруса: внизу — кость, посередине — кровь, вверху — сталь. Так в Терне запомнили три обета, которыми Дом держал гору.\n\nСтол не разграблен. На нём лежат три монеты и записка: «Кто вернёт печати — вернёт имена».",
        en: "The chapel is small, but its walls are painted in three tiers: bone below, blood in the middle, steel above. That is how Thurn remembered the three vows with which the House held the mountain.\n\nThe table has not been looted. Three coins and a note lie on it: 'Who returns the seals returns the names.'"
      },
      altar: true,
      exits: { east: "road", north: "belfry" }
    },
    graveyard: {
      id: "graveyard", x: 1, y: -1,
      name: { ru: "Погост", en: "The Graveyard" },
      air: { ru: "мокрой глиной, мхом и чем-то сладковатым", en: "of wet clay, moss and something sweetish" },
      desc: {
        ru: "Плиты стоят криво, и почти на всех имена стёрты — будто кто-то тёр их ладонью, год за годом. Уцелели три: Аскет, Певец и Садовник.\n\nПод тремя камнями земля просела изнутри. В изголовье одного лежит амулет, ещё тёплый.",
        en: "The slabs lean, and on almost every one the name is worn away — as if someone rubbed it out with a palm, year after year. Three survive: the Ascetic, the Singer and the Gardener.\n\nBeneath three stones the earth has sunk inward. An amulet lies at the head of one, still warm."
      },
      stash: [{ type: "amulet", n: 1 }],
      monster: "zombie",
      exits: { west: "road", north: "hermit" }
    },
    road: {
      id: "road", x: 0, y: -1,
      name: { ru: "Аллея к Дому", en: "The House Drive" },
      air: { ru: "пылью, железом и багровой гарью", en: "of dust, iron and crimson soot" },
      desc: {
        ru: "Дорога поднимается серпантином, и с каждым шагом багровой дымки больше. Она не хрустит под сапогом — она дышит, медленно и ровно, как спящий.\n\nВпереди видны врата Дома. Над ними нет ни птиц, ни облаков — только багровая мгла, которая начинается сразу за стеной. Слева под дорогой шумит река, справа тянется сухая изгородь, в которой путается ветер.",
        en: "The drive climbs in switchbacks, and with every step the crimson haze thickens. It does not crunch underfoot — it breathes, slow and even, like a sleeper.\n\nThe House gates are ahead. Above them there are no birds and no clouds — only crimson murk that begins right behind the wall. Below the road a river mutters; to the right a dead hedge catches the wind."
      },
      exits: { south: "village", west: "chapel", east: "graveyard", north: "gate" }
    },
    gate: {
      id: "gate", x: 0, y: 0,
      name: { ru: "Врата с пастью", en: "The Maw Gate" },
      air: { ru: "ржавчиной, туманом и мокрой сталью", en: "of rust, fog and wet steel" },
      desc: {
        ru: "Кованые створки проржавели насквозь, но всё ещё держат туман. За спиной — сырой свет дня, впереди — двор, заросший чёрной травой. На камне выбито: «Кто войдёт — не выйдет тем же».",
        en: "The iron gates have rusted through, yet they still hold back the fog. Daylight glimmers behind you; ahead lies a courtyard choked with black grass. A carving reads: 'Who enters shall not leave the same.'"
      },
      exits: { south: "road", north: "courtyard" }
    },
    courtyard: {
      id: "courtyard", x: 0, y: 1,
      name: { ru: "Парадный двор", en: "The Forecourt" },
      air: { ru: "битой травой, кровью и стоячей водой", en: "of crushed grass, blood and still water" },
      desc: {
        ru: "Чёрная трава хрустит под ногами, будто битое стекло. Посреди двора — сухой фонтан с фигурой в ливрее; из её рта тонкой струйкой сочится кровь. У фонтана кто-то копошится. Вокруг фонтана — кольцо следов: кто-то ходил по кругу.",
        en: "Black grass crunches underfoot like broken glass. In the middle of the courtyard stands a dry fountain with a liveried figure; blood trickles in a thin stream from its mouth. Something is moving beside it. A ring of footprints circles the fountain, as if someone walked round and round."
      },
      monster: "kobold",
      items: [{ type: "potion", n: 1 }, { type: "torch", n: 2 }],
      exits: { south: "gate", north: "nave", east: "cistern" }
    },
    nave: {
      id: "nave", x: 0, y: 2,
      name: { ru: "Большой зал", en: "The Great Hall" },
      air: { ru: "пылью, свечным жиром и старым деревом", en: "of dust, tallow and old wood" },
      desc: {
        ru: "Вода стоит по колено и пахнет железом. Потолок теряется в темноте. Стулья прогнили, а на возвышении лежит морская раковина: здесь молились не только камню. Рядом — каменная чаша для подношений, и золото в ней ещё имеет вес.",
        en: "Water stands knee-deep and smells of iron. The ceiling dissolves into darkness. The chairs have rotted, and a seashell rests on the dais: they prayed to more than stone here. Beside it stands a stone offering bowl, and gold still has weight in it."
      },
      monster: "goblin",
      items: [{ type: "potion", n: 1 }, { type: "torch", n: 2 }],
      altar: true,
      exits: { south: "courtyard", west: "hall", east: "armory", north: "library" }
    },
    hall: {
      id: "hall", x: -1, y: 2,
      name: { ru: "Столовая", en: "The Dining Hall" },
      air: { ru: "остывшей золой, вином и плесенью", en: "of cold ash, wine and mould" },
      desc: {
        ru: "Длинные столы накрыты на десятки гостей, но тарелки пусты, а свечи оплыли столетия назад. Пахнет воском и мокрой шерстью. Под столом кто-то шуршит. У стола отодвинут стул, в углу — буфет с приоткрытой дверцей.",
        en: "Long tables are laid for dozens of guests, but the plates are empty and the candles guttered out centuries ago. It smells of wax and wet wool. Something rustles under the table. One chair is pulled back from the table; in the corner a sideboard stands with its door ajar."
      },
      monster: "rat",
      items: [{ type: "potion", n: 2 }, { type: "gold", n: 5 }, { type: "torch", n: 2 }],
      stash: [{ type: "potion", n: 2 }],
      exits: { east: "nave", north: "crypt", west: "mirror" }
    },
    armory: {
      id: "armory", x: 1, y: 2,
      name: { ru: "Оружейная", en: "The Armoury" },
      air: { ru: "маслом, ржавчиной и кожей", en: "of oil, rust and leather" },
      desc: {
        ru: "Стойки пусты. Лишь в углу, под паутиной, лежит меч с клеймом оружейника: клинок тусклый, но в нём ещё живёт злость. В воздухе гудит, будто где-то рядом пчелиный рой. На полке у входа — банка с маслом.",
        en: "The weapon racks are bare. Only in the corner, under cobwebs, lies a sword bearing an armourer's mark: its edge is dull, but an old anger still lives in the steel. Something buzzes in the air like a distant swarm. On a shelf by the door stands a jar of oil."
      },
      monster: "stirge",
      items: [{ type: "sword", n: 1 }],
      exits: { west: "nave", north: "cell", south: "cistern" }
    },
    cell: {
      id: "cell", x: 1, y: 3,
      name: { ru: "Комната прислуги", en: "Servants’ Room" },
      air: { ru: "затхлой соломой, потом и щёлочью", en: "of stale straw, sweat and lye" },
      desc: {
        ru: "Узкая комната: продавленная койка, перевёрнутый портрет хозяйки, на гвозде — кольчуга, зашитая грубой нитью. Кто-то готовился уходить, но так и не ушёл. На стене — зарубки: кто-то считал дни.",
        en: "A narrow room: a sagging cot, the mistress's portrait turned to the wall, and a chain shirt on a nail, mended with coarse thread. Someone meant to leave, and never did. Marks are cut into the wall — someone counted the days."
      },
      monster: "skeleton",
      items: [{ type: "armor", n: 1 }, { type: "gold", n: 2 }, { type: "torch", n: 1 }],
      exits: { south: "armory", west: "library", north: "furnace", east: "pen" }
    },
    crypt: {
      id: "crypt", x: -1, y: 3,
      name: { ru: "Фамильная крипта", en: "Family Crypt" },
      air: { ru: "сырым камнем, костью и землёй", en: "of damp stone, bone and earth" },
      desc: {
        ru: "Каменные ниши уходят рядами в темноту. На дальней плите сидит фигура в доспехе из костей и медленно поворачивает голову. Над ней, в трещине, светится печать.",
        en: "Stone niches recede in rows into the dark. On the far slab sits a figure in armor of bone, slowly turning its head. Above it, in a crack, a seal glimmers."
      },
      monster: "ghoul",
      seal: "bone",
      stash: [{ type: "gold", n: 10 }],
      exits: { south: "hall", north: "ossuary" }
    },
    library: {
      id: "library", x: 0, y: 3,
      name: { ru: "Библиотека", en: "The Library" },
      air: { ru: "чернилами, пылью и сухой бумагой", en: "of ink, dust and dry paper" },
      desc: {
        ru: "Книги разбухли от сырости, страницы слиплись в серые комья. На конторке уцелел дневник: «Печати не запирают его. Они держат нас внутри». За корешками книг что-то тускло блестит. В шкафу у двери догорают свечи.",
        en: "The books are swollen with damp, their pages clotted into grey lumps. A diary survives on the desk: 'The seals do not lock him in. They keep us inside.' Something glints dully behind the spines. In a cupboard by the door candles still burn."
      },
      monster: "orc",
      items: [{ type: "potion", n: 1 }, { type: "gold", n: 4 }, { type: "torch", n: 2 }],
      stash: [{ type: "amulet", n: 1 }],
      exits: { south: "nave", west: "crypt", east: "cell", north: "scriptorium" }
    },
    ossuary: {
      id: "ossuary", x: -1, y: 4,
      name: { ru: "Костехранилище", en: "The Ossuary" },
      air: { ru: "костью, известью и сладким тленом", en: "of bone, lime and sweet decay" },
      desc: {
        ru: "Стены сложены из черепов, и пустые глазницы смотрят в одну точку — вверх. В центре зала парит фигура в лохмотьях, сжимая вторую печать.",
        en: "The walls are stacked from skulls, and every empty socket stares at one point: upward. At the center of the hall drifts a figure in rags, clutching the second seal."
      },
      monster: "wight",
      seal: "ash",
      exits: { south: "crypt", east: "scriptorium", north: "tomb" }
    },
    scriptorium: {
      id: "scriptorium", x: 0, y: 4,
      name: { ru: "Кабинет", en: "The Study" },
      air: { ru: "чернилами, воском и холодным пеплом", en: "of ink, wax and cold ash" },
      desc: {
        ru: "Конторки стоят рядами, как надгробия. По полу тянется бурый след к лестнице наверх. В шкафу уцелела склянка с зельем. На конторках — чернильницы и перья, рядом стопки бумаг.",
        en: "Desks stand in rows like headstones. A brown trail crosses the floor toward the stairs above. A vial of medicine survives in a cabinet. Inkwells and quills lie on the desks beside stacks of paper."
      },
      monster: "hobgoblin",
      items: [{ type: "torch", n: 3 }, { type: "gold", n: 3 }],
      exits: { south: "library", west: "ossuary", north: "choir" }
    },
    furnace: {
      id: "furnace", x: 1, y: 4,
      name: { ru: "Кухня", en: "The Kitchen" },
      air: { ru: "гарью, жиром и остывшим металлом", en: "of soot, grease and cold metal" },
      desc: {
        ru: "Огромная печь ещё дышит жаром, хотя топки давно пусты. Из углей медленно поднимается фигура из шлака и сажи. За ней, в огне, что-то блестит — но жар не подпускает. У шестка лежат щипцы.",
        en: "The great furnace still breathes heat though its fires died long ago. From the coals a figure of slag and cinder slowly rises. Something glints behind it in the flame, but the heat will not let you near. Tongs lie by the hearth."
      },
      monster: "ogre",
      exits: { south: "cell", east: "tower" }
    },
    choir: {
      id: "choir", x: 0, y: 5,
      name: { ru: "Галерея портретов", en: "Portrait Gallery" },
      air: { ru: "лаком, пылью и застоявшимся воздухом", en: "of varnish, dust and stale air" },
      desc: {
        ru: "Потолок вздымается вверх, как рёбра кита. Вдоль стен стоят фигуры в капюшонах — не люди, а столбы крови. Они поют без звука, и от этого ноют зубы. У ближней банкетки кто-то обронил склянку, а восточная стена отзывается пустотой, если постучать.",
        en: "The ceiling rises like a whale's ribs. Hooded figures stand along the walls — not people, but pillars of blood. They sing without sound, and it makes your teeth ache. Someone dropped a vial by the nearest bench, and the eastern wall sounds hollow when struck."
      },
      monster: "wraith",
      seal: "ember",
      secretExits: { east: "vault" },
      exits: { south: "scriptorium", north: "throne", west: "tomb" }
    },
    throne: {
      id: "throne", x: 0, y: 6,
      name: { ru: "Тронный зал", en: "The Throne Hall" },
      air: { ru: "воском, железом и древней пылью", en: "of wax, iron and ancient dust" },
      desc: {
        ru: "Кровь стоит по колено, и в ней угадываются очертания придворных. На троне из обугленного дуба сидит тот, кто не согласился умирать: корона из чёрного стекла, вместо сердца — пульсирующий сгусток.",
        en: "Blood lies knee-deep here, and the shapes of courtiers can be guessed within it. On a throne of charred oak sits one who refused to die: a crown of black glass, a pulsing clot where his heart used to be."
      },
      monster: "lich",
      sealsRequired: 3,
      boss: true,
      exits: { south: "choir" }
    },
    vault: {
      id: "vault", x: 1, y: 5,
      name: { ru: "Тайник", en: "The Sealed Vault" },
      air: { ru: "сухой кожей, золотом и мышиным помётом", en: "of dry leather, gold and mouse droppings" },
      desc: {
        ru: "Пыльная комната без окон. На постаменте — шкатулка с золотом, рядом два зелья и щит. В углу стоит статуя, слишком уж живая на вид — но она не двигается.",
        en: "A dusty windowless room. On a pedestal lies a strongbox of gold, two potions and a shield beside it. In the corner stands a statue that looks far too alive — but it does not move."
      },
      items: [{ type: "gold", n: 25 }, { type: "potion", n: 2 }, { type: "shield", n: 1 }],
      monster: "carrion",
      exits: { west: "choir", north: "pit" }
    },
    tomb: {
      id: "tomb", x: -1, y: 5,
      name: { ru: "Усыпальница", en: "The Burial Hall" },
      air: { ru: "смолой, бинтами и сухой землёй", en: "of resin, bandages and dry earth" },
      desc: {
        ru: "Саркофаги стоят вплотную, и на каждом вырезано одно и то же имя. В дальнем конце, в клубах пыли, стоит забинтованная фигура. Она не дышит, но ждёт.",
        en: "Sarcophagi stand shoulder to shoulder, each carved with the same name. At the far end, in a cloud of dust, stands a bandaged figure. It does not breathe, but it waits."
      },
      monster: "mummy",
      items: [{ type: "gold", n: 15 }],
      exits: { south: "ossuary", east: "choir" }
    },
    pen: {
      id: "pen", x: 2, y: 3,
      name: { ru: "Псарня", en: "The Kennels" },
      air: { ru: "соломой, зверем и кровью", en: "of straw, beast and blood" },
      desc: {
        ru: "Псарня для скота, разломанная изнутри. Солома, кости, глубокие борозды в полу. В темноте горят два глаза и слышно дыхание размером с кузнечный мех.",
        en: "A kennel broken from the inside. Straw, bones, deep grooves in the floor. Two eyes burn in the dark, and the breathing sounds like a blacksmith's bellows."
      },
      monster: "owlbear",
      items: [{ type: "potion", n: 1 }, { type: "gold", n: 8 }],
      exits: { west: "cell" }
    },
    tower: {
      id: "tower", x: 2, y: 4,
      name: { ru: "Обсерватория", en: "The Observatory" },
      air: { ru: "пылью, латунью и сквозняком", en: "of dust, brass and a draught" },
      desc: {
        ru: "Колокол давно упал и треснул. На стенах — царапины, будто кто-то считал дни. В нише сидит горгулья, и нельзя понять, статуя это или нет. У окна — треснувший телескоп, на полу медная линейка.",
        en: "The telescope fell long ago and its mirror cracked. The walls are scratched as if someone counted the days. A gargoyle sits in the niche, and there is no telling whether it is a statue. By the window stands a cracked telescope; a brass ruler lies on the floor."
      },
      monster: "gargoyle",
      items: [{ type: "gold", n: 12 }],
      exits: { west: "furnace" }
    },
    pit: {
      id: "pit", x: 1, y: 6,
      name: { ru: "Тюремный подвал", en: "The Cells" },
      air: { ru: "сыростью, ржавчиной и стоячей водой", en: "of damp, rust and standing water" },
      desc: {
        ru: "Ступени ведут вниз, в комнату, где пахнет мокрой шкурой и железом. Здесь что-то ело — и продолжает есть.\n\nВ темноте у стены шевелятся цепи: кто-то сидел тут добровольно, судя по тому, как аккуратно сложены ключи.",
        en: "Steps lead down into a room that smells of wet hide and iron. Something has been eating here — and is still eating.\n\nChains stir against the far wall: someone sat here willingly, judging by how neatly the keys were stacked."
      },
      monster: "troll",
      items: [{ type: "gold", n: 20 }],
      exits: { north: "vault" }
    },
    well: {
      id: "well", x: -1, y: -2,
      name: { ru: "Колодец у моста", en: "The Well by the Bridge" },
      air: { ru: "мокрым камнем, ржавой цепью и стоячей водой", en: "of wet stone, rusty chain and still water" },
      desc: {
        ru: "Колодец широк, как воротовая арка, и до края затянут серой коркой. Ворот давно сломан, цепь уходит вниз и тихо звенит, хотя ветра нет. На срубе ножом вырезано: «Здесь помнят все имена, кроме своего».\n\nЕсли наклониться к краю, из глубины слышно, как кто-то повторяет имена — медленно, будто пересчитывает. Вода внизу не пахнет водой.",
        en: "The well is wide as a gate arch and crusted over to the brim with grey scum. The windlass broke long ago; the chain runs down and rings softly, though there is no wind. Carved into the frame with a knife: 'Here every name is remembered but one's own.'\n\nBend over the edge and someone below is repeating names — slowly, as if counting them out. The water at the bottom does not smell of water."
      },
      secretExits: { north: "pit" },
      exits: { east: "village" }
    },
    belfry: {
      id: "belfry", x: -1, y: -2,
      name: { ru: "Колокольня", en: "The Belfry" },
      air: { ru: "пылью, воском и медью", en: "of dust, wax and copper" },
      desc: {
        ru: "Над часовней нависает деревянная колокольня, перекошенная, как сломанная рука. Крутая лестница ведёт к колоколу — огромному и целому, без единой трещины, хотя весь пол усыпан осколками другого.\n\nПод колоколом, обхватив колени, сидит мальчик лет десяти. Он зажимает уши и смотрит на вас с ужасом. На полу мелом написано: «Он звонит в третий раз».",
        en: "A wooden belfry hangs over the chapel, warped like a broken arm. A steep stair climbs to a bell — huge and whole, without a single crack, though the floor is strewn with the shards of another.\n\nBeneath the bell sits a boy of about ten, hugging his knees. He presses his hands over his ears and watches you in horror. Chalked on the floor: 'It rings for the third time'."
      },
      exits: { south: "chapel" }
    },
    mirror: {
      id: "mirror", x: -2, y: 2,
      name: { ru: "Зеркальный зал", en: "The Mirror Hall" },
      air: { ru: "холодным стеклом и пылью", en: "of cold glass and dust" },
      desc: {
        ru: "Комната от пола до потолка завешена зеркалами в тяжёлых рамах. В одних отражается пустой зал, в других — вы, но всякий раз чуть иначе: то с короной, то в крови, то с закрытыми глазами.\n\nВ самом большом зеркале, там, где должно быть ваше отражение, стоит садовник с ножницами. Он поднимает палец и пишет на стекле изнутри: «Корн».",
        en: "The room is hung floor to ceiling with mirrors in heavy frames. Some reflect the empty hall, others reflect you — each slightly different: crowned, bloody, eyes closed.\n\nThe largest mirror, where your reflection ought to be, holds a gardener with shears. He lifts a finger and writes on the glass from inside: 'Korn'."
      },
      exits: { east: "hall", north: "ossuary" }
    },
    hermit: {
      id: "hermit", x: 0, y: 0,
      name: { ru: "Сторожка", en: "The Gravekeeper's Hut" },
      air: { ru: "сырой землёй, воском и горькими травами", en: "of wet earth, wax and bitter herbs" },
      desc: {
        ru: "У самого края погоста стоит сторожка, сложенная из надгробных обломков. Внутри горит сальная свеча, и старик с руками землекопа раскладывает на столе три кучки земли.\n\n«Я ждал кого-нибудь с той стороны холма, — говорит он, не поднимая глаз. — Ты пришёл за печатями? Тогда сначала послушай, кого ты будешь искать».",
        en: "At the very edge of the graveyard stands a hut built from broken headstones. A tallow candle burns inside, and an old man with a gravedigger's hands is sorting three little heaps of earth on the table.\n\n'I have been waiting for someone from the other side of the hill,' he says without looking up. 'You came for the seals? Then first listen to whom you will be calling back.'"
      },
      exits: { south: "graveyard" }
    },
    cistern: {
      id: "cistern", x: 1, y: 1,
      name: { ru: "Цистерна", en: "The Cistern" },
      air: { ru: "стоячей водой, тиной и холодом", en: "of still water, silt and cold" },
      desc: {
        ru: "Под двором нашлась старая цистерна: вода стоит по пояс, и в ней плавает бледная ряска. У стены — каменная лестница наверх, к оружейной, и ещё одна, уходящая в темноту.\n\nПосреди воды, по грудь, стоит женщина в мокром платье. Она не дышит и смотрит не на вас, а на ваше отражение в воде.",
        en: "Beneath the yard lies an old cistern: the water stands waist-deep and pale duckweed floats on it. Against the wall a stone stair climbs to the armoury, and another descends into darkness.\n\nWaist-deep in the middle of the water stands a woman in a soaked dress. She does not breathe, and she watches not you but your reflection in the water."
      },
      monster: "drowned",
      items: [{ type: "potion", n: 1 }, { type: "gold", n: 8 }],
      exits: { west: "courtyard", north: "armory" }
    }
  };

  /* Дополнительные детали комнат: печатаются при первом входе, ниже описания. */
  var EXTRA = {
    village: {
      ru: "Где-то за домами скрипит колодезный ворот, хотя ветра нет. На пороге ближнего дома кто-то оставил миску с водой — она ещё тёплая.",
      en: "Somewhere behind the houses a well windlass creaks, though there is no wind. On the nearest doorstep someone left a bowl of water — it is still warm."
    },
    chapel: {
      ru: "Под скамьями сухо, а на стенах проступает соль. Свечи в подсвечниках оплыли так, будто горели до последнего. Если приложить ладонь к нижнему ярусу росписи, камень отзывается теплом.",
      en: "It is dry under the benches, and salt seeps through the walls. The candles have guttered as if they burned to the very end. Press a palm to the lowest tier of the painting and the stone answers with warmth."
    },
    graveyard: {
      ru: "Между плитами пробивается трава, но она седая, будто присыпана пеплом. Где-то капает вода — ровно, как метроном. На одном камне лежит детская рукавица, ещё мягкая.",
      en: "Grass pushes between the slabs, but it is grey, as if dusted with ash. Water drips somewhere — steady as a metronome. A child's mitten lies on one stone, still soft."
    },
    road: {
      ru: "Справа тянется сухая изгородь, слева — обрыв, и внизу шумит река, которой не видно. Столбы по обочине наклонены в одну сторону, будто их толкали годы.",
      en: "A dead hedge runs on the right, a drop on the left, and below it a river sounds but cannot be seen. The roadside posts lean one way, as if years had pushed them."
    },
    gate: {
      ru: "Металл холодный даже сквозь перчатку. На створках видны вмятины изнутри — по ним били, и не раз. Над аркой в гнезде лежит что-то белое, но птицы там нет.",
      en: "The metal is cold even through a glove. The leaves are dented from the inside — struck, and more than once. In a nest above the arch something white lies, but there is no bird."
    },
    courtyard: {
      ru: "Чёрная трава пахнет йодом. В окнах по кругу не горит ни огня, и всё же кажется, что за вами следят. Фонтан молчит, но вода в его чаше стоит, хотя дождя не было.",
      en: "The black grass smells of iodine. Not a single window around the yard is lit, and yet you feel watched. The fountain is silent, but water stands in its basin, though there has been no rain."
    },
    nave: {
      ru: "Плеск шагов уходит далеко вперёд и возвращается с опозданием. Где-то под водой лежит утварь — угадывается по тусклым бликам. Воздух густой, будто перед грозой.",
      en: "Your steps splash far ahead and come back late. Something lies under the water — you can tell by dull glints. The air is thick, as before a storm."
    },
    hall: {
      ru: "Столы накрыты с той аккуратностью, что бывает перед приходом хозяина. Салфетки сложены, приборы выровнены. Только стулья стоят немного не так, как сели бы живые.",
      en: "The tables are laid with the neatness that comes before the master arrives. Napkins folded, cutlery aligned. Only the chairs stand a little wrong, as the living would not have sat."
    },
    armory: {
      ru: "На полу — тёмные пятна там, где стояли доспехи. Масло в банке у стены ещё жидкое. Гул в воздухе идёт волнами, и на каждой волне паутина вздрагивает.",
      en: "Dark patches mark the floor where armour once stood. The oil in a jar by the wall is still liquid. The hum comes in waves, and at each wave the cobwebs shiver."
    },
    cell: {
      ru: "Койка заправлена, будто её ждут. На подоконнике — три камешка, выложенные в ряд. Комната кажется жилой, хотя здесь давно никто не живёт.",
      en: "The cot is made as if expecting someone. Three pebbles are laid in a row on the sill. The room feels lived in, though no one has lived here for a long time."
    },
    crypt: {
      ru: "Воздух здесь тяжелее, чем снаружи. Ниши уходят в темноту правильными рядами, и в каждой кто-то лежит. На ближней плите стёрта надпись — только след пальца.",
      en: "The air is heavier here than outside. The niches recede in orderly rows, and someone lies in each. On the nearest slab the inscription is worn away — only a finger's trace remains."
    },
    library: {
      ru: "На полу — следы, будто кто-то ходил босиком. С потолка сыплется труха, и в ней кружатся пылинки, хотя окна забиты.",
      en: "Tracks on the floor, as of bare feet. Dust sifts from the ceiling, and motes turn in it, though the windows are boarded."
    },
    ossuary: {
      ru: "Кости сложены с терпением, которого не бывает у спешащих. В воздухе стоит сухая пыль, и она не оседает. Кажется, что черепа повёрнуты к вам, куда бы вы ни отошли.",
      en: "The bones are stacked with a patience no hurried hand has. Dry dust hangs in the air and will not settle. The skulls seem turned toward you, wherever you step."
    },
    scriptorium: {
      ru: "Чернильницы пусты, но перья стоят в стакане, как солдаты. На одном листе — недописанная строка, и чернила на ней ещё блестят.",
      en: "The inkpots are dry, yet the quills stand in a glass like soldiers. One sheet holds a half-written line, its ink still shining."
    },
    furnace: {
      ru: "Жар идёт от стен, а не от топки. На полу — тёмный круг, будто кто-то стоял здесь очень долго. В углу лежат щипцы, и на них ещё не остыла сажа.",
      en: "The heat comes from the walls, not the firebox. A dark ring marks the floor, as if someone stood here a very long time. Tongs lie in the corner, soot still warm on them."
    },
    choir: {
      ru: "Звук здесь не живёт: шаг не отдаётся эхом. Свечи стоят ровно, но не горят.",
      en: "Sound does not live here: a step returns no echo. The candles stand straight but do not burn."
    },
    throne: {
      ru: "Кровь у пола гуще, и в ней плавает золотая нить. По стенам — портреты, и у всех лица закрашены. Тишина такая, что слышно, как бьётся ваше сердце.",
      en: "The blood is thicker at the floor, and a gold thread floats in it. Portraits line the walls, every face painted over. The silence is such that you hear your own heart."
    },
    vault: {
      ru: "Пыль лежит ровным слоем, и на ней нет ни одного следа, кроме вашего. Шкатулка стоит точно по центру постамента.",
      en: "Dust lies evenly, with no print but yours. The strongbox sits exactly at the centre of the pedestal."
    },
    tomb: {
      ru: "Каменные крышки сдвинуты на ладонь — все в одну сторону. В воздухе висит пыль. Где-то очень близко капает вода.",
      en: "The stone lids are shifted a hand's width — all the same way. Dust hangs in the air. Water drips somewhere very near."
    },
    pen: {
      ru: "Солома примята кругом, будто здесь долго ходили. В стене — глубокие борозды, и в них застряла шерсть.",
      en: "The straw is pressed in a circle, as if something paced here long. Deep grooves score the wall, wool caught in them."
    },
    tower: {
      ru: "Стекло телескопа треснуло звездой, и в трещинах стоит пыль. На полу — медная линейка и обрывок карты. Сверху тянет холодом, хотя окон нет.",
      en: "The telescope's glass is cracked in a star, dust settled in the fractures. A brass rule and a scrap of chart lie on the floor. Cold drifts down from above, though there are no windows."
    },
    pit: {
      ru: "Ступени скользкие, и на них темнеет что-то бурое. Внизу тепло и сыро, как в скотном загоне. Цепи на стене висят свободно, но одна ещё качается.",
      en: "The steps are slick, something brown darkening on them. Below it is warm and damp, like a byre. The chains on the wall hang slack, but one still swings."
    },
    well: {
      ru: "Сруб холодный, как лёд, хотя солнце ещё не село. Время от времени цепь дёргается сама, и по воде идёт круг.",
      en: "The frame is cold as ice, though the sun has not yet set. Now and then the chain twitches by itself and a circle widens on the water."
    },
    belfry: {
      ru: "Лестница скрипит не под вами, а над вами. На колоколе — следы ладоней, будто его держали изнутри.",
      en: "The stair creaks not under you but above you. Handprints mark the bell, as if it had been held from within."
    },
    mirror: {
      ru: "В зеркалах нет вашего дыхания, хотя стёкла запотевают. В углу, за рамой, лежит сухая роза.",
      en: "The mirrors hold no trace of your breath, yet the glass fogs. Behind a frame in the corner lies a dried rose."
    },
    hermit: {
      ru: "На столе, рядом с кучками земли, лежит старый медный ключ без замка. Старик делает вид, что не замечает вашего взгляда.",
      en: "On the table, beside the heaps of earth, lies an old brass key without a lock. The old man pretends not to notice your glance."
    },
    cistern: {
      ru: "Вода почти не движется, но ряска вокруг женщины разошлась кругом. Где-то капает — ровно, как часы.",
      en: "The water hardly moves, but the duckweed around the woman is parted in a ring. Somewhere it drips, steady as a clock."
    }
  };

  /* Второй набор деталей: выбирается при первом входе, чтобы забеги отличались. */
  var EXTRA_ALT = {
    village: {
      ru: "Над крышами висит дым, который никуда не уходит. В одном окне горит свет, и он не дрожит.",
      en: "Smoke hangs over the roofs and will not drift away. One window is lit, and the flame does not waver."
    },
    courtyard: {
      ru: "Фонтан сухой, но камень вокруг мокрый. По краю двора стоит ряд пустых ведер, и все они обращены вверх дном. Где-то скрипит ставня.",
      en: "The fountain is dry, yet the stone around it is wet. A row of empty buckets lines the yard, all turned upside down. A shutter creaks somewhere."
    },
    nave: {
      ru: "Под потолком висит пыль, и в ней видно, как что-то медленно движется. Вода у стен стоит неподвижно, а на середине зала — рябь без причины.",
      en: "Dust hangs under the ceiling, and something moves slowly within it. The water by the walls is still, but in the middle of the hall it ripples for no reason."
    },
    hall: {
      ru: "Свечи стоят ровно, но фитили у всех срезаны. На одном стуле лежит сложенная салфетка, и на ней — отпечаток ладони.",
      en: "The candles stand straight, but every wick has been cut. On one chair lies a folded napkin, and on it the print of a palm."
    },
    armory: {
      ru: "Доспех на подставке зарос ржавчиной изнутри, а снаружи блестит. На полу — вмятины от сапог, и все они ведут к выходу.",
      en: "The armour on its stand has rusted from the inside but shines without. Boot prints mark the floor, and every one leads to the door."
    },
    cell: {
      ru: "На стене — зарубки, но их считали не днями, а людьми.",
      en: "Notches score the wall, but they counted people, not days."
    },
    crypt: {
      ru: "В нишах лежат не кости, а свёрнутые одеяла. Одно развёрнуто, и в нём — тёплое пятно. На полу просыпан песок.",
      en: "The niches hold rolled blankets, not bones. One lies open, and a warm patch remains in it. Sand is spilled across the floor."
    },
    library: {
      ru: "Книги стоят корешками внутрь — так их ставят, чтобы не читали. Одна лежит открытой, и страница ещё сырая.",
      en: "The books stand with their spines inward — the way they are shelved so no one reads them. One lies open, its page still damp."
    },
    ossuary: {
      ru: "Черепа сложены в узор, и узор повторяется на потолке. В центре — пустой постамент, и пыль вокруг него не тронута.",
      en: "The skulls are stacked in a pattern, and the pattern repeats on the ceiling. At the centre stands an empty pedestal, its dust undisturbed."
    },
    choir: {
      ru: "Скамьи расставлены кругом, лицом друг к другу. В центре — сухой круг на полу, и в нём стоит запах ладана.",
      en: "The benches are set in a circle, facing one another. At the centre a dry ring marks the floor, and incense hangs in it."
    },
    throne: {
      ru: "За троном — занавес, и он шевелится без ветра. На ступенях лежат перчатки, аккуратно, пара к паре.",
      en: "A curtain hangs behind the throne and stirs without wind. Gloves lie on the steps, neatly, pair by pair."
    },
    furnace: {
      ru: "Печь остыла, но кочерга раскалена до красного. На полке — ряд пустых горшков, и в каждом ложка.",
      en: "The oven is cold, yet the poker glows red. A row of empty pots stands on the shelf, each with a spoon."
    },
    well: {
      ru: "В глубине что-то блестит — то ли монета, то ли глаз. Цепь звенит всё громче.",
      en: "Something glints at the bottom — a coin, or an eye. The chain rings louder and louder."
    },
    hermit: {
      ru: "Старик пересыпает землю с ладони на ладонь и шепчет три имени, но вы не успеваете их разобрать.",
      en: "The old man pours earth from palm to palm and whispers three names, but you cannot make them out."
    }
  };

  var ITEMS = {
    potion: {
      id: "potion", type: "potion",
      name: { ru: "Зелье лечения", en: "Potion of Healing" },
      desc: { ru: "Возвращает 1d8 хитов.", en: "Restores 1d8 hit points." }
    },
    sword: {
      id: "sword", type: "weapon",
      name: { ru: "Меч +1", en: "Sword +1" },
      hit: 1, dmg: 1,
      desc: { ru: "+1 к попаданию и урону.", en: "+1 to hit and damage." }
    },
    armor: {
      id: "armor", type: "armor",
      name: { ru: "Кольчуга", en: "Chain Mail" },
      ac: 5,
      desc: { ru: "Даёт AC 5 вместо базового.", en: "Sets AC to 5 unless your base is better." }
    },
    shield: {
      id: "shield", type: "shield",
      name: { ru: "Щит +1", en: "Shield +1" },
      ac: 1,
      desc: { ru: "Улучшает AC на 1.", en: "Improves AC by 1." }
    },
    amulet: {
      id: "amulet", type: "amulet",
      name: { ru: "Амулет Дома", en: "House Amulet" },
      save: 1,
      desc: { ru: "+1 ко всем спасброскам.", en: "+1 to all saving throws." }
    },
    torch: {
      id: "torch", type: "torch",
      name: { ru: "Факел", en: "Torch" },
      desc: { ru: "Добавляет 6 единиц света.", en: "Adds 6 units of light." }
    },
    gold: {
      id: "gold", type: "gold",
      name: { ru: "Золото", en: "Gold" }
    }
  };

  /* Истинные имена трёх первых хранителей печатей. Все три открывают
     особую концовку «Возвращение имён». */
  var NAMES = {
    ascetic: { ru: "Верес", en: "Vares" },
    singer: { ru: "Лиан", en: "Lian" },
    gardener: { ru: "Корн", en: "Korn" }
  };

  /* Неожиданные повороты. Срабатывают нечасто и не повторяются.
     Если есть sides — исход зависит от броска, который игрок вводит сам. */
  var TWISTS = [
    {
      id: "nameEcho",
      trigger: "any", minTurn: 3, maxSeals: 0,
      label: { ru: "Эхо имён", en: "Echo of Names" },
      sides: 6,
      text: {
        ru: "Из-под пола тянет холодом, и кто-то невидимый начинает перечислять имена — ваше в списке последнее, и оно звучит неправильно.",
        en: "Cold seeps up through the floor, and someone unseen begins reciting names — yours is last on the list, and it sounds wrong."
      },
      outcomes: [
        {
          max: 2,
          text: { ru: "Шёпот путает буквы, и вы на миг забываете, как зовут вас самих. В висках холодеет.", en: "The whisper tangles the letters, and for a moment you forget your own name. Your temples grow cold." },
          effect: { hp: -1, ash: 1 }
        },
        {
          max: 4,
          text: { ru: "Вы зажимаете уши, и шёпот стихает. Кажется, Дом просто проверял, слушаете ли вы.", en: "You cover your ears and the whisper dies down. The House was only checking whether you were listening." },
          effect: { xp: 5 }
        },
        {
          max: 6,
          text: { ru: "Сквозь шёпот пробивается тёплое женское имя — Морна. Оно звучит так, будто его произнесли с любовью.", en: "Through the whisper comes a warm woman's name — Morna. It sounds as if it were spoken with love." },
          effect: { xp: 10, faction: "servants", amount: 1 }
        }
      ]
    },
    {
      id: "mirrorDouble",
      trigger: "any", minTurn: 4,
      label: { ru: "Двойник", en: "The Double" },
      sides: 20,
      text: {
        ru: "В тёмном стекле или луже ваше отражение остаётся на месте, когда вы делаете шаг. Оно смотрит на вас с жалостью — и поднимает руку.",
        en: "In a dark pane or puddle your reflection stays put as you step away. It watches you with pity — and raises a hand."
      },
      outcomes: [
        {
          max: 8,
          text: { ru: "Отражение улыбается вашим лицом и уходит вглубь. Из вас словно вынули что-то тёплое.", en: "The reflection smiles with your face and recedes. Something warm has been taken out of you." },
          effect: { hp: -2, ash: 1 }
        },
        {
          max: 14,
          text: { ru: "Вы отворачиваетесь. Отражение отстаёт на миг — и возвращается на место.", en: "You turn away. The reflection lags a moment — and settles back into place." },
          effect: { xp: 5 }
        },
        {
          max: 20,
          text: { ru: "Вы называете его своим именем — и оно кивает, отпуская. В груди становится легче.", en: "You call it by your own name — and it nods and lets go. Your chest feels lighter." },
          effect: { hp: 2, xp: 10 }
        }
      ]
    },
    {
      id: "ghostPrev",
      trigger: "any", minTurn: 5, maxSeals: 2,
      label: { ru: "Тот, кто шёл до вас", en: "One Who Came Before" },
      sides: 20,
      text: {
        ru: "У стены сидит человек в дорожном плаще, слишком бледный для живого. «Я тоже пришёл за именами, — говорит он. — Ты тоже будешь считать дни».",
        en: "A man in a travel cloak sits against the wall, too pale to be alive. 'I came for the names too,' he says. 'You will be counting days as well.'"
      },
      outcomes: [
        {
          max: 7,
          text: { ru: "Он встаёт и идёт на вас. Прежде чем вы успеваете поднять оружие, он проходит сквозь — и уносит ваше тепло.", en: "He rises and comes at you. Before you can lift a weapon he passes straight through — and takes your warmth with him." },
          effect: { hp: -2 }
        },
        {
          max: 14,
          text: { ru: "Он показывает в сторону Дома и исчезает. В пальцах остаётся холод и смутное знание.", en: "He points toward the House and vanishes. Cold and a vague knowledge linger in your fingers." },
          effect: { xp: 10 }
        },
        {
          max: 20,
          text: { ru: "Он снимает с пояса флягу и протягивает вам. Внутри — зелье, ещё тёплое.", en: "He unclips a flask from his belt and holds it out. Inside is a potion, still warm." },
          effect: { potions: 1, xp: 10 }
        }
      ]
    },
    {
      id: "bellToll",
      trigger: "any", minTurn: 6,
      label: { ru: "Колокол без голоса", en: "The Voiceless Bell" },
      sides: 6,
      text: {
        ru: "Где-то в вышине бьёт колокол — глухо, без голоса, и удар отдаётся в костях.",
        en: "High above, a bell tolls — dull, voiceless, and the stroke settles into your bones."
      },
      outcomes: [
        {
          max: 2,
          text: { ru: "Пламя факела пригибается, как от ветра, и тьма сгущается.", en: "Your torch flame bends as if in a wind, and the dark thickens." },
          effect: { light: -2, ash: 1 }
        },
        {
          max: 4,
          text: { ru: "Звук проходит сквозь вас и не оставляет следа. Только эхо долго стоит в ушах.", en: "The sound passes through you and leaves no trace. Only the echo lingers in your ears." },
          effect: {}
        },
        {
          max: 6,
          text: { ru: "Там, где ударил колокол, тени отступают; воздух становится чище и теплее.", en: "Where the bell struck, the shadows retreat; the air grows clearer and warmer." },
          effect: { light: 3, xp: 10 }
        }
      ]
    },
    {
      id: "moonVeil",
      trigger: "any", minTurn: 8,
      label: { ru: "Луна меркнет", en: "The Moon Fades" },
      sides: 6,
      text: {
        ru: "Багровый свет за окнами на миг меркнет, и в наступившей тьме слышно, как Дом дышит.",
        en: "The crimson light beyond the windows dims for a moment, and in the dark you hear the House breathe."
      },
      outcomes: [
        {
          max: 2,
          text: { ru: "Когда свет возвращается, стены кажутся ближе, а тени — длиннее.", en: "When the light returns, the walls seem closer and the shadows longer." },
          effect: { ash: 2 }
        },
        {
          max: 4,
          text: { ru: "Вы успеваете перевести дух, пока луна не зажглась снова.", en: "You catch your breath while the moon is slow to relight." },
          effect: { hp: 1 }
        },
        {
          max: 6,
          text: { ru: "Во тьме кто-то оставляет у ваших ног тёплый свёрток: факелы, ещё сухие.", en: "In the dark someone leaves a warm bundle at your feet: torches, still dry." },
          effect: { light: 4, xp: 5 }
        }
      ]
    },
    {
      id: "servantBargain",
      trigger: "any", minTurn: 6,
      label: { ru: "Сделка слуги", en: "The Servant's Bargain" },
      sides: 20,
      text: {
        ru: "Голос из-под пола произносит: «Ты ещё дышишь, значит, можешь помочь. Оставь нам огонь — а мы оставим тебе имя».",
        en: "A voice beneath the floor says: 'You still breathe, so you can help. Leave us fire — and we will leave you a name.'"
      },
      outcomes: [
        {
          max: 6,
          text: { ru: "Пламя уходит из факела, как вода в трещину. От этого только темнее.", en: "The flame drains out of your torch like water into a crack. It only gets darker." },
          effect: { light: -3 }
        },
        {
          max: 14,
          text: { ru: "В ответ — тишина. Никто не приходит ни взять плату, ни дать ответ.", en: "Silence is the answer. No one comes to take payment or to reply." },
          effect: { xp: 5 }
        },
        {
          max: 20,
          text: { ru: "Пол под ногами теплеет. Слуги запомнят, что вы умеете ждать.", en: "The floor warms underfoot. The servants will remember that you know how to wait." },
          effect: { faction: "servants", amount: 1, xp: 10 }
        }
      ]
    },
    {
      id: "sealWhisper",
      trigger: "seal", minSeals: 1,
      label: { ru: "Шёпот печати", en: "Whisper of the Seal" },
      sides: 6,
      text: {
        ru: "Печать в вашей руке тяжелеет и шепчет — не словами, а чужими голосами. Она хочет знать, кто вы.",
        en: "The seal in your hand turns heavy and whispers — not in words but in other people's voices. It wants to know who you are."
      },
      outcomes: [
        {
          max: 2,
          text: { ru: "Голосов слишком много; они спорят и оставляют в ладони холод.", en: "There are too many voices; they argue and leave cold in your palm." },
          effect: { ash: 1 }
        },
        {
          max: 4,
          text: { ru: "Шёпот стихает. На миг кажется, что Дом прислушивается к вашим шагам.", en: "The whisper subsides. For a moment the House seems to listen to your steps." },
          effect: { xp: 10 }
        },
        {
          max: 6,
          text: { ru: "Шёпот называет вас по имени — правильно. Впервые за три ночи вам становится теплее.", en: "The whisper calls you by name — correctly. For the first time in three nights you feel warmer." },
          effect: { hp: 1, xp: 15 }
        }
      ]
    },
    {
      id: "slainRises",
      trigger: "slay", minTurn: 3,
      label: { ru: "Тень убитого", en: "The Slain's Shadow" },
      sides: 6,
      text: {
        ru: "То, что вы убили, ещё не ушло: его тень идёт за вами по пятам.",
        en: "What you killed has not quite gone: its shadow follows at your heels."
      },
      outcomes: [
        {
          max: 2,
          text: { ru: "Тень наступает на пятки, и холод сжимает сердце.", en: "The shadow treads on your heels and cold clutches at your heart." },
          effect: { hp: -1, ash: 1 }
        },
        {
          max: 4,
          text: { ru: "Вы оборачиваетесь — тень тает. На полу остаётся горсть монет.", en: "You turn — the shadow melts away. A handful of coins remains on the floor." },
          effect: { gold: 2 }
        },
        {
          max: 6,
          text: { ru: "Тень кивает и рассыпается. Вы чувствуете, что стали сильнее.", en: "The shadow nods and crumbles. You feel stronger than before." },
          effect: { xp: 15 }
        }
      ]
    },
    {
      id: "ratProcession",
      trigger: "any", minTurn: 4,
      text: {
        ru: "По полу тянется вереница мокрых следов, хотя в комнате никого не было. В конце следа лежит обол, которого здесь не должно быть.",
        en: "A trail of wet prints crosses the floor, though no one has been in the room. At its end lies a coin that should not be here."
      },
      effect: { gold: 1 }
    },
    {
      id: "doorWall",
      trigger: "any", minTurn: 7,
      text: {
        ru: "На миг в глухой стене открывается узкая дверь; за ней — та же комната, но залитая багровым. Дверь исчезает раньше, чем вы успеваете шагнуть.",
        en: "For a moment a narrow door opens in a blank wall; behind it is the same room, flooded crimson. The door is gone before you can step through."
      },
      effect: { xp: 10 }
    },
    {
      id: "feast",
      trigger: "any", minTurn: 9,
      text: {
        ru: "В соседнем зале бьют посуду и смеются. Смех обрывается, как только вы делаете шаг; на пороге остаётся тёплый хлеб.",
        en: "In the next hall dishes clatter and someone laughs. The laughter stops the moment you step; warm bread is left on the threshold."
      },
      effect: { hp: 2 }
    }
  ];

  var UI = {
    ru: {
      title: "Дом под Багровой Луной",
      subtitle: "Хроники Терна",
      start: "Начать",
      continueGame: "Продолжить",
      newHero: "Создание героя",
      nameLabel: "Имя",
      namePlaceholder: "Безымянный",
      racesTitle: "Раса",
      classesTitle: "Класс",
      abilitiesTitle: "Характеристики",
      roll: "Бросить 4d6",
      reroll: "Перебросить",
      rollHint: "4d6 без меньшего: получится от 3 до 18. Класс задаёт расу.",
      begin: "Войти в Дом",
      beginHint: "Выберите класс, бросьте характеристики и войдите.",
      humanOnly: "только человек",
      levelLimit: "предел %d",
      maxLevel: "до",
      primeReq: "главная характеристика: %s",
      hp: "HP", ac: "AC", thac0: "Атака (AC 0)", xp: "XP", level: "Ур.",
      attackLabel: "Атака (AC 0)", attackAC0: "Атака",
      atk: "Атака", gold: "Золото", potions: "Зелья", turn: "Ход", kills: "Убито",
      lightLabel: "Свет", ashLabel: "Луна",
      mapFoe: "Враг", mapDark: "Темно", mapLoot: "Добыча", mapVow: "Обет", mapClear: "Тихо",
      lightHint: "Свет убывает с каждым ходом. Факелы в луте возвращают его.",
      ashHint: "Луна поднимается с каждым ходом. Чем она выше, тем злее Дом.",
      lightOut: "Последний факел гаснет. В темноте вы бьёте вслепую.",
      lightLow: "Света осталось на несколько шагов. Факелы в добыче вернут его.",
      lightLower: "Последний свет дрожит. Ещё немного — и вы будете бить вслепую.",
      sealFirst: "Первая печать тяжелее, чем кажется: она помнит обет.",
      sealSecond: "Вторая печать ложится рядом с первой. Дом это замечает.",
      sealThird: "Третья печать. Тронный зал открыт, и кровь под дверью уже ждёт.",
      nearDeath: "Кровь на губах. Ещё один такой удар — и Дом запомнит ваше имя.",
      searchDark: "В темноте ничего не разобрать. Нужен свет.",
      restRoused: "Отдых тянется, а луна всё выше.",
      foundTorch: "Факелы: +%d к свету.",
      vowPrompt: "В руке печать. Какой обет вы примете?",
      vowFirst: "Сначала примите обет: печать ждёт решения.",
      vowBone: "Кость · жизнь",
      vowAsh: "Кровь · знание",
      vowEmber: "Сталь · сила",
      vowMade: "Обет принят: %s.",
      vowGainBone: "Обет жизни: +2 к максимуму хитов.",
      vowGainAsh: "Обет знания: +1 ко всем спасброскам.",
      vowGainEmber: "Обет силы: +1 к попаданию и урону.",
      vowHintBone: "+2 к максимуму хитов",
      vowHintAsh: "+1 ко всем спасброскам",
      vowHintEmber: "+1 к попаданию и урону",
      vowsTitle: "Обеты",
      vowNone: "Обетов нет.",
    stepOf: "Шаг %d из 3",
    stepNext: "Далее",
    stepBack: "Назад",
    choicePrompt: "Что вы сделаете?",
    choiceDone: "Выбор уже сделан.",
    choiceHint: "Введите номер варианта в строке команд.",
      ashOmens: [
        "Багровая луна встаёт над кровлей. Твари просыпаются.",
        "Луна в зените. Свет густеет, а в темноте что-то идёт.",
        "Полная луна. Дом уже дышит вам в затылок.",
        "Луна наливается красным. Дом просыпается окончательно.",
        "Багровая луна стоит в зените. Бежать уже поздно."
      ],
      winVows: "Печати в ваших руках помнят обеты: %s.",
      rumors: [
        "Говорят, печати не запирают его — они держат нас внутри.",
        "Смотритель у ворот клянётся: кто вернёт имена, тот и выйдет.",
        "Конюх божится, что в обсерватории спит то, что боится света.",
        "Мальчишка видел, как кровь на стенах шла против ветра — значит, хозяин ещё дышит.",
        "Лгут, будто Хозяина можно взять простой сталью.",
        "Говорят, обеты не спасают — они только решают, кем ты выйдешь.",
        "В галерее поют без звука; кто слушал слишком долго, остался там."
      ],
      happenings: [
        { text: "Тьма тянется к огню: пламя проседает.", light: -2 },
        { text: "Стены сочатся тёплой кровью, дышать тяжелее.", ash: 2 },
        { text: "На миг вы видите себя со стороны — и седину на висках.", hp: -1 },
        { text: "Где-то поёт женский голос. Через миг он обрывается." },
        { text: "Где-то в глубине Дома бьёт колокол — один раз.", ash: 1 },
        { text: "По стенам проходит дрожь, и с потолка сыплется сухая известь." },
        { text: "Тень повторяет ваш шаг с опозданием.", hp: -1 },
        { text: "В воздухе пахнет тёплым хлебом; через миг запах исчезает.", hp: 1 },
        { text: "Факел трещит и на миг вспыхивает ярче.", light: 2 },
        { text: "Кто-то шепчет ваше имя — почти правильно.", ash: 1 },
        { text: "Под ногами хрустит не камень, а старая кость." },
        { text: "На полу лежит обол, которого здесь не должно быть.", gold: 1 },
        { text: "Холод касается затылка; свет кажется тоньше.", light: -1 },
        { text: "В дальней комнате закрывается дверь." },
        { text: "Вы слышите, как Дом дышит — вдох длиннее, чем ваш.", ash: 1 }
      ],
      cmdPlaceholder: "команда: осмотреться, идти вперёд, атаковать…",
      cmdExits: "Выходы: %s.",
      cmdNoExits: "Выходов нет.",
      slot: "Слот",
      goalLine: "Цель: вернуть три печати. У вас %d из 3.",
      goalHint: "Печать ждёт: %s.",
      goalDone: "Все три печати собраны. Тронный зал открыт.",
      fleeBtn: "Отступить",
      fleeHint: "Попытаться уйти в соседнюю комнату",
      fled: "Вы отступаете, не оборачиваясь.",
      fleeFail: "Уйти не вышло — дорогу перекрыли.",
      noEscape: "Отступать некуда: выходов нет.",
      torchBtn: "Бросить факел",
      torchHint: "Потратить 4 света, чтобы ослепить врага на два хода",
      torchThrown: "Факел летит в темноту и вспыхивает.",
      noTorch: "Света не хватит на бросок.",
      beenHere: "Вы уже были здесь.",
      combatHint: "Подсказка: в бою доступны атака, защита, зелье, факел и отступление.",
      dawnLeft: "До рассвета %d",
      dawnWarn10: "Небо светлеет. Дом начнёт уходить.",
      dawnWarn5: "Совсем скоро рассвет. Осталось пять ходов.",
      dawnLine: "Багровая луна гаснет. Дом растворяется вместе с ней, и вы остаётесь стоять на пустом склоне.",
      dawnDeath: "Вы не успели. Дом ушёл с рассветом.",
      shopBtn: "Торговец",
      shopIntro: "У моста стоит человек с фонарём и ящиком. «Плачу вперёд», — говорит он.",
      shopList: "Зелье — 10 золота. Факел — 5. Щит — 15. Слух — 6.",
      shopHaveShield: "Щит у вас уже есть.",
      invRumor: "слух",
      shopRumors: [
        "«Мумия боится огня. Факел в лицо — и она отшатнётся».",

        "«Призрака не взять простой сталью, но свет режет его, как нож».",

        "«У Хозяина нет слабости. Есть только три печати и вы».",

        "«Умертвие держится за жизнь, пока горит свет. Погаснет — станет смелее».",

        "«Щит в оружейной ещё крепок. Даром — никому».",

        "«Кость просит жизни, кровь — знания, сталь — удара. Выбирай, что тебе нужнее».",

        "«На кухне печь ещё тёплая. Не верь этому».",

      ],
      shopBought: "Куплено: %s.",
      noGold: "Не хватает золота.",
      shopUnknown: "Он такого не продаёт.",
      whereHere: "Вы в: %s.",
      whereSeen: "Уже видели: %s.",
      whereNew: "Не исследовано: %s.",
      weakBlunt: "Тупая сталь ломает кости: +2 урона.",
      weakLight: "Свет обжигает тварь: +2 урона.",
      weakFire: "Огонь жжёт её сильнее: +3 урона.",
      enemyWeak: "%s. Слабость: %s.",
      enemyNoWeak: "%s. Особой слабости нет.",
      weakNameBlunt: "дробящее оружие",
      weakNameLight: "яркий свет",
      weakNameFire: "огонь",
      weakNameNone: "нет особой слабости",
      examineBtn: "Осмотреть",
      examineHint: "Присмотреться к твари, чтобы найти слабость",
      bestLine: "Лучший забег: %d очков.",
      newRecord: "Новый рекорд.",
      epitaphDawn: "Здесь стоял тот, кто не успел.",
      epitaphMonster: "Здесь пал тот, кого одолел %s.",
      pro1: "Впереди мост и аллея. Команда «идти вперёд» — или стрелка ↑.",
      pro2: "Осмотритесь: «осмотреться» повторит описание и покажет выходы.",
      pro3: "В бою есть атака, защита, зелье, факел и отступление.",
      buyPotion: "купить зелье",
      buyTorch: "купить факел",
      saveShort: "записать",
      loadShort: "загрузить",
      roomHere: "Здесь: %s.",
      altarName: "каменная чаша для подношений",
      sealHere: "печать",
      invTitle: "Вы несёте:",
      invEmpty: "У вас ничего нет, кроме собственных рук.",
      invGold: "Золото: %d",
      invPotion: "Зелья лечения: %d",
      invPotion2: "зелье лечения",
      invTorch2: "факел",
      invSword: "Меч +1",
      invArmor: "Кольчуга",
      invShield: "Щит +1",
      invAmulet: "Амулет Дома",
      scoreLine: "Золото %d, убито %d, печатей %d из 3, ход %d.",
      youWait: "Вы ждёте. Дом не спит.",
      deathBy: "Вас убил(а) %s. Комната: %s.",
      deathUnknown: "Дом забрал вас без имени.",
      briefOn: "Краткие описания включены.",
      briefOff: "Полные описания включены.",
      noSuchItem: "Вы не видите такого предмета.",
      scanLabel: "Скан-линии",
      soundLabel: "Стук клавиш",
      typeLabel: "Печать текста",
      typeAuto: "авто",
      on: "вкл",
      off: "выкл",
      takeWhat: "Взять что?",
      lookWhat: "Осмотреть что?",
      useWhat: "Использовать что?",
      useNothing: "Это нечего использовать.",
      againNothing: "Повторять нечего.",

      cmdUnknown: "Не понимаю. Попробуйте: осмотреться, идти вперёд, атаковать, взять, обыскать.",
      cmdNoChoice: "Сейчас выбирать нечего.",

      factionsTitle: "Фракции",
      faction_court: "Двор",
      faction_rebels: "Мятежники",
      faction_hunters: "Охотники",
      faction_servants: "Слуги",
      factionNote_court: "Двор запомнит это.",
      factionNote_rebels: "Мятежники это запомнят.",
      factionNote_hunters: "Охотники это запомнят.",
      factionNote_servants: "Слуги это запомнят.",
      endings: {
        vowBone: {
          title: "Тихая жизнь",
          text: "Вы возвращаете имена и открываете ворота. Слуги уходят первыми, за ними — те, кто ещё помнит своё имя. Дом остаётся пустым, и в Терне вас встречают как живого. Кость помнит, что её просили не о власти, а о жизни."
        },
        vowAsh: {
          title: "Наследник",
          text: "Кровь на стенах складывается в буквы, и вы читаете то, что Дом хранил столетиями. Трон принимает вас без любви, но навсегда: теперь вы знаете, зачем он стоит. Имена возвращаются в Терн — кроме вашего."
        },
        vowEmber: {
          title: "Стальной рассвет",
          text: "Вы не берёте Дом и не торгуетесь с ним. Сталь проходит сквозь сердце, и вместе с ним гаснет багровый свет. Рассвет застаёт вас на пустом склоне с пустыми руками — и это честная цена."
        },
        throne: {
          title: "Наследница на троне",
          text: "Вы отдали Дом той, кто ждала этого дольше всех. Она держит слово: вас выпускают с золотом и с меткой на шее. Через год в Терне снова начнут пропадать имена — но это уже не ваша история."
        },
        burn: {
          title: "Очищение",
          text: "Вы открыли ставни и впустили рассвет. Дом горит до фундамента; охотники уходят первыми, не оглядываясь. Сокровища остаются в золе, и вы выходите с пустыми руками — насколько у вас вообще есть совесть."
        },
        freedom: {
          title: "Свобода",
          text: "Вы выломали замки и вывели слуг через ворота. Хозяин остаётся в пустом доме, и его сила уходит вместе с теми, кто его кормил. В Терне вас встречают как чужого — но живого."
        },
        keeper: {
          title: "Новый Хозяин",
          text: "Вы вырезали сердце и заняли трон. Дом принимает вас так же, как принимал его: без любви, но навсегда. К утру вы уже не помните, зачем пришли."
        },
        names: {
          title: "Возвращение имён",
          text: "Вы произносите три имени — Верес, Лиан, Корн, — и Дом впервые слышит их. Стены оседают, как плечи уставшего; кровь на полу становится просто водой. Имена возвращаются в Терн, а вместе с ними — и ваше. Вам не нужно брать трон: Дом больше некому держать."
        }
      },
      saves: "Спасброски",
      saveNames: {
        ppd: "Смерть, яд",
        pp: "Жезлы",
        rsw: "Паралич, камень",
        bw: "Дыхание",
        sp: "Заклинания"
      },
      inventory: "Инвентарь",
      characterTitle: "Персонаж",
      journal: "Журнал",
      silence: "тишина",
      roomDescOpen: "Нажмите, чтобы прочитать описание целиком.",
      mapTitle: "Карта",
      mapOpenHint: "Открыть карту (M)",
      sheetOpenHint: "Лист персонажа",
      legendYou: "ты", legendEnemy: "враг", legendLoot: "добыча", legendExit: "выход",
      legendUnknown: "не разведано", legendLocked: "заперто", legendClear: "чисто",
      sealsTitle: "Печати",
      enemy: "Противник", here: "Здесь", exits: "Выходы", altar: "Алтарь",
      attackBtn: "Атаковать", castBtn: "Заклинание", parryBtn: "Защита",
      drinkBtn: "Зелье", pickupBtn: "Поднять", searchBtn: "Обыскать",
      restBtn: "Отдых", turnBtn: "Изгнать нежить", hideBtn: "Скрыться",
      layBtn: "Возложить руки", offerBtn: "Подношение", fightBtn: "В бой",
      spellsTitle: "Заклинания",
      abilitiesTitle2: "Способности",
      noSpells: "Нет заклинаний",
      noSlots: "Ячейки исчерпаны",
      spellBookEmpty: "Вы не знаете заклинаний",
      prepared: "готово",
      restDone: "Вы отдыхаете: силы и заклинания восстановлены.",
      restBlocked: "Здесь не отдохнуть — рядом враг.",
      restHeal: "Отдых: +%d HP.",
      monsterAc: "AC", monsterHd: "HD", monsterSpecial: "Особое",
      morale: "мораль",
      yourHit: "Вы попадаете: %d урона (у врага %d).",
      yourMiss: "Вы промахиваетесь (%d на d20, нужно %d).",
      yourCrit: "Критический удар! %d урона (у врага %d).",
      yourFumble: "Оружие вязнет — промах.",
      enemyHit: "%s попадает: %d урона. У вас %d HP.",
      enemyMiss: "%s промахивается.",
      backstab: "Удар в спину!",
      parry: "Вы закрываетесь: +2 AC до следующего хода.",
      youDie: "Вы падаете.",
      winTitle: "ПОБЕДА",
      loseTitle: "ВЫ ПАЛИ",
      winText: "Багровая луна садится. Дом затихает, и в тишине вы слышите своё имя — впервые за три ночи. Он отпускает вас. Или вы отпускаете его.",
      loseText: "Багровый свет ложится на плечи и запоминает ваше имя. Теперь его будут шептать в Терне — вместо вашего.",
      restart: "Заново", menu: "В меню", help: "Помощь",
      save: "Сохранить", load: "Загрузить", saved: "Сохранено", loaded: "Загружено",
      noSave: "Сохранения нет.", corrupt: "Сохранение повреждено.",
      noStorage: "Браузер не разрешает сохранение.",
      saveMade: "Бросок спасброска: %d — успех.",
      saveFailed: "Бросок спасброска: %d — провал.",
      saveVs: "Спасбросок от %s.",
      drained: "Касание тянет жизнь: потерян уровень!",
      drainedSoft: "Касание тянет жизнь: −3 HP.",
      paralysed: "Вас парализует — ход пропущен.",
      petrified: "Окаменение завершается — вы становитесь статуей.",
      poisoned: "Яд в крови: %d урона.",
      diseased: "Болезнь: %d урона, силы уходят.",
      regenerated: "%s затягивает раны (+%d HP).",
      asleep: "%s засыпает.",
      asleepSkip: "%s спит и пропускает ход.",
      held: "%s обездвижен.",
      heldSkip: "%s не может двигаться.",
      stunned: "%s оглушён.",
      dazed: "%s теряет следующий удар.",
      images: "Появляются зеркальные двойники.",
      protected: "Защита от зла: +1 AC и +1 к спасброскам.",
      blessed: "Благословение: +1 к попаданию.",
      shielded: "Щит: +4 AC.",
      blurred: "Размытие: +2 AC.",
      magicToHit: "Оружие без магии ему не вредит.",
      halfEdged: "Кости плохо режут — половина урона.",
      giantBonus: "Следопыт бьёт по великанам точнее (+%d).",
      xpGain: "Опыт: +%d (всего %d).",
      goldXp: "Золото в зачёт опыта: +%d.",
      levelUp: "Новый уровень: %d! Брошен кубик хитов (+%d HP).",
      levelLimit: "Достигнут предел уровня класса.",
      turnSuccess: "Нежить обращается в бегство.",
      turnFail: "Изгнание не удалось.",
      turnNone: "Здесь нечего изгонять.",
      turnBoss: "Этого не изгнать: печати держат его крепче, чем вера.",
      backstabFail: "Незаметно подойти не удалось.",
      hidden: "Вы скрываетесь в тени.",
      hideFail: "Спрятаться не вышло.",
      searchFound: "Находите тайник.",
      searchPass: "Находите потайной ход: %s.",
      searchNothing: "Ничего не находите.",
      trapFound: "Ловушка обезврежена.",
      lockOpen: "Замок поддался.",
      lockFail: "Замок не поддался.",
      noAltar: "Здесь нечему подносить дары.",
      needGold: "Нужно %d золота.",
      offered: "Подношение принято: +1 к максимуму хитов.",
      noWay: "Туда пути нет.",
      sealed: "Врата запечатаны: нужны три печати (%d/3).",
      nothingToTake: "Здесь нечего поднимать.",
      empty: "Здесь уже пусто.",
      noEnemy: "Здесь не с кем сражаться.",
      noPotion: "Зелий нет.",
      fullHp: "Вы и так невредимы.",
      drank: "Зелье: +%d HP.",
      foundSword: "Меч +1 в руках.",
      foundArmor: "Кольчуга надета: AC 5.",
      foundShield: "Щит +1: AC лучше на 1.",
      foundAmulet: "Амулет: +1 к спасброскам.",
      foundGold: "Золото: +%d.",
      foundPotion: "Зелья: +%d.",
      notEnough: "Не хватает сил.",
      spReward: "Печать: %s.",
      keyHints: "клавиши: h j k l / стрелки — идти · f — бой · d — защита · c — заклинание · g — поднять · x — обыскать · p — зелье · r — отдых",
      helpTitle: "Как играть",
      helpBody: "<p>Игра идёт одной лентой-журналом: вверху — шапка с темами и меню и строка состояния, ниже — журнал с описанием комнаты, событиями и вариантами выбора, под ним — действия, компас и строка команд. Лист персонажа открывается кнопкой «Персонаж» или командой «лист». Создание героя: класс (он же раса) и характеристики 4d6.</p><p>В комнате с выбором впишите номер варианта в строку команд или нажмите цифру. Описание комнаты, детали, запах и предзнаменование появляются при первом входе.</p><p>Правила — OSE SRD: один бросок d20, попадание при d20 ≥ таблица атаки − AC (AC по нисходящей шкале), пять спасбросков, хиты по классу. Опыт дают монстры, золото и новые комнаты; главная характеристика даёт +5% или +10% опыта. Герой начинает третьим уровнем — на первом в одиночку не выжить.</p><p>Горячие клавиши понимают и латиницу, и кириллицу: <b>ф</b> или <b>f</b> — атака; раскладка не важна.</p><p>В бою: <b>f</b> — атака, <b>d</b> — защита (+2 AC), <b>c</b> — заклинание, <b>p</b> — зелье. Клирик изгоняет нежить (<b>u</b>, бросок 2d6), вор бьёт в спину из тени (<b>b</b>), воин с 4-го уровня бьёт дважды.</p><p><b>g</b> — поднять добычу, <b>x</b> — обыскать комнату, <b>r</b> — отдохнуть и восстановить заклинания, <b>t</b> — язык.</p><p>Время идёт: каждый ход поднимается <b>луна</b> и убывает <b>свет</b>. Факелы в добыче возвращают свет; в темноте нельзя обыскивать и вы бьёте −2. Отдых тоже тянет время и может разбудить подземелье. Печать в комнате — это выбор <b>обета</b>: кость даёт жизнь, кровь — защиту спасбросков, сталь — удар.</p><p>Хотите играть своими костями? Включите «Ручные броски» в лотке «Кости». Тогда игра спросит бросок: впишите то, что выпало, и нажмите «Применить», либо позвольте игре бросить самой. Спрашиваются атака, урон, спасброски и изгнание нежити; инициатива остаётся автоматической. Свободные броски d4–d100 в лотке ни на что не влияют — это просто кости.</p><p>Иногда Дом поворачивается неожиданной стороной: поворот судьбы может попросить бросок d6 или d20 — впишите выпавшее число в поле броска или в строку команд. Три истинных имени — Аскета, Певца и Садовника — спрятаны в колодце, на колокольне и в зеркальном зале; узнав все три, вы откроете особый финал. Найденные имена видны в листе персонажа и по команде «имена».</p><p>Размер текста меняют кнопки A− и A+ в шапке и в меню «☰»; выбранный масштаб сохраняется между сеансами.</p><p>Правила и таблицы — из OSE SRD под Open Game License 1.0a; текст лицензии и копирайты — на экране «©».</p>",
      close: "Закрыть",
      bestiaryOpen: "Бестиарий",
      bestiaryTitle: "Бестиарий",
      bestiaryLead: "Все существа игры: хиты, класс доспеха, атака, опыт и повадки. Порядок — от слабых к сильным.",
      bestiaryStats: "HD %s · AC %s · атака %s · XP %s",
      bestiarySpecial: "Особое",
      turnLabel: "ход %d",
      endStats: "Ходов: %d   Убито: %d   Золото: %d   Печатей: %d/3",
      spellUses: "%d/%d",
      abilitiesEmpty: "—",
      damageDice: "урон %s",
      initWin: "Вы быстрее.",
      initLose: "Враг быстрее.",
      surprise: "Враг застаёт вас врасплох!",
      monsterFlees: "%s отступает, поджав хвост.",
      noWeapon: "Нечем бить."
    },
    en: {
      title: "House under the Crimson Moon",
      subtitle: "Chronicles of Thurn",
      start: "Begin",
      continueGame: "Continue",
      newHero: "Character creation",
      nameLabel: "Name",
      namePlaceholder: "Nameless",
      racesTitle: "Race",
      classesTitle: "Class",
      abilitiesTitle: "Ability scores",
      roll: "Roll 4d6",
      reroll: "Reroll",
      rollHint: "4d6 drop lowest: 3 to 18. Class sets the race.",
      begin: "Enter the House",
      beginHint: "Pick a class, roll abilities, then enter.",
      humanOnly: "human only",
      levelLimit: "limit %d",
      maxLevel: "max",
      primeReq: "prime requisite: %s",
      hp: "HP", ac: "AC", thac0: "Attack (AC 0)", xp: "XP", level: "Lv.",
      attackLabel: "Attack (AC 0)", attackAC0: "Attack",
      atk: "Attack", gold: "Gold", potions: "Potions", turn: "Turn", kills: "Slain",
      lightLabel: "Light", ashLabel: "Moon",
      mapFoe: "Enemy", mapDark: "Dark", mapLoot: "Loot", mapVow: "Vow", mapClear: "Clear",
      lightHint: "Light burns down every turn. Torches in loot restore it.",
      ashHint: "The moon rises every turn. The higher it climbs, the crueller the House.",
      lightOut: "The last torch dies. In the dark you swing blind.",
      lightLow: "Only a few steps of light remain. Torches in loot will restore it.",
      lightLower: "The last light wavers. A little more, and you will swing blind.",
      sealFirst: "The first seal is heavier than it looks: it remembers the vow.",
      sealSecond: "The second seal settles beside the first. The House notices.",
      sealThird: "The third seal. The throne hall is open, and the blood beneath the door is waiting.",
      nearDeath: "Blood on your lips. One more blow like that, and the House will remember your name.",
      searchDark: "Nothing can be made out in the dark. You need light.",
      restRoused: "The rest drags on, and the moon keeps rising.",
      foundTorch: "Torches: +%d light.",
      vowPrompt: "A seal is in your hand. Which vow will you take?",
      vowFirst: "Take the vow first: the seal waits for your answer.",
      vowBone: "Bone · life",
      vowAsh: "Blood · knowledge",
      vowEmber: "Steel · strength",
      vowMade: "Vow taken: %s.",
      vowGainBone: "Vow of life: +2 maximum hit points.",
      vowGainAsh: "Vow of knowledge: +1 to all saving throws.",
      vowGainEmber: "Vow of steel: +1 to hit and damage.",
      vowHintBone: "+2 maximum hit points",
      vowHintAsh: "+1 to all saving throws",
      vowHintEmber: "+1 to hit and damage",
      vowsTitle: "Vows",
      vowNone: "No vows taken.",
    stepOf: "Step %d of 3",
    stepNext: "Next",
    stepBack: "Back",
    choicePrompt: "What will you do?",
    choiceDone: "That choice is already made.",
    choiceHint: "Enter the option number in the command line.",
      ashOmens: [
        "The crimson moon rises over the roof. The beasts are waking.",
        "The moon stands overhead. The light thickens, and something walks in the dark.",
        "The moon is full. The House already breathes down your neck.",
        "The moon fills with red. The House is fully awake.",
        "The crimson moon stands at its height. It is too late to run."
      ],
      winVows: "The seals in your hands remember your vows: %s.",
      rumors: [
        "They say the seals do not lock him in — they keep us inside.",
        "The gatekeeper swears: whoever brings the names back will walk out.",
        "A groom insists something in the observatory fears the light.",
        "A boy saw blood on the walls drift against the wind — the master still breathes.",
        "A lie: that the master can be taken with plain steel.",
        "They say vows do not save you — they only decide who walks out.",
        "In the gallery they sing without sound; whoever listened too long stayed there."
      ],
      happenings: [
        { text: "Darkness reaches for the fire: the flame sinks.", light: -2 },
        { text: "The walls seep warm blood; breathing is harder.", ash: 2 },
        { text: "For a moment you see yourself from outside — and the grey at your temples.", hp: -1 },
        { text: "Somewhere a woman is singing. A moment later it stops." },
        { text: "Somewhere deep in the House a bell strikes — once.", ash: 1 },
        { text: "A tremor runs through the walls, and dry plaster sifts from the ceiling." },
        { text: "Your shadow repeats your step a moment late.", hp: -1 },
        { text: "The air smells of warm bread; a moment later the smell is gone.", hp: 1 },
        { text: "The torch crackles and flares brighter for a heartbeat.", light: 2 },
        { text: "Someone whispers your name — almost correctly.", ash: 1 },
        { text: "What crunches underfoot is not stone, but old bone." },
        { text: "An obol lies on the floor, a coin that should not be here.", gold: 1 },
        { text: "Cold touches the back of your neck; the light seems thinner.", light: -1 },
        { text: "A door closes in a distant room." },
        { text: "You hear the House breathing — its inhale is longer than yours.", ash: 1 }
      ],
      cmdPlaceholder: "command: look, go forward, attack…",
      cmdExits: "Exits: %s.",
      cmdNoExits: "No exits.",
      slot: "Slot",
      goalLine: "Goal: bring back three seals. You have %d of 3.",
      goalHint: "A seal waits in: %s.",
      goalDone: "All three seals are yours. The throne hall is open.",
      fleeBtn: "Retreat",
      fleeHint: "Try to slip into a neighbouring room",
      fled: "You retreat without looking back.",
      fleeFail: "You cannot get away — the way is blocked.",
      noEscape: "Nowhere to retreat: no exits.",
      torchBtn: "Throw a torch",
      torchHint: "Spend 4 light to blind the enemy for two turns",
      torchThrown: "The torch sails into the dark and flares.",
      noTorch: "Not enough light for a throw.",
      beenHere: "You have been here before.",
      combatHint: "Hint: in combat you can attack, parry, drink, throw a torch or retreat.",
      dawnLeft: "Until dawn: %d",
      dawnWarn10: "The sky is paling. The House will begin to leave.",
      dawnWarn5: "Dawn is close. Five turns left.",
      dawnLine: "The crimson moon goes out. The House dissolves with it, and you are left standing on an empty slope.",
      dawnDeath: "You were too late. The House left with the dawn.",
      shopBtn: "Trader",
      shopIntro: "A man with a lantern and a crate stands by the bridge. 'Payment first,' he says.",
      shopList: "Potion — 10 gold. Torch — 5. Shield — 15. Rumour — 6.",
      shopHaveShield: "You already carry a shield.",
      invRumor: "rumour",
      shopRumors: [
        "\"The mummy fears fire. A torch in its face and it recoils.\"",

        "\"Steel alone will not hold a wraith, but light cuts it like a knife.\"",

        "\"The Master has no weakness. Only three seals and you.\"",

        "\"A wight clings to life while the light burns. Let it die and the wight grows bold.\"",

        "\"The shield in the armoury is still sound. Nobody gets it for free.\"",

        "\"Bone asks for life, blood for knowledge, steel for a blow. Choose what you need most.\"",

        "\"The kitchen oven is still warm. Do not believe it.\"",

      ],
      shopBought: "Bought: %s.",
      noGold: "Not enough gold.",
      shopUnknown: "He does not sell that.",
      whereHere: "You are in: %s.",
      whereSeen: "Already seen: %s.",
      whereNew: "Unvisited: %s.",
      weakBlunt: "Blunt steel breaks bone: +2 damage.",
      weakLight: "The light sears it: +2 damage.",
      weakFire: "Fire bites deeper: +3 damage.",
      enemyWeak: "%s. Weakness: %s.",
      enemyNoWeak: "%s. No particular weakness.",
      weakNameBlunt: "blunt weapons",
      weakNameLight: "bright light",
      weakNameFire: "fire",
      weakNameNone: "no particular weakness",
      examineBtn: "Examine",
      examineHint: "Study the creature to find its weakness",
      bestLine: "Best run: %d points.",
      newRecord: "New record.",
      epitaphDawn: "Here stood one who was too late.",
      epitaphMonster: "Here fell one overcome by %s.",
      pro1: "The bridge and the drive lie ahead. Type 'go forward' — or tap ↑.",
      pro2: "Look around: 'look' repeats the description and lists exits.",
      pro3: "In combat you can attack, parry, drink, throw a torch or retreat.",
      buyPotion: "buy potion",
      buyTorch: "buy torch",
      saveShort: "save",
      loadShort: "load",
      roomHere: "Here: %s.",
      altarName: "a stone offering bowl",
      sealHere: "a seal",
      invTitle: "You carry:",
      invEmpty: "You carry nothing but your own hands.",
      invGold: "Gold: %d",
      invPotion: "Potions of healing: %d",
      invPotion2: "a potion of healing",
      invTorch2: "a torch",
      invSword: "Sword +1",
      invArmor: "Chain mail",
      invShield: "Shield +1",
      invAmulet: "House amulet",
      scoreLine: "Gold %d, kills %d, seals %d of 3, turn %d.",
      youWait: "You wait. The House does not sleep.",
      deathBy: "You were killed by %s. Room: %s.",
      deathUnknown: "The House took you without a name.",
      briefOn: "Brief descriptions on.",
      briefOff: "Full descriptions on.",
      noSuchItem: "You see no such thing.",
      scanLabel: "Scanlines",
      soundLabel: "Key clicks",
      typeLabel: "Typing effect",
      typeAuto: "auto",
      on: "on",
      off: "off",
      takeWhat: "Take what?",
      lookWhat: "Look at what?",
      useWhat: "Use what?",
      useNothing: "There is nothing to use.",
      againNothing: "Nothing to repeat.",

      cmdUnknown: "I don't understand. Try: look, go forward, attack, take, search.",
      cmdNoChoice: "There is nothing to choose right now.",

      factionsTitle: "Factions",
      faction_court: "The Court",
      faction_rebels: "The Rebels",
      faction_hunters: "The Hunters",
      faction_servants: "The Servants",
      factionNote_court: "The Court will remember this.",
      factionNote_rebels: "The Rebels will remember this.",
      factionNote_hunters: "The Hunters will remember this.",
      factionNote_servants: "The Servants will remember this.",
      endings: {
        vowBone: {
          title: "A Quiet Life",
          text: "You return the names and open the gates. The servants leave first, then everyone who still remembers their own name. The House stands empty, and Thurn greets you as a living person. Bone remembers that you asked not for power, but for life."
        },
        vowAsh: {
          title: "The Heir",
          text: "The blood on the walls settles into letters, and you read what the House kept for centuries. The throne takes you without love, but forever: now you know why it stands. Names return to Thurn — all but yours."
        },
        vowEmber: {
          title: "Steel Dawn",
          text: "You neither take the House nor bargain with it. Steel passes through its heart, and the crimson light dies with it. Dawn finds you on an empty slope with empty hands — and that is an honest price."
        },
        throne: {
          title: "The Heir upon the Throne",
          text: "You gave the House to the one who waited longest for it. She keeps her word: you leave with gold and a mark on your neck. In a year, names will start to vanish in Thurn again — but that is no longer your story."
        },
        burn: {
          title: "Cleansing",
          text: "You opened the shutters and let the dawn in. The House burns to its foundation; the hunters leave first, without looking back. The treasure stays in the embers, and you walk out empty-handed — as far as your conscience goes."
        },
        freedom: {
          title: "Freedom",
          text: "You broke the locks and led the servants out through the gate. The Master remains in an empty house, and his power leaves with those who fed him. In Thurn they greet you as a stranger — but a living one."
        },
        keeper: {
          title: "The New Master",
          text: "You cut out the heart and took the throne. The House accepts you as it accepted him: without love, but forever. By morning you no longer remember why you came."
        },
        names: {
          title: "The Returning of Names",
          text: "You speak the three names — Vares, Lian, Korn — and for the first time the House hears them. The walls sag like tired shoulders; the blood on the floor turns to plain water. Names return to Thurn, and yours with them. You need not take the throne: there is nothing left for the House to hold."
        }
      },
      saves: "Saving throws",
      saveNames: {
        ppd: "Death, poison",
        pp: "Wands",
        rsw: "Paralysis, stone",
        bw: "Breath",
        sp: "Spells"
      },
      inventory: "Inventory",
      characterTitle: "Character",
      journal: "Journal",
      silence: "silence",
      roomDescOpen: "Click to read the full description.",
      mapTitle: "Map",
      mapOpenHint: "Open the map (M)",
      sheetOpenHint: "Character sheet",
      legendYou: "you", legendEnemy: "enemy", legendLoot: "loot", legendExit: "exit",
      legendUnknown: "unexplored", legendLocked: "locked", legendClear: "clear",
      sealsTitle: "Seals",
      enemy: "Enemy", here: "Here", exits: "Exits", altar: "Altar",
      attackBtn: "Attack", castBtn: "Spell", parryBtn: "Parry",
      drinkBtn: "Potion", pickupBtn: "Take", searchBtn: "Search",
      restBtn: "Rest", turnBtn: "Turn undead", hideBtn: "Hide",
      layBtn: "Lay on hands", offerBtn: "Offering", fightBtn: "Fight",
      spellsTitle: "Spells",
      abilitiesTitle2: "Abilities",
      noSpells: "No spells",
      noSlots: "No slots left",
      spellBookEmpty: "You know no spells",
      prepared: "ready",
      restDone: "You rest: spells and strength restored.",
      restBlocked: "No rest here — an enemy is near.",
      restHeal: "Rest: +%d HP.",
      monsterAc: "AC", monsterHd: "HD", monsterSpecial: "Special",
      morale: "morale",
      yourHit: "You hit: %d damage (enemy has %d).",
      yourMiss: "You miss (%d on d20, need %d).",
      yourCrit: "Critical hit! %d damage (enemy has %d).",
      yourFumble: "Your weapon sticks — a miss.",
      enemyHit: "%s hits: %d damage. You have %d HP.",
      enemyMiss: "%s misses.",
      backstab: "Backstab!",
      parry: "You parry: +2 AC until your next turn.",
      youDie: "You fall.",
      winTitle: "VICTORY",
      loseTitle: "YOU HAVE FALLEN",
      winText: "The crimson moon sets. The House falls still, and in the silence you hear your own name — for the first time in three nights. It lets you go. Or you let it go.",
      loseText: "Ash settles on your shoulders and remembers your name. Now they will whisper it in Thurn — instead of yours.",
      restart: "Restart", menu: "Menu", help: "Help",
      save: "Save", load: "Load", saved: "Saved", loaded: "Loaded",
      noSave: "No save file.", corrupt: "The save is corrupt.",
      noStorage: "The browser blocks saving.",
      saveMade: "Saving throw: %d — success.",
      saveFailed: "Saving throw: %d — failed.",
      saveVs: "Saving throw vs %s.",
      drained: "Its touch pulls life: a level is lost!",
      paralysed: "You are paralysed — the turn is lost.",
      petrified: "The petrification completes — you are a statue now.",
      poisoned: "Poison burns: %d damage.",
      diseased: "Disease: %d damage, strength drains.",
      regenerated: "%s closes its wounds (+%d HP).",
      asleep: "%s falls asleep.",
      asleepSkip: "%s sleeps and loses the turn.",
      held: "%s is held fast.",
      heldSkip: "%s cannot move.",
      stunned: "%s is stunned.",
      dazed: "%s loses its next attack.",
      images: "Mirror images spring up.",
      protected: "Protection from evil: +1 AC and +1 to saves.",
      blessed: "Bless: +1 to hit.",
      shielded: "Shield: +4 AC.",
      blurred: "Blur: +2 AC.",
      magicToHit: "Mundane weapons do not bite it.",
      halfEdged: "Bones cut poorly — half damage.",
      giantBonus: "The ranger strikes giants true (+%d).",
      xpGain: "Experience: +%d (total %d).",
      goldXp: "Gold counted as experience: +%d.",
      levelUp: "Level %d! Hit die rolled (+%d HP).",
      levelLimit: "Class level limit reached.",
      turnSuccess: "The undead recoil and flee.",
      turnFail: "Turning fails.",
      turnNone: "There is nothing to turn here.",
      turnBoss: "This one cannot be turned: the seals hold him tighter than faith.",
      backstabFail: "You fail to slip behind it.",
      hidden: "You melt into the shadows.",
      hideFail: "You cannot find cover.",
      searchFound: "You find a stash.",
      searchPass: "You find a secret passage: %s.",
      searchNothing: "You find nothing.",
      trapFound: "The trap is disarmed.",
      lockOpen: "The lock gives way.",
      lockFail: "The lock holds.",
      noAltar: "There is no altar here.",
      needGold: "It costs %d gold.",
      offered: "The offering is accepted: +1 max hit points.",
      noWay: "There is no way that way.",
      sealed: "The gate is sealed: all three seals are needed (%d/3).",
      nothingToTake: "There is nothing to take here.",
      empty: "There is nothing left here.",
      noEnemy: "There is nothing here to fight.",
      noPotion: "You have no potions.",
      fullHp: "You are unharmed already.",
      drank: "Potion: +%d HP.",
      foundSword: "Sword +1 in hand.",
      foundArmor: "Chain mail worn: AC 5.",
      foundShield: "Shield +1: AC improved by 1.",
      foundAmulet: "Amulet: +1 to saving throws.",
      foundGold: "Gold: +%d.",
      foundPotion: "Potions: +%d.",
      notEnough: "Not enough strength.",
      spReward: "Seal: %s.",
      keyHints: "keys: h j k l / arrows — move · f — fight · d — parry · c — spell · g — take · x — search · p — potion · r — rest",
      helpTitle: "How to play",
      helpBody: "<p>The game runs as a single journal: the header holds themes and the menu, then the status bar, then the journal with room text, events and choice options, and below it the actions, compass and command line. The character sheet opens from the Character button or the “лист” command. To begin, pick a class (the class sets the race) and roll 4d6 ability scores.</p><p>When a room offers a choice, enter the option number in the command line or press the digit key. The room description, details, smell and omen are shown on first entry.</p><p>The rules come from the OSE SRD: one d20 roll, a hit when d20 ≥ the attack table value − AC (AC runs downwards), five saving throws, hit dice by class. Monsters, gold and newly explored rooms grant experience; the prime requisite gives +5% or +10% XP. Heroes start at third level — a first-level character does not survive alone.</p><p>Hotkeys work in either layout — Latin or Cyrillic: <b>ф</b> or <b>f</b> attacks alike.</p><p>In combat: <b>f</b> attacks, <b>d</b> parries (+2 AC), <b>c</b> casts a spell, <b>p</b> drinks a potion. Clerics turn undead (<b>u</b>, a 2d6 roll), thieves backstab from hiding (<b>b</b>), fighters strike twice from 4th level.</p><p><b>g</b> takes loot, <b>x</b> searches the room, <b>r</b> rests to recover spells, <b>t</b> switches language.</p><p>Time runs: every turn the <b>moon</b> rises and the <b>light</b> burns down. Torches in loot restore light; in the dark you cannot search and strike at −2. Rest also costs time and may wake the dungeon. A seal in a room is a choice of <b>vow</b>: bone gives life, blood wards your saves, steel sharpens your blow.</p><p>Want to use your own dice? Turn on “Manual rolls” in the Dice tray. The game then asks for each roll: type what you rolled and press Apply, or let the game roll for you. It asks for attacks, damage, saving throws and turning undead; initiative stays automatic. Free d4–d100 rolls in the tray change nothing — they are just dice.</p><p>Sometimes the House turns an unexpected face: a twist of fate may ask for a d6 or d20 roll — enter what you rolled in the roll field or the command line. Three true names — the Ascetic, the Singer and the Gardener — are hidden in the well, the belfry and the mirror hall; learn all three to unlock a special ending. Found names show on the character sheet and under the “names” command.</p><p>Text size is changed with the A− and A+ buttons in the header or in the ☰ menu; the chosen scale is remembered between sessions.</p><p>Rules and tables come from the OSE SRD under the Open Game License 1.0a; the licence text and copyright notices are on the “©” screen.</p>",
      close: "Close",
      bestiaryOpen: "Bestiary",
      bestiaryTitle: "Bestiary",
      bestiaryLead: "Every creature in the game: hit dice, armour class, attack, XP and habits. Weakest first.",
      bestiaryStats: "HD %s · AC %s · attack %s · XP %s",
      bestiarySpecial: "Special",
      turnLabel: "turn %d",
      endStats: "Turns: %d   Slain: %d   Gold: %d   Seals: %d/3",
      spellUses: "%d/%d",
      abilitiesEmpty: "—",
      damageDice: "damage %s",
      initWin: "You are quicker.",
      initLose: "The enemy is quicker.",
      surprise: "The enemy catches you by surprise!",
      monsterFlees: "%s retreats, tail between its legs.",
      noWeapon: "Nothing to strike with."
    }
  };

  Object.assign(UI.ru, {
    presetsTitle: "Готовые герои",
    rollPrompt: "Бросок: %s (d%d)",
    rollAttackNeed: "атака, нужно ≥ %d",
    rollSaveNeed: "спасбросок от «%s», нужно ≥ %d",
    rollDamage: "урон",
    rollSpellDamage: "урон заклинания",
    rollHeal: "лечение",
    rollInputHint: "Ваш результат",
    rollApply: "Применить",
    rollRange: "допустимо от %d до %d",
    abilitiesManual: "Можно вписать свои броски (3–18):",
    abilitiesApply: "Применить значения",
    abilitiesInvalid: "Каждое значение — от 3 до 18.",
    rollRandom: "Бросить за меня",
    rollHint: "Введите то, что выпало на вашей кости, или бросьте здесь.",
    rollInvalid: "Нужно число от 1 до %d.",
    diceTitle: "Кости",
    diceRoll: "d%d → %d",
    manualToggle: "Ручные броски",
    manualOn: "Ручные броски включены: атака, урон, спасброски и изгнание нежити вводятся вручную.",
    manualOff: "Ручные броски выключены: игра бросает сама.",
    pendingNote: "Дождитесь броска — остальные действия недоступны.",
    manualRoll: "%s: вы ввели %d.",
    actPrologue: "Пролог · Терн",
    actMonastery: "Дом",
    actDepths: "Подземелья",
    presetsHint: "Готовый герой — один клик. Или соберите своего справа.",
    customTitle: "Свой герой",
    classAbout: "О классе",
    makeHero: "Создать и войти",
    needHero: "Сначала выберите готового героя или создайте своего.",
    actionsTitle: "Действия",
    controlsShort: "f — атака · d — защита · c — заклинание · p — зелье · g — поднять · x — обыскать · r — отдых",
    themeLabel: "Тема",
    footerText: "Текстовая игра на основе OSE SRD (Open Game License 1.0a): семь классов, двадцать семь комнат, повороты судьбы и бестиарий от кобольда до лича.",
    footerControls: "Управление",
    footerAboutTitle: "Об игре",
    footerAbout: "Один HTML-файл без зависимостей: играется с GitHub Pages и локально. Сохранение живёт в localStorage браузера, темы и язык переключаются на лету. Портреты героев — медальоны из листа иллюстраций, предоставленного автором игры.",
    footerKeys: [["h j k l / ←↑↓→", "идти"], ["f", "атаковать"], ["d", "защита"], ["c", "заклинание"], ["p", "зелье"], ["g", "поднять"], ["x", "обыскать"], ["r", "отдых"], ["u", "изгнать нежить"], ["b", "скрыться"], ["t", "язык"], ["?", "справка"], ["A− / A+", "размер шрифта"]],
    petrifying: "Камень ползёт по коже — ещё один провал, и вы окаменеете.",
    introLine: "Вы — %s, %s. Вы пришли в Терн с туманом и не помните, кто вас позвал.",
    introLine2: "Багровая луна идёт третью ночь. Она встаёт над Домом, и вместе с ней — тишина: в селе перестали называть имена.",
    enterLine: "Вы входите: %s.",
    airLine: "Пахнет",
    blocksLine: "%s преграждает путь!",
    whatNow: "Команды: атаковать · защита · обыскать · взять · идти вперёд · отдых · имена.",
    exitBlockedFoe: "%s не даёт пройти. Бейтесь или отступайте.",
    windupTell: "%s замахивается — следующий удар будет тяжёлым.",
    slainLine: "%s повержен.",
    spellDamage: "%s: %d урона, у врага %d.",
    tooStrong: "Слишком сильное существо для этого заклинания.",
    layHeal: "Возложение рук: +%d HP.",
    lead: "Багровая луна встаёт третью ночь подряд. В Терне давно не называют имён вслух, а Дом на холме ждёт того, кто вернёт их — живым или мёртвым.",
    startCmdPlaceholder: "класс 2 · имя Влад · войти · продолжить · помощь",
    startHelp: "Команды: войти, класс <номер или имя>, имя <как звать>, продолжить, помощь, язык.",
    startNote: "Кем вы войдёте в Дом? Назовите класс — и Дом запомнит вас таким.",
    startClass: "Класс",
    startPicked: "Вы выбрали",
    startNoName: "имя ещё не названо",
    startHow: "класс 2 · имя Влад · войти",
    startName: "Имя",
    startRoll: "бросить 4d6",
    startEnter: "войти в дом",
    startRolled: "Характеристики: %s",
    startPickClass: "Сначала выберите класс.",
    aboutGame: "Короткая текстовая ролевая игра по правилам Old-School Essentials. Один герой входит в Дом под Багровой Луной, чтобы вернуть три печати: сражайтесь, обыскивайте залы, выбирайте сторону — и следите за светом и луной, которые идут вместе с вами.",
    altarLine10: "Подношение: 10 золота даёт +1 к максимуму хитов.",
    secret: "тайный ход",
    locked: "заперто",
    needSeals: "Нужны все три печати",
    specialDisease: "Укус несёт заразу: спасбросок от паралича и яда.",
    specialDrain: "Касание тянет жизнь: спасбросок или потеря уровня.",
    specialParalysis: "Прикосновение парализует: спасбросок от паралича.",
    specialHug: "Обхватывает за 2d8, если попадёт обеими лапами.",
    specialMummyRot: "Гниль мумии: спасбросок или болезнь.",
    specialRegeneration: "Затягивает раны каждый раунд.",
    specialPetrify: "Взгляд обращает в камень: спасбросок от окаменения."
  });

  Object.assign(UI.en, {
    presetsTitle: "Ready-made heroes",
    rollPrompt: "Roll: %s (d%d)",
    rollAttackNeed: "attack, need ≥ %d",
    rollSaveNeed: "save vs %s, need ≥ %d",
    rollDamage: "damage",
    rollSpellDamage: "spell damage",
    rollHeal: "healing",
    rollInputHint: "Your result",
    rollApply: "Apply",
    rollRange: "allowed range: %d–%d",
    abilitiesManual: "Or enter your own rolls (3–18):",
    abilitiesApply: "Apply scores",
    abilitiesInvalid: "Each score must be from 3 to 18.",
    rollRandom: "Roll for me",
    rollHint: "Type what your die shows, or roll here.",
    rollInvalid: "Enter a number from 1 to %d.",
    diceTitle: "Dice",
    diceRoll: "d%d → %d",
    manualToggle: "Manual rolls",
    manualOn: "Manual rolls on: attacks, damage, saving throws and turning undead are entered by hand.",
    manualOff: "Manual rolls off: the game rolls for you.",
    pendingNote: "Resolve the roll first — other actions are locked.",
    manualRoll: "%s: you entered %d.",
    actPrologue: "Prologue · Thurn",
    actMonastery: "The House",
    actDepths: "The cellars",
    presetsHint: "A ready hero is one click. Or build your own on the right.",
    customTitle: "Your own hero",
    classAbout: "About the class",
    makeHero: "Create and enter",
    needHero: "Choose a ready hero or create your own first.",
    actionsTitle: "Actions",
    controlsShort: "f — attack · d — parry · c — spell · p — potion · g — take · x — search · r — rest",
    themeLabel: "Theme",
    footerText: "A text dungeon game based on the OSE SRD (Open Game License 1.0a): seven classes, 27 rooms, twists of fate and a bestiary from kobold to lich.",
    footerControls: "Controls",
    footerAboutTitle: "About",
    footerAbout: "A single HTML file with no dependencies: playable from GitHub Pages or locally. Saves live in browser localStorage; themes and language switch on the fly. Hero portraits are medallions from an illustration sheet provided by the game author.",
    footerKeys: [["h j k l / ←↑↓→", "move"], ["f", "attack"], ["d", "parry"], ["c", "spell"], ["p", "potion"], ["g", "take"], ["x", "search"], ["r", "rest"], ["u", "turn undead"], ["b", "hide"], ["t", "language"], ["?", "help"], ["A− / A+", "text size"]],
    petrifying: "Stone creeps over your skin — one more failure and you are petrified.",
    introLine: "You are %s, %s. You came to Thurn with the mist and do not remember who called you.",
    introLine2: "The crimson moon has hung for three nights. It rises over the House, and silence rises with it: in the village they have stopped saying names.",
    enterLine: "You enter: %s.",
    airLine: "It smells",
    blocksLine: "%s blocks your way!",
    whatNow: "Commands: attack · parry · search · take · go forward · rest · names.",
    exitBlockedFoe: "%s blocks the way. Fight or flee.",
    windupTell: "%s winds up — the next blow will be heavy.",
    slainLine: "%s is slain.",
    spellDamage: "%s: %d damage, the enemy has %d.",
    tooStrong: "The creature is too powerful for this spell.",
    layHeal: "Lay on hands: +%d HP.",
    lead: "The crimson moon has risen for the third night. In Thurn no one speaks names aloud any more, and the House on the hill waits for the one who will bring them back.",
    startCmdPlaceholder: "class 2 · name Vlad · enter · continue · help",
    startHelp: "Commands: enter, class <number or name>, name <yours>, continue, help, lang.",
    startNote: "Whom will the House remember? Name a class — and it will remember you so.",
    startClass: "Class",
    startPicked: "You chose",
    startNoName: "no name yet",
    startHow: "class 2 · name Vlad · enter",
    startName: "Name",
    startRoll: "roll 4d6",
    startEnter: "enter the House",
    startRolled: "Scores: %s",
    startPickClass: "Pick a class first.",
    aboutGame: "A short text role-playing game built on Old-School Essentials. One hero enters the House to bring back three seals: fight, search rooms, take vows — and watch the light and the rising moon that travel with you.",
    altarLine10: "An offering of 10 gold grants +1 to maximum hit points.",
    secret: "secret passage",
    locked: "locked",
    needSeals: "All three seals are needed",
    specialDisease: "Its bite carries disease: save versus paralysation and poison.",
    specialDrain: "Its touch drains life: save or lose a level.",
    specialParalysis: "Its touch paralyses: save versus paralysation.",
    specialHug: "Hugs for 2d8 if both claws hit.",
    specialMummyRot: "Mummy rot: save or catch a disease.",
    specialRegeneration: "Closes its wounds each round.",
    specialPetrify: "Its gaze turns flesh to stone: save versus petrification."
  });

  Object.assign(UI.ru, {
    racesWord: "раса|расы|рас",
    classesWord: "класс|класса|классов",
    roomsWord: "комната|комнаты|комнат",
    monstersWord: "чудовище|чудовища|чудовищ",
    combatGroup: "Бой",
    travelGroup: "Поход",
    damageLabel: "Урон",
    skillsTitle: "Умения",
    explored: "разведано %d%",
    youHereShort: "вы",
    noteHit: "поп.",
    noteDmg: "урон",
    noteHp: "HP",
    rollHintScores: "4d6 без меньшего кубика: от 3 до 18.",
    parryHint: "+2 AC до следующего удара",
    turnHint: "Изгнание нежити: 2d6 против таблицы OSE",
    acHint: "Чем меньше, тем лучше",
    attackHint: "Бросок d20, нужный для попадания по AC 0",
    thac0Hint: "Нужно для попадания по AC 0",
    licensesTitle: "Лицензии и правила",
    damageHint: "Кубик оружия и бонус Силы",
    goldHint: "1 золото = 1 опыт",
    presetShort: "пресет",
    customShort: "свой",
    langTitle: "Сменить язык",
    more: "Ещё",
    diceDetails: "Кости и ручные броски",
    diceShort: "Кости",
    manualShort: "ручные",
    autoShort: "авто",
    rollTitle: "Бросок",
    manualNote: "Остальные действия ждут, пока бросок не введён.",
    effectBless: "Благословение",
    effectProtection: "Защита от зла",
    effectShield: "Щит",
    effectBlur: "Размытие",
    effectParry: "Защита",
    effectImages: "Двойники ×%d",
    effectHidden: "В тени",
    effectDiseased: "Болезнь",
    effectParalysed: "Паралич",
    effectPetrifying: "Окаменение",

    floorPrologue: "Пролог",
    floorMonastery: "Дом",
    floorDepths: "Подземелья",
    mapPlanLabel: "План",
    mapYou: "вы здесь",
    mapScaleShort: "10 футов",
    mapScale: "1 клетка ≈ 10 футов",
    mapStairsTitle: "Лестницы",
    mapStairsHint: "Крипта → оссуарий, библиотека → кабинет, комната → печь.",
    mapStairsDown: "вниз",
    mapStairsUp: "вверх",
    mapFullTitle: "Карта Дома",
    mapFullLead: "Разведанная часть Дома. Золотом отмечена текущая комната, красным — противник, монетой — добыча.",
    mapScrollHint: "Прокрутите карту по горизонтали.",
    legendTitle: "Обозначения",
    noRoute: "Туда нет известного пути.",
    mapFound: "План Дома найден: на карте теперь есть названия комнат.",
    expandMap: "Развернуть карту",
    mapFloorLabel: "Ярус",
    legendSecret: "тайный ход",
    legendSeal: "печать",
    legendStairs: "лестница",
  });

  Object.assign(UI.en, {
    racesWord: "race|races|races",
    classesWord: "class|classes|classes",
    roomsWord: "room|rooms|rooms",
    monstersWord: "monster|monsters|monsters",
    combatGroup: "Combat",
    travelGroup: "Travel",
    damageLabel: "Damage",
    skillsTitle: "Skills",
    explored: "explored %d%",
    youHereShort: "you",
    noteHit: "hit",
    noteDmg: "dmg",
    noteHp: "HP",
    rollHintScores: "4d6 drop the lowest: 3 to 18.",
    parryHint: "+2 AC until the next blow",
    turnHint: "Turn undead: 2d6 against the OSE table",
    acHint: "Lower is better",
    attackHint: "d20 roll needed to hit AC 0",
    thac0Hint: "Roll needed to hit AC 0",
    licensesTitle: "Licences and rules",
    damageHint: "Weapon die plus Strength bonus",
    goldHint: "1 gold = 1 XP",
    presetShort: "preset",
    customShort: "custom",
    langTitle: "Switch language",
    more: "More",
    diceDetails: "Dice and manual rolls",
    diceShort: "Dice",
    manualShort: "manual",
    autoShort: "auto",
    rollTitle: "Roll",
    manualNote: "Other actions wait until the roll is entered.",
    effectBless: "Bless",
    effectProtection: "Protection",
    effectShield: "Shield",
    effectBlur: "Blur",
    effectParry: "Parry",
    effectImages: "Images ×%d",
    effectHidden: "Hidden",
    effectDiseased: "Disease",
    effectParalysed: "Paralysed",
    effectPetrifying: "Petrifying",

    floorPrologue: "Prologue",
    floorMonastery: "House",
    floorDepths: "Cellars",
    mapPlanLabel: "Plan",
    mapYou: "you are here",
    mapScaleShort: "10 ft",
    mapScale: "1 square ≈ 10 ft",
    mapStairsTitle: "Stairs",
    mapStairsHint: "Crypt → ossuary, library → scriptorium, cell → furnace.",
    mapStairsDown: "down",
    mapStairsUp: "up",
    mapFullTitle: "The House Map",
    mapFullLead: "The explored part of the House. Gold marks your room, red an enemy, a coin marks loot.",
    mapScrollHint: "Scroll the map sideways.",
    legendTitle: "Legend",
    noRoute: "There is no known path there.",
    mapFound: "The House plan is found: room names now show on the map.",
    expandMap: "Open map",
    mapFloorLabel: "Level",
    legendSecret: "secret door",
    legendStairs: "stairs",
  });


  Object.assign(UI.ru, {
    fateLabel: "Бросок судьбы",
    fateAsk: "Бросьте d%d и введите результат.",
    namesTitle: "Истинные имена",
    namesNone: "Вы ещё не узнали ни одного истинного имени.",
    namesLine: "Истинные имена: %s.",
    namesHint: "Имена спрятаны в колодце, на колокольне и в зеркальном зале.",
    namesAll: "Три имени собраны. Теперь Дом услышит вас.",
    nameFound: "Вы запоминаете имя: %s.",
    nameKind_ascetic: "Аскет",
    nameKind_singer: "Певец",
    nameKind_gardener: "Садовник",
    libraryNote: "На полях дневника чужая рука приписала: «Ищи имена в колодце, в колоколе и в зеркале».",
    imagesDodge: "%s бьёт, но удар проходит сквозь двойника.",
    fontLabel: "Шрифт",
    fontUpTitle: "Увеличить шрифт · сейчас %d%",
    fontDownTitle: "Уменьшить шрифт · сейчас %d%",
    fontResetTitle: "Сбросить размер шрифта до 100%",
    fontResetShort: "100%",
    fontSizeToast: "Размер шрифта: %d%",
    cmdExitsFresh: "Не разведано: %s.",
    cmdExitsFreshOnly: "Выходы не разведаны: %s."
  });

  Object.assign(UI.en, {
    fateLabel: "Roll of fate",
    fateAsk: "Roll d%d and enter the result.",
    namesTitle: "True names",
    namesNone: "You have not learned any true name yet.",
    namesLine: "True names: %s.",
    namesHint: "The names are hidden in the well, in the belfry and in the mirror hall.",
    namesAll: "Three names are gathered. Now the House will hear you.",
    nameFound: "You remember a name: %s.",
    nameKind_ascetic: "The Ascetic",
    nameKind_singer: "The Singer",
    nameKind_gardener: "The Gardener",
    libraryNote: "A stranger's hand has added in the diary's margin: 'Seek the names in the well, in the bell and in the mirror.'",
    imagesDodge: "%s strikes, but the blow passes through a double.",
    fontLabel: "Text size",
    fontUpTitle: "Larger text · now %d%",
    fontDownTitle: "Smaller text · now %d%",
    fontResetTitle: "Reset text size to 100%",
    fontResetShort: "100%",
    fontSizeToast: "Text size: %d%",
    cmdExitsFresh: "Unexplored: %s.",
    cmdExitsFreshOnly: "Exits unexplored: %s."
  });

  root.DATA = {
    ROOMS: ROOMS,
    EXTRA: EXTRA,
    EXTRA_ALT: EXTRA_ALT,
    ITEMS: ITEMS,
    NAMES: NAMES,
    TWISTS: TWISTS,
    UI: UI
  };
})(window);
