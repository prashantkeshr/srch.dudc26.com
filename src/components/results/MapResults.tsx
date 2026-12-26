import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { SearchResult } from '../../types/search';

interface MapResultsProps {
  results: SearchResult[];
}

type Pt = { lat: number; lon: number };
const pointOf = (r: SearchResult): Pt | null => {
  const m = r.metadata as Partial<Pt> | undefined;
  return m && Number.isFinite(m.lat) && Number.isFinite(m.lon) ? { lat: m.lat as number, lon: m.lon as number } : null;
};

const pinIcon = (active: boolean) =>
  L.divIcon({
    className: '',
    html: `<div style="width:${active ? 30 : 24}px;height:${active ? 30 : 24}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${active ? '#ea4335' : '#1a73e8'};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`,
    iconSize: [active ? 30 : 24, active ? 30 : 24],
    iconAnchor: [active ? 15 : 12, active ? 30 : 24],
  });

export function MapResults({ results }: MapResultsProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const [activeId, setActiveId] = useState<string | null>(null);

  const placed = results.filter((r) => pointOf(r));

  useEffect(() => {
    if (!elRef.current || mapRef.current) return;
    const map = L.map(elRef.current, { zoomControl: true, attributionControl: true }).setView([20, 0], 2);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      referrerPolicy: 'origin',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; markersRef.current.clear(); };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();
    const pts: L.LatLngTuple[] = [];
    placed.forEach((r) => {
      const p = pointOf(r)!;
      const marker = L.marker([p.lat, p.lon], { icon: pinIcon(false), title: r.title }).addTo(map);
      marker.on('click', () => setActiveId(r.id));
      markersRef.current.set(r.id, marker);
      pts.push([p.lat, p.lon]);
    });
    if (pts.length === 1) map.setView(pts[0], 14);
    else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 15 });
    setTimeout(() => map.invalidateSize(), 50);
  }, [results]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    markersRef.current.forEach((m, id) => m.setIcon(pinIcon(id === activeId)));
    const r = placed.find((x) => x.id === activeId);
    const p = r && pointOf(r);
    if (p && mapRef.current) mapRef.current.flyTo([p.lat, p.lon], Math.max(mapRef.current.getZoom(), 14), { duration: 0.6 });
  }, [activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4">
      <ul className="lg:w-[380px] lg:shrink-0 lg:max-h-[70dvh] lg:overflow-y-auto space-y-2 min-w-0">
        {results.map((r) => {
          const p = pointOf(r);
          const active = r.id === activeId;
          return (
            <li key={r.id}>
              <div
                className={`rounded-xl border p-3 transition-colors ${active ? 'border-[var(--color-blue-600)] bg-[var(--bg-secondary)]' : 'border-[var(--border-primary)] hover:bg-[var(--bg-secondary)]'}`}
              >
                <button
                  type="button"
                  onClick={() => p && setActiveId(r.id)}
                  className="block w-full text-left min-w-0"
                  aria-label={`Show ${r.title} on map`}
                >
                  <span className="block text-base font-medium text-[var(--link-color)] line-clamp-1">{r.title}</span>
                  {Boolean((r.metadata as { kind?: string } | undefined)?.kind) && (
                    <span className="block text-xs capitalize text-[var(--text-tertiary)]">{String((r.metadata as { kind?: string }).kind)}</span>
                  )}
                  {r.description && <span className="block mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">{r.description}</span>}
                </button>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {p && (
                    <a className="text-[var(--color-blue-600)] hover:underline" target="_blank" rel="noopener noreferrer"
                      href={`https://www.openstreetmap.org/directions?to=${p.lat}%2C${p.lon}`}>Directions</a>
                  )}
                  {r.url && <a className="text-[var(--color-blue-600)] hover:underline" target="_blank" rel="noopener noreferrer" href={r.url}>View on OpenStreetMap</a>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex-1 min-w-0">
        <div
          ref={elRef}
          className="w-full h-[45dvh] lg:h-[70dvh] rounded-2xl overflow-hidden border border-[var(--border-primary)] lg:sticky lg:top-24 z-0"
          role="application"
          aria-label="Map of results"
        />
      </div>
    </div>
  );
}
