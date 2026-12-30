import type { Lang, ScopeState } from '../types';
import { CONTENT } from '../data/content';
import { calculateScopeEstimate, generateBriefText } from './utils';

export interface TelegramWebAppUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export interface TelegramWebAppInstance {
  initData: string;
  initDataUnsafe?: {
    user?: TelegramWebAppUser;
    start_param?: string;
  };
  platform?: string;
  version?: string;
  ready: () => void;
  expand: () => void;
  close: () => void;
  sendData: (data: string) => void;
  openTelegramLink?: (url: string) => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  enableClosingConfirmation?: () => void;
  disableClosingConfirmation?: () => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

export type TmaLaunchMode = 'kb' | 'inline' | 'menu' | 'preview';

export interface TelegramContextState {
  isTma: boolean;
  hasLiveSession: boolean;
  canSendData: boolean;
  launchMode: TmaLaunchMode;
  userFirstName: string | null;
}

export interface LiebenJobsBriefPayload {
  type: 'liebenjobs_brief';
  lang: Lang;
  mode: ScopeState['mode'];
  totalUsd: number;
  estimatedDays: number;
  paymentRail: ScopeState['paymentRail'];
  deliverables: string[];
  goal: string;
  source?: string;
  briefText: string;
}

export function getTelegramWebApp(): TelegramWebAppInstance | null {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
}

export function detectTelegramContext(): TelegramContextState {
  if (typeof window === 'undefined') {
    return {
      isTma: false,
      hasLiveSession: false,
      canSendData: false,
      launchMode: 'preview',
      userFirstName: null,
    };
  }

  const tg = getTelegramWebApp();
  const params = new URLSearchParams(window.location.search);
  const tmaParam = params.get('tma') === '1';
  const launchParam = params.get('launch');
  const hasLiveSession = Boolean(tg && typeof tg.initData === 'string' && tg.initData.length > 0);
  const isTma = hasLiveSession || tmaParam;

  let launchMode: TmaLaunchMode = 'preview';
  if (launchParam === 'kb') launchMode = 'kb';
  else if (launchParam === 'inline') launchMode = 'inline';
  else if (launchParam === 'menu') launchMode = 'menu';

  const canSendData = hasLiveSession && launchMode === 'kb';
  const rawFirst = tg?.initDataUnsafe?.user?.first_name;
  const userFirstName =
    typeof rawFirst === 'string' && rawFirst.trim() ? rawFirst.trim().slice(0, 40) : null;

  return {
    isTma,
    hasLiveSession,
    canSendData,
    launchMode,
    userFirstName,
  };
}

export function initTelegramMiniApp(): TelegramContextState {
  const ctx = detectTelegramContext();
  const tg = getTelegramWebApp();

  if (tg && (ctx.hasLiveSession || ctx.isTma)) {
    try {
      tg.ready();
      if (ctx.hasLiveSession) {
        tg.expand();
        tg.setHeaderColor?.('#070a0d');
        tg.setBackgroundColor?.('#070a0d');
        tg.setBottomBarColor?.('#0c1116');
      }
    } catch {
      // Ignore unsupported methods on older Telegram clients
    }
  }

  return ctx;
}

export function hapticImpact(style: 'light' | 'medium' = 'light'): void {
  const tg = getTelegramWebApp();
  if (!tg?.initData) return;
  try {
    tg.HapticFeedback?.impactOccurred(style);
  } catch {
    // Non-fatal
  }
}

export function hapticSelection(): void {
  const tg = getTelegramWebApp();
  if (!tg?.initData) return;
  try {
    tg.HapticFeedback?.selectionChanged();
  } catch {
    // Non-fatal
  }
}

export function hapticNotify(type: 'success' | 'warning' | 'error'): void {
  const tg = getTelegramWebApp();
  if (!tg?.initData) return;
  try {
    tg.HapticFeedback?.notificationOccurred(type);
  } catch {
    // Non-fatal
  }
}

export function buildBriefPayload(scope: ScopeState, lang: Lang): LiebenJobsBriefPayload {
  const t = CONTENT[lang];
  const estimate = calculateScopeEstimate(scope);
  const deliverables =
    scope.mode === 'monthly'
      ? [t.scope.monthlyPlans[scope.monthlyPlan].title]
      : estimate.activeIds.map((id) => {
          const svc = t.scope.services[id];
          const tier = scope.selectedServices[id].tier;
          return `${svc.title} [${tier === 'base' ? svc.baseLabel : svc.proLabel}]`;
        });

  const rawQuerySrc =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('src') ?? ''
      : '';
  const rawStartParam = getTelegramWebApp()?.initDataUnsafe?.start_param ?? '';
  const rawSrc = rawQuerySrc || rawStartParam;
  const source = rawSrc.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);

  return {
    type: 'liebenjobs_brief',
    lang,
    mode: scope.mode,
    totalUsd: estimate.totalUsd,
    estimatedDays: estimate.estimatedDays,
    paymentRail: scope.paymentRail,
    deliverables,
    goal: scope.projectGoal.trim().slice(0, 300),
    ...(source ? { source } : {}),
    // Telegram sendData payload hard limit is 4096 bytes
    briefText: generateBriefText(scope, lang).slice(0, 2200),
  };
}

export function sendBriefViaTelegramBot(scope: ScopeState, lang: Lang): boolean {
  const tg = getTelegramWebApp();
  const ctx = detectTelegramContext();
  if (!tg || !ctx.canSendData) return false;

  try {
    const payload = buildBriefPayload(scope, lang);
    const serialized = JSON.stringify(payload);
    if (serialized.length > 4000) {
      payload.briefText = payload.briefText.slice(0, 1200);
    }
    hapticNotify('success');
    tg.sendData(JSON.stringify(payload));
    return true;
  } catch {
    hapticNotify('error');
    return false;
  }
}

export function openTelegramChatLink(url: string): boolean {
  const tg = getTelegramWebApp();
  if (tg?.initData && typeof tg.openTelegramLink === 'function') {
    try {
      hapticImpact('medium');
      tg.openTelegramLink(url);
      return true;
    } catch {
      // Fallback to standard link behavior
    }
  }
  return false;
}
