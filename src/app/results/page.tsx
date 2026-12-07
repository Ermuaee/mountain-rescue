'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/components/AppProvider';
import { Button, Card, DataBadge, Page } from '@/components/ui';
import { exportCSV, loadStats, QUESTIONS, SURVEY, type Stats } from '@/lib/research';

export default function ResultsPage() {
  const { lang, profile } = useApp();
  const L = (ru: string, kk: string, en: string) => ({ ru, kk, en }[lang]);
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => { loadStats().then(setS); }, []);

  const download = async () => {
    const csv = await exportCSV();
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'mountain-rescue-research.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const stat = (label: string, v: string | number | null) => (
    <div className="rounded-lg border border-white/[0.08] p-4"><div className="text-xs text-graphite-300">{label}</div><div className="mt-1 font-display text-2xl font-bold">{v ?? '—'}</div></div>
  );

  const qChart = s?.perQuestion.map((p, i) => ({ name: `${i + 1}`, title: QUESTIONS[i].q[lang], [L('До', 'Бұрын', 'Before')]: p.pre, [L('После', 'Кейін', 'After')]: p.post })) ?? [];

  return (
    <Page title={L('Результаты исследования', 'Зерттеу нәтижелері', 'Study results')}
      badge={s && <DataBadge kind="real" />}
      subtitle={L('Настоящие анонимные ответы участников. Демо-данные сюда не добавляются. Выводы можно делать только при достаточном числе участников.', 'Қатысушылардың нақты жасырын жауаптары. Демо деректер мұнда қосылмайды. Қорытынды жасау үшін қатысушылар саны жеткілікті болуы керек.', 'Real anonymous participant answers. No demo data is added here. Draw conclusions only with enough participants.')}>
      {!s ? <p>…</p> : (
        <div className="space-y-4">
          <Card tone="quiet">
            <p className="text-sm text-graphite-300">
              {s.source === 'cloud'
                ? L('Источник: облачная база Supabase — все участники со всех устройств.', 'Дереккөз: Supabase бұлттық базасы — барлық құрылғылардағы барлық қатысушылар.', 'Source: Supabase cloud database — all participants on all devices.')
                : L('Источник: только это устройство (облачная база не подключена). Если тест проходили на нескольких устройствах, выгрузите CSV с каждого и объедините в Excel.', 'Дереккөз: тек осы құрылғы (бұлттық база қосылмаған). Тест бірнеше құрылғыда өтсе, әрқайсысынан CSV жүктеп, Excel-де біріктіріңіз.', 'Source: this device only (cloud database not connected). If several devices were used, export CSV from each and merge in Excel.')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={download}>{L('Скачать данные (CSV для Excel)', 'Деректерді жүктеу (Excel үшін CSV)', 'Download data (CSV for Excel)')}</Button>
              <Link href="/test" className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 px-4 text-sm font-semibold">{L('Пройти тест', 'Тесттен өту', 'Take the test')}</Link>
              <Link href="/survey" className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 px-4 text-sm font-semibold">{L('Пройти анкету', 'Сауалнамадан өту', 'Take the survey')}</Link>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stat(L('Прошли тест «до»', '«Бұрын» тест', 'Pre-tests'), s.pre)}
            {stat(L('Прошли тест «после»', '«Кейін» тест', 'Post-tests'), s.post)}
            {stat(L('Прошли оба теста', 'Екі тесттен де өтті', 'Completed both'), s.paired)}
            {stat(L('Заполнили анкету', 'Сауалнама толтырды', 'Surveys'), s.surveys)}
          </div>

          <Card>
            <h2 className="font-display text-lg font-bold">{L('Знания до и после симулятора', 'Симулятордан бұрынғы және кейінгі білім', 'Knowledge before and after the simulator')}</h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {stat(L('Средний результат «до»', 'Орташа нәтиже «бұрын»', 'Average before'), s.avgPre !== null ? `${s.avgPre}%` : null)}
              {stat(L('Средний результат «после»', 'Орташа нәтиже «кейін»', 'Average after'), s.avgPost !== null ? `${s.avgPost}%` : null)}
              {stat(L('Средний прирост (по парам)', 'Орташа өсім (жұптар бойынша)', 'Average gain (paired)'), s.avgGain !== null ? `${s.avgGain > 0 ? '+' : ''}${s.avgGain} п.п.` : null)}
            </div>
            {s.paired < 10 && <p className="mt-3 text-xs text-amber-200">{L(`Пока пар участников: ${s.paired}. Для осторожного вывода нужно хотя бы 10–15.`, `Әзірге қатысушы жұптары: ${s.paired}. Сақ қорытынды үшін кемінде 10–15 керек.`, `Paired participants so far: ${s.paired}. At least 10–15 are needed for a cautious conclusion.`)}</p>}
            {(s.pre > 0 || s.post > 0) && (
              <div className="mt-5 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={qChart}>
                    <CartesianGrid stroke="#ffffff12" vertical={false} />
                    <XAxis dataKey="name" stroke="#aeb8bd" fontSize={12} />
                    <YAxis domain={[0, 100]} unit="%" stroke="#aeb8bd" fontSize={12} />
                    <Tooltip contentStyle={{ background: '#1b2024', border: '1px solid #ffffff22' }} labelFormatter={(n) => qChart[Number(n) - 1]?.title ?? n} />
                    <Legend />
                    <Bar dataKey={L('До', 'Бұрын', 'Before')} fill="#6d777e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey={L('После', 'Кейін', 'After')} fill="#3dd6c3" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="mt-2 text-xs text-graphite-500">{L('Доля правильных ответов по каждому вопросу (1–10).', 'Әр сұрақ бойынша дұрыс жауаптар үлесі (1–10).', 'Share of correct answers per question (1–10).')}</p>
          </Card>

          <Card>
            <h2 className="font-display text-lg font-bold">{L('Анкета', 'Сауалнама', 'Survey')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {s.scales.map((sc) => {
                const q = SURVEY.find((x) => x.id === sc.id)!;
                return (
                  <div key={sc.id} className="rounded-lg border border-white/[0.08] p-4">
                    <div className="text-sm text-graphite-300">{q.q[lang]}</div>
                    <div className="mt-1 flex items-baseline gap-2"><span className="font-display text-2xl font-bold">{sc.avg ?? '—'}</span><span className="text-xs text-graphite-500">/ 5 · n = {sc.n}</span></div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-glacier-400" style={{ width: `${((sc.avg ?? 0) / 5) * 100}%` }} /></div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {s.choices.map((c) => {
                const q = SURVEY.find((x) => x.id === c.id)!;
                const total = c.counts.reduce((a, b) => a + b, 0);
                return (
                  <div key={c.id} className="rounded-lg border border-white/[0.08] p-4 text-sm">
                    <div className="text-graphite-300">{q.q[lang]}</div>
                    <ul className="mt-2 space-y-1">
                      {q.options!.map((o, i) => <li key={i} className="flex justify-between gap-2"><span>{o[lang]}</span><span className="tabular text-graphite-300">{c.counts[i]}{total ? ` (${Math.round((100 * c.counts[i]) / total)}%)` : ''}</span></li>)}
                    </ul>
                  </div>
                );
              })}
            </div>
            {s.comments.length > 0 && (s.source === 'device' || profile?.role === 'admin') && (
              <div className="mt-4">
                <p className="text-sm font-semibold">{L('Комментарии', 'Пікірлер', 'Comments')}</p>
                <ul className="mt-2 space-y-1 text-sm text-graphite-300">{s.comments.map((c, i) => <li key={i}>• {c}</li>)}</ul>
              </div>
            )}
          </Card>
        </div>
      )}
    </Page>
  );
}
