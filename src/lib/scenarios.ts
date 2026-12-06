/**
 * Обучающие сценарии симулятора. Правильные ответы опираются на базу рекомендаций (src/lib/safety.ts).
 * Адаптация — правила: темы с ошибками выбираются чаще, после верных ответов погода усложняется.
 */
import type { Tri } from './i18n';

export const SIM_CHECKPOINTS = 5;

export type Category = 'weather' | 'navigation' | 'firstaid' | 'equipment' | 'avalanche' | 'time' | 'group' | 'river' | 'altitude';
export type WeatherPreset = 'clear' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'snow' | 'dusk';

export type Scenario = {
  id: string;
  category: Category;
  difficulty: 1 | 2 | 3;
  weather: WeatherPreset;
  situation: Tri;
  options: { text: Tri; correct: boolean; explain: Tri }[];
};

export const CATEGORY_LABEL: Record<Category, Tri> = {
  weather: { ru: 'Погода', kk: 'Ауа райы', en: 'Weather' },
  navigation: { ru: 'Ориентирование', kk: 'Бағдарлау', en: 'Navigation' },
  firstaid: { ru: 'Первая помощь', kk: 'Алғашқы көмек', en: 'First aid' },
  equipment: { ru: 'Снаряжение', kk: 'Жабдық', en: 'Equipment' },
  avalanche: { ru: 'Лавины', kk: 'Көшкін', en: 'Avalanches' },
  time: { ru: 'Время', kk: 'Уақыт', en: 'Timing' },
  group: { ru: 'Группа', kk: 'Топ', en: 'Group' },
  river: { ru: 'Реки', kk: 'Өзендер', en: 'Rivers' },
  altitude: { ru: 'Высота', kk: 'Биіктік', en: 'Altitude' },
};

const o = (correct: boolean, text: Tri, explain: Tri) => ({ correct, text, explain });

export const SCENARIOS: Scenario[] = [
  {
    id: 'storm-ridge', category: 'weather', difficulty: 2, weather: 'storm',
    situation: { ru: 'Вы на открытом гребне. Слышен гром, небо быстро темнеет.', kk: 'Сіз ашық жотадасыз. Күн күркіреп, аспан тез қараяды.', en: 'You are on an open ridge. Thunder rumbles and the sky darkens fast.' },
    options: [
      o(false, { ru: 'Спрятаться под одиноким деревом на гребне', kk: 'Жотадағы жалғыз ағаштың астына тығылу', en: 'Shelter under the lone tree on the ridge' }, { ru: 'Одиночное дерево на возвышенности притягивает молнию — это одно из самых опасных мест.', kk: 'Биіктегі жалғыз ағаш найзағайды тартады — бұл ең қауіпті жерлердің бірі.', en: 'A lone tree on high ground attracts lightning — one of the most dangerous spots.' }),
      o(true, { ru: 'Быстро уйти с гребня вниз, группе держаться на расстоянии друг от друга', kk: 'Жотадан тез төмен түсу, топ бір-бірінен алшақ болу', en: 'Quickly get off the ridge, group spaced apart' }, { ru: 'Верно: уходите с высоких открытых мест, не скапливайтесь в одной точке.', kk: 'Дұрыс: биік ашық жерлерден кетіңіз, бір жерге жиналмаңыз.', en: 'Correct: leave high open ground and do not bunch together.' }),
      o(false, { ru: 'Быстрее дойти до вершины — до неё 20 минут', kk: 'Шыңға тезірек жету — 20 минут қалды', en: 'Rush to the summit — 20 minutes away' }, { ru: 'Подъём выше увеличивает опасность удара молнии. Вершина подождёт.', kk: 'Жоғары көтерілу найзағай қаупін арттырады. Шың күте тұрады.', en: 'Going higher increases lightning danger. The summit can wait.' }),
    ],
  },
  {
    id: 'lost-dusk', category: 'navigation', difficulty: 2, weather: 'dusk',
    situation: { ru: 'Темнеет, тропа потерялась. Внизу видно русло ручья, ведущее в сторону города.', kk: 'Қараңғыланып келеді, соқпақ жоғалды. Төменде қала жаққа баратын бұлақ арнасы көрінеді.', en: 'It is getting dark and you lost the trail. Below, a stream bed heads towards the city.' },
    options: [
      o(false, { ru: 'Спускаться по руслу — так быстрее', kk: 'Арнамен түсу — тезірек', en: 'Descend along the stream bed — faster' }, { ru: 'Русла и ущелья часто заканчиваются обрывами и водопадами — частая причина травм.', kk: 'Арналар мен шатқалдар жиі жармен және сарқырамамен аяқталады — жарақаттың жиі себебі.', en: 'Stream beds and gullies often end in drops and waterfalls — a common cause of injuries.' }),
      o(true, { ru: 'Остановиться, включить фонарь, вернуться к последней известной точке или вызвать 112 с координатами', kk: 'Тоқтап, шамды қосып, соңғы белгілі нүктеге оралу немесе координатамен 112 шақыру', en: 'Stop, use a headlamp, return to the last known point or call 112 with coordinates' }, { ru: 'Верно: остановка и связь со службами безопаснее блужданий в темноте.', kk: 'Дұрыс: тоқтау және қызметтермен байланыс қараңғыда адасудан қауіпсіз.', en: 'Correct: stopping and contacting services is safer than wandering in the dark.' }),
      o(false, { ru: 'Разделиться, чтобы быстрее найти тропу', kk: 'Соқпақты тез табу үшін бөліну', en: 'Split up to find the trail faster' }, { ru: 'Разделение группы в темноте увеличивает число потерявшихся.', kk: 'Қараңғыда топтың бөлінуі адасқандар санын көбейтеді.', en: 'Splitting up in the dark multiplies the number of lost people.' }),
    ],
  },
  {
    id: 'ankle', category: 'firstaid', difficulty: 1, weather: 'cloudy',
    situation: { ru: 'Друг подвернул ногу на спуске: сильная боль, наступать почти не может.', kk: 'Досыңыз түсерде аяғын бұрап алды: қатты ауырады, баса алмайды дерлік.', en: 'A friend twisted an ankle on the descent: severe pain, can barely stand.' },
    options: [
      o(false, { ru: 'Пусть «расходится» — до парковки 6 км', kk: '«Жүріп кетсін» — тұраққа дейін 6 км', en: 'Let him "walk it off" — 6 km to the car' }, { ru: 'Нагрузка на возможный перелом ухудшает травму и может привести к падению.', kk: 'Ықтимал сынықты жүктеу жарақатты ушықтырып, құлауға әкелуі мүмкін.', en: 'Loading a possible fracture worsens it and may cause a fall.' }),
      o(true, { ru: 'Зафиксировать ногу, согреть, оценить: если идти не может — звонить 112', kk: 'Аяқты бекітіп, жылыту, бағалау: жүре алмаса — 112', en: 'Immobilise, keep warm, assess: if he cannot walk — call 112' }, { ru: 'Верно: фиксация, тепло и вызов помощи, если самостоятельный спуск невозможен.', kk: 'Дұрыс: бекіту, жылу және өзі түсе алмаса көмек шақыру.', en: 'Correct: immobilise, keep warm and call for help if self-evacuation is not possible.' }),
      o(false, { ru: 'Оставить его одного и бежать вниз за помощью без звонка', kk: 'Оны жалғыз қалдырып, қоңыраусыз төмен жүгіру', en: 'Leave him alone and run down without calling' }, { ru: 'Сначала попробуйте позвонить 112. Пострадавшего одного лучше не оставлять, особенно в холод.', kk: 'Алдымен 112-ге қоңырау шалып көріңіз. Зардап шегушіні жалғыз қалдырмаған жөн.', en: 'Try calling 112 first. Avoid leaving the casualty alone, especially in the cold.' }),
    ],
  },
  {
    id: 'hypo', category: 'firstaid', difficulty: 2, weather: 'rain',
    situation: { ru: 'После дождя на ветру участник группы сильно дрожит и говорит невнятно.', kk: 'Жаңбырдан кейін желде топ мүшесі қатты қалтырап, сөзі анық емес.', en: 'After rain in the wind, a group member is shivering hard and slurring words.' },
    options: [
      o(true, { ru: 'Укрыть от ветра, переодеть в сухое, утеплить, дать тёплое сладкое питьё', kk: 'Желден тасалау, құрғақ киім кигізу, жылыту, жылы тәтті сусын беру', en: 'Shelter from wind, dry clothes, insulate, warm sweet drink' }, { ru: 'Верно: это признаки переохлаждения; при ухудшении — 112.', kk: 'Дұрыс: бұл тоңу белгілері; нашарласа — 112.', en: 'Correct: these are hypothermia signs; if worsening — call 112.' }),
      o(false, { ru: 'Дать алкоголь «для согрева»', kk: '«Жылыну үшін» алкоголь беру', en: 'Give alcohol "to warm up"' }, { ru: 'Алкоголь ускоряет потерю тепла и ухудшает состояние.', kk: 'Алкоголь жылу жоғалтуды жеделдетеді.', en: 'Alcohol speeds up heat loss.' }),
      o(false, { ru: 'Продолжить подъём, чтобы согреться движением', kk: 'Қозғалыспен жылыну үшін көтерілуді жалғастыру', en: 'Keep climbing to warm up by moving' }, { ru: 'Подъём выше — холоднее и ветренее; силы на исходе.', kk: 'Жоғарыда суығырақ әрі желдірек; күш таусылып жатыр.', en: 'Higher is colder and windier; energy is running out.' }),
    ],
  },
  {
    id: 'turnaround', category: 'time', difficulty: 1, weather: 'clear',
    situation: { ru: '15:30. До вершины ещё 2 часа, закат в 18:10, спуск займёт 2,5 часа.', kk: '15:30. Шыңға дейін тағы 2 сағат, күн 18:10-да батады, түсу 2,5 сағат.', en: '15:30. Two more hours to the summit, sunset at 18:10, descent takes 2.5 hours.' },
    options: [
      o(true, { ru: 'Развернуться сейчас', kk: 'Қазір кері қайту', en: 'Turn around now' }, { ru: 'Верно: даже сейчас вы вернётесь почти к закату. Время разворота важнее вершины.', kk: 'Дұрыс: қазір де күн батарда ғана ораласыз. Кері қайту уақыты шыңнан маңызды.', en: 'Correct: even now you return around sunset. The turnaround time matters more than the summit.' }),
      o(false, { ru: 'Идти на вершину, спускаться с фонарём', kk: 'Шыңға шығып, шаммен түсу', en: 'Summit and descend by headlamp' }, { ru: 'Спуск в темноте уставшими — частая причина травм и потерь тропы.', kk: 'Шаршап, қараңғыда түсу — жарақат пен адасудың жиі себебі.', en: 'Descending tired in the dark often leads to injuries and lost trails.' }),
      o(false, { ru: 'Ускориться и бежать вверх', kk: 'Жылдамдатып жоғары жүгіру', en: 'Speed up and run uphill' }, { ru: 'Спешка выматывает и повышает риск падения на спуске.', kk: 'Асығыс шаршатады және түсуде құлау қаупін арттырады.', en: 'Rushing exhausts you and raises the risk of falling on descent.' }),
    ],
  },
  {
    id: 'gear', category: 'equipment', difficulty: 1, weather: 'cloudy',
    situation: { ru: 'Утром в городе +25 °C. Вы идёте на маршрут с высотой 2800 м. Что взять обязательно?', kk: 'Таңертең қалада +25 °C. 2800 м биіктіктегі маршрутқа барасыз. Не міндетті?', en: 'It is +25 °C in the city. You go to a route reaching 2,800 m. What is a must?' },
    options: [
      o(false, { ru: 'Только воду и кроссовки — жарко', kk: 'Тек су мен кроссовка — ыстық', en: 'Just water and sneakers — it is hot' }, { ru: 'С высотой температура падает, погода меняется быстро.', kk: 'Биіктеген сайын температура төмендейді, ауа райы тез өзгереді.', en: 'Temperature drops with altitude and weather changes fast.' }),
      o(true, { ru: 'Тёплый слой, дождевик, фонарь, аптечку, воду, заряженный телефон', kk: 'Жылы қабат, плащ, шам, дәрі қобдишасы, су, зарядталған телефон', en: 'Warm layer, rain shell, headlamp, first-aid kit, water, charged phone' }, { ru: 'Верно: базовый набор на случай холода, дождя, темноты и травмы.', kk: 'Дұрыс: суық, жаңбыр, қараңғы және жарақат үшін негізгі жиынтық.', en: 'Correct: the basic kit for cold, rain, darkness and injury.' }),
      o(false, { ru: 'Пауэрбанк вместо всего остального', kk: 'Барлығының орнына пауэрбанк', en: 'A power bank instead of everything else' }, { ru: 'Связь важна, но не согреет и не остановит кровь.', kk: 'Байланыс маңызды, бірақ жылытпайды және қанды тоқтатпайды.', en: 'Contact matters, but it will not keep you warm or stop bleeding.' }),
    ],
  },
  {
    id: 'aval-slope', category: 'avalanche', difficulty: 3, weather: 'snow',
    situation: { ru: 'Февраль, ночью выпало много снега. Короткий путь — через крутой заснеженный склон вне трасс. Лавинного снаряжения нет.', kk: 'Ақпан, түнде көп қар жауды. Қысқа жол — трассадан тыс тік қарлы беткей арқылы. Көшкін жабдығы жоқ.', en: 'February, heavy snow fell overnight. The shortcut crosses a steep snowy slope off-piste. No avalanche gear.' },
    options: [
      o(false, { ru: 'Пересечь склон по одному, быстро', kk: 'Беткейден бір-бірлеп тез өту', en: 'Cross one by one, quickly' }, { ru: 'Без снаряжения и знаний это не снижает риск достаточно; после снегопада опасность выше.', kk: 'Жабдықсыз және білімсіз бұл қауіпті жеткілікті азайтпайды; қар жауғаннан кейін қауіп жоғары.', en: 'Without gear and training this does not cut the risk enough; danger is higher after snowfall.' }),
      o(true, { ru: 'Не выходить на склон, идти по безопасному пути или вернуться', kk: 'Беткейге шықпай, қауіпсіз жолмен жүру немесе оралу', en: 'Stay off the slope, take a safe path or turn back' }, { ru: 'Верно: после сильного снегопада склоны вне трасс без снаряжения — недопустимый риск.', kk: 'Дұрыс: қатты қардан кейін трассадан тыс беткейлер жабдықсыз — жол берілмейтін қауіп.', en: 'Correct: after heavy snowfall off-piste slopes without gear are an unacceptable risk.' }),
      o(false, { ru: 'Покричать, чтобы проверить, сойдёт ли лавина', kk: 'Көшкін түсе ме деп айқайлау', en: 'Shout to test whether it slides' }, { ru: 'Это миф и не способ оценки опасности.', kk: 'Бұл миф және қауіпті бағалау әдісі емес.', en: 'That is a myth, not a way to assess danger.' }),
    ],
  },
  {
    id: 'river-pm', category: 'river', difficulty: 2, weather: 'clear',
    situation: { ru: 'Жаркий июльский день, 16:00. Утром ручей переходили по камням, сейчас вода бурлит выше колена.', kk: 'Ыстық шілде күні, 16:00. Таңертең бұлақтан тастармен өттіңіз, қазір су тізеден жоғары тасып жатыр.', en: 'Hot July day, 16:00. In the morning you crossed on stones, now the water churns above the knee.' },
    options: [
      o(false, { ru: 'Перейти, держась за руки', kk: 'Қол ұстасып өту', en: 'Cross holding hands' }, { ru: 'Быстрый поток выше колена может сбить с ног даже группу.', kk: 'Тізеден жоғары жылдам ағын тіпті топты да құлатуы мүмкін.', en: 'Fast water above the knee can knock over even a group.' }),
      o(true, { ru: 'Не переходить: искать мост/обход или ждать, сообщив о задержке', kk: 'Өтпеу: көпір/айналма жол іздеу немесе кешігу туралы хабарлап күту', en: 'Do not cross: find a bridge/detour or wait, report the delay' }, { ru: 'Верно: таяние снега днём поднимает уровень рек; бурный поток не переходят.', kk: 'Дұрыс: күндізгі қар еруі өзен деңгейін көтереді; ағыны қатты судан өтпейді.', en: 'Correct: daytime snow-melt raises rivers; never cross fast water.' }),
      o(false, { ru: 'Прыгать по мокрым камням', kk: 'Дымқыл тастармен секіру', en: 'Jump across wet stones' }, { ru: 'Скользкие камни над бурным потоком — высокий риск падения в воду.', kk: 'Ағын үстіндегі тайғақ тастар — суға құлау қаупі жоғары.', en: 'Slippery stones over fast water — high risk of falling in.' }),
    ],
  },
  {
    id: 'altitude-headache', category: 'altitude', difficulty: 2, weather: 'cloudy',
    situation: { ru: 'На 2900 м у вас усиливается головная боль и тошнота.', kk: '2900 м биіктікте басыңыз ауырып, жүрегіңіз айнуы күшейіп барады.', en: 'At 2,900 m your headache and nausea are getting worse.' },
    options: [
      o(true, { ru: 'Прекратить подъём и спускаться', kk: 'Көтерілуді тоқтатып, төмен түсу', en: 'Stop climbing and descend' }, { ru: 'Верно: при нарастающих симптомах горной болезни лучшее средство — спуск.', kk: 'Дұрыс: тау ауруы белгілері күшейгенде ең жақсы ем — төмен түсу.', en: 'Correct: with worsening altitude symptoms the best remedy is descent.' }),
      o(false, { ru: 'Выпить таблетку и идти выше', kk: 'Таблетка ішіп, жоғары жүру', en: 'Take a pill and keep climbing' }, { ru: 'Маскировать симптомы и набирать высоту опасно.', kk: 'Белгілерді жасырып, биіктікке шығу қауіпті.', en: 'Masking symptoms while gaining height is dangerous.' }),
      o(false, { ru: 'Поспать на этой высоте', kk: 'Осы биіктікте ұйықтау', en: 'Sleep at this altitude' }, { ru: 'Без спуска состояние может ухудшиться.', kk: 'Түспесе жағдай нашарлауы мүмкін.', en: 'Without descending your condition may worsen.' }),
    ],
  },
  {
    id: 'group-weak', category: 'group', difficulty: 1, weather: 'fog',
    situation: { ru: 'Туман. Один участник сильно отстал, остальные хотят идти дальше.', kk: 'Тұман. Бір мүше қатты артта қалды, қалғандары әрі қарай жүргісі келеді.', en: 'Fog. One member has fallen far behind, the others want to push on.' },
    options: [
      o(false, { ru: 'Идти, он догонит по тропе', kk: 'Жүре беру, ол соқпақпен қуып жетеді', en: 'Keep going, he will catch up' }, { ru: 'В тумане отставший легко теряет тропу и группу.', kk: 'Тұманда артта қалған адам соқпақ пен топты оңай жоғалтады.', en: 'In fog a straggler easily loses the trail and the group.' }),
      o(true, { ru: 'Подождать, идти в темпе самого медленного, при необходимости развернуться', kk: 'Күту, ең баяу адамның қарқынымен жүру, қажет болса кері қайту', en: 'Wait, move at the slowest pace, turn back if needed' }, { ru: 'Верно: группа держится вместе, темп — по самому слабому.', kk: 'Дұрыс: топ бірге жүреді, қарқын — ең әлсізге қарай.', en: 'Correct: the group stays together at the pace of the weakest.' }),
    ],
  },
];

/** Выбор следующего сценария: темы с ошибками ×3 веса, сложность растёт с серией верных ответов. */
export function pickNext(used: string[], wrongCats: Category[], streak: number): Scenario {
  const pool = SCENARIOS.filter((s) => !used.includes(s.id));
  const list = pool.length ? pool : SCENARIOS;
  const targetDiff = Math.min(3, 1 + Math.floor(streak / 2));
  const weighted = list.flatMap((s) => {
    let w = 1;
    if (wrongCats.includes(s.category)) w += 3;
    if (s.difficulty === targetDiff) w += 2;
    return Array(w).fill(s) as Scenario[];
  });
  return weighted[Math.floor(Math.random() * weighted.length)];
}

/** Погода в симуляторе ужесточается с ростом серии верных ответов. */
export function harshen(w: WeatherPreset, streak: number): WeatherPreset {
  if (streak < 2) return w;
  const order: WeatherPreset[] = ['clear', 'cloudy', 'fog', 'rain', 'snow', 'storm'];
  const i = order.indexOf(w);
  return i < 0 ? w : order[Math.min(order.length - 1, i + 1)];
}
