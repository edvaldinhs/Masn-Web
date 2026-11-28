import { useEffect, useState } from 'react';
import { CATEGORIES, CATEGORY_LABELS, OVERALL_LABELS, type Category, type Overall } from '../../types/api';
import { useDebounce } from '../../hooks/useDebounce';
import { useUiStore } from '../../store/ui';

/** Filtros por categoria, situação geral e busca textual. Todos os controles têm rótulo. */
export function FilterBar({ resultCount }: { resultCount?: number }) {
  const category = useUiStore((state) => state.category);
  const status = useUiStore((state) => state.status);
  const q = useUiStore((state) => state.q);
  const setCategory = useUiStore((state) => state.setCategory);
  const setStatus = useUiStore((state) => state.setStatus);
  const setQ = useUiStore((state) => state.setQ);
  const [text, setText] = useState(q);
  const debouncedText = useDebounce(text, 300);
  const searching = text !== q;

  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (debouncedText !== q) setQ(debouncedText);
  }, [debouncedText, q, setQ]);

  return (
    <div className="filter-bar" role="search" aria-label="Filtros de locais">
      <label className="sr-only" htmlFor="filter-q">
        Buscar locais por nome
      </label>
      <input
        id="filter-q"
        type="search"
        placeholder="Buscar local…"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <label className="sr-only" htmlFor="filter-category">
        Filtrar por categoria
      </label>
      <select
        id="filter-category"
        aria-label="Filtrar por categoria"
        value={category}
        onChange={(event) => setCategory(event.target.value as Category | 'all')}
      >
        <option value="all">Todas as categorias</option>
        {CATEGORIES.map((item) => (
          <option key={item} value={item}>
            {CATEGORY_LABELS[item]}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="filter-status">
        Filtrar por situação
      </label>
      <select
        id="filter-status"
        aria-label="Filtrar por situação"
        value={status}
        onChange={(event) => setStatus(event.target.value as Overall | 'all')}
      >
        <option value="all">Todas as situações</option>
        {(Object.keys(OVERALL_LABELS) as Overall[]).map((item) => (
          <option key={item} value={item}>
            {OVERALL_LABELS[item]}
          </option>
        ))}
      </select>
      {searching && (
        <span className="whitespace-nowrap px-2 text-sm font-semibold text-brand" role="status">
          Buscando…
        </span>
      )}
      {resultCount !== undefined && !searching && (
        <span className="whitespace-nowrap px-2 text-sm font-semibold text-brand" role="status">
          {resultCount} local{resultCount === 1 ? '' : 'is'}
        </span>
      )}
    </div>
  );
}
