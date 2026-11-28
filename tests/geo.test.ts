import { describe, expect, it } from 'vitest';
import { bboxFromBounds, bboxToString, distanceMeters, findNearbyPlace, parseLatLng } from '../src/lib/geo';
import { places } from '../src/test/fixtures';

describe('geo', () => {
  it('formata bbox na ordem minLng,minLat,maxLng,maxLat', () => {
    expect(bboxToString(bboxFromBounds({ west: -35.2, south: -5.8, east: -35.1, north: -5.7 }))).toBe(
      '-35.200000,-5.800000,-35.100000,-5.700000',
    );
  });

  it('encontra local dentro de 300 m e ignora pontos distantes', () => {
    expect(findNearbyPlace({ lat: -5.795, lng: -35.2091 }, places)?.id).toBe('p1');
    expect(findNearbyPlace({ lat: -5.4, lng: -35.9 }, places)).toBeNull();
  });

  it('mede distância aproximada e lê coordenadas da URL', () => {
    expect(distanceMeters({ lat: -5.7945, lng: -35.211 }, { lat: -5.7945, lng: -35.211 })).toBe(0);
    expect(parseLatLng('?lat=-5.8&lng=-35.2')).toEqual({ lat: -5.8, lng: -35.2 });
    expect(parseLatLng('?lat=&lng=')).toBeNull();
  });
});
