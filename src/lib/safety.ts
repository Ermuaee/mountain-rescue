/**
 * Встроенная база рекомендаций по безопасности.
 * Используется: офлайн-страницей, fallback-ответами помощника и как контекст (grounding) для Gemini.
 *
 * Основано на публичных материалах (см. SOURCES). Это краткие общие рекомендации, а не полный
 * официальный текст. Перед конкурсом/публикацией сверяйте с актуальными материалами МЧС РК.
 */
import type { Tri } from './i18n';

export const SOURCES = [
  { title: 'МЧС РК (РОСО): «Не ходите в горы в одиночку»', url: 'https://www.gov.kz/memleket/entities/emer/press/news/details/315621?lang=ru' },
  { title: 'Памятка «Горные вершины и безопасность» (gov.kz / Visit Almaty)', url: 'https://www.gov.kz/uploads/2024/9/17/bf797a6b4a7d013127673e11c05b760d_original.3189117.pdf' },
  { title: 'Satbayev University: «Правила безопасности в горах»', url: 'https://satbayev.university/upload/base/downloads/emergency/Povedenie-v-gorah.pdf' },
  { title: 'Informburo.kz: сервис регистрации походов Almaty Hike', url: 'https://informburo.kz/novosti/v-almaty-turisty-mogut-zaranee-zaregistrirovat-poxod-v-gory-cerez-specialnyi-sait' },
];

export type SafetyEntry = { id: string; tags: string[]; title: Tri; body: Tri };

export const SAFETY: SafetyEntry[] = [
  {
    id: 'emergency',
    tags: ['112', 'sos', 'помощь', 'emergency', 'заблудил', 'lost', 'көмек', 'адасып', 'травм', 'injur'],
    title: { ru: 'Экстренная ситуация', kk: 'Төтенше жағдай', en: 'Emergency' },
    body: {
      ru: '1) Звоните 112 (единый номер экстренных служб). 2) Назовите: что случилось, сколько людей, их состояние, ваши координаты (раздел SOS). 3) Оставайтесь на месте, если не угрожает опасность, — так вас легче найти. 4) Экономьте заряд телефона, держитесь вместе, сохраняйте тепло.',
      kk: '1) 112-ге қоңырау шалыңыз (бірыңғай шұғыл қызмет нөмірі). 2) Айтыңыз: не болды, қанша адам, олардың жағдайы, координаталарыңыз (SOS бөлімі). 3) Қауіп болмаса, орныңызда қалыңыз — сізді табу оңайырақ. 4) Телефон зарядын үнемдеңіз, бірге болыңыз, жылуды сақтаңыз.',
      en: '1) Call 112 (unified emergency number). 2) Say what happened, how many people, their condition and your coordinates (SOS section). 3) Stay where you are unless in danger — you are easier to find. 4) Save phone battery, stay together, keep warm.',
    },
  },
  {
    id: 'prepare',
    tags: ['подготов', 'план', 'prepare', 'plan', 'дайынд', 'маршрут', 'route', 'регистр', 'register', 'один', 'alone', 'жалғыз'],
    title: { ru: 'Перед выходом', kk: 'Шығар алдында', en: 'Before you go' },
    body: {
      ru: 'Не выходите на незнакомый маршрут без подготовки и не ходите в горы в одиночку. Сообщите близким маршрут и время возвращения; в Алматы также можно заранее сообщить о походе через онлайн-сервис Almaty Hike. Проверьте прогноз и предупреждения МЧС (в том числе SMS о лавинной/селевой опасности). Выходите рано и назначьте время разворота.',
      kk: 'Таныс емес маршрутқа дайындықсыз шықпаңыз және тауға жалғыз бармаңыз. Маршрут пен оралу уақытын жақындарыңызға айтыңыз; Алматыда Almaty Hike онлайн-сервисі арқылы да алдын ала хабарлауға болады. Болжам мен ТЖМ ескертулерін (көшкін/сел туралы SMS) тексеріңіз. Ерте шығып, кері қайту уақытын белгілеңіз.',
      en: 'Do not go on an unfamiliar route unprepared and do not go alone. Tell someone your route and return time; in Almaty you can also pre-register a hike via the Almaty Hike online service. Check the forecast and Emergency Ministry warnings (including SMS about avalanche/mudflow danger). Start early and set a turnaround time.',
    },
  },
  {
    id: 'weather',
    tags: ['погод', 'дожд', 'снег', 'холод', 'weather', 'rain', 'snow', 'cold', 'ауа', 'жаңбыр', 'қар', 'суық', 'одежд', 'cloth', 'киім'],
    title: { ru: 'Погода и одежда', kk: 'Ауа райы және киім', en: 'Weather and clothing' },
    body: {
      ru: 'Погода в горах меняется резко и часто отличается от городской; с высотой температура падает (по данным МЧС — примерно на 0,5–1 °C на каждые 100 м). Одевайтесь слоями, берите сменную тёплую одежду и дождевик, удобную треккинговую обувь. Если непогода застала в горах — начинайте спуск.',
      kk: 'Таудағы ауа райы күрт өзгереді және қаладағыдан жиі өзгеше болады; биіктеген сайын температура төмендейді (ТЖМ деректері бойынша әр 100 м сайын шамамен 0,5–1 °C). Қабаттап киініңіз, ауыстыратын жылы киім мен жаңбыр плащын, ыңғайлы аяқ киім алыңыз. Жаман ауа райы басталса — төмен түсе бастаңыз.',
      en: 'Mountain weather changes abruptly and often differs from the city; temperature drops with height (per the Emergency Ministry roughly 0.5–1 °C per 100 m). Dress in layers, carry a spare warm layer, a rain shell and proper hiking shoes. If bad weather catches you — start descending.',
    },
  },
  {
    id: 'thunder',
    tags: ['гроз', 'молни', 'thunder', 'lightning', 'найзағай', 'storm'],
    title: { ru: 'Гроза', kk: 'Найзағай', en: 'Thunderstorm' },
    body: {
      ru: 'Уходите с гребней, вершин и открытых участков ниже. Не укрывайтесь под одиночными деревьями и у воды. Держитесь на расстоянии друг от друга в группе. Если гроза в прогнозе — планируйте выход так, чтобы вернуться до неё, или переносите поход.',
      kk: 'Жоталардан, шыңдардан және ашық жерлерден төменге кетіңіз. Жалғыз ағаштың астына және судың жанына тығылмаңыз. Топта бір-біріңізден алшақ тұрыңыз. Болжамда найзағай болса — оған дейін оралатындай жоспарлаңыз немесе жорықты кейінге қалдырыңыз.',
      en: 'Get off ridges, summits and open ground. Do not shelter under lone trees or near water. Spread out within the group. If storms are forecast, plan to be back before them or postpone.',
    },
  },
  {
    id: 'lost',
    tags: ['заблуд', 'потерял', 'lost', 'navigation', 'адас', 'жол', 'тропа', 'trail', 'темн', 'dark', 'қараңғы'],
    title: { ru: 'Если заблудились или темнеет', kk: 'Адасып қалсаңыз немесе қараңғыланса', en: 'If lost or it gets dark' },
    body: {
      ru: 'Остановитесь и успокойтесь. Не спускайтесь «напрямик» по руслам и в ущелья — там обрывы и водопады. Попробуйте вернуться к последней известной точке тропы. Если не уверены — оставайтесь на месте, звоните 112 и сообщите координаты. В горах темнеет быстро: фонарь обязателен.',
      kk: 'Тоқтап, сабыр сақтаңыз. Арналар мен шатқалдар бойымен «тура» түспеңіз — онда жар мен сарқырамалар бар. Соқпақтың соңғы белгілі нүктесіне оралуға тырысыңыз. Сенімсіз болсаңыз — орныңызда қалып, 112-ге қоңырау шалып, координаталарды айтыңыз. Тауда тез қараңғыланады: шам міндетті.',
      en: 'Stop and stay calm. Do not take "shortcuts" down stream beds or gullies — there are drops and waterfalls. Try to return to the last known point on the trail. If unsure, stay put, call 112 and give your coordinates. It gets dark fast: a headlamp is essential.',
    },
  },
  {
    id: 'hypothermia',
    tags: ['переохлажд', 'дрож', 'hypotherm', 'shiver', 'тоңу', 'суық', 'мокр', 'wet'],
    title: { ru: 'Переохлаждение', kk: 'Тоңу (гипотермия)', en: 'Hypothermia' },
    body: {
      ru: 'Признаки: сильная дрожь, неловкость, спутанная речь, апатия. Действия: укрыться от ветра, снять мокрое и надеть сухое, изолировать от земли, укутать, дать тёплое сладкое питьё, если человек в сознании и может глотать. При ухудшении — 112. Алкоголь не давать.',
      kk: 'Белгілері: қатты қалтырау, епсіздік, сөздің шатасуы, енжарлық. Әрекет: желден тасалану, дымқыл киімді шешіп құрғақ кию, жерден оқшаулау, орау, адам есінде болып жұта алса — жылы тәтті сусын беру. Нашарласа — 112. Алкоголь бермеңіз.',
      en: 'Signs: strong shivering, clumsiness, slurred speech, apathy. Act: get out of the wind, replace wet clothes with dry, insulate from the ground, wrap up, give warm sweet drinks if conscious and able to swallow. If worsening — 112. No alcohol.',
    },
  },
  {
    id: 'injury',
    tags: ['травм', 'нога', 'кров', 'injur', 'ankle', 'bleed', 'жарақат', 'аяқ', 'қан', 'первая помощь', 'first aid', 'алғашқы көмек'],
    title: { ru: 'Травма (первая помощь — базово)', kk: 'Жарақат (алғашқы көмек — негізі)', en: 'Injury (basic first aid)' },
    body: {
      ru: 'Обеспечьте безопасность места. При сильном кровотечении — прямое давление на рану. При подозрении на перелом или травму голеностопа не нагружайте конечность, зафиксируйте её. Сохраняйте тепло пострадавшего. Если человек не может идти сам — звоните 112, не пытайтесь спускать его рискованным способом. Пройдите очный курс первой помощи — приложение его не заменяет.',
      kk: 'Орынның қауіпсіздігін қамтамасыз етіңіз. Қатты қан кетсе — жараны тікелей басыңыз. Сынық немесе тобық жарақаты күдігінде аяққа салмақ салмай, бекітіңіз. Зардап шегушіні жылы ұстаңыз. Өзі жүре алмаса — 112-ге қоңырау шалыңыз, қауіпті жолмен түсірмеңіз. Алғашқы көмек курсынан өтіңіз — қосымша оны алмастырмайды.',
      en: 'Make the scene safe. For heavy bleeding apply direct pressure. If a fracture or ankle injury is suspected, do not load the limb, immobilise it. Keep the casualty warm. If they cannot walk, call 112 rather than attempting a risky evacuation. Take an in-person first-aid course — the app does not replace it.',
    },
  },
  {
    id: 'avalanche',
    tags: ['лавин', 'avalanche', 'көшкін', 'сел', 'mudflow', 'зим', 'winter', 'қыс'],
    title: { ru: 'Лавины и сели', kk: 'Көшкін мен сел', en: 'Avalanches and mudflows' },
    body: {
      ru: 'Не выезжайте в горы при объявленной лавинной или селевой опасности, особенно зимой и весной; МЧС предупреждает об этом, в том числе по SMS. Не выходите на заснеженные склоны вне подготовленных трасс без обучения и лавинного снаряжения (датчик, щуп, лопата). После сильного снегопада и при оттепели опасность растёт.',
      kk: 'Көшкін немесе сел қаупі жарияланса, әсіресе қыс пен көктемде, тауға бармаңыз; ТЖМ бұл туралы, соның ішінде SMS арқылы ескертеді. Дайындалған трассалардан тыс қарлы беткейлерге оқусыз және көшкін жабдығынсыз (датчик, зонд, күрек) шықпаңыз. Қатты қар жауғаннан кейін және жылымықта қауіп артады.',
      en: 'Do not go to the mountains when avalanche or mudflow danger is announced, especially in winter and spring; the Emergency Ministry warns about it, including via SMS. Do not enter snowy slopes outside prepared pistes without training and avalanche gear (transceiver, probe, shovel). Danger rises after heavy snowfall and during thaws.',
    },
  },
  {
    id: 'river',
    tags: ['рек', 'брод', 'переправ', 'river', 'crossing', 'өзен', 'өту'],
    title: { ru: 'Реки и переправы', kk: 'Өзендер мен өткелдер', en: 'Rivers and crossings' },
    body: {
      ru: 'Горные реки холодные и быстрые; при таянии снега они обычно полнее во второй половине дня. Не переходите бурный поток и воду выше колена. Ищите мост или возвращайтесь.',
      kk: 'Таулы өзендер суық әрі жылдам; қар ерігенде әдетте түстен кейін толады. Ағыны қатты және тізеден жоғары судан өтпеңіз. Көпір іздеңіз немесе кері қайтыңыз.',
      en: 'Mountain rivers are cold and fast; with snow-melt they usually run higher in the afternoon. Do not cross fast water or water above the knee. Find a bridge or turn back.',
    },
  },
  {
    id: 'altitude',
    tags: ['высот', 'горная болезнь', 'altitude', 'headache', 'биіктік', 'бас ауру', 'тошн', 'nausea'],
    title: { ru: 'Высота и горная болезнь', kk: 'Биіктік және тау ауруы', en: 'Altitude sickness' },
    body: {
      ru: 'Выше ~2500 м возможны головная боль, тошнота, слабость. Набирайте высоту постепенно, пейте воду. Если симптомы усиливаются — прекратите подъём и спускайтесь. Спутанность сознания или сильная одышка в покое — срочно вниз и 112.',
      kk: '~2500 м-ден жоғары бас ауруы, жүрек айну, әлсіздік болуы мүмкін. Биіктікті біртіндеп жинаңыз, су ішіңіз. Белгілер күшейсе — көтерілуді тоқтатып, төмен түсіңіз. Сананың шатасуы немесе тыныштықта қатты ентігу — дереу төмен және 112.',
      en: 'Above ~2,500 m headache, nausea and weakness can occur. Gain height gradually and drink water. If symptoms worsen, stop climbing and descend. Confusion or severe breathlessness at rest — descend immediately and call 112.',
    },
  },
  {
    id: 'ticks',
    tags: ['клещ', 'tick', 'кене', 'весн', 'spring'],
    title: { ru: 'Клещи (весна–лето)', kk: 'Кенелер (көктем–жаз)', en: 'Ticks (spring–summer)' },
    body: {
      ru: 'Весной и летом в горах встречаются клещи. Носите закрытую светлую одежду, регулярно осматривайте себя. При укусе обратитесь к врачу.',
      kk: 'Көктем мен жазда тауда кенелер кездеседі. Жабық ашық түсті киім киіп, өзіңізді жиі тексеріңіз. Шақса — дәрігерге қаралыңыз.',
      en: 'Ticks occur in the mountains in spring and summer. Wear closed light-coloured clothing and check yourself regularly. If bitten, see a doctor.',
    },
  },
];

/** Простой поиск по ключевым словам (используется без AI и для grounding). */
export function searchSafety(query: string, limit = 3): SafetyEntry[] {
  const q = query.toLowerCase();
  const scored = SAFETY.map((e) => ({ e, s: e.tags.reduce((n, t) => n + (q.includes(t) ? 1 : 0), 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.e);
  return (scored.length ? scored : SAFETY.filter((e) => e.id === 'emergency' || e.id === 'prepare')).slice(0, limit);
}
