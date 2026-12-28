import { useState, useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import type { Lang, ScopeState, ServiceId } from './types';
import { CONTENT } from './data/content';
import {
  calculateScopeEstimate,
  parseScopeFromSearch,
  serializeScopeToSearch,
} from './lib/utils';
import {
  detectTelegramContext,
  hapticImpact,
  initTelegramMiniApp,
  type TelegramContextState,
} from './lib/telegram';
import { Navbar } from './components/Navbar';
import { Hero3DBoard } from './components/Hero3DBoard';
import { Showcases } from './components/Showcases';
import { ScopeBuilder } from './components/ScopeBuilder';
import { ProcessTimeline } from './components/ProcessTimeline';
import { TelegramMiniBar } from './components/TelegramMiniBar';

// Lazy-load below-the-fold sections for lean initial chunk
const DataConsole = lazy(() => import('./components/DataConsole'));
const PaymentRails = lazy(() => import('./components/PaymentRails'));
const FaqSection = lazy(() => import('./components/FaqSection'));
const ClosingCta = lazy(() => import('./components/ClosingCta'));

const INITIAL_SCOPE: ScopeState = {
  mode: 'project',
  selectedServices: {
    landing: { enabled: true, tier: 'base' },
    n8n: { enabled: false, tier: 'base' },
    scraping: { enabled: false, tier: 'base' },
    seo: { enabled: false, tier: 'base' },
    bot: { enabled: false, tier: 'base' },
  },
  monthlyPlan: 'execution',
  paymentRail: 'escrow',
  projectGoal: '',
};

function SectionFallback({ bg }: { bg: string }) {
  return <div aria-hidden="true" className={`min-h-[320px] w-full ${bg}`} />;
}

export function App() {
  const [lang, setLang] = useState<Lang>('es');
  const [tmaCtx, setTmaCtx] = useState<TelegramContextState>(() => detectTelegramContext());
  const [scope, setScope] = useState<ScopeState>(() =>
    typeof window !== 'undefined'
      ? parseScopeFromSearch(window.location.search, INITIAL_SCOPE)
      : INITIAL_SCOPE,
  );

  useEffect(() => {
    const initialized = initTelegramMiniApp();
    setTmaCtx(initialized);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = CONTENT[lang].metaTitle;
  }, [lang]);

  // Persist shareable scope state while preserving Telegram Mini App query flags
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const currentParams = new URLSearchParams(window.location.search);
    const nextParams = new URLSearchParams(serializeScopeToSearch(scope));
    const tmaFlag = currentParams.get('tma');
    const launchFlag = currentParams.get('launch');
    const srcFlag = currentParams.get('src');
    if (tmaFlag) nextParams.set('tma', tmaFlag);
    if (launchFlag) nextParams.set('launch', launchFlag);
    if (srcFlag) nextParams.set('src', srcFlag);
    const nextSearch = `?${nextParams.toString()}`;
    if (window.location.search !== nextSearch) {
      const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [scope]);

  const estimate = calculateScopeEstimate(scope);

  const handleAddServiceFromShowcase = (serviceId: ServiceId) => {
    hapticImpact('light');
    setScope((prev) => ({
      ...prev,
      mode: 'project',
      selectedServices: {
        ...prev.selectedServices,
        [serviceId]: {
          ...prev.selectedServices[serviceId],
          enabled: true,
        },
      },
    }));
    const serviceTitle = CONTENT[lang].scope.services[serviceId].title;
    toast.success(CONTENT[lang].toasts.serviceAdded(serviceTitle));
    const el = document.getElementById('alcance');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-screen bg-[#070a0d] text-[#eef3f7] ${
          tmaCtx.isTma ? 'pb-20 md:pb-0' : ''
        }`}
      >
        <Toaster
          theme="dark"
          richColors
          position="bottom-right"
          offset={tmaCtx.isTma ? 84 : 20}
          mobileOffset={tmaCtx.isTma ? 80 : 14}
          toastOptions={{
            style: {
              background: '#10171e',
              border: '1px solid rgba(226, 238, 246, 0.14)',
              color: '#eef3f7',
              boxShadow: '0 18px 40px -12px rgba(0, 0, 0, 0.74)',
              fontFamily: '"DM Sans", system-ui, sans-serif',
            },
          }}
        />

        <Navbar
          lang={lang}
          onLangChange={setLang}
          briefCount={estimate.count}
          isTma={tmaCtx.isTma}
        />

        <main>
          <Hero3DBoard lang={lang} />
          <Showcases lang={lang} onAddService={handleAddServiceFromShowcase} />
          <ScopeBuilder
            lang={lang}
            scope={scope}
            onUpdateScope={setScope}
            tma={tmaCtx}
          />
          <Suspense fallback={<SectionFallback bg="bg-[#0c1116]" />}>
            <DataConsole lang={lang} />
          </Suspense>
          <ProcessTimeline lang={lang} />
          <Suspense fallback={<SectionFallback bg="bg-[#0c1116]" />}>
            <PaymentRails lang={lang} />
          </Suspense>
          <Suspense fallback={<SectionFallback bg="bg-[#070a0d]" />}>
            <FaqSection lang={lang} />
          </Suspense>
          <Suspense fallback={<SectionFallback bg="bg-[#0c1116]" />}>
            <ClosingCta lang={lang} scope={scope} tma={tmaCtx} />
          </Suspense>
        </main>

        <TelegramMiniBar lang={lang} scope={scope} tma={tmaCtx} />
      </div>
    </MotionConfig>
  );
}

export default App;
