import { authHeader } from './supabase';
import { searchSafety } from './safety';
import type { Lang } from './i18n';

export type AIReply =
  | { kind: 'ai'; text: string }
  | { kind: 'fallback'; reason: string; entries: { id: string; title: string; body: string }[] };

/** Вызов серверного AI-эндпоинта. Ключ Gemini хранится только на сервере. Без сети — локальная база. */
export async function askAI(messages: { role: 'user' | 'assistant'; content: string }[], lang: Lang, mode: 'chat' | 'plan' | 'sim' = 'chat'): Promise<AIReply> {
  const last = messages[messages.length - 1]?.content ?? '';
  const local = (reason: string): AIReply => ({ kind: 'fallback', reason, entries: searchSafety(last).map((e) => ({ id: e.id, title: e.title[lang], body: e.body[lang] })) });
  if (typeof navigator !== 'undefined' && !navigator.onLine) return local('offline');
  try {
    const res = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await authHeader()) }, body: JSON.stringify({ messages, lang, mode }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return local(data.error || `HTTP ${res.status}`);
    if (data.source === 'gemini' && data.text) return { kind: 'ai', text: data.text };
    return { kind: 'fallback', reason: data.reason || 'fallback', entries: data.entries || [] };
  } catch {
    return local('network');
  }
}

/** Убирает markdown-разметку из ответа модели: **жирный** → текст, "* пункт" → "• пункт". */
export function cleanAIText(s: string) {
  return s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
