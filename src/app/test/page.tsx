'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { Button, Card, ErrorBox, Page } from '@/components/ui';
import { newParticipant, participantId, QUESTIONS, storageMode, submit, testDone } from '@/lib/research';

type Stage = 'pre' | 'post';

export default function TestPage() {
  const { lang } = useApp();
  const L = (ru: string, kk: string, en: string) => ({ ru, kk, en }[lang]);
  const [pid, setPid] = useState('');
  const [stage, setStage] = useState<Stage>('pre');
  const [answers, setAnswers] = useState<(number | null)[]>(QUESTIONS.map(() => null));
  const [result, setResult] = useState<{ score: number; stage: Stage } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState({ pre: false, post: false });

  useEffect(() => {
    setPid(participantId());
    const d = { pre: testDone('pre'), post: testDone('post') };
    setDone(d);
    setStage(d.pre ? 'post' : 'pre');
  }, []);

  // Порядок вариантов перемешивается для каждого участника, но одинаково «до» и «после»
  const order = useMemo(() => QUESTIONS.map((q, i) => {
    const idx = q.options.map((_, k) => k);
    let seed = [...(pid || 'X')].reduce((a, c) => a + c.charCodeAt(0), 0) + i * 7;
    for (let k = idx.length - 1; k > 0; k--) { seed = (seed * 9301 + 49297) % 233280; const j = seed % (k + 1); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    return idx;
  }), [pid]);

  const allAnswered = answers.every((a) => a !== null);

  const send = async () => {
    if (!allAnswered) return;
    setBusy(true); setErr(null);
    const score = answers.filter((a, i) => a === QUESTIONS[i].correct).length;
    try {
      await submit({ kind: stage, pid, score, total: QUESTIONS.length, answers: answers as number[], lang });
      setResult({ score, stage });
      setDone((d) => ({ ...d, [stage]: true }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  const restart = (s: Stage) => { setStage(s); setAnswers(QUESTIONS.map(() => null)); setResult(null); };

  return (
    <Page
      title={L('Тест знаний о безопасности в горах', 'Таудағы қауіпсіздік туралы білім тесті', 'Mountain safety knowledge test')}
      subtitle={L(
        'Часть исследования: пройдите тест до симулятора, затем пройдите симулятор и пройдите тест снова. Ответы анонимные — сохраняется только случайный код участника.',
        'Зерттеудің бөлігі: тестті симулятордан бұрын өтіңіз, содан кейін симулятордан өтіп, тестті қайта тапсырыңыз. Жауаптар жасырын — тек қатысушының кездейсоқ коды сақталады.',
        'Part of the study: take the test before the simulator, then play the simulator and take the test again. Answers are anonymous — only a random participant code is stored.',
      )}
    >
      <Card tone="quiet" className="mb-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span>{L('Код участника', 'Қатысушы коды', 'Participant code')}: <b className="tabular font-display text-glacier-300">{pid}</b></span>
          <span className={done.pre ? 'text-glacier-300' : 'text-graphite-300'}>{done.pre ? '✓' : '○'} {L('Тест до', 'Бұрынғы тест', 'Pre-test')}</span>
          <span className={done.post ? 'text-glacier-300' : 'text-graphite-300'}>{done.post ? '✓' : '○'} {L('Тест после', 'Кейінгі тест', 'Post-test')}</span>
          <button onClick={() => { const id = newParticipant(); setPid(id); setDone({ pre: false, post: false }); restart('pre'); }} className="ml-auto text-xs text-graphite-300 underline hover:text-snow">
            {L('Новый участник на этом устройстве', 'Осы құрылғыда жаңа қатысушы', 'New participant on this device')}
          </button>
        </div>
        {storageMode() === 'device' && <p className="mt-2 text-xs text-amber-200">{L('Облачная база пока не подключена: ответы сохраняются на этом устройстве. Их можно выгрузить на странице результатов.', 'Бұлттық база әлі қосылмаған: жауаптар осы құрылғыда сақталады. Оларды нәтижелер бетінде жүктеп алуға болады.', 'Cloud database is not connected yet: answers are stored on this device. You can export them on the results page.')}</p>}
      </Card>

      {result ? (
        <Card>
          <p className="font-display text-4xl font-bold text-glacier-300">{result.score} / {QUESTIONS.length}</p>
          <p className="mt-2 text-graphite-300">{result.stage === 'pre' ? L('Тест «до» сохранён. Теперь пройдите симулятор, а затем вернитесь сюда на тест «после».', '«Бұрынғы» тест сақталды. Енді симулятордан өтіп, «кейінгі» тестке осында оралыңыз.', 'Pre-test saved. Now play the simulator, then come back for the post-test.') : L('Тест «после» сохранён. Спасибо! Ответьте, пожалуйста, на короткую анкету.', '«Кейінгі» тест сақталды. Рақмет! Қысқа сауалнамаға жауап беріңіз.', 'Post-test saved. Thank you! Please answer a short survey.')}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {result.stage === 'pre'
              ? <Link href="/simulator" className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-glacier-400 px-4 font-semibold text-forest-950"><Icon name="cube" size={18} /> {L('Перейти в симулятор', 'Симуляторға өту', 'Go to the simulator')}</Link>
              : <Link href="/survey" className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-glacier-400 px-4 font-semibold text-forest-950">{L('Пройти анкету', 'Сауалнамадан өту', 'Take the survey')}</Link>}
            <Link href="/results" className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 px-4 font-semibold">{L('Результаты исследования', 'Зерттеу нәтижелері', 'Study results')}</Link>
            {result.stage === 'pre' && <Button variant="ghost" onClick={() => restart('post')}>{L('Я уже прошёл симулятор — тест «после»', 'Симулятордан өттім — «кейінгі» тест', 'I played the simulator — post-test')}</Button>}
          </div>
          <p className="mt-4 text-xs text-graphite-500">{L('Правильные ответы не показываются, чтобы не повлиять на тест «после». Их можно разобрать в симуляторе и офлайн-инструкциях.', 'Дұрыс жауаптар «кейінгі» тестке әсер етпеуі үшін көрсетілмейді. Оларды симулятор мен офлайн нұсқаулықтардан қарауға болады.', 'Correct answers are not shown so they do not affect the post-test. Review them in the simulator and offline guides.')}</p>
        </Card>
      ) : (
        <>
          <div className="mb-4 flex gap-2" role="tablist">
            {(['pre', 'post'] as Stage[]).map((s) => (
              <button key={s} role="tab" aria-selected={stage === s} onClick={() => restart(s)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${stage === s ? 'bg-glacier-400 text-forest-950' : 'border border-white/15 text-graphite-300'}`}>
                {s === 'pre' ? L('Тест «до» симулятора', 'Симулятордан «бұрын»', 'Before the simulator') : L('Тест «после» симулятора', 'Симулятордан «кейін»', 'After the simulator')}
              </button>
            ))}
          </div>
          <ol className="space-y-4">
            {QUESTIONS.map((q, i) => (
              <li key={q.id}>
                <Card>
                  <p className="font-semibold"><span className="mr-2 text-glacier-400">{i + 1}.</span>{q.q[lang]}</p>
                  <div className="mt-3 space-y-2" role="radiogroup">
                    {order[i].map((k) => (
                      <label key={k} className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${answers[i] === k ? 'border-glacier-400 bg-glacier-400/10' : 'border-white/10 hover:border-white/25'}`}>
                        <input type="radio" name={q.id} className="mt-0.5 accent-glacier-400" checked={answers[i] === k} onChange={() => setAnswers((a) => a.map((v, j) => (j === i ? k : v)))} />
                        {q.options[k][lang]}
                      </label>
                    ))}
                  </div>
                </Card>
              </li>
            ))}
          </ol>
          {err && <div className="mt-4"><ErrorBox>{err}</ErrorBox></div>}
          <div className="mt-6 flex items-center gap-4">
            <Button onClick={send} disabled={!allAnswered || busy}>{busy ? '…' : L('Отправить ответы', 'Жауаптарды жіберу', 'Submit answers')}</Button>
            <span className="text-sm text-graphite-300">{answers.filter((a) => a !== null).length} / {QUESTIONS.length}</span>
          </div>
        </>
      )}
    </Page>
  );
}
