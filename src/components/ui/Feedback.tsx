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
      <span aria-hidden="true">!</span>
      <div>{children}</div>
    </div>
  );
}

export function Skeleton({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="space-y-3" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="skeleton h-5 w-2/3" aria-hidden="true" />
      <div className="skeleton h-4 w-full" aria-hidden="true" />
      <div className="skeleton h-4 w-4/5" aria-hidden="true" />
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
      <h2 className="text-lg font-bold">{title}</h2>
      <p>{description}</p>
      {children}
    </div>
  );
}
