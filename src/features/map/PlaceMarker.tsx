import { useMemo } from 'react';
import L from 'leaflet';
import { Marker } from 'react-leaflet';
import { STATUS_META, statusForSummary } from '../../lib/status';
import type { Place } from '../../types/api';

interface PlaceMarkerProps {
  place: Place;
  onSelect: (id: string) => void;
}

export function PlaceMarker({ place, onSelect }: PlaceMarkerProps) {
  const status = statusForSummary(place.summary);
  const meta = STATUS_META[status];
  const icon = useMemo(
    () =>
      L.divIcon({
        className: 'place-marker',
        html: `<div class="marker-bubble marker-${status}" aria-hidden="true">${meta.symbol}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
    [meta.symbol, status],
  );

  const [lng, lat] = place.location.coordinates;
  return (
    <Marker
      position={[lat, lng]}
      icon={icon}
      title={`${place.name} — ${meta.label}`}
      alt={`${place.name}, situação: ${meta.label}. Clique para ver detalhes.`}
      keyboard
      riseOnHover
      eventHandlers={{ click: () => onSelect(place.id) }}
    />
  );
}
