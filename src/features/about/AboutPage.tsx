import { StatusBadge } from '../../components/ui/Badge';
import { STATUS_META } from '../../lib/status';
import { CRITERIA_FALLBACK, STATUSES } from '../../types/api';

export function AboutPage() {
  return (
    <article className="mx-auto max-w-4xl pb-10">
      <header className="bg-brand px-4 py-8 text-white">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-3xl font-black">Sobre o Masn</h1>
          <p className="mt-2 max-w-2xl">
            Um mapa colaborativo de acessibilidade para pessoas surdas em Natal/RN. Ele mostra o
            que cada local oferece em comunicação, sinalização, mídia e acessibilidade digital.
          </p>
        </div>
      </header>

      <section className="about-section" aria-labelledby="status-title">
        <h2 id="status-title">O que significam os status</h2>
        <p>
          Usamos cor, símbolo, forma e texto — nunca apenas cor — para que a informação seja
          compreendida por quem tem baixa visão ou daltonismo.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {STATUSES.map((status) => (
            <li key={status} className="info-tile flex flex-wrap items-center gap-2">
              <StatusBadge status={status} />
              <span className="text-sm">{STATUS_META[status].description}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="about-section" aria-labelledby="criteria-title">
        <h2 id="criteria-title">Os 10 critérios</h2>
        <ol className="mt-3 grid list-inside list-decimal gap-1 sm:grid-cols-2">
          {CRITERIA_FALLBACK.map((criterion) => (
            <li key={criterion.key} className="py-1">
              {criterion.label}
            </li>
          ))}
        </ol>
        <p className="field-hint mt-2">A lista completa e as descrições vêm de GET /criteria.</p>
      </section>
    </article>
  );
}
