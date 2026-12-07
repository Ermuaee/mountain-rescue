import data from './routes-data.json';
import type { Lang } from './i18n';

export type Route = {
  id?: string;
  slug: string;
  name_ru: string; name_kk: string; name_en: string;
  description_ru?: string | null; description_kk?: string | null; description_en?: string | null;
  difficulty: number;
  max_elevation_m: number | null;
  length_km: number | null;
  elevation_gain_m: number | null;
  duration_h: number | null;
  lat: number; lng: number;
  path: [number, number][];
  hazards: string[];
  /** Настоящий трек из OpenStreetMap (отрезки линий), если найден */
  track?: [number, number][][];
  osm?: { id: number; name: string; km: number };
  is_demo: boolean;
  is_published?: boolean;
};

/** Встроенные демонстрационные маршруты (используются, если Supabase не настроен или недоступен). */
export const DEMO_ROUTES: Route[] = (data as Omit<Route, 'is_demo'>[]).map((r) => ({ ...r, is_demo: true, is_published: true }));

export const routeName = (r: Route, lang: Lang) => r[`name_${lang}`] || r.name_ru;
export const routeDesc = (r: Route, lang: Lang) => r[`description_${lang}`] || r.description_ru || '';

export const HAZARD_LABELS: Record<string, { ru: string; kk: string; en: string }> = {
  weather: { ru: 'резкая смена погоды', kk: 'ауа райының күрт өзгеруі', en: 'sudden weather change' },
  altitude: { ru: 'высота > 2500 м', kk: 'биіктік > 2500 м', en: 'altitude > 2,500 m' },
  avalanche_winter: { ru: 'лавины (зима/весна)', kk: 'қар көшкіні (қыс/көктем)', en: 'avalanches (winter/spring)' },
  river: { ru: 'переправы через реки', kk: 'өзеннен өту', en: 'river crossings' },
  steep: { ru: 'крутые участки', kk: 'тік учаскелер', en: 'steep sections' },
  crowds: { ru: 'много людей', kk: 'адам көп', en: 'crowds' },
  mud: { ru: 'грязь после дождя', kk: 'жаңбырдан кейінгі балшық', en: 'mud after rain' },
  slippery: { ru: 'скользкие камни', kk: 'тайғақ тастар', en: 'slippery rocks' },
  cold: { ru: 'холод и ветер', kk: 'суық пен жел', en: 'cold and wind' },
  rockfall: { ru: 'камнепады', kk: 'тас құлау', en: 'rockfall' },
};

export const ALMATY_CITY = { lat: 43.238, lng: 76.945 };
