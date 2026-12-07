'use client';
import dynamic from 'next/dynamic';
import { useCallback, useRef, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Button, Card, Page } from '@/components/ui';
import { CATEGORY_LABEL, harshen, pickNext, SCENARIOS, SIM_CHECKPOINTS, type Category, type Scenario, type WeatherPreset } from '@/lib/scenarios';
import { askAI, cleanAIText, type AIReply } from '@/lib/aiClient';
import { listSims, saveSim } from '@/lib/store';
import { POINTS } from '@/lib/gamification';

const Simulator3D = dynamic(() => import('@/components/Simulator3D'), { ssr: false, loading: () => <div className="h-full animate-pulse bg-white/5" /> });

type Answer = { id: string; category: Category; correct: boolean; chosen: number };
type Phase = 'intro' | 'walk' | 'question' | 'feedback' | 'done';
const TOTAL = SIM_CHECKPOINTS;

const WEATHER_NAME: Record<WeatherPreset, { ru: string; kk: string; en: string }> = {
  clear: { ru: 'Ясно', kk: 'Ашық', en: 'Clear' }, cloudy: { ru: 'Облачно', kk: 'Бұлтты', en: 'Cloudy' }, fog: { ru: 'Туман', kk: 'Тұман', en: 'Fog' },
  rain: { ru: 'Дождь', kk: 'Жаңбыр', en: 'Rain' }, storm: { ru: 'Гроза', kk: 'Найзағай', en: 'Storm' }, snow: { ru: 'Снег', kk: 'Қар', en: 'Snow' }, dusk: { ru: 'Сумерки', kk: 'Ымырт', en: 'Dusk' },
};

export default function SimulatorPage() {
  const { t, lang, profile, reward, toast } = useApp();
  const [phase, setPhase] = useState<Phase>('intro');
  const phaseRef = useRef<Phase>('intro');
  const [cp, setCp] = useState(0);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [weather, setWeather] = useState<WeatherPreset>('clear');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [streak, setStreak] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [review, setReview] = useState<AIReply | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const startedAt = useRef(0);

  const go = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  const start = () => {
    const first = pickNext([], [], 0);
    setAnswers([]); setStreak(0); setCp(0); setChosen(null); setReview(null);
    setScenario(first); setWeather(first.weather);
    startedAt.current = Date.now();
    go('walk');
  };

  const onReach = useCallback((i: number) => {
    if (phaseRef.current !== 'walk' || i !== cp) return;
    go('question');
  }, [cp]);

  const answer = (idx: number) => {
    if (!scenario) return;
    const correct = scenario.options[idx].correct;
    setChosen(idx);
    setAnswers((a) => [...a, { id: scenario.id, category: scenario.category, correct, chosen: idx }]);
    setStreak((s) => (correct ? s + 1 : 0));
    go('feedback');
  };

  const next = async () => {
    const nextCp = cp + 1;
    setChosen(null);
    if (nextCp >= TOTAL) { await finish(); return; }
    const wrong = answers.filter((a) => !a.correct).map((a) => a.category);
    const sc = pickNext(answers.map((a) => a.id), wrong, streak);
    setScenario(sc);
    setWeather(harshen(sc.weather, streak)); // адаптация: серия верных ответов → погода суровее
    setCp(nextCp);
    go('walk');
  };

  const finish = async () => {
    go('done');
    const score = answers.filter((a) => a.correct).length;
    const mistakes = answers.filter((a) => !a.correct).map((a) => ({ id: a.id, category: a.category }));
    const duration_s = Math.round((Date.now() - startedAt.current) / 1000);
    if (profile) {
      try {
        await saveSim({ score, max_score: TOTAL, mistakes, scenarios: answers.map((a) => a.id), duration_s });
        await reward(score * POINTS.simPerAnswer + (score === TOTAL ? POINTS.simPerfectBonus : 0), 'sim_first');
        if (score === TOTAL) await reward(0, 'sim_perfect');
        if ((await listSims()).length >= 3) await reward(0, 'sim_three');
      } catch (e) { toast(`${t('common.error')}: ${e instanceof Error ? e.message : e}`); }
    }
    getReview();
  };

  const getReview = async () => {
    setReviewBusy(true);
    const lines = answers.map((a, i) => {
      const s = SCENARIOS.find((x) => x.id === a.id)!;
      const right = s.options.find((o) => o.correct)!;
      return `${i + 1}. [${a.category}] Situation: ${s.situation.en} | Learner chose: "${s.options[a.chosen].text.en}" (${a.correct ? 'correct' : 'WRONG'}) | Correct: "${right.text.en}"`;
    }).join('\n');
    const prompt = `Simulator results (${answers.filter((a) => a.correct).length}/${answers.length}):\n${lines}\nFor each WRONG answer explain in 1-2 sentences why it is dangerous and what to do instead. Then suggest which topic to practise next. Be encouraging. Max 150 words.`;
    setReview(await askAI([{ role: 'user', content: prompt }], lang, 'sim'));
    setReviewBusy(false);
  };

  const score = answers.filter((a) => a.correct).length;

  return (
    <Page title={t('sim.title')} subtitle={t('sim.controls')}>
      <div className="relative h-[70vh] min-h-[420px] overflow-hidden rounded-panel ring-1 ring-white/10">
        <Simulator3D weather={weather} paused={phase !== 'walk'} target={phase === 'done' ? TOTAL : cp} onReach={onReach} />

        {/* HUD */}
        {phase !== 'intro' && (
          <div className="pointer-events-none absolute left-3 right-3 top-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-forest-950/80 px-3 py-1 backdrop-blur">{t('sim.checkpoint')} {Math.min(cp + 1, TOTAL)}/{TOTAL}</span>
            <span className="rounded-full bg-forest-950/80 px-3 py-1 backdrop-blur">{WEATHER_NAME[weather][lang]}</span>
            <span className="rounded-full bg-forest-950/80 px-3 py-1 backdrop-blur">✓ {score}</span>
            {scenario && phase === 'walk' && <span className="rounded-full bg-forest-950/80 px-3 py-1 backdrop-blur">{CATEGORY_LABEL[scenario.category][lang]}</span>}
          </div>
        )}

        {phase === 'intro' && (
          <div className="absolute inset-0 grid place-items-center bg-forest-950/70 p-4">
            <Card className="max-w-lg text-center">
              <h2 className="font-display text-2xl font-bold">{t('sim.title')}</h2>
              <p className="mt-3 text-sm text-graphite-300">{t('sim.controls')}</p>
              <p className="mt-2 text-xs text-graphite-500">{t('sim.adaptive')}</p>
              <Button onClick={start} className="mt-5">{t('sim.start')}</Button>
            </Card>
          </div>
        )}

        {(phase === 'question' || phase === 'feedback') && scenario && (
          <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-black/60 p-4">
            <Card className="w-full max-w-xl">
              <p className="text-xs uppercase tracking-wide text-glacier-300">{t('sim.checkpoint')} {cp + 1} · {CATEGORY_LABEL[scenario.category][lang]}</p>
              <p className="mt-2 text-lg font-semibold">{scenario.situation[lang]}</p>
              <div className="mt-4 space-y-2">
                {scenario.options.map((o, i) => {
                  const show = phase === 'feedback';
                  const cls = !show ? 'bg-white/5 hover:bg-white/10' : o.correct ? 'bg-glacier-400/20 ring-glacier-400' : i === chosen ? 'bg-red-500/20 ring-red-400' : 'bg-white/5 opacity-60';
                  return (
                    <button key={i} disabled={show} onClick={() => answer(i)} className={`w-full rounded-lg px-4 py-3 text-left text-sm ring-1 ring-white/10 transition ${cls}`}>
                      {o.text[lang]}
                      {show && (o.correct || i === chosen) && <span className="mt-1 block text-xs text-graphite-300">{o.explain[lang]}</span>}
                    </button>
                  );
                })}
              </div>
              {phase === 'feedback' && <Button onClick={next} className="mt-4 w-full">{t('sim.next')}</Button>}
            </Card>
          </div>
        )}

        {phase === 'done' && (
          <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-forest-950/80 p-4">
            <Card className="w-full max-w-xl">
              <h2 className="font-display text-2xl font-bold">{t('sim.finish')}</h2>
              <p className="mt-2 text-4xl font-extrabold text-glacier-300">{score} / {TOTAL}</p>
              {!profile && <p className="mt-2 text-sm text-orange-300">{t('common.loginRequired')}</p>}
              <div className="mt-4 rounded-lg bg-white/5 p-4 text-sm">
                <p className="mb-2 font-semibold">{t('sim.aiReview')}</p>
                {reviewBusy && <p className="text-graphite-300">{t('common.loading')}</p>}
                {review?.kind === 'ai' && <p className="whitespace-pre-wrap leading-relaxed">{cleanAIText(review.text)}</p>}
                {review?.kind === 'fallback' && (
                  <>
                    <p className="mb-2 text-xs text-orange-300">{t('ai.fallback')} ({review.reason})</p>
                    <ReviewFallback answers={answers} />
                  </>
                )}
                <p className="mt-3 text-xs text-graphite-500">{t('ai.limits')}</p>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button onClick={start}>{t('sim.again')}</Button>
                <a href="/test" className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/15 px-4 text-sm font-semibold hover:border-glacier-400/60">{{ ru: 'Пройти тест «после»', kk: '«Кейінгі» тесттен өту', en: 'Take the post-test' }[lang]}</a>
              </div>
            </Card>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-graphite-500">{t('sim.adaptive')}</p>
    </Page>
  );
}

function ReviewFallback({ answers }: { answers: Answer[] }) {
  const { lang } = useApp();
  // Встроенные объяснения из банка сценариев (без AI)
  const wrong = answers.filter((a) => !a.correct);
  if (!wrong.length) return <p>{{ ru: 'Ошибок нет — отличная работа!', kk: 'Қате жоқ — керемет!', en: 'No mistakes — great job!' }[lang]}</p>;
  return (
    <ul className="space-y-2">
      {wrong.map((a) => {
        const s = SCENARIOS.find((x) => x.id === a.id)!;
        const right = s.options.find((o) => o.correct)!;
        return <li key={a.id}><b>{CATEGORY_LABEL[a.category][lang]}:</b> {s.options[a.chosen].explain[lang]} → {right.text[lang]}</li>;
      })}
    </ul>
  );
}
