import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { IconClose } from './Icons';

interface SheetProps {
  title: string;
  onClose: () => void;
  closeLabel?: string;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Bottom sheet (<640px) / painel lateral (>=1024px).
 * No mobile é um diálogo com armadilha de foco e fechamento por Escape.
 */
export function Sheet({ title, onClose, closeLabel = 'Fechar detalhes do local', children }: SheetProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || isDesktop || !containerRef.current) return;
      const focusables = Array.from(containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, [isDesktop, onClose]);

  return (
    <div
      ref={containerRef}
      className="detail-panel"
      role={isDesktop ? 'complementary' : 'dialog'}
      aria-modal={isDesktop ? undefined : true}
      aria-labelledby={titleId}
    >
      <div className="detail-panel-header">
        <h2 id={titleId} className="truncate text-lg font-bold">
          {title}
        </h2>
        <button
          ref={closeRef}
          type="button"
          className="close-button"
          onClick={onClose}
          aria-label={closeLabel}
        >
          <IconClose width={20} height={20} />
        </button>
      </div>
      <div className="detail-panel-body">{children}</div>
    </div>
  );
}
