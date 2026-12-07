'use client';
import Link from 'next/link';
import { useApp } from '@/components/AppProvider';
import { ElevationProfile } from '@/components/ElevationProfile';
import { Icon, type IconName } from '@/components/Icon';
import { PhotoFigure } from '@/components/PhotoFigure';
import { PHOTOS } from '@/lib/photos';
import type { Tri } from '@/lib/i18n';

const STEPS: { href: string; icon: IconName; title: Tri; text: Tri }[] = [
  { href: '/weather', icon: 'cloud', title: { ru: 'Проверьте погоду в точке маршрута', kk: 'Маршрут нүктесіндегі ауа райын тексеріңіз', en: 'Check the weather on the route' }, text: { ru: 'Прогноз для высоты, а не для города: ветер, осадки, гроза, закат.', kk: 'Қала үшін емес, биіктік үшін болжам: жел, жауын, найзағай, күн бату.', en: 'A forecast for the altitude, not the city: wind, precipitation, storms, sunset.' } },
  { href: '/risk', icon: 'gauge', title: { ru: 'Оцените риск', kk: 'Тәуекелді бағалаңыз', en: 'Assess the risk' }, text: { ru: 'Опыт, снаряжение, группа и время выхода — с объяснением каждого балла.', kk: 'Тәжірибе, жабдық, топ және шығу уақыты — әр ұпайдың түсіндірмесімен.', en: 'Experience, gear, group and start time — every point explained.' } },
  { href: '/planner', icon: 'compass', title: { ru: 'Выберите маршрут по силам', kk: 'Шамаңызға сай маршрут таңдаңыз', en: 'Pick a route you can handle' }, text: { ru: 'Планировщик отсеет слишком длинные и сложные варианты.', kk: 'Жоспарлаушы тым ұзақ және күрделі нұсқаларды алып тастайды.', en: 'The planner filters out routes that are too long or hard.' } },
  { href: '/sos', icon: 'phone', title: { ru: 'В пути держите SOS под рукой', kk: 'Жолда SOS-ты қолыңызда ұстаңыз', en: 'Keep SOS at hand on the trail' }, text: { ru: 'Координаты для 112 и инструкции, которые открываются без интернета.', kk: '112 үшін координаталар және интернетсіз ашылатын нұсқаулар.', en: 'Coordinates for 112 and guides that open offline.' } },
];

export default function Home() {
  const { t, lang } = useApp();
  return (
    <main>
      {/* Hero: заголовок + живой профиль высот */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <h1 className="animate-rise font-display text-[2.1rem] font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            {t('home.title')}
          </h1>
          <div className="animate-rise [animation-delay:120ms]">
            <p className="max-w-[46ch] text-[17px] leading-relaxed text-graphite-300">{t('home.subtitle')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/planner" className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-glacier-400 px-5 font-semibold text-forest-950 hover:bg-glacier-300">
                <Icon name="compass" size={18} /> {t('home.ctaPlan')}
              </Link>
              <Link href="/simulator" className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/15 px-5 font-semibold hover:border-glacier-400/60">
                <Icon name="cube" size={18} /> {t('home.ctaSim')}
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-10 sm:mt-14">
          <ElevationProfile />
        </div>
      </section>

      {/* Места, куда чаще всего ходят из города */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-[26ch] font-display text-2xl font-bold leading-tight sm:text-3xl">
            {{ ru: 'Куда идут из Алматы в выходные', kk: 'Демалыста Алматыдан қайда барады', en: 'Where Almaty heads on weekends' }[lang]}
          </h2>
          <Link href="/map" className="inline-flex items-center gap-2 text-sm font-semibold text-glacier-300 hover:text-glacier-200"><Icon name="map" size={18} /> {{ ru: 'Открыть карту маршрутов', kk: 'Маршрут картасын ашу', en: 'Open the route map' }[lang]}</Link>
        </div>
        <div className="mt-8 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] lg:grid-cols-4">
          <PhotoFigure photo={PHOTOS.bao} width={1920} className="col-span-2 row-span-2 rounded-panel" />
          <PhotoFigure photo={PHOTOS.kokZhailau} className="col-span-2 rounded-panel" />
          <PhotoFigure photo={PHOTOS.medeu} width={960} className="rounded-panel" />
          <PhotoFigure photo={PHOTOS.shymbulak} width={960} className="rounded-panel" />
        </div>
      </section>

      {/* Последовательность подготовки — здесь нумерация отражает реальный порядок действий */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 className="max-w-[24ch] font-display text-2xl font-bold leading-tight sm:text-3xl">
          {{ ru: 'Четыре шага перед выходом в горы', kk: 'Тауға шығар алдындағы төрт қадам', en: 'Four steps before you head out' }[lang]}
        </h2>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-panel border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.href} className="bg-forest-950">
              <Link href={s.href} className="group flex h-full flex-col p-6 transition-colors hover:bg-forest-900">
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl font-bold text-glacier-400/80">{i + 1}</span>
                  <Icon name={s.icon} size={22} className={s.href === '/sos' ? 'text-signal' : 'text-graphite-300 group-hover:text-glacier-300'} />
                </div>
                <h3 className="mt-6 text-lg font-semibold leading-snug">{s.title[lang]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite-300">{s.text[lang]}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto mb-16 grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-2">
        <Link href="/return" className="flex items-start gap-4 rounded-panel border border-white/[0.08] p-6 hover:border-glacier-400/40">
          <Icon name="pin" size={26} className="mt-1 shrink-0 text-glacier-400" />
          <div>
            <h3 className="font-semibold">{t('nav.return')}</h3>
            <p className="mt-1 text-sm text-graphite-300">{{ ru: 'Сообщите близким, когда вернётесь, и поставьте напоминание в календарь. Если не отметитесь — они будут знать, что делать.', kk: 'Жақындарыңызға қашан оралатыныңызды айтып, күнтізбеге еске салғыш қойыңыз. Белгі қоймасаңыз — олар не істеу керегін біледі.', en: 'Tell family when you will be back and set a calendar reminder. If you do not check in, they will know what to do.' }[lang]}</p>
          </div>
        </Link>
        <Link href="/test" className="flex items-start gap-4 rounded-panel border border-white/[0.08] p-6 hover:border-glacier-400/40">
          <Icon name="gauge" size={26} className="mt-1 shrink-0 text-glacier-400" />
          <div>
            <h3 className="font-semibold">{{ ru: 'Участвуйте в исследовании', kk: 'Зерттеуге қатысыңыз', en: 'Take part in the study' }[lang]}</h3>
            <p className="mt-1 text-sm text-graphite-300">{{ ru: 'Тест из 10 вопросов до и после симулятора и короткая анкета. Ответы анонимные.', kk: 'Симулятордан бұрын және кейін 10 сұрақтық тест және қысқа сауалнама. Жауаптар жасырын.', en: 'A 10-question test before and after the simulator, plus a short survey. Answers are anonymous.' }[lang]}</p>
          </div>
        </Link>
      </section>

      {/* Тренировка и помощник — асимметричная пара */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="relative min-h-[320px] overflow-hidden rounded-panel border border-white/[0.08]">
          <div className="absolute inset-0"><PhotoFigure photo={PHOTOS.talgar} showCaption={false} className="h-full" /></div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/70 to-transparent" />
          <div className="pointer-events-none relative max-w-[34ch] p-7 sm:p-9 [&_a]:pointer-events-auto">
            <h2 className="font-display text-2xl font-bold leading-tight">{{ ru: 'Отработайте решения до того, как они понадобятся', kk: 'Шешімдерді қажет болмай тұрып жаттықтырыңыз', en: 'Practise decisions before you need them' }[lang]}</h2>
            <p className="mt-3 text-graphite-300">{{ ru: 'Гроза на гребне, темнота, травма друга — 3D-симулятор с разбором ошибок.', kk: 'Жотадағы найзағай, қараңғылық, достың жарақаты — қателерді талдайтын 3D симулятор.', en: 'A storm on the ridge, nightfall, a friend’s injury — a 3D simulator that explains your mistakes.' }[lang]}</p>
            <Link href="/simulator" className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-glacier-400 px-5 font-semibold text-forest-950 hover:bg-glacier-300"><Icon name="cube" size={18} /> {t('sim.start')}</Link>
          </div>
        </div>
        <Link href="/assistant" className="group flex flex-col justify-between rounded-panel border border-white/[0.08] p-7 hover:border-glacier-400/40">
          <div>
            <Icon name="chat" size={26} className="text-glacier-400" />
            <h2 className="mt-5 font-display text-xl font-bold leading-tight">{t('ai.title')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite-300">{{ ru: 'Спросите на казахском, русском или английском. Помощник опирается на рекомендации спасателей и предупреждает о своих ограничениях.', kk: 'Қазақша, орысша немесе ағылшынша сұраңыз. Көмекші құтқарушылардың ұсыныстарына сүйенеді және өз шектеулерін ескертеді.', en: 'Ask in Kazakh, Russian or English. The assistant relies on rescuers’ guidance and is upfront about its limits.' }[lang]}</p>
          </div>
          <span className="mt-6 text-sm font-semibold text-glacier-300">{t('ai.send')}</span>
        </Link>
      </section>

      {/* Контекст и экстренный блок */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="font-display text-2xl font-bold">{t('home.why')}</h2>
          <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-graphite-300">{t('home.whyText')}</p>
        </div>
        <div className="rounded-panel border border-signal/40 bg-signal/[0.07] p-6">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-signal text-white"><Icon name="phone" /></span>
            <div>
              <p className="font-display text-3xl font-bold">112</p>
              <p className="mt-2 text-sm leading-relaxed text-red-100/90">{t('sos.notSent')}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="tel:112" className="inline-flex min-h-[42px] items-center rounded-lg bg-signal px-4 text-sm font-bold text-white">{t('sos.call')}</a>
            <Link href="/sos" className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 px-4 text-sm font-semibold">{t('sos.locate')}</Link>
            <Link href="/offline" className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 px-4 text-sm font-semibold">{t('nav.offline')}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
