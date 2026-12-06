'use client';
import { useApp } from '@/components/AppProvider';
import { Icon } from '@/components/Icon';
import { Card, Page } from '@/components/ui';
import { SAFETY, SOURCES } from '@/lib/safety';

/** Офлайн-инструкции: страница кэшируется service worker и доступна без интернета. */
export default function OfflinePage() {
  const { t, lang } = useApp();
  return (
    <Page title={t('nav.offline')} subtitle={{ ru: 'Эта страница сохраняется на устройстве после первого открытия и работает без интернета. Краткие общие рекомендации — не замена обучению и официальным инструкциям.', kk: 'Бұл бет алғаш ашылғаннан кейін құрылғыда сақталады және интернетсіз жұмыс істейді. Қысқа жалпы ұсыныстар — оқуды және ресми нұсқауларды алмастырмайды.', en: 'This page is saved on your device after the first visit and works offline. Short general guidance — not a substitute for training and official instructions.' }[lang]}>
      <a href="tel:112" className="mb-6 flex items-center justify-center gap-3 rounded-panel bg-signal py-4 font-display text-xl font-bold text-white"><Icon name="phone" size={22} /> 112</a>
      <div className="grid gap-3 md:grid-cols-2">
        {SAFETY.map((e) => (
          <Card key={e.id}>
            <h2 className="font-display text-lg font-bold">{e.title[lang]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite-300">{e.body[lang]}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <p className="mb-2 text-sm font-semibold">Sources</p>
        <ul className="space-y-1 text-xs text-graphite-300">{SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul>
      </Card>
    </Page>
  );
}
