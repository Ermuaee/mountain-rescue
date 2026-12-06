'use client';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { Button, Card, ErrorBox, Field, Page, inputCls } from '@/components/ui';
import { POINTS } from '@/lib/gamification';

type Fix = { lat: number; lng: number; acc: number; alt: number | null; time: number };
const LAST_KEY = 'mra_last_fix';

const SITUATIONS = {
  ru: ['Травма', 'Заблудились', 'Переохлаждение', 'Плохая погода', 'Другое'],
  kk: ['Жарақат', 'Адасып қалдық', 'Тоңу', 'Жаман ауа райы', 'Басқа'],
  en: ['Injury', 'Lost', 'Hypothermia', 'Bad weather', 'Other'],
};

export default function SosPage() {
  const { t, lang, reward } = useApp();
  const [fix, setFix] = useState<Fix | null>(null);
  const [lastFix, setLastFix] = useState<Fix | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [situation, setSituation] = useState(0);
  const [people, setPeople] = useState(1);
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { try { const r = localStorage.getItem(LAST_KEY); if (r) setLastFix(JSON.parse(r)); } catch { /* */ } }, []);

  const locate = () => {
    if (!('geolocation' in navigator)) { setErr('Geolocation is not supported'); return; }
    setBusy(true); setErr(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const f = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), alt: p.coords.altitude != null ? Math.round(p.coords.altitude) : null, time: p.timestamp };
        setFix(f); setBusy(false);
        try { localStorage.setItem(LAST_KEY, JSON.stringify(f)); } catch { /* */ }
        reward(POINTS.sosReady, 'sos_ready');
      },
      (e) => {
        setBusy(false);
        const m = { 1: { ru: 'Доступ к геолокации запрещён. Разрешите его в настройках браузера.', kk: 'Геолокацияға рұқсат жоқ. Браузер баптауларында рұқсат етіңіз.', en: 'Location permission denied. Allow it in browser settings.' }, 2: { ru: 'Позиция недоступна (нет сигнала GPS).', kk: 'Орын анықталмады (GPS сигналы жоқ).', en: 'Position unavailable (no GPS signal).' }, 3: { ru: 'Время ожидания истекло. Попробуйте на открытом месте.', kk: 'Күту уақыты бітті. Ашық жерде қайталаңыз.', en: 'Timed out. Try in an open area.' } } as const;
        setErr((m as Record<number, Record<string, string>>)[e.code]?.[lang] ?? e.message);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  };

  const f = fix ?? lastFix;
  const message = useMemo(() => {
    if (!f) return '';
    const sit = SITUATIONS[lang][situation];
    const when = new Date(f.time).toLocaleString(lang === 'en' ? 'en-GB' : 'ru-RU');
    const coords = `${f.lat.toFixed(5)}, ${f.lng.toFixed(5)}`;
    const L = {
      ru: `SOS. Нужна помощь в горах Алматы.\nСитуация: ${sit}. Людей: ${people}.\n${details ? `Подробности: ${details}\n` : ''}Координаты: ${coords} (±${f.acc} м${f.alt != null ? `, высота ≈ ${f.alt} м` : ''}), время: ${when}.\nКарта: https://www.openstreetmap.org/?mlat=${f.lat.toFixed(5)}&mlon=${f.lng.toFixed(5)}#map=16/${f.lat.toFixed(5)}/${f.lng.toFixed(5)}`,
      kk: `SOS. Алматы тауларында көмек керек.\nЖағдай: ${sit}. Адам саны: ${people}.\n${details ? `Толығырақ: ${details}\n` : ''}Координаталар: ${coords} (±${f.acc} м${f.alt != null ? `, биіктік ≈ ${f.alt} м` : ''}), уақыты: ${when}.\nКарта: https://www.openstreetmap.org/?mlat=${f.lat.toFixed(5)}&mlon=${f.lng.toFixed(5)}#map=16/${f.lat.toFixed(5)}/${f.lng.toFixed(5)}`,
      en: `SOS. Need help in the Almaty mountains.\nSituation: ${sit}. People: ${people}.\n${details ? `Details: ${details}\n` : ''}Coordinates: ${coords} (±${f.acc} m${f.alt != null ? `, altitude ≈ ${f.alt} m` : ''}), time: ${when}.\nMap: https://www.openstreetmap.org/?mlat=${f.lat.toFixed(5)}&mlon=${f.lng.toFixed(5)}#map=16/${f.lat.toFixed(5)}/${f.lng.toFixed(5)}`,
    };
    return L[lang];
  }, [f, lang, situation, people, details]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setErr('Clipboard unavailable — select the text manually'); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'SOS', text: message }); } catch { /* отменено */ } }
    else copy();
  };

  return (
    <Page title={t('sos.title')} subtitle={t('sos.notSent')}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card tone="alert">
          <a href="tel:112" className="flex w-full items-center justify-center gap-3 rounded-panel bg-signal py-6 font-display text-2xl font-bold text-white hover:brightness-110"><Icon name="phone" size={26} /> {t('sos.call')}</a>
          <p className="mt-3 text-xs text-graphite-300">{{ ru: '112 — единый номер экстренных служб в Казахстане. Звонок выполняет ваш телефон.', kk: '112 — Қазақстандағы бірыңғай шұғыл қызмет нөмірі. Қоңырауды телефоныңыз шалады.', en: '112 is the unified emergency number in Kazakhstan. Your phone places the call.' }[lang]}</p>
          <hr className="my-5 border-white/10" />
          <p className="mb-3 text-sm text-graphite-300">{t('sos.consent')}</p>
          <Button onClick={locate} disabled={busy} className="w-full"><Icon name="pin" size={18} /> {busy ? t('common.loading') : t('sos.locate')}</Button>
          {err && <div className="mt-3"><ErrorBox>{err}</ErrorBox></div>}
          {f && (
            <div className="mt-4 rounded-lg border border-white/10 p-4 text-sm">
              <div className="tabular font-display text-xl font-bold">{f.lat.toFixed(5)}, {f.lng.toFixed(5)}</div>
              <div className="text-graphite-300">± {f.acc} m {f.alt != null && `· ${f.alt} m`} · {new Date(f.time).toLocaleTimeString()}</div>
              {!fix && <div className="mt-1 text-xs text-orange-300">{{ ru: 'Последняя сохранённая позиция', kk: 'Соңғы сақталған орын', en: 'Last saved position' }[lang]}</div>}
            </div>
          )}
        </Card>

        <Card>
          <div className="space-y-3">
            <Field label={{ ru: 'Что случилось', kk: 'Не болды', en: 'What happened' }[lang]}>
              <select className={inputCls} value={situation} onChange={(e) => setSituation(Number(e.target.value))}>
                {SITUATIONS[lang].map((s, i) => <option key={s} value={i}>{s}</option>)}
              </select>
            </Field>
            <Field label={t('risk.group')}><input type="number" min={1} max={50} className={inputCls} value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value) || 1))} /></Field>
            <Field label={{ ru: 'Подробности (состояние, приметы)', kk: 'Толығырақ (жағдайы, белгілер)', en: 'Details (condition, landmarks)' }[lang]}>
              <textarea className={inputCls} rows={3} maxLength={300} value={details} onChange={(e) => setDetails(e.target.value)} />
            </Field>
            <textarea readOnly value={message || { ru: 'Сначала определите координаты.', kk: 'Алдымен координаталарды анықтаңыз.', en: 'Get your coordinates first.' }[lang]} rows={7} className={`${inputCls} font-mono text-xs`} />
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={copy} disabled={!message}>{copied ? `✓ ${t('sos.copied')}` : t('sos.copy')}</Button>
              <Button variant="ghost" onClick={share} disabled={!message}>{t('sos.share')}</Button>
              <a href={message ? `sms:?&body=${encodeURIComponent(message)}` : undefined} aria-disabled={!message} className={`inline-flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold ring-1 ring-white/15 ${message ? 'bg-white/5 hover:bg-white/10' : 'pointer-events-none opacity-50'}`}>{t('sos.sms')}</a>
            </div>
            <p className="text-xs text-orange-200">{t('sos.notSent')}</p>
          </div>
        </Card>
      </div>
    </Page>
  );
}
