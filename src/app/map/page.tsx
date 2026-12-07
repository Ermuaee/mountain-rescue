'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { RouteFacts } from '@/components/RouteFacts';
import { PhotoFigure } from '@/components/PhotoFigure';
import { ROUTE_PHOTO } from '@/lib/photos';
import { Button, Card, DataBadge, Page } from '@/components/ui';
import { useRoutes } from '@/components/useRoutes';
import { routeDesc, routeName } from '@/lib/routes';
import { fetchWeather, weatherLabel, type WeatherData } from '@/lib/weather';
import { saveTrip } from '@/lib/store';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false, loading: () => <div className="h-[60vh] animate-pulse rounded-panel bg-white/5" /> });

function SunsetLine({ sunset, hours }: { sunset?: string; hours: number | null }) {
  const { lang } = useApp();
  if (!sunset) return null;
  // Время Open-Meteo дано в часовом поясе Алматы (UTC+5)
  const sunsetMs = new Date(`${sunset}:00+05:00`).getTime();
  const left = sunsetMs - Date.now();
  const L = (ru: string, kk: string, en: string) => ({ ru, kk, en }[lang]);
  if (left <= 0) return <p className="mt-2 font-semibold text-orange-300">{L('Солнце уже село — выходить на маршрут сегодня поздно.', 'Күн батып кетті — бүгін маршрутқа шығу кеш.', 'The sun has set — it is too late to start today.')}</p>;
  const h = Math.floor(left / 3600_000), m = Math.floor((left % 3600_000) / 60_000);
  const tooLate = hours != null && left / 3600_000 < hours;
  return (
    <p className={`mt-2 ${tooLate ? 'font-semibold text-orange-300' : 'text-graphite-300'}`}>
      {L('Закат', 'Күн бату', 'Sunset')} {sunset.slice(11)} · {L('осталось', 'қалды', 'left')} {h} {L('ч', 'сағ', 'h')} {m} {L('мин', 'мин', 'min')}
      {tooLate && ` — ${L('вы не успеете пройти маршрут до темноты', 'маршрутты қараңғыға дейін өтіп үлгермейсіз', 'you will not finish the route before dark')}`}
    </p>
  );
}

export default function MapPage() {
  const { t, lang, profile, toast } = useApp();
  const { routes, source } = useRoutes();
  const [selected, setSelected] = useState<string | null>(null);
  const [w, setW] = useState<{ data: WeatherData; cached: boolean } | null>(null);
  const [wErr, setWErr] = useState<string | null>(null);
  const r = routes.find((x) => x.slug === selected) ?? null;

  useEffect(() => {
    if (!r) return;
    setW(null); setWErr(null);
    fetchWeather(r.lat, r.lng).then(setW).catch((e) => setWErr(String(e.message || e)));
  }, [r]);

  const add = async () => {
    if (!r) return;
    if (!profile) { toast(t('common.loginRequired')); return; }
    try { await saveTrip({ route_slug: r.slug, planned_date: null, risk_score: null, risk_level: null, notes: null }); toast(t('plan.added')); }
    catch (e) { toast(`${t('common.error')}: ${e instanceof Error ? e.message : e}`); }
  };

  return (
    <Page title={t('nav.map')} badge={<DataBadge kind="demo" />}
      subtitle={{ ru: 'Сплошные линии — настоящие треки из OpenStreetMap, пунктир — схематичные линии там, где трека нет. Высоты, сложность и время — ориентировочные оценки, это не навигация.', kk: 'Тұтас сызықтар — OpenStreetMap-тан алынған нақты тректер, үзік сызық — трек жоқ жердегі сызбалық сызықтар. Биіктік, күрделілік және уақыт — шамамен алынған бағалар, бұл навигация емес.', en: 'Solid lines are real OpenStreetMap tracks; dashed lines are schematic where no track exists. Elevations, difficulty and time are approximate estimates, not navigation.' }[lang]}>
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-panel ring-1 ring-white/10">
          <MapView routes={routes} selected={selected} onSelect={setSelected} names={(x) => routeName(x, lang)} />
        </div>
        <div className="space-y-3">
          {!r && (
            <Card>
              <p className="mb-3 text-sm text-graphite-300">{source === 'db' ? 'Supabase' : 'Built-in'} · {routes.length}</p>
              <ul className="space-y-1">
                {routes.map((x) => (
                  <li key={x.slug}>
                    <button onClick={() => setSelected(x.slug)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10">
                      <span>{routeName(x, lang)}</span><span className="text-graphite-500">{x.difficulty}/5</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {r && (
            <Card>
              <button onClick={() => setSelected(null)} className="mb-3 text-xs text-glacier-300 hover:underline">← {t('nav.map')}</button>
              {ROUTE_PHOTO[r.slug] && <PhotoFigure photo={ROUTE_PHOTO[r.slug]} width={960} showCaption={false} className="-mx-5 mb-4 h-44 sm:-mx-6" />}
              <h2 className="font-display text-xl font-bold">{routeName(r, lang)}</h2>
              <p className="mb-3 mt-1 text-sm text-graphite-300">{routeDesc(r, lang)}</p>
              <RouteFacts r={r} />
              <div className="mt-4 rounded-lg bg-white/5 p-3 text-sm">
                {wErr && <p className="text-red-300">{t('common.error')}: {wErr}</p>}
                {!w && !wErr && <p className="text-graphite-300">{t('common.loading')}</p>}
                {w && (
                  <>
                    <div className="mb-1 flex items-center gap-2"><DataBadge kind={w.cached ? 'cached' : 'real'} /></div>
                    <p className="text-lg font-semibold">{Math.round(w.data.current.temperature_2m)}°C · {weatherLabel(w.data.current.weather_code, lang)}</p>
                    <p className="text-graphite-300">{t('weather.wind')}: {Math.round(w.data.current.wind_speed_10m)} km/h · {t('weather.gusts')}: {Math.round(w.data.current.wind_gusts_10m)} km/h</p>
                    <SunsetLine sunset={w.data.daily.sunset?.[0]} hours={r.duration_h} />
                  </>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/risk?route=${r.slug}`} className="rounded-lg bg-glacier-400 px-4 py-2.5 text-sm font-semibold text-forest-950">{t('risk.calc')}</Link>
                <Link href={`/weather?route=${r.slug}`} className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15">{t('nav.weather')}</Link>
                <Button variant="ghost" onClick={add}>{t('plan.add')}</Button>
                <Link href="/return" className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold">{t('nav.return')}</Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}
