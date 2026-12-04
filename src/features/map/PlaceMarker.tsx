import { useMemo } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import { Marker } from 'react-leaflet';
import { CATEGORY_ICONS } from '../../lib/icons';
import { STATUS_META, statusForSummary } from '../../lib/status';
import type { Place } from '../../types/api';

interface PlaceMarkerProps {
  place: Place;
  onSelect: (id: string) => void;
}

export function PlaceMarker({ place, onSelect }: PlaceMarkerProps) {
  const status = statusForSummary(place.summary);
  const meta = STATUS_META[status];
  const icon = useMemo(() => {
    const CategoryIcon = CATEGORY_ICONS[place.category];
    const glyph = renderToStaticMarkup(
      <CategoryIcon width={18} height={18} strokeWidth={2} />,
    );
    return L.divIcon({
      className: 'place-marker',
      html: `<div class="marker-pin marker-pin-${status}" aria-hidden="true">${glyph}</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  }, [place.category, status]);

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
