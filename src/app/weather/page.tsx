'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/components/AppProvider';
import { Button, Card, DataBadge, ErrorBox, Page, inputCls } from '@/components/ui';
import { useRoutes } from '@/components/useRoutes';
import { ALMATY_CITY, routeName } from '@/lib/routes';
import { fetchWeather, weatherLabel, type WeatherData } from '@/lib/weather';
import { POINTS } from '@/lib/gamification';

function WeatherInner() {
  const { t, lang, reward } = useApp();
  const params = useSearchParams();
  const { routes } = useRoutes();
  const [place, setPlace] = useState<string>(params.get('route') || 'city');
  const [res, setRes] = useState<{ data: WeatherData; cached: boolean } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const coords = place === 'city' ? ALMATY_CITY : routes.find((r) => r.slug === place) ?? ALMATY_CITY;

  const load = useCallback(async () => {
    setLoading(true); setErr(null);
    try { const r = await fetchWeather(coords.lat, coords.lng); setRes(r); if (!r.cached) reward(POINTS.weather, 'weather_watcher'); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); setRes(null); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords.lat, coords.lng]);

  useEffect(() => { load(); }, [load]);

  const d = res?.data;
  const nowIdx = d ? Math.max(0, d.hourly.time.findIndex((x) => x >= d.current.time.slice(0, 13))) : 0;
  const chart = d ? d.hourly.time.slice(nowIdx, nowIdx + 24).map((time, i) => ({
    time: time.slice(11, 16),
    temp: d.hourly.temperature_2m[nowIdx + i],
    precip: d.hourly.precipitation_probability[nowIdx + i],
    wind: d.hourly.wind_speed_10m[nowIdx + i],
  })) : [];

  const stat = (label: string, value: string) => (
    <div className="rounded-xl bg-white/5 p-3"><div className="text-xs text-graphite-300">{label}</div><div className="text-lg font-semibold">{value}</div></div>
  );

  return (
    <Page title={t('weather.title')} subtitle={t('weather.note')} badge={res && <DataBadge kind={res.cached ? 'cached' : 'real'} />}>
      <Card className="mb-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-[240px] flex-1 text-sm">
            <span className="mb-1 block text-graphite-300">{t('weather.place')}</span>
            <select className={inputCls} value={place} onChange={(e) => setPlace(e.target.value)}>
              <option value="city">Алматы / Almaty</option>
              {routes.map((r) => <option key={r.slug} value={r.slug}>{routeName(r, lang)}</option>)}
            </select>
          </label>
          <Button onClick={load} disabled={loading}>{loading ? t('common.loading') : '↻'}</Button>
        </div>
        <p className="mt-3 text-xs text-graphite-500">{t('weather.source')}{d && ` · ${t('weather.updated')}: ${new Date(d.fetchedAt).toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU')} · ${d.elevation ?? '—'} m (grid)`}</p>
      </Card>

      {err && <ErrorBox>{t('common.error')}: {err}</ErrorBox>}

      {d && (
        <div className="space-y-4">
          <Card>
            <p className="text-2xl font-bold">{weatherLabel(d.current.weather_code, lang)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {stat(t('weather.temp'), `${Math.round(d.current.temperature_2m)}°C`)}
              {stat(t('weather.feels'), `${Math.round(d.current.apparent_temperature)}°C`)}
              {stat(t('weather.wind'), `${Math.round(d.current.wind_speed_10m)} km/h`)}
              {stat(t('weather.gusts'), `${Math.round(d.current.wind_gusts_10m)} km/h`)}
              {stat(t('weather.humidity'), `${d.current.relative_humidity_2m}%`)}
              {stat(t('weather.uv'), `${d.daily.uv_index_max[0] ?? '—'}`)}
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 font-display font-bold">{t('weather.next24')}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart}>
                  <CartesianGrid stroke="#ffffff14" />
                  <XAxis dataKey="time" stroke="#b5bcc1" fontSize={12} />
                  <YAxis yAxisId="l" stroke="#b5bcc1" fontSize={12} />
                  <YAxis yAxisId="r" orientation="right" stroke="#b5bcc1" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: '#1b1f22', border: '1px solid #ffffff22' }} />
                  <Legend />
                  <Line yAxisId="l" type="monotone" dataKey="temp" name={`${t('weather.temp')} °C`} stroke="#2dd4bf" dot={false} strokeWidth={2} />
                  <Line yAxisId="l" type="monotone" dataKey="wind" name={`${t('weather.wind')} km/h`} stroke="#facc15" dot={false} />
                  <Line yAxisId="r" type="monotone" dataKey="precip" name={`${t('weather.precip')} %`} stroke="#60a5fa" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 font-display font-bold">{t('weather.days')}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {d.daily.time.map((day, i) => (
                    <tr key={day} className="border-t border-white/5">
                      <td className="py-2 pr-3">{new Date(day).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })}</td>
                      <td className="pr-3">{weatherLabel(d.daily.weather_code[i], lang)}</td>
                      <td className="pr-3">{Math.round(d.daily.temperature_2m_min[i])}° / {Math.round(d.daily.temperature_2m_max[i])}°</td>
                      <td className="pr-3">💧 {d.daily.precipitation_sum[i]} mm</td>
                      <td className="text-graphite-300">🌅 {d.daily.sunrise[i]?.slice(11)} · 🌇 {d.daily.sunset[i]?.slice(11)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </Page>
  );
}

export default function WeatherPage() {
  return <Suspense><WeatherInner /></Suspense>;
}
