import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppLayout } from '../src/app/layout';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<p>Mapa</p>} />
          <Route path="/local/:id" element={<p>Detalhe do local</p>} />
          <Route path="/sobre" element={<p>Sobre</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('layout', () => {
  it('não renderiza o footer no mapa principal', () => {
    renderAt('/');

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('não renderiza o footer no detalhe de um local', () => {
    renderAt('/local/centro-cultural');

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('mantém o footer nas demais páginas', () => {
    renderAt('/sobre');

    const footer = screen.getByRole('contentinfo');
    expect(footer).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacidade' })).toBeInTheDocument();
  });
});
