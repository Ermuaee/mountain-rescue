'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/components/AppProvider';
import { RiskView } from '@/components/RiskView';
import { RouteFacts } from '@/components/RouteFacts';
import { PhotoFigure } from '@/components/PhotoFigure';
import { ROUTE_PHOTO } from '@/lib/photos';
import { Button, Card, DataBadge, Field, Page, inputCls } from '@/components/ui';
import { useRoutes } from '@/components/useRoutes';
import { assessRisk, EQUIPMENT, type Equipment, type RiskResult } from '@/lib/risk';
import { routeName } from '@/lib/routes';
import { fetchWeather, type WeatherData } from '@/lib/weather';
import { saveRisk, saveTrip } from '@/lib/store';
import { POINTS } from '@/lib/gamification';

const EXP = [
  { ru: 'Нет опыта', kk: 'Тәжірибе жоқ', en: 'None' },
  { ru: 'Несколько простых походов', kk: 'Бірнеше қарапайым жорық', en: 'A few easy hikes' },
  { ru: 'Хожу регулярно', kk: 'Тұрақты барамын', en: 'Hike regularly' },
  { ru: 'Опытный (высокогорье)', kk: 'Тәжірибелі (биік тау)', en: 'Experienced (alpine)' },
];

function RiskInner() {
  const { t, lang, profile, reward, toast } = useApp();
  const params = useSearchParams();
  const { routes } = useRoutes();
  const [slug, setSlug] = useState(params.get('route') || 'medeu');
  const [experience, setExp] = useState<0 | 1 | 2 | 3>(0);
  const [fitness, setFit] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [equipment, setEq] = useState<Equipment[]>(['water']);
  const [groupSize, setGroup] = useState(2);
  const [startHour, setStart] = useState(9);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [told, setTold] = useState(false);
  const [weather, setWeather] = useState<{ data: WeatherData; cached: boolean } | null>(null);
  const [wErr, setWErr] = useState<string | null>(null);
  const [result, setResult] = useState<RiskResult | null>(null);

  useEffect(() => { if (profile) { setExp(profile.experience as 0 | 1 | 2 | 3); setFit(profile.fitness as 1 | 2 | 3 | 4 | 5); } }, [profile]);

  const route = routes.find((r) => r.slug === slug) ?? routes[0];

  useEffect(() => {
    if (!route) return;
    setWeather(null); setWErr(null); setResult(null);
    fetchWeather(route.lat, route.lng).then(setWeather).catch((e) => setWErr(String(e.message || e)));
  }, [route]);

  const calc = async () => {
    const r = assessRisk({ route, experience, fitness, equipment, groupSize, startHour, date, toldSomeone: told, weather: weather?.data ?? null });
    setResult(r);
    if (profile) {
      try {
        await saveRisk({ route_slug: route.slug, score: r.score, level: r.level, factors: r.factors.map((f) => ({ id: f.id, points: f.points, max: f.max })), weather_snapshot: weather ? { ...weather.data.current, cached: weather.cached } : null });
        await reward(POINTS.risk, 'risk_aware');
      } catch (e) { console.error(e); }
    }
  };

  const toggle = (e: Equipment) => setEq((x) => (x.includes(e) ? x.filter((y) => y !== e) : [...x, e]));

  const addTrip = async () => {
    if (!profile || !result) { toast(t('common.loginRequired')); return; }
    try { await saveTrip({ route_slug: route.slug, planned_date: date, risk_score: result.score, risk_level: result.level, notes: null }); toast(t('plan.added')); }
    catch (e) { toast(`${t('common.error')}: ${e instanceof Error ? e.message : e}`); }
  };

  if (!route) return null;
  return (
    <Page title={t('risk.title')} subtitle={t('risk.method')}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="space-y-4">
            <Field label={t('common.route')}>
              <select className={inputCls} value={slug} onChange={(e) => setSlug(e.target.value)}>
                {routes.map((r) => <option key={r.slug} value={r.slug}>{routeName(r, lang)}</option>)}
              </select>
            </Field>
            {ROUTE_PHOTO[route.slug] && <PhotoFigure key={route.slug} photo={ROUTE_PHOTO[route.slug]} width={960} className="h-36 rounded-lg" />}
            <RouteFacts r={route} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t('risk.experience')}>
                <select className={inputCls} value={experience} onChange={(e) => setExp(Number(e.target.value) as 0 | 1 | 2 | 3)}>
                  {EXP.map((x, i) => <option key={i} value={i}>{x[lang]}</option>)}
                </select>
              </Field>
              <Field label={t('risk.fitness')}>
                <input type="range" min={1} max={5} value={fitness} onChange={(e) => setFit(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="w-full accent-glacier-400" />
                <span className="text-xs text-graphite-300">{fitness}/5</span>
              </Field>
              <Field label={t('risk.group')}><input type="number" min={1} max={30} className={inputCls} value={groupSize} onChange={(e) => setGroup(Math.max(1, Math.min(30, Number(e.target.value) || 1)))} /></Field>
              <Field label={t('risk.start')}>
                <select className={inputCls} value={startHour} onChange={(e) => setStart(Number(e.target.value))}>
                  {Array.from({ length: 17 }, (_, i) => i + 5).map((h) => <option key={h} value={h}>{h}:00</option>)}
                </select>
              </Field>
              <Field label={t('risk.date')}><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={told} onChange={(e) => setTold(e.target.checked)} className="h-4 w-4 accent-glacier-400" />{t('risk.told')}</label>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm text-graphite-300">{t('risk.equipment')}</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(Object.keys(EQUIPMENT) as Equipment[]).map((e) => (
                  <label key={e} className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
                    <input type="checkbox" checked={equipment.includes(e)} onChange={() => toggle(e)} className="h-4 w-4 accent-glacier-400" />{EQUIPMENT[e][lang]}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {weather ? <DataBadge kind={weather.cached ? 'cached' : 'real'} /> : wErr ? <span className="text-red-300">{t('common.error')}: {wErr}</span> : <span className="text-graphite-300">{t('common.loading')}</span>}
              <span className="text-graphite-500">{t('weather.source')}</span>
            </div>
            <Button onClick={calc} className="w-full">{t('risk.calc')}</Button>
          </div>
        </Card>
        <Card>
          {result ? (
            <>
              <RiskView result={result} />
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="ghost" onClick={addTrip}>{t('plan.add')}</Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-graphite-300">{t('risk.method')}</p>
          )}
        </Card>
      </div>
    </Page>
  );
}

export default function RiskPage() {
  return <Suspense><RiskInner /></Suspense>;
}
