import type { Tri } from './i18n';

export const POINTS = { risk: 10, planner: 10, sosReady: 15, weather: 5, simPerAnswer: 20, simPerfectBonus: 50 } as const;

export const LEVELS: { min: number; name: Tri }[] = [
  { min: 0, name: { ru: 'Новичок', kk: 'Бастаушы', en: 'Beginner' } },
  { min: 100, name: { ru: 'Путник', kk: 'Жолаушы', en: 'Walker' } },
  { min: 250, name: { ru: 'Турист', kk: 'Турист', en: 'Hiker' } },
  { min: 500, name: { ru: 'Знаток гор', kk: 'Тау білгірі', en: 'Mountain-wise' } },
  { min: 900, name: { ru: 'Наставник безопасности', kk: 'Қауіпсіздік тәлімгері', en: 'Safety mentor' } },
];

export function levelFor(points: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => { if (points >= l.min) idx = i; });
  const next = LEVELS[idx + 1];
  return { index: idx + 1, name: LEVELS[idx].name, next: next?.min ?? null, progress: next ? (points - LEVELS[idx].min) / (next.min - LEVELS[idx].min) : 1 };
}

export const ACHIEVEMENTS: Record<string, { icon: string; title: Tri; desc: Tri }> = {
  first_steps: { icon: '🥾', title: { ru: 'Первые шаги', kk: 'Алғашқы қадамдар', en: 'First steps' }, desc: { ru: 'Вход на платформу', kk: 'Платформаға кіру', en: 'Signed in' } },
  risk_aware: { icon: '📊', title: { ru: 'Оценил риск', kk: 'Тәуекелді бағалады', en: 'Risk aware' }, desc: { ru: 'Первая оценка риска', kk: 'Алғашқы тәуекел бағасы', en: 'First risk assessment' } },
  planner: { icon: '🧭', title: { ru: 'Планировщик', kk: 'Жоспарлаушы', en: 'Planner' }, desc: { ru: 'Подобрал маршрут', kk: 'Маршрут таңдады', en: 'Planned a route' } },
  weather_watcher: { icon: '⛅', title: { ru: 'Следит за погодой', kk: 'Ауа райын бақылайды', en: 'Weather watcher' }, desc: { ru: 'Проверил прогноз', kk: 'Болжамды тексерді', en: 'Checked a forecast' } },
  sos_ready: { icon: '🆘', title: { ru: 'Готов к SOS', kk: 'SOS-қа дайын', en: 'SOS ready' }, desc: { ru: 'Подготовил сообщение с координатами', kk: 'Координаталы хабар дайындады', en: 'Prepared a coordinates message' } },
  sim_first: { icon: '🎮', title: { ru: 'Первая симуляция', kk: 'Алғашқы симуляция', en: 'First simulation' }, desc: { ru: 'Прошёл симулятор', kk: 'Симулятордан өтті', en: 'Completed the simulator' } },
  sim_perfect: { icon: '🏔️', title: { ru: 'Без ошибок', kk: 'Қатесіз', en: 'Flawless' }, desc: { ru: 'Все решения верные', kk: 'Барлық шешім дұрыс', en: 'All decisions correct' } },
  sim_three: { icon: '🎖️', title: { ru: 'Тренировка ×3', kk: 'Жаттығу ×3', en: 'Training ×3' }, desc: { ru: 'Три прохождения симулятора', kk: 'Симулятор үш рет', en: 'Three simulator runs' } },
};

/** Условие получения учебного сертификата: хотя бы один результат симулятора ≥ 80%. */
export const CERT_THRESHOLD = 0.8;
