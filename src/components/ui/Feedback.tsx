import type { ReactNode } from 'react';

/** Texto anunciado por leitores de tela (sem som, sem alert()). */
export function LiveRegion({ message }: { message: string }) {
  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {message}
    </div>
  );
}

export function SuccessMessage({ children }: { children: ReactNode }) {
  return (
    <div className="success-message" role="status" aria-live="polite">
      <span className="success-icon" aria-hidden="true">
        ✓
      </span>
      <div>{children}</div>
    </div>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <div className="error-message" role="alert">
      <span className="error-icon" aria-hidden="true">
        !
      </span>
      <div>{children}</div>
    </div>
  );
}

export function Skeleton({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="skeleton-stack" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="skeleton skeleton--lg" aria-hidden="true" />
      <div className="skeleton skeleton--md" aria-hidden="true" />
      <div className="skeleton skeleton--sm" aria-hidden="true" />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        ◎
      </div>
      <h2 className="empty-title">{title}</h2>
      <p className="empty-text">{description}</p>
      {children}
    </div>
  );
}
