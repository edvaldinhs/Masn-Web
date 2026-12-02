import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, Skeleton } from '../../components/ui/Feedback';
import { TextField } from '../../components/ui/Field';
import { IconLocate } from '../../components/ui/Icons';
import { useDebounce } from '../../hooks/useDebounce';
import { useGeolocation } from '../../hooks/useGeolocation';
import { isValidLatLng, NATAL_BBOX, NATAL_CENTER, type LatLng } from '../../lib/geo';
import { useDraftStore } from '../../store/draft';
import { useUiStore } from '../../store/ui';
import { CATEGORY_LABELS, OVERALL_LABELS, type Place } from '../../types/api';
import { useFormContext } from 'react-hook-form';
import { LocationPickerMap } from '../map/LocationPickerMap';
import { usePlacesByBounds } from '../places/usePlaces';
import {
  defaultWizardValues,
  placeToDraft,
  toFormValues,
  type WizardFormValues,
} from './contributionSchema';

export function StepPickLocation() {
  const { register, setValue, watch, reset, formState } = useFormContext<WizardFormValues>();
  const geo = useGeolocation();
  const setEditingId = useDraftStore((state) => state.setEditingId);
  const announce = useUiStore((state) => state.announce);
  const [search, setSearch] = useState('');

  const mode = watch('mode');
  const selectedId = watch('placeId');
  const lat = Number(watch('lat'));
  const lng = Number(watch('lng'));
  const position: LatLng = isValidLatLng(lat, lng)
    ? { lat, lng }
    : { lat: NATAL_CENTER[0], lng: NATAL_CENTER[1] };

  // Busca no servidor (debounce) e paginação por `meta.hasMore`, sem limite fixo de 50.
  const debouncedSearch = useDebounce(search, 300);
  const existing = usePlacesByBounds(NATAL_BBOX, 'all', 'all', debouncedSearch);
  const filtered = existing.data?.data ?? [];

  const pick = (point: LatLng) => {
    setValue('lat', Number(point.lat.toFixed(6)), { shouldDirty: true, shouldValidate: true });
    setValue('lng', Number(point.lng.toFixed(6)), { shouldDirty: true, shouldValidate: true });
  };

  const selectExisting = (place: Place) => {
    reset(toFormValues(placeToDraft(place), { placeId: place.id, mode: 'existing' }));
    setEditingId(place.id);
    announce(`${place.name} selecionado para atualização.`);
  };

  const chooseExisting = () => {
    setValue('mode', 'existing', { shouldDirty: true });
    setValue('placeId', undefined, { shouldDirty: true });
    setEditingId(undefined);
    announce('Escolha um local existente na lista para atualizar as informações.');
  };

  const chooseNew = () => {
    const currentLat = Number(watch('lat'));
    const currentLng = Number(watch('lng'));
    const valid = isValidLatLng(currentLat, currentLng);
    reset({
      ...defaultWizardValues('new'),
      lat: valid ? currentLat : NATAL_CENTER[0],
      lng: valid ? currentLng : NATAL_CENTER[1],
    });
    setEditingId(undefined);
    announce('Cadastro de novo local selecionado.');
  };

  const modeClass = (active: boolean) => `mode-button ${active ? 'mode-button-active' : ''}`;

  return (
    <section className="step-panel" aria-labelledby="step-location-title">
      <div>
        <h2 id="step-location-title" className="step-title">
          1. Onde fica o local?
        </h2>
        <p className="step-lead">Atualize um local existente ou cadastre um novo ponto no mapa.</p>
      </div>

      <div className="mode-switch" role="group" aria-label="Tipo de contribuição">
        <button
          type="button"
          className={modeClass(mode === 'existing')}
          aria-pressed={mode === 'existing'}
          onClick={chooseExisting}
        >
          Atualizar local existente
        </button>
        <button
          type="button"
          className={modeClass(mode === 'new')}
          aria-pressed={mode === 'new'}
          onClick={chooseNew}
        >
          Cadastrar novo local
        </button>
      </div>

      {mode === 'existing' && (
        <div className="existing-picker">
          <h3 className="existing-picker-title">Locais cadastrados em Natal</h3>
          <p className="field-hint">Selecione o estabelecimento para corrigir os dados.</p>
          <div className="field-group">
            <TextField
              label="Buscar local existente"
              type="search"
              placeholder="Nome, bairro ou rua"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search !== debouncedSearch && (
              <p className="field-hint" role="status">
                Buscando…
              </p>
            )}
          </div>
          {formState.errors.placeId && (
            <div className="step-error">
              <ErrorMessage>{formState.errors.placeId.message}</ErrorMessage>
            </div>
          )}
          {existing.isLoading && <Skeleton label="Carregando locais cadastrados…" />}
          {existing.isError && (
            <div className="step-error">
              <ErrorMessage>
                Não foi possível carregar os locais. Você ainda pode cadastrar um novo.
              </ErrorMessage>
            </div>
          )}
          {!existing.isLoading && filtered.length === 0 && (
            <p className="field-hint" role="status">
              Nenhum local encontrado. Tente outro nome ou cadastre um novo local.
            </p>
          )}
          {filtered.length > 0 && (
            <ul className="existing-list">
              {filtered.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    className="place-list-item"
                    aria-pressed={selectedId === place.id}
                    onClick={() => selectExisting(place)}
                  >
                    <strong className="existing-name">{place.name}</strong>
                    <span className="existing-meta">
                      {CATEGORY_LABELS[place.category]}
                      {place.address.neighborhood ? ` · ${place.address.neighborhood}` : ''}
                    </span>
                    <span className="existing-overall">{OVERALL_LABELS[place.summary.overall]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {existing.hasNextPage && (
            <Button
              variant="secondary"
              onClick={() => void existing.fetchNextPage()}
              disabled={existing.isFetchingNextPage}
            >
              {existing.isFetchingNextPage ? 'Carregando mais…' : 'Carregar mais'}
            </Button>
          )}
          {selectedId && (
            <p className="field-hint" role="status">
              Local selecionado. Revise os dados nas próximas etapas.
            </p>
          )}
        </div>
      )}

      <div className="field-group">
        <h3 className="existing-picker-title">Ponto no mapa</h3>
        <p className="field-hint">
          Clique no mapa, arraste o marcador ou informe as coordenadas.
        </p>
        <LocationPickerMap position={position} onPick={pick} />
      </div>

      <div className="coordinate-row">
        <TextField
          label="Latitude"
          type="number"
          step="any"
          inputMode="decimal"
          error={formState.errors.lat?.message}
          {...register('lat', { valueAsNumber: true })}
        />
        <TextField
          label="Longitude"
          type="number"
          step="any"
          inputMode="decimal"
          error={formState.errors.lng?.message}
          {...register('lng', { valueAsNumber: true })}
        />
      </div>

      <div className="location-actions">
        <Button
          variant="secondary"
          onClick={() => geo.request()}
          disabled={geo.status === 'loading'}
        >
          <IconLocate width={20} height={20} />
          Usar minha localização
        </Button>
      </div>

      {geo.status === 'success' && geo.coords && (
        <p className="location-hint" role="status">
          Localização obtida: {geo.coords.lat.toFixed(5)}, {geo.coords.lng.toFixed(5)}. Toque no
          mapa para confirmar o ponto.
        </p>
      )}
      {(geo.status === 'denied' || geo.status === 'unavailable') && (
        <div className="step-error">
          <ErrorMessage>{geo.message}</ErrorMessage>
        </div>
      )}
    </section>
  );
}
