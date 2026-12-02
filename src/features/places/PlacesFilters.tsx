import { useUiStore } from '../../store/ui';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  OVERALL_LABELS,
  type Category,
  type Overall,
} from '../../types/api';

/** Filtros por categoria e situação, exibidos na aba de locais próximos. */
export function PlacesFilters() {
  const category = useUiStore((state) => state.category);
  const status = useUiStore((state) => state.status);
  const setCategory = useUiStore((state) => state.setCategory);
  const setStatus = useUiStore((state) => state.setStatus);

  return (
    <div className="places-filters">
      <div className="filter-field">
        <label className="sr-only" htmlFor="filter-category">
          Filtrar por categoria
        </label>
        <select
          id="filter-category"
          aria-label="Filtrar por categoria"
          value={category}
          onChange={(event) => setCategory(event.target.value as Category | 'all')}
          className="filter-select"
        >
          <option value="all">Todas as categorias</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {CATEGORY_LABELS[item]}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label className="sr-only" htmlFor="filter-status">
          Filtrar por situação
        </label>
        <select
          id="filter-status"
          aria-label="Filtrar por situação"
          value={status}
          onChange={(event) => setStatus(event.target.value as Overall | 'all')}
          className="filter-select"
        >
          <option value="all">Todas as situações</option>
          {(Object.keys(OVERALL_LABELS) as Overall[]).map((item) => (
            <option key={item} value={item}>
              {OVERALL_LABELS[item]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
