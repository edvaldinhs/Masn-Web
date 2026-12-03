import { Suspense, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { BottomNav } from '../components/ui/BottomNav';
import { LiveRegion, Skeleton } from '../components/ui/Feedback';
import { FilterBar } from '../features/places/FilterBar';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { gsap, motionAllowed, useGSAP } from '../lib/motion';
import { useUiStore } from '../store/ui';
import { Footer } from './Footer';
import { UpdateBanner } from './UpdateBanner';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link ${isActive ? 'nav-link-active' : ''}`;

function isMapPath(pathname: string): boolean {
  return pathname === '/' || pathname.startsWith('/local/');
}

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const onMap = isMapPath(pathname);

  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header || !motionAllowed()) return;

      const ring = header.querySelector<SVGCircleElement>('.brand-glyph circle');
      if (ring?.getTotalLength) {
        const length = ring.getTotalLength();
        gsap.set(ring, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(ring, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out' });
      }

      gsap.from(header.querySelector('.brand'), {
        autoAlpha: 0,
        x: -6,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      });
      gsap.from(header.querySelectorAll('[data-nav-item]'), {
        autoAlpha: 0,
        y: -6,
        duration: 0.32,
        stagger: 0.045,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'opacity,visibility,transform',
      });
    },
    { scope: headerRef },
  );

  return (
    <header className="app-header" ref={headerRef}>
      <div className="app-header-inner">
        <NavLink to="/" className="brand" aria-label="Masn, ir para o mapa">
          <span className="brand-mark" aria-hidden="true">
            <svg
              className="brand-glyph"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.25}
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="brand-name">Masn</span>
        </NavLink>
        {onMap && isDesktop && (
          <div className="header-filter">
            <FilterBar />
          </div>
        )}
        <nav aria-label="Navegação principal" className="app-nav">
          <NavLink to="/" end className={navClass} data-nav-item>
            Mapa
          </NavLink>
          <NavLink to="/contribuir" className={navClass} data-nav-item>
            Contribuir
          </NavLink>
          <NavLink to="/conta" className={navClass} data-nav-item>
            Minha conta
          </NavLink>
          <NavLink to="/sobre" className={navClass} data-nav-item>
            Sobre
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export function AppLayout() {
  const announcement = useUiStore((state) => state.announcement);
  const { pathname } = useLocation();
  const onMap = isMapPath(pathname);
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo principal
      </a>
      <Header />
      <UpdateBanner />
      <main id="conteudo" tabIndex={-1} className="app-main">
        <Suspense
          fallback={
            <div className="route-loading">
              <Skeleton label="Carregando página…" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      {!onMap && <Footer />}
      <BottomNav />
      <LiveRegion message={announcement} />
    </>
  );
}

export function NotFoundPage() {
  return (
    <main className="page page--narrow error-page">
      <p className="micro">404 · Masn</p>
      <h1 className="error-page-title">Página não encontrada</h1>
      <p className="muted">O endereço acessado não existe.</p>
      <div className="page-actions">
        <NavLink to="/" className="btn btn-primary">
          Voltar ao mapa
        </NavLink>
      </div>
    </main>
  );
}
