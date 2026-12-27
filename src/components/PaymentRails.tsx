import { motion, useReducedMotion } from 'framer-motion';
import { Wallet, Landmark } from 'lucide-react';
import type { Lang } from '../types';
import { CONTENT } from '../data/content';
import { SpotlightCard } from './SpotlightCard';

interface PaymentRailsProps {
  lang: Lang;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function PaymentRails({ lang }: PaymentRailsProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();

  const cards = [
    {
      key: 'crypto',
      Icon: Wallet,
      accent: 'text-[#34d399]',
      badgeStyle: 'border-[#34d399]/30 bg-[#34d399]/10 text-[#34d399]',
      spotlight: 'rgba(52, 211, 153, 0.12)',
      data: t.payments.stablecoins,
    },
    {
      key: 'bank',
      Icon: Landmark,
      accent: 'text-[#38bdf8]',
      badgeStyle: 'border-[#38bdf8]/30 bg-[#38bdf8]/10 text-[#38bdf8]',
      spotlight: 'rgba(56, 189, 248, 0.12)',
      data: t.payments.bank,
    },
  ];

  return (
    <section
      id="pagos"
      className="section-divider relative bg-[#0c1116] py-16 lg:py-24"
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
            {t.payments.eyebrow}
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.1]">
            <span className="text-[#eef3f7]">{t.payments.titleLead}</span>{' '}
            <span className="text-[#8e9fad]">{t.payments.titleMuted}</span>
          </h2>
          <p className="mt-4 max-w-[56ch] text-base text-[#9aa8b4]">
            {t.payments.subtitle}
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {cards.map(({ key, Icon, accent, badgeStyle, spotlight, data }) => (
            <SpotlightCard key={key} spotlightColor={spotlight} enableTilt={true}>
              <div className="flex h-full flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#e2eef6]/10 bg-[#090d11]">
                      <Icon className={`h-5 w-5 ${accent}`} aria-hidden="true" />
                    </span>
                    <span
                      className={`font-mono-num rounded-full border px-2.5 py-1 text-xs font-semibold ${badgeStyle}`}
                    >
                      {data.badge}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-xl font-bold text-[#eef3f7]">
                    {data.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#9aa8b4]">
                    {data.desc}
                  </p>
                </div>

                <dl className="mt-6 divide-y divide-[#e2eef6]/[0.06] border-t border-[#e2eef6]/[0.08]">
                  {data.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                    >
                      <dt className="text-[#8494a2]">{row.label}</dt>
                      <dd className="font-mono-num font-medium text-[#eef3f7]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PaymentRails;
