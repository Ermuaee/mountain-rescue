'use client';
import { useEffect, useState } from 'react';
import type { Tri } from '@/lib/i18n';
import { fetchWeather, weatherLabel } from '@/lib/weather';
import { useApp } from './AppProvider';

/** Профиль высот «город → Медеу → Шымбулак → перевал Талгар» с живой температурой в каждой точке. */
type Stop = { name: Tri; elev: number; x: number; lat: number; lng: number };
const STOPS: Stop[] = [
  { name: { ru: 'Алматы', kk: 'Алматы', en: 'Almaty' }, elev: 850, x: 60, lat: 43.238, lng: 76.945 },
  { name: { ru: 'Медеу', kk: 'Медеу', en: 'Medeu' }, elev: 1690, x: 420, lat: 43.1577, lng: 77.0586 },
  { name: { ru: 'Шымбулак', kk: 'Шымбұлақ', en: 'Shymbulak' }, elev: 2260, x: 720, lat: 43.1286, lng: 77.0811 },
  { name: { ru: 'Перевал Талгар', kk: 'Талғар асуы', en: 'Talgar pass' }, elev: 3160, x: 1060, lat: 43.101, lng: 77.093 },
];
const Y = (e: number) => 330 - ((e - 700) / 2600) * 290;

// Гребень: опорные точки маршрута + промежуточные «зубцы»
const RIDGE: [number, number][] = [
  [0, Y(800)], [60, Y(850)], [150, Y(980)], [230, Y(1150)], [290, Y(1320)], [350, Y(1480)], [420, Y(1690)],
  [480, Y(1760)], [540, Y(1940)], [600, Y(2050)], [650, Y(2180)], [720, Y(2260)], [780, Y(2420)],
  [840, Y(2560)], [880, Y(2480)], [930, Y(2780)], [990, Y(2950)], [1020, Y(2890)], [1060, Y(3160)],
  [1110, Y(3020)], [1150, Y(3260)], [1200, Y(3100)],
];
const ridgePath = RIDGE.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`).join(' ');

export function ElevationProfile() {
  const { lang } = useApp();
  const [temps, setTemps] = useState<({ t: number; code: number } | null)[]>(STOPS.map(() => null));
  const [state, setState] = useState<'loading' | 'real' | 'cached' | 'error'>('loading');

  useEffect(() => {
    let alive = true;
    Promise.allSettled(STOPS.map((s) => fetchWeather(s.lat, s.lng))).then((res) => {
      if (!alive) return;
      setTemps(res.map((r) => (r.status === 'fulfilled' ? { t: r.value.data.current.temperature_2m, code: r.value.data.current.weather_code } : null)));
      const ok = res.filter((r) => r.status === 'fulfilled') as PromiseFulfilledResult<Awaited<ReturnType<typeof fetchWeather>>>[];
      setState(!ok.length ? 'error' : ok.some((r) => r.value.cached) ? 'cached' : 'real');
    });
    return () => { alive = false; };
  }, []);

  const caption: Record<typeof state, Tri> = {
    loading: { ru: 'Загружаем погоду в каждой точке…', kk: 'Әр нүктедегі ауа райы жүктелуде…', en: 'Loading weather at each point…' },
    real: { ru: 'Температура сейчас — Open-Meteo. Высоты ориентировочные.', kk: 'Қазіргі температура — Open-Meteo. Биіктіктер шамамен.', en: 'Current temperature from Open-Meteo. Elevations are approximate.' },
    cached: { ru: 'Показаны сохранённые данные о погоде — могут быть устаревшими.', kk: 'Сақталған ауа райы деректері — ескірген болуы мүмкін.', en: 'Showing saved weather — may be outdated.' },
    error: { ru: 'Погода сейчас недоступна. Высоты ориентировочные.', kk: 'Ауа райы қазір қолжетімсіз. Биіктіктер шамамен.', en: 'Weather unavailable right now. Elevations are approximate.' },
  };

  return (
    <figure className="relative">
      <div className="overflow-x-auto">
        <svg viewBox="0 0 1200 360" className="h-auto min-w-[720px] w-full" role="img" aria-label="Elevation profile Almaty – Talgar pass">
          <defs>
            <linearGradient id="slope" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a4a3a" />
              <stop offset="1" stopColor="#06140f" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Горизонтали высот */}
          {[1000, 1500, 2000, 2500, 3000].map((e) => (
            <g key={e}>
              <line x1="0" x2="1200" y1={Y(e)} y2={Y(e)} stroke="#3dd6c3" strokeOpacity=".09" strokeDasharray="2 6" />
              <text x="1196" y={Y(e) - 5} textAnchor="end" fontSize="11" fill="#6d777e">{e} m</text>
            </g>
          ))}
          {/* Снеговая шапка выше ~2800 м */}
          <path d={`${ridgePath} L1200 360 L0 360 Z`} fill="url(#slope)" />
          <path d={ridgePath} fill="none" stroke="#3dd6c3" strokeWidth="2.5" strokeLinejoin="round" strokeDasharray="2400" className="animate-draw" />
          {STOPS.map((s, i) => {
            const y = Y(s.elev);
            const tmp = temps[i];
            const above = i < 2;
            return (
              <g key={s.x}>
                <line x1={s.x} x2={s.x} y1={y} y2={above ? y - 70 : y + 70} stroke="#f3f6f5" strokeOpacity=".35" />
                <circle cx={s.x} cy={y} r="6" fill="#06140f" stroke="#f3f6f5" strokeWidth="2" />
                <g transform={`translate(${i === STOPS.length - 1 ? s.x - 170 : s.x + 10} ${above ? y - 74 : y + 62})`}>
                  <text fontSize="15" fontWeight="600" fill="#f3f6f5">{s.name[lang]}</text>
                  <text y="20" fontSize="12" fill="#aeb8bd">≈ {s.elev} m</text>
                  <text x="0" y={above ? -22 : 46} fontSize="26" fontWeight="700" fill={tmp && tmp.t < 0 ? '#7ee8d8' : '#f3f6f5'} style={{ fontFamily: 'var(--font-display)' }}>
                    {tmp ? `${tmp.t > 0 ? '+' : ''}${Math.round(tmp.t)}°` : state === 'loading' ? '…' : '—'}
                  </text>
                  {tmp && <text x="70" y={above ? -24 : 44} fontSize="12" fill="#aeb8bd">{weatherLabel(tmp.code, lang)}</text>}
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-2 flex items-center gap-2 text-xs text-graphite-500">
        <span className={`h-1.5 w-1.5 rounded-full ${state === 'real' ? 'bg-glacier-400' : state === 'loading' ? 'bg-graphite-500' : 'bg-orange-300'}`} />
        {caption[state][lang]}
      </figcaption>
    </figure>
  );
}
