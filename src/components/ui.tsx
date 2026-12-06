'use client';
import type { ReactNode } from 'react';
import { useApp } from './AppProvider';

export function Page({ title, subtitle, children, badge }: { title: string; subtitle?: string; children: ReactNode; badge?: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <header className="mb-8 animate-rise border-b border-white/[0.07] pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-snow sm:text-[2rem]">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="mt-3 max-w-[68ch] text-[15px] leading-relaxed text-graphite-300">{subtitle}</p>}
      </header>
      {children}
    </main>
  );
}

/** Панель. tone="quiet" — второстепенная, tone="alert" — экстренная информация. */
export function Card({ children, className = '', tone = 'default' }: { children: ReactNode; className?: string; tone?: 'default' | 'quiet' | 'alert' }) {
  const t = {
    default: 'border-white/[0.08] bg-forest-900/80',
    quiet: 'border-white/[0.05] bg-white/[0.02]',
    alert: 'border-signal/40 bg-signal/[0.08]',
  }[tone];
  return <section className={`rounded-panel border p-5 sm:p-6 ${t} ${className}`}>{children}</section>;
}

export function DataBadge({ kind }: { kind: 'demo' | 'real' | 'cached' }) {
  const { t } = useApp();
  const styles = {
    demo: 'text-amber-200 border-amber-300/40',
    real: 'text-glacier-300 border-glacier-400/50',
    cached: 'text-orange-200 border-orange-300/40',
  };
  const dot = { demo: 'bg-amber-300', real: 'bg-glacier-400', cached: 'bg-orange-300' };
  const label = { demo: t('common.demo'), real: t('common.real'), cached: t('weather.cached') };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[kind]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[kind]}`} />
      {label[kind]}
    </span>
  );
}

export function Button({ children, onClick, variant = 'primary', disabled, type = 'button', className = '' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean; type?: 'button' | 'submit'; className?: string }) {
  const v = {
    primary: 'bg-glacier-400 text-forest-950 hover:bg-glacier-300',
    ghost: 'border border-white/15 text-snow hover:border-glacier-400/60 hover:text-glacier-200',
    danger: 'bg-signal text-white hover:brightness-110',
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${v} ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-graphite-300">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = 'w-full rounded-lg border border-white/10 bg-forest-950/80 px-3 py-2.5 text-snow outline-none transition-colors placeholder:text-graphite-500 focus:border-glacier-400';

export function ErrorBox({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-lg border border-signal/40 bg-signal/10 p-3 text-sm text-red-100">{children}</div>;
}
