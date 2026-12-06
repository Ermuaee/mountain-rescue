'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { LANGS, type DictKey } from '@/lib/i18n';
import { useApp } from './AppProvider';

const LINKS: { href: string; key: DictKey }[] = [
  { href: '/planner', key: 'nav.planner' },
  { href: '/map', key: 'nav.map' },
  { href: '/risk', key: 'nav.risk' },
  { href: '/weather', key: 'nav.weather' },
  { href: '/assistant', key: 'nav.assistant' },
  { href: '/simulator', key: 'nav.simulator' },
];

export function Nav() {
  const { t, lang, setLang, profile, signOut, online } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const link = (href: string, key: DictKey) => (
    <Link key={href} href={href} onClick={() => setOpen(false)}
      className={`rounded-lg px-3 py-2 text-sm transition hover:bg-white/10 ${path === href ? 'bg-white/10 text-glacier-300' : 'text-graphite-300'}`}>
      {t(key)}
    </Link>
  );

  return (
    <header className="sticky top-0 z-[900] border-b border-white/10 bg-forest-950/85 backdrop-blur">
      {!online && <div className="bg-orange-500/90 px-4 py-1.5 text-center text-xs font-medium text-black">{t('common.offline')} <Link href="/offline" className="underline">{t('nav.offline')}</Link></div>}
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
        <Link href="/" className="mr-2 flex items-center gap-2 font-display font-bold text-white">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden><path d="M2 26 12 9l5 8 4-6 9 15Z" fill="#2dd4bf" /><path d="M10.5 11.5 12 9l1.6 2.6Z" fill="#fff" /></svg>
          <span className="hidden sm:inline">Mountain Rescue AI</span>
        </Link>
        <div className="hidden flex-1 items-center gap-1 lg:flex">{LINKS.map((l) => link(l.href, l.key))}</div>
        <div className="ml-auto flex items-center gap-2">
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as typeof lang)} className="rounded-lg bg-white/5 px-2 py-1.5 text-xs text-white ring-1 ring-white/15">
            {LANGS.map((l) => <option key={l.code} value={l.code} className="bg-graphite-900">{l.label}</option>)}
          </select>
          <Link href="/sos" className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-red-500">SOS</Link>
          {profile ? (
            <>
              <Link href="/dashboard" className="hidden rounded-lg px-3 py-1.5 text-sm text-white ring-1 ring-white/15 hover:bg-white/10 sm:inline">{profile.display_name} · {profile.points}⭐</Link>
              <button onClick={signOut} className="hidden text-xs text-graphite-300 hover:text-white sm:inline">{t('nav.logout')}</button>
            </>
          ) : (
            <Link href="/auth" className="rounded-lg px-3 py-1.5 text-sm text-white ring-1 ring-white/15 hover:bg-white/10">{t('nav.login')}</Link>
          )}
          <button className="rounded-lg p-2 text-white ring-1 ring-white/15 lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        </div>
      </nav>
      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 px-4 pb-4 pt-2 lg:hidden">
          {LINKS.map((l) => link(l.href, l.key))}
          {link('/dashboard', 'nav.dashboard')}
          {profile?.role === 'admin' && link('/admin', 'nav.admin')}
          {link('/offline', 'nav.offline')}
          {profile && <button onClick={() => { signOut(); setOpen(false); }} className="rounded-lg px-3 py-2 text-left text-sm text-graphite-300">{t('nav.logout')}</button>}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t, profile } = useApp();
  return (
    <footer className="border-t border-white/10 bg-forest-950 px-4 py-8 text-xs text-graphite-300 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl">{t('common.disclaimer')}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/offline" className="hover:text-white">{t('nav.offline')}</Link>
          <Link href="/dashboard" className="hover:text-white">{t('nav.dashboard')}</Link>
          {profile?.role === 'admin' && <Link href="/admin" className="hover:text-white">{t('nav.admin')}</Link>}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="hover:text-white">Weather: Open-Meteo</a>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="hover:text-white">© OpenStreetMap</a>
        </div>
      </div>
    </footer>
  );
}
