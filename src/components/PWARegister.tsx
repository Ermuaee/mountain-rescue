'use client';
import { useEffect, useState } from 'react';
import { useApp } from './AppProvider';

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Регистрация service worker и кнопка установки PWA. */
export function PWARegister() {
  const { lang } = useApp();
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch((e) => console.warn('SW registration failed', e));
    }
    const h = (e: Event) => { e.preventDefault(); setDeferred(e as BIPEvent); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  if (!deferred) return null;
  const label = { ru: 'Установить приложение', kk: 'Қосымшаны орнату', en: 'Install app' }[lang];
  return (
    <button
      onClick={async () => { await deferred.prompt(); await deferred.userChoice; setDeferred(null); }}
      className="fixed bottom-24 left-4 lg:bottom-4 z-[1150] rounded-xl bg-glacier-400 px-4 py-2.5 text-sm font-semibold text-forest-950 shadow-lg hover:bg-glacier-300"
    >
      ⬇ {label}
    </button>
  );
}
