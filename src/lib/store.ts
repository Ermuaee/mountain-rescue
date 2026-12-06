/**
 * Слой данных. Если Supabase настроен и пользователь вошёл — работаем с БД (под защитой RLS).
 * Иначе — ДЕМО-режим: всё хранится в localStorage этого браузера и помечается как демо.
 */
import { supabase } from './supabase';
import { DEMO_ROUTES, type Route } from './routes';

export type Profile = { id: string; display_name: string; experience: number; fitness: number; role: 'user' | 'admin'; points: number; is_demo: boolean };
export type Trip = { id: string; route_slug: string; planned_date: string | null; status: 'planned' | 'completed' | 'cancelled'; risk_score: number | null; risk_level: string | null; notes: string | null; is_demo: boolean; created_at: string };
export type SimResult = { id: string; score: number; max_score: number; mistakes: { id: string; category: string }[]; scenarios: string[]; duration_s: number; is_demo: boolean; created_at: string };
export type RiskRecord = { route_slug: string; score: number; level: string; factors: unknown; weather_snapshot?: unknown };

const LS = 'mra_demo_v1';
type DemoDB = { profile: Profile | null; trips: Trip[]; sims: SimResult[]; risks: (RiskRecord & { created_at: string })[]; achievements: string[]; routes: Route[] | null };
const emptyDB = (): DemoDB => ({ profile: null, trips: [], sims: [], risks: [], achievements: [], routes: null });

function readDB(): DemoDB {
  if (typeof window === 'undefined') return emptyDB();
  try { return { ...emptyDB(), ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch { return emptyDB(); }
}
function writeDB(db: DemoDB) { try { localStorage.setItem(LS, JSON.stringify(db)); } catch { /* квота */ } }
const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now() + Math.random()));

async function sbUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

// ---------- Профиль ----------
export function demoLogin(name: string): Profile {
  const db = readDB();
  db.profile = db.profile ?? { id: 'demo-user', display_name: name || 'Demo', experience: 0, fitness: 3, role: 'admin', points: 0, is_demo: true };
  writeDB(db);
  return db.profile;
}
export function demoLogout() { const db = readDB(); db.profile = null; writeDB(db); }
export function getDemoProfile() { return readDB().profile; }

export async function getProfile(): Promise<Profile | null> {
  const u = await sbUser();
  if (u && supabase) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', u.id).single();
    if (error) throw error;
    return { ...data, is_demo: false } as Profile;
  }
  return readDB().profile;
}

export async function updateProfile(p: Partial<Pick<Profile, 'display_name' | 'experience' | 'fitness'>>) {
  const u = await sbUser();
  if (u && supabase) {
    const { error } = await supabase.from('profiles').update(p).eq('id', u.id);
    if (error) throw error;
    return;
  }
  const db = readDB(); if (db.profile) { db.profile = { ...db.profile, ...p }; writeDB(db); }
}

export async function addPoints(delta: number) {
  delta = Math.max(0, Math.min(200, Math.round(delta)));
  const u = await sbUser();
  if (u && supabase) { const { error } = await supabase.rpc('add_points', { delta }); if (error) throw error; return; }
  const db = readDB(); if (db.profile) { db.profile.points += delta; writeDB(db); }
}

// ---------- Достижения ----------
export async function grantAchievement(code: string): Promise<boolean> {
  const u = await sbUser();
  if (u && supabase) {
    const { error } = await supabase.from('achievements').insert({ code });
    return !error; // дубликат = уже есть
  }
  const db = readDB();
  if (!db.profile || db.achievements.includes(code)) return false;
  db.achievements.push(code); writeDB(db); return true;
}
export async function listAchievements(): Promise<string[]> {
  const u = await sbUser();
  if (u && supabase) { const { data } = await supabase.from('achievements').select('code'); return (data ?? []).map((r) => r.code as string); }
  return readDB().achievements;
}

// ---------- Походы ----------
export async function saveTrip(t: Pick<Trip, 'route_slug' | 'planned_date' | 'risk_score' | 'risk_level' | 'notes'>) {
  const u = await sbUser();
  if (u && supabase) { const { error } = await supabase.from('trips').insert(t); if (error) throw error; return; }
  const db = readDB(); db.trips.unshift({ ...t, id: uid(), status: 'planned', is_demo: true, created_at: new Date().toISOString() }); writeDB(db);
}
export async function setTripStatus(id: string, status: Trip['status']) {
  const u = await sbUser();
  if (u && supabase) { const { error } = await supabase.from('trips').update({ status }).eq('id', id); if (error) throw error; return; }
  const db = readDB(); db.trips = db.trips.map((t) => (t.id === id ? { ...t, status } : t)); writeDB(db);
}
export async function listTrips(): Promise<Trip[]> {
  const u = await sbUser();
  if (u && supabase) { const { data, error } = await supabase.from('trips').select('*').eq('user_id', u.id).order('created_at', { ascending: false }).limit(100); if (error) throw error; return data as Trip[]; }
  return readDB().trips;
}

// ---------- Симулятор ----------
export async function saveSim(r: Omit<SimResult, 'id' | 'is_demo' | 'created_at'>) {
  const u = await sbUser();
  if (u && supabase) { const { error } = await supabase.from('sim_results').insert(r); if (error) throw error; return; }
  const db = readDB(); db.sims.unshift({ ...r, id: uid(), is_demo: true, created_at: new Date().toISOString() }); writeDB(db);
}
export async function listSims(): Promise<SimResult[]> {
  const u = await sbUser();
  if (u && supabase) { const { data, error } = await supabase.from('sim_results').select('*').eq('user_id', u.id).order('created_at', { ascending: false }).limit(100); if (error) throw error; return data as SimResult[]; }
  return readDB().sims;
}

// ---------- Оценки риска ----------
export async function saveRisk(r: RiskRecord) {
  const u = await sbUser();
  if (u && supabase) { const { error } = await supabase.from('risk_assessments').insert(r); if (error) throw error; return; }
  const db = readDB(); db.risks.unshift({ ...r, created_at: new Date().toISOString() }); db.risks = db.risks.slice(0, 50); writeDB(db);
}

// ---------- Маршруты ----------
export async function listRoutes(): Promise<{ routes: Route[]; source: 'db' | 'builtin' }> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('routes').select('*').order('difficulty');
      if (!error && data && data.length) return { routes: data as Route[], source: 'db' };
    } catch { /* офлайн — используем встроенные */ }
  }
  const local = readDB().routes;
  return { routes: local ?? DEMO_ROUTES, source: 'builtin' };
}

// ---------- Админ ----------
export type AdminStats = { users: number; trips: number; trips_demo: number; sims: number; sims_demo: number; avg_sim_pct: number | null; risk_checks: number; by_route: { route_slug: string; n: number }[]; by_level: { level: string; n: number }[] };

export async function adminStats(): Promise<{ stats: AdminStats; source: 'db' | 'local' }> {
  const u = await sbUser();
  if (u && supabase) {
    const { data, error } = await supabase.rpc('admin_stats');
    if (error) throw error;
    return { stats: data as AdminStats, source: 'db' };
  }
  const db = readDB();
  const count = <T,>(arr: T[], key: (x: T) => string) => Object.entries(arr.reduce<Record<string, number>>((m, x) => { m[key(x)] = (m[key(x)] || 0) + 1; return m; }, {}));
  return {
    source: 'local',
    stats: {
      users: db.profile ? 1 : 0,
      trips: db.trips.length, trips_demo: db.trips.length,
      sims: db.sims.length, sims_demo: db.sims.length,
      avg_sim_pct: db.sims.length ? Math.round(db.sims.reduce((s, x) => s + (100 * x.score) / x.max_score, 0) / db.sims.length) : null,
      risk_checks: db.risks.length,
      by_route: count(db.trips, (t) => t.route_slug).map(([route_slug, n]) => ({ route_slug, n })),
      by_level: count(db.risks, (r) => r.level).map(([level, n]) => ({ level, n })),
    },
  };
}

export async function upsertRoute(r: Route) {
  const u = await sbUser();
  if (u && supabase) {
    const { id, ...rest } = r;
    const { error } = await supabase.from('routes').upsert({ ...rest, ...(id ? { id } : {}), updated_at: new Date().toISOString() }, { onConflict: 'slug' });
    if (error) throw error; return;
  }
  const db = readDB(); const list = db.routes ?? [...DEMO_ROUTES];
  const i = list.findIndex((x) => x.slug === r.slug);
  if (i >= 0) list[i] = r; else list.push(r);
  db.routes = list; writeDB(db);
}
export async function deleteRoute(slug: string) {
  const u = await sbUser();
  if (u && supabase) { const { error } = await supabase.from('routes').delete().eq('slug', slug); if (error) throw error; return; }
  const db = readDB(); db.routes = (db.routes ?? [...DEMO_ROUTES]).filter((x) => x.slug !== slug); writeDB(db);
}

/** Генерация явно помеченных демонстрационных записей (is_demo = true) для показа статистики. */
export async function seedDemoActivity(n = 12) {
  const routes = DEMO_ROUTES.map((r) => r.slug);
  const levels = ['low', 'moderate', 'high', 'extreme'];
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  const u = await sbUser();
  const trips = Array.from({ length: n }, () => ({ route_slug: pick(routes), planned_date: null, status: 'completed' as const, risk_score: Math.round(Math.random() * 80), risk_level: pick(levels), notes: 'DEMO', is_demo: true }));
  const sims = Array.from({ length: n }, () => ({ score: Math.floor(Math.random() * 6), max_score: 5, mistakes: [], scenarios: [], duration_s: 200 + Math.floor(Math.random() * 300), is_demo: true }));
  const risks = Array.from({ length: n }, () => ({ route_slug: pick(routes), score: Math.round(Math.random() * 90), level: pick(levels), factors: [], is_demo: true }));
  if (u && supabase) {
    const e1 = await supabase.from('trips').insert(trips); if (e1.error) throw e1.error;
    const e2 = await supabase.from('sim_results').insert(sims.map((s) => ({ ...s, score: Math.min(s.score, 5) }))); if (e2.error) throw e2.error;
    const e3 = await supabase.from('risk_assessments').insert(risks); if (e3.error) throw e3.error;
    return;
  }
  const db = readDB(); const now = new Date().toISOString();
  db.trips.push(...trips.map((t) => ({ ...t, id: uid(), created_at: now })));
  db.sims.push(...sims.map((s) => ({ ...s, id: uid(), created_at: now })));
  db.risks.push(...risks.map((r) => ({ ...r, created_at: now })));
  writeDB(db);
}

export async function clearDemoActivity() {
  const u = await sbUser();
  if (u && supabase) {
    for (const t of ['trips', 'sim_results', 'risk_assessments']) {
      const { error } = await supabase.from(t).delete().eq('is_demo', true); if (error) throw error;
    }
    return;
  }
  const db = readDB();
  db.trips = db.trips.filter((t) => t.notes !== 'DEMO');
  db.sims = db.sims.filter((s) => s.scenarios.length > 0);
  db.risks = db.risks.filter((r) => Array.isArray(r.factors) && (r.factors as unknown[]).length > 0);
  writeDB(db);
}
