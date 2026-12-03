import { Link } from 'react-router';

const CONTACT_EMAIL = 'edvaldo.s.dimap@gmail.com';

/** Rodapé com documentos legais e contato, presente fora das rotas de mapa. */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p className="site-footer-brand">
          Masn · Mapa de acessibilidade para pessoas surdas em Natal/RN
        </p>
        <nav aria-label="Documentos e contato" className="site-footer-links">
          <Link to="/sobre">Sobre</Link>
          <Link to="/privacidade">Privacidade</Link>
          <Link to="/termos">Termos</Link>
          <Link to="/acessibilidade">Acessibilidade</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>Contato</a>
        </nav>
      </div>
    </footer>
  );
}
