import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { gsap, motionAllowed, useGSAP } from '../../lib/motion';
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
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const typingInSearch =
      document.activeElement instanceof HTMLElement &&
      document.activeElement.closest('.filter-bar') !== null;
    if (!typingInSearch) closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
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
  }, [isDesktop]);

  useGSAP(
    () => {
      const panel = containerRef.current;
      if (!panel || !motionAllowed()) return;

      // Painel lateral (>=640px) entra pela direita; bottom sheet entra por baixo.
      const fromRight = window.matchMedia('(min-width: 640px)').matches;
      if (fromRight) {
        gsap.from(panel, {
          xPercent: 100,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      } else {
        const distance = window.innerHeight - panel.getBoundingClientRect().top + 24;
        gsap.from(panel, {
          y: distance,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }

      const header = panel.querySelector('.detail-panel-header');
      if (header) {
        gsap.from(header, {
          autoAlpha: 0,
          y: -6,
          duration: 0.28,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
        });
      }

      const staggered = Array.from(panel.querySelectorAll('[data-stagger]'));
      const targets = staggered.length
        ? staggered
        : Array.from(panel.querySelectorAll('.detail-panel-body > *'));

      if (targets.length) {
        gsap.from(targets, {
          autoAlpha: 0,
          y: 8,
          duration: 0.34,
          delay: 0.04,
          stagger: 0.035,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
        });
      }
    },
    { scope: containerRef },
  );

  return (
    <div
      ref={containerRef}
      className="detail-panel detail-panel--gsap"
      role={isDesktop ? 'complementary' : 'dialog'}
      aria-modal={isDesktop ? undefined : true}
      aria-labelledby={titleId}
    >
      <div className="sheet-grip" aria-hidden="true" />
      <div className="detail-panel-header">
        <h2 id={titleId} className="detail-panel-title">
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
