'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { dict, type DictKey, type Lang } from '@/lib/i18n';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { addPoints, demoLogin, demoLogout, getProfile, grantAchievement, type Profile } from '@/lib/store';
import { ACHIEVEMENTS } from '@/lib/gamification';

type Toast = { id: number; text: string };
type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: DictKey) => string;
  profile: Profile | null;
  loadingProfile: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  enterDemo: (name: string) => void;
  /** Начислить баллы и (опционально) достижение. Безопасно вызывать без входа — просто ничего не произойдёт. */
  reward: (points: number, achievement?: string) => Promise<void>;
  toast: (text: string) => void;
  online: boolean;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside provider');
  return c;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ru');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingProfile, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    try { const l = localStorage.getItem('mra_lang') as Lang | null; if (l && ['ru', 'kk', 'en'].includes(l)) setLangState(l); } catch { /* */ }
    setOnline(navigator.onLine);
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem('mra_lang', l); } catch { /* */ } };
  const t = useCallback((k: DictKey) => dict[k]?.[lang] ?? dict[k]?.ru ?? k, [lang]);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x, { id, text }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 3500);
  }, []);

  const refreshProfile = useCallback(async () => {
    try { setProfile(await getProfile()); } catch (e) { console.error(e); setProfile(null); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    refreshProfile();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange(() => { refreshProfile(); });
    return () => data.subscription.unsubscribe();
  }, [refreshProfile]);

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    demoLogout();
    setProfile(null);
  };

  const enterDemo = (name: string) => { setProfile(demoLogin(name)); };

  const reward = useCallback(async (points: number, achievement?: string) => {
    if (!profile) return;
    try {
      if (points > 0) await addPoints(points);
      if (achievement) {
        const isNew = await grantAchievement(achievement);
        if (isNew && ACHIEVEMENTS[achievement]) toast(`${ACHIEVEMENTS[achievement].icon} ${ACHIEVEMENTS[achievement].title[lang]}`);
      }
      if (points > 0) toast(`+${points} ⭐`);
      await refreshProfile();
    } catch (e) { console.error('reward failed', e); }
  }, [profile, lang, toast, refreshProfile]);

  return (
    <AppCtx.Provider value={{ lang, setLang, t, profile, loadingProfile, refreshProfile, signOut, enterDemo, reward, toast, online }}>
      {children}
      <div className="fixed bottom-24 right-4 lg:bottom-4 z-[1200] flex flex-col gap-2" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className="animate-rise rounded-xl bg-graphite-900/95 px-4 py-3 text-sm text-white shadow-lg ring-1 ring-glacier-400/40">{x.text}</div>
        ))}
      </div>
      {!supabaseConfigured && <span className="sr-only">demo mode</span>}
    </AppCtx.Provider>
  );
}
