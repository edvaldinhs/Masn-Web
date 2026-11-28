import { STATUS_META } from '../../lib/status';
import { STATUSES } from '../../types/api';

/** Legenda dos 4 status: cor + símbolo + forma + texto (nunca só cor). */
export function MapLegend() {
  return (
    <section className="map-legend" aria-labelledby="map-legend-title">
      <h2 id="map-legend-title">Como ler o mapa</h2>
      <div className="legend-items">
        {STATUSES.map((status) => {
          const meta = STATUS_META[status];
          return (
            <span key={status} className={`badge ${meta.className}`}>
              <span className={`status-shape shape-${meta.shape}`} aria-hidden="true">
                {meta.symbol}
              </span>
              <span>{meta.label}</span>
            </span>
          );
        })}
      </div>
      <p className="legend-caption">
        Os três primeiros são respondidos na contribuição. <strong>Incerto</strong> é calculado no
        resumo quando “possui” e “não possui” ficam próximos.
      </p>
    </section>
  );
}
