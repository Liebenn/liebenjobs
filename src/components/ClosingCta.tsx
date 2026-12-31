import { Bot, Copy, Download, Mail, Send, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import type { Lang, ScopeState } from '../types';
import { CONTENT } from '../data/content';
import {
  buildBriefMailto,
  buildBriefTelegramUrl,
  calculateScopeEstimate,
  CONTACT_BOT_HANDLE,
  CONTACT_BOT_URL,
  CONTACT_EMAIL,
  CONTACT_TELEGRAM_HANDLE,
  CONTACT_TELEGRAM_URL,
  copyText,
  downloadFile,
  formatUsd,
  generateBriefText,
} from '../lib/utils';
import {
  openTelegramChatLink,
  sendBriefViaTelegramBot,
  type TelegramContextState,
} from '../lib/telegram';
import { BorderBeam } from './BorderBeam';

interface ClosingCtaProps {
  lang: Lang;
  scope: ScopeState;
  tma?: TelegramContextState;
}

export function ClosingCta({ lang, scope, tma }: ClosingCtaProps) {
  const t = CONTENT[lang];
  const estimate = calculateScopeEstimate(scope);
  const briefText = generateBriefText(scope, lang);
  const hasSelection = scope.mode === 'monthly' || estimate.activeIds.length > 0;

  const summaryLine = hasSelection
    ? scope.mode === 'monthly'
      ? `${t.scope.monthlyPlans[scope.monthlyPlan].title} · ${formatUsd(estimate.totalUsd)} ${t.scope.perMonth}`
      : `${estimate.activeIds.map((id) => t.scope.services[id].title).join(' + ')} · ${formatUsd(estimate.totalUsd)} USD`
    : t.closing.emptyScope;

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
    <section className="section-divider relative overflow-hidden bg-[#0c1116] pt-16 pb-10 lg:pt-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* Dramatic Electric Teal dome CTA box */}
        <div className="cta-box relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12 sm:py-16">
          <BorderBeam colorFrom="#2dd4bf" colorTo="#38bdf8" duration={9} borderWidth={1.2} />
          <div
            aria-hidden="true"
            className="bg-arch-grid-center pointer-events-none absolute inset-0 opacity-70"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.14em] text-[#5eead4]">
              {t.closing.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.85rem,3.4vw,2.9rem)] font-bold leading-[1.08]">
              <span className="text-[#eef3f7]">{t.closing.titleLead}</span>{' '}
              <span className="text-[#8e9fad]">{t.closing.titleMuted}</span>
            </h2>

            {/* Live scope readout */}
            <div className="mx-auto mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-[#e2eef6]/12 bg-[#070a0d]/82 px-4 py-2.5 text-xs">
              <span className="text-[#8494a2]">{t.closing.scopePrefix}</span>
              <span className="font-mono-num font-semibold text-[#eef3f7]">
                {summaryLine}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {hasSelection && tma?.canSendData ? (
                <button
                  type="button"
                  onClick={() => {
                    if (sendBriefViaTelegramBot(scope, lang)) {
                      toast.success(
                        lang === 'es'
                          ? 'Brief enviado a @LiebenJobs_bot.'
                          : 'Brief sent to @LiebenJobs_bot.',
                      );
                    }
                  }}
                  className="btn-tactile min-h-[46px] rounded-xl px-5 text-sm"
                >
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {lang === 'es' ? 'Enviar al bot' : 'Send to bot'}
                  </span>
                </button>
              ) : null}
              {hasSelection ? (
                <>
                  <a
                    href={buildBriefMailto(scope, lang)}
                    className={
                      tma?.canSendData
                        ? 'btn-secondary min-h-[46px] rounded-xl px-5 text-sm'
                        : 'btn-tactile min-h-[46px] rounded-xl px-5 text-sm'
                    }
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>{lang === 'es' ? 'Enviar por correo' : 'Send via email'}</span>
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
                    className="btn-secondary min-h-[46px] rounded-xl border-[#38bdf8]/35 px-5 text-sm hover:border-[#38bdf8]/65"
                  >
                    <Send className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
                    <span>{lang === 'es' ? 'Abrir Telegram' : 'Open Telegram'}</span>
                  </a>
                </>
              ) : null}
              <button
                type="button"
                disabled={!hasSelection}
                onClick={handleCopy}
                className="btn-secondary min-h-[46px] rounded-xl px-5 text-sm"
              >
                <Copy className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                <span>{t.closing.copyBtn}</span>
              </button>
              <button
                type="button"
                disabled={!hasSelection}
                onClick={handleDownload}
                className="btn-secondary min-h-[46px] rounded-xl px-5 text-sm"
              >
                <Download className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                <span>{t.closing.downloadBtn}</span>
              </button>
              <a
                href="#alcance"
                className="btn-secondary min-h-[46px] rounded-xl px-4 text-sm"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#9aa8b4]" aria-hidden="true" />
                <span>{t.closing.adjustBtn}</span>
              </a>
            </div>
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#9aa8b4]">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-mono-num text-[#5eead4] underline-offset-4 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
              <span aria-hidden="true" className="text-[#e2eef6]/20">
                ·
              </span>
              <a
                href={CONTACT_TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-num text-[#38bdf8] underline-offset-4 hover:underline"
              >
                Telegram: {CONTACT_TELEGRAM_HANDLE}
              </a>
              <span aria-hidden="true" className="text-[#e2eef6]/20">
                ·
              </span>
              <a
                href={CONTACT_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-num text-[#34d399] underline-offset-4 hover:underline"
              >
                Bot: {CONTACT_BOT_HANDLE}
              </a>
            </p>
          </div>
        </div>

        {/* Compact 4-column footer (100% localized) */}
        <footer className="mt-14 border-t border-[#e2eef6]/[0.08] pt-10">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div>
              <h3 className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#eef3f7]">
                {t.closing.columns.services}
              </h3>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[#9aa8b4]">
                <li>
                  <a href="#alcance" className="transition-colors hover:text-[#eef3f7]">
                    {t.closing.serviceLinks.landing}
                  </a>
                </li>
                <li>
                  <a href="#alcance" className="transition-colors hover:text-[#eef3f7]">
                    {t.closing.serviceLinks.n8n}
                  </a>
                </li>
                <li>
                  <a href="#alcance" className="transition-colors hover:text-[#eef3f7]">
                    {t.closing.serviceLinks.scraping}
                  </a>
                </li>
                <li>
                  <a href="#alcance" className="transition-colors hover:text-[#eef3f7]">
                    {t.closing.serviceLinks.seo}
                  </a>
                </li>
                <li>
                  <a href="#alcance" className="transition-colors hover:text-[#eef3f7]">
                    {t.closing.serviceLinks.bot}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#eef3f7]">
                {t.closing.columns.demos}
              </h3>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[#9aa8b4]">
                <li>
                  <a
                    href="#archivos"
                    className="break-words transition-colors hover:text-[#eef3f7]"
                  >
                    sample_leads_output.csv
                  </a>
                </li>
                <li>
                  <a
                    href="#archivos"
                    className="break-words transition-colors hover:text-[#eef3f7]"
                  >
                    {t.closing.workflowFilename}
                  </a>
                </li>
                <li>
                  <a
                    href="#archivos"
                    className="break-words transition-colors hover:text-[#eef3f7]"
                  >
                    lead_scraper.py
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#eef3f7]">
                {t.closing.columns.rails}
              </h3>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[#9aa8b4]">
                <li>
                  <a href="#pagos" className="transition-colors hover:text-[#eef3f7]">
                    Hitos 50/50 (USDC/USDT)
                  </a>
                </li>
                <li>
                  <a href="#pagos" className="transition-colors hover:text-[#eef3f7]">
                    Request Finance
                  </a>
                </li>
                <li>
                  <a href="#pagos" className="transition-colors hover:text-[#eef3f7]">
                    Bitwage ACH/SEPA
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#eef3f7]">
                {t.closing.columns.info}
              </h3>
              <ul className="mt-3 space-y-2.5 text-[13px] text-[#9aa8b4]">
                <li>
                  <a href="#demos" className="transition-colors hover:text-[#eef3f7]">
                    {t.nav.showcases}
                  </a>
                </li>
                <li>
                  <a href="#proceso" className="transition-colors hover:text-[#eef3f7]">
                    {t.process.eyebrow}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-[#eef3f7]">
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="break-all text-[#5eead4] transition-colors hover:text-[#eef3f7]"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT_TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#38bdf8] transition-colors hover:text-[#eef3f7]"
                  >
                    Telegram ({CONTACT_TELEGRAM_HANDLE})
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT_BOT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#34d399] transition-colors hover:text-[#eef3f7]"
                  >
                    Bot ({CONTACT_BOT_HANDLE})
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#e2eef6]/[0.06] pt-6 text-xs text-[#8494a2] sm:flex-row sm:items-center">
            <div className="inline-flex items-center gap-2">
              <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#e2eef6]/16 bg-[#10171e]">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 3.5V12.5H12.5"
                    stroke="#eef3f7"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="11.5" cy="4.5" r="2.2" fill="#2dd4bf" />
                </svg>
              </span>
              <span className="font-display text-sm font-bold text-[#eef3f7]">
                {t.closing.copyright}
              </span>
            </div>
            <p className="max-w-[68ch]">{t.closing.footerNote}</p>
          </div>
        </footer>
      </div>
    </section>
  );
}

export default ClosingCta;
