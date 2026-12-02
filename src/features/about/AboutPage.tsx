import { useRef } from 'react';
import { Link } from 'react-router';
import { Reveal } from '../../components/motion/Reveal';
import { StatusBadge } from '../../components/ui/Badge';
import { gsap, motionAllowed, useGSAP } from '../../lib/motion';
import { CRITERIA_FALLBACK, STATUSES, type DisplayStatus } from '../../types/api';

const STATUS_SUMMARY: Record<DisplayStatus, string> = {
  possui: 'Recurso disponível e confirmado.',
  nao_possui: 'Recurso ausente no local.',
  nao_confirmado: 'Ainda sem informação suficiente.',
  incerto: 'Sinais divergentes; revisar.',
};

export function AboutPage() {
  const pageRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!pageRef.current || !motionAllowed()) return;
      const shapes = Array.from(pageRef.current.querySelectorAll<SVGGeometryElement>('.about-hero-mark .draw'));
      shapes.forEach((shape) => {
        if (!shape.getTotalLength) return;
        const length = shape.getTotalLength();
        gsap.set(shape, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(shape, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' });
      });
    },
    { scope: pageRef },
  );

  return (
    <article className="about-page" ref={pageRef}>
      <header className="about-hero">
        <Reveal className="about-hero-copy">
          <p className="micro">Documento · Masn</p>
          <h1 className="page-title">Sobre o Masn</h1>
          <p className="about-lead">
            Mapa colaborativo de acessibilidade para pessoas surdas em Natal/RN.
          </p>
        </Reveal>
        <div className="about-hero-mark" aria-hidden="true">
          <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1">
            <circle className="draw" cx="60" cy="60" r="46" />
            <circle className="draw" cx="60" cy="60" r="28" />
            <circle cx="60" cy="60" r="3" fill="currentColor" stroke="none" />
            <path d="M60 4v16M60 100v16M4 60h16M100 60h16" />
            <path d="M60 34v14M60 72v14M34 60h14M72 60h14" strokeOpacity=".45" />
          </svg>
        </div>
      </header>

      <section className="about-section" aria-labelledby="status-title">
        <Reveal>
          <div className="section-heading">
            <span className="section-index">01</span>
            <h2 id="status-title" className="section-title">
              Status
            </h2>
          </div>
          <ul className="status-grid">
            {STATUSES.map((status) => (
              <li key={status} className="status-tile" data-stagger>
                <StatusBadge status={status} />
                <span className="status-tile-text">{STATUS_SUMMARY[status]}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="about-section" aria-labelledby="criteria-title">
        <Reveal>
          <div className="section-heading">
            <span className="section-index">02</span>
            <h2 id="criteria-title" className="section-title">
              10 critérios
            </h2>
          </div>
          <ol className="criteria-list">
            {CRITERIA_FALLBACK.map((criterion, index) => (
              <li key={criterion.key} className="criteria-item" data-stagger>
                <span className="criteria-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="criteria-label">{criterion.label}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="about-section" aria-labelledby="docs-title">
        <Reveal>
          <div className="section-heading">
            <span className="section-index">03</span>
            <h2 id="docs-title" className="section-title">
              Documentos
            </h2>
          </div>
          <ul className="legal-links">
            <li>
              <Link to="/privacidade">Política de Privacidade</Link>
            </li>
            <li>
              <Link to="/termos">Termos de Uso</Link>
            </li>
            <li>
              <Link to="/acessibilidade">Declaração de Acessibilidade</Link>
            </li>
          </ul>
        </Reveal>
      </section>
    </article>
  );
}
