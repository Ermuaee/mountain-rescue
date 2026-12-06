'use client';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { LEVEL_COLORS, type RiskResult } from '@/lib/risk';
import { useApp } from './AppProvider';

export function RiskView({ result }: { result: RiskResult }) {
  const { t, lang } = useApp();
  const color = LEVEL_COLORS[result.level];
  const data = result.factors.map((f) => ({ name: f.label[lang], points: Math.round(f.points * 10) / 10, max: f.max }));
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="grid h-24 w-24 place-items-center rounded-full text-3xl font-extrabold text-forest-950" style={{ background: color }}>{result.score}</div>
        <div>
          <div className="text-sm text-graphite-300">/ 100</div>
          <div className="font-display text-2xl font-bold" style={{ color }}>{t(`risk.level.${result.level}`)}</div>
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" stroke="#b5bcc1" fontSize={12} />
            <YAxis type="category" dataKey="name" width={150} stroke="#b5bcc1" fontSize={11} />
            <Tooltip contentStyle={{ background: '#1b1f22', border: '1px solid #ffffff22' }} formatter={(v, _n, p) => [`${v} / ${(p.payload as { max: number }).max}`, '']} />
            <Bar dataKey="points" radius={[0, 6, 6, 0]}>
              {data.map((d, i) => <Cell key={i} fill={d.points / d.max > 0.6 ? '#fb923c' : d.points > 0 ? '#facc15' : '#2dd4bf'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-2">
        {result.factors.map((f) => (
          <li key={f.id} className="rounded-lg bg-white/5 p-3">
            <div className="flex items-center justify-between gap-2 text-sm font-semibold">
              <span>{f.label[lang]}</span>
              <span className="tabular-nums text-graphite-300">{Math.round(f.points * 10) / 10} / {f.max}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-glacier-400" style={{ width: `${(100 * f.points) / f.max}%` }} /></div>
            <p className="mt-2 text-sm text-graphite-300">{f.explain[lang]}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
