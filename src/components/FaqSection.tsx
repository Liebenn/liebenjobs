import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { Lang } from '../types';
import { CONTENT } from '../data/content';
import { cn } from '../lib/utils';

interface FaqSectionProps {
  lang: Lang;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function FaqSection({ lang }: FaqSectionProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="section-divider relative bg-[#070a0d] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Real sticky editorial heading on desktop */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, ease: EASE_OUT }}
            className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start"
          >
            <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
              {t.faq.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.75rem,2.8vw,2.4rem)] font-bold leading-[1.12]">
              <span className="text-[#eef3f7]">{t.faq.titleLead}</span>{' '}
              <span className="text-[#8e9fad]">{t.faq.titleMuted}</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#9aa8b4]">
              {t.faq.subtitle}
            </p>
          </motion.div>

          {/* Right 8-col accordion list */}
          <div className="divide-y divide-[#e2eef6]/[0.08] border-y border-[#e2eef6]/[0.08] lg:col-span-8">
            {t.faq.items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[#5eead4]"
                  >
                    <span className="font-display text-base font-semibold text-[#eef3f7] sm:text-[17px]">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e2eef6]/10 bg-[#10171e] text-[#9aa8b4] transition-transform duration-200',
                        isOpen && 'rotate-45 border-[#2dd4bf]/45 text-[#5eead4]',
                      )}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[65ch] pb-5 text-sm leading-relaxed text-[#9aa8b4]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
