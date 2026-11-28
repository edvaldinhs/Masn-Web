import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router';
import { BottomNav } from '../components/ui/BottomNav';
import { LiveRegion, Skeleton } from '../components/ui/Feedback';
import { useUiStore } from '../store/ui';
import { UpdateBanner } from './UpdateBanner';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link min-h-11 rounded-lg px-3 py-2 ${isActive ? 'nav-link-active' : ''}`;

export function Header() {
  return (
    <header className="app-header">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 sm:px-5">
        <NavLink to="/" className="brand flex min-h-11 items-center gap-2 px-1 text-xl font-black">
          <span className="brand-mark" aria-hidden="true">
            ◎
          </span>
          <span>Masn</span>
        </NavLink>
        <nav aria-label="Navegação principal" className="flex flex-1 flex-wrap gap-1">
          <NavLink to="/" end className={navClass}>
            Mapa
          </NavLink>
          <NavLink to="/contribuir" className={navClass}>
            Contribuir
          </NavLink>
          <NavLink to="/conta" className={navClass}>
            Minha conta
          </NavLink>
          <NavLink to="/sobre" className={navClass}>
            Sobre
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export function AppLayout() {
  const announcement = useUiStore((state) => state.announcement);
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo principal
      </a>
      <Header />
      <UpdateBanner />
      <main id="conteudo" tabIndex={-1} className="app-main">
        <Suspense fallback={<div className="p-6"><Skeleton label="Carregando página…" /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <BottomNav />
      <LiveRegion message={announcement} />
    </>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="mt-2">O endereço acessado não existe.</p>
      <NavLink to="/" className="btn btn-primary mt-4 inline-flex min-h-11 items-center rounded-lg px-4">
        Voltar ao mapa
      </NavLink>
    </div>
  );
}
