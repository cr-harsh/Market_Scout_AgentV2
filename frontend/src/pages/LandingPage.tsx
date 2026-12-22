import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  Radar,
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  GitBranch,
  ShieldCheck,
  Database,
  Layers,
  Sparkles,
  Check,
  Minus,
  BarChart3,
  Cpu,
  FileJson,
  Lock,
  Search,
} from 'lucide-react';
import { CircularScoutBadge } from '../components/landing/CircularScoutBadge';
import { SAMPLE_REPORTS } from '../mocks/sampleReports';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Insights', href: '#insights' },
  { label: 'Why Us', href: '#why-us' },
  { label: 'Contact', href: '#contact' },
];

const ARCHITECTURE_STATS = [
  { value: 6, suffix: '', label: 'LangGraph Nodes', sub: 'Stateful execution pipeline' },
  { value: 3, suffix: '', label: 'HITL Checkpoints', sub: 'Clarify · Approve · Low-data' },
  { value: 40, suffix: '', label: 'Postings / Batch', sub: 'Parallel Send map-reduce' },
  { value: 2, suffix: '', label: 'Brief Formats', sub: 'Validated JSON & Markdown' },
];

const FEATURES = [
  {
    index: '01',
    icon: Search,
    title: 'Tool-Called Adzuna Retrieval',
    description:
      'Live job postings fetched via a LangChain @tool bound to the model and routed through ToolNode with automatic retry and backoff.',
    tag: '@tool · ToolNode',
  },
  {
    index: '02',
    icon: ShieldCheck,
    title: 'Human-in-the-Loop Guardrails',
    description:
      'Native LangGraph interrupt() pauses execution for ambiguous roles, pre-fetch search plan approval, and sparse-data decisions.',
    tag: 'interrupt() · resume',
  },
  {
    index: '03',
    icon: BarChart3,
    title: 'Deterministic Compensation Math',
    description:
      'Median salary, IQR (25th–75th), and disclosure rates are computed strictly in Python—predicted and missing pay are always excluded.',
    tag: 'Zero LLM math',
  },
  {
    index: '04',
    icon: Layers,
    title: 'Parallel Send Batch Analysis',
    description:
      'High-volume queries (500+ postings) are split into slices of 40 and analyzed concurrently with state reducer aggregation.',
    tag: 'Map-Reduce',
  },
  {
    index: '05',
    icon: Cpu,
    title: 'Skill & Title Normalization',
    description:
      'Spelling variants like Postgres and PostgreSQL collapse into canonical skills, with employer split between direct and staffing.',
    tag: 'Canonical Taxonomy',
  },
  {
    index: '06',
    icon: Database,
    title: 'Persistent SQLite Threads',
    description:
      'Every run is checkpointed with SqliteSaver so paused sessions survive restarts and resume cleanly on the exact same thread ID.',
    tag: 'SqliteSaver',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Intake & Clarity Check',
    subtitle: 'Explicit Conditional Edge',
    detail:
      'Validates role, location, seniority, and currency. Clear roles route directly to planning; broad inputs trigger targeted questions.',
  },
  {
    step: '02',
    title: 'Search Plan Sign-Off',
    subtitle: 'HITL Checkpoint',
    detail:
      'Drafts title synonyms, skill keywords, exclusions, and radius. Pauses so you can review or refine parameters before API calls.',
  },
  {
    step: '03',
    title: 'Fetch & Deduplicate',
    subtitle: 'Adzuna Jobs API',
    detail:
      'Queries real listings via adzuna_job_search, removes cross-posted duplicates, and retries up to two times before low-data escalation.',
  },
  {
    step: '04',
    title: 'Parallel Batch Analysis',
    subtitle: 'LangGraph Send API',
    detail:
      'Chunks large result sets into 40-posting batches, extracting skills, seniority, and employer type in parallel inside context limits.',
  },
  {
    step: '05',
    title: 'Synthesize & Deliver Brief',
    subtitle: 'Pydantic Structured Output',
    detail:
      'Pairs deterministic statistics with grounded LLM commentary, confidence tags backed by posting IDs, and JSON + Markdown exports.',
  },
];

const COMPARISON_ROWS = [
  {
    criterion: 'Real posting ID traceability',
    manual: false,
    chat: false,
    scout: true,
  },
  {
    criterion: 'Deterministic median & IQR math',
    manual: 'partial',
    chat: false,
    scout: true,
  },
  {
    criterion: 'Predicted & missing pay excluded',
    manual: 'partial',
    chat: false,
    scout: true,
  },
  {
    criterion: 'Human-in-the-loop pause & resume',
    manual: true,
    chat: false,
    scout: true,
  },
  {
    criterion: 'Handles 500+ postings safely',
    manual: false,
    chat: false,
    scout: true,
  },
  {
    criterion: 'Repeatable JSON & Markdown briefs',
    manual: false,
    chat: 'partial',
    scout: true,
  },
];

const MARKET_LETTERS = [
  { ch: 'M', x: -75, y: -90, rotate: -14, delay: 0.05 },
  { ch: 'A', x: -35, y: 70, rotate: 10, delay: 0.14 },
  { ch: 'R', x: -12, y: -80, rotate: -8, delay: 0.23 },
  { ch: 'K', x: 18, y: 85, rotate: 12, delay: 0.32 },
  { ch: 'E', x: 40, y: -75, rotate: -10, delay: 0.41 },
  { ch: 'T', x: 75, y: 80, rotate: 14, delay: 0.5 },
];

const SCOUT_LETTERS = [
  { ch: 'S', x: -70, y: 85, rotate: 12, delay: 0.12 },
  { ch: 'C', x: -28, y: -75, rotate: -12, delay: 0.22 },
  { ch: 'O', x: 4, y: 90, rotate: 8, delay: 0.32 },
  { ch: 'U', x: 32, y: -70, rotate: -10, delay: 0.42 },
  { ch: 'T', x: 72, y: 75, rotate: 14, delay: 0.52 },
];

const CountUpStat: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 900;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
};

const ComparisonCell: React.FC<{ value: boolean | string; accent?: boolean }> = ({ value, accent }) => {
  if (value === true) {
    return (
      <span
        className={`inline-flex items-center justify-center w-6 h-6 rounded-full border ${
          accent
            ? 'bg-amber-300/15 border-amber-300/40 text-amber-200'
            : 'bg-white/10 border-white/20 text-white'
        }`}
      >
        <Check className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (value === 'partial') {
    return <span className="text-[11px] font-mono text-zinc-400">Partial</span>;
  }
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-zinc-600">
      <Minus className="w-3.5 h-3.5" />
    </span>
  );
};

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sampleList = Object.values(SAMPLE_REPORTS);
  const [activeSampleId, setActiveSampleId] = useState<string>(sampleList[0]?.id || '');
  const activeSample = sampleList.find((r) => r.id === activeSampleId) || sampleList[0];

  const primaryAppHref = user ? '/research/new' : '/login';
  const primaryAppLabel = user ? 'Launch Command Center' : 'Get Started';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const reveal = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
  };

  return (
    <div className="min-h-screen bg-[#070A10] text-slate-100 relative overflow-x-hidden selection:bg-white/20 selection:text-white">
      {/* Subtle Ambient Architectural Layers */}
      <div className="fixed inset-0 editorial-grid-bg opacity-60 pointer-events-none" />
      <div className="fixed -top-40 right-[-10%] w-[620px] h-[620px] rounded-full bg-white/[0.035] blur-[150px] pointer-events-none animate-ambient-drift" />
      <div className="fixed bottom-[-18%] left-[-8%] w-[560px] h-[560px] rounded-full bg-amber-300/[0.04] blur-[160px] pointer-events-none" />

      {/* 0. Premium Fixed Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#070A10]/85 backdrop-blur-xl border-b border-white/[0.08] py-3.5'
            : 'bg-transparent border-b border-white/[0.04] py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between gap-4">
          <a href="#home" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-white/[0.08] border border-white/20 flex items-center justify-center shadow-gloss-reflection transition-colors group-hover:border-amber-300/50">
              <Radar className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-extrabold tracking-tight text-sm text-white">MARKET SCOUT</span>
              <span className="text-[10px] font-mono tracking-[0.2em] text-zinc-400 uppercase mt-1">
                Talent Intelligence
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative text-xs font-medium tracking-wide text-zinc-400 hover:text-white transition-colors py-1 group"
              >
                {item.label}
                <span className="absolute left-0 bottom-0 h-[1px] w-0 bg-gradient-to-r from-white to-amber-300 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {!user && (
              <Link
                to="/login"
                className="text-xs font-medium text-zinc-300 hover:text-white px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
            )}
            <Link
              to={primaryAppHref}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold tracking-wide hover:bg-zinc-100 transition-all shadow-[0_0_25px_-5px_rgba(255,255,255,0.35)]"
            >
              <span>{primaryAppLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg border border-white/10 bg-white/[0.04] text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden bg-[#0B101A]/95 backdrop-blur-xl border-b border-white/[0.08]"
            >
              <div className="px-6 py-5 flex flex-col gap-3">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm text-zinc-300 hover:text-white py-1.5 border-b border-white/[0.04]"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  to={primaryAppHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-black text-xs font-bold"
                >
                  <span>{primaryAppLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 1. Editorial Hero Section */}
      <section
        id="home"
        className="relative z-10 min-h-screen flex items-center pt-28 pb-20 lg:pt-32 lg:pb-24 border-b border-white/[0.06] overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono tracking-[0.16em] uppercase text-zinc-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#F5BA42]" />
              <span>LangGraph · Adzuna API · Human-in-the-Loop</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-[-0.03em] leading-[1.05]"
            >
              <span className="block gradient-text-primary">Talent market</span>
              <span className="block gradient-text-primary">intelligence,</span>
              <span className="block gradient-text-gold mt-1">backed by evidence.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.18 }}
              className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-xl font-normal"
            >
              Market Scout Agent transforms a hiring request into a structured, verifiable market brief—how many roles are open, what they pay, which skills employers demand, and how hard the role will be to fill.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.28 }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <a
                href="#insights"
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-black text-sm font-bold tracking-wide hover:bg-zinc-100 transition-all shadow-[0_0_32px_-6px_rgba(255,255,255,0.38)] hover:-translate-y-0.5"
              >
                <span>Explore Market Intelligence</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <Link
                to={primaryAppHref}
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white/[0.04] border border-white/20 text-white text-sm font-semibold hover:bg-white/[0.09] hover:border-white/40 transition-all hover:-translate-y-0.5"
              >
                <span>{primaryAppLabel}</span>
                <ArrowUpRight className="w-4 h-4 text-zinc-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>

            {/* Minimal Editorial Spec Line */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.42 }}
              className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-mono text-zinc-500"
            >
              <span className="flex items-center gap-2">
                <GitBranch className="w-3.5 h-3.5 text-amber-300/80" />
                Explicit StateGraph Routing
              </span>
              <span className="flex items-center gap-2">
                <FileJson className="w-3.5 h-3.5 text-zinc-400" />
                Pydantic JSON + Markdown
              </span>
              <span className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                Google OAuth Protected
              </span>
            </motion.div>
          </div>

          {/* Right Signature Circular Animation Column */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Stacked Thin-Outline Typography Behind the Wheel */}
            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-4 pointer-events-none select-none z-0"
            >
              <span className="hero-outline-text font-extrabold uppercase whitespace-nowrap text-[clamp(4.25rem,8.5vw,7.5rem)] -translate-y-10 sm:-translate-y-14 inline-flex">
                {MARKET_LETTERS.map((item, idx) => (
                  <motion.span
                    key={`m-${idx}`}
                    initial={{ opacity: 0, x: item.x, y: item.y, rotate: item.rotate, scale: 0.86 }}
                    animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                    transition={{
                      duration: 1.4,
                      delay: item.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="inline-block will-change-transform"
                  >
                    <span
                      className={`inline-block ${idx % 2 === 0 ? 'animate-letter-float-a' : 'animate-letter-float-b'}`}
                      style={{ animationDelay: `${0.4 + idx * 0.45}s` }}
                    >
                      {item.ch}
                    </span>
                  </motion.span>
                ))}
              </span>
              <span className="hero-outline-text font-extrabold uppercase whitespace-nowrap text-[clamp(4.25rem,8.5vw,7.5rem)] translate-y-10 sm:translate-y-14 inline-flex">
                {SCOUT_LETTERS.map((item, idx) => (
                  <motion.span
                    key={`s-${idx}`}
                    initial={{ opacity: 0, x: item.x, y: item.y, rotate: item.rotate, scale: 0.86 }}
                    animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                    transition={{
                      duration: 1.4,
                      delay: item.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="inline-block will-change-transform"
                  >
                    <span
                      className={`inline-block ${idx % 2 === 0 ? 'animate-letter-float-b' : 'animate-letter-float-a'}`}
                      style={{ animationDelay: `${0.5 + idx * 0.5}s` }}
                    >
                      {item.ch}
                    </span>
                  </motion.span>
                ))}
              </span>
            </div>

            <div className="relative z-10">
              <CircularScoutBadge />
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Section */}
      <section id="about" className="relative z-10 py-24 lg:py-32 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <motion.div {...reveal} className="lg:col-span-5 space-y-4">
              <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-amber-300/90">
                01 / About Market Scout
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] text-white">
                Replacing hours of manual board research with traceable AI briefs.
              </h2>
            </motion.div>

            <motion.div {...reveal} transition={{ duration: 0.7, delay: 0.1 }} className="lg:col-span-7 space-y-6">
              <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
                Every recruitment campaign starts with the same client questions: how competitive is this role in this metro, what compensation band is realistic, and which skills should lead the job description?
              </p>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Instead of eyeballing salary ranges across scattered tabs, Market Scout Agent executes a stateful LangGraph research loop—clarifying ambiguity with the operator, querying real Adzuna postings, computing deterministic statistics in Python, and tagging every insight with its exact sample count and cited posting IDs.
              </p>
            </motion.div>
          </div>

          {/* Factual Architecture Metrics Row */}
          <div className="mt-16 pt-12 border-t border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-8">
            {ARCHITECTURE_STATS.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="space-y-2"
              >
                <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-mono">
                  <CountUpStat value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-sm font-semibold text-zinc-200">{stat.label}</div>
                <div className="text-xs text-zinc-500 font-mono">{stat.sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Features Section — Asymmetric Editorial Bento */}
      <section id="features" className="relative z-10 py-24 lg:py-32 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-14">
          <motion.div {...reveal} className="max-w-2xl space-y-4">
            <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-amber-300/90">
              02 / Core Capabilities
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Engineered for accuracy, not generic prose.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Every layer separates deterministic computation from qualitative synthesis, so hiring teams can defend every number in front of a client.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.06 }}
                  className="group glass-card rounded-2xl p-7 border border-white/[0.08] hover:border-white/25 flex flex-col justify-between gap-6 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center group-hover:border-amber-300/40 transition-colors">
                        <Icon className="w-4.5 h-4.5 text-white group-hover:text-amber-200 transition-colors" />
                      </div>
                      <span className="text-xs font-mono text-zinc-600 group-hover:text-zinc-400 transition-colors">
                        {feature.index}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight">{feature.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
                  </div>
                  <div className="pt-4 border-t border-white/[0.06] text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
                    {feature.tag}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works — Editorial Timeline */}
      <section id="how-it-works" className="relative z-10 py-24 lg:py-32 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-14">
          <motion.div {...reveal} className="max-w-2xl space-y-4">
            <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-amber-300/90">
              03 / Workflow Architecture
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              From hiring brief to verified report in five transparent stages.
            </h2>
          </motion.div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {WORKFLOW_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group py-7 lg:py-9 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start hover:bg-white/[0.015] transition-colors px-2 sm:px-4 rounded-xl"
              >
                <div className="md:col-span-2 flex items-center gap-3">
                  <span className="text-2xl font-mono font-bold text-amber-300/80 group-hover:text-amber-300 transition-colors">
                    {item.step}
                  </span>
                </div>
                <div className="md:col-span-4 space-y-1">
                  <h3 className="text-lg font-bold text-white tracking-tight">{item.title}</h3>
                  <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                    {item.subtitle}
                  </div>
                </div>
                <div className="md:col-span-6">
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Market Insights — Interactive Sample Brief Showcase */}
      <section id="insights" className="relative z-10 py-24 lg:py-32 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.div {...reveal} className="max-w-2xl space-y-4">
              <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-amber-300/90">
                04 / Market Insights Preview
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Explore sample talent market briefs.
              </h2>
              <p className="text-sm text-zinc-400">
                Pre-loaded demonstration briefs from the workspace library. Sign in to run live queries against the Adzuna Jobs API.
              </p>
            </motion.div>

            {/* Sliding Tab Switcher */}
            <div className="inline-flex p-1 rounded-full bg-white/[0.04] border border-white/10 self-start">
              {sampleList.map((sample) => {
                const isActive = sample.id === activeSample?.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setActiveSampleId(sample.id)}
                    className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                      isActive ? 'text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeInsightTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white"
                      />
                    )}
                    <span className="relative z-10">{sample.role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeSample && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSample.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="glass-panel-glow rounded-3xl p-7 sm:p-10 border border-white/[0.12] space-y-8 relative overflow-hidden"
              >
                <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />

                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Demo Sample Brief · {activeSample.location}</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {activeSample.role}
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{activeSample.summary}</p>
                  </div>

                  <div className="shrink-0 rounded-2xl bg-black/50 border border-white/10 px-5 py-4 min-w-[210px] space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-500">
                      Hiring Outlook
                    </div>
                    <div className="text-lg font-extrabold text-amber-200">
                      {activeSample.hiringOutlook.verdict}
                    </div>
                    <div className="text-xs text-zinc-400 leading-snug">
                      {activeSample.hiringOutlook.reason}
                    </div>
                  </div>
                </div>

                {/* Key Numbers */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-black/40 border border-white/[0.08] p-5 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Active Demand
                    </div>
                    <div className="text-2xl font-mono font-bold text-white">
                      {activeSample.demandVolume.totalActivePostings.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/40 border border-white/[0.08] p-5 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Median Salary
                    </div>
                    <div className="text-2xl font-mono font-bold text-white">
                      {formatCurrency(activeSample.compensation.medianSalary, activeSample.compensation.currency)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/40 border border-white/[0.08] p-5 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Pay Disclosure
                    </div>
                    <div className="text-2xl font-mono font-bold text-white">
                      {activeSample.compensation.disclosedPayPercentage}%
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/40 border border-white/[0.08] p-5 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Direct Employers
                    </div>
                    <div className="text-2xl font-mono font-bold text-white">
                      {activeSample.employerCompetition.agencyVsDirect.directPercent}%
                    </div>
                  </div>
                </div>

                {/* Lead Skills & CTA */}
                <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-500 uppercase mr-1">Top Skills:</span>
                    {activeSample.skillsAndRequirements.mustHaveSkills.slice(0, 4).map((skill) => (
                      <span
                        key={skill.name}
                        className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs text-zinc-200"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={user ? `/report/${activeSample.id}` : '/login'}
                    className="group inline-flex items-center gap-2 text-xs font-bold text-white hover:text-amber-200 transition-colors shrink-0"
                  >
                    <span>{user ? 'Open Full Brief' : 'Sign In to Run Live Brief'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* 6. Why Market Scout */}
      <section id="why-us" className="relative z-10 py-24 lg:py-32 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
          <motion.div {...reveal} className="max-w-2xl space-y-4">
            <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-amber-300/90">
              05 / Why Market Scout
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Built for verifiable hiring decisions.
            </h2>
          </motion.div>

          <motion.div {...reveal} className="overflow-x-auto">
            <div className="min-w-[640px] glass-panel rounded-2xl border border-white/[0.08] overflow-hidden">
              <div className="grid grid-cols-12 px-6 py-4 bg-white/[0.03] border-b border-white/[0.08] text-xs font-mono uppercase tracking-wider text-zinc-400">
                <div className="col-span-6">Capability</div>
                <div className="col-span-2 text-center">Manual</div>
                <div className="col-span-2 text-center">Generic AI</div>
                <div className="col-span-2 text-center text-amber-200 font-bold">Market Scout</div>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.criterion}
                    className="grid grid-cols-12 px-6 py-4 items-center hover:bg-white/[0.015] transition-colors"
                  >
                    <div className="col-span-6 text-sm text-zinc-200 font-medium">{row.criterion}</div>
                    <div className="col-span-2 flex justify-center">
                      <ComparisonCell value={row.manual} />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <ComparisonCell value={row.chat} />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <ComparisonCell value={row.scout} accent />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. Contact / Launch Section */}
      <section id="contact" className="relative z-10 py-24 lg:py-32">
        <div className="max-w-5xl mx-auto px-6 lg:px-10">
          <motion.div
            {...reveal}
            className="glass-panel-glow rounded-3xl p-10 sm:p-14 border border-white/[0.12] text-center space-y-7 relative overflow-hidden"
          >
            <div className="absolute top-0 left-12 right-12 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <div className="text-[11px] font-mono tracking-[0.22em] uppercase text-amber-300/90">
              06 / Start Scouting
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
              Ready to run your next talent market brief?
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
              Sign in with Google OAuth to launch a live LangGraph research run, review checkpoints interactively, and export evidence-backed JSON or Markdown briefs.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to={primaryAppHref}
                className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-white text-black text-sm font-bold hover:bg-zinc-100 transition-all shadow-[0_0_32px_-6px_rgba(255,255,255,0.4)] hover:-translate-y-0.5"
              >
                <span>{primaryAppLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/[0.06] transition-colors"
              >
                Review Workflow
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. Minimal Editorial Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] py-12 bg-black/40">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/15 flex items-center justify-center">
              <Radar className="w-4 h-4 text-white" />
            </div>
            <div className="text-xs font-mono text-zinc-400">
              <span className="text-white font-semibold">Market Scout Agent</span> · AI Talent Market Intelligence
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-white transition-colors">
                {link.label}
              </a>
            ))}
            <Link to="/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
          </div>

          <div className="text-xs font-mono text-zinc-600">
            Market Scout Agent © 2026
          </div>
        </div>
      </footer>
    </div>
  );
};
