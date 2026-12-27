import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Webhook,
  Cpu,
  GitBranch,
  BellRing,
  Database,
  Check,
  Plus,
  Filter,
  Trash2,
  FileSpreadsheet,
  LayoutTemplate,
  Smartphone,
  Monitor,
  CheckCircle2,
} from 'lucide-react';
import type { Lang, ServiceId } from '../types';
import { CONTENT } from '../data/content';
import { cn } from '../lib/utils';

interface ShowcasesProps {
  lang: Lang;
  onAddService: (serviceId: ServiceId) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function Showcases({ lang, onAddService }: ShowcasesProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  const [n8nHigh, setN8nHigh] = useState(true);
  const [cleanView, setCleanView] = useState(true);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [landingDay, setLandingDay] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const tiltStyle =
    isDesktop && !reducedMotion
      ? {
          transform: 'rotateX(8deg) rotateY(-10deg)',
          transformStyle: 'preserve-3d' as const,
        }
      : undefined;

  return (
    <section
      id="demos"
      className="section-divider relative bg-[#0c1116] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="max-w-3xl"
        >
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
            {t.showcases.eyebrow}
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.1]">
            <span className="text-[#eef3f7]">{t.showcases.titleLead}</span>{' '}
            <span className="text-[#8e9fad]">{t.showcases.titleMuted}</span>
          </h2>
          <p className="mt-4 max-w-[58ch] text-base text-[#9aa8b4]">
            {t.showcases.subtitle}
          </p>
        </motion.div>

        {/* 3 Showcase Cards in 1.1fr / 1fr editorial ratio */}
        <div className="mt-12 flex flex-col gap-7">
          {t.showcases.items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.42, delay: idx * 0.04, ease: EASE_OUT }}
              className="card-obsidian specular-top overflow-hidden rounded-2xl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
                {/* Left Copy Panel (1.1fr) */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-9">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono-num rounded-full border border-[#2dd4bf]/35 bg-[#2dd4bf]/10 px-2.5 py-1 text-xs font-semibold text-[#5eead4]">
                        {item.tag}
                      </span>
                      <span className="rounded-full border border-[#e2eef6]/10 bg-[#e2eef6]/[0.04] px-2.5 py-1 text-xs text-[#9aa8b4]">
                        {t.showcases.demoBadge}
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-2xl font-bold text-[#eef3f7]">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-[50ch] text-[15px] leading-relaxed text-[#9aa8b4]">
                      {item.problem}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      <span className="font-mono-num font-semibold text-[#eef3f7]">
                        {item.priceSummary}
                      </span>
                      <span className="text-[#e2eef6]/20">|</span>
                      <span className="font-mono-num text-[#8494a2]">
                        {item.turnaround}
                      </span>
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {item.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-sm text-[#9aa8b4]"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onAddService(item.serviceId)}
                      className="btn-secondary min-h-[42px] rounded-xl px-4 text-sm font-medium hover:border-[#2dd4bf]/45"
                    >
                      <Plus className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                      <span>{item.cta}</span>
                    </button>
                  </div>
                </div>

                {/* Right Staggered 3D Mini-Pipeline Viewport (1fr) */}
                <div className="flex flex-col justify-between border-t border-[#e2eef6]/[0.08] bg-[#090d11] p-6 sm:p-7 lg:border-l lg:border-t-0">
                  {/* Top toggle bar */}
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs text-[#8494a2]">
                      0{idx + 1} / {item.serviceId}
                    </span>

                    {item.id === 'n8n' && (
                      <div className="inline-flex rounded-lg border border-[#e2eef6]/10 bg-[#10171e] p-0.5">
                        <button
                          type="button"
                          onClick={() => setN8nHigh(true)}
                          className={cn(
                            'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            n8nHigh
                              ? 'bg-[#34d399]/15 text-[#34d399]'
                              : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          {item.toggleA}
                        </button>
                        <button
                          type="button"
                          onClick={() => setN8nHigh(false)}
                          className={cn(
                            'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            !n8nHigh
                              ? 'bg-[#fbbf24]/15 text-[#fbbf24]'
                              : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          {item.toggleB}
                        </button>
                      </div>
                    )}

                    {item.id === 'scraping' && (
                      <div className="inline-flex rounded-lg border border-[#e2eef6]/10 bg-[#10171e] p-0.5">
                        <button
                          type="button"
                          onClick={() => setCleanView(false)}
                          className={cn(
                            'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            !cleanView
                              ? 'bg-[#2dd4bf]/16 text-[#5eead4]'
                              : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          {item.toggleA}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCleanView(true)}
                          className={cn(
                            'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            cleanView
                              ? 'bg-[#34d399]/15 text-[#34d399]'
                              : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          {item.toggleB}
                        </button>
                      </div>
                    )}

                    {item.id === 'landing' && (
                      <div className="inline-flex rounded-lg border border-[#e2eef6]/10 bg-[#10171e] p-0.5">
                        <button
                          type="button"
                          onClick={() => setMobilePreview(false)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            !mobilePreview
                              ? 'bg-[#2dd4bf]/16 text-[#5eead4]'
                              : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.showcases.landingViz.desktopLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobilePreview(true)}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                            mobilePreview
                              ? 'bg-[#2dd4bf]/16 text-[#5eead4]'
                              : 'text-[#8494a2] hover:text-[#eef3f7]',
                          )}
                        >
                          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.showcases.landingViz.mobileLabel}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Mini-pipeline 3D visual body */}
                  <div className="showcase-perspective-stage bg-dot-grid flex flex-1 items-center justify-center rounded-xl border border-[#e2eef6]/[0.08] p-5">
                    {item.id === 'n8n' && (
                      <div
                        style={tiltStyle}
                        className="relative w-full max-w-[430px] space-y-2.5 transition-transform duration-300"
                      >
                        <svg
                          className="pointer-events-none absolute inset-0 h-full w-full"
                          viewBox="0 0 430 228"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M 28 42 L 28 60 Q 28 70, 44 70"
                            stroke="rgba(94,234,212,0.55)"
                            strokeWidth="1.6"
                          />
                          <path
                            d="M 48 92 L 48 112 Q 48 122, 64 122"
                            stroke="rgba(94,234,212,0.45)"
                            strokeWidth="1.6"
                          />
                          <path
                            d="M 110 144 C 110 164, 130 156, 138 170"
                            stroke={n8nHigh ? '#34d399' : 'rgba(226,238,246,0.16)'}
                            strokeWidth="1.6"
                          />
                          <path
                            d="M 225 144 C 245 162, 275 156, 290 170"
                            stroke={!n8nHigh ? '#fbbf24' : 'rgba(226,238,246,0.16)'}
                            strokeWidth="1.6"
                          />
                        </svg>

                        <div className="relative z-10 flex items-center gap-2.5 rounded-xl border border-[#e2eef6]/12 bg-[#151f28] p-3 shadow-[0_14px_28px_rgba(0,0,0,0.5)] md:ml-0">
                          <Webhook className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                          <span className="font-mono-num text-xs text-[#eef3f7]">
                            POST /lead-intake
                          </span>
                        </div>
                        <div className="relative z-10 flex items-center justify-between gap-2 rounded-xl border border-[#2dd4bf]/40 bg-[#151f28] p-3 shadow-[0_14px_28px_rgba(0,0,0,0.5)] md:ml-5">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#eef3f7]">
                            <Cpu className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                            Score Engine
                          </span>
                          <span
                            className={cn(
                              'font-mono-num rounded px-2 py-0.5 text-xs font-semibold',
                              n8nHigh
                                ? 'bg-[#34d399]/15 text-[#34d399]'
                                : 'bg-[#fbbf24]/15 text-[#fbbf24]',
                            )}
                          >
                            {n8nHigh ? '90/100' : '55/100'}
                          </span>
                        </div>
                        <div className="relative z-10 flex items-center gap-2.5 rounded-xl border border-[#e2eef6]/12 bg-[#151f28] p-3 shadow-[0_14px_28px_rgba(0,0,0,0.5)] md:ml-10">
                          <GitBranch className="h-4 w-4 text-[#9aa8b4]" aria-hidden="true" />
                          <span className="font-mono-num text-xs text-[#9aa8b4]">
                            {t.showcases.n8nViz.ifLabel}
                          </span>
                        </div>
                        <div className="relative z-10 grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2 md:ml-4">
                          <div
                            className={cn(
                              'rounded-xl border p-2.5 transition-opacity duration-200',
                              n8nHigh
                                ? 'border-[#34d399]/55 bg-[#34d399]/10 opacity-100'
                                : 'border-[#e2eef6]/[0.1] bg-[#10171e] opacity-65',
                            )}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34d399]">
                              <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              ALERT_READY
                            </div>
                            <p className="font-mono-num mt-1 break-all text-xs text-[#9aa8b4]">
                              {t.showcases.n8nViz.alertSub}
                            </p>
                          </div>
                          <div
                            className={cn(
                              'rounded-xl border p-2.5 transition-opacity duration-200',
                              !n8nHigh
                                ? 'border-[#fbbf24]/55 bg-[#fbbf24]/10 opacity-100'
                                : 'border-[#e2eef6]/[0.1] bg-[#10171e] opacity-65',
                            )}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#fbbf24]">
                              <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              LOGGED
                            </div>
                            <p className="font-mono-num mt-1 break-all text-xs text-[#9aa8b4]">
                              {t.showcases.n8nViz.crmSub}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {item.id === 'scraping' && (
                      <div
                        style={tiltStyle}
                        className="relative w-full max-w-[400px] space-y-2.5 transition-transform duration-300"
                      >
                        {/* Clean vertical SVG connector linking the 3 pipeline steps */}
                        <svg
                          className="pointer-events-none absolute inset-0 h-full w-full"
                          viewBox="0 0 400 220"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M 24 38 L 24 62 Q 24 72, 40 72"
                            stroke="rgba(94,234,212,0.5)"
                            strokeWidth="1.6"
                          />
                          <path
                            d="M 40 162 L 40 184 Q 40 194, 56 194"
                            stroke="rgba(52,211,153,0.5)"
                            strokeWidth="1.6"
                          />
                        </svg>

                        <div className="relative z-10 flex items-center justify-between rounded-xl border border-[#e2eef6]/12 bg-[#151f28] px-3.5 py-2.5 shadow-[0_14px_28px_rgba(0,0,0,0.5)]">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#eef3f7]">
                            <Filter className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                            normalize_domain()
                          </span>
                          <span className="font-mono-num text-xs text-[#9aa8b4]">
                            {cleanView
                              ? t.showcases.scrapingViz.cleanTitle
                              : t.showcases.scrapingViz.rawTitle}
                          </span>
                        </div>

                        <div className="relative z-10 space-y-2 rounded-xl border border-[#e2eef6]/10 bg-[#10171e] p-3 shadow-[0_16px_32px_rgba(0,0,0,0.55)] md:ml-4">
                          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e2eef6]/[0.06] bg-[#151f28] px-3 py-2 text-xs">
                            <span className="truncate font-medium text-[#eef3f7]">
                              Clínica Dental Sol
                            </span>
                            <span className="font-mono-num shrink-0 text-[#34d399]">
                              {t.showcases.scrapingViz.validLabel}
                            </span>
                          </div>

                          <div
                            className={cn(
                              'flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-opacity duration-200',
                              cleanView
                                ? 'border-[#fca5a5]/25 bg-[#fca5a5]/5 opacity-50 line-through'
                                : 'border-[#fbbf24]/40 bg-[#fbbf24]/10 opacity-100',
                            )}
                          >
                            <span className="truncate text-[#eef3f7]">
                              Clínica Dental Sol ({t.showcases.scrapingViz.upperTag})
                            </span>
                            <span className="font-mono-num inline-flex shrink-0 items-center gap-1 text-[#fca5a5]">
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              {t.showcases.scrapingViz.dupTag}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e2eef6]/[0.06] bg-[#151f28] px-3 py-2 text-xs">
                            <span className="truncate font-medium text-[#eef3f7]">
                              Estudio Arquitectos Norte
                            </span>
                            <span className="font-mono-num shrink-0 text-[#34d399]">
                              {t.showcases.scrapingViz.validLabel}
                            </span>
                          </div>
                        </div>

                        <div className="relative z-10 flex items-center justify-between rounded-xl border border-[#34d399]/35 bg-[#34d399]/10 px-3.5 py-2.5 text-xs md:ml-8">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#34d399]">
                            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                            UTF-8 CSV
                          </span>
                          <span className="font-mono-num text-[#eef3f7]">
                            {cleanView
                              ? `5 ${t.showcases.scrapingViz.keptLabel} · ${t.showcases.scrapingViz.dupShort}`
                              : t.showcases.scrapingViz.rawTitle}
                          </span>
                        </div>
                      </div>
                    )}

                    {item.id === 'landing' && (
                      <div
                        style={tiltStyle}
                        className="w-full max-w-[400px] space-y-3 transition-transform duration-300"
                      >
                        {/* Interactive D1 / D2 / D3 stepper */}
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e2eef6]/12 bg-[#151f28] px-3 py-2 text-xs shadow-[0_14px_28px_rgba(0,0,0,0.5)]">
                          <span className="inline-flex min-w-0 items-center gap-2 font-medium text-[#eef3f7]">
                            <LayoutTemplate className="h-4 w-4 shrink-0 text-[#5eead4]" aria-hidden="true" />
                            <span className="truncate">
                              {[
                                t.showcases.landingViz.day1,
                                t.showcases.landingViz.day2,
                                t.showcases.landingViz.day3,
                              ][landingDay]}
                            </span>
                          </span>
                          <div className="inline-flex shrink-0 items-center gap-1">
                            {(['D1', 'D2', 'D3'] as const).map((label, dayIdx) => (
                              <button
                                key={label}
                                type="button"
                                onClick={() => setLandingDay(dayIdx as 0 | 1 | 2)}
                                aria-pressed={landingDay === dayIdx}
                                className={cn(
                                  'font-mono-num cursor-pointer rounded px-2 py-0.5 text-xs font-semibold transition-colors',
                                  landingDay === dayIdx
                                    ? 'bg-[#2dd4bf]/20 text-[#5eead4]'
                                    : 'text-[#8494a2] hover:text-[#eef3f7]',
                                )}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Real editorial micro-UI per day (D1 / D2 / D3) */}
                        <div
                          className={cn(
                            'mx-auto rounded-xl border border-[#e2eef6]/14 bg-[#10171e] p-3.5 shadow-[0_20px_38px_rgba(0,0,0,0.6)] transition-[max-width] duration-200',
                            mobilePreview ? 'max-w-[214px]' : 'max-w-full',
                          )}
                        >
                          <div className="mb-3 flex items-center justify-between border-b border-[#e2eef6]/[0.07] pb-2">
                            <div className="flex gap-1.5">
                              <span className="h-2 w-2 rounded-full bg-[#e2eef6]/16" />
                              <span className="h-2 w-2 rounded-full bg-[#e2eef6]/16" />
                              <span className="h-2 w-2 rounded-full bg-[#2dd4bf]" />
                            </div>
                            <span className="font-mono-num text-xs text-[#8494a2]">
                              {mobilePreview ? '390px' : '1440px'} · D{landingDay + 1}
                            </span>
                          </div>

                          {landingDay === 0 && (
                            <div
                              className={cn(
                                'grid gap-2',
                                mobilePreview ? 'grid-cols-1' : 'grid-cols-2',
                              )}
                            >
                              {t.showcases.landingViz.day1Blocks.map((block, bIdx) => (
                                <div
                                  key={block}
                                  className={cn(
                                    'rounded-lg border px-2.5 py-2 text-xs',
                                    bIdx === 0
                                      ? 'border-[#2dd4bf]/40 bg-[#2dd4bf]/10 font-semibold text-[#5eead4]'
                                      : 'border-[#e2eef6]/[0.08] bg-[#151f28] text-[#eef3f7]',
                                  )}
                                >
                                  <span className="font-mono-num mr-1.5 text-[#8494a2]">
                                    0{bIdx + 1}
                                  </span>
                                  {block}
                                </div>
                              ))}
                            </div>
                          )}

                          {landingDay === 1 && (
                            <div
                              className={cn(
                                'grid gap-2.5',
                                mobilePreview ? 'grid-cols-1' : 'grid-cols-12',
                              )}
                            >
                              <div className={cn('space-y-1.5', !mobilePreview && 'col-span-6')}>
                                <p className="font-display text-sm font-bold text-[#eef3f7]">
                                  LiebenJobs UI
                                </p>
                                <p className="text-xs text-[#9aa8b4]">
                                  Sora · DM Sans · 44px
                                </p>
                                <span className="inline-flex rounded-md bg-gradient-to-b from-[#5eead4] to-[#14b8a6] px-2.5 py-1 text-xs font-semibold text-[#041413]">
                                  CTA AAA
                                </span>
                              </div>
                              <div
                                className={cn(
                                  'grid grid-cols-2 gap-1.5',
                                  !mobilePreview && 'col-span-6',
                                )}
                              >
                                {t.showcases.landingViz.day2Tokens.map((tok) => (
                                  <div
                                    key={tok}
                                    className="font-mono-num flex items-center gap-1.5 rounded-lg border border-[#e2eef6]/[0.08] bg-[#151f28] px-2 py-1.5 text-xs text-[#eef3f7]"
                                  >
                                    {tok.startsWith('#') && (
                                      <span
                                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#e2eef6]/20"
                                        style={{ backgroundColor: tok }}
                                      />
                                    )}
                                    <span className="truncate">{tok}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {landingDay === 2 && (
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {t.showcases.landingViz.day3Checks.map((check) => (
                                <div
                                  key={check}
                                  className="font-mono-num flex items-center gap-1.5 rounded-lg border border-[#34d399]/30 bg-[#34d399]/8 px-2.5 py-1.5 text-xs text-[#eef3f7]"
                                >
                                  <CheckCircle2
                                    className="h-3.5 w-3.5 shrink-0 text-[#34d399]"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{check}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {t.showcases.landingViz.checks.map((check) => (
                            <div
                              key={check}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2eef6]/[0.08] bg-[#151f28] px-2.5 py-1.5 text-xs whitespace-nowrap text-[#9aa8b4]"
                            >
                              <Check className="h-3 w-3 shrink-0 text-[#34d399]" aria-hidden="true" />
                              <span>{check}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
