import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Lang, MonthlyPlanId, ScopeEstimate, ScopeState, ServiceId, TierKey } from '../types';
import { CONTENT } from '../data/content';
import type { LeadRow } from '../data/leads';

export const CONTACT_EMAIL = 'liebenchamusca200@gmail.com';
export const CONTACT_TELEGRAM_HANDLE = '@Amygdalae';
export const CONTACT_TELEGRAM_URL = 'https://t.me/Amygdalae';
export const CONTACT_BOT_HANDLE = '@LiebenJobs_bot';
export const CONTACT_BOT_URL = 'https://t.me/LiebenJobs_bot';

export function buildBriefTelegramUrl(scope: ScopeState, lang: Lang): string {
  const text = generateBriefText(scope, lang).slice(0, 1200);
  return `${CONTACT_TELEGRAM_URL}?text=${encodeURIComponent(text)}`;
}

export function buildBriefMailto(scope: ScopeState, lang: Lang): string {
  const subject =
    lang === 'es' ? 'Nuevo proyecto para LiebenJobs' : 'New project brief for LiebenJobs';
  const body = generateBriefText(scope, lang).slice(0, 1500);
  const params = new URLSearchParams({ subject, body });
  // Ensure spaces encode as %20 (RFC 6068 mailto standard, avoids '+' in some clients)
  const qs = params.toString().replace(/\+/g, '%20');
  return `mailto:${CONTACT_EMAIL}?${qs}`;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

export const SERVICE_PRICING: Record<
  ServiceId,
  { base: number; pro: number; baseDays: number; proDays: number }
> = {
  landing: { base: 250, pro: 450, baseDays: 3, proDays: 4 },
  n8n: { base: 350, pro: 750, baseDays: 4, proDays: 6 },
  scraping: { base: 120, pro: 280, baseDays: 2, proDays: 3 },
  seo: { base: 150, pro: 280, baseDays: 3, proDays: 4 },
  bot: { base: 350, pro: 500, baseDays: 3, proDays: 5 },
};

export const MONTHLY_PRICING: Record<MonthlyPlanId, number> = {
  maintenance: 450,
  execution: 950,
};

export const SERVICE_ORDER: ServiceId[] = ['landing', 'n8n', 'scraping', 'seo', 'bot'];

export function calculateScopeEstimate(scope: ScopeState): ScopeEstimate {
  if (scope.mode === 'monthly') {
    return {
      activeIds: [],
      count: 1,
      totalUsd: MONTHLY_PRICING[scope.monthlyPlan],
      estimatedDays: scope.monthlyPlan === 'execution' ? 3 : 2,
      isMonthly: true,
    };
  }

  const activeIds = SERVICE_ORDER.filter((id) => scope.selectedServices[id].enabled);
  const totalUsd = activeIds.reduce((sum, id) => {
    const tier = scope.selectedServices[id].tier;
    return sum + SERVICE_PRICING[id][tier];
  }, 0);

  // Parallel delivery with realistic coordination overhead per extra deliverable
  const maxDays = activeIds.reduce((max, id) => {
    const tier = scope.selectedServices[id].tier;
    const days = tier === 'base' ? SERVICE_PRICING[id].baseDays : SERVICE_PRICING[id].proDays;
    return Math.max(max, days);
  }, 0);
  const extraDays = activeIds.length > 1 ? Math.min(activeIds.length - 1, 2) : 0;

  return {
    activeIds,
    count: activeIds.length,
    totalUsd,
    estimatedDays: activeIds.length === 0 ? 0 : maxDays + extraDays,
    isMonthly: false,
  };
}

export function generateBriefText(scope: ScopeState, lang: Lang): string {
  const t = CONTENT[lang];
  const estimate = calculateScopeEstimate(scope);
  const dateStr = new Date().toISOString().slice(0, 10);
  const railLabel = t.scope.rails[scope.paymentRail];

  if (scope.mode === 'monthly') {
    const plan = t.scope.monthlyPlans[scope.monthlyPlan];
    const lines = [
      lang === 'es' ? 'LIEBENJOBS | BRIEF DE ALCANCE' : 'LIEBENJOBS | PROJECT BRIEF',
      `${lang === 'es' ? 'Fecha' : 'Date'}: ${dateStr}`,
      `${lang === 'es' ? 'Modalidad' : 'Mode'}: ${t.scope.modeMonthly}`,
      `${lang === 'es' ? 'Plan' : 'Plan'}: ${plan.title} (${formatUsd(MONTHLY_PRICING[scope.monthlyPlan])} ${t.scope.perMonth})`,
      `${lang === 'es' ? 'Riel de pago' : 'Payment rail'}: ${railLabel}`,
      '',
      `${lang === 'es' ? 'Incluido' : 'Included'}:`,
      ...plan.bullets.map((b) => `- ${b}`),
    ];

    if (scope.projectGoal.trim()) {
      lines.push('', `${lang === 'es' ? 'Objetivo' : 'Goal'}: ${scope.projectGoal.trim()}`);
    }

    lines.push(
      '',
      lang === 'es'
        ? 'Siguiente paso: validar alcance y activar el primer ciclo mensual.'
        : 'Next step: confirm scope and kick off the first monthly cycle.',
    );

    return lines.join('\n');
  }

  if (estimate.activeIds.length === 0) {
    return lang === 'es'
      ? 'Selecciona al menos un entregable para generar tu brief.'
      : 'Select at least one deliverable to generate your brief.';
  }

  const lines = [
    lang === 'es' ? 'LIEBENJOBS | BRIEF DE ALCANCE' : 'LIEBENJOBS | PROJECT BRIEF',
    `${lang === 'es' ? 'Fecha' : 'Date'}: ${dateStr}`,
    `${lang === 'es' ? 'Modalidad' : 'Mode'}: ${t.scope.modeProject}`,
    `${lang === 'es' ? 'Riel de pago' : 'Payment rail'}: ${railLabel}`,
    '',
    `${lang === 'es' ? 'Entregables seleccionados' : 'Selected deliverables'}:`,
    ...estimate.activeIds.map((id) => {
      const svc = t.scope.services[id];
      const tier = scope.selectedServices[id].tier;
      const tierLabel = tier === 'base' ? svc.baseLabel : svc.proLabel;
      const price = SERVICE_PRICING[id][tier];
      return `- ${svc.title} [${tierLabel}]: ${formatUsd(price)} USD`;
    }),
    '',
    `${lang === 'es' ? 'Total estimado' : 'Estimated total'}: ${formatUsd(estimate.totalUsd)} USD`,
    `${lang === 'es' ? 'Plazo estimado' : 'Estimated turnaround'}: ${estimate.estimatedDays} ${
      lang === 'es' ? 'días' : 'days'
    } (${lang === 'es' ? '2 rondas de revisión incluidas' : '2 revision rounds included'})`,
  ];

  if (scope.projectGoal.trim()) {
    lines.push('', `${lang === 'es' ? 'Objetivo' : 'Goal'}: ${scope.projectGoal.trim()}`);
  }

  lines.push(
    '',
    lang === 'es'
      ? 'Siguiente paso: compartir este brief para cerrar fecha de inicio y escrow o factura.'
      : 'Next step: share this brief to lock start date and escrow or invoice.',
  );

  return lines.join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string): string {
  // Guard against spreadsheet formula injection (CWE-1236)
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  const needsQuotes = /[",\r\n]/.test(neutralized);
  const escaped = neutralized.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function exportLeadsCsv(rows: LeadRow[], lang: Lang): void {
  const headers = [
    'company',
    'category',
    'city',
    'domain',
    'website',
    'email',
    'email_status',
    'notes',
  ];

  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      [
        row.company,
        row.category[lang],
        row.city,
        row.domain,
        row.website,
        row.email,
        row.email_status,
        row.notes[lang],
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ];

  // UTF-8 BOM ensures clean accented chars in Excel / Sheets
  const bom = '\uFEFF';
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadFile(
    bom + lines.join('\r\n'),
    `liebenjobs-leads-sample-${dateStr}.csv`,
    'text/csv;charset=utf-8',
  );
}

/**
 * URL query-param persistence for shareable scope briefs (?m=project&s=landing:base,n8n:pro&r=escrow)
 */
export function parseScopeFromSearch(search: string, fallback: ScopeState): ScopeState {
  try {
    const params = new URLSearchParams(search);
    if (!params.has('m') && !params.has('s') && !params.has('p') && !params.has('r')) {
      return fallback;
    }

    const modeParam = params.get('m');
    const mode = modeParam === 'monthly' ? 'monthly' : 'project';

    const planParam = params.get('p');
    const monthlyPlan = planParam === 'maintenance' ? 'maintenance' : 'execution';

    const railParam = params.get('r');
    const paymentRail =
      railParam === 'request' || railParam === 'bitwage' || railParam === 'escrow'
        ? railParam
        : fallback.paymentRail;

    const selectedServices: Record<ServiceId, { enabled: boolean; tier: TierKey }> = {
      landing: { enabled: false, tier: 'base' },
      n8n: { enabled: false, tier: 'base' },
      scraping: { enabled: false, tier: 'base' },
      seo: { enabled: false, tier: 'base' },
      bot: { enabled: false, tier: 'base' },
    };

    const sParam = params.get('s');
    if (sParam !== null) {
      if (sParam.trim()) {
        for (const token of sParam.split(',')) {
          const [rawId, rawTier] = token.split(':');
          if (
            rawId === 'landing' ||
            rawId === 'n8n' ||
            rawId === 'scraping' ||
            rawId === 'seo' ||
            rawId === 'bot'
          ) {
            selectedServices[rawId] = {
              enabled: true,
              tier: rawTier === 'pro' ? 'pro' : 'base',
            };
          }
        }
      }
      return {
        ...fallback,
        mode,
        monthlyPlan,
        paymentRail,
        selectedServices,
      };
    }

    return {
      ...fallback,
      mode,
      monthlyPlan,
      paymentRail,
    };
  } catch {
    return fallback;
  }
}

export function serializeScopeToSearch(scope: ScopeState): string {
  const params = new URLSearchParams();
  params.set('m', scope.mode);

  if (scope.mode === 'monthly') {
    params.set('p', scope.monthlyPlan);
  } else {
    const tokens = SERVICE_ORDER.filter((id) => scope.selectedServices[id].enabled).map(
      (id) => `${id}:${scope.selectedServices[id].tier}`,
    );
    params.set('s', tokens.join(','));
  }

  params.set('r', scope.paymentRail);
  return `?${params.toString()}`;
}
