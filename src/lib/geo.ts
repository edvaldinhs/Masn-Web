import type { Bbox, Place } from '../types/api';

export type { Bbox } from '../types/api';

/** Centro de Natal/RN. Ordem: [latitude, longitude]. */
export const NATAL_CENTER: [number, number] = [-5.7945, -35.2110];
export const DEFAULT_ZOOM = 13;
export const NEARBY_RADIUS_METERS = 300;

/** Limites aceitos pela API v1 para consultas em Natal/RN. */
export const NATAL_BOUNDS = { minLat: -5.92, maxLat: -5.72, minLng: -35.30, maxLng: -35.10 };

/** Bbox completo de Natal no formato da API: [minLng, minLat, maxLng, maxLat]. */
export const NATAL_BBOX: Bbox = [
  NATAL_BOUNDS.minLng,
  NATAL_BOUNDS.minLat,
  NATAL_BOUNDS.maxLng,
  NATAL_BOUNDS.maxLat,
];

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export function bboxFromBounds(bounds: MapBounds): Bbox {
  const west = Math.max(-180, Math.min(180, bounds.west));
  const east = Math.max(-180, Math.min(180, bounds.east));
  const south = Math.max(-90, Math.min(90, bounds.south));
  const north = Math.max(-90, Math.min(90, bounds.north));
  return [west, south, east, north];
}

export function bboxToString(bbox: Bbox): string {
  return bbox.map((value) => value.toFixed(6)).join(',');
}

/** Limita o bbox do mapa à área aceita pela API (evita 400 ao arrastar para fora). */
export function clampBboxToNatal(bbox: Bbox): Bbox {
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const [minLng, minLat, maxLng, maxLat] = bbox;
  const west = clamp(minLng, NATAL_BOUNDS.minLng, NATAL_BOUNDS.maxLng);
  const east = clamp(maxLng, NATAL_BOUNDS.minLng, NATAL_BOUNDS.maxLng);
  const south = clamp(minLat, NATAL_BOUNDS.minLat, NATAL_BOUNDS.maxLat);
  const north = clamp(maxLat, NATAL_BOUNDS.minLat, NATAL_BOUNDS.maxLat);
  // Preserva a ordem mesmo quando a viewport sai totalmente da área atendida.
  return [
    Math.min(west, east),
    Math.min(south, north),
    Math.max(west, east),
    Math.max(south, north),
  ];
}

export function distanceMeters(a: LatLng, b: LatLng): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6_371_000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(h));
}

export function placeLatLng(place: Place): LatLng {
  return { lat: place.location.coordinates[1], lng: place.location.coordinates[0] };
}

/** Retorna o local mais próximo dentro do raio (padrão: 300 m). */
export function findNearbyPlace(
  point: LatLng,
  places: Place[],
  radius = NEARBY_RADIUS_METERS,
): Place | null {
  let closest: Place | null = null;
  let shortest = Infinity;
  for (const place of places) {
    const distance = distanceMeters(point, placeLatLng(place));
    if (distance <= radius && distance < shortest) {
      shortest = distance;
      closest = place;
    }
  }
  return closest;
}

export function clampToNatal(point: LatLng): LatLng {
  return {
    lat: Math.min(NATAL_BOUNDS.maxLat, Math.max(NATAL_BOUNDS.minLat, point.lat)),
    lng: Math.min(NATAL_BOUNDS.maxLng, Math.max(NATAL_BOUNDS.minLng, point.lng)),
  };
}

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
  );
}

export function parseLatLng(search: string): LatLng | null {
  const params = new URLSearchParams(search);
  const latRaw = params.get('lat');
  const lngRaw = params.get('lng');
  if (!latRaw || !lngRaw) return null;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  return isValidLatLng(lat, lng) ? { lat, lng } : null;
}
