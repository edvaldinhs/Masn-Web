import { useUiStore } from '../../store/ui';
import { ALL_CATEGORIES_ICON, CATEGORY_ICONS } from '../../lib/icons';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  OVERALL_LABELS,
  type Overall,
} from '../../types/api';

/** Filtros por categoria e situação, exibidos na aba de locais próximos. */
export function PlacesFilters() {
  const category = useUiStore((state) => state.category);
  const status = useUiStore((state) => state.status);
  const setCategory = useUiStore((state) => state.setCategory);
  const setStatus = useUiStore((state) => state.setStatus);
  const AllCategoriesIcon = ALL_CATEGORIES_ICON;

  return (
    <div className="places-filters">
      <fieldset className="filter-group">
        <legend className="sr-only">Filtrar por categoria</legend>
        <div className="filter-chips">
          <label className="filter-chip">
            <input
              type="radio"
              name="filter-category"
              value="all"
              className="sr-only"
              checked={category === 'all'}
              onChange={() => setCategory('all')}
            />
            <AllCategoriesIcon className="filter-chip-icon" size={16} aria-hidden="true" />
            <span>Todas</span>
          </label>
          {CATEGORIES.map((item) => {
            const Icon = CATEGORY_ICONS[item];
            return (
              <label key={item} className="filter-chip">
                <input
                  type="radio"
                  name="filter-category"
                  value={item}
                  className="sr-only"
                  checked={category === item}
                  onChange={() => setCategory(item)}
                />
                <Icon className="filter-chip-icon" size={16} aria-hidden="true" />
                <span>{CATEGORY_LABELS[item]}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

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
