import type { ReactNode } from 'react';
import { Link } from 'react-router';

const CONTACT_EMAIL = 'edvaldo.s.dimap@gmail.com';
const UPDATED_AT = '2 de dezembro de 2026';

function LegalLayout({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="page page--narrow legal-page">
      <header className="page-header">
        <div className="page-header-copy">
          <p className="micro">Documento · Masn</p>
          <h1 className="page-title">{title}</h1>
          <p className="page-lead">{intro}</p>
          <p className="legal-updated">Última atualização: {UPDATED_AT}</p>
        </div>
      </header>
      {children}
    </article>
  );
}

function ContactBlock() {
  return (
    <p>
      Dúvidas, solicitações ou reclamações sobre dados e acessibilidade podem ser enviadas para{' '}
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  );
}

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Política de Privacidade"
      intro="Como o Masn trata os dados de quem contribui com o mapa de acessibilidade de Natal/RN."
    >
      <section className="legal-section" aria-labelledby="dados-title">
        <h2 id="dados-title" className="section-title">
          Quais dados são tratados
        </h2>
        <ul className="legal-list">
          <li>
            <strong>Identificação pelo Google:</strong> o identificador da conta Google é
            armazenado apenas como hash; o e-mail não é guardado nem exibido.
          </li>
          <li>
            <strong>Nome de exibição:</strong> opcional, informado no modo demonstrativo.
          </li>
          <li>
            <strong>Contribuições:</strong> critérios de acessibilidade, descrição, contato,
            horários e eventuais evidências (imagens) enviadas para revisão.
          </li>
          <li>
            <strong>Registros de segurança:</strong> sessões de acesso e trilha de auditoria com
            identificação de IP convertida em hash.
          </li>
          <li>
            <strong>Cookies de sessão:</strong> cookies HttpOnly de autenticação e um cookie
            <code> masn_csrf </code> de proteção contra falsificação de requisição.
          </li>
        </ul>
      </section>

      <section className="legal-section" aria-labelledby="finalidade-title">
        <h2 id="finalidade-title" className="section-title">
          Para que os dados são usados
        </h2>
        <p>
          Os dados são usados para operar o mapa colaborativo, revisar contribuições, manter a
          segurança do serviço e cumprir obrigações legais. Não há anúncios, venda de dados ou
          rastreamento publicitário.
        </p>
      </section>

      <section className="legal-section" aria-labelledby="retencao-title">
        <h2 id="retencao-title" className="section-title">
          Retenção e direitos
        </h2>
        <p>
          Evidências e envios pendentes são removidos após o prazo de retenção configurado (180
          dias por padrão). A conta e suas contribuições podem ser excluídas a qualquer momento na
          página <Link to="/conta">Minha conta</Link>; a exclusão anonimiza as contribuições já
          enviadas.
        </p>
        <p>
          Você pode solicitar a exportação dos seus dados na própria conta. Para os demais direitos
          previstos na LGPD (Lei nº 13.709/2018), use o contato abaixo.
        </p>
      </section>

      <section className="legal-section" aria-labelledby="contato-title">
        <h2 id="contato-title" className="section-title">
          Contato
        </h2>
        <ContactBlock />
      </section>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout
      title="Termos de Uso"
      intro="Regras para consultar e contribuir com as informações do mapa Masn."
    >
      <section className="legal-section" aria-labelledby="uso-title">
        <h2 id="uso-title" className="section-title">
          Uso do serviço
        </h2>
        <p>
          O Masn é um mapa colaborativo de acessibilidade para pessoas surdas em Natal/RN. As
          informações são enviadas pela comunidade, passam por revisão e podem ser atualizadas ou
          removidas a qualquer momento.
        </p>
      </section>

      <section className="legal-section" aria-labelledby="contrib-title">
        <h2 id="contrib-title" className="section-title">
          Contribuições
        </h2>
        <ul className="legal-list">
          <li>Envie apenas informações que você acredita serem verdadeiras.</li>
          <li>Não publique conteúdo ofensivo, ilegal ou dados pessoais de terceiros sem permissão.</li>
          <li>
            Ao enviar uma contribuição, você concorda que as informações aprovadas passem a
            integrar o mapa público.
          </li>
          <li>A moderação pode aprovar, rejeitar ou solicitar ajustes, com registro do motivo.</li>
        </ul>
      </section>

      <section className="legal-section" aria-labelledby="garantia-title">
        <h2 id="garantia-title" className="section-title">
          Limitações
        </h2>
        <p>
          O mapa é um recurso informativo e pode conter imprecisões ou informações desatualizadas.
          Confirme condições de acessibilidade diretamente com o local antes de se deslocar. O
          serviço é oferecido sem garantia de disponibilidade contínua.
        </p>
      </section>

      <section className="legal-section" aria-labelledby="termos-contato-title">
        <h2 id="termos-contato-title" className="section-title">
          Contato
        </h2>
        <ContactBlock />
      </section>
    </LegalLayout>
  );
}

export function AccessibilityPage() {
  return (
    <LegalLayout
      title="Declaração de Acessibilidade"
      intro="O compromisso do Masn com uma experiência utilizável por pessoas surdas e por todos."
    >
      <section className="legal-section" aria-labelledby="meta-title">
        <h2 id="meta-title" className="section-title">
          Nosso objetivo
        </h2>
        <p>
          Buscamos atender às diretrizes WCAG 2.1 no nível AA. A interface foi construída com
          navegação por teclado, foco visível, atalho para pular ao conteúdo, regiões de aviso
          dinâmico para leitores de tela e respeito à preferência de redução de movimento.
        </p>
      </section>

      <section className="legal-section" aria-labelledby="recursos-title">
        <h2 id="recursos-title" className="section-title">
          Recursos implementados
        </h2>
        <ul className="legal-list">
          <li>Cor nunca é o único canal de informação: símbolos e rótulos acompanham os status.</li>
          <li>Formulários com rótulos, mensagens de erro e foco gerenciado.</li>
          <li>Layout responsivo com alvos de toque adequados.</li>
          <li>Textos em português e conteúdo em Libras nos critérios que descrevem os locais.</li>
        </ul>
      </section>

      <section className="legal-section" aria-labelledby="limitacoes-title">
        <h2 id="limitacoes-title" className="section-title">
          Limitações conhecidas
        </h2>
        <ul className="legal-list">
          <li>Os mapas usam tiles de terceiros (OpenStreetMap), que podem ter barreiras próprias.</li>
          <li>Evidências enviadas pela comunidade não são exibidas publicamente.</li>
          <li>Informações de acessibilidade dependem da precisão das contribuições.</li>
        </ul>
      </section>

      <section className="legal-section" aria-labelledby="acess-contato-title">
        <h2 id="acess-contato-title" className="section-title">
          Encontrou uma barreira?
        </h2>
        <p>
          Se algum recurso do Masn impedir seu uso, escreva para{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Vamos priorizar a correção.
        </p>
      </section>
    </LegalLayout>
  );
}
