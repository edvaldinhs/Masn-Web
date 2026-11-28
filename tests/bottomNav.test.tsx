import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { BottomNav } from '../src/components/ui/BottomNav';

describe('BottomNav', () => {
  it('oferece quatro abas com alvos nomeados', () => {
    render(
      <MemoryRouter>
        <BottomNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
    expect(within(nav).getByRole('link', { name: /Mapa/ })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: /Contribuir/ })).toHaveAttribute(
      'href',
      '/contribuir',
    );
    expect(within(nav).getByRole('link', { name: /Conta/ })).toHaveAttribute('href', '/conta');
    expect(within(nav).getByRole('link', { name: /Sobre/ })).toHaveAttribute('href', '/sobre');
  });
});
