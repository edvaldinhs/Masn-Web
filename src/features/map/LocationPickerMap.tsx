import { useEffect } from 'react';
import L from 'leaflet';
import { Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { MapContainer } from 'react-leaflet';
import { TILE_URL } from '../../lib/env';
import { isValidLatLng, NATAL_CENTER, type LatLng } from '../../lib/geo';

interface LocationPickerMapProps {
  position: LatLng;
  onPick: (point: LatLng) => void;
}

const pinIcon = L.divIcon({
  className: 'place-marker',
  html:
    '<div class="marker-pin marker-pin-possui" aria-hidden="true">' +
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="7" />' +
    '<circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />' +
    '</svg></div>',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

function PickerInteractions({ position, onPick }: LocationPickerMapProps) {
  const map = useMap();
  useMapEvents({ click: (event) => onPick(event.latlng) });
  useEffect(() => {
    if (isValidLatLng(position.lat, position.lng)) {
      map.panTo([position.lat, position.lng]);
    }
  }, [position.lat, position.lng, map]);
  return (
    <Marker
      position={[position.lat, position.lng]}
      icon={pinIcon}
      draggable
      keyboard
      title="Ponto da contribuição — arraste para ajustar"
      alt="Ponto escolhido. Arraste o marcador ou clique no mapa para ajustar."
      eventHandlers={{
        dragend: (event) => {
          const marker = event.target as L.Marker;
          const latLng = marker.getLatLng();
          onPick({ lat: latLng.lat, lng: latLng.lng });
        },
      }}
    />
  );
}

/** Mapa do passo 1 do wizard: clique ou arraste o pin para escolher o ponto. */
export function LocationPickerMap({ position, onPick }: LocationPickerMapProps) {
  const center: [number, number] = isValidLatLng(position.lat, position.lng)
    ? [position.lat, position.lng]
    : NATAL_CENTER;
  return (
    <div className="picker-map">
      <MapContainer center={center} zoom={16} minZoom={10} maxZoom={19} scrollWheelZoom>
        <TileLayer
          url={TILE_URL}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <PickerInteractions position={position} onPick={onPick} />
      </MapContainer>
    </div>
  );
}
