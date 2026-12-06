'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/components/AppProvider';
import { Button, Card, DataBadge, ErrorBox, Field, Page, inputCls } from '@/components/ui';
import { useRoutes } from '@/components/useRoutes';
import { adminStats, clearDemoActivity, deleteRoute, seedDemoActivity, upsertRoute, type AdminStats } from '@/lib/store';
import { LEVEL_COLORS, type RiskLevel } from '@/lib/risk';
import type { Route } from '@/lib/routes';

const empty: Route = { slug: '', name_ru: '', name_kk: '', name_en: '', description_ru: '', description_kk: '', description_en: '', difficulty: 1, max_elevation_m: null, length_km: null, elevation_gain_m: null, duration_h: null, lat: 43.15, lng: 77.0, path: [], hazards: [], is_demo: true, is_published: true };

export default function AdminPage() {
  const { t, lang, profile, loadingProfile, toast } = useApp();
  const { routes, reload, source } = useRoutes();
  const [stats, setStats] = useState<{ stats: AdminStats; source: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [edit, setEdit] = useState<Route | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setStats(await adminStats()); setErr(null); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }, []);
  useEffect(() => { if (profile?.role === 'admin') load(); }, [profile, load]);

  if (loadingProfile) return <Page title={t('nav.admin')}><p>{t('common.loading')}</p></Page>;
  if (profile?.role !== 'admin') {
    return <Page title={t('nav.admin')}><Card><p>403 — {{ ru: 'Доступ только для администраторов.', kk: 'Тек әкімшілерге рұқсат.', en: 'Administrators only.' }[lang]}</p><Link href="/" className="mt-3 inline-block text-glacier-300">← {t('nav.home')}</Link></Card></Page>;
  }

  const act = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); await load(); await reload(); toast('✓'); } catch (e) { toast(`${t('common.error')}: ${e instanceof Error ? e.message : e}`); } finally { setBusy(false); }
  };

  const saveRoute = () => {
    if (!edit) return;
    if (!/^[a-z0-9-]{2,60}$/.test(edit.slug)) { toast('slug: a-z, 0-9, -'); return; }
    if (!edit.name_ru || !edit.name_kk || !edit.name_en) { toast('name_ru / name_kk / name_en'); return; }
    act(async () => { await upsertRoute({ ...edit, path: edit.path.length ? edit.path : [[edit.lat, edit.lng]] }); setEdit(null); });
  };

  const s = stats?.stats;
  const num = (label: string, v: number | null | undefined, demo?: number) => (
    <div className="rounded-xl bg-white/5 p-4"><div className="text-xs text-graphite-300">{label}</div><div className="text-2xl font-bold">{v ?? '—'}</div>{demo != null && <div className="text-xs text-amber-300">demo: {demo}</div>}</div>
  );

  return (
    <Page title={t('nav.admin')} badge={<DataBadge kind={stats?.source === 'db' ? 'real' : 'demo'} />}
      subtitle={{ ru: 'Записи с меткой demo созданы генератором демонстрационных данных и отделены от реальных.', kk: 'demo белгісі бар жазбалар демо деректер генераторымен жасалған және нақты деректерден бөлек.', en: 'Records marked demo come from the demo-data generator and are kept separate from real data.' }[lang]}>
      {err && <ErrorBox>{err}</ErrorBox>}
      {s && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {num('Users', s.users)}
              {num('Trips', s.trips, s.trips_demo)}
              {num('Simulator runs', s.sims, s.sims_demo)}
              {num('Avg sim %', s.avg_sim_pct)}
              {num('Risk checks', s.risk_checks)}
              {num('Routes', routes.length)}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="ghost" disabled={busy} onClick={() => act(() => seedDemoActivity(12))}>+ {t('common.demo')} ×12</Button>
              <Button variant="danger" disabled={busy} onClick={() => act(clearDemoActivity)}>{t('common.delete')}: {t('common.demo')}</Button>
            </div>
          </Card>
          <Card className="lg:col-span-2">
            <h3 className="mb-2 font-semibold">Trips by route</h3>
            <div className="h-60"><ResponsiveContainer><BarChart data={s.by_route}><XAxis dataKey="route_slug" stroke="#b5bcc1" fontSize={11} /><YAxis stroke="#b5bcc1" fontSize={11} allowDecimals={false} /><Tooltip contentStyle={{ background: '#1b1f22' }} /><Bar dataKey="n" fill="#2dd4bf" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
          </Card>
          <Card>
            <h3 className="mb-2 font-semibold">Risk levels</h3>
            <div className="h-60"><ResponsiveContainer><PieChart><Pie data={s.by_level} dataKey="n" nameKey="level" innerRadius={45} outerRadius={80} label>{s.by_level.map((x) => <Cell key={x.level} fill={LEVEL_COLORS[x.level as RiskLevel] ?? '#888'} />)}</Pie><Tooltip contentStyle={{ background: '#1b1f22' }} /></PieChart></ResponsiveContainer></div>
          </Card>
        </div>
      )}

      <Card className="mt-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display font-bold">{t('common.route')} · {source === 'db' ? 'Supabase' : 'local'}</h2>
          <Button onClick={() => setEdit({ ...empty })}>+ {t('common.route')}</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-graphite-300"><tr><th className="py-2">slug</th><th>name</th><th>diff</th><th>max m</th><th>demo</th><th /></tr></thead>
            <tbody>
              {routes.map((r) => (
                <tr key={r.slug} className="border-t border-white/5">
                  <td className="py-2 font-mono text-xs">{r.slug}</td><td>{r.name_ru}</td><td>{r.difficulty}</td><td>{r.max_elevation_m}</td><td>{r.is_demo ? '✓' : ''}</td>
                  <td className="space-x-2 text-right">
                    <button className="text-glacier-300 hover:underline" onClick={() => setEdit({ ...r })}>✎</button>
                    <button className="text-red-300 hover:underline" disabled={busy} onClick={() => { if (confirm(`${t('common.delete')} ${r.slug}?`)) act(() => deleteRoute(r.slug)); }}>{t('common.delete')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {edit && (
        <div className="fixed inset-0 z-[1100] grid place-items-center overflow-y-auto bg-black/70 p-4">
          <Card className="w-full max-w-2xl">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="slug"><input className={inputCls} value={edit.slug} onChange={(e) => setEdit({ ...edit, slug: e.target.value.toLowerCase() })} /></Field>
              <Field label={t('common.difficulty')}><input type="number" min={1} max={5} className={inputCls} value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: Math.max(1, Math.min(5, Number(e.target.value))) })} /></Field>
              {(['ru', 'kk', 'en'] as const).map((l) => (
                <Field key={l} label={`name_${l}`}><input className={inputCls} value={edit[`name_${l}`]} onChange={(e) => setEdit({ ...edit, [`name_${l}`]: e.target.value })} /></Field>
              ))}
              <Field label="description_ru"><input className={inputCls} value={edit.description_ru ?? ''} onChange={(e) => setEdit({ ...edit, description_ru: e.target.value })} /></Field>
              <Field label="lat"><input type="number" step="0.0001" className={inputCls} value={edit.lat} onChange={(e) => setEdit({ ...edit, lat: Number(e.target.value) })} /></Field>
              <Field label="lng"><input type="number" step="0.0001" className={inputCls} value={edit.lng} onChange={(e) => setEdit({ ...edit, lng: Number(e.target.value) })} /></Field>
              <Field label={t('common.maxElev')}><input type="number" className={inputCls} value={edit.max_elevation_m ?? ''} onChange={(e) => setEdit({ ...edit, max_elevation_m: e.target.value ? Number(e.target.value) : null })} /></Field>
              <Field label={`${t('common.duration')} (h)`}><input type="number" step="0.5" className={inputCls} value={edit.duration_h ?? ''} onChange={(e) => setEdit({ ...edit, duration_h: e.target.value ? Number(e.target.value) : null })} /></Field>
              <Field label={`${t('common.length')} (km)`}><input type="number" step="0.1" className={inputCls} value={edit.length_km ?? ''} onChange={(e) => setEdit({ ...edit, length_km: e.target.value ? Number(e.target.value) : null })} /></Field>
              <Field label={`${t('common.gain')} (m)`}><input type="number" className={inputCls} value={edit.elevation_gain_m ?? ''} onChange={(e) => setEdit({ ...edit, elevation_gain_m: e.target.value ? Number(e.target.value) : null })} /></Field>
              <Field label="hazards (comma)"><input className={inputCls} value={edit.hazards.join(',')} onChange={(e) => setEdit({ ...edit, hazards: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.is_demo} onChange={(e) => setEdit({ ...edit, is_demo: e.target.checked })} /> is_demo</label>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={saveRoute} disabled={busy}>{t('common.save')}</Button>
              <Button variant="ghost" onClick={() => setEdit(null)}>{t('common.cancel')}</Button>
            </div>
          </Card>
        </div>
      )}
    </Page>
  );
}
