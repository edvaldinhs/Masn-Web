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

      <section className="about-section" aria-labelledby="method-title">
        <h2 id="method-title">Como funciona a metodologia</h2>
        <p>
          Cada local é avaliado por 10 critérios. As informações vêm de contribuições da comunidade
          e passam por revisão antes de aparecerem no mapa. O resumo usa quatro situações:
        </p>
        <ul className="mt-3 space-y-2">
          <li>
            <strong>Acessível:</strong> pelo menos um critério “Possui” e nenhum “Não possui”.
          </li>
          <li>
            <strong>Parcialmente acessível:</strong> há recursos disponíveis e também ausências.
          </li>
          <li>
            <strong>Sem informações:</strong> nenhum critério foi confirmado.
          </li>
          <li>
            <strong>Informações divergentes:</strong> “possui” e “não possui” estão muito
            próximos; o mapa exibe o estado <em>incerto</em> para pedir uma nova conferência.
          </li>
        </ul>
        <p className="mt-3">
          O <strong>índice de confiança</strong> aumenta com contribuidores diferentes e diminui
          quando os dados ficam com mais de 180 dias. Ele é mostrado em porcentagem junto com a data
          da última atualização.
        </p>
      </section>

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

      <section className="about-section" aria-labelledby="contribute-title">
        <h2 id="contribute-title">Como contribuir</h2>
        <ol className="mt-3 list-inside list-decimal space-y-1">
          <li>Entre com o Google ou, em desenvolvimento, com o botão “Entrar como demo”.</li>
          <li>Escolha o ponto no mapa (ou use “Contribuir neste ponto”).</li>
          <li>Preencha nome, categoria, endereço e canais de contato escrito.</li>
          <li>Marque o status de cada critério; foto-evidência é opcional.</li>
          <li>Revise e envie. Você verá uma confirmação por texto, sem sons.</li>
        </ol>
      </section>

      <section className="about-section" aria-labelledby="privacy-title">
        <h2 id="privacy-title">Privacidade</h2>
        <p>
          Não pedimos e-mail e não armazenamos endereço de e-mail no banco. A sessão fica em cookies
          HttpOnly; o front nunca guarda tokens de acesso. Nome e contribuições são usados apenas
          para identificar a revisão. Você pode excluir sua conta em “Minha conta”. Fotos
          enviadas têm o EXIF removido na API antes de ficarem públicas.
        </p>
        <p className="mt-2">
          O mapa usa tiles do OpenStreetMap. A localização do dispositivo só é solicitada quando
          você toca no botão “Usar minha localização”.
        </p>
      </section>
    </article>
  );
}
