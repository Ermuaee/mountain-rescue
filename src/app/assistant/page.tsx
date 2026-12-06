'use client';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Button, Card, Page } from '@/components/ui';
import { askAI } from '@/lib/aiClient';
import { SOURCES } from '@/lib/safety';

type Msg = { role: 'user' | 'assistant'; content: string; fallback?: { title: string; body: string }[]; note?: string };

const SUGGEST = {
  ru: ['Что взять на Кок-Жайляу?', 'Друг подвернул ногу, что делать?', 'Началась гроза на гребне', 'Мы заблудились и темнеет'],
  kk: ['Көкжайлауға не алу керек?', 'Досым аяғын бұрап алды, не істеу керек?', 'Жотада найзағай басталды', 'Адасып қалдық, қараңғыланып келеді'],
  en: ['What to pack for Kok-Zhailau?', 'My friend twisted an ankle, what now?', 'A thunderstorm started on the ridge', 'We are lost and it is getting dark'],
};

export default function AssistantPage() {
  const { t, lang } = useApp();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  const send = async (text: string) => {
    const q = text.trim().slice(0, 2000);
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: 'user', content: q }];
    setMsgs(next); setInput(''); setBusy(true);
    const history = next.map((m) => ({ role: m.role, content: m.content || '[built-in guidance was shown]' }));
    const r = await askAI(history, lang, 'chat');
    setMsgs((x) => [...x, r.kind === 'ai'
      ? { role: 'assistant', content: r.text }
      : { role: 'assistant', content: '', fallback: r.entries, note: `${t('ai.fallback')} (${r.reason})` }]);
    setBusy(false);
  };

  return (
    <Page title={t('ai.title')} subtitle={t('ai.limits')}>
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Card className="flex min-h-[60vh] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {SUGGEST[lang].map((s) => <button key={s} onClick={() => send(s)} className="rounded-full bg-white/5 px-3 py-1.5 text-sm ring-1 ring-white/15 hover:bg-white/10">{s}</button>)}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === 'user' ? 'ml-auto bg-glacier-400 text-forest-950' : 'bg-white/5'}`}>
                {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}
                {m.note && <p className="mb-2 text-xs text-orange-300">{m.note}</p>}
                {m.fallback?.map((e) => <div key={e.title} className="mt-2"><p className="font-semibold">{e.title}</p><p className="text-graphite-300">{e.body}</p></div>)}
                {m.role === 'assistant' && <p className="mt-2 text-[11px] text-graphite-500">AI · {t('ai.limits').split('.')[0]}.</p>}
              </div>
            ))}
            {busy && <div className="w-24 animate-pulse rounded-2xl bg-white/5 px-4 py-3 text-sm">…</div>}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="mt-4 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000} placeholder={t('ai.placeholder')} className="flex-1 rounded-xl border border-white/10 bg-graphite-950 px-3 py-2.5 text-sm outline-none focus:border-glacier-400" />
            <Button type="submit" disabled={busy || !input.trim()}>{t('ai.send')}</Button>
          </form>
        </Card>
        <div className="space-y-3">
          <Card className="border-red-500/30 bg-red-500/10">
            <p className="text-sm">{t('sos.notSent')}</p>
            <a href="tel:112" className="mt-3 inline-block rounded-xl bg-red-600 px-4 py-2 text-sm font-bold">📞 {t('sos.call')}</a>
          </Card>
          <Card>
            <p className="mb-2 text-sm font-semibold">Sources / Дереккөздер</p>
            <ul className="space-y-1 text-xs text-graphite-300">
              {SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="hover:text-glacier-300">{s.title}</a></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}
