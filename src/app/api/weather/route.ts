import { NextResponse } from 'next/server';
import { buildOpenMeteoUrl } from '@/lib/weather';

export const runtime = 'nodejs';

// Разрешаем запросы только для района Алматы и окрестностей (защита от использования как открытого прокси)
const BOUNDS = { latMin: 42.6, latMax: 43.8, lngMin: 75.8, lngMax: 78.6 };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat'));
  const lng = Number(searchParams.get('lng'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return NextResponse.json({ error: 'lat/lng required' }, { status: 400 });
  if (lat < BOUNDS.latMin || lat > BOUNDS.latMax || lng < BOUNDS.lngMin || lng > BOUNDS.lngMax) {
    return NextResponse.json({ error: 'Coordinates outside the Almaty region' }, { status: 400 });
  }
  try {
    const res = await fetch(buildOpenMeteoUrl(lat, lng), { next: { revalidate: 600 } });
    if (!res.ok) return NextResponse.json({ error: `Open-Meteo HTTP ${res.status}` }, { status: 502 });
    const d = await res.json();
    return NextResponse.json(
      { lat, lng, elevation: d.elevation ?? null, fetchedAt: new Date().toISOString(), current: d.current, hourly: d.hourly, daily: d.daily },
      { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200' } },
    );
  } catch (e) {
    console.error('[weather]', e);
    return NextResponse.json({ error: 'Weather service unavailable' }, { status: 503 });
  }
}
