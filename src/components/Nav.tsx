'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LANGS, type DictKey } from '@/lib/i18n';
import { useApp } from './AppProvider';
import { Icon, Logo, type IconName } from './Icon';
import { loadPlan } from '@/lib/returnPlan';

const LINKS: { href: string; key: DictKey; icon: IconName }[] = [
  { href: '/planner', key: 'nav.planner', icon: 'compass' },
  { href: '/map', key: 'nav.map', icon: 'map' },
  { href: '/weather', key: 'nav.weather', icon: 'cloud' },
  { href: '/risk', key: 'nav.risk', icon: 'gauge' },
  { href: '/assistant', key: 'nav.assistant', icon: 'chat' },
  { href: '/simulator', key: 'nav.simulator', icon: 'cube' },
];

/** На телефоне — нижняя панель с самым нужным в пути. */
const MOBILE_TABS: { href: string; key: DictKey; icon: IconName }[] = [
  { href: '/map', key: 'nav.map', icon: 'map' },
  { href: '/weather', key: 'nav.weather', icon: 'cloud' },
  { href: '/risk', key: 'nav.risk', icon: 'gauge' },
  { href: '/assistant', key: 'nav.assistant', icon: 'chat' },
];

export function Nav() {
  const { t, lang, setLang, profile, signOut, online } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const [overdue, setOverdue] = useState(false);
  useEffect(() => {
    const check = () => { const p = loadPlan(); setOverdue(!!p && new Date(p.returnAt).getTime() < Date.now()); };
    check(); const id = setInterval(check, 60_000); return () => clearInterval(id);
  }, [path]);

  return (
    <>
      <header className="sticky top-0 z-[1100] border-b border-white/[0.07] bg-forest-950/90 backdrop-blur-md">
        {!online && (
          <div className="bg-amber-300 px-4 py-1.5 text-center text-xs font-medium text-forest-950">
            {t('common.offline')} <Link href="/offline" className="underline">{t('nav.offline')}</Link>
          </div>
        )}
        {overdue && path !== '/return' && (
          <Link href="/return" className="block bg-signal px-4 py-2 text-center text-sm font-semibold text-white">
            {{ ru: 'Контрольное время возвращения прошло. Отметьтесь, что вы в порядке', kk: 'Оралудың бақылау уақыты өтті. Бәрі жақсы екенін белгілеңіз', en: 'Your return deadline has passed. Check in that you are OK' }[lang]}
          </Link>
        )}
        <nav className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6" aria-label="Main">
          <Link href="/" className="mr-3 flex items-center gap-2.5">
            <Logo />
            <span className="hidden font-display text-[15px] font-bold leading-none tracking-tight sm:block">
              Mountain Rescue <span className="text-glacier-400">AI</span>
            </span>
          </Link>
          <div className="hidden flex-1 items-center gap-0.5 lg:flex">
            {LINKS.map((l) => {
              const active = path === l.href;
              return (
                <Link key={l.href} href={l.href} aria-current={active ? 'page' : undefined}
                  className={`relative px-3 py-2 text-sm transition-colors ${active ? 'text-snow' : 'text-graphite-300 hover:text-snow'}`}>
                  {t(l.key)}
                  {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-glacier-400" />}
                </Link>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden rounded-lg border border-white/10 p-0.5 sm:flex" role="group" aria-label="Language">
              {LANGS.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${lang === l.code ? 'bg-glacier-400 text-forest-950' : 'text-graphite-300 hover:text-snow'}`}>
                  {l.label}
                </button>
              ))}
            </div>
            <Link href="/sos" className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3 py-2 text-sm font-bold text-white hover:brightness-110">
              <Icon name="phone" size={16} /> SOS
            </Link>
            {profile ? (
              <Link href="/dashboard" className="hidden items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:border-glacier-400/60 sm:inline-flex">
                <Icon name="user" size={16} /> <span className="max-w-[9rem] truncate">{profile.display_name}</span>
                <span className="tabular text-glacier-300">{profile.points}</span>
              </Link>
            ) : (
              <Link href="/auth" className="hidden rounded-lg border border-white/10 px-3 py-2 text-sm hover:border-glacier-400/60 sm:inline-flex">{t('nav.login')}</Link>
            )}
            <button className="rounded-lg border border-white/10 p-2 lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </nav>
        {open && (
          <div className="border-t border-white/[0.07] bg-forest-950 px-4 pb-5 pt-3 lg:hidden">
            <div className="mb-4 flex gap-1">
              {LANGS.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)} className={`flex-1 rounded-md py-2 text-xs font-semibold ${lang === l.code ? 'bg-glacier-400 text-forest-950' : 'border border-white/10 text-graphite-300'}`}>{l.label}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {[...LINKS, { href: '/dashboard', key: 'nav.dashboard' as DictKey, icon: 'user' as IconName }, { href: '/offline', key: 'nav.offline' as DictKey, icon: 'book' as IconName }, { href: '/return', key: 'nav.return' as DictKey, icon: 'pin' as IconName }, { href: '/test', key: 'nav.test' as DictKey, icon: 'gauge' as IconName }, { href: '/results', key: 'nav.results' as DictKey, icon: 'gauge' as IconName }]
                .concat(profile?.role === 'admin' ? [{ href: '/admin', key: 'nav.admin' as DictKey, icon: 'gauge' as IconName }] : [])
                .map((l) => (
                  <Link key={l.href} href={l.href} className={`flex items-center gap-2 rounded-lg px-3 py-3 text-sm ${path === l.href ? 'bg-white/[0.06] text-glacier-300' : 'text-graphite-300'}`}>
                    <Icon name={l.icon} size={18} /> {t(l.key)}
                  </Link>
                ))}
            </div>
            <div className="mt-3 border-t border-white/[0.07] pt-3 text-sm">
              {profile ? <button onClick={signOut} className="px-3 py-2 text-graphite-300">{t('nav.logout')}</button> : <Link href="/auth" className="px-3 py-2 text-glacier-300">{t('nav.login')}</Link>}
            </div>
          </div>
        )}
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-[1100] border-t border-white/[0.08] bg-forest-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label="Quick">
        <div className="grid grid-cols-5">
          {MOBILE_TABS.slice(0, 2).map((l) => <Tab key={l.href} href={l.href} icon={l.icon} active={path === l.href} label={t(l.key)} />)}
          <Link href="/sos" className="flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold text-signal">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-signal text-white"><Icon name="phone" size={18} /></span>
            SOS
          </Link>
          {MOBILE_TABS.slice(2).map((l) => <Tab key={l.href} href={l.href} icon={l.icon} active={path === l.href} label={t(l.key)} />)}
        </div>
      </nav>
    </>
  );
}

function Tab({ href, icon, label, active }: { href: string; icon: IconName; label: string; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] ${active ? 'text-glacier-300' : 'text-graphite-300'}`}>
      <Icon name={icon} size={20} />
      <span className="max-w-full truncate px-1">{label}</span>
    </Link>
  );
}

export function Footer() {
  const { t, profile } = useApp();
  return (
    <footer className="border-t border-white/[0.07] px-4 pb-24 pt-10 text-sm text-graphite-300 sm:px-6 lg:pb-10">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1fr_auto]">
        <div className="max-w-[62ch]">
          <div className="mb-3 flex items-center gap-2.5 text-snow"><Logo size={24} /><span className="font-display text-sm font-bold">Mountain Rescue AI</span></div>
          <p className="leading-relaxed">{t('common.disclaimer')}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/offline" className="hover:text-snow">{t('nav.offline')}</Link>
          <Link href="/return" className="hover:text-snow">{t('nav.return')}</Link>
          <Link href="/test" className="hover:text-snow">{t('nav.test')}</Link>
          <Link href="/survey" className="hover:text-snow">{t('nav.survey')}</Link>
          <Link href="/results" className="hover:text-snow">{t('nav.results')}</Link>
          <Link href="/dashboard" className="hover:text-snow">{t('nav.dashboard')}</Link>
          {profile?.role === 'admin' && <Link href="/admin" className="hover:text-snow">{t('nav.admin')}</Link>}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="hover:text-snow">Open-Meteo</a>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="hover:text-snow">© OpenStreetMap</a>
        </div>
      </div>
    </footer>
  );
}
