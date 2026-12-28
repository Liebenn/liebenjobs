import { Send, Bot, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import type { Lang, ScopeState } from '../types';
import { CONTENT } from '../data/content';
import {
  buildBriefTelegramUrl,
  calculateScopeEstimate,
  formatUsd,
} from '../lib/utils';
import {
  openTelegramChatLink,
  sendBriefViaTelegramBot,
  type TelegramContextState,
} from '../lib/telegram';

interface TelegramMiniBarProps {
  lang: Lang;
  scope: ScopeState;
  tma: TelegramContextState;
}

export function TelegramMiniBar({ lang, scope, tma }: TelegramMiniBarProps) {
  if (!tma.isTma) return null;

  const t = CONTENT[lang];
  const estimate = calculateScopeEstimate(scope);
  const hasSelection = scope.mode === 'monthly' || estimate.activeIds.length > 0;
  const tgUrl = buildBriefTelegramUrl(scope, lang);

  const handlePrimaryAction = () => {
    if (!hasSelection) {
      const el = document.getElementById('alcance');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (tma.canSendData) {
      const sent = sendBriefViaTelegramBot(scope, lang);
      if (sent) {
        toast.success(
          lang === 'es'
            ? 'Brief enviado a @LiebenJobs_bot.'
            : 'Brief sent to @LiebenJobs_bot.',
        );
        return;
      }
    }

    if (!openTelegramChatLink(tgUrl)) {
      window.open(tgUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e2eef6]/12 bg-[#090d11]/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden"
      role="region"
      aria-label={lang === 'es' ? 'Acción rápida de Telegram Mini App' : 'Telegram Mini App quick action'}
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono-num flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#5eead4]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" aria-hidden="true" />
            <span>{tma.userFirstName ? `${tma.userFirstName} · Mini App` : 'Telegram Mini App'}</span>
          </p>
          <p className="font-mono-num truncate text-sm font-bold text-[#eef3f7]">
            {hasSelection
              ? `${formatUsd(estimate.totalUsd)} ${estimate.isMonthly ? t.scope.perMonth : 'USD'}${
                  estimate.estimatedDays > 0 ? ` · ${estimate.estimatedDays}${lang === 'es' ? 'd' : 'd'}` : ''
                }`
              : lang === 'es'
                ? 'Elige un servicio'
                : 'Pick a service'}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrimaryAction}
          className="btn-tactile min-h-[42px] shrink-0 rounded-xl px-4 text-xs font-semibold sm:text-sm"
        >
          {!hasSelection ? (
            <>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'es' ? 'Elegir' : 'Choose'}</span>
            </>
          ) : tma.canSendData ? (
            <>
              <Bot className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'es' ? 'Enviar al bot' : 'Send to bot'}</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'es' ? 'Enviar brief' : 'Send brief'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
