import { useState } from 'react';
import {
  IconCommerce,
  IconEducation,
  IconHealth,
  IconOther,
  IconPublic,
  IconTourism,
  IconTransport,
} from '../../components/ui/Icons';
import { STATUS_META } from '../../lib/status';
import { STATUSES } from '../../types/api';

const CATEGORIES = [
  { key: 'saude', label: 'Saúde', Icon: IconHealth },
  { key: 'educacao', label: 'Educação', Icon: IconEducation },
  { key: 'transporte', label: 'Transporte', Icon: IconTransport },
  { key: 'comercio', label: 'Comércio', Icon: IconCommerce },
  { key: 'turismo', label: 'Turismo', Icon: IconTourism },
  { key: 'servico_publico', label: 'Serviço público', Icon: IconPublic },
  { key: 'outro', label: 'Outro estabelecimento', Icon: IconOther },
] as const;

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
            {CATEGORIES.map(({ key, label, Icon }) => (
              <span key={key} className="legend-icon legend-category" role="listitem" title={label}>
                <Icon width={18} height={18} />
                <span className="sr-only">{label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
