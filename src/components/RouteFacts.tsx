'use client';
import { HAZARD_LABELS, type Route } from '@/lib/routes';
import { useApp } from './AppProvider';

export function RouteFacts({ r }: { r: Route }) {
  const { t, lang } = useApp();
  const item = (label: string, v: string | number | null, unit: string) => (
    <div className="rounded-lg bg-white/5 p-3">
      <div className="text-xs text-graphite-300">{label}</div>
      <div className="font-semibold">{v ?? '—'} {v != null ? unit : ''}</div>
    </div>
  );
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {item(t('common.difficulty'), r.difficulty, '/5')}
        {item(t('common.maxElev'), r.max_elevation_m, 'm')}
        {item(t('common.length'), r.length_km, 'km')}
        {item(t('common.duration'), r.duration_h, 'h')}
      </div>
      <p className="mt-2 text-xs text-graphite-500">* {t('common.approx')}{r.is_demo ? ` · ${t('common.demo')}` : ''}</p>
      {r.hazards.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {r.hazards.map((h) => <span key={h} className="rounded-full bg-orange-400/10 px-2.5 py-1 text-xs text-orange-200 ring-1 ring-orange-400/30">⚠ {HAZARD_LABELS[h]?.[lang] ?? h}</span>)}
        </div>
      )}
    </div>
  );
}
