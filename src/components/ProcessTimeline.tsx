import { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { ClipboardCheck, ShieldCheck, Sparkles, PackageCheck } from 'lucide-react';
import type { Lang } from '../types';
import { CONTENT } from '../data/content';
import { cn } from '../lib/utils';

interface ProcessTimelineProps {
  lang: Lang;
}

const STEP_ICONS = [ClipboardCheck, ShieldCheck, Sparkles, PackageCheck];
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function ProcessTimeline({ lang }: ProcessTimelineProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [litCount, setLitCount] = useState(1);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 78%', 'end 52%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [reducedMotion ? 1 : 0.12, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (reducedMotion) return;
    if (latest > 0.8) setLitCount(4);
    else if (latest > 0.55) setLitCount(3);
    else if (latest > 0.3) setLitCount(2);
    else setLitCount(1);
  });

  return (
    <section
      id="proceso"
      ref={ref}
      className="section-divider relative bg-[#070a0d] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="max-w-3xl"
        >
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
            {t.process.eyebrow}
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.1]">
            <span className="text-[#eef3f7]">{t.process.titleLead}</span>{' '}
            <span className="text-[#8e9fad]">{t.process.titleMuted}</span>
          </h2>
        </motion.div>

        <div className="relative mt-14">
          {/* Desktop horizontal Electric Teal-Sky gradient connector */}
          <div
            aria-hidden="true"
            className="absolute left-8 right-8 top-6 hidden h-[2px] bg-[#e2eef6]/[0.08] lg:block"
          >
            <motion.div
              className="h-full origin-left bg-gradient-to-r from-[#2dd4bf] via-[#5eead4] to-[#38bdf8]"
              style={{ scaleX: lineScale }}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.process.steps.map((step, idx) => {
              const Icon = STEP_ICONS[idx] ?? ClipboardCheck;
              const isLit = reducedMotion || idx < litCount;
              return (
                <motion.div
                  key={step.num}
                  initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_OUT }}
                  className="relative"
                >
                  <div
                    className={cn(
                      'relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-xl border transition-colors duration-300 shadow-[inset_0_1px_0_rgba(226,238,246,0.08)]',
                      isLit
                        ? 'border-[#2dd4bf]/60 bg-[#122026] text-[#5eead4] shadow-[0_0_24px_-6px_rgba(45,212,191,0.45)]'
                        : 'border-[#e2eef6]/12 bg-[#10171e] text-[#8494a2]',
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          'font-mono-num text-xs font-semibold transition-colors duration-300',
                          isLit ? 'text-[#5eead4]' : 'text-[#8494a2]',
                        )}
                      >
                        {step.num}
                      </span>
                      <span className="font-mono-num rounded-full border border-[#e2eef6]/10 bg-[#10171e] px-2 py-0.5 text-xs text-[#9aa8b4]">
                        {step.timing}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-lg font-bold text-[#eef3f7]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9aa8b4]">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
