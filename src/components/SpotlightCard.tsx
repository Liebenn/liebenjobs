import { useRef, useState, useEffect, type ReactNode, type MouseEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '../lib/utils';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  enableTilt?: boolean;
  specular?: boolean;
}

/**
 * Steel Obsidian card with cursor-tracking radial spotlight glare, specular top edge,
 * and subtle 3D tilt strictly gated to (hover: hover) and (pointer: fine).
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(45, 212, 191, 0.14)',
  enableTilt = true,
  specular = true,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 20, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const pctX = (px / rect.width) * 100;
    const pctY = (py / rect.height) * 100;
    setPos({ x: pctX, y: pctY, active: true });

    if (enableTilt && !reducedMotion) {
      const rx = ((py - rect.height / 2) / rect.height) * -3.5;
      const ry = ((px - rect.width / 2) / rect.width) * 3.5;
      setTilt({ rx, ry });
    }
  };

  const handleLeave = () => {
    setPos((prev) => ({ ...prev, active: false }));
    setTilt({ rx: 0, ry: 0 });
  };

  const transformStyle =
    canHover && enableTilt && !reducedMotion && pos.active
      ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
      : 'perspective(900px) rotateX(0deg) rotateY(0deg)';

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: canHover && enableTilt && !reducedMotion ? transformStyle : undefined,
        transition:
          canHover && enableTilt && !reducedMotion
            ? 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1)'
            : undefined,
      }}
      className={cn(
        'card-obsidian relative overflow-hidden rounded-2xl',
        specular && 'specular-top',
        className,
      )}
    >
      {canHover && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${pos.x}% ${pos.y}%, ${spotlightColor}, transparent 68%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
