import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Bot,
  Check,
  Copy,
  Download,
  ChevronDown,
  X,
  Clock,
  FileText,
  Layers,
  Mail,
  Repeat,
  Send,
  ShieldCheck,
  Receipt,
  Landmark,
} from 'lucide-react';
import { toast } from 'sonner';
import type {
  BillingMode,
  Lang,
  MonthlyPlanId,
  PaymentRailKey,
  ScopeState,
  ServiceId,
  TierKey,
} from '../types';
import { CONTENT } from '../data/content';
import {
  MONTHLY_PRICING,
  SERVICE_ORDER,
  SERVICE_PRICING,
  buildBriefMailto,
  buildBriefTelegramUrl,
  calculateScopeEstimate,
  cn,
  copyText,
  downloadFile,
  formatUsd,
  generateBriefText,
} from '../lib/utils';
import {
  hapticImpact,
  hapticSelection,
  openTelegramChatLink,
  sendBriefViaTelegramBot,
  type TelegramContextState,
} from '../lib/telegram';
import { SpotlightCard } from './SpotlightCard';

interface ScopeBuilderProps {
  lang: Lang;
  scope: ScopeState;
  onUpdateScope: (updater: (prev: ScopeState) => ScopeState) => void;
  tma?: TelegramContextState;
}

const PILL_SPRING = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 };
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const RAIL_OPTIONS: {
  key: PaymentRailKey;
  short: Record<Lang, string>;
  Icon: typeof ShieldCheck;
}[] = [
  { key: 'escrow', short: { es: 'Hitos', en: 'Milestones' }, Icon: ShieldCheck },
  { key: 'request', short: { es: 'Request', en: 'Request' }, Icon: Receipt },
  { key: 'bitwage', short: { es: 'Bitwage', en: 'Bitwage' }, Icon: Landmark },
];

export function ScopeBuilder({ lang, scope, onUpdateScope, tma }: ScopeBuilderProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();
  const [expandedService, setExpandedService] = useState<ServiceId | null>('landing');

  const estimate = calculateScopeEstimate(scope);
  const briefText = generateBriefText(scope, lang);
  const hasSelection = scope.mode === 'monthly' || estimate.activeIds.length > 0;

  const setMode = (mode: BillingMode) => {
    hapticSelection();
    onUpdateScope((prev) => ({ ...prev, mode }));
  };

  const toggleService = (id: ServiceId) => {
    hapticImpact('light');
    onUpdateScope((prev) => ({
      ...prev,
      selectedServices: {
        ...prev.selectedServices,
        [id]: {
          ...prev.selectedServices[id],
          enabled: !prev.selectedServices[id].enabled,
        },
      },
    }));
  };

  const setTier = (id: ServiceId, tier: TierKey) => {
    hapticSelection();
    onUpdateScope((prev) => ({
      ...prev,
      selectedServices: {
        ...prev.selectedServices,
        [id]: { enabled: true, tier },
      },
    }));
  };

  const setMonthlyPlan = (monthlyPlan: MonthlyPlanId) => {
    hapticSelection();
    onUpdateScope((prev) => ({ ...prev, monthlyPlan }));
  };

  const setPaymentRail = (paymentRail: PaymentRailKey) => {
    hapticSelection();
    onUpdateScope((prev) => ({ ...prev, paymentRail }));
  };

  const handleSendToBot = () => {
    if (!hasSelection) return;
    if (sendBriefViaTelegramBot(scope, lang)) {
      toast.success(
        lang === 'es'
          ? 'Brief enviado a @LiebenJobs_bot.'
          : 'Brief sent to @LiebenJobs_bot.',
      );
    } else {
      toast.error(
        lang === 'es'
          ? 'Abre la app desde el botón del bot para enviar directo.'
          : 'Open the app from the bot keyboard button to send directly.',
      );
    }
  };

  const handleCopy = async () => {
    if (!hasSelection) return;
    const ok = await copyText(briefText);
    if (ok) toast.success(t.toasts.briefCopied);
    else toast.error(t.toasts.briefCopyFail);
  };

  const handleDownload = () => {
    if (!hasSelection) return;
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadFile(
      briefText,
      `liebenjobs-brief-${dateStr}.txt`,
      'text/plain;charset=utf-8',
    );
    toast.success(t.toasts.briefDownloaded);
  };

  return (
    <section
      id="alcance"
      className="section-divider relative bg-[#070a0d] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Header + Billing mode segmented switch */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.42, ease: EASE_OUT }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
              {t.scope.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.75rem,3vw,2.65rem)] font-bold leading-[1.1]">
              <span className="text-[#eef3f7]">{t.scope.titleLead}</span>{' '}
              <span className="text-[#8e9fad]">{t.scope.titleMuted}</span>
            </h2>
            <p className="mt-4 max-w-[56ch] text-base text-[#9aa8b4]">
              {t.scope.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.scope.eyebrow}
            className="inline-flex self-start rounded-xl border border-[#e2eef6]/10 bg-[#0c1116] p-1"
          >
            {(
              [
                { key: 'project', label: t.scope.modeProject, Icon: Layers },
                { key: 'monthly', label: t.scope.modeMonthly, Icon: Repeat },
              ] as const
            ).map(({ key, label, Icon }) => {
              const active = scope.mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(key)}
                  className={cn(
                    'relative z-10 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors',
                    active ? 'text-[#eef3f7]' : 'text-[#8494a2] hover:text-[#eef3f7]',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="mode-pill"
                      transition={PILL_SPRING}
                      className="absolute inset-0 -z-10 rounded-lg border border-[#e2eef6]/14 bg-[#151f28] shadow-[inset_0_1px_0_rgba(226,238,246,0.08)]"
                    />
                  )}
                  <Icon className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Main 2-column grid */}
        <div className="mt-10 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* Left column: Service cards or Monthly plans */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {scope.mode === 'project' ? (
                <motion.div
                  key="project-grid"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className="grid grid-cols-1 gap-4"
                >
                  {SERVICE_ORDER.map((id) => {
                    const svc = t.scope.services[id];
                    const pricing = SERVICE_PRICING[id];
                    const sel = scope.selectedServices[id];
                    const activePrice = pricing[sel.tier];
                    const isExpanded = expandedService === id;

                    return (
                      <SpotlightCard
                        key={id}
                        enableTilt={false}
                        className={cn(
                          'transition-colors duration-200',
                          sel.enabled
                            ? 'border-[#2dd4bf]/48'
                            : 'border-[#e2eef6]/[0.08] hover:border-[#e2eef6]/[0.16]',
                        )}
                      >
                        <div className="p-5 sm:p-6">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex min-w-0 flex-1 items-start gap-3.5">
                              {/* Tactile accessible checkbox */}
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={sel.enabled}
                                aria-label={svc.title}
                                onClick={() => toggleService(id)}
                                className={cn(
                                  'mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors',
                                  sel.enabled
                                    ? 'border-[#5eead4] bg-[#2dd4bf] text-[#041413]'
                                    : 'border-[#e2eef6]/20 bg-[#090d11] text-transparent hover:border-[#e2eef6]/40',
                                )}
                              >
                                <Check className="h-4 w-4 stroke-[2.8]" aria-hidden="true" />
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleService(id)}
                                    className="font-display cursor-pointer text-left text-lg font-bold text-[#eef3f7] transition-colors hover:text-[#5eead4]"
                                  >
                                    {svc.title}
                                  </button>
                                  <span className="font-mono-num rounded-full border border-[#e2eef6]/10 bg-[#090d11] px-2 py-0.5 text-xs text-[#9aa8b4]">
                                    {svc.turnaround}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-sm text-[#9aa8b4]">
                                  {svc.tagline}
                                </p>
                              </div>
                            </div>

                            {/* Right price readout */}
                            <div className="text-right">
                              <p className="font-mono-num text-xl font-bold text-[#eef3f7]">
                                {formatUsd(activePrice)}
                              </p>
                              <p className="font-mono-num text-xs text-[#8494a2]">USD</p>
                            </div>
                          </div>

                          {/* Tier toggle + deliverables accordion trigger */}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2eef6]/[0.06] pt-4">
                            <div className="inline-flex rounded-lg border border-[#e2eef6]/10 bg-[#090d11] p-0.5">
                              {(
                                [
                                  { key: 'base', label: svc.baseLabel, price: pricing.base },
                                  { key: 'pro', label: svc.proLabel, price: pricing.pro },
                                ] as const
                              ).map((opt) => {
                                const isActive = sel.tier === opt.key;
                                return (
                                  <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => setTier(id, opt.key)}
                                    className={cn(
                                      'min-h-[34px] cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
                                      isActive && sel.enabled
                                        ? opt.key === 'pro'
                                          ? 'bg-[#38bdf8]/16 text-[#38bdf8]'
                                          : 'bg-[#2dd4bf]/16 text-[#5eead4]'
                                        : isActive
                                          ? 'bg-[#151f28] text-[#eef3f7]'
                                          : 'text-[#8494a2] hover:text-[#eef3f7]',
                                    )}
                                  >
                                    {opt.label}{' '}
                                    <span className="font-mono-num opacity-85">
                                      · {formatUsd(opt.price)}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => setExpandedService(isExpanded ? null : id)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#9aa8b4] transition-colors hover:text-[#eef3f7]"
                            >
                              <span>{t.scope.includedLabel}</span>
                              <ChevronDown
                                className={cn(
                                  'h-4 w-4 transition-transform duration-200',
                                  isExpanded && 'rotate-180',
                                )}
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                                transition={{ duration: 0.2, ease: EASE_OUT }}
                                className="overflow-hidden"
                              >
                                <p className="mt-3 text-xs font-medium text-[#eef3f7]">
                                  {sel.tier === 'base' ? svc.baseDesc : svc.proDesc}
                                </p>
                                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {svc.deliverables.map((d) => (
                                    <li
                                      key={d}
                                      className="flex items-start gap-2 text-xs text-[#9aa8b4]"
                                    >
                                      <Check
                                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34d399]"
                                        aria-hidden="true"
                                      />
                                      <span>{d}</span>
                                    </li>
                                  ))}
                                </ul>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </SpotlightCard>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="monthly-grid"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  {(['maintenance', 'execution'] as const).map((planId) => {
                    const plan = t.scope.monthlyPlans[planId];
                    const selected = scope.monthlyPlan === planId;
                    const price = MONTHLY_PRICING[planId];

                    return (
                      <SpotlightCard
                        key={planId}
                        enableTilt={true}
                        spotlightColor={
                          planId === 'execution'
                            ? 'rgba(56, 189, 248, 0.14)'
                            : 'rgba(45, 212, 191, 0.14)'
                        }
                        className={cn(
                          'h-full transition-colors duration-200',
                          selected
                            ? 'border-[#2dd4bf]/50'
                            : 'border-[#e2eef6]/[0.08] hover:border-[#e2eef6]/[0.16]',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setMonthlyPlan(planId)}
                          className="flex h-full w-full cursor-pointer flex-col justify-between p-6 text-left"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={cn(
                                  'font-mono-num rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                                  planId === 'execution'
                                    ? 'border-[#38bdf8]/35 bg-[#38bdf8]/10 text-[#38bdf8]'
                                    : 'border-[#2dd4bf]/35 bg-[#2dd4bf]/10 text-[#5eead4]',
                                )}
                              >
                                {plan.badge}
                              </span>
                              <span
                                className={cn(
                                  'flex h-5 w-5 items-center justify-center rounded-full border',
                                  selected
                                    ? 'border-[#5eead4] bg-[#2dd4bf] text-[#041413]'
                                    : 'border-[#e2eef6]/20 bg-[#090d11]',
                                )}
                              >
                                {selected && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                              </span>
                            </div>

                            <h3 className="font-display mt-4 text-xl font-bold text-[#eef3f7]">
                              {plan.title}
                            </h3>
                            <p className="mt-2 text-sm text-[#9aa8b4]">{plan.subtitle}</p>

                            <div className="mt-5 flex items-baseline gap-1.5 border-b border-[#e2eef6]/[0.08] pb-4">
                              <span className="font-mono-num text-3xl font-bold text-[#eef3f7]">
                                {formatUsd(price)}
                              </span>
                              <span className="text-xs font-medium text-[#8494a2]">
                                USD {t.scope.perMonth}
                              </span>
                            </div>

                            <ul className="mt-4 space-y-2.5">
                              {plan.bullets.map((b) => (
                                <li
                                  key={b}
                                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#9aa8b4]"
                                >
                                  <Check
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34d399]"
                                    aria-hidden="true"
                                  />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <p className="mt-6 text-xs font-medium text-[#8494a2]">
                            {t.scope.noLockIn}
                          </p>
                        </button>
                      </SpotlightCard>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right column: Sticky live summary & brief preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <div className="card-obsidian specular-top rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#e2eef6]/[0.08] pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-[#eef3f7]">
                    {t.scope.summaryTitle}
                  </h3>
                </div>
                <span className="font-mono-num rounded-full bg-[#e2eef6]/[0.06] px-2.5 py-0.5 text-xs text-[#9aa8b4]">
                  {estimate.count} {t.scope.selectedLabel}
                </span>
              </div>

              {/* Totals */}
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-[#e2eef6]/[0.08] bg-[#090d11] p-3">
                <div>
                  <p className="text-xs text-[#8494a2]">{t.scope.totalLabel}</p>
                  <p className="font-mono-num mt-0.5 text-2xl font-bold text-[#eef3f7]">
                    {formatUsd(estimate.totalUsd)}
                    <span className="ml-1 text-xs font-normal text-[#8494a2]">
                      {estimate.isMonthly ? t.scope.perMonth : 'USD'}
                    </span>
                  </p>
                </div>
                <div className="border-l border-[#e2eef6]/[0.08] pl-3">
                  <p className="text-xs text-[#8494a2]">{t.scope.turnaroundLabel}</p>
                  <p className="font-mono-num mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-[#34d399]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {estimate.estimatedDays > 0
                      ? `${estimate.estimatedDays} ${t.scope.daysUnit}`
                      : '-'}
                  </p>
                </div>
              </div>

              {/* Selected chips */}
              {scope.mode === 'project' && (
                <div className="mt-3">
                  {estimate.activeIds.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {estimate.activeIds.map((id) => {
                        const svc = t.scope.services[id];
                        const tier = scope.selectedServices[id].tier;
                        return (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2dd4bf]/35 bg-[#2dd4bf]/10 px-2.5 py-1 text-xs font-medium text-[#eef3f7]"
                          >
                            <span>{svc.title}</span>
                            <span className="font-mono-num text-[#5eead4]">
                              {formatUsd(SERVICE_PRICING[id][tier])}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleService(id)}
                              aria-label={`${t.scope.activeToggleRemove} ${svc.title}`}
                              className="cursor-pointer rounded text-[#9aa8b4] hover:text-[#eef3f7]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#e2eef6]/15 bg-[#090d11]/60 px-3.5 py-2.5 text-xs text-[#8494a2]">
                      <p className="font-semibold text-[#eef3f7]">{t.scope.emptyTitle}</p>
                      <p className="mt-0.5">{t.scope.emptyHint}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Accessible 3-button custom radio selector for payment rail */}
              <div className="mt-3">
                <span className="block text-xs font-medium text-[#9aa8b4]">
                  {t.scope.paymentRailLabel}
                </span>
                <div
                  role="radiogroup"
                  aria-label={t.scope.paymentRailLabel}
                  className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#e2eef6]/10 bg-[#090d11] p-1"
                >
                  {RAIL_OPTIONS.map(({ key, short, Icon }) => {
                    const active = scope.paymentRail === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setPaymentRail(key)}
                        className={cn(
                          'relative z-10 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors',
                          active
                            ? 'text-[#eef3f7]'
                            : 'text-[#8494a2] hover:text-[#eef3f7]',
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="rail-pill"
                            transition={PILL_SPRING}
                            className="absolute inset-0 -z-10 rounded-lg border border-[#2dd4bf]/45 bg-[#151f28] shadow-[inset_0_1px_0_rgba(226,238,246,0.08)]"
                          />
                        )}
                        <Icon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            active ? 'text-[#5eead4]' : 'text-[#8494a2]',
                          )}
                          aria-hidden="true"
                        />
                        <span>{short[lang]}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs text-[#8494a2]">
                  {t.scope.rails[scope.paymentRail]}
                </p>
              </div>

              {/* Project goal input */}
              <div className="mt-3">
                <label
                  htmlFor="scope-goal"
                  className="block text-xs font-medium text-[#9aa8b4]"
                >
                  {t.scope.goalLabel}
                </label>
                <input
                  id="scope-goal"
                  type="text"
                  value={scope.projectGoal}
                  placeholder={t.scope.goalPlaceholder}
                  onChange={(e) =>
                    onUpdateScope((prev) => ({ ...prev, projectGoal: e.target.value }))
                  }
                  className="mt-1.5 h-9 w-full rounded-xl border border-[#e2eef6]/12 bg-[#090d11] px-3 text-xs text-[#eef3f7] placeholder:text-[#8494a2] focus:border-[#2dd4bf]/60"
                />
              </div>

              {/* Live formatted brief preview */}
              <div className="mt-3">
                <span className="block text-xs font-medium text-[#8494a2]">
                  {t.scope.previewLabel}
                </span>
                <pre className="dark-scroll font-mono-num mt-1.5 max-h-[140px] overflow-auto rounded-xl border border-[#e2eef6]/[0.08] bg-[#070a0d] p-3 text-xs leading-relaxed text-[#9aa8b4] whitespace-pre-wrap">
                  {briefText}
                </pre>
              </div>

              {/* Actions */}
              <div className="mt-3.5 space-y-2">
                {hasSelection && tma?.canSendData ? (
                  <button
                    type="button"
                    onClick={handleSendToBot}
                    className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm"
                  >
                    <Bot className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {lang === 'es' ? 'Enviar brief a @LiebenJobs_bot' : 'Send brief to @LiebenJobs_bot'}
                    </span>
                  </button>
                ) : null}
                {hasSelection ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <a
                      href={buildBriefMailto(scope, lang)}
                      className={cn(
                        'flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3.5 text-sm',
                        tma?.canSendData ? 'btn-secondary' : 'btn-tactile',
                      )}
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{lang === 'es' ? 'Enviar correo' : 'Send email'}</span>
                    </a>
                    <a
                      href={buildBriefTelegramUrl(scope, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (openTelegramChatLink(buildBriefTelegramUrl(scope, lang))) {
                          e.preventDefault();
                        }
                      }}
                      className="btn-secondary flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-[#38bdf8]/35 px-3.5 text-sm hover:border-[#38bdf8]/65"
                    >
                      <Send className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
                      <span>Telegram</span>
                    </a>
                  </div>
                ) : null}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={!hasSelection}
                    onClick={handleCopy}
                    className={cn(
                      'min-h-[40px] rounded-xl px-3.5 text-sm',
                      hasSelection ? 'btn-secondary' : 'btn-tactile',
                    )}
                  >
                    <Copy className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                    <span>{t.scope.copyBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!hasSelection}
                    onClick={handleDownload}
                    className="btn-secondary min-h-[40px] rounded-xl px-3.5 text-sm"
                  >
                    <Download className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                    <span>{t.scope.downloadBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
