'use client';
import Link from 'next/link';
import { useApp } from '@/components/AppProvider';
import type { Tri } from '@/lib/i18n';

const FEATURES: { href: string; icon: string; title: Tri; text: Tri }[] = [
  { href: '/planner', icon: '🧭', title: { ru: 'AI Route Planner', kk: 'AI Route Planner', en: 'AI Route Planner' }, text: { ru: 'Подбор маршрута по опыту, подготовке, снаряжению и реальной погоде.', kk: 'Тәжірибе, дайындық, жабдық және нақты ауа райы бойынша маршрут таңдау.', en: 'Route matching by experience, fitness, gear and live weather.' } },
  { href: '/map', icon: '🗺️', title: { ru: 'Карта гор', kk: 'Тау картасы', en: 'Mountain map' }, text: { ru: 'Медеу, Шымбулак, Кок-Жайляу, БАО, Бутаковка, Алма-Арасан и другие.', kk: 'Медеу, Шымбұлақ, Көкжайлау, ҮАК, Бутаков, Алма-Арасан және т.б.', en: 'Medeu, Shymbulak, Kok-Zhailau, BAO, Butakovka, Alma-Arasan and more.' } },
  { href: '/risk', icon: '📊', title: { ru: 'Анализ риска', kk: 'Тәуекел талдауы', en: 'Risk analysis' }, text: { ru: 'Прозрачная оценка: видно, откуда взялся каждый балл.', kk: 'Ашық баға: әр ұпайдың қайдан шыққаны көрінеді.', en: 'Transparent scoring: see where every point comes from.' } },
  { href: '/weather', icon: '⛅', title: { ru: 'Погода', kk: 'Ауа райы', en: 'Weather' }, text: { ru: 'Реальный прогноз Open-Meteo для точек маршрутов.', kk: 'Маршрут нүктелері үшін Open-Meteo нақты болжамы.', en: 'Live Open-Meteo forecast for route points.' } },
  { href: '/assistant', icon: '🤖', title: { ru: 'Rescue AI', kk: 'Rescue AI', en: 'Rescue AI' }, text: { ru: 'Помощник на Gemini с опорой на базу рекомендаций.', kk: 'Ұсыныстар базасына сүйенетін Gemini көмекшісі.', en: 'Gemini assistant grounded in a safety knowledge base.' } },
  { href: '/simulator', icon: '🎮', title: { ru: '3D-симулятор', kk: '3D симулятор', en: '3D simulator' }, text: { ru: 'Пройди маршрут и прими решения в сложных ситуациях.', kk: 'Маршруттан өтіп, қиын жағдайларда шешім қабылда.', en: 'Hike a route and make decisions in tough situations.' } },
];

export default function Home() {
  const { t, lang } = useApp();
  return (
    <main>
      <section className="relative overflow-hidden">
        {/* Иллюстрация гор (SVG). Фото можно добавить в /public/images/hero.jpg — см. README */}
        <svg className="absolute inset-x-0 bottom-0 h-[70%] w-full" viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#235f4d" /><stop offset="1" stopColor="#071a14" /></linearGradient>
            <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#363c41" /><stop offset="1" stopColor="#121416" /></linearGradient>
          </defs>
          <path d="M0 330 L180 170 L300 260 L470 90 L620 230 L760 120 L930 260 L1080 70 L1240 220 L1440 140 L1440 500 L0 500Z" fill="url(#g2)" opacity=".9" />
          <path d="M470 90 L430 128 L455 122 L478 140 L500 118 L520 128Z M1080 70 L1040 110 L1066 104 L1086 120 L1108 100 L1126 108Z" fill="#fff" opacity=".9" />
          <path d="M0 420 L220 300 L380 380 L560 260 L760 380 L960 290 L1180 390 L1440 300 L1440 500 L0 500Z" fill="url(#g1)" />
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 pb-40 pt-16 sm:px-6 sm:pt-24">
          <p className="animate-rise text-sm font-semibold uppercase tracking-widest text-glacier-300">{t('home.kicker')}</p>
          <h1 className="mt-3 max-w-3xl animate-rise font-display text-4xl font-extrabold leading-tight sm:text-6xl">{t('home.title')}</h1>
          <p className="mt-5 max-w-2xl animate-rise text-lg text-graphite-300">{t('home.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/planner" className="rounded-xl bg-glacier-400 px-5 py-3 font-semibold text-forest-950 hover:bg-glacier-300">{t('home.ctaPlan')}</Link>
            <Link href="/simulator" className="rounded-xl bg-white/10 px-5 py-3 font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">{t('home.ctaSim')}</Link>
            <a href="tel:112" className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-500">📞 112</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Link key={f.href} href={f.href} className="group rounded-2xl border border-white/10 bg-graphite-900/70 p-5 transition hover:-translate-y-0.5 hover:border-glacier-400/50">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 font-display text-lg font-bold group-hover:text-glacier-300">{f.title[lang]}</h3>
              <p className="mt-1 text-sm text-graphite-300">{f.text[lang]}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-forest-900/60 p-6">
          <h2 className="font-display text-xl font-bold">{t('home.why')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-graphite-300">{t('home.whyText')}</p>
        </div>
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
          <h2 className="font-display text-xl font-bold">SOS</h2>
          <p className="mt-3 text-sm leading-relaxed text-red-100">{t('sos.notSent')}</p>
          <div className="mt-4 flex gap-3">
            <Link href="/sos" className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-500">{t('nav.sos')}</Link>
            <Link href="/offline" className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20">{t('nav.offline')}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
