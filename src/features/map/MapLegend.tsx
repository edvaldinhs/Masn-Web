import { useState } from 'react';
import { CATEGORY_ICONS } from '../../lib/icons';
import { STATUS_META } from '../../lib/status';
import { CATEGORIES, CATEGORY_LABELS, STATUSES } from '../../types/api';

/** Legenda recolhível no mobile e em linha a partir de 640px. */
export function MapLegend() {
  const [open, setOpen] = useState(false);

  return (
    <section className={`map-legend ${open ? 'is-open' : ''}`} aria-label="Legenda do mapa">
      <button
        type="button"
        className="map-legend-toggle"
        aria-expanded={open}
        aria-controls="map-legend-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <span>Legenda</span>
        <span className="legend-count" aria-hidden="true">
          11
        </span>
        <span className="legend-chevron" aria-hidden="true">
          {open ? '▴' : '▾'}
        </span>
      </button>

      <div id="map-legend-panel" className="legend-panel">
        <div className="legend-group">
          <span className="legend-title">Status</span>
          <div className="legend-row" role="list" aria-label="Status dos locais">
            {STATUSES.map((status) => {
              const meta = STATUS_META[status];
              return (
                <span
                  key={status}
                  className={`legend-icon ${meta.className}`}
                  role="listitem"
                  title={meta.label}
                >
                  <span className={`status-shape shape-${meta.shape}`} aria-hidden="true">
                    {meta.symbol}
                  </span>
                  <span className="legend-label" aria-hidden="true">
                    {meta.label}
                  </span>
                  <span className="sr-only">{meta.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        <span className="legend-divider" aria-hidden="true" />

        <div className="legend-group">
          <span className="legend-title">Tipos</span>
          <div className="legend-row" role="list" aria-label="Tipos de estabelecimento">
            {CATEGORIES.map((key) => {
              const Icon = CATEGORY_ICONS[key];
              const label = key === 'outro' ? 'Outro estabelecimento' : CATEGORY_LABELS[key];
              return (
                <span
                  key={key}
                  className="legend-icon legend-category"
                  role="listitem"
                  title={label}
                >
                  <Icon width={18} height={18} aria-hidden="true" />
                  <span className="sr-only">{label}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
