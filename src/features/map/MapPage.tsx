import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '../../components/ui/Button';
import { ErrorMessage } from '../../components/ui/Feedback';
import { Sheet } from '../../components/ui/Sheet';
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
import { gsap, motionAllowed, useGSAP } from '../../lib/motion';
import { useUiStore } from '../../store/ui';
import type { Place } from '../../types/api';
import { FilterBar } from '../places/FilterBar';
import { PlaceCard } from '../places/PlaceCard';
import { PlacesFilters } from '../places/PlacesFilters';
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

/** Lista renderizada dentro do mesmo painel usado pelos detalhes de um local. */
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
    <div className="places-sheet">
      <PlacesFilters />
      <p className="places-summary" role="status">
        {places.length} loca{places.length === 1 ? 'l' : 'is'} próximo
        {places.length === 1 ? '' : 's'}
      </p>
      {isPending && <p className="detail-empty">Carregando…</p>}
      {isError && (
        <ErrorMessage>
          Falha ao carregar locais.{' '}
          <button type="button" className="inline-action" onClick={onRetry}>
            Tentar novamente
          </button>
        </ErrorMessage>
      )}
      <div className="places-list">
        {places.map((place) => (
          <PlaceCard key={place.id} place={place} onSelect={onSelect} />
        ))}
      </div>
      {hasNextPage && (
        <div className="places-more">
          <Button variant="secondary" onClick={onFetchNextPage} disabled={isFetchingNextPage}>
            {isFetchingNextPage ? 'Carregando mais…' : 'Carregar mais'}
          </Button>
        </div>
      )}
    </div>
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
  const pageRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  // Começa pelo bbox de Natal: os marcadores aparecem mesmo se o Leaflet demorar
  // a emitir o primeiro evento de limites.
  const [bbox, setBbox] = useState<Bbox | null>(NATAL_BBOX);
  const listOpen = useUiStore((state) => state.listOpen);
  const setListOpen = useUiStore((state) => state.setListOpen);
  const debouncedBbox = useDebounce(bbox, 300);
  const { data, isPending, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    usePlacesByBounds(debouncedBbox, category, status, q);
  const places = data?.data ?? [];

  useGSAP(
    () => {
      if (!pageRef.current || !motionAllowed()) return;
      gsap.from(pageRef.current.querySelector('.map-overlay'), {
        autoAlpha: 0,
        y: -8,
        duration: 0.38,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      });
    },
    { scope: pageRef },
  );

  const handleBoundsChange = useCallback((next: Bbox) => setBbox(clampBboxToNatal(next)), []);
  const handleFetchNextPage = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);

  useEffect(() => {
    if (data) announce(`${places.length} local${places.length === 1 ? '' : 'is'} encontrado(s) nesta área.`);
  }, [data, places.length, announce]);

  const selectPlace = (placeId: string) => {
    setListOpen(false);
    setMapClick(null);
    navigate(`/local/${placeId}`);
  };

  const toggleList = () => {
    if (listOpen) {
      setListOpen(false);
      return;
    }
    setMapClick(null);
    if (selectedId) navigate('/');
    setListOpen(true);
    announce(`Lista com ${places.length} local${places.length === 1 ? '' : 'is'} próximo(s).`);
  };

  const handlePickPoint = (point: LatLng) => {
    setListOpen(false);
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
    <div className="map-page" ref={pageRef}>
      <div className="map-layout">
        <div className="map-area">
          <MapView
            places={places}
            loading={isPending}
            onBoundsChange={handleBoundsChange}
            onPickPoint={handlePickPoint}
            onSelectPlace={selectPlace}
            onToggleList={toggleList}
            listOpen={listOpen}
            listCount={places.length}
            focusPoint={focusPoint}
          />
          {!isDesktop && (
            <div className="map-overlay">
              <FilterBar resultCount={places.length} />
            </div>
          )}
        </div>
      </div>

      {listOpen && (
        <Sheet
          title="Locais próximos"
          closeLabel="Fechar lista de locais"
          onClose={() => setListOpen(false)}
        >
          <PlacesList {...listProps} />
        </Sheet>
      )}

      {selectedId && !listOpen && <PlaceDetails id={selectedId} onClose={() => navigate('/')} />}

      {!selectedId && !listOpen && mapClick && (
        <Sheet
          title="Ponto selecionado"
          closeLabel="Fechar ponto selecionado"
          onClose={() => setMapClick(null)}
        >
          <div className="detail-summary" data-stagger>
            <p className="micro">Ponto no mapa</p>
            <p className="detail-description">Nenhum local cadastrado aqui.</p>
            <p className="report-meta">
              {mapClick.lat.toFixed(5)}, {mapClick.lng.toFixed(5)}
            </p>
          </div>
          <div className="page-actions" data-stagger>
            <Link
              className="btn btn-primary"
              to={`/contribuir?lat=${mapClick.lat}&lng=${mapClick.lng}`}
            >
              Contribuir neste ponto
            </Link>
          </div>
        </Sheet>
      )}
    </div>
  );
}
