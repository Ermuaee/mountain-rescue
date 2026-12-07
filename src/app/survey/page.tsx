'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Button, Card, ErrorBox, Page, inputCls } from '@/components/ui';
import { participantId, submit, SURVEY } from '@/lib/research';

export default function SurveyPage() {
  const { lang } = useApp();
  const L = (ru: string, kk: string, en: string) => ({ ru, kk, en }[lang]);
  const [pid, setPid] = useState('');
  const [ans, setAns] = useState<Record<string, string | number>>({});
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => setPid(participantId()), []);

  const required = SURVEY.filter((q) => q.type !== 'text');
  const ready = required.every((q) => ans[q.id] !== undefined);

  const send = async () => {
    setBusy(true); setErr(null);
    try {
      await submit({ kind: 'survey', pid, answers: { ...ans, comment: String(ans.comment ?? '').slice(0, 300) }, lang });
      setSent(true);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };

  if (sent) {
    return (
      <Page title={L('Спасибо!', 'Рақмет!', 'Thank you!')}>
        <Card>
          <p>{L('Ваши ответы сохранены анонимно.', 'Жауаптарыңыз жасырын сақталды.', 'Your answers were saved anonymously.')}</p>
          <Link href="/results" className="mt-4 inline-flex min-h-[42px] items-center rounded-lg bg-glacier-400 px-4 font-semibold text-forest-950">{L('Посмотреть результаты исследования', 'Зерттеу нәтижелерін көру', 'See the study results')}</Link>
        </Card>
      </Page>
    );
  }

  return (
    <Page title={L('Анкета пользователя', 'Пайдаланушы сауалнамасы', 'User survey')} subtitle={L('8 коротких вопросов, около минуты. Ответы анонимные.', '8 қысқа сұрақ, шамамен бір минут. Жауаптар жасырын.', '8 short questions, about a minute. Answers are anonymous.')}>
      <div className="space-y-4">
        {SURVEY.map((q, i) => (
          <Card key={q.id}>
            <p className="font-semibold"><span className="mr-2 text-glacier-400">{i + 1}.</span>{q.q[lang]}</p>
            {q.type === 'choice' && (
              <div className="mt-3 flex flex-wrap gap-2">
                {q.options!.map((o, k) => (
                  <button key={k} onClick={() => setAns((a) => ({ ...a, [q.id]: k }))} aria-pressed={ans[q.id] === k}
                    className={`rounded-lg border px-4 py-2 text-sm ${ans[q.id] === k ? 'border-glacier-400 bg-glacier-400/15 text-glacier-200' : 'border-white/15 hover:border-white/30'}`}>{o[lang]}</button>
                ))}
              </div>
            )}
            {q.type === 'scale' && (
              <div className="mt-3">
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button key={v} onClick={() => setAns((a) => ({ ...a, [q.id]: v }))} aria-pressed={ans[q.id] === v}
                      className={`grid h-11 w-11 place-items-center rounded-lg border font-display font-bold ${ans[q.id] === v ? 'border-glacier-400 bg-glacier-400 text-forest-950' : 'border-white/15 hover:border-white/30'}`}>{v}</button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-graphite-500">1 — {L('совсем нет', 'мүлдем жоқ', 'not at all')}, 5 — {L('очень', 'өте', 'very')}</p>
              </div>
            )}
            {q.type === 'text' && <textarea className={`${inputCls} mt-3`} rows={3} maxLength={300} value={String(ans[q.id] ?? '')} onChange={(e) => setAns((a) => ({ ...a, [q.id]: e.target.value }))} placeholder={L('Не пишите имя и контакты', 'Атыңызды және байланыс деректерін жазбаңыз', 'Do not include your name or contacts')} />}
          </Card>
        ))}
      </div>
      {err && <div className="mt-4"><ErrorBox>{err}</ErrorBox></div>}
      <Button onClick={send} disabled={!ready || busy} className="mt-6">{busy ? '…' : L('Отправить анкету', 'Сауалнаманы жіберу', 'Submit survey')}</Button>
    </Page>
  );
}
