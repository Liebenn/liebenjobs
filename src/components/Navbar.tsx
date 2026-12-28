import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Menu, X, FileText } from 'lucide-react';
import type { Lang } from '../types';
import { CONTENT } from '../data/content';
import { cn } from '../lib/utils';

interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  briefCount: number;
  isTma?: boolean;
}

const PILL_SPRING = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 };

function BrandMark() {
  return (
    <span className="relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e2eef6]/16 bg-[#10171e] shadow-[inset_0_1px_0_rgba(226,238,246,0.14)] sm:h-8 sm:w-8">
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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
  );
}

export function Navbar({ lang, onLangChange, briefCount, isTma = false }: NavbarProps) {
  const t = CONTENT[lang];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const links = [
    { href: '#demos', label: t.nav.showcases },
    { href: '#alcance', label: t.nav.scope },
    { href: '#archivos', label: t.nav.console },
    { href: '#pagos', label: t.nav.payments },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full pt-[env(safe-area-inset-top)] transition-colors duration-200',
        scrolled
          ? 'border-b border-[#e2eef6]/[0.08] bg-[#070a0d]/88 backdrop-blur-xl'
          : 'border-b border-[#e2eef6]/[0.05] bg-[#070a0d]/72 backdrop-blur-md',
      )}
    >
      {/* Scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8]"
        style={{ scaleX }}
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="inline-flex shrink-0 items-center gap-2 text-[#eef3f7] transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <BrandMark />
          <span className="font-display text-sm font-bold tracking-tight whitespace-nowrap sm:text-[15px]">
            LiebenJobs
          </span>
          {isTma && (
            <span className="font-mono-num hidden rounded-full border border-[#34d399]/35 bg-[#34d399]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#34d399] sm:inline-flex">
              Mini App
            </span>
          )}
        </a>

        {/* Desktop navigation */}
        <nav aria-label={t.nav.mainAria} className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-[#9aa8b4] transition-colors hover:bg-[#e2eef6]/[0.05] hover:text-[#eef3f7]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Language segmented control */}
          <div
            role="group"
            aria-label={t.nav.langLabel}
            className="relative inline-flex items-center rounded-lg border border-[#e2eef6]/10 bg-[#0c1116] p-0.5"
          >
            {(['es', 'en'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLangChange(code)}
                  aria-pressed={active}
                  className={cn(
                    'relative z-10 min-w-[30px] cursor-pointer rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wide transition-colors sm:min-w-[38px] sm:px-2.5 sm:py-1.5',
                    active ? 'text-[#eef3f7]' : 'text-[#8494a2] hover:text-[#eef3f7]',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      transition={PILL_SPRING}
                      className="absolute inset-0 -z-10 rounded-md border border-[#e2eef6]/14 bg-[#151f28] shadow-[inset_0_1px_0_rgba(226,238,246,0.08)]"
                    />
                  )}
                  {code}
                </button>
              );
            })}
          </div>

          {/* Live Brief counter */}
          <a
            href="#alcance"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#2dd4bf]/35 bg-[#2dd4bf]/10 px-2 text-xs font-semibold whitespace-nowrap text-[#5eead4] transition-colors hover:border-[#2dd4bf]/60 hover:bg-[#2dd4bf]/18 sm:h-9 sm:gap-1.5 sm:px-3"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.nav.briefLabel}</span>
            <span className="font-mono-num inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#2dd4bf] px-1 text-xs font-bold text-[#041413]">
              {briefCount}
            </span>
          </a>

          {/* Mobile drawer trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#e2eef6]/12 bg-[#10171e] text-[#eef3f7] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Accessible mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            aria-label={t.nav.mobileAria}
            className="border-t border-[#e2eef6]/[0.08] bg-[#090d11]/98 px-4 py-4 backdrop-blur-xl sm:px-5 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl border border-transparent px-4 text-sm font-medium text-[#eef3f7] transition-colors hover:border-[#e2eef6]/10 hover:bg-[#e2eef6]/[0.04]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
