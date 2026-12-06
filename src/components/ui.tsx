'use client';
import type { ReactNode } from 'react';
import { useApp } from './AppProvider';

export function Page({ title, subtitle, children, badge }: { title: string; subtitle?: string; children: ReactNode; badge?: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <div className="mb-6 animate-rise">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="mt-2 max-w-3xl text-sm text-graphite-300">{subtitle}</p>}
      </div>
      {children}
    </main>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-white/10 bg-graphite-900/70 p-5 shadow-xl backdrop-blur ${className}`}>{children}</section>;
}

export function DataBadge({ kind }: { kind: 'demo' | 'real' | 'cached' }) {
  const { t } = useApp();
  const styles = { demo: 'bg-amber-400/15 text-amber-300 ring-amber-400/40', real: 'bg-glacier-400/15 text-glacier-300 ring-glacier-400/40', cached: 'bg-orange-400/15 text-orange-300 ring-orange-400/40' };
  const label = { demo: t('common.demo'), real: t('common.real'), cached: t('weather.cached') };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${styles[kind]}`}>{label[kind]}</span>;
}

export function Button({ children, onClick, variant = 'primary', disabled, type = 'button', className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean; type?: 'button' | 'submit'; className?: string }) {
  const v = {
    primary: 'bg-glacier-400 text-forest-950 hover:bg-glacier-300',
    ghost: 'bg-white/5 text-white ring-1 ring-white/15 hover:bg-white/10',
    danger: 'bg-red-600 text-white hover:bg-red-500',
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${v} ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-graphite-300">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = 'w-full rounded-xl border border-white/10 bg-graphite-950 px-3 py-2 text-white outline-none focus:border-glacier-400';

export function ErrorBox({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{children}</div>;
}
