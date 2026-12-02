import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import {
  AccessibilityPage,
  PrivacyPage,
  TermsPage,
} from '../src/features/legal/LegalPages';

const CONTACT = 'edvaldo.s.dimap@gmail.com';

describe('Páginas legais', () => {
  it('publica a política de privacidade com contato', () => {
    render(
      <MemoryRouter>
        <PrivacyPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Política de Privacidade' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: CONTACT })).toHaveAttribute(
      'href',
      `mailto:${CONTACT}`,
    );
    expect(screen.getByRole('link', { name: 'Minha conta' })).toHaveAttribute('href', '/conta');
  });

  it('publica os termos de uso', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Termos de Uso' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Contribuições' })).toBeInTheDocument();
  });

  it('publica a declaração de acessibilidade', () => {
    render(
      <MemoryRouter>
        <AccessibilityPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: 'Declaração de Acessibilidade' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/WCAG 2.1/)).toBeInTheDocument();
  });
});
