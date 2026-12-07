'use client';
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { Fragment, useEffect } from 'react';
import type { Route } from '@/lib/routes';

const DIFF_COLORS = ['#2dd4bf', '#2dd4bf', '#a3e635', '#facc15', '#fb923c', '#ef4444'];

function FlyTo({ target }: { target: [number, number] | null }) {
  const map = useMap();
  useEffect(() => { if (target) map.flyTo(target, 13, { duration: 0.8 }); }, [target, map]);
  return null;
}

export default function MapView({ routes, selected, onSelect, names, userPos }: {
  routes: Route[];
  selected: string | null;
  onSelect: (slug: string) => void;
  names: (r: Route) => string;
  userPos?: [number, number] | null;
}) {
  const sel = routes.find((r) => r.slug === selected);
  return (
    <MapContainer center={[43.13, 77.0]} zoom={11} scrollWheelZoom className="h-[60vh] min-h-[380px] w-full">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {routes.map((r) => {
        const color = DIFF_COLORS[r.difficulty] ?? '#2dd4bf';
        const active = r.slug === selected;
        return (
          <Fragment key={r.slug}>
            {r.track?.length
              ? <Polyline positions={r.track} pathOptions={{ color, weight: active ? 6 : 3.5, opacity: active ? 1 : 0.85 }} eventHandlers={{ click: () => onSelect(r.slug) }} />
              : r.path?.length > 1 && <Polyline positions={r.path} pathOptions={{ color, weight: active ? 6 : 3, dashArray: '6 6', opacity: active ? 1 : 0.7 }} eventHandlers={{ click: () => onSelect(r.slug) }} />}
            <CircleMarker center={[r.lat, r.lng]} radius={active ? 10 : 7} pathOptions={{ color: '#fff', weight: 2, fillColor: color, fillOpacity: 1 }} eventHandlers={{ click: () => onSelect(r.slug) }}>
              <Tooltip>{names(r)}</Tooltip>
              <Popup>{names(r)} · {r.difficulty}/5</Popup>
            </CircleMarker>
          </Fragment>
        );
      })}
      {userPos && <CircleMarker center={userPos} radius={8} pathOptions={{ color: '#fff', fillColor: '#3b82f6', fillOpacity: 1 }}><Tooltip>GPS</Tooltip></CircleMarker>}
      <FlyTo target={sel ? [sel.lat, sel.lng] : null} />
    </MapContainer>
  );
}
