import { NextResponse } from 'next/server';
import { callGemini, rateLimited, systemPrompt, userFromRequest, type ChatMsg } from '@/lib/server/ai';
import { searchSafety } from '@/lib/safety';
import type { Lang } from '@/lib/i18n';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const LANGS: Lang[] = ['ru', 'kk', 'en'];
const MODES = ['chat', 'plan', 'sim'] as const;

export async function POST(req: Request) {
  let body: { messages?: unknown; lang?: unknown; mode?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }

  const lang: Lang = LANGS.includes(body.lang as Lang) ? (body.lang as Lang) : 'ru';
  const mode = MODES.includes(body.mode as (typeof MODES)[number]) ? (body.mode as (typeof MODES)[number]) : 'chat';

  // Валидация сообщений
  if (!Array.isArray(body.messages) || body.messages.length === 0) return NextResponse.json({ error: 'messages required' }, { status: 400 });
  const messages: ChatMsg[] = body.messages
    .slice(-12)
    .filter((m): m is ChatMsg => !!m && typeof m === 'object' && ['user', 'assistant'].includes((m as ChatMsg).role) && typeof (m as ChatMsg).content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') return NextResponse.json({ error: 'last message must be from user' }, { status: 400 });

  // Авторизация и лимиты
  const user = await userFromRequest(req);
  if (process.env.AI_REQUIRE_AUTH === 'true' && !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(user?.id ?? ip)) return NextResponse.json({ error: 'Too many requests, try again in a minute' }, { status: 429 });

  try {
    const text = await callGemini(systemPrompt(lang, mode), messages);
    return NextResponse.json({ text, source: 'gemini' });
  } catch (e) {
    // Fallback: встроенная база рекомендаций без AI
    const q = messages[messages.length - 1].content;
    const entries = searchSafety(q);
    const reason = e instanceof Error && e.message === 'NO_KEY' ? 'no_key' : 'ai_error';
    if (reason === 'ai_error') console.error('[assistant] Gemini error:', e instanceof Error ? e.message : e);
    return NextResponse.json({ text: null, source: 'fallback', reason, entries: entries.map((x) => ({ id: x.id, title: x.title[lang], body: x.body[lang] })) });
  }
}
