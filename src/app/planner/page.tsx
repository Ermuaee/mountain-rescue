'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { RouteFacts } from '@/components/RouteFacts';
import { PhotoFigure } from '@/components/PhotoFigure';
import { ROUTE_PHOTO } from '@/lib/photos';
import { Button, Card, DataBadge, Field, Page, inputCls } from '@/components/ui';
import { useRoutes } from '@/components/useRoutes';
import { assessRisk, EQUIPMENT, LEVEL_COLORS, type Equipment, type RiskResult } from '@/lib/risk';
import { routeName, type Route } from '@/lib/routes';
import { fetchWeather } from '@/lib/weather';
import { askAI, cleanAIText, type AIReply } from '@/lib/aiClient';
import { saveTrip } from '@/lib/store';
import { POINTS } from '@/lib/gamification';

type Candidate = { route: Route; risk: RiskResult; cached: boolean | null; fits: boolean };

export default function PlannerPage() {
  const { t, lang, profile, reward, toast } = useApp();
  const { routes } = useRoutes();
  const [experience, setExp] = useState<0 | 1 | 2 | 3>((profile?.experience ?? 0) as 0 | 1 | 2 | 3);
  const [fitness, setFit] = useState<1 | 2 | 3 | 4 | 5>((profile?.fitness ?? 3) as 1 | 2 | 3 | 4 | 5);
  const [hours, setHours] = useState(5);
  const [equipment, setEq] = useState<Equipment[]>(['water', 'layers']);
  const [groupSize, setGroup] = useState(2);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [list, setList] = useState<Candidate[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<AIReply | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const run = async () => {
    setBusy(true); setAi(null);
    const out = await Promise.all(routes.map(async (route) => {
      let w = null as Awaited<ReturnType<typeof fetchWeather>> | null;
      try { w = await fetchWeather(route.lat, route.lng); } catch { /* без погоды */ }
      const risk = assessRisk({ route, experience, fitness, equipment, groupSize, startHour: 8, date, toldSomeone: true, weather: w?.data ?? null });
      const fits = route.difficulty <= experience + 2 && (route.duration_h ?? 0) <= hours;
      return { route, risk, cached: w ? w.cached : null, fits };
    }));
    out.sort((a, b) => Number(b.fits) - Number(a.fits) || a.risk.score - b.risk.score);
    setList(out);
    setBusy(false);
    reward(POINTS.planner, 'planner');
  };

  const explain = async () => {
    if (!list) return;
    setAiBusy(true);
    const summary = list.slice(0, 4).map((c, i) => `${i + 1}. ${routeName(c.route, 'en')} — risk ${c.risk.score}/100 (${c.risk.level}), fits profile: ${c.fits}. Top factors: ${[...c.risk.factors].sort((a, b) => b.points - a.points).slice(0, 3).map((f) => `${f.label.en} ${Math.round(f.points)}/${f.max}`).join(', ')}`).join('\n');
    const prompt = `Hiker profile: experience ${experience}/3, fitness ${fitness}/5, max ${hours} h, group ${groupSize}, date ${date}, equipment: ${equipment.join(', ') || 'none'}.\nRule-based ranking (not ML):\n${summary}\nExplain briefly why the first option is recommended, what to watch out for, and what would make the plan safer. Do not invent data beyond this.`;
    setAi(await askAI([{ role: 'user', content: prompt }], lang, 'plan'));
    setAiBusy(false);
  };

  const add = async (c: Candidate) => {
    if (!profile) { toast(t('common.loginRequired')); return; }
    try { await saveTrip({ route_slug: c.route.slug, planned_date: date, risk_score: c.risk.score, risk_level: c.risk.level, notes: null }); toast(t('plan.added')); }
    catch (e) { toast(`${t('common.error')}: ${e instanceof Error ? e.message : e}`); }
  };

  return (
    <Page title={t('plan.title')} subtitle={t('risk.method')}>
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card>
          <div className="space-y-4">
            <Field label={t('risk.experience')}>
              <select className={inputCls} value={experience} onChange={(e) => setExp(Number(e.target.value) as 0 | 1 | 2 | 3)}>
                {['0 — ' + { ru: 'нет', kk: 'жоқ', en: 'none' }[lang], '1', '2', '3 — ' + { ru: 'опытный', kk: 'тәжірибелі', en: 'experienced' }[lang]].map((x, i) => <option key={i} value={i}>{x}</option>)}
              </select>
            </Field>
            <Field label={t('risk.fitness')}><input type="range" min={1} max={5} value={fitness} onChange={(e) => setFit(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="w-full accent-glacier-400" /><span className="text-xs">{fitness}/5</span></Field>
            <Field label={`${t('common.duration')} ≤ ${hours} h`}><input type="range" min={1} max={10} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-glacier-400" /></Field>
            <Field label={t('risk.group')}><input type="number" min={1} max={30} className={inputCls} value={groupSize} onChange={(e) => setGroup(Math.max(1, Number(e.target.value) || 1))} /></Field>
            <Field label={t('risk.date')}><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <fieldset>
              <legend className="mb-2 text-sm text-graphite-300">{t('risk.equipment')}</legend>
              {(Object.keys(EQUIPMENT) as Equipment[]).map((e) => (
                <label key={e} className="flex items-center gap-2 py-1 text-sm">
                  <input type="checkbox" className="accent-glacier-400" checked={equipment.includes(e)} onChange={() => setEq((x) => (x.includes(e) ? x.filter((y) => y !== e) : [...x, e]))} />{EQUIPMENT[e][lang]}
                </label>
              ))}
            </fieldset>
            <Button onClick={run} disabled={busy} className="w-full">{busy ? t('common.loading') : t('plan.find')}</Button>
          </div>
        </Card>

        <div className="space-y-3">
          {list && (
            <Card>
              <Button variant="ghost" onClick={explain} disabled={aiBusy}>{aiBusy ? t('common.loading') : t('plan.explain')}</Button>
              {ai?.kind === 'ai' && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{cleanAIText(ai.text)}</p>}
              {ai?.kind === 'fallback' && <p className="mt-3 text-sm text-orange-300">{t('ai.fallback')} ({ai.reason})</p>}
              <p className="mt-2 text-xs text-graphite-500">{t('ai.limits')}</p>
            </Card>
          )}
          {list?.map((c, i) => (
            <Card key={c.route.slug} className={`overflow-hidden ${c.fits ? '' : 'opacity-60'}`}>
              {ROUTE_PHOTO[c.route.slug] && <PhotoFigure photo={ROUTE_PHOTO[c.route.slug]} width={960} showCaption={false} className="-mx-5 -mt-5 mb-5 h-40 sm:-mx-6 sm:-mt-6" />}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold">{i + 1}. {routeName(c.route, lang)}</h3>
                  <p className="text-sm text-graphite-300">{c.fits ? '✓' : '✗'} {c.fits ? { ru: 'Подходит под профиль', kk: 'Профильге сәйкес', en: 'Fits your profile' }[lang] : { ru: 'Сложнее/дольше заданного', kk: 'Берілгеннен күрделі/ұзақ', en: 'Harder/longer than set' }[lang]}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold" style={{ color: LEVEL_COLORS[c.risk.level] }}>{c.risk.score}</div>
                  <div className="text-xs" style={{ color: LEVEL_COLORS[c.risk.level] }}>{t(`risk.level.${c.risk.level}`)}</div>
                </div>
              </div>
              <div className="mt-3"><RouteFacts r={c.route} /></div>
              <div className="mt-2">{c.cached === null ? <span className="text-xs text-orange-300">⚠ no weather</span> : <DataBadge kind={c.cached ? 'cached' : 'real'} />}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/risk?route=${c.route.slug}`} className="rounded-lg bg-white/10 px-4 py-2 text-sm ring-1 ring-white/15">{t('nav.risk')} →</Link>
                <Button variant="ghost" onClick={() => add(c)}>{t('plan.add')}</Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Page>
  );
}
