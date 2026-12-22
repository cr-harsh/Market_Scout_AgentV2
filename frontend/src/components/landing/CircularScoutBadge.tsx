import React from 'react';
import { motion } from 'framer-motion';
import { Radar } from 'lucide-react';

interface CircularScoutBadgeProps {
  className?: string;
}

export const CircularScoutBadge: React.FC<CircularScoutBadgeProps> = ({ className = '' }) => {
  // 2 full repeats around r=156 (~980px circumference) for seamless editorial rhythm
  const ringText = 'DISCOVER  •  SEARCH  •  ANALYZE  •  COMPARE  •  DISCOVER  •  SEARCH  •  ANALYZE  •  COMPARE  •  ';
  const innerRingText = 'LANGGRAPH STATEGRAPH  ·  EVIDENCE-BACKED BRIEFS  ·  HUMAN-IN-THE-LOOP  ·  ';

  const tickCount = 36;
  const ticks = Array.from({ length: tickCount }, (_, i) => i * (360 / tickCount));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      className={`relative flex items-center justify-center select-none pause-on-hover group ${className}`}
    >
      {/* Ambient Obsidian / Champagne / Platinum Halo */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[82%] h-[82%] rounded-full bg-gradient-to-tr from-white/[0.06] via-transparent to-amber-300/[0.08] blur-3xl animate-ambient-drift" />
      </div>

      {/* Main Responsive Circular Canvas */}
      <div className="relative w-[320px] h-[320px] sm:w-[390px] sm:h-[390px] lg:w-[440px] lg:h-[440px] flex items-center justify-center">
        {/* Outer Static Hairline Ring */}
        <div className="absolute inset-0 rounded-full border border-white/[0.08]" />

        {/* Outer Rotating Typography Ring (Clockwise) */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 w-full h-full animate-spin-slow drop-shadow-[0_0_20px_rgba(255,255,255,0.08)]"
          aria-label="Rotating circular typography: Discover, Search, Analyze, Compare"
        >
          <defs>
            <path
              id="outerScoutCircle"
              d="M 200, 200 m -158, 0 a 158,158 0 1,1 316,0 a 158,158 0 1,1 -316,0"
            />
            <linearGradient id="ringTextGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#E4E4E7" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#F5BA42" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          <text
            fill="url(#ringTextGrad)"
            fontSize="13.5"
            fontWeight="600"
            letterSpacing="4.1"
            className="font-mono uppercase"
          >
            <textPath href="#outerScoutCircle" startOffset="0%" textLength="992" lengthAdjust="spacing">
              {ringText}
            </textPath>
          </text>
        </svg>

        {/* Middle Precision Tick Ring (Counter-Clockwise) */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-[14%] w-[72%] h-[72%] animate-spin-reverse-slower"
          aria-hidden="true"
        >
          <defs>
            <path
              id="innerScoutCircle"
              d="M 200, 200 m -138, 0 a 138,138 0 1,1 276,0 a 138,138 0 1,1 -276,0"
            />
          </defs>
          <circle
            cx="200"
            cy="200"
            r="168"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            strokeDasharray="3 9"
          />
          {ticks.map((deg) => (
            <line
              key={deg}
              x1="200"
              y1="20"
              x2="200"
              y2={deg % 90 === 0 ? '34' : '28'}
              stroke={deg % 90 === 0 ? 'rgba(245,186,66,0.7)' : 'rgba(255,255,255,0.2)'}
              strokeWidth={deg % 90 === 0 ? '1.8' : '1'}
              transform={`rotate(${deg} 200 200)`}
            />
          ))}
          <text
            fill="rgba(228,228,231,0.42)"
            fontSize="9.5"
            fontWeight="500"
            letterSpacing="3.4"
            className="font-mono uppercase"
          >
            <textPath href="#innerScoutCircle" startOffset="0%" textLength="862" lengthAdjust="spacing">
              {innerRingText}
            </textPath>
          </text>
        </svg>

        {/* Central Dark Obsidian Glass Core */}
        <div className="relative w-[36%] h-[36%] rounded-full bg-gradient-to-b from-[#171E2B] via-[#0B101A] to-black border border-white/20 shadow-[0_0_50px_-10px_rgba(255,255,255,0.18),inset_0_1px_0_0_rgba(255,255,255,0.25)] flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:border-white/40 group-hover:shadow-[0_0_60px_-8px_rgba(245,186,66,0.25),inset_0_1px_0_0_rgba(255,255,255,0.35)]">
          {/* Subtle Conic Radar Sweep */}
          <div
            className="absolute inset-0 rounded-full animate-radar-sweep opacity-35"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, transparent 285deg, rgba(245,186,66,0.22) 335deg, rgba(255,255,255,0.35) 360deg)',
            }}
          />

          {/* Inner Core Ring */}
          <div className="relative z-10 w-[82%] h-[82%] rounded-full bg-black/80 border border-white/10 flex flex-col items-center justify-center gap-1.5 backdrop-blur-md">
            <Radar className="w-8 h-8 sm:w-9 sm:h-9 text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.45)] transition-transform duration-500 group-hover:scale-110" />
            <span className="text-[9px] sm:text-[10px] font-mono tracking-[0.25em] text-zinc-400 uppercase">
              Scout AI
            </span>
          </div>
        </div>

        {/* Cardinal Glowing Accent Nodes */}
        <div className="absolute top-[11%] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_#F5BA42]" />
        <div className="absolute bottom-[11%] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/70 shadow-[0_0_8px_rgba(255,255,255,0.7)]" />
      </div>
    </motion.div>
  );
};
