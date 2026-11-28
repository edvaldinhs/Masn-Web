import { OverallBadge } from '../../components/ui/Badge';
import { formatAddress } from '../../lib/format';
import { CATEGORY_LABELS, type Place } from '../../types/api';

interface PlaceCardProps {
  place: Place;
  onSelect: (id: string) => void;
}

export function PlaceCard({ place, onSelect }: PlaceCardProps) {
  return (
    <button type="button" className="place-list-item" onClick={() => onSelect(place.id)}>
      <span className="flex flex-wrap items-center justify-between gap-2">
        <strong>{place.name}</strong>
        <OverallBadge overall={place.summary.overall} />
      </span>
      <span className="mt-1 block text-sm text-brand">{CATEGORY_LABELS[place.category]}</span>
      <span className="mt-1 block text-sm text-muted">{formatAddress(place.address)}</span>
    </button>
  );
}
