import { useMemo, type ComponentType, type SVGProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import { Marker } from 'react-leaflet';
import {
  IconCommerce,
  IconEducation,
  IconHealth,
  IconOther,
  IconPublic,
  IconTourism,
  IconTransport,
} from '../../components/ui/Icons';
import { STATUS_META, statusForSummary } from '../../lib/status';
import type { Category, Place } from '../../types/api';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const CATEGORY_ICONS: Record<Category, IconComponent> = {
  saude: IconHealth,
  educacao: IconEducation,
  transporte: IconTransport,
  comercio: IconCommerce,
  turismo: IconTourism,
  servico_publico: IconPublic,
  outro: IconOther,
};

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
