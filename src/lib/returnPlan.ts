/** План возвращения: хранится только на устройстве пользователя. */
export type ReturnPlan = { route: string; returnAt: string; contactName: string; contactPhone: string; createdAt: string };
const KEY = 'mra_return_plan';

export function loadPlan(): ReturnPlan | null { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
export function savePlan(p: ReturnPlan) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* */ } }
export function clearPlan() { try { localStorage.removeItem(KEY); } catch { /* */ } }

const pad = (n: number) => String(n).padStart(2, '0');
const icsDate = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const esc = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

/** Событие календаря с двумя напоминаниями: за 30 минут и в момент контрольного времени. */
export function buildICS(p: ReturnPlan, title: string, desc: string) {
  const at = new Date(p.returnAt);
  const end = new Date(at.getTime() + 15 * 60_000);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mountain Rescue AI//Return timer//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@mountain-rescue-ai`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(at)}`, `DTEND:${icsDate(end)}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(desc)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:-PT30M', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}
