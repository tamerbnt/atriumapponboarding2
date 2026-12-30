import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { BusinessCategory, SupportedLanguage } from '../../types/index';

export interface ChapterAnimationProps {
  chapterId: 'clarity' | 'teamwork' | 'structure' | 'serenity' | 'trades' | 'create';
  lang: SupportedLanguage;
  selectedTrade: BusinessCategory;
  onSelectTrade?: (id: BusinessCategory) => void;
}

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const AuthChapterAnimation: React.FC<ChapterAnimationProps> = ({
  chapterId,
  lang,
  selectedTrade,
  onSelectTrade,
}) => {
  switch (chapterId) {
    case 'clarity':
      return <ClarityDashboardSvg />;
    case 'teamwork':
      return <TeamworkDispatchSvg />;
    case 'structure':
      return <StructureOrgSvg />;
    case 'serenity':
      return <SerenityCloseSvg />;
    case 'trades':
      return (
        <TradesShellSvg
          lang={lang}
          selectedTrade={selectedTrade}
          onSelectTrade={onSelectTrade}
        />
      );
    case 'create':
      return <IncludedBentoSvg />;
  }
};

/* ═══════════════════════════════════════════════════════════════════════════
   1. CLARITY — Mirrors Atrium Dashboard + BI Sparkline + Activity Feed
   Neutral palette on #EAE3DB stage
   ═══════════════════════════════════════════════════════════════════════════ */
const ClarityDashboardSvg: React.FC = () => {
  const reduced = useReducedMotion();
  const [period, setPeriod] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setPeriod((p) => (p + 1) % 3), 2600);
    return () => window.clearInterval(id);
  }, [reduced]);

  const curves = [
    'M 54 274 C 110 264, 148 228, 210 232 C 272 236, 305 186, 368 182 C 430 178, 466 206, 526 164 C 584 124, 622 142, 666 116',
    'M 54 252 C 112 246, 152 192, 214 202 C 278 212, 312 152, 372 162 C 434 172, 472 126, 530 132 C 586 138, 626 98, 666 94',
    'M 54 268 C 116 244, 154 240, 212 196 C 274 150, 310 198, 374 154 C 432 114, 468 158, 528 118 C 586 82, 624 114, 666 86',
  ];

  const areas = curves.map((d) => `${d} L 666 292 L 54 292 Z`);
  const kpiWidths = [
    [118, 92, 74],
    [138, 114, 60],
    [152, 126, 84],
  ][period];

  const activePillX = [42, 92, 142][period];
  const dotPoints = [
    { x: 526, y: 164 },
    { x: 530, y: 132 },
    { x: 528, y: 118 },
  ][period];

  return (
    <svg
      viewBox="0 0 720 420"
      className="w-full max-w-[780px] h-auto select-none"
      role="img"
      aria-label="Clarity dashboard animation"
    >
      {/* Main white app surface card */}
      <rect
        x="16"
        y="12"
        width="688"
        height="396"
        rx="24"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
        strokeWidth="1"
      />

      {/* Top segmented timeframe pill (Atrium Segmented style) */}
      <rect x="38" y="34" width="158" height="32" rx="10" fill="#F2EDE7" />
      <motion.rect
        y="37"
        width="50"
        height="26"
        rx="8"
        fill="#14110F"
        animate={{ x: activePillX }}
        transition={reduced ? { duration: 0 } : { duration: 0.45, ease: EASE_APPLE }}
      />
      <rect x="52" y="48" width="28" height="4" rx="2" fill={period === 0 ? '#FFFFFF' : '#7B7269'} />
      <rect x="103" y="48" width="28" height="4" rx="2" fill={period === 1 ? '#FFFFFF' : '#7B7269'} />
      <rect x="153" y="48" width="28" height="4" rx="2" fill={period === 2 ? '#FFFFFF' : '#7B7269'} />

      {/* Top-right subtle search capsule */}
      <rect
        x="520"
        y="34"
        width="162"
        height="32"
        rx="10"
        fill="#FAF8F5"
        stroke="rgba(13,11,9,0.07)"
        strokeWidth="1"
      />
      <circle cx="538" cy="50" r="5" fill="none" stroke="#857B72" strokeWidth="1.5" />
      <line x1="542" y1="54" x2="545" y2="57" stroke="#857B72" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="554" y="48" width="66" height="4" rx="2" fill="#C9C1B8" />

      {/* 3 KPI Strip Cards */}
      {[0, 1, 2].map((i) => {
        const x = 38 + i * 218;
        return (
          <g key={i}>
            <rect
              x={x}
              y="82"
              width="206"
              height="68"
              rx="14"
              fill={i === 0 ? '#14110F' : '#FAF8F5'}
              stroke={i === 0 ? 'transparent' : 'rgba(13,11,9,0.07)'}
              strokeWidth="1"
            />
            <rect
              x={x + 16}
              y="99"
              width="58"
              height="5"
              rx="2.5"
              fill={i === 0 ? 'rgba(255,255,255,0.45)' : '#ACA39A'}
            />
            <motion.rect
              x={x + 16}
              y="116"
              height="12"
              rx="6"
              fill={i === 0 ? '#FFFFFF' : '#14110F'}
              animate={{ width: kpiWidths[i] }}
              transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
            />
            <circle
              cx={x + 186}
              cy="102"
              r="4"
              fill={i === 0 ? '#FFFFFF' : i === 1 ? '#6A6158' : '#C9C1B8'}
              opacity={i === 0 ? 0.85 : 1}
            />
          </g>
        );
      })}

      {/* Main Chart Card */}
      <rect
        x="38"
        y="164"
        width="644"
        height="136"
        rx="16"
        fill="#FAF8F5"
        stroke="rgba(13,11,9,0.07)"
        strokeWidth="1"
      />
      {[204, 236, 268].map((gy) => (
        <line
          key={gy}
          x1="54"
          y1={gy}
          x2="666"
          y2={gy}
          stroke="rgba(13,11,9,0.06)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      ))}

      <motion.path
        animate={{ d: areas[period] }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: EASE_APPLE }}
        fill="rgba(20,17,15,0.06)"
      />
      <motion.path
        animate={{ d: curves[period] }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: EASE_APPLE }}
        fill="none"
        stroke="#14110F"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <motion.line
        animate={{ x1: dotPoints.x, x2: dotPoints.x, y1: dotPoints.y, y2: 292 }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: EASE_APPLE }}
        stroke="rgba(20,17,15,0.16)"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <motion.circle
        r="11"
        fill="rgba(20,17,15,0.10)"
        animate={{ cx: dotPoints.x, cy: dotPoints.y }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: EASE_APPLE }}
      />
      <motion.circle
        r="4.5"
        fill="#14110F"
        stroke="#FFFFFF"
        strokeWidth="2"
        animate={{ cx: dotPoints.x, cy: dotPoints.y }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: EASE_APPLE }}
      />

      {/* Inset Grouped Activity Feed (3 rows matching OnbRowGroup) */}
      <rect
        x="38"
        y="314"
        width="644"
        height="76"
        rx="14"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
        strokeWidth="1"
      />
      {[0, 1, 2].map((r) => {
        const y = 314 + r * 25.3;
        const isHighlighted = r === period;
        return (
          <g key={r}>
            {r > 0 && (
              <line x1="68" y1={y} x2="668" y2={y} stroke="rgba(13,11,9,0.06)" strokeWidth="1" />
            )}
            <motion.circle
              cx="55"
              cy={y + 12.6}
              r="3.5"
              animate={{
                fill: isHighlighted ? '#14110F' : '#C8C0B7',
                scale: isHighlighted ? 1.2 : 1,
              }}
              transition={reduced ? { duration: 0 } : { duration: 0.35 }}
            />
            <motion.rect
              x="70"
              y={y + 9.5}
              height="6"
              rx="3"
              width={r === 0 ? 180 : r === 1 ? 142 : 210}
              animate={{ fill: isHighlighted ? '#14110F' : '#9B9188' }}
              transition={reduced ? { duration: 0 } : { duration: 0.35 }}
            />
            <rect x="598" y={y + 9.5} width="64" height="6" rx="3" fill={isHighlighted ? '#14110F' : '#D2CBC3'} />
          </g>
        );
      })}
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   2. TEAMWORK — Mirrors Staff Roster + TeamDispatchBoard + Checklists
   Neutral palette on #E2DFDB stage
   ═══════════════════════════════════════════════════════════════════════════ */
const TeamworkDispatchSvg: React.FC = () => {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 3), 2300);
    return () => window.clearInterval(id);
  }, [reduced]);

  const cardPositions = [
    { x: 248, y: 100 },
    { x: 400, y: 100 },
    { x: 552, y: 100 },
  ][phase];

  return (
    <svg
      viewBox="0 0 720 420"
      className="w-full max-w-[780px] h-auto select-none"
      role="img"
      aria-label="Teamwork dispatch board animation"
    >
      {/* Left Staff Roster Panel */}
      <rect
        x="18"
        y="16"
        width="196"
        height="388"
        rx="22"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
        strokeWidth="1"
      />
      <rect x="38" y="40" width="84" height="8" rx="4" fill="#14110F" />

      {[0, 1, 2, 3].map((idx) => {
        const y = 78 + idx * 72;
        const active = idx === phase;
        return (
          <g key={idx}>
            <motion.rect
              x="30"
              y={y}
              width="172"
              height="58"
              rx="14"
              animate={{
                fill: active ? '#F2EEE9' : '#FFFFFF',
                stroke: active ? 'rgba(13,11,9,0.16)' : 'rgba(13,11,9,0.06)',
              }}
              strokeWidth="1"
              transition={reduced ? { duration: 0 } : { duration: 0.35 }}
            />
            <circle cx="56" cy={y + 29} r="14" fill={active ? '#14110F' : '#DED8D1'} />
            <motion.circle
              cx="66"
              cy={y + 39}
              r="4.5"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              animate={{ fill: idx === 3 && phase < 2 ? '#C5BDB4' : '#14110F' }}
              transition={reduced ? { duration: 0 } : { duration: 0.35 }}
            />
            <rect
              x="80"
              y={y + 20}
              width={idx % 2 === 0 ? 78 : 64}
              height="6"
              rx="3"
              fill={active ? '#14110F' : '#4E463F'}
            />
            <rect x="80" y={y + 33} width="46" height="5" rx="2.5" fill="#B5ACA2" />
          </g>
        );
      })}

      {/* Right Dispatch Board Container */}
      <rect
        x="228"
        y="16"
        width="474"
        height="388"
        rx="22"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
        strokeWidth="1"
      />

      {/* 3 Column Backplates */}
      {[0, 1, 2].map((col) => {
        const cx = 242 + col * 152;
        return (
          <g key={col}>
            <rect x={cx} y="34" width="142" height="352" rx="16" fill="#F7F4F0" />
            <rect
              x={cx + 14}
              y="50"
              width={col === 0 ? 64 : col === 1 ? 76 : 52}
              height="7"
              rx="3.5"
              fill={col === phase ? '#14110F' : '#8C837A'}
            />
            <circle cx={cx + 122} cy="53.5" r="4" fill={col === phase ? '#14110F' : '#D0C8C0'} />
          </g>
        );
      })}

      {/* Static task cards across columns */}
      <g>
        <rect x="248" y="192" width="130" height="72" rx="13" fill="#FFFFFF" stroke="rgba(13,11,9,0.07)" />
        <rect x="262" y="210" width="84" height="6" rx="3" fill="#2A2520" />
        <rect x="262" y="224" width="56" height="5" rx="2.5" fill="#B8B0A7" />
        <circle cx="270" cy="246" r="6" fill="#DED8D1" />

        <rect x="400" y="192" width="130" height="72" rx="13" fill="#FFFFFF" stroke="rgba(13,11,9,0.07)" />
        <rect x="414" y="210" width="70" height="6" rx="3" fill="#2A2520" />
        <rect x="414" y="224" width="90" height="5" rx="2.5" fill="#B8B0A7" />
        <circle cx="422" cy="246" r="6" fill="#B5ACA2" />

        <rect x="400" y="276" width="130" height="62" rx="13" fill="#FFFFFF" stroke="rgba(13,11,9,0.07)" />
        <rect x="414" y="294" width="80" height="6" rx="3" fill="#5D554D" />
        <rect x="414" y="308" width="48" height="5" rx="2.5" fill="#CFC8C0" />

        {/* Completed static card in Done column */}
        <rect x="552" y="192" width="130" height="72" rx="13" fill="#FFFFFF" stroke="rgba(13,11,9,0.07)" />
        <rect x="566" y="210" width="74" height="6" rx="3" fill="#8C837A" />
        <rect x="566" y="224" width="52" height="5" rx="2.5" fill="#CFC8C0" />
        <circle cx="662" cy="244" r="9" fill="#14110F" />
        <path
          d="M 657.8 244 L 660.8 247 L 666.2 241"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Hero Moving Task Card gliding Assigned → In Progress → Done */}
      <motion.g
        animate={{ x: cardPositions.x, y: cardPositions.y }}
        transition={reduced ? { duration: 0 } : { duration: 0.72, ease: EASE_APPLE }}
      >
        <rect
          width="130"
          height="78"
          rx="14"
          fill="#14110F"
        />
        <rect x="14" y="18" width="78" height="7" rx="3.5" fill="#FFFFFF" />
        <rect x="14" y="32" width="96" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" />
        <circle cx="23" cy="57" r="7" fill="rgba(255,255,255,0.22)" />
        {/* Trailing check morphs solid when landing in Done */}
        <motion.circle
          cx="109"
          cy="57"
          r="9.5"
          animate={{
            fill: phase === 2 ? '#FFFFFF' : 'transparent',
            stroke: phase === 2 ? '#FFFFFF' : 'rgba(255,255,255,0.38)',
          }}
          strokeWidth="1.5"
          transition={reduced ? { duration: 0 } : { duration: 0.3 }}
        />
        <motion.path
          d="M 104.8 57 L 107.8 60 L 113.2 54"
          fill="none"
          stroke="#14110F"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ pathLength: phase === 2 ? 1 : 0, opacity: phase === 2 ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.32, delay: 0.2 }}
        />
      </motion.g>
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   3. STRUCTURE — Mirrors Multi-Branch Switcher + Module Toggles + Role Matrix
   Neutral palette on #D6CFC6 stage
   ═══════════════════════════════════════════════════════════════════════════ */
const StructureOrgSvg: React.FC = () => {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % 4), 2000);
    return () => window.clearInterval(id);
  }, [reduced]);

  const branchIdx = step < 2 ? 0 : 1;
  const toggles = [
    true,
    step !== 2,
    step === 1 || step === 2 || step === 3,
    step >= 2,
  ];

  return (
    <svg
      viewBox="0 0 720 420"
      className="w-full max-w-[780px] h-auto select-none"
      role="img"
      aria-label="Structure multi-branch and modules animation"
    >
      {/* Top Branch Switcher Card */}
      <rect
        x="18"
        y="16"
        width="684"
        height="68"
        rx="20"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
      />
      <rect x="34" y="31" width="236" height="38" rx="12" fill="#F2EDE7" />
      <motion.rect
        y="35"
        width="112"
        height="30"
        rx="9"
        fill="#14110F"
        animate={{ x: branchIdx === 0 ? 38 : 154 }}
        transition={reduced ? { duration: 0 } : { duration: 0.45, ease: EASE_APPLE }}
      />
      <rect x="64" y="47" width="60" height="6" rx="3" fill={branchIdx === 0 ? '#FFFFFF' : '#7B7269'} />
      <rect x="180" y="47" width="60" height="6" rx="3" fill={branchIdx === 1 ? '#FFFFFF' : '#7B7269'} />

      {/* Right Branch Status Dots */}
      <rect x="524" y="46" width="88" height="8" rx="4" fill="#CFC7BE" />
      <circle cx="642" cy="50" r="11" fill="#F2EDE7" />
      <circle cx="668" cy="50" r="11" fill="#14110F" />

      {/* Left Inset Grouped Module Toggles */}
      <rect
        x="18"
        y="102"
        width="342"
        height="300"
        rx="22"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
      />
      <rect x="42" y="128" width="110" height="9" rx="4.5" fill="#14110F" />

      {toggles.map((on, i) => {
        const y = 160 + i * 56;
        return (
          <g key={i}>
            {i > 0 && (
              <line x1="42" y1={y} x2="338" y2={y} stroke="rgba(13,11,9,0.07)" strokeWidth="1" />
            )}
            <rect
              x="42"
              y={y + 18}
              width="22"
              height="22"
              rx="7"
              fill={on ? '#14110F' : '#ECE7E1'}
            />
            <rect
              x="76"
              y={y + 21}
              width={i % 2 === 0 ? 114 : 92}
              height="7"
              rx="3.5"
              fill={on ? '#14110F' : '#968D84'}
            />
            <rect x="76" y={y + 33} width="64" height="4.5" rx="2.25" fill="#C8C0B6" />
            {/* Apple Switch */}
            <motion.rect
              x="294"
              y={y + 18}
              width="42"
              height="24"
              rx="12"
              animate={{ fill: on ? '#14110F' : '#DED8D0' }}
              transition={reduced ? { duration: 0 } : { duration: 0.28 }}
            />
            <motion.circle
              cy={y + 30}
              r="9"
              fill="#FFFFFF"
              animate={{ cx: on ? 324 : 306 }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 28 }}
            />
          </g>
        );
      })}

      {/* Right Live Role Permission Matrix + Active Workspace Grid */}
      <rect
        x="378"
        y="102"
        width="324"
        height="300"
        rx="22"
        fill="#FFFFFF"
        stroke="rgba(13,11,9,0.08)"
      />
      <rect x="402" y="128" width="124" height="9" rx="4.5" fill="#14110F" />

      {/* 2x2 Workspace Module Blueprint tiles responding to toggles */}
      {[0, 1, 2, 3].map((i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const tx = 402 + col * 144;
        const ty = 158 + row * 72;
        const on = toggles[i];
        return (
          <motion.g
            key={i}
            animate={{ opacity: on ? 1 : 0.35, scale: on ? 1 : 0.98 }}
            transition={reduced ? { duration: 0 } : { duration: 0.32 }}
            style={{ originX: `${tx + 66}px`, originY: `${ty + 30}px` }}
          >
            <rect
              x={tx}
              y={ty}
              width="132"
              height="60"
              rx="14"
              fill={on ? '#FAF8F5' : '#FFFFFF'}
              stroke={on ? 'rgba(13,11,9,0.14)' : 'rgba(13,11,9,0.07)'}
              strokeDasharray={on ? undefined : '4 4'}
            />
            <rect x={tx + 14} y={ty + 18} width="54" height="6" rx="3" fill={on ? '#14110F' : '#AFA79E'} />
            <rect x={tx + 14} y={ty + 32} width="84" height="5" rx="2.5" fill="#C9C1B8" />
            <circle cx={tx + 112} cy={ty + 21} r="4" fill={on ? '#14110F' : '#DED8D0'} />
          </motion.g>
        );
      })}

      {/* Bottom 3-Column Role Matrix Strip */}
      <rect x="402" y="314" width="276" height="66" rx="14" fill="#FAF8F5" stroke="rgba(13,11,9,0.06)" />
      {[0, 1, 2].map((r) => {
        const y = 328 + r * 18;
        return (
          <g key={r}>
            <rect x="418" y={y} width="58" height="5" rx="2.5" fill="#6F665E" />
            {[0, 1, 2, 3].map((c) => {
              const allowed = r === 0 || (r === 1 && c < 3) || (r === 2 && c < 2);
              const lit = allowed && toggles[c];
              return (
                <motion.circle
                  key={c}
                  cx={568 + c * 28}
                  cy={y + 2.5}
                  r="4.5"
                  animate={{ fill: lit ? '#14110F' : '#DDD6CE' }}
                  transition={reduced ? { duration: 0 } : { duration: 0.25 }}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   4. SERENITY — Mirrors Fiscal Closure Reconciliation + 2FA + Audit Trail
   Neutral dark palette on #1F1C19 stage
   ═══════════════════════════════════════════════════════════════════════════ */
const SerenityCloseSvg: React.FC = () => {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % 6), 950);
    return () => window.clearInterval(id);
  }, [reduced]);

  const reconciled = step >= 3;
  const otpCount = Math.min(6, step + 1);

  return (
    <svg
      viewBox="0 0 720 420"
      className="w-full max-w-[780px] h-auto select-none"
      role="img"
      aria-label="Serenity reconciliation and security animation"
    >
      {/* Left Reconciliation Card */}
      <rect
        x="18"
        y="16"
        width="336"
        height="388"
        rx="24"
        fill="#161311"
        stroke="rgba(255,255,255,0.10)"
      />
      <rect x="44" y="44" width="118" height="9" rx="4.5" fill="#FFFFFF" />
      <rect x="44" y="64" width="76" height="5" rx="2.5" fill="rgba(255,255,255,0.34)" />

      {/* Two ledger bars aligning smoothly to balance */}
      <rect x="44" y="108" width="284" height="52" rx="14" fill="#221E1B" />
      <rect x="60" y="122" width="60" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" />
      <rect x="60" y="136" width="212" height="10" rx="5" fill="rgba(255,255,255,0.10)" />
      <rect x="60" y="136" width="196" height="10" rx="5" fill="#FFFFFF" />

      <rect x="44" y="172" width="284" height="52" rx="14" fill="#221E1B" />
      <rect x="60" y="186" width="68" height="5" rx="2.5" fill="rgba(255,255,255,0.45)" />
      <rect x="60" y="200" width="212" height="10" rx="5" fill="rgba(255,255,255,0.10)" />
      <motion.rect
        x="60"
        y="200"
        height="10"
        rx="5"
        fill={reconciled ? '#FFFFFF' : '#B9AFA5'}
        animate={{ width: reconciled ? 196 : 122 }}
        transition={reduced ? { duration: 0 } : { duration: 0.7, ease: EASE_APPLE }}
      />

      {/* Big Calm Verified Check Circle */}
      <g transform="translate(186, 312)">
        <circle r="44" fill="#221E1B" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <motion.circle
          r="34"
          fill="none"
          stroke={reconciled ? '#FFFFFF' : 'rgba(255,255,255,0.22)'}
          strokeWidth="2"
          animate={{ pathLength: reconciled ? 1 : 0.3 }}
          transition={reduced ? { duration: 0 } : { duration: 0.55, ease: EASE_APPLE }}
        />
        <motion.path
          d="M -12 1 L -4 9 L 13 -9"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ pathLength: reconciled ? 1 : 0, opacity: reconciled ? 1 : 0.25 }}
          transition={reduced ? { duration: 0 } : { duration: 0.45, ease: EASE_APPLE }}
        />
      </g>

      {/* Right Top: 2FA Verification Card */}
      <rect
        x="372"
        y="16"
        width="330"
        height="150"
        rx="24"
        fill="#161311"
        stroke="rgba(255,255,255,0.10)"
      />
      <rect x="398" y="42" width="96" height="9" rx="4.5" fill="#FFFFFF" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const filled = i < otpCount;
        return (
          <g key={i}>
            <rect
              x={398 + i * 47}
              y="76"
              width="39"
              height="52"
              rx="12"
              fill="#221E1B"
              stroke={filled ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.08)'}
            />
            <motion.circle
              cx={417.5 + i * 47}
              cy="102"
              r="5"
              fill="#FFFFFF"
              animate={{ scale: filled ? 1 : 0, opacity: filled ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.22 }}
            />
          </g>
        );
      })}

      {/* Right Bottom: Audit Timeline */}
      <rect
        x="372"
        y="184"
        width="330"
        height="220"
        rx="24"
        fill="#161311"
        stroke="rgba(255,255,255,0.10)"
      />
      <rect x="398" y="210" width="84" height="9" rx="4.5" fill="#FFFFFF" />

      <line
        x1="412"
        y1="250"
        x2="412"
        y2="366"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.5"
      />
      {[0, 1, 2, 3].map((r) => {
        const y = 248 + r * 38;
        const lit = r <= Math.min(3, step);
        return (
          <g key={r}>
            <motion.circle
              cx="412"
              cy={y}
              r="5.5"
              animate={{
                fill: lit ? '#FFFFFF' : '#2C2723',
                stroke: lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)',
              }}
              strokeWidth="1.5"
              transition={reduced ? { duration: 0 } : { duration: 0.3 }}
            />
            <rect
              x="432"
              y={y - 6}
              width={r % 2 === 0 ? 142 : 112}
              height="6"
              rx="3"
              fill={lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)'}
            />
            <rect x="432" y={y + 5} width="76" height="4" rx="2" fill="rgba(255,255,255,0.26)" />
            <rect x="614" y={y - 3} width="56" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
          </g>
        );
      })}
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   5. TRADES — Interactive Live App Shell morphing across all 16 categories
   Neutral obsidian palette on #0C0B0A stage
   ═══════════════════════════════════════════════════════════════════════════ */
interface TradeVisualSpec {
  id: BusinessCategory;
  label: { en: string; fr: string; ar: string };
  layout: 'pos' | 'calendar' | 'board' | 'kiosk';
  navWidths: number[];
}

const TRADES_VISUAL: ReadonlyArray<TradeVisualSpec> = [
  { id: 'pos_inventory', label: { en: 'Retail', fr: 'Commerce', ar: 'تجارة' }, layout: 'pos', navWidths: [72, 60, 84, 56, 68] },
  { id: 'medical_clinic', label: { en: 'Clinic', fr: 'Clinique', ar: 'عيادة' }, layout: 'calendar', navWidths: [64, 86, 60, 74, 54] },
  { id: 'appointment_service', label: { en: 'Salon', fr: 'Salon', ar: 'صالون' }, layout: 'calendar', navWidths: [58, 74, 82, 62, 52] },
  { id: 'auto_garage', label: { en: 'Garage', fr: 'Garage', ar: 'ورشة' }, layout: 'board', navWidths: [78, 66, 72, 58, 64] },
  { id: 'construction_contractor', label: { en: 'BTP', fr: 'BTP', ar: 'بناء' }, layout: 'board', navWidths: [84, 70, 62, 76, 56] },
  { id: 'membership_session', label: { en: 'Gym', fr: 'Club', ar: 'نادي' }, layout: 'kiosk', navWidths: [68, 78, 60, 72, 58] },
  { id: 'education_cohort', label: { en: 'School', fr: 'École', ar: 'مدرسة' }, layout: 'kiosk', navWidths: [76, 64, 82, 54, 70] },
  { id: 'logistics_delivery', label: { en: 'Logistics', fr: 'Logistique', ar: 'توصيل' }, layout: 'board', navWidths: [72, 82, 58, 70, 62] },
  { id: 'trading_commercial', label: { en: 'Trading', fr: 'Négoce', ar: 'جملة' }, layout: 'pos', navWidths: [80, 62, 76, 68, 54] },
  { id: 'real_estate', label: { en: 'Real Estate', fr: 'Immobilier', ar: 'عقارات' }, layout: 'calendar', navWidths: [74, 84, 62, 58, 68] },
  { id: 'legal_accounting', label: { en: 'Legal', fr: 'Droit', ar: 'قانون' }, layout: 'board', navWidths: [68, 74, 86, 60, 56] },
  { id: 'manufacturing_production', label: { en: 'Factory', fr: 'Production', ar: 'تصنيع' }, layout: 'board', navWidths: [82, 68, 72, 64, 58] },
  { id: 'rental_booking', label: { en: 'Rentals', fr: 'Location', ar: 'تأجير' }, layout: 'calendar', navWidths: [66, 78, 68, 74, 54] },
  { id: 'agriculture_farming', label: { en: 'Agri', fr: 'Agriculture', ar: 'فلاحة' }, layout: 'pos', navWidths: [74, 60, 78, 66, 58] },
  { id: 'project_milestone', label: { en: 'Agency', fr: 'Agence', ar: 'وكالة' }, layout: 'board', navWidths: [62, 80, 68, 74, 56] },
  { id: 'freelance_solo', label: { en: 'Studio', fr: 'Studio', ar: 'استوديو' }, layout: 'kiosk', navWidths: [58, 70, 62, 52, 66] },
];

const TradesShellSvg: React.FC<{
  lang: SupportedLanguage;
  selectedTrade: BusinessCategory;
  onSelectTrade?: (id: BusinessCategory) => void;
}> = ({ lang, selectedTrade, onSelectTrade }) => {
  const reduced = useReducedMotion();
  const [autoIdx, setAutoIdx] = useState(() =>
    Math.max(0, TRADES_VISUAL.findIndex((t) => t.id === selectedTrade))
  );

  useEffect(() => {
    const found = TRADES_VISUAL.findIndex((t) => t.id === selectedTrade);
    if (found >= 0) setAutoIdx(found);
  }, [selectedTrade]);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setAutoIdx((i) => (i + 1) % TRADES_VISUAL.length), 3200);
    return () => window.clearInterval(id);
  }, [reduced]);

  const active = TRADES_VISUAL[autoIdx];

  return (
    <div className="w-full max-w-[780px] flex flex-col items-center gap-4">
      <svg
        viewBox="0 0 720 356"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Atrium workspace adapting across 16 trades"
      >
        {/* Outer App Shell */}
        <rect
          x="16"
          y="12"
          width="688"
          height="332"
          rx="24"
          fill="#151311"
          stroke="rgba(255,255,255,0.12)"
        />

        {/* Dynamic Sidebar */}
        <rect x="30" y="26" width="152" height="304" rx="16" fill="#1D1A17" />
        <rect x="48" y="46" width="66" height="10" rx="5" fill="#FFFFFF" />
        {active.navWidths.map((w, i) => {
          const y = 86 + i * 42;
          const isCurrent = i === 1;
          return (
            <g key={i}>
              <rect
                x="40"
                y={y - 10}
                width="132"
                height="30"
                rx="10"
                fill={isCurrent ? 'rgba(255,255,255,0.12)' : 'transparent'}
              />
              <circle cx="54" cy={y + 5} r="4.5" fill={isCurrent ? '#FFFFFF' : 'rgba(255,255,255,0.32)'} />
              <motion.rect
                x="68"
                y={y + 2}
                height="6"
                rx="3"
                fill={isCurrent ? '#FFFFFF' : 'rgba(255,255,255,0.42)'}
                animate={{ width: w }}
                transition={reduced ? { duration: 0 } : { duration: 0.45, ease: EASE_APPLE }}
              />
            </g>
          );
        })}

        {/* Main Workspace Canvas — Morphs between 4 real Atrium layout archetypes */}
        <rect x="198" y="26" width="490" height="304" rx="16" fill="#191614" />

        {/* Header bar inside shell */}
        <rect x="220" y="46" width="124" height="10" rx="5" fill="#FFFFFF" />
        <rect x="564" y="42" width="102" height="22" rx="8" fill="#FFFFFF" />

        {active.layout === 'pos' && (
          <g>
            {/* 3x2 Product Tiles + Cart Column */}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              return (
                <motion.g
                  key={i}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.03 }}
                >
                  <rect
                    x={220 + col * 102}
                    y={86 + row * 114}
                    width="92"
                    height="102"
                    rx="14"
                    fill="#24201C"
                    stroke="rgba(255,255,255,0.08)"
                  />
                  <rect x={232 + col * 102} y={98 + row * 114} width="68" height="46" rx="8" fill="#2F2A25" />
                  <rect x={232 + col * 102} y={156 + row * 114} width="54" height="5" rx="2.5" fill="#FFFFFF" />
                  <rect x={232 + col * 102} y={168 + row * 114} width="34" height="5" rx="2.5" fill="rgba(255,255,255,0.42)" />
                </motion.g>
              );
            })}
            <rect x="536" y="86" width="132" height="216" rx="14" fill="#221E1B" stroke="rgba(255,255,255,0.10)" />
            {[0, 1, 2].map((r) => (
              <rect key={r} x="550" y={108 + r * 30} width="104" height="18" rx="6" fill="#2C2722" />
            ))}
            <rect x="550" y="256" width="104" height="30" rx="10" fill="#FFFFFF" />
          </g>
        )}

        {active.layout === 'calendar' && (
          <g>
            {/* Schedule Grid */}
            {[0, 1, 2, 3, 4].map((c) => (
              <rect key={c} x={220 + c * 92} y="84" width="82" height="222" rx="12" fill="#211D1A" />
            ))}
            {[
              { x: 226, y: 100, h: 58, solid: true },
              { x: 318, y: 136, h: 72, solid: false },
              { x: 410, y: 100, h: 86, solid: true },
              { x: 502, y: 162, h: 64, solid: false },
              { x: 594, y: 112, h: 54, solid: true },
              { x: 226, y: 196, h: 54, solid: false },
              { x: 410, y: 204, h: 56, solid: false },
            ].map((b, i) => (
              <motion.rect
                key={i}
                x={b.x}
                y={b.y}
                width="70"
                height={b.h}
                rx="10"
                fill={b.solid ? '#FFFFFF' : '#312C27'}
                initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.32, delay: i * 0.03 }}
              />
            ))}
          </g>
        )}

        {active.layout === 'board' && (
          <g>
            {/* 3-Stage Pipeline Board */}
            {[0, 1, 2].map((col) => (
              <g key={col}>
                <rect x={220 + col * 154} y="86" width="142" height="220" rx="14" fill="#211D1A" />
                {[0, 1].map((card) => (
                  <motion.g
                    key={card}
                    initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: (col * 2 + card) * 0.04 }}
                  >
                    <rect
                      x={230 + col * 154}
                      y={104 + card * 88}
                      width="122"
                      height="76"
                      rx="12"
                      fill={col === 1 && card === 0 ? '#FFFFFF' : '#2C2722'}
                    />
                    <rect
                      x={242 + col * 154}
                      y={122 + card * 88}
                      width="70"
                      height="6"
                      rx="3"
                      fill={col === 1 && card === 0 ? '#14110F' : '#FFFFFF'}
                    />
                    <rect
                      x={242 + col * 154}
                      y={136 + card * 88}
                      width="92"
                      height="5"
                      rx="2.5"
                      fill={col === 1 && card === 0 ? '#8C837A' : 'rgba(255,255,255,0.34)'}
                    />
                  </motion.g>
                ))}
              </g>
            ))}
          </g>
        )}

        {active.layout === 'kiosk' && (
          <g>
            {/* Centered Check-In QR Pass Card */}
            <motion.rect
              x="296"
              y="90"
              width="294"
              height="210"
              rx="22"
              fill="#FFFFFF"
              initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE_APPLE }}
            />
            <rect x="326" y="122" width="110" height="110" rx="14" fill="#14110F" />
            <rect x="342" y="138" width="28" height="28" rx="4" fill="#FFFFFF" />
            <rect x="392" y="138" width="28" height="28" rx="4" fill="#FFFFFF" />
            <rect x="342" y="188" width="28" height="28" rx="4" fill="#FFFFFF" />
            <rect x="392" y="188" width="12" height="12" rx="2" fill="#FFFFFF" />
            <rect x="408" y="204" width="12" height="12" rx="2" fill="#FFFFFF" />

            <rect x="456" y="132" width="106" height="10" rx="5" fill="#14110F" />
            <rect x="456" y="152" width="76" height="6" rx="3" fill="#9A9086" />
            <rect x="456" y="192" width="106" height="32" rx="10" fill="#14110F" />
          </g>
        )}
      </svg>

      {/* Clean Minimal 16-Trade Selector Pills (zero numbering, soft borders) */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {TRADES_VISUAL.map((tr, idx) => {
          const isCurrent = idx === autoIdx;
          return (
            <button
              key={tr.id}
              type="button"
              onClick={() => {
                setAutoIdx(idx);
                onSelectTrade?.(tr.id);
              }}
              className={`h-7 px-3 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap border ${
                isCurrent
                  ? 'bg-[#FFFFFF] text-[#0D0B09] border-[#FFFFFF]'
                  : 'bg-transparent text-[#D4CCC3] border-white/15 hover:border-white/40 hover:text-white'
              }`}
            >
              {tr.label[lang]}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   6. INCLUDED — 2x2 Bento of Universal Neutral UI Animations
   Crisp #FFFFFF cards floating on #B83D18 stage
   ═══════════════════════════════════════════════════════════════════════════ */
const IncludedBentoSvg: React.FC = () => {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setTick((n) => (n + 1) % 4), 2100);
    return () => window.clearInterval(id);
  }, [reduced]);

  const isMirrored = tick % 2 === 1;
  const swatches = ['#14110F', '#4A4038', '#9A9086', '#DDD6CE'];

  return (
    <svg
      viewBox="0 0 720 420"
      className="w-full max-w-[780px] h-auto select-none"
      role="img"
      aria-label="Included universal platform capabilities animation"
    >
      {/* Tile 1: LTR ⇄ RTL Mirror */}
      <g>
        <rect x="18" y="16" width="334" height="186" rx="22" fill="#FFFFFF" />
        <rect x="40" y="38" width="120" height="8" rx="4" fill="#14110F" />
        {/* Mirroring UI card */}
        <rect x="40" y="64" width="290" height="114" rx="14" fill="#F6F3EE" />
        <motion.rect
          y="80"
          width="66"
          height="82"
          rx="10"
          fill="#14110F"
          animate={{ x: isMirrored ? 248 : 56 }}
          transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
        />
        <motion.rect
          y="92"
          width="112"
          height="9"
          rx="4.5"
          fill="#14110F"
          animate={{ x: isMirrored ? 120 : 140 }}
          transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
        />
        <motion.rect
          y="112"
          width="148"
          height="7"
          rx="3.5"
          fill="#ABA197"
          animate={{ x: isMirrored ? 84 : 140 }}
          transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
        />
        <motion.rect
          y="130"
          width="96"
          height="7"
          rx="3.5"
          fill="#C9C0B7"
          animate={{ x: isMirrored ? 136 : 140 }}
          transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
        />
      </g>

      {/* Tile 2: Public Storefront / Website */}
      <g>
        <rect x="368" y="16" width="334" height="186" rx="22" fill="#FFFFFF" />
        <rect x="390" y="38" width="290" height="140" rx="14" fill="#F6F3EE" />
        {/* Browser dots */}
        <circle cx="408" cy="54" r="3" fill="#C7BEB5" />
        <circle cx="419" cy="54" r="3" fill="#C7BEB5" />
        <circle cx="430" cy="54" r="3" fill="#C7BEB5" />
        <rect x="448" y="49" width="120" height="10" rx="5" fill="#FFFFFF" />
        {/* Scrolling storefront cards */}
        <rect x="404" y="72" width="262" height="44" rx="10" fill="#14110F" />
        <motion.g
          animate={{ y: isMirrored ? -6 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
        >
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={404 + i * 90}
              y="128"
              width="82"
              height="38"
              rx="9"
              fill="#FFFFFF"
              stroke="rgba(13,11,9,0.06)"
            />
          ))}
        </motion.g>
      </g>

      {/* Tile 3: Universal A4 Document */}
      <g>
        <rect x="18" y="218" width="334" height="186" rx="22" fill="#FFFFFF" />
        {/* Back A4 shadow sheet */}
        <rect x="128" y="244" width="124" height="142" rx="10" fill="#EBE6DF" />
        {/* Front lifting A4 sheet */}
        <motion.g
          animate={{ y: isMirrored ? -6 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.65, ease: EASE_APPLE }}
        >
          <rect
            x="116"
            y="236"
            width="124"
            height="146"
            rx="10"
            fill="#FFFFFF"
            stroke="rgba(13,11,9,0.12)"
          />
          <rect x="132" y="254" width="44" height="9" rx="4.5" fill="#14110F" />
          <line x1="132" y1="278" x2="224" y2="278" stroke="rgba(13,11,9,0.10)" />
          {[0, 1, 2, 3].map((r) => (
            <motion.rect
              key={r}
              x="132"
              y={290 + r * 14}
              height="5"
              rx="2.5"
              fill={r === 0 ? '#14110F' : '#C3BBB2'}
              animate={{ width: r === 0 ? 84 : r === 1 ? 66 : r === 2 ? 78 : 54 }}
              transition={reduced ? { duration: 0 } : { duration: 0.45, delay: r * 0.06 }}
            />
          ))}
          <rect x="132" y="352" width="92" height="16" rx="5" fill="#14110F" />
        </motion.g>
      </g>

      {/* Tile 4: Neutral Theme & Palette Switcher */}
      <g>
        <rect x="368" y="218" width="334" height="186" rx="22" fill="#FFFFFF" />
        {/* Live mini header dot synced to selected swatch */}
        <rect x="394" y="246" width="282" height="62" rx="14" fill="#F6F3EE" />
        <motion.circle
          cx="422"
          cy="277"
          r="14"
          animate={{ fill: swatches[tick] }}
          transition={reduced ? { duration: 0 } : { duration: 0.4 }}
        />
        <rect x="448" y="266" width="112" height="8" rx="4" fill="#14110F" />
        <rect x="448" y="282" width="76" height="6" rx="3" fill="#B1A79D" />

        {/* 4 Neutral Swatches with gliding active ring */}
        {swatches.map((hex, i) => (
          <circle key={hex} cx={442 + i * 62} cy="352" r="18" fill={hex} stroke="rgba(13,11,9,0.08)" />
        ))}
        <motion.circle
          cy="352"
          r="24"
          fill="none"
          stroke="#14110F"
          strokeWidth="2"
          animate={{ cx: 442 + tick * 62 }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 28 }}
        />
      </g>
    </svg>
  );
};
