'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { Button, Card, ErrorBox, Field, Page, inputCls } from '@/components/ui';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { grantAchievement } from '@/lib/store';
import { PhotoFigure } from '@/components/PhotoFigure';
import { PHOTOS } from '@/lib/photos';

export default function AuthPage() {
  const { t, enterDemo, refreshProfile } = useApp();
  const router = useRouter();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErr(null); setInfo(null);
    if (password.length < 8) { setErr(t('auth.password')); return; }
    setBusy(true);
    try {
      if (mode === 'up') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name.slice(0, 80) } } });
        if (error) throw error;
        if (!data.session) { setInfo(t('auth.checkEmail')); return; }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      await refreshProfile();
      await grantAchievement('first_steps');
      router.push('/dashboard');
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  const demo = async () => { enterDemo(name || 'Demo'); await grantAchievement('first_steps'); router.push('/dashboard'); };

  return (
    <Page title={t('auth.title')}>
      <div className="grid gap-6 md:grid-cols-2">
        {supabaseConfigured ? (
          <Card>
            <form onSubmit={submit} className="space-y-4">
              {mode === 'up' && <Field label={t('auth.name')}><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Field>}
              <Field label={t('auth.email')}><input className={inputCls} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
              <Field label={t('auth.password')}><input className={inputCls} type="password" required minLength={8} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
              {err && <ErrorBox>{err}</ErrorBox>}
              {info && <p className="rounded-lg bg-glacier-400/10 p-3 text-sm text-glacier-300">{info}</p>}
              <Button type="submit" disabled={busy} className="w-full">{busy ? t('common.loading') : mode === 'in' ? t('auth.signin') : t('auth.signup')}</Button>
              <button type="button" className="w-full text-sm text-glacier-300 hover:underline" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
                {mode === 'in' ? t('auth.switchToSignup') : t('auth.switchToSignin')}
              </button>
            </form>
          </Card>
        ) : (
          <Card>
            <p className="text-sm text-amber-300">{t('auth.demoNote')}</p>
            <div className="mt-4 space-y-3">
              <Field label={t('auth.name')}><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Field>
              <Button onClick={demo} className="w-full">{t('auth.demo')}</Button>
            </div>
          </Card>
        )}
        <Card className="text-sm text-graphite-300">
          <PhotoFigure photo={PHOTOS.bao} width={960} className="-mx-5 -mt-5 mb-5 h-48 rounded-t-panel sm:-mx-6 sm:-mt-6" />
          <p>{t('common.disclaimer')}</p>
          {supabaseConfigured && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="mb-2 text-amber-300">{t('auth.demoNote')}</p>
              <Button variant="ghost" onClick={demo}>{t('auth.demo')}</Button>
            </div>
          )}
        </Card>
      </div>
    </Page>
  );
}
