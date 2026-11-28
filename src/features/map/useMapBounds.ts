import { useEffect } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { useMap, useMapEvents } from 'react-leaflet';
import { bboxFromBounds, type Bbox, type MapBounds } from '../../lib/geo';

function normalize(map: LeafletMap): Bbox {
  const bounds = map.getBounds();
  return bboxFromBounds({
    south: bounds.getSouth(),
    west: bounds.getWest(),
    north: bounds.getNorth(),
    east: bounds.getEast(),
  });
}

/** Emite o bbox atual na montagem e após arrastar/zoom (o debounce é feito na página). */
export function MapBoundsController({ onChange }: { onChange: (bbox: Bbox) => void }) {
  const map = useMap();
  useMapEvents({
    moveend: () => onChange(normalize(map)),
    zoomend: () => onChange(normalize(map)),
  });
  useEffect(() => {
    onChange(normalize(map));
  }, [map, onChange]);
  return null;
}

export function MapClickController({
  onPick,
}: {
  onPick: (point: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click: (event) => onPick({ lat: event.latlng.lat, lng: event.latlng.lng }),
  });
  return null;
}

export type { MapBounds };
