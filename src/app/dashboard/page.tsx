'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/components/AppProvider';
import { Button, Card, DataBadge, Field, Page, inputCls } from '@/components/ui';
import { ACHIEVEMENTS, CERT_THRESHOLD, levelFor } from '@/lib/gamification';
import { listAchievements, listSims, listTrips, setTripStatus, updateProfile, type SimResult, type Trip } from '@/lib/store';
import { DEMO_ROUTES, routeName } from '@/lib/routes';
import { LEVEL_COLORS, type RiskLevel } from '@/lib/risk';

export default function Dashboard() {
  const { t, lang, profile, loadingProfile, refreshProfile, toast } = useApp();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [sims, setSims] = useState<SimResult[]>([]);
  const [ach, setAch] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [exp, setExp] = useState(0);
  const [fit, setFit] = useState(3);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { const [a, b, c] = await Promise.all([listTrips(), listSims(), listAchievements()]); setTrips(a); setSims(b); setAch(c); }
    catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }, []);

  useEffect(() => { if (profile) { load(); setName(profile.display_name); setExp(profile.experience); setFit(profile.fitness); } }, [profile, load]);

  if (loadingProfile) return <Page title={t('dash.title')}><p>{t('common.loading')}</p></Page>;
  if (!profile) return <Page title={t('dash.title')}><Card><p className="mb-3">{t('common.loginRequired')}</p><Link href="/auth" className="rounded-lg bg-glacier-400 px-4 py-2 font-semibold text-forest-950">{t('nav.login')}</Link></Card></Page>;

  const lvl = levelFor(profile.points);
  const best = sims.reduce((m, s) => Math.max(m, s.score / s.max_score), 0);
  const certOk = best >= CERT_THRESHOLD;
  const rName = (slug: string) => { const r = DEMO_ROUTES.find((x) => x.slug === slug); return r ? routeName(r, lang) : slug; };
  const simChart = [...sims].reverse().slice(-12).map((s, i) => ({ n: `#${i + 1}`, pct: Math.round((100 * s.score) / s.max_score) }));

  const saveProfile = async () => {
    try { await updateProfile({ display_name: name.slice(0, 80), experience: exp, fitness: fit }); await refreshProfile(); toast('✓'); }
    catch (e) { toast(`${t('common.error')}: ${e instanceof Error ? e.message : e}`); }
  };
  const status = async (id: string, s: Trip['status']) => { try { await setTripStatus(id, s); load(); } catch (e) { toast(String(e)); } };

  return (
    <Page title={t('dash.title')} badge={profile.is_demo ? <DataBadge kind="demo" /> : undefined}>
      {err && <p className="mb-3 text-sm text-red-300">{err}</p>}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <p className="text-sm text-graphite-300">{t('dash.level')} {lvl.index}</p>
          <p className="font-display text-2xl font-bold">{lvl.name[lang]}</p>
          <p className="mt-1 text-3xl font-extrabold text-glacier-300">{profile.points} ⭐</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-glacier-400" style={{ width: `${lvl.progress * 100}%` }} /></div>
          {lvl.next && <p className="mt-1 text-xs text-graphite-500">→ {lvl.next} ⭐</p>}
        </Card>
        <Card className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t('auth.name')}><input className={inputCls} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label={t('risk.experience')}><select className={inputCls} value={exp} onChange={(e) => setExp(Number(e.target.value))}>{[0, 1, 2, 3].map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label={t('risk.fitness')}><select className={inputCls} value={fit} onChange={(e) => setFit(Number(e.target.value))}>{[1, 2, 3, 4, 5].map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
          <Button onClick={saveProfile} className="mt-3">{t('common.save')}</Button>
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="mb-3 font-display font-bold">{t('dash.achievements')}</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(ACHIEVEMENTS).map(([code, a]) => (
            <div key={code} className={`rounded-lg p-3 ring-1 ${ach.includes(code) ? 'bg-glacier-400/10 ring-glacier-400/40' : 'bg-white/5 opacity-40 ring-white/10'}`}>
              <div className="text-2xl">{a.icon}</div>
              <div className="text-sm font-semibold">{a.title[lang]}</div>
              <div className="text-xs text-graphite-300">{a.desc[lang]}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-display font-bold">{t('dash.trips')}</h2>
          {trips.length === 0 ? <p className="text-sm text-graphite-300">{t('dash.empty')} — <Link href="/planner" className="text-glacier-300">{t('nav.planner')}</Link></p> : (
            <ul className="space-y-2">
              {trips.map((tr) => (
                <li key={tr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/5 p-3 text-sm">
                  <div>
                    <div className="font-semibold">{rName(tr.route_slug)} {tr.is_demo && <span className="text-xs text-amber-300">· demo</span>}</div>
                    <div className="text-xs text-graphite-300">{tr.planned_date ?? new Date(tr.created_at).toLocaleDateString()} {tr.risk_level && <span style={{ color: LEVEL_COLORS[tr.risk_level as RiskLevel] }}>· {tr.risk_score}/100</span>}</div>
                  </div>
                  <select value={tr.status} onChange={(e) => status(tr.id, e.target.value as Trip['status'])} className="rounded-lg bg-graphite-950 px-2 py-1 text-xs ring-1 ring-white/15">
                    <option value="planned">planned</option><option value="completed">completed</option><option value="cancelled">cancelled</option>
                  </select>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-display font-bold">{t('dash.sims')}</h2>
          {sims.length === 0 ? <p className="text-sm text-graphite-300">{t('dash.empty')} — <Link href="/simulator" className="text-glacier-300">{t('nav.simulator')}</Link></p> : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={simChart}><XAxis dataKey="n" stroke="#b5bcc1" fontSize={12} /><YAxis domain={[0, 100]} stroke="#b5bcc1" fontSize={12} /><Tooltip contentStyle={{ background: '#1b1f22', border: '1px solid #ffffff22' }} /><Bar dataKey="pct" name="%" fill="#2dd4bf" radius={[6, 6, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold">{t('dash.cert')}</h2>
          {certOk && <Button variant="ghost" onClick={() => window.print()}>{t('dash.print')}</Button>}
        </div>
        {certOk ? (
          <div className="print-area mt-4 rounded-panel border-4 border-double border-glacier-400 bg-white p-8 text-center text-forest-950">
            <p className="text-sm uppercase tracking-widest">Mountain Rescue AI</p>
            <p className="mt-2 font-display text-3xl font-extrabold">{t('dash.cert')}</p>
            <p className="mt-4 text-xl">{profile.display_name}</p>
            <p className="mt-2 text-sm">{{ ru: 'прошёл(ла) обучающий симулятор безопасности в горах', kk: 'таудағы қауіпсіздік оқу симуляторынан өтті', en: 'completed the mountain-safety training simulator' }[lang]} — {Math.round(best * 100)}%</p>
            <p className="mt-1 text-sm">{new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'ru-RU')}</p>
            <p className="mt-4 text-xs text-graphite-700">{t('dash.certNote')}</p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-graphite-300">{{ ru: `Пройдите симулятор с результатом ≥ ${CERT_THRESHOLD * 100}%.`, kk: `Симулятордан ≥ ${CERT_THRESHOLD * 100}% нәтижемен өтіңіз.`, en: `Complete the simulator with ≥ ${CERT_THRESHOLD * 100}%.` }[lang]} {t('dash.certNote')}</p>
        )}
      </Card>
    </Page>
  );
}
