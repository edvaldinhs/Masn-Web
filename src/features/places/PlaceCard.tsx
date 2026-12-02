import { OverallBadge } from '../../components/ui/Badge';
import { formatAddress } from '../../lib/format';
import { CATEGORY_LABELS, type Place } from '../../types/api';

interface PlaceCardProps {
  place: Place;
  onSelect: (id: string) => void;
}

export function PlaceCard({ place, onSelect }: PlaceCardProps) {
  return (
    <button
      type="button"
      className="place-list-item"
      onClick={() => onSelect(place.id)}
      data-stagger
    >
      <span className="place-card-head">
        <strong className="place-card-name">{place.name}</strong>
        <OverallBadge overall={place.summary.overall} />
      </span>
      <span className="micro place-card-category">{CATEGORY_LABELS[place.category]}</span>
      <span className="place-card-address">{formatAddress(place.address)}</span>
    </button>
  );
}
