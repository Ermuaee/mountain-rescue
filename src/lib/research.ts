/**
 * Исследовательский модуль: тест знаний «до/после» симулятора и анкета пользователей.
 * Ответы анонимные (случайный код участника). Хранение: Supabase (если подключена) или localStorage устройства.
 */
import type { Tri } from './i18n';
import { supabase } from './supabase';

export type Q = { id: string; q: Tri; options: Tri[]; correct: number };

const t = (ru: string, kk: string, en: string): Tri => ({ ru, kk, en });

export const QUESTIONS: Q[] = [
  { id: 'storm', q: t('Вы на открытом гребне, начинается гроза. Что делать?', 'Сіз ашық жотадасыз, найзағай басталды. Не істеу керек?', 'You are on an open ridge and a thunderstorm starts. What do you do?'),
    options: [t('Укрыться под одиноким деревом', 'Жалғыз ағаштың астына тығылу', 'Shelter under a lone tree'), t('Быстро уйти с гребня вниз, группе держаться на расстоянии друг от друга', 'Жотадан тез төмен түсу, топ бір-бірінен алшақ болу', 'Quickly get off the ridge, the group spaced apart'), t('Подняться на вершину, она ближе', 'Шыңға көтерілу, ол жақынырақ', 'Climb to the summit, it is closer')], correct: 1 },
  { id: 'temp', q: t('Как меняется температура с высотой в горах?', 'Тауда биіктеген сайын температура қалай өзгереді?', 'How does temperature change with altitude?'),
    options: [t('Не меняется', 'Өзгермейді', 'It does not change'), t('Падает примерно на 0,5–1 °C на каждые 100 м', 'Әр 100 м сайын шамамен 0,5–1 °C төмендейді', 'Drops about 0.5–1 °C per 100 m'), t('Растёт, потому что ближе к солнцу', 'Күнге жақын болғандықтан көтеріледі', 'Rises because it is closer to the sun')], correct: 1 },
  { id: 'number', q: t('Единый номер экстренных служб в Казахстане:', 'Қазақстандағы шұғыл қызметтердің бірыңғай нөмірі:', 'The unified emergency number in Kazakhstan is:'),
    options: [t('911', '911', '911'), t('112', '112', '112'), t('100', '100', '100')], correct: 1 },
  { id: 'lost', q: t('Вы потеряли тропу, темнеет. Что делать?', 'Соқпақты жоғалттыңыз, қараңғыланып келеді. Не істеу керек?', 'You lost the trail and it is getting dark. What do you do?'),
    options: [t('Спускаться напрямик по руслу ручья', 'Бұлақ арнасымен тура түсу', 'Go straight down the stream bed'), t('Разделиться, чтобы быстрее найти тропу', 'Соқпақты тез табу үшін бөліну', 'Split up to find the trail faster'), t('Остановиться, вернуться к последней известной точке или позвонить 112', 'Тоқтап, соңғы белгілі нүктеге оралу немесе 112-ге қоңырау шалу', 'Stop, return to the last known point or call 112')], correct: 2 },
  { id: 'river', q: t('Когда летом горные реки обычно наиболее полноводны?', 'Жазда таулы өзендер әдетте қашан ең толы болады?', 'When are mountain rivers usually highest in summer?'),
    options: [t('Рано утром', 'Таңертең ерте', 'Early morning'), t('Во второй половине дня, из-за таяния снега', 'Түстен кейін, қар еруіне байланысты', 'In the afternoon, due to snow-melt'), t('Уровень не меняется в течение дня', 'Күн бойы деңгейі өзгермейді', 'The level does not change during the day')], correct: 1 },
  { id: 'hypo_signs', q: t('Какие признаки говорят о переохлаждении?', 'Тоңудың белгілері қандай?', 'Which signs point to hypothermia?'),
    options: [t('Сильная дрожь, неловкость, спутанная речь', 'Қатты қалтырау, епсіздік, сөздің шатасуы', 'Strong shivering, clumsiness, slurred speech'), t('Покраснение лица и жажда', 'Беттің қызаруы және шөлдеу', 'A red face and thirst'), t('Чихание и насморк', 'Түшкіру және тұмау', 'Sneezing and a runny nose')], correct: 0 },
  { id: 'hypo_help', q: t('Что можно дать человеку с переохлаждением, если он в сознании?', 'Тоңған адам есінде болса, оған не беруге болады?', 'What can you give a conscious person with hypothermia?'),
    options: [t('Алкоголь для согрева', 'Жылыну үшін алкоголь', 'Alcohol to warm up'), t('Тёплое сладкое питьё', 'Жылы тәтті сусын', 'A warm sweet drink'), t('Холодную воду', 'Суық су', 'Cold water')], correct: 1 },
  { id: 'ankle', q: t('Друг подвернул ногу и почти не может наступать. Что делать?', 'Досыңыз аяғын бұрап алды және баса алмайды дерлік. Не істеу керек?', 'A friend twisted an ankle and can barely stand. What do you do?'),
    options: [t('Пусть «расходится», до парковки недалеко', 'Жүріп кетсін, тұраққа жақын', 'Let him walk it off, the car is not far'), t('Зафиксировать ногу, согреть; если идти не может — звонить 112', 'Аяқты бекітіп, жылыту; жүре алмаса — 112-ге қоңырау', 'Immobilise and keep warm; if he cannot walk, call 112'), t('Оставить его и бежать вниз', 'Оны қалдырып, төмен жүгіру', 'Leave him and run down')], correct: 1 },
  { id: 'altitude', q: t('На высоте 2900 м усиливаются головная боль и тошнота. Что делать?', '2900 м биіктікте бас ауруы мен жүрек айнуы күшейді. Не істеу керек?', 'At 2,900 m your headache and nausea get worse. What do you do?'),
    options: [t('Прекратить подъём и спускаться', 'Көтерілуді тоқтатып, төмен түсу', 'Stop climbing and descend'), t('Выпить таблетку и идти выше', 'Таблетка ішіп, жоғары жүру', 'Take a pill and keep climbing'), t('Переночевать на этой высоте', 'Осы биіктікте түнеу', 'Spend the night at this altitude')], correct: 0 },
  { id: 'tell', q: t('Что обязательно сделать перед выходом в горы?', 'Тауға шығар алдында міндетті түрде не істеу керек?', 'What must you do before heading into the mountains?'),
    options: [t('Ничего, если поход короткий', 'Жорық қысқа болса, ештеңе', 'Nothing if the hike is short'), t('Выложить фото в соцсети', 'Әлеуметтік желіге фото салу', 'Post a photo on social media'), t('Сообщить маршрут и время возвращения близким и в ДЧС (Almaty Hike)', 'Маршрут пен оралу уақытын жақындарға және ТЖД-ға (Almaty Hike) айту', 'Tell family and the emergency department (Almaty Hike) your route and return time')], correct: 2 },
];

export type SurveyQ = { id: string; q: Tri; type: 'choice' | 'scale' | 'text'; options?: Tri[] };
export const SURVEY: SurveyQ[] = [
  { id: 'role', type: 'choice', q: t('Кто вы?', 'Сіз кімсіз?', 'Who are you?'), options: [t('Ученик', 'Оқушы', 'Student'), t('Учитель', 'Мұғалім', 'Teacher'), t('Родитель', 'Ата-ана', 'Parent'), t('Другое', 'Басқа', 'Other')] },
  { id: 'hikes', type: 'choice', q: t('Как часто вы ходите в горы?', 'Тауға қаншалықты жиі барасыз?', 'How often do you go hiking?'), options: [t('Никогда', 'Ешқашан', 'Never'), t('1–2 раза в год', 'Жылына 1–2 рет', '1–2 times a year'), t('Несколько раз в год', 'Жылына бірнеше рет', 'Several times a year'), t('Часто', 'Жиі', 'Often')] },
  { id: 'risk_clear', type: 'scale', q: t('Насколько понятна оценка риска?', 'Тәуекел бағасы қаншалықты түсінікті?', 'How clear is the risk assessment?') },
  { id: 'sim_useful', type: 'scale', q: t('Насколько полезен симулятор?', 'Симулятор қаншалықты пайдалы?', 'How useful is the simulator?') },
  { id: 'ai_useful', type: 'scale', q: t('Насколько полезен AI-помощник?', 'AI-көмекші қаншалықты пайдалы?', 'How useful is the AI assistant?') },
  { id: 'easy', type: 'scale', q: t('Насколько удобно пользоваться сайтом?', 'Сайтты пайдалану қаншалықты ыңғайлы?', 'How easy is the site to use?') },
  { id: 'recommend', type: 'choice', q: t('Посоветуете платформу друзьям?', 'Платформаны достарыңызға ұсынасыз ба?', 'Would you recommend the platform to friends?'), options: [t('Да', 'Иә', 'Yes'), t('Возможно', 'Мүмкін', 'Maybe'), t('Нет', 'Жоқ', 'No')] },
  { id: 'comment', type: 'text', q: t('Что улучшить? (необязательно)', 'Нені жақсарту керек? (міндетті емес)', 'What should we improve? (optional)') },
];

// ---------- Хранение ----------
export type TestRecord = { kind: 'pre' | 'post'; pid: string; score: number; total: number; answers: number[]; lang: string; created_at: string };
export type SurveyRecord = { kind: 'survey'; pid: string; answers: Record<string, string | number>; lang: string; created_at: string };
type Rec = TestRecord | SurveyRecord;

const LS = 'mra_research_v1';
const read = (): Rec[] => { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch { return []; } };
const write = (r: Rec[]) => { try { localStorage.setItem(LS, JSON.stringify(r)); } catch { /* */ } };

export function participantId(): string {
  try {
    let id = localStorage.getItem('mra_pid');
    if (!id) { id = Math.random().toString(36).slice(2, 8).toUpperCase(); localStorage.setItem('mra_pid', id); }
    return id;
  } catch { return 'ANON'; }
}
export function newParticipant() { try { localStorage.removeItem('mra_pid'); localStorage.removeItem('mra_test_done'); } catch { /* */ } return participantId(); }
export function testDone(kind: 'pre' | 'post') { try { return (JSON.parse(localStorage.getItem('mra_test_done') || '{}') as Record<string, boolean>)[kind] === true; } catch { return false; } }
function markDone(kind: 'pre' | 'post') { try { const d = JSON.parse(localStorage.getItem('mra_test_done') || '{}'); d[kind] = true; localStorage.setItem('mra_test_done', JSON.stringify(d)); } catch { /* */ } }

export const storageMode = () => (supabase ? 'cloud' : 'device') as 'cloud' | 'device';

export async function submit(rec: Omit<TestRecord, 'created_at'> | Omit<SurveyRecord, 'created_at'>) {
  const full = { ...rec, created_at: new Date().toISOString() } as Rec;
  write([...read(), full]); // локальная копия всегда
  if (rec.kind !== 'survey') markDone(rec.kind);
  if (supabase) {
    const { error } = await supabase.from('research_responses').insert({
      kind: rec.kind, pid: rec.pid, lang: rec.lang,
      score: 'score' in rec ? rec.score : null, total: 'total' in rec ? rec.total : null,
      answers: rec.answers,
    });
    if (error) throw error;
  }
}

// ---------- Статистика ----------
export type Stats = {
  source: 'cloud' | 'device';
  pre: number; post: number; paired: number; surveys: number;
  avgPre: number | null; avgPost: number | null; avgGain: number | null;
  perQuestion: { id: string; pre: number | null; post: number | null }[];
  scales: { id: string; avg: number | null; n: number }[];
  choices: { id: string; counts: number[] }[];
  comments: string[];
};

function compute(records: Rec[], source: Stats['source']): Stats {
  const tests = records.filter((r): r is TestRecord => r.kind !== 'survey');
  const surveys = records.filter((r): r is SurveyRecord => r.kind === 'survey');
  // последняя попытка каждого участника для каждого типа
  const last = (kind: 'pre' | 'post') => {
    const m = new Map<string, TestRecord>();
    tests.filter((r) => r.kind === kind).forEach((r) => m.set(r.pid, r));
    return m;
  };
  const pre = last('pre'), post = last('post');
  const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
  const pct = (r: TestRecord) => (100 * r.score) / r.total;
  const pairs = [...pre.keys()].filter((k) => post.has(k));
  const perQ = (m: Map<string, TestRecord>, i: number) => {
    const arr = [...m.values()];
    return arr.length ? Math.round((100 * arr.filter((r) => r.answers[i] === QUESTIONS[i].correct).length) / arr.length) : null;
  };
  return {
    source,
    pre: pre.size, post: post.size, paired: pairs.length, surveys: surveys.length,
    avgPre: avg([...pre.values()].map(pct)), avgPost: avg([...post.values()].map(pct)),
    avgGain: avg(pairs.map((k) => pct(post.get(k)!) - pct(pre.get(k)!))),
    perQuestion: QUESTIONS.map((q, i) => ({ id: q.id, pre: perQ(pre, i), post: perQ(post, i) })),
    scales: SURVEY.filter((q) => q.type === 'scale').map((q) => {
      const v = surveys.map((s) => Number(s.answers[q.id])).filter((x) => x >= 1 && x <= 5);
      return { id: q.id, avg: avg(v), n: v.length };
    }),
    choices: SURVEY.filter((q) => q.type === 'choice').map((q) => ({
      id: q.id, counts: (q.options ?? []).map((_, i) => surveys.filter((s) => Number(s.answers[q.id]) === i).length),
    })),
    comments: surveys.map((s) => String(s.answers.comment ?? '').trim()).filter(Boolean).slice(-30),
  };
}

export async function loadStats(): Promise<Stats> {
  if (supabase) {
    const { data, error } = await supabase.rpc('research_export');
    if (!error && Array.isArray(data)) {
      return compute((data as (Rec & { score: number | null; total: number | null })[]).map((r) => ({ ...r })) as Rec[], 'cloud');
    }
  }
  return compute(read(), 'device');
}

export async function exportCSV(): Promise<string> {
  let rows: Rec[] = read();
  if (supabase) { const { data } = await supabase.rpc('research_export'); if (Array.isArray(data)) rows = data as Rec[]; }
  const head = ['created_at', 'kind', 'pid', 'lang', 'score', 'total', ...QUESTIONS.map((q) => `q_${q.id}`), ...SURVEY.map((q) => `s_${q.id}`)];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((r) => {
    const tst = r.kind !== 'survey' ? (r as TestRecord) : null;
    const srv = r.kind === 'survey' ? (r as SurveyRecord) : null;
    return [r.created_at, r.kind, r.pid, r.lang, tst?.score, tst?.total,
      ...QUESTIONS.map((_, i) => (tst ? (tst.answers[i] === QUESTIONS[i].correct ? 1 : 0) : '')),
      ...SURVEY.map((q) => (srv ? srv.answers[q.id] : ''))].map(esc).join(';');
  });
  return '﻿' + [head.join(';'), ...lines].join('\n');
}
