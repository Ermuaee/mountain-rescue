/**
 * Прозрачная оценка риска на основе правил.
 * ВАЖНО: это НЕ обученная ML-модель. Каждый фактор — явное правило с баллами и объяснением.
 * Пороговые значения выбраны авторами проекта как учебные и требуют проверки экспертами.
 */
import type { Tri } from './i18n';
import type { Route } from './routes';
import { hasThunderAhead, isSnow, nextHoursMax, type WeatherData } from './weather';

export type Equipment = 'boots' | 'layers' | 'rain' | 'headlamp' | 'firstaid' | 'water' | 'map' | 'powerbank';
export const EQUIPMENT: Record<Equipment, Tri> = {
  boots: { ru: 'Треккинговая обувь', kk: 'Треккинг аяқ киімі', en: 'Hiking boots' },
  layers: { ru: 'Тёплый слой одежды', kk: 'Жылы киім қабаты', en: 'Warm layer' },
  rain: { ru: 'Дождевик / мембрана', kk: 'Жаңбыр плащы / мембрана', en: 'Rain shell' },
  headlamp: { ru: 'Налобный фонарь', kk: 'Маңдай шамы', en: 'Headlamp' },
  firstaid: { ru: 'Аптечка', kk: 'Дәрі қобдишасы', en: 'First-aid kit' },
  water: { ru: 'Вода и еда', kk: 'Су мен тамақ', en: 'Water and food' },
  map: { ru: 'Офлайн-карта / трек', kk: 'Офлайн карта / трек', en: 'Offline map / track' },
  powerbank: { ru: 'Заряженный телефон + powerbank', kk: 'Зарядталған телефон + powerbank', en: 'Charged phone + power bank' },
};

export type RiskInput = {
  route: Route;
  experience: 0 | 1 | 2 | 3; // 0 нет, 1 немного, 2 регулярно, 3 опытный
  fitness: 1 | 2 | 3 | 4 | 5;
  equipment: Equipment[];
  groupSize: number;
  startHour: number;
  date: string; // YYYY-MM-DD
  toldSomeone: boolean;
  weather?: WeatherData | null;
};

export type RiskFactor = { id: string; label: Tri; points: number; max: number; explain: Tri };
export type RiskLevel = 'low' | 'moderate' | 'high' | 'extreme';
export type RiskResult = { score: number; level: RiskLevel; factors: RiskFactor[]; weatherUsed: boolean };

const hh = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const f = (id: string, label: Tri, points: number, max: number, explain: Tri): RiskFactor => ({ id, label, points: Math.min(points, max), max, explain });

export function assessRisk(i: RiskInput): RiskResult {
  const factors: RiskFactor[] = [];
  const r = i.route;
  const month = Number(i.date.slice(5, 7)) || new Date().getMonth() + 1;
  const winterish = month <= 4 || month >= 11;

  // 1. Сложность маршрута против опыта
  const gap = r.difficulty - (i.experience + 1);
  factors.push(f('difficulty', { ru: 'Сложность vs опыт', kk: 'Күрделілік пен тәжірибе', en: 'Difficulty vs experience' },
    Math.max(0, gap) * 8 + r.difficulty * 2, 30,
    gap > 0
      ? { ru: `Сложность маршрута (${r.difficulty}/5) выше вашего опыта. Новичкам лучше начинать с простых троп и ходить с опытными людьми.`, kk: `Маршрут күрделілігі (${r.difficulty}/5) тәжірибеңізден жоғары. Жаңадан бастағандарға қарапайым соқпақтардан және тәжірибелі адамдармен бастаған жөн.`, en: `Route difficulty (${r.difficulty}/5) is above your experience. Beginners should start with easy trails and go with experienced people.` }
      : { ru: `Сложность (${r.difficulty}/5) соответствует опыту. Базовые баллы начислены за саму сложность.`, kk: `Күрделілік (${r.difficulty}/5) тәжірибеге сәйкес. Негізгі ұпайлар күрделіліктің өзі үшін.`, en: `Difficulty (${r.difficulty}/5) matches experience. Base points reflect the difficulty itself.` }));

  // 2. Подготовка против набора высоты
  const gain = r.elevation_gain_m ?? 0;
  const fitPts = gain > 800 && i.fitness <= 3 ? 14 : gain > 400 && i.fitness <= 2 ? 10 : i.fitness <= 1 ? 6 : 0;
  factors.push(f('fitness', { ru: 'Физическая подготовка', kk: 'Дене дайындығы', en: 'Fitness' }, fitPts, 14,
    { ru: `Набор высоты ≈ ${gain} м. Усталость — частая причина травм на спуске. Подготовка: ${i.fitness}/5.`, kk: `Биіктік жинау ≈ ${gain} м. Шаршау — түсу кезіндегі жарақаттардың жиі себебі. Дайындық: ${i.fitness}/5.`, en: `Elevation gain ≈ ${gain} m. Fatigue often causes injuries on descent. Fitness: ${i.fitness}/5.` }));

  // 3. Высота
  const alt = r.max_elevation_m ?? 0;
  factors.push(f('altitude', { ru: 'Высота', kk: 'Биіктік', en: 'Altitude' }, alt >= 3000 ? 10 : alt >= 2500 ? 6 : 0, 10,
    { ru: `Максимальная высота ≈ ${alt} м. Выше ~2500 м возможны симптомы горной болезни (головная боль, тошнота) — при них нужно спускаться.`, kk: `Ең биік нүкте ≈ ${alt} м. ~2500 м-ден жоғары тау ауруының белгілері болуы мүмкін (бас ауруы, жүрек айну) — онда төмен түсу керек.`, en: `Max elevation ≈ ${alt} m. Above ~2,500 m altitude-sickness symptoms (headache, nausea) are possible — descend if they appear.` }));

  // 4. Снаряжение
  const missing = (Object.keys(EQUIPMENT) as Equipment[]).filter((e) => !i.equipment.includes(e));
  factors.push(f('equipment', { ru: 'Снаряжение', kk: 'Жабдық', en: 'Equipment' }, missing.length * 2.5, 20,
    missing.length
      ? { ru: `Не отмечено: ${missing.map((m) => EQUIPMENT[m].ru).join(', ')}.`, kk: `Белгіленбеген: ${missing.map((m) => EQUIPMENT[m].kk).join(', ')}.`, en: `Missing: ${missing.map((m) => EQUIPMENT[m].en).join(', ')}.` }
      : { ru: 'Базовый набор снаряжения отмечен полностью.', kk: 'Негізгі жабдық толық белгіленген.', en: 'Basic equipment checklist is complete.' }));

  // 5. Группа и информирование
  const groupPts = (i.groupSize <= 1 ? 10 : 0) + (i.toldSomeone ? 0 : 8);
  factors.push(f('group', { ru: 'Группа и связь', kk: 'Топ және байланыс', en: 'Group & contact' }, groupPts, 18,
    { ru: `${i.groupSize <= 1 ? 'Одиночный выход — при травме некому помочь. ' : ''}${i.toldSomeone ? 'Маршрут сообщён близким.' : 'Никто не знает ваш маршрут и время возвращения — сообщите близким.'}`, kk: `${i.groupSize <= 1 ? 'Жалғыз шығу — жарақат алғанда көмектесетін адам жоқ. ' : ''}${i.toldSomeone ? 'Маршрут жақындарға айтылған.' : 'Маршрутыңыз бен оралу уақытын ешкім білмейді — жақындарыңызға айтыңыз.'}`, en: `${i.groupSize <= 1 ? 'Solo trip — nobody to help if injured. ' : ''}${i.toldSomeone ? 'Route shared with someone.' : 'Nobody knows your route and return time — tell someone.'}` }));

  // 6. Время и световой день
  const dur = r.duration_h ?? 4;
  let sunsetHour = winterish ? 17.5 : 20.5;
  const daily = i.weather?.daily;
  if (daily?.sunset?.[0]) sunsetHour = Number(daily.sunset[0].slice(11, 13)) + Number(daily.sunset[0].slice(14, 16)) / 60;
  const buffer = sunsetHour - (i.startHour + dur);
  const timePts = buffer < 0 ? 14 : buffer < 1.5 ? 8 : i.startHour >= 12 ? 4 : 0;
  factors.push(f('time', { ru: 'Время и темнота', kk: 'Уақыт және қараңғылық', en: 'Time & darkness' }, timePts, 14,
    { ru: `Старт в ${i.startHour}:00, маршрут ≈ ${dur} ч, закат ≈ ${hh(sunsetHour)}. Запас до темноты: ${buffer.toFixed(1)} ч. В горах темнеет быстро — назначьте время разворота.`, kk: `Шығу ${i.startHour}:00, маршрут ≈ ${dur} сағ, күн бату ≈ ${hh(sunsetHour)}. Қараңғыға дейінгі қор: ${buffer.toFixed(1)} сағ. Тауда тез қараңғыланады — кері қайту уақытын белгілеңіз.`, en: `Start ${i.startHour}:00, route ≈ ${dur} h, sunset ≈ ${hh(sunsetHour)}. Buffer before dark: ${buffer.toFixed(1)} h. Darkness comes fast — set a turnaround time.` }));

  // 7. Погода (только если загружены реальные данные)
  if (i.weather) {
    const w = i.weather;
    const wind = Math.max(w.current.wind_gusts_10m, nextHoursMax(w, 'wind_speed_10m'));
    const pp = nextHoursMax(w, 'precipitation_probability');
    const thunder = hasThunderAhead(w);
    const pts = (thunder ? 14 : 0) + (pp >= 70 ? 8 : pp >= 40 ? 4 : 0) + (wind >= 50 ? 8 : wind >= 30 ? 4 : 0) + (w.current.apparent_temperature <= -10 ? 6 : w.current.apparent_temperature <= 0 ? 3 : 0);
    factors.push(f('weather', { ru: 'Погода (Open-Meteo)', kk: 'Ауа райы (Open-Meteo)', en: 'Weather (Open-Meteo)' }, pts, 30,
      { ru: `Ближайшие 12 ч: осадки до ${pp}%, ветер/порывы до ${Math.round(wind)} км/ч, ощущается ${Math.round(w.current.apparent_temperature)}°C${thunder ? ', в прогнозе ГРОЗА — избегайте гребней и открытых участков' : ''}.`, kk: `Алдағы 12 сағ: жауын ${pp}%-ға дейін, жел/екпін ${Math.round(wind)} км/сағ-қа дейін, сезіледі ${Math.round(w.current.apparent_temperature)}°C${thunder ? ', болжамда НАЙЗАҒАЙ — жоталар мен ашық жерлерден аулақ болыңыз' : ''}.`, en: `Next 12 h: precipitation up to ${pp}%, wind/gusts up to ${Math.round(wind)} km/h, feels like ${Math.round(w.current.apparent_temperature)}°C${thunder ? ', THUNDERSTORM forecast — avoid ridges and open ground' : ''}.` }));
    if (isSnow(w.current.weather_code) && r.hazards.includes('avalanche_winter')) {
      factors.push(f('snow', { ru: 'Снег на лавиноопасном маршруте', kk: 'Көшкін қаупі бар маршруттағы қар', en: 'Snow on avalanche-prone route' }, 12, 12,
        { ru: 'Сейчас идёт снег, а маршрут проходит рядом с лавиноопасными склонами. Проверьте лавинные предупреждения и не выходите на склоны вне трасс.', kk: 'Қазір қар жауып тұр, ал маршрут көшкін қаупі бар беткейлер жанынан өтеді. Көшкін ескертулерін тексеріңіз.', en: 'It is snowing and the route passes avalanche-prone slopes. Check avalanche warnings and stay off ungroomed slopes.' }));
    }
  } else {
    factors.push(f('weather', { ru: 'Погода не загружена', kk: 'Ауа райы жүктелмеген', en: 'Weather not loaded' }, 10, 30,
      { ru: 'Нет данных о погоде — добавлены баллы неопределённости. Загрузите прогноз перед выходом.', kk: 'Ауа райы деректері жоқ — белгісіздік ұпайлары қосылды. Шығар алдында болжамды жүктеңіз.', en: 'No weather data — uncertainty points added. Load the forecast before going.' }));
  }

  // 8. Сезонные опасности маршрута
  if (winterish && r.hazards.includes('avalanche_winter')) {
    factors.push(f('season', { ru: 'Сезон лавин', kk: 'Көшкін маусымы', en: 'Avalanche season' }, 10, 10,
      { ru: 'Холодный сезон: на этом маршруте есть лавиноопасные участки. Нужны знания и снаряжение (датчик, щуп, лопата) или отказ от выхода.', kk: 'Суық маусым: бұл маршрутта көшкін қаупі бар учаскелер бар. Білім мен жабдық (датчик, зонд, күрек) керек немесе шығудан бас тарту.', en: 'Cold season: this route has avalanche terrain. It needs training and gear (transceiver, probe, shovel) — or do not go.' }));
  }
  if (!winterish && r.hazards.includes('river')) {
    factors.push(f('river', { ru: 'Переправы', kk: 'Өзеннен өту', en: 'River crossings' }, 5, 5,
      { ru: 'Тёплый сезон: горные реки от таяния снега обычно полноводнее во второй половине дня. Не переходите бурный поток.', kk: 'Жылы маусым: таулы өзендер қар еруінен әдетте түстен кейін толады. Ағыны қатты судан өтпеңіз.', en: 'Warm season: snow-melt rivers usually run higher in the afternoon. Do not cross fast water.' }));
  }

  const score = Math.min(100, Math.round(factors.reduce((s, x) => s + x.points, 0)));
  const level: RiskLevel = score < 25 ? 'low' : score < 45 ? 'moderate' : score < 65 ? 'high' : 'extreme';
  return { score, level, factors, weatherUsed: Boolean(i.weather) };
}

export const LEVEL_COLORS: Record<RiskLevel, string> = { low: '#2dd4bf', moderate: '#facc15', high: '#fb923c', extreme: '#ef4444' };
