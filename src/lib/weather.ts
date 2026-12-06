import type { Lang } from './i18n';

export type WeatherData = {
  lat: number;
  lng: number;
  elevation: number | null;
  fetchedAt: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
  };
  hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[]; wind_speed_10m: number[]; weather_code: number[] };
  daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_sum: number[]; uv_index_max: number[]; sunrise: string[]; sunset: string[]; weather_code: number[] };
};

export const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

export function buildOpenMeteoUrl(lat: number, lng: number) {
  const p = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lng.toFixed(4),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m',
    hourly: 'temperature_2m,precipitation_probability,wind_speed_10m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max,sunrise,sunset,weather_code',
    timezone: 'Asia/Almaty',
    forecast_days: '7',
    wind_speed_unit: 'kmh',
  });
  return `${OPEN_METEO_URL}?${p.toString()}`;
}

/** Расшифровка WMO weather codes (таблица из документации Open-Meteo). */
export function weatherLabel(code: number, lang: Lang): string {
  const t = (ru: string, kk: string, en: string) => ({ ru, kk, en }[lang]);
  if (code === 0) return t('Ясно', 'Ашық', 'Clear');
  if (code <= 2) return t('Переменная облачность', 'Ауыспалы бұлтты', 'Partly cloudy');
  if (code === 3) return t('Пасмурно', 'Бұлтты', 'Overcast');
  if (code === 45 || code === 48) return t('Туман', 'Тұман', 'Fog');
  if (code >= 51 && code <= 57) return t('Морось', 'Себезгі', 'Drizzle');
  if (code >= 61 && code <= 67) return t('Дождь', 'Жаңбыр', 'Rain');
  if (code >= 71 && code <= 77) return t('Снег', 'Қар', 'Snow');
  if (code >= 80 && code <= 82) return t('Ливень', 'Нөсер', 'Showers');
  if (code === 85 || code === 86) return t('Снегопад', 'Қар жауу', 'Snow showers');
  if (code >= 95) return t('Гроза', 'Найзағай', 'Thunderstorm');
  return t('Нет данных', 'Дерек жоқ', 'Unknown');
}

export const isThunder = (code: number) => code >= 95;
export const isSnow = (code: number) => (code >= 71 && code <= 77) || code === 85 || code === 86;

/** Максимум по ближайшим N часам начиная с текущего часа. */
export function nextHoursMax(w: WeatherData, key: 'precipitation_probability' | 'wind_speed_10m', hours = 12) {
  const nowIdx = Math.max(0, w.hourly.time.findIndex((t) => t >= w.current.time.slice(0, 13)));
  const slice = w.hourly[key].slice(nowIdx, nowIdx + hours).filter((v) => typeof v === 'number');
  return slice.length ? Math.max(...slice) : 0;
}

export function hasThunderAhead(w: WeatherData, hours = 12) {
  const nowIdx = Math.max(0, w.hourly.time.findIndex((t) => t >= w.current.time.slice(0, 13)));
  return w.hourly.weather_code.slice(nowIdx, nowIdx + hours).some(isThunder);
}

const CACHE_PREFIX = 'mra_weather_';

/** Клиентская загрузка через наш API с офлайн-кэшем в localStorage. */
export async function fetchWeather(lat: number, lng: number): Promise<{ data: WeatherData; cached: boolean }> {
  const key = `${CACHE_PREFIX}${lat.toFixed(2)}_${lng.toFixed(2)}`;
  try {
    const res = await fetch(`/api/weather?lat=${lat}&lng=${lng}`);
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`);
    const data = (await res.json()) as WeatherData;
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* квота */ }
    return { data, cached: false };
  } catch (e) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return { data: JSON.parse(raw) as WeatherData, cached: true };
    } catch { /* недоступно */ }
    throw e;
  }
}
