import { useRef, type ReactNode } from 'react';
import { gsap, motionAllowed, useGSAP } from '../../lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  stagger?: boolean;
  delay?: number;
  scroll?: boolean;
  distance?: number;
}

/**
 * Entrada discreta para blocos de página. O conteúdo já nasce visível; a
 * timeline só roda quando o usuário permitiu movimento.
 */
export function Reveal({
  children,
  className,
  stagger = false,
  delay = 0,
  scroll = false,
  distance = 8,
}: RevealProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root || !motionAllowed()) return;

      const targets = stagger ? Array.from(root.querySelectorAll('[data-stagger]')) : [root];
      if (!targets.length) return;

      gsap.from(targets, {
        autoAlpha: 0,
        y: distance,
        duration: 0.42,
        ease: 'power2.out',
        stagger: stagger ? 0.045 : 0,
        delay,
        clearProps: 'opacity,visibility,transform',
        scrollTrigger: scroll
          ? {
              trigger: root,
              start: 'top 88%',
              once: true,
            }
          : undefined,
      });
    },
    { scope, dependencies: [stagger, delay, scroll, distance] },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
