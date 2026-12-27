import type { CSSProperties } from 'react';
import { cn } from '../lib/utils';

interface BorderBeamProps {
  className?: string;
  colorFrom?: string;
  colorTo?: string;
  duration?: number;
  borderWidth?: number;
}

/**
 * Magic UI-style animated glowing perimeter beam using conic-gradient + CSS mask.
 * Uses GPU-only transform rotation and respects prefers-reduced-motion.
 */
export function BorderBeam({
  className,
  colorFrom = '#2dd4bf',
  colorTo = '#38bdf8',
  duration = 6.5,
  borderWidth = 1.5,
}: BorderBeamProps) {
  const style = {
    '--beam-duration': `${duration}s`,
    padding: `${borderWidth}px`,
    WebkitMask:
      'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    maskComposite: 'exclude',
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]',
        className,
      )}
      style={style}
    >
      <div
        className="animate-border-beam absolute left-1/2 top-1/2 aspect-square w-[220%]"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg 260deg, ${colorFrom} 305deg, ${colorTo} 335deg, transparent 360deg)`,
        }}
      />
    </div>
  );
}
