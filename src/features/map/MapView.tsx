import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import type { MarkerCluster } from 'leaflet';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { IconList, IconLocate } from '../../components/ui/Icons';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { TILE_URL } from '../../lib/env';
import { DEFAULT_ZOOM, NATAL_CENTER, type Bbox, type LatLng } from '../../lib/geo';
import { gsap, motionAllowed, useGSAP } from '../../lib/motion';
import type { Place } from '../../types/api';
import { MapLegend } from './MapLegend';
import { PlaceMarker } from './PlaceMarker';
import { MapBoundsController, MapClickController } from './useMapBounds';

interface MapViewProps {
  places: Place[];
  loading: boolean;
  onBoundsChange: (bbox: Bbox) => void;
  onPickPoint: (point: LatLng) => void;
  onSelectPlace: (id: string) => void;
  onToggleList: () => void;
  listOpen: boolean;
  listCount: number;
  focusPoint?: LatLng | null;
}

function FocusController({ focusPoint }: { focusPoint?: LatLng | null }) {
  const map = useMap();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    if (!focusPoint) return;
    const target: [number, number] = [focusPoint.lat, focusPoint.lng];
    const zoom = Math.max(map.getZoom(), 15);
    if (reducedMotion) map.setView(target, zoom);
    else map.flyTo(target, zoom, { duration: 0.6 });
  }, [focusPoint?.lat, focusPoint?.lng, map, reducedMotion]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function MapView({
  places,
  loading,
  onBoundsChange,
  onPickPoint,
  onSelectPlace,
  onToggleList,
  listOpen,
  listCount,
  focusPoint,
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const geo = useGeolocation();
  const [mapNotice, setMapNotice] = useState('');

  const clusterIcon = useMemo(
    () =>
      (cluster: MarkerCluster): L.DivIcon =>
        L.divIcon({
          html: `<div class="cluster-bubble" aria-hidden="true">${cluster.getChildCount()}</div>`,
          className: '',
          iconSize: [42, 42],
        }),
    [],
  );

  const handleLocate = () => {
    setMapNotice('');
    geo.request();
  };

  useEffect(() => {
    if (geo.status === 'success' && geo.coords) {
      mapRef.current?.setView([geo.coords.lat, geo.coords.lng], 16);
      setMapNotice('Mapa centralizado na sua localização.');
    } else if (geo.status === 'denied' || geo.status === 'unavailable') {
      setMapNotice(geo.message ?? 'Não foi possível usar sua localização.');
    }
  }, [geo.status, geo.coords, geo.message]);

  useGSAP(
    () => {
      if (!canvasRef.current || !motionAllowed()) return;
      gsap.from(
        canvasRef.current.querySelectorAll('.map-tools, .map-legend, .map-attribution'),
        {
          autoAlpha: 0,
          y: 8,
          duration: 0.35,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
        },
      );
    },
    { scope: canvasRef },
  );

  return (
    <div className="map-canvas" ref={canvasRef}>
      <MapContainer
        ref={mapRef}
        center={NATAL_CENTER}
        zoom={DEFAULT_ZOOM}
        minZoom={10}
        maxZoom={19}
        scrollWheelZoom
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url={TILE_URL}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          maxZoom={19}
          detectRetina={false}
        />
        <MapBoundsController onChange={onBoundsChange} />
        <MapClickController onPick={onPickPoint} />
        <FocusController focusPoint={focusPoint} />
        <MarkerClusterGroup
          chunkedLoading
          showCoverageOnHover={false}
          maxClusterRadius={50}
          iconCreateFunction={clusterIcon}
        >
          {places.map((place) => (
            <PlaceMarker key={place.id} place={place} onSelect={onSelectPlace} />
          ))}
        </MarkerClusterGroup>
      </MapContainer>

      <div className="map-tools">
        {loading && (
          <span className="map-notice badge status-nao-confirmado" role="status">
            Atualizando…
          </span>
        )}
        <button
          type="button"
          className={`map-tool-button map-tool-icon ${listOpen ? 'map-tool-active' : ''}`}
          onClick={onToggleList}
          aria-label="Ver locais próximos"
          aria-expanded={listOpen}
          title="Ver locais próximos"
        >
          <IconList width={22} height={22} />
          {listCount > 0 && (
            <span className="map-tool-count" aria-hidden="true">
              {listCount}
            </span>
          )}
        </button>
        <button
          type="button"
          className={`map-tool-button map-tool-icon ${geo.status === 'loading' ? 'map-tool-active' : ''}`}
          onClick={handleLocate}
          disabled={geo.status === 'loading'}
          aria-label="Usar minha localização"
          title="Usar minha localização"
        >
          <IconLocate width={22} height={22} />
        </button>
        <div className="map-tool-group map-zoom-group" role="group" aria-label="Zoom do mapa">
          <button
            type="button"
            className="map-tool-button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Aproximar mapa"
            title="Aproximar"
          >
            +
          </button>
          <button
            type="button"
            className="map-tool-button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Afastar mapa"
            title="Afastar"
          >
            −
          </button>
        </div>
        {mapNotice && (
          <div
            className={`map-notice ${
              geo.status === 'denied' || geo.status === 'unavailable'
                ? 'error-message'
                : 'success-message'
            }`}
          >
            <span role="status">{mapNotice}</span>
          </div>
        )}
      </div>

      <MapLegend />

      <div className="map-attribution">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>
      </div>
    </div>
  );
}
