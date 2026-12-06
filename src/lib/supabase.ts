import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** true, если заданы переменные Supabase. Иначе приложение работает в демо-режиме (localStorage). */
export const supabaseConfigured = Boolean(url && anon && !url.includes('YOUR-PROJECT'));

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url as string, anon as string, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;

/** Заголовок авторизации для вызова наших API-маршрутов. */
export async function authHeader(): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
