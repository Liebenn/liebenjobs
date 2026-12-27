import { useState, useRef, useEffect, useMemo, type MouseEvent } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import {
  Webhook,
  Cpu,
  BellRing,
  Database,
  Play,
  ArrowDownRight,
  Zap,
  CheckCircle2,
  Clock,
  Activity,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Lang } from '../types';
import { CONTENT } from '../data/content';
import {
  WORKFLOW_PRESETS,
  scoreLead,
  type LeadWorkflowInput,
} from '../data/workflow';
import { cn } from '../lib/utils';
import { BorderBeam } from './BorderBeam';

interface Hero3DBoardProps {
  lang: Lang;
}

type RunStage = 'idle' | 'webhook' | 'score' | 'route' | 'done';

interface TraceEntry {
  step: string;
  ms: number;
  tone: 'ok' | 'amber' | 'neutral';
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function Hero3DBoard({ lang }: Hero3DBoardProps) {
  const t = CONTENT[lang];
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runTokenRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const [presetId, setPresetId] = useState<string>(WORKFLOW_PRESETS[0].id);
  const [input, setInput] = useState<LeadWorkflowInput>(WORKFLOW_PRESETS[0].input);
  const [stage, setStage] = useState<RunStage>('done');
  const [isRunning, setIsRunning] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [packetPos, setPacketPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  // Smooth cursor parallax (+/- 3 deg via useSpring, strictly pointer:fine & !reducedMotion)
  const parallaxRx = useMotionValue(0);
  const parallaxRy = useMotionValue(0);
  const springRx = useSpring(parallaxRx, { stiffness: 160, damping: 24, mass: 0.5 });
  const springRy = useSpring(parallaxRy, { stiffness: 160, damping: 24, mass: 0.5 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const result = useMemo(() => scoreLead(input), [input]);
  const isHigh = result.priority === 'HIGH';

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const boardDriftY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 26]);

  const handleStageMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canHover || reducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    parallaxRy.set(nx * 6);
    parallaxRx.set(-ny * 6);
  };

  const handleStageLeave = () => {
    setHovered(false);
    parallaxRx.set(0);
    parallaxRy.set(0);
  };

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerRun = (targetInput?: LeadWorkflowInput, showToast = true) => {
    clearTimers();
    const token = ++runTokenRef.current;
    const evalResult = scoreLead(targetInput ?? input);

    if (reducedMotion) {
      setIsRunning(false);
      setStage('done');
      setPacketPos({ x: 0, y: 0, visible: false });
      if (showToast) {
        toast.success(
          t.toasts.flowExecuted(evalResult.score, evalResult.priority, evalResult.destination),
        );
      }
      return;
    }

    setIsRunning(true);
    setStage('webhook');
    setPacketPos({ x: 180, y: 156, visible: true });

    const t1 = window.setTimeout(() => {
      if (runTokenRef.current !== token) return;
      setStage('score');
      setPacketPos({ x: 236, y: 156, visible: true });
    }, 180);

    const t2 = window.setTimeout(() => {
      if (runTokenRef.current !== token) return;
      setStage('route');
      setPacketPos({
        x: 490,
        y: evalResult.priority === 'HIGH' ? 80 : 230,
        visible: true,
      });
    }, 440);

    const t3 = window.setTimeout(() => {
      if (runTokenRef.current !== token) return;
      setStage('done');
      setIsRunning(false);
      setPacketPos({ x: 0, y: 0, visible: false });
      if (showToast) {
        toast.success(
          t.toasts.flowExecuted(evalResult.score, evalResult.priority, evalResult.destination),
        );
      }
    }, 700);

    timersRef.current = [t1, t2, t3];
  };

  const handlePreset = (id: string) => {
    const found = WORKFLOW_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(id);
    setInput(found.input);
    triggerRun(found.input, false);
  };

  const traceEntries: TraceEntry[] = useMemo(() => {
    const scoreMs = Math.round(result.latencyMs * 0.48);
    const routeMs = result.latencyMs - scoreMs - 48;
    return [
      { step: 'POST', ms: 48, tone: 'neutral' },
      {
        step: `score() ${result.score}/100`,
        ms: scoreMs,
        tone: isHigh ? 'ok' : 'amber',
      },
      {
        step: isHigh ? 'ALERT' : 'CRM Queue',
        ms: routeMs,
        tone: isHigh ? 'ok' : 'amber',
      },
    ];
  }, [result.latencyMs, result.score, isHigh]);

  const breakdownRows = [
    { label: t.hero.dock.breakdownBase, pts: result.breakdown.base },
    { label: t.hero.dock.breakdownEmail, pts: result.breakdown.email },
    { label: t.hero.dock.breakdownBudget, pts: result.breakdown.budget },
    { label: t.hero.dock.breakdownUrgency, pts: result.breakdown.urgency },
    { label: t.hero.dock.breakdownCompany, pts: result.breakdown.company },
  ];

  const restRotate = { rotateX: 12, rotateY: -15, rotateZ: 1.5 };
  const hoverRotate = { rotateX: 4, rotateY: -5, rotateZ: 0.4 };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative overflow-hidden bg-[#070a0d] pb-14 pt-9 sm:pt-12 lg:pb-20 lg:pt-14"
    >
      {/* Architectural 64x64 masked grid */}
      <div
        aria-hidden="true"
        className="bg-arch-grid pointer-events-none absolute inset-0 opacity-90"
      />

      {/* Controlled Electric Teal-Mint & Sky ambient light well behind 3D board */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-[-6%] h-[560px] w-[560px] rounded-full blur-[98px]"
        style={{
          background:
            'radial-gradient(circle, rgba(45, 212, 191, 0.16) 0%, rgba(56, 189, 248, 0.08) 42%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Clear value prop in 3 seconds */}
          <div className="lg:col-span-5">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, ease: EASE_OUT }}
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e2eef6]/10 bg-[#0c1116]/90 px-3 py-1.5 text-xs font-medium text-[#9aa8b4]">
                <span className="animate-n8s-pulse h-2 w-2 rounded-full bg-[#34d399]" />
                <span>{t.hero.eyebrow}</span>
              </div>

              <h1 className="font-display text-[clamp(2rem,3.65vw,3.35rem)] font-extrabold leading-[1.08]">
                <span className="block text-[#eef3f7]">{t.hero.headlineLead}</span>
                <span className="mt-1 block text-[#8e9fad]">{t.hero.headlineMuted}</span>
              </h1>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.07, ease: EASE_OUT }}
            >
              <p className="mt-5 max-w-[44ch] text-[15.5px] leading-relaxed text-[#9aa8b4] sm:text-base">
                {t.hero.subtitle}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href="#alcance"
                  className="btn-tactile min-h-[46px] w-full rounded-xl px-5 text-sm sm:w-auto"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => triggerRun(undefined, true)}
                  className="btn-secondary min-h-[46px] w-full rounded-xl px-4 text-sm sm:w-auto"
                >
                  <Play className="h-4 w-4 text-[#5eead4]" aria-hidden="true" />
                  <span>{t.hero.secondaryCta}</span>
                </button>
              </div>
            </motion.div>

            {/* 3 verifiable facts divided by thin hairlines */}
            <motion.dl
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.32, delay: 0.22, ease: EASE_OUT }}
              className="mt-8 grid max-w-md grid-cols-3 divide-x divide-[#e2eef6]/[0.08] border-t border-[#e2eef6]/[0.08] pt-5"
            >
              {t.hero.facts.map((fact, idx) => (
                <div
                  key={fact.label}
                  className={cn(idx > 0 && 'pl-3 sm:pl-4', idx < 2 && 'pr-2 sm:pr-3')}
                >
                  <dt className="text-xs font-medium text-[#8494a2]">{fact.label}</dt>
                  <dd className="font-mono-num mt-1 text-[13px] font-semibold whitespace-nowrap text-[#eef3f7] sm:text-sm">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Right column: Crown-jewel 3D n8n spatial board + Interactive dock */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.52, delay: 0.12, ease: EASE_OUT }}
            style={{ y: boardDriftY }}
            className="lg:col-span-7"
          >
            {/* DESKTOP 3D PERSPECTIVE STAGE (strictly md+) */}
            <div
              ref={stageRef}
              className="hero-perspective-stage relative hidden pb-10 pt-10 md:block"
              onMouseEnter={() => canHover && setHovered(true)}
              onMouseMove={handleStageMove}
              onMouseLeave={handleStageLeave}
            >
              {/* Outer parallax wrapper (+/- 3 deg smooth spring) */}
              <motion.div
                style={{
                  rotateX: reducedMotion ? 0 : springRx,
                  rotateY: reducedMotion ? 0 : springRy,
                  transformStyle: 'preserve-3d',
                }}
              >
                <motion.div
                  animate={
                    reducedMotion
                      ? { rotateX: 0, rotateY: 0, rotateZ: 0 }
                      : hovered && canHover
                        ? hoverRotate
                        : restRotate
                  }
                  transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative mx-auto w-full max-w-[700px]"
                >
                  {/* Main n8n board chassis */}
                  <div
                    className="specular-top bg-dot-grid relative h-[352px] w-full rounded-2xl border border-[#e2eef6]/[0.12] bg-[#090d11] shadow-[0_40px_90px_-24px_rgba(0,0,0,0.86)]"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Board window chrome */}
                    <div className="flex h-10 items-center justify-between rounded-t-2xl border-b border-[#e2eef6]/[0.08] bg-[#0c1116]/90 px-4">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#e2eef6]/16" />
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#e2eef6]/16" />
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2dd4bf]/80" />
                        <span className="font-mono-num ml-2 truncate text-xs text-[#9aa8b4]">
                          {t.hero.boardHeader}
                        </span>
                        <span className="font-mono-num ml-1.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e2eef6]/10 bg-[#e2eef6]/[0.04] px-2 py-0.5 text-xs text-[#8494a2]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                          {t.hero.nodesCount}
                        </span>
                      </div>
                    </div>

                    {/* SVG Bezier connectors layer */}
                    <svg
                      className="pointer-events-none absolute inset-x-0 top-10 h-[312px] w-full"
                      viewBox="0 0 680 312"
                      fill="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <filter id="glow-packet" x="-80%" y="-80%" width="260%" height="260%">
                          <feGaussianBlur stdDeviation="4" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* Webhook -> AI Scoring */}
                      <path
                        d="M 180 156 C 208 156, 208 156, 236 156"
                        stroke="rgba(226,238,246,0.16)"
                        strokeWidth="2"
                      />
                      <path
                        d="M 180 156 C 208 156, 208 156, 236 156"
                        stroke="#5eead4"
                        strokeWidth="2"
                        className={cn(
                          !reducedMotion &&
                            (stage === 'webhook' || stage === 'score' || stage === 'done') &&
                            'animate-n8s-flow',
                        )}
                        opacity={stage === 'idle' ? 0.3 : 0.9}
                      />

                      {/* AI Scoring -> Priority Alert (Top branch) */}
                      <path
                        d="M 432 146 C 460 146, 462 80, 490 80"
                        stroke={isHigh ? '#34d399' : 'rgba(226,238,246,0.14)'}
                        strokeWidth={isHigh ? 2.2 : 1.5}
                        className={cn(isHigh && !reducedMotion && 'animate-n8s-flow')}
                        opacity={isHigh ? 0.95 : 0.45}
                      />

                      {/* AI Scoring -> CRM Queue (Bottom branch) */}
                      <path
                        d="M 432 171 C 460 171, 462 230, 490 230"
                        stroke={!isHigh ? '#fbbf24' : 'rgba(226,238,246,0.14)'}
                        strokeWidth={!isHigh ? 2.2 : 1.5}
                        className={cn(!isHigh && !reducedMotion && 'animate-n8s-flow')}
                        opacity={!isHigh ? 0.95 : 0.45}
                      />

                      {/* Traveling signal packet */}
                      {packetPos.visible && !reducedMotion && (
                        <motion.circle
                          r="5"
                          fill={stage === 'route' ? (isHigh ? '#34d399' : '#fbbf24') : '#5eead4'}
                          filter="url(#glow-packet)"
                          initial={{ cx: 180, cy: 156 }}
                          animate={{ cx: packetPos.x, cy: packetPos.y }}
                          transition={{ duration: 0.24, ease: EASE_OUT }}
                        />
                      )}
                    </svg>

                    {/* Node 1: Webhook Intake (translateZ 16px) */}
                    <div
                      className={cn(
                        'absolute left-4 top-[160px] w-[164px] rounded-xl border bg-[#151f28] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.55)] transition-colors duration-200',
                        stage === 'webhook'
                          ? 'border-[#5eead4]/75'
                          : 'border-[#e2eef6]/[0.14]',
                      )}
                      style={{ transform: 'translateZ(16px)' }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#2dd4bf]/15 text-[#5eead4]">
                          <Webhook className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <p className="text-xs font-semibold whitespace-nowrap text-[#eef3f7]">
                          {t.hero.nodes.webhook.title}
                        </p>
                      </div>
                      <p className="font-mono-num mt-2 text-xs whitespace-nowrap text-[#8494a2]">
                        {t.hero.nodes.webhook.sub}
                      </p>
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#090d11] bg-[#5eead4]"
                      />
                    </div>

                    {/* Node 2: CENTRAL AI SCORING (Clickable for exact score breakdown!) */}
                    <div
                      role="button"
                      tabIndex={0}
                      aria-expanded={showBreakdown}
                      aria-label={`${t.hero.nodes.score.title}: ${t.hero.dock.breakdownHint}`}
                      onClick={() => setShowBreakdown((prev) => !prev)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setShowBreakdown((prev) => !prev);
                        }
                      }}
                      className="absolute left-[236px] top-[135px] w-[196px] cursor-pointer rounded-2xl border border-[#2dd4bf]/48 bg-gradient-to-b from-[#1a2733] to-[#101820] p-4 shadow-[0_28px_56px_rgba(0,0,0,0.75)] transition-colors hover:border-[#5eead4]/75"
                      style={{ transform: 'translateZ(28px)' }}
                    >
                      <BorderBeam colorFrom="#2dd4bf" colorTo="#38bdf8" duration={6} borderWidth={1.6} />
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2dd4bf]/20 text-[#5eead4]">
                            <Cpu className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-bold whitespace-nowrap text-[#eef3f7]">
                              {t.hero.nodes.score.title}
                            </p>
                            <p className="font-mono-num text-xs text-[#8494a2]">
                              {t.hero.dock.breakdownHint}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            'h-2 w-2 shrink-0 rounded-full',
                            stage === 'score'
                              ? 'bg-[#5eead4]'
                              : isHigh
                                ? 'bg-[#34d399]'
                                : 'bg-[#fbbf24]',
                          )}
                        />
                      </div>

                      <div className="mt-3 flex items-end justify-between rounded-xl border border-[#e2eef6]/[0.08] bg-[#090d11]/90 px-3 py-2">
                        <div>
                          <p className="text-xs text-[#8494a2]">Score</p>
                          <p
                            className={cn(
                              'font-mono-num mt-1 text-xl font-bold leading-none',
                              isHigh ? 'text-[#34d399]' : 'text-[#fbbf24]',
                            )}
                          >
                            {result.score}
                            <span className="text-xs font-normal text-[#8494a2]">/100</span>
                          </p>
                        </div>
                        <span
                          className={cn(
                            'font-mono-num rounded-md px-2 py-0.5 text-xs font-semibold',
                            isHigh
                              ? 'bg-[#34d399]/15 text-[#34d399]'
                              : 'bg-[#fbbf24]/15 text-[#fbbf24]',
                          )}
                        >
                          {result.priority}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#090d11] bg-[#e2eef6]/55"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 top-[42%] h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#090d11] bg-[#34d399]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 top-[62%] h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#090d11] bg-[#fbbf24]"
                      />
                    </div>

                    {/* Node 3A: Priority Alert (translateZ 18px) */}
                    <div
                      className={cn(
                        'absolute right-4 top-[84px] w-[174px] rounded-xl border bg-[#151f28] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.55)] transition-opacity duration-200',
                        isHigh
                          ? 'border-[#34d399]/55 opacity-100'
                          : 'border-[#e2eef6]/[0.1] opacity-60',
                      )}
                      style={{ transform: 'translateZ(18px)' }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                            isHigh
                              ? 'bg-[#34d399]/15 text-[#34d399]'
                              : 'bg-[#e2eef6]/[0.06] text-[#8494a2]',
                          )}
                        >
                          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <p className="text-xs font-semibold whitespace-nowrap text-[#eef3f7]">
                          {t.hero.nodes.alert.title}
                        </p>
                      </div>
                      <p className="font-mono-num mt-2 text-xs whitespace-nowrap text-[#8494a2]">
                        {t.hero.nodes.alert.sub}
                      </p>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#090d11]',
                          isHigh ? 'bg-[#34d399]' : 'bg-[#e2eef6]/30',
                        )}
                      />
                    </div>

                    {/* Node 3B: CRM / Sheets Queue (translateZ 16px) */}
                    <div
                      className={cn(
                        'absolute right-4 top-[234px] w-[174px] rounded-xl border bg-[#151f28] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.55)] transition-opacity duration-200',
                        !isHigh
                          ? 'border-[#fbbf24]/55 opacity-100'
                          : 'border-[#e2eef6]/[0.1] opacity-60',
                      )}
                      style={{ transform: 'translateZ(16px)' }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                            !isHigh
                              ? 'bg-[#fbbf24]/15 text-[#fbbf24]'
                              : 'bg-[#e2eef6]/[0.06] text-[#8494a2]',
                          )}
                        >
                          <Database className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <p className="text-xs font-semibold whitespace-nowrap text-[#eef3f7]">
                          {t.hero.nodes.crm.title}
                        </p>
                      </div>
                      <p className="font-mono-num mt-2 text-xs whitespace-nowrap text-[#8494a2]">
                        {t.hero.nodes.crm.sub}
                      </p>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#090d11]',
                          !isHigh ? 'bg-[#fbbf24]' : 'bg-[#e2eef6]/30',
                        )}
                      />
                    </div>

                    {/* Floating Glass Card 1 (Top Right, translateZ 34px) */}
                    <motion.div
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.32, delay: 0.22 }}
                      className={cn(
                        'glass-telemetry absolute -top-10 right-3 w-[224px] rounded-xl p-3',
                        !reducedMotion && 'animate-n8s-bob',
                      )}
                      style={{
                        transform: 'translateZ(34px)',
                        ['--bob-z' as string]: '34px',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
                            isHigh
                              ? 'bg-[#34d399]/15 text-[#34d399]'
                              : 'bg-[#fbbf24]/15 text-[#fbbf24]',
                          )}
                        >
                          <Zap className="h-3 w-3" aria-hidden="true" />
                          {isHigh ? 'ALERT_READY' : 'LOGGED'}
                        </span>
                        <span className="font-mono-num inline-flex items-center gap-1 text-xs text-[#9aa8b4]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {result.latencyMs} ms
                        </span>
                      </div>
                      <div className="font-mono-num mt-2 flex items-center justify-between text-xs text-[#eef3f7]">
                        <span>score: {result.score}/100</span>
                        <span className={isHigh ? 'text-[#34d399]' : 'text-[#fbbf24]'}>
                          {result.priority}
                        </span>
                      </div>
                    </motion.div>

                    {/* Floating Glass Card 2 (Bottom Left, translateZ 24px) */}
                    <motion.div
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.32, delay: 0.26 }}
                      className="glass-telemetry absolute -bottom-8 left-4 w-[290px] rounded-xl p-3"
                      style={{ transform: 'translateZ(24px)' }}
                    >
                      <p className="font-mono-num text-xs font-semibold text-[#eef3f7]">
                        {result.destination}
                      </p>
                      <p className="mt-1 text-xs text-[#9aa8b4]">
                        {isHigh ? t.hero.dock.routeAlert : t.hero.dock.routeCrm}
                      </p>
                      <p className="mt-1.5 border-t border-[#e2eef6]/[0.08] pt-1.5 text-xs text-[#8494a2]">
                        {t.hero.demoNote}
                      </p>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* MOBILE DEDICATED FLAT 2D FLOW (strictly < 768px, zero 3D tilt) */}
            <div className="card-obsidian specular-top bg-dot-grid rounded-2xl p-4 md:hidden">
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#e2eef6]/[0.08] pb-2.5">
                <span className="font-mono-num truncate text-xs text-[#9aa8b4]">
                  {t.hero.boardHeader}
                </span>
                <span className="font-mono-num shrink-0 text-xs text-[#34d399]">
                  {t.hero.nodesCount}
                </span>
              </div>

              <div className="relative flex flex-col gap-3">
                {/* Vertical connector spine */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-7 left-[22px] top-7 w-[2px] bg-gradient-to-b from-[#5eead4] via-[#2dd4bf] to-[#e2eef6]/15"
                />

                {/* Step 1 */}
                <div className="relative z-10 flex items-center gap-3 rounded-xl border border-[#e2eef6]/[0.1] bg-[#151f28] p-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2dd4bf]/15 text-[#5eead4]">
                    <Webhook className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#eef3f7]">
                      {t.hero.nodes.webhook.title}
                    </p>
                    <p className="font-mono-num truncate text-xs text-[#8494a2]">
                      {t.hero.nodes.webhook.sub}
                    </p>
                  </div>
                </div>

                {/* Step 2: Clickable Central AI Scoring */}
                <button
                  type="button"
                  onClick={() => setShowBreakdown((prev) => !prev)}
                  aria-expanded={showBreakdown}
                  className="relative z-10 w-full cursor-pointer overflow-hidden rounded-xl border border-[#2dd4bf]/45 bg-[#151f28] p-3 text-left"
                >
                  <BorderBeam colorFrom="#2dd4bf" colorTo="#38bdf8" duration={6.5} />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2dd4bf]/20 text-[#5eead4]">
                        <Cpu className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-[#eef3f7]">
                          {t.hero.nodes.score.title}
                        </p>
                        <p className="font-mono-num text-xs text-[#8494a2]">
                          {t.hero.dock.breakdownHint}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'font-mono-num rounded-md px-2 py-1 text-xs font-bold',
                        isHigh
                          ? 'bg-[#34d399]/15 text-[#34d399]'
                          : 'bg-[#fbbf24]/15 text-[#fbbf24]',
                      )}
                    >
                      {result.score}/100
                    </span>
                  </div>
                </button>

                {/* Step 3: Active output */}
                <div
                  className={cn(
                    'relative z-10 flex items-center gap-3 rounded-xl border bg-[#151f28] p-3',
                    isHigh ? 'border-[#34d399]/50' : 'border-[#fbbf24]/50',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                      isHigh
                        ? 'bg-[#34d399]/15 text-[#34d399]'
                        : 'bg-[#fbbf24]/15 text-[#fbbf24]',
                    )}
                  >
                    {isHigh ? (
                      <BellRing className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Database className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#eef3f7]">
                      {isHigh ? t.hero.nodes.alert.title : t.hero.nodes.crm.title}
                    </p>
                    <p className="font-mono-num truncate text-xs text-[#8494a2]">
                      {result.destination}
                    </p>
                  </div>
                </div>
              </div>

              {/* Compact live telemetry grid */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#e2eef6]/10 bg-[#090d11] p-2.5">
                  <p
                    className={cn(
                      'font-mono-num text-xs font-semibold',
                      isHigh ? 'text-[#34d399]' : 'text-[#fbbf24]',
                    )}
                  >
                    {isHigh ? 'ALERT_READY' : 'LOGGED'}
                  </p>
                  <p className="font-mono-num mt-0.5 text-xs text-[#9aa8b4]">
                    {result.priority} · {result.latencyMs} ms
                  </p>
                </div>
                <div className="rounded-xl border border-[#e2eef6]/10 bg-[#090d11] p-2.5">
                  <p className="truncate text-xs font-medium text-[#eef3f7]">
                    {result.destination}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#8494a2]">
                    {t.hero.demoNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive 2D Control Dock (both desktop & mobile) */}
            <div className="card-obsidian mt-5 rounded-2xl p-4 sm:p-5">
              {/* Clickable Score Breakdown Drawer */}
              <AnimatePresence initial={false}>
                {showBreakdown && (
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="mb-4 overflow-hidden"
                  >
                    <div className="rounded-xl border border-[#2dd4bf]/35 bg-[#090d11] p-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e2eef6]/[0.08]">
                        <span className="font-mono-num text-xs font-semibold text-[#5eead4]">
                          {t.hero.dock.breakdownTitle}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowBreakdown(false)}
                          aria-label={lang === 'es' ? 'Cerrar desglose' : 'Close breakdown'}
                          className="cursor-pointer rounded p-0.5 text-[#8494a2] hover:text-[#eef3f7]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {breakdownRows.map((row) => (
                          <span
                            key={row.label}
                            className="font-mono-num inline-flex items-center gap-1.5 rounded-md border border-[#e2eef6]/[0.08] bg-[#10171e] px-2 py-1 text-xs"
                          >
                            <span className="text-[#9aa8b4]">{row.label}</span>
                            <span
                              className={cn(
                                'font-semibold',
                                row.pts > 0 ? 'text-[#34d399]' : 'text-[#8494a2]',
                              )}
                            >
                              +{row.pts}
                            </span>
                          </span>
                        ))}
                        <span className="font-mono-num ml-auto rounded-md bg-[#2dd4bf]/15 px-2.5 py-1 text-xs font-bold text-[#5eead4]">
                          = {result.score}/100 ({result.priority})
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2eef6]/[0.08] pb-3">
                <span className="text-xs font-semibold text-[#9aa8b4]">
                  {t.hero.dock.presetsLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {WORKFLOW_PRESETS.map((preset) => {
                    const active = presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePreset(preset.id)}
                        className={cn(
                          'min-h-[34px] cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors',
                          active
                            ? 'border-[#2dd4bf]/50 bg-[#2dd4bf]/14 text-[#5eead4]'
                            : 'border-[#e2eef6]/10 bg-[#090d11] text-[#9aa8b4] hover:border-[#e2eef6]/22 hover:text-[#eef3f7]',
                        )}
                      >
                        {preset.label[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
                {/* Budget slider */}
                <div className="sm:col-span-4">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="hero-budget" className="text-[#8494a2]">
                      {t.hero.dock.budgetLabel}
                    </label>
                    <span className="font-mono-num font-semibold text-[#eef3f7]">
                      ${input.budget_usd}
                    </span>
                  </div>
                  <input
                    id="hero-budget"
                    type="range"
                    min={0}
                    max={1500}
                    step={50}
                    value={input.budget_usd}
                    onChange={(e) => {
                      setPresetId('custom');
                      setInput((prev) => ({ ...prev, budget_usd: Number(e.target.value) }));
                    }}
                    className="teal-range mt-2.5 w-full"
                  />
                </div>

                {/* Email input */}
                <div className="sm:col-span-4">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="hero-email" className="text-[#8494a2]">
                      {t.hero.dock.emailLabel}
                    </label>
                    <span
                      className={cn(
                        'font-mono-num rounded px-1.5 py-0.5 text-xs font-semibold',
                        result.emailValid
                          ? 'bg-[#34d399]/15 text-[#34d399]'
                          : 'bg-[#fca5a5]/15 text-[#fca5a5]',
                      )}
                    >
                      {result.emailValid ? t.hero.dock.validPill : t.hero.dock.invalidPill}
                    </span>
                  </div>
                  <input
                    id="hero-email"
                    type="email"
                    value={input.email}
                    placeholder={t.hero.dock.emailPlaceholder}
                    onChange={(e) => {
                      setPresetId('custom');
                      setInput((prev) => ({ ...prev, email: e.target.value }));
                    }}
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#e2eef6]/12 bg-[#090d11] px-2.5 text-xs text-[#eef3f7] placeholder:text-[#8494a2] focus:border-[#2dd4bf]/60"
                  />
                </div>

                {/* Urgency switch + Run button */}
                <div className="flex items-center justify-between gap-2.5 sm:col-span-4 sm:justify-end">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={input.urgent}
                    onClick={() => {
                      setPresetId('custom');
                      setInput((prev) => ({ ...prev, urgent: !prev.urgent }));
                    }}
                    className={cn(
                      'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors',
                      input.urgent
                        ? 'border-[#2dd4bf]/45 bg-[#2dd4bf]/14 text-[#5eead4]'
                        : 'border-[#e2eef6]/12 bg-[#090d11] text-[#8494a2]',
                    )}
                  >
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        input.urgent ? 'bg-[#5eead4]' : 'bg-[#e2eef6]/25',
                      )}
                    />
                    {t.hero.dock.urgentLabel}
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerRun(undefined, true)}
                    className="btn-tactile h-9 min-w-[116px] shrink-0 rounded-lg px-3.5 text-xs"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isRunning ? t.hero.dock.runningBtn : t.hero.dock.runBtn}</span>
                  </button>
                </div>
              </div>

              {/* Compact 1-line trace console on desktop */}
              <div className="dark-scroll mt-3.5 flex flex-wrap items-center gap-2 rounded-xl border border-[#e2eef6]/[0.06] bg-[#090d11] px-3 py-2 lg:flex-nowrap lg:overflow-x-auto">
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#8494a2]">
                  <Activity className="h-3.5 w-3.5 text-[#5eead4]" aria-hidden="true" />
                  {t.hero.dock.traceLabel}:
                </span>
                {traceEntries.map((entry) => (
                  <span
                    key={entry.step}
                    className="font-mono-num inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#e2eef6]/[0.07] bg-[#10171e] px-2 py-0.5 text-xs whitespace-nowrap"
                  >
                    <CheckCircle2
                      className={cn(
                        'h-3 w-3 shrink-0',
                        entry.tone === 'ok'
                          ? 'text-[#34d399]'
                          : entry.tone === 'amber'
                            ? 'text-[#fbbf24]'
                            : 'text-[#8494a2]',
                      )}
                      aria-hidden="true"
                    />
                    <span className="text-[#eef3f7]">{entry.step}</span>
                    <span className="text-[#8494a2]">{entry.ms}ms</span>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setShowBreakdown((prev) => !prev)}
                  className="ml-auto shrink-0 cursor-pointer text-xs font-medium whitespace-nowrap text-[#38bdf8] hover:text-[#5eead4] transition-colors"
                >
                  {showBreakdown ? '−' : '+'} {t.hero.dock.breakdownTitle}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
