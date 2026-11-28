import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ErrorMessage } from '../../components/ui/Feedback';
import { useDebounce } from '../../hooks/useDebounce';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import {
  clampBboxToNatal,
  findNearbyPlace,
  NATAL_BBOX,
  placeLatLng,
  type Bbox,
  type LatLng,
} from '../../lib/geo';
import { useUiStore } from '../../store/ui';
import type { Place } from '../../types/api';
import { FilterBar } from '../places/FilterBar';
import { PlaceCard } from '../places/PlaceCard';
import { PlaceDetails } from '../places/PlaceDetails';
import { usePlacesByBounds } from '../places/usePlaces';
import { MapView } from './MapView';

interface PlacesListProps {
  places: Place[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelect: (placeId: string) => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onFetchNextPage: () => void;
}

/** Lista compartilhada pela sidebar desktop e pelo <details> mobile (nunca renderizados juntos). */
function PlacesList({
  places,
  isPending,
  isError,
  onRetry,
  onSelect,
  hasNextPage,
  isFetchingNextPage,
  onFetchNextPage,
}: PlacesListProps) {
  return (
    <>
      <h2 className="text-lg font-bold text-brand">Locais nesta área</h2>
      <p className="field-hint" role="status">
        {places.length} local{places.length === 1 ? '' : 'is'}
      </p>
      {isPending && <p className="text-muted">Carregando…</p>}
      {isError && (
        <ErrorMessage>
          Falha ao carregar locais.{' '}
          <button type="button" className="underline font-bold" onClick={onRetry}>
            Tentar novamente
          </button>
        </ErrorMessage>
      )}
      <div className="mt-2">
        {places.map((place) => (
          <PlaceCard key={place.id} place={place} onSelect={onSelect} />
        ))}
      </div>
      {hasNextPage && (
        <button
          type="button"
          className="btn btn-secondary mt-3 min-h-11 rounded-lg px-4"
          onClick={onFetchNextPage}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Carregando mais…' : 'Carregar mais'}
        </button>
      )}
    </>
  );
}

export function MapPage() {
  const { id: selectedId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const category = useUiStore((state) => state.category);
  const status = useUiStore((state) => state.status);
  const q = useUiStore((state) => state.q);
  const mapClick = useUiStore((state) => state.mapClick);
  const setMapClick = useUiStore((state) => state.setMapClick);
  const announce = useUiStore((state) => state.announce);
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  // Começa pelo bbox de Natal: a lista/marcadores aparecem mesmo se o evento de
  // limites do Leaflet demorar (ou não disparar) no primeiro render.
  const [bbox, setBbox] = useState<Bbox | null>(NATAL_BBOX);
  const debouncedBbox = useDebounce(bbox, 300);
  const { data, isPending, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    usePlacesByBounds(debouncedBbox, category, status, q);
  const places = data?.data ?? [];

  const handleBoundsChange = useCallback((next: Bbox) => setBbox(clampBboxToNatal(next)), []);
  const handleFetchNextPage = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  useEffect(() => {
    if (data) announce(`${places.length} local${places.length === 1 ? '' : 'is'} encontrado(s) nesta área.`);
  }, [data, places.length, announce]);

  const selectPlace = (placeId: string) => {
    setMapClick(null);
    navigate(`/local/${placeId}`);
  };

  const handlePickPoint = (point: LatLng) => {
    const nearby = findNearbyPlace(point, places);
    if (nearby) {
      selectPlace(nearby.id);
      return;
    }
    setMapClick(point);
    announce('Nenhum local cadastrado a 300 metros deste ponto. Você pode contribuir aqui.');
  };

  const focusPoint =
    mapClick ?? (selectedId ? (() => {
      const place = places.find((item) => item.id === selectedId);
      return place ? placeLatLng(place) : null;
    })() : null);

  const listProps: PlacesListProps = {
    places,
    isPending,
    isError,
    onRetry: () => void refetch(),
    onSelect: selectPlace,
    hasNextPage: Boolean(hasNextPage),
    isFetchingNextPage,
    onFetchNextPage: handleFetchNextPage,
  };

  return (
    <div className="map-page">
      <div className="map-layout">
        {isDesktop ? (
          <aside className="map-sidebar" aria-label="Lista de locais nesta área">
            <PlacesList {...listProps} />
          </aside>
        ) : (
          <details className="mobile-place-list" aria-label="Lista de locais nesta área">
            <summary>Ver lista de locais</summary>
            <div className="mt-1">
              <PlacesList {...listProps} />
            </div>
          </details>
        )}

        <div className="map-area">
          <MapView
            places={places}
            loading={isPending}
            onBoundsChange={handleBoundsChange}
            onPickPoint={handlePickPoint}
            onSelectPlace={selectPlace}
            focusPoint={focusPoint}
          />
          <div className="map-overlay">
            <FilterBar resultCount={places.length} />
          </div>
        </div>
      </div>

      {selectedId && <PlaceDetails id={selectedId} onClose={() => navigate('/')} />}

      {!selectedId && mapClick && (
        <section className="detail-panel" aria-label="Ponto selecionado no mapa">
          <div className="detail-panel-header">
            <h2 className="text-lg font-bold">Ponto selecionado</h2>
            <button
              type="button"
              className="close-button"
              aria-label="Fechar ponto selecionado"
              onClick={() => setMapClick(null)}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <div className="detail-panel-body">
            <h3 className="text-lg font-bold">Nenhum local cadastrado aqui</h3>
            <p className="mt-2">
              Você clicou em {mapClick.lat.toFixed(5)}, {mapClick.lng.toFixed(5)}. Que tal ser a
              primeira pessoa a informar a acessibilidade deste ponto?
            </p>
            <Link
              className="btn btn-primary mt-4 inline-flex min-h-11 items-center rounded-lg px-4"
              to={`/contribuir?lat=${mapClick.lat}&lng=${mapClick.lng}`}
            >
              Contribuir neste ponto
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
