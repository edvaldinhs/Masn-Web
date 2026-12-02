import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { useUiStore } from '../../store/ui';

/** Busca textual por nome do local. Os filtros de categoria/situação ficam na aba de locais. */
export function FilterBar({ resultCount }: { resultCount?: number }) {
  const q = useUiStore((state) => state.q);
  const setQ = useUiStore((state) => state.setQ);
  const setListOpen = useUiStore((state) => state.setListOpen);
  const [text, setText] = useState(q);
  const debouncedText = useDebounce(text, 300);
  const searching = text !== q;

  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (debouncedText !== q) setQ(debouncedText);
  }, [debouncedText, q, setQ]);

  const handleChange = (value: string) => {
    setText(value);
    if (value.trim()) setListOpen(true);
  };

  return (
    <div className="filter-bar" role="search" aria-label="Filtros de locais">
      <div className="filter-field filter-search">
        <label className="sr-only" htmlFor="filter-q">
          Buscar locais por nome
        </label>
        <input
          id="filter-q"
          type="search"
          placeholder="Buscar local…"
          value={text}
          onChange={(event) => handleChange(event.target.value)}
          className="filter-input"
        />
      </div>
    </div>
  );
}
