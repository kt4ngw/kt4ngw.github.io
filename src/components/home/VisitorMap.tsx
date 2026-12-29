'use client';

import { useEffect, useMemo, useState } from 'react';

type MapPoint = [number, number, string];

interface VisitorMapData {
  viewBox: string;
  land: string;
  borders: string;
  points: Record<string, MapPoint>;
}

interface VisitorStats {
  visitors: number;
  countries: Array<{ name: string; value: number }>;
  startDate?: string;
  endDate?: string;
  updatedAt?: string | null;
}

interface PlottedCountry {
  name: string;
  value: number;
  point: MapPoint | null;
}

const MIN_RADIUS = 4;
const MAX_RADIUS = 20;

function simplifyCountryName(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s*&\s*/g, ' and ')
    .replace(/[^a-z0-9]+/g, '');
}

function bubbleRadius(value: number, max: number) {
  if (max <= 0) return MIN_RADIUS;
  return MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.sqrt(value / max);
}

export default function VisitorMap() {
  const [map, setMap] = useState<VisitorMapData | null>(null);
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetch('/visitor-map.json', { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`visitor-map.json: ${response.status}`);
        return response.json() as Promise<VisitorMapData>;
      }),
      fetch('/visitor-stats.json', { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`visitor-stats.json: ${response.status}`);
        return response.json() as Promise<VisitorStats>;
      }),
    ])
      .then(([mapData, visitorStats]) => {
        setMap(mapData);
        setStats(visitorStats);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.error('Visitor map unavailable:', error);
        setFailed(true);
      });

    return () => controller.abort();
  }, []);

  const countries = useMemo<PlottedCountry[]>(() => {
    if (!map || !stats) return [];

    const looseLookup = new Map<string, MapPoint>();
    Object.entries(map.points).forEach(([name, point]) => {
      const key = simplifyCountryName(name);
      if (!looseLookup.has(key)) looseLookup.set(key, point);
    });

    return (stats.countries || [])
      .filter((country) => country?.name && country.name !== '(not set)' && country.value > 0)
      .map((country) => ({
        name: country.name,
        value: country.value,
        point: map.points[country.name] || looseLookup.get(simplifyCountryName(country.name)) || null,
      }))
      .sort((left, right) => right.value - left.value);
  }, [map, stats]);

  if (failed) {
    return (
      <p className="visitor-map-note" role="status">
        Visitor data is temporarily unavailable.
      </p>
    );
  }

  if (!map || !stats) {
    return <div className="visitor-map-loading" aria-label="Loading visitor map" />;
  }

  const max = countries[0]?.value || 0;
  const plotted = countries.filter((country) => country.point);

  return (
    <div className="visitor-map-shell">
      <div className="visitor-map-summary">
        <span>
          <strong>{stats.visitors.toLocaleString()} visitors</strong>
          {` from ${countries.length} ${countries.length === 1 ? 'country/region' : 'countries/regions'}`}
        </span>
      </div>

      <svg
        className="visitor-map-svg"
        viewBox={map.viewBox}
        role="img"
        aria-label="World map of visitor locations"
        preserveAspectRatio="xMidYMid meet"
      >
        <path className="visitor-map-land" d={map.land} />
        <path className="visitor-map-borders" d={map.borders} />
        {plotted.map((country) => {
          const point = country.point as MapPoint;
          return (
            <circle
              key={country.name}
              className="visitor-map-bubble"
              cx={point[0]}
              cy={point[1]}
              r={bubbleRadius(country.value, max)}
              tabIndex={0}
              role="img"
              aria-label={`${country.name}: ${country.value} visitors`}
            >
              <title>{`${country.name} — ${country.value}`}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}
