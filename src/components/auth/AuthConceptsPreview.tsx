import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Eye, EyeOff, Gift, LayoutGrid, X } from 'lucide-react';
import type { SupportedLanguage } from '../../types/index';
import {
  LOCKUP_METRICS,
  MARK_DIAMOND,
  MARK_PETALS,
  WORDMARK_LETTERS,
  WORDMARK_ORDER,
} from '../../atrium/components/Logo/atriumBrandData';
import { AtriumInteractiveLogo } from './AtriumInteractiveLogo';
import { AuthValueDock } from './AuthValueDock';
import { RawMaterialsPreview } from './RawMaterialsPreview';
import { NewApproachTwoPreview } from './NewApproachTwoPreview';
import { LandingAtlasPreview } from './LandingAtlasPreview';
import { MosaicBackdrop } from './MosaicBackdrop';
import { OnbFormRow, OnbRowGroup } from './OnboardingRowSystem';
import { LiquidButton } from '@/atrium/core';
import { t } from '../../utils/i18n';

export type PreviewAuthMode = 'login' | 'signup';
type PreviewTabId = 'photo' | 'approach' | 'approach2' | 'approach3' | 'wordmark' | 'mark';
type WordmarkLayoutMode = 'aligned' | 'offset' | 'lockup';
type MarkRhythmMode = 'aligned' | 'offset' | 'dense';
type MarkScaleId = 'sm' | 'md' | 'lg';
type WordmarkToneId = 'alabaster' | 'stone' | 'putty' | 'espresso';

const LANDING_PAGE_URL =
  ((import.meta.env.VITE_LANDING_PAGE_URL as string | undefined) || '').trim() ||
  'https://atrium.atriumdz.workers.dev/';

/* Subtle analog paper/mineral noise grain encoded as an SVG data URI */
const GRAIN_SVG_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

interface WordmarkToneSpec {
  id: WordmarkToneId;
  label: { en: string; fr: string; ar: string };
  bg: string;
  ink: string;
  muted: string;
  wordmark: string;
  wordmarkHi: string;
  swatch: string;
  isDark: boolean;
  veilRgb: string;
  inputBg: string;
  inputBorder: string;
  ctaBg: string;
  ctaInk: string;
  dockMist: string;
}

const WORDMARK_TONES: ReadonlyArray<WordmarkToneSpec> = [
  {
    id: 'alabaster',
    label: { en: 'Alabaster', fr: 'Albâtre', ar: 'مرمري' },
    bg: '#F6F3EE',
    ink: '#171412',
    muted: '#665E57',
    wordmark: '#DFD9D0',
    wordmarkHi: '#B9AE9F',
    swatch: '#EAE4DA',
    isDark: false,
    veilRgb: '246, 243, 238',
    inputBg: 'rgba(255, 255, 255, 0.86)',
    inputBorder: 'rgba(32, 26, 22, 0.14)',
    ctaBg: '#161311',
    ctaInk: '#FFFFFF',
    dockMist: 'rgba(234, 227, 219, 0.72)',
  },
  {
    id: 'stone',
    label: { en: 'Warm Stone', fr: 'Pierre chaude', ar: 'حجر دافئ' },
    bg: '#EDE6DC',
    ink: '#16120F',
    muted: '#5D544C',
    wordmark: '#D4C9BC',
    wordmarkHi: '#AE9E8D',
    swatch: '#D8CEBF',
    isDark: false,
    veilRgb: '237, 230, 220',
    inputBg: 'rgba(255, 252, 248, 0.82)',
    inputBorder: 'rgba(42, 34, 28, 0.15)',
    ctaBg: '#1A1613',
    ctaInk: '#FAF7F2',
    dockMist: 'rgba(218, 206, 192, 0.76)',
  },
  {
    id: 'putty',
    label: { en: 'Putty Grey', fr: 'Mastic gris', ar: 'رمادي حجري' },
    bg: '#E8E6E3',
    ink: '#151514',
    muted: '#5C5B58',
    wordmark: '#CBC8C2',
    wordmarkHi: '#9E9A92',
    swatch: '#CFCBC5',
    isDark: false,
    veilRgb: '232, 230, 227',
    inputBg: 'rgba(255, 255, 255, 0.84)',
    inputBorder: 'rgba(25, 25, 24, 0.14)',
    ctaBg: '#171716',
    ctaInk: '#FFFFFF',
    dockMist: 'rgba(214, 211, 206, 0.75)',
  },
  {
    id: 'espresso',
    label: { en: 'Espresso', fr: 'Espresso', ar: 'إسبريسو' },
    bg: '#1B1715',
    ink: '#F7F3EE',
    muted: '#B5AAA0',
    wordmark: '#2E2824',
    wordmarkHi: '#5A4D43',
    swatch: '#26211E',
    isDark: true,
    veilRgb: '27, 23, 21',
    inputBg: 'rgba(38, 33, 30, 0.88)',
    inputBorder: 'rgba(255, 245, 235, 0.14)',
    ctaBg: '#F6F2EC',
    ctaInk: '#171412',
    dockMist: 'rgba(20, 16, 14, 0.78)',
  },
];

/* Crisp monochrome official Atrium lockup (used for dark Espresso preset) */
const OfficialAtriumLockup: React.FC<{ height: number; inkColor: string; accentColor?: string }> = ({
  height,
  inkColor,
  accentColor = '#CF5A2E',
}) => {
  const { horizontal } = LOCKUP_METRICS;
  const width = (height * horizontal.width) / horizontal.height;
  return (
    <svg
      width={width}
      height={height}
      viewBox={horizontal.viewBox}
      fill="none"
      aria-label="Atrium"
      className="block shrink-0"
    >
      <g transform={`translate(${horizontal.markCenter[0]}, ${horizontal.markCenter[1]})`}>
        {MARK_PETALS.map((d, idx) => (
          <path key={idx} d={d} fill={inkColor} />
        ))}
        <path d={MARK_DIAMOND} fill={accentColor} />
      </g>
      {WORDMARK_ORDER.map((ch) => (
        <path key={ch} d={WORDMARK_LETTERS[ch]} fill={inkColor} />
      ))}
      <g
        transform={`translate(${horizontal.iDotCenter[0]}, ${horizontal.iDotCenter[1]}) scale(${horizontal.iDotScale})`}
      >
        <path d={MARK_DIAMOND} fill={accentColor} />
      </g>
    </svg>
  );
};

/* Repeating Official Atrium Grid (Wordmark / Lockup / Form Mark Alone) */
const WordmarkPatternSvg: React.FC<{
  patternId: string;
  color: string;
  tab: PreviewTabId;
  wordmarkLayout: WordmarkLayoutMode;
  markRhythm: MarkRhythmMode;
  markScale: MarkScaleId;
  accentDotColor?: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({
  patternId,
  color,
  tab,
  wordmarkLayout,
  markRhythm,
  markScale,
  accentDotColor,
  className = '',
  style,
}) => {
  const markSize = markScale === 'sm' ? 32 : markScale === 'lg' ? 66 : 48;
  const markCell =
    markRhythm === 'dense'
      ? Math.round(markSize * 1.48)
      : markRhythm === 'aligned'
      ? Math.round(markSize * 1.85)
      : Math.round(markSize * 2.55);

  const tileW =
    tab === 'mark'
      ? markCell
      : wordmarkLayout === 'lockup'
      ? 280
      : 210;
  const tileH =
    tab === 'mark'
      ? markCell
      : wordmarkLayout === 'offset'
      ? 148
      : wordmarkLayout === 'lockup'
      ? 156
      : 78;

  const wordmarkVB = LOCKUP_METRICS.wordmark.viewBox;
  const horizontalVB = LOCKUP_METRICS.horizontal.viewBox;

  const renderMark = (cx: number, cy: number, size: number, keySuffix: string) => {
    const scale = size / LOCKUP_METRICS.mark.width;
    return (
      <g key={keySuffix} transform={`translate(${cx}, ${cy}) scale(${scale})`}>
        {MARK_PETALS.map((d, idx) => (
          <path key={idx} d={d} fill={color} />
        ))}
        <path
          d={MARK_DIAMOND}
          fill={accentDotColor || color}
          fillOpacity={accentDotColor ? 0.55 : 1}
        />
      </g>
    );
  };

  const renderGlyph = (x: number, y: number, w: number, h: number, keySuffix: string) => {
    if (wordmarkLayout === 'lockup') {
      return (
        <svg
          key={keySuffix}
          x={x}
          y={y}
          width={w}
          height={h}
          viewBox={horizontalVB}
          overflow="visible"
        >
          <g
            transform={`translate(${LOCKUP_METRICS.horizontal.markCenter[0]}, ${LOCKUP_METRICS.horizontal.markCenter[1]})`}
          >
            {MARK_PETALS.map((d, idx) => (
              <path key={idx} d={d} fill={color} />
            ))}
            <path d={MARK_DIAMOND} fill={color} />
          </g>
          {WORDMARK_ORDER.map((ch) => (
            <path key={ch} d={WORDMARK_LETTERS[ch]} fill={color} />
          ))}
          <g
            transform={`translate(${LOCKUP_METRICS.horizontal.iDotCenter[0]}, ${LOCKUP_METRICS.horizontal.iDotCenter[1]}) scale(${LOCKUP_METRICS.horizontal.iDotScale})`}
          >
            <path d={MARK_DIAMOND} fill={color} />
          </g>
        </svg>
      );
    }

    return (
      <svg
        key={keySuffix}
        x={x}
        y={y}
        width={w}
        height={h}
        viewBox={wordmarkVB}
        overflow="visible"
      >
        {WORDMARK_ORDER.map((ch) => (
          <path key={ch} d={WORDMARK_LETTERS[ch]} fill={color} />
        ))}
        <g
          transform={`translate(${LOCKUP_METRICS.wordmark.iDotCenter[0]}, ${LOCKUP_METRICS.wordmark.iDotCenter[1]}) scale(${LOCKUP_METRICS.wordmark.iDotScale})`}
        >
          <path d={MARK_DIAMOND} fill={color} />
        </g>
      </svg>
    );
  };

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 h-full w-full ${className}`}
      style={style}
    >
      <defs>
        <pattern
          id={patternId}
          width={tileW}
          height={tileH}
          patternUnits="userSpaceOnUse"
        >
          {tab === 'wordmark' && wordmarkLayout === 'aligned' && renderGlyph(26, 20, 158, 32, 'a0')}
          {tab === 'wordmark' && wordmarkLayout === 'offset' && (
            <>
              {renderGlyph(26, 20, 158, 32, 'o0')}
              {renderGlyph(-79, 94, 158, 32, 'o1')}
              {renderGlyph(131, 94, 158, 32, 'o2')}
            </>
          )}
          {tab === 'wordmark' && wordmarkLayout === 'lockup' && (
            <>
              {renderGlyph(38, 18, 204, 40, 'l0')}
              {renderGlyph(-102, 96, 204, 40, 'l1')}
              {renderGlyph(178, 96, 204, 40, 'l2')}
            </>
          )}
          {tab === 'mark' && markRhythm === 'aligned' && renderMark(markCell / 2, markCell / 2, markSize, 'ma0')}
          {tab === 'mark' && (markRhythm === 'offset' || markRhythm === 'dense') && (
            <>
              {renderMark(markCell * 0.25, markCell * 0.25, markSize, 'mo0')}
              {renderMark(markCell * 0.75, markCell * 0.75, markSize, 'mo1')}
            </>
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};

/* Quiet Floating Trigger Button added onto the untouched original screens */
export interface AuthPreviewTriggerButtonProps {
  language: SupportedLanguage;
  onClick: () => void;
}

export const AuthPreviewTriggerButton: React.FC<AuthPreviewTriggerButtonProps> = ({
  language,
  onClick,
}) => {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  return (
    <button
      type="button"
      data-no-liquid="true"
      onClick={onClick}
      className="fixed top-4 sm:top-5 end-4 sm:end-6 z-[60] inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-[10px] bg-white/85 hover:bg-white text-[#1A1614] border border-[rgba(20,17,15,0.14)] shadow-[0_8px_24px_-12px_rgba(20,17,15,0.22)] backdrop-blur-md text-[12.5px] font-medium leading-none whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14110F]"
    >
      <LayoutGrid size={14} strokeWidth={1.8} aria-hidden="true" className="text-[#B83D18] shrink-0" />
      <span>{isAr ? 'شبكة الصور' : isFr ? 'Grille photos' : 'Photo grid'}</span>
    </button>
  );
};

export interface AuthConceptsPreviewOverlayProps {
  isOpen: boolean;
  initialMode: PreviewAuthMode;
  language: SupportedLanguage;
  onClose: () => void;
}

export const AuthConceptsPreviewOverlay: React.FC<AuthConceptsPreviewOverlayProps> = ({
  isOpen,
  initialMode,
  language,
  onClose,
}) => {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';
  const bodyFont = isAr ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)';

  const [authMode, setAuthMode] = useState<PreviewAuthMode>(initialMode);
  const [activeTab, setActiveTab] = useState<PreviewTabId>('photo');
  const [wordmarkLayout, setWordmarkLayout] = useState<WordmarkLayoutMode>('offset');
  const [markRhythm, setMarkRhythm] = useState<MarkRhythmMode>('offset');
  const [markScale, setMarkScale] = useState<MarkScaleId>('md');
  const [markAccentDot, setMarkAccentDot] = useState(false);
  const [wordmarkToneId, setWordmarkToneId] = useState<WordmarkToneId>('alabaster');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  const [pointer, setPointer] = useState({ px: -400, py: -400 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  useEffect(() => {
    if (isOpen) {
      setAuthMode(initialMode);
      setPreviewNotice(null);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const dockOpen = document.querySelector('.atrium-dock-sheet-shell[data-open="true"]');
        if (!dockOpen) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  if (activeTab === 'approach') {
    return createPortal(
      <RawMaterialsPreview
        initialMode={authMode}
        initialLanguage={language}
        onExit={onClose}
        onSwitchPreviewTab={(tab) => setActiveTab(tab)}
      />,
      document.body
    );
  }

  if (activeTab === 'approach2') {
    return createPortal(
      <NewApproachTwoPreview
        initialMode={authMode}
        initialLanguage={language}
        onExit={onClose}
        onSwitchPreviewTab={(tab) => setActiveTab(tab)}
      />,
      document.body
    );
  }

  if (activeTab === 'approach3') {
    return createPortal(
      <LandingAtlasPreview
        initialMode={authMode}
        initialLanguage={language}
        onExit={onClose}
        onSwitchPreviewTab={(tab) => setActiveTab(tab)}
      />,
      document.body
    );
  }

  const isPhotoTab = activeTab === 'photo';
  const activeTone = isPhotoTab
    ? {
        id: 'alabaster' as WordmarkToneId,
        label: { en: 'Light', fr: 'Clair', ar: 'فاتح' },
        bg: '#FFFFFF',
        ink: '#0D0D0D',
        muted: 'rgba(13, 13, 13, 0.62)',
        wordmark: '#EAEAEA',
        wordmarkHi: '#CFCFCF',
        swatch: '#FFFFFF',
        isDark: false,
        veilRgb: '255, 255, 255',
        inputBg: '#FFFFFF',
        inputBorder: 'rgba(13, 13, 13, 0.14)',
        ctaBg: '#0D0D0D',
        ctaInk: '#FFFFFF',
        dockMist: 'rgba(255, 255, 255, 0.92)',
      }
    : WORDMARK_TONES.find((t) => t.id === wordmarkToneId) ?? WORDMARK_TONES[0];
  const isDarkCanvas = activeTone.isDark;

  const inputBaseClass = isPhotoTab
    ? 'w-full h-[42px] px-3.5 rounded-[10px] border text-[15px] leading-[22px] outline-none bg-white border-[#0D0D0D]/16 focus:border-[#0D0D0D] text-[#0D0D0D] transition-colors duration-150 placeholder:opacity-45'
    : 'w-full h-[46px] px-3.5 rounded-[12px] border text-[14.5px] outline-none backdrop-blur-sm transition-colors duration-150 focus:border-[#B83D18] placeholder:opacity-55';

  const panelClass = isPhotoTab
    ? 'atrium-photo-grid-form onb-pure-white-shell onb-floating-groups relative z-20 w-full max-w-[460px] shrink-0 flex flex-col items-center gap-5 sm:gap-6 px-6 sm:px-8 py-6 lg:p-0 rounded-[20px] lg:rounded-none backdrop-blur-md lg:backdrop-blur-none border border-[rgba(20,17,15,0.10)] lg:border-0 shadow-[0_24px_60px_-24px_rgba(13,13,13,0.22)] lg:shadow-none'
    : 'relative z-20 w-full max-w-[420px] mx-auto shrink-0 flex flex-col gap-5 sm:gap-6 items-center text-center';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReducedMotion) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointer({
      px: e.clientX - rect.left,
      py: e.clientY - rect.top,
    });
  };

  const handlePreviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPreviewNotice(
      isAr
        ? 'وضع المعاينة فقط — اضغط «الأصلي» للمتابعة.'
        : isFr
        ? 'Mode aperçu — cliquez sur Original pour vous connecter.'
        : 'Preview mode — click Original to continue with real sign-in.'
    );
  };

  const formSurfaceStyle: React.CSSProperties = {
    color: activeTone.ink,
    ['--prev-ink' as string]: activeTone.ink,
    ['--prev-muted' as string]: activeTone.muted,
    ['--prev-input-bg' as string]: activeTone.inputBg,
    ['--prev-input-border' as string]: activeTone.inputBorder,
    ['--prev-cta-bg' as string]: activeTone.ctaBg,
    ['--prev-cta-ink' as string]: activeTone.ctaInk,
  };

  return createPortal(
    <div
      ref={containerRef}
      dir={isAr ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'معاينة شبكة الشعار' : isFr ? 'Aperçu Grille du logo' : 'Wordmark grid preview'}
      onPointerMove={handlePointerMove}
      style={{
        backgroundColor: activeTone.bg,
        transition: 'background-color 320ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`fixed inset-0 z-[120] w-screen h-[100dvh] overflow-hidden flex flex-col ${
        isPhotoTab ? 'atrium-photo-grid-dialog' : ''
      }`}
    >
      {/* Let Photo grid mosaic run seamlessly edge-to-edge down past the bottom dock trigger and stay fixed-height except on very short viewports */}
      {isPhotoTab && (
        <style>{`
          .atrium-photo-grid-dialog .atrium-dock-stage {
            padding-bottom: 0 !important;
          }
          .atrium-photo-grid-form.onb-pure-white-shell {
            background: transparent !important;
            display: flex !important;
            flex-direction: column !important;
          }
          @media (max-width: 1023px) {
            .atrium-photo-grid-form.onb-pure-white-shell {
              background: rgba(255, 255, 255, 0.95) !important;
            }
          }
          .atrium-photo-grid-main {
            overflow: hidden;
          }
          @media (max-height: 600px) {
            .atrium-photo-grid-main {
              overflow-y: auto;
              justify-content: flex-start;
              padding-top: 4.5rem;
              padding-bottom: 4.5rem;
            }
          }
        `}</style>
      )}
      {/* Floating top switcher: ONLY Original and Grille du logo */}
      <div className="pointer-events-none fixed inset-x-0 top-3 sm:top-4 z-[140] flex justify-center px-3">
        <div
          className={`pointer-events-auto inline-flex items-center gap-1 p-1 rounded-[12px] border backdrop-blur-xl shadow-[0_12px_32px_-16px_rgba(20,17,15,0.28)] max-w-full overflow-x-auto ${
            isDarkCanvas
              ? 'bg-[#221D1A]/85 border-white/12 text-[#F5F0EA]'
              : 'bg-[#FFFDF9]/88 border-[rgba(42,34,28,0.14)] text-[#1A1614]'
          }`}
          style={{ fontFamily: bodyFont }}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isDarkCanvas
                ? 'text-[#B5AAA0] hover:text-white hover:bg-white/10'
                : 'text-[#665C53] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'الأصلي' : isFr ? 'Original' : 'Original'}
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'photo'}
            onClick={() => setActiveTab('photo')}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
              activeTab === 'photo'
                ? isDarkCanvas
                  ? 'bg-[#FFFFFF] text-[#0D0D0D] shadow-sm'
                  : 'bg-[#0D0D0D] text-[#FFFFFF] shadow-sm'
                : isDarkCanvas
                ? 'text-[#C8BEB5] hover:text-white hover:bg-white/10'
                : 'text-[#5A5149] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'شبكة الصور' : isFr ? 'Grille photos' : 'Photo grid'}
          </button>

          <button
            type="button"
            aria-pressed={false}
            onClick={() => setActiveTab('approach')}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
              isDarkCanvas
                ? 'text-[#C8BEB5] hover:text-white hover:bg-white/10'
                : 'text-[#5A5149] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'المقاربة 1' : isFr ? 'Approche 1' : 'Approach 1'}
          </button>

          <button
            type="button"
            aria-pressed={false}
            onClick={() => setActiveTab('approach2')}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
              isDarkCanvas
                ? 'text-[#C8BEB5] hover:text-white hover:bg-white/10'
                : 'text-[#5A5149] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'المقاربة 2' : isFr ? 'Approche 2' : 'Approach 2'}
          </button>

          <button
            type="button"
            aria-pressed={false}
            onClick={() => setActiveTab('approach3')}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
              isDarkCanvas
                ? 'text-[#C8BEB5] hover:text-white hover:bg-white/10'
                : 'text-[#5A5149] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'المقاربة 3' : isFr ? 'Approche 3' : 'Approach 3'}
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'wordmark'}
            onClick={() => setActiveTab('wordmark')}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
              activeTab === 'wordmark'
                ? isDarkCanvas
                  ? 'bg-[#F5F0EA] text-[#171412] shadow-sm'
                  : 'bg-[#171412] text-[#FAF7F2] shadow-sm'
                : isDarkCanvas
                ? 'text-[#C8BEB5] hover:text-white hover:bg-white/10'
                : 'text-[#5A5149] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'شبكة الشعار' : isFr ? 'Grille du logo' : 'Wordmark grid'}
          </button>

          <button
            type="button"
            aria-pressed={activeTab === 'mark'}
            onClick={() => setActiveTab('mark')}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 ${
              activeTab === 'mark'
                ? isDarkCanvas
                  ? 'bg-[#F5F0EA] text-[#171412] shadow-sm'
                  : 'bg-[#171412] text-[#FAF7F2] shadow-sm'
                : isDarkCanvas
                ? 'text-[#C8BEB5] hover:text-white hover:bg-white/10'
                : 'text-[#5A5149] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            {isAr ? 'الرمز فقط' : isFr ? 'Symbole seul' : 'Form mark grid'}
          </button>

          <span
            aria-hidden="true"
            className={`w-px h-4 shrink-0 mx-0.5 ${isDarkCanvas ? 'bg-white/15' : 'bg-black/10'}`}
          />

          <button
            type="button"
            onClick={() => {
              setAuthMode((m) => (m === 'login' ? 'signup' : 'login'));
              setPreviewNotice(null);
            }}
            className={`px-2.5 py-1.5 rounded-[8px] text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isDarkCanvas
                ? 'text-[#D6CCC3] hover:bg-white/10'
                : 'text-[#5A5149] hover:bg-black/5'
            }`}
          >
            {authMode === 'login'
              ? isAr
                ? 'عرض التسجيل'
                : isFr
                ? 'Vue inscription'
                : 'Show sign up'
              : isAr
              ? 'عرض الدخول'
              : isFr
              ? 'Vue connexion'
              : 'Show sign in'}
          </button>

          <button
            type="button"
            aria-label={isAr ? 'إغلاق المعاينة' : isFr ? 'Quitter l’aperçu' : 'Exit preview'}
            onClick={onClose}
            className={`w-7 h-7 ms-0.5 rounded-[8px] inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              isDarkCanvas
                ? 'text-[#B5AAA0] hover:text-white hover:bg-white/10'
                : 'text-[#665C53] hover:text-[#14110F] hover:bg-black/5'
            }`}
          >
            <X size={14} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Repeating Official Atrium Grid Backdrop (used by Wordmark & Form mark tabs) */}
      {!isPhotoTab && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <WordmarkPatternSvg
            patternId="atrium-wm-base"
            color={activeTone.wordmark}
            tab={activeTab}
            wordmarkLayout={wordmarkLayout}
            markRhythm={markRhythm}
            markScale={markScale}
            accentDotColor={markAccentDot ? '#CF5A2E' : undefined}
          />

          {!isReducedMotion && (
            <WordmarkPatternSvg
              patternId="atrium-wm-hi"
              color={activeTone.wordmarkHi}
              tab={activeTab}
              wordmarkLayout={wordmarkLayout}
              markRhythm={markRhythm}
              markScale={markScale}
              accentDotColor={markAccentDot ? '#CF5A2E' : undefined}
              style={{
                maskImage: `radial-gradient(280px circle at ${pointer.px}px ${pointer.py}px, black 0%, transparent 100%)`,
                WebkitMaskImage: `radial-gradient(280px circle at ${pointer.px}px ${pointer.py}px, black 0%, transparent 100%)`,
              }}
            />
          )}

          {/* Soft center clarity spotlight behind the form */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 390px 330px at 50% 48%, rgba(${activeTone.veilRgb}, 0.96) 0%, rgba(${activeTone.veilRgb}, 0.86) 52%, rgba(${activeTone.veilRgb}, 0.14) 86%, rgba(${activeTone.veilRgb}, 0) 100%)`,
            }}
          />

          {/* Top logo clarity fade */}
          <div
            className="absolute inset-x-0 top-0 h-[150px]"
            style={{
              background: `linear-gradient(to bottom, rgba(${activeTone.veilRgb}, 0.82) 0%, rgba(${activeTone.veilRgb}, 0) 100%)`,
            }}
          />

          {/* Bottom horizon mist framing Découvrez Atrium */}
          <div
            className="absolute inset-x-0 bottom-0 h-[170px]"
            style={{
              background: `linear-gradient(to top, ${activeTone.dockMist} 0%, rgba(${activeTone.veilRgb}, 0) 100%)`,
            }}
          />

          {/* Subtle analog paper grain */}
          <div
            className={`absolute inset-0 ${activeTone.isDark ? 'opacity-[0.04]' : 'opacity-[0.045] mix-blend-multiply'}`}
            style={{ backgroundImage: GRAIN_SVG_URI }}
          />
        </div>
      )}

      {/* Live Content Stage + Real AuthValueDock */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col">
        <AuthValueDock
          language={language}
          primaryCtaLabel={
            authMode === 'login'
              ? isAr
                ? 'إنشاء حساب'
                : isFr
                ? 'S’inscrire'
                : 'Sign up'
              : isAr
              ? 'تسجيل الدخول'
              : isFr
              ? 'Se connecter'
              : 'Sign in'
          }
          onPrimaryCta={() => setAuthMode((m) => (m === 'login' ? 'signup' : 'login'))}
        >
          <main
            className={`relative flex-1 min-h-0 h-full w-full flex flex-col justify-center ${
              isPhotoTab
                ? 'atrium-photo-grid-main items-center lg:items-end px-5 lg:pe-[5vw] xl:pe-[7vw] pt-14 pb-12 sm:pt-16 sm:pb-14'
                : 'items-center px-5 pt-20 sm:pt-24 pb-20 overflow-y-auto'
            }`}
          >
            {/* Moving tilted photo grid ending naturally with whole uncut cards on the left side */}
            {isPhotoTab && (
              <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="hidden lg:block absolute inset-0">
                  <MosaicBackdrop
                    language={language}
                    tiltAngleDeg={17}
                    isDark={false}
                    clearCenterFog
                    variant="leftEdge"
                  />
                </div>
                <div className="lg:hidden absolute inset-0">
                  <MosaicBackdrop
                    language={language}
                    tiltAngleDeg={12}
                    isDark={false}
                    clearCenterFog
                    variant="full"
                  />
                </div>
              </div>
            )}

            {/* Centered Brand Lockup (outside panel on wordmark/mark tabs) */}
            {!isPhotoTab && (
              <div className="relative z-20 mb-7 sm:mb-8 shrink-0 flex items-center justify-center">
                <a
                  href={LANDING_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center transition-opacity hover:opacity-80"
                >
                  {isDarkCanvas ? (
                    <OfficialAtriumLockup height={40} inkColor="#F7F3EE" accentColor="#E26438" />
                  ) : (
                    <AtriumInteractiveLogo height={42} />
                  )}
                </a>
              </div>
            )}

            {/* Auth Form Container */}
            {isPhotoTab ? (
              <div
                style={
                  {
                    '--cascade-base': '20ms',
                    fontFamily: bodyFont,
                  } as React.CSSProperties
                }
                className={panelClass}
              >
                {/* Brand Lockup matching original onboarding / login */}
                <div className="flex items-center justify-center shrink-0">
                  <a
                    href={LANDING_PAGE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      isAr
                        ? 'الانتقال إلى موقع أتريوم'
                        : isFr
                        ? 'Aller sur le site Atrium'
                        : 'Go to Atrium website'
                    }
                    className="inline-flex items-center justify-center rounded-[10px] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--onb-ink)]"
                  >
                    <AtriumInteractiveLogo height={40} />
                  </a>
                </div>

                {/* Centered Title matching .onboarding-auth-title */}
                <div className="w-full flex flex-col items-center text-center">
                  <h1 className="onboarding-auth-title text-[var(--onb-ink)]">
                    {authMode === 'login'
                      ? isAr
                        ? 'تسجيل الدخول إلى أتريوم'
                        : isFr
                        ? 'Connexion à Atrium'
                        : 'Sign in to Atrium'
                      : isAr
                      ? 'أنشئ حساب أتريوم'
                      : isFr
                      ? 'Créez votre compte Atrium'
                      : 'Create your Atrium account'}
                  </h1>
                </div>

                {/* Monochrome Google SSO & Referral buttons matching original geometry */}
                <div className="flex flex-col gap-3 w-full">
                  <button
                    type="button"
                    data-ob-btn="google"
                    onClick={() =>
                      setPreviewNotice(
                        isAr
                          ? 'تمت تجربة زر Google في وضع المعاينة.'
                          : isFr
                          ? 'Aperçu — connexion Google inactive ici.'
                          : 'Preview mode — Google sign-in runs on Original.'
                      )
                    }
                    className="w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] tracking-[-0.01em] font-medium text-[var(--onb-ink)] flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0 text-[var(--onb-ink)]" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>
                      {authMode === 'login'
                        ? t('login_with_google', language)
                        : isAr
                        ? 'المتابعة باستخدام Google'
                        : isFr
                        ? 'Continuer avec Google'
                        : 'Continue with Google'}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-ob-btn="referral"
                    onClick={() =>
                      setPreviewNotice(
                        isAr
                          ? 'معاينة — إدخال رمز الدعوة متاح في النسخة الأصلية.'
                          : isFr
                          ? 'Aperçu — le code parrainage s’ouvre dans Original.'
                          : 'Preview mode — referral modal opens on Original.'
                      )
                    }
                    className="w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] tracking-[-0.01em] font-medium text-[var(--onb-ink)] flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Gift size={16} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
                    <span>
                      {isAr
                        ? 'هل لديك رمز دعوة؟'
                        : isFr
                        ? 'Code de parrainage ?'
                        : 'Have a referral code?'}
                    </span>
                  </button>
                </div>

                {/* Grouped Inset Form Rows matching LoginScreen & PowerOnboardingScreen Step 0 */}
                <form onSubmit={handlePreviewSubmit} className="w-full flex flex-col gap-4 sm:gap-5">
                  <OnbRowGroup>
                    {authMode === 'signup' && (
                      <OnbFormRow
                        htmlFor="prev-photo-fullname"
                        label={isAr ? 'الاسم واللقب' : isFr ? 'Nom complet' : 'Full Name'}
                      >
                        <input
                          id="prev-photo-fullname"
                          name="fullName"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={isAr ? 'الاسم الكامل' : isFr ? 'Votre nom' : 'Your name'}
                          className="onb-form-input"
                        />
                      </OnbFormRow>
                    )}

                    <OnbFormRow
                      htmlFor="prev-photo-email"
                      label={isAr ? 'البريد الإلكتروني' : isFr ? 'E-mail' : 'Work Email'}
                    >
                      <input
                        id="prev-photo-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="onb-form-input"
                      />
                    </OnbFormRow>

                    <OnbFormRow
                      htmlFor="prev-photo-password"
                      label={isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                      divider={false}
                    >
                      <input
                        id="prev-photo-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="onb-form-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword
                            ? isAr
                              ? 'إخفاء كلمة المرور'
                              : isFr
                              ? 'Masquer le mot de passe'
                              : 'Hide password'
                            : isAr
                            ? 'إظهار كلمة المرور'
                            : isFr
                            ? 'Afficher le mot de passe'
                            : 'Show password'
                        }
                        className="shrink-0 ms-2 w-7 h-7 rounded-[6px] inline-flex items-center justify-center text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff size={16} strokeWidth={1.6} aria-hidden="true" />
                        ) : (
                          <Eye size={16} strokeWidth={1.6} aria-hidden="true" />
                        )}
                      </button>
                    </OnbFormRow>
                  </OnbRowGroup>

                  {authMode === 'login' ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-[14px] leading-[20px] font-normal text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors">
                          <input
                            type="checkbox"
                            checked={rememberDevice}
                            onChange={(e) => setRememberDevice(e.target.checked)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`onb-checkbox ${rememberDevice ? 'is-checked' : ''}`}
                          >
                            {rememberDevice && <Check size={11} strokeWidth={2.75} />}
                          </span>
                          <span>
                            {isAr ? 'إبقائي متصلاً' : isFr ? 'Rester connecté' : 'Keep me signed in'}
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() =>
                            setPreviewNotice(
                              isAr
                                ? 'وضع المعاينة — إعادة التعيين في النسخة الأصلية.'
                                : isFr
                                ? 'Aperçu — réinitialisation disponible dans Original.'
                                : 'Preview mode — password reset opens on Original.'
                            )
                          }
                          className="text-[14px] leading-[20px] font-medium text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors cursor-pointer bg-transparent border-0"
                        >
                          {isAr ? 'نسيت كلمة المرور؟' : isFr ? 'Mot de passe oublié ?' : 'Forgot password?'}
                        </button>
                      </div>

                      <button type="submit" className="onb-btn-primary w-full h-[48px]">
                        <span>
                          {isAr ? 'دخول إلى مساحة العمل' : isFr ? 'Se connecter' : 'Sign In'}
                        </span>
                        <ArrowRight
                          size={15}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className={isAr ? 'rotate-180' : ''}
                        />
                      </button>

                      {/* Centered footer link directly under Se connecter */}
                      <div className="pt-1 flex flex-col items-center w-full">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('signup');
                            setPreviewNotice(null);
                          }}
                          className="text-[14px] leading-[20px] font-medium text-[var(--onb-ink)] hover:underline transition-colors cursor-pointer bg-transparent border-0 shrink-0"
                        >
                          {isAr ? 'إنشاء مساحة عمل' : isFr ? 'Créer un espace' : 'Create a workspace'}
                        </button>
                      </div>
                    </>
                  ) : (
                    /* Inline bottom nav matching PowerOnboardingScreen Step 0 */
                    <div className="pt-2 flex items-center justify-between gap-4 shrink-0 w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setPreviewNotice(null);
                        }}
                        className="text-[14px] leading-[20px] font-medium text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors cursor-pointer bg-transparent border-0 text-start whitespace-nowrap"
                      >
                        {isAr
                          ? 'لديك حساب بالفعل؟ تسجيل الدخول'
                          : isFr
                          ? 'Déjà un compte ? Se connecter'
                          : 'Already have an account? Sign in'}
                      </button>

                      <LiquidButton
                        key="prev-photo-continue-btn"
                        id="prev-photo-continue-btn"
                        kind="continue"
                        tone="ink"
                        size={40}
                        onPress={() => {
                          setPreviewNotice(
                            isAr
                              ? 'وضع المعاينة فقط — اضغط «الأصلي» للمتابعة.'
                              : isFr
                              ? 'Mode aperçu — cliquez sur Original pour continuer.'
                              : 'Preview mode — click Original to continue signup.'
                          );
                          return true;
                        }}
                        labels={{
                          idle: isAr ? 'متابعة' : isFr ? 'Continuer' : 'Continue',
                          busy: isAr ? 'متابعة' : isFr ? 'Continuer' : 'Continue',
                          done: isAr ? 'متابعة' : isFr ? 'Continuer' : 'Continue',
                          error: isAr ? 'متابعة' : isFr ? 'Continuer' : 'Continue',
                        }}
                        aria-label={isAr ? 'متابعة' : isFr ? 'Continuer' : 'Continue'}
                        className="shrink-0"
                      />
                    </div>
                  )}

                  {previewNotice && (
                    <p
                      role="status"
                      style={{ fontFamily: bodyFont }}
                      className="text-[12.5px] leading-[1.4] text-[#9E2610] text-center"
                    >
                      {previewNotice}
                    </p>
                  )}
                </form>
              </div>
            ) : (
              <div style={formSurfaceStyle} className={panelClass}>
                <div className="flex flex-col gap-1.5 items-center">
                  <h1
                    style={{
                      fontFamily: displayFont,
                      color: 'var(--prev-ink)',
                      letterSpacing: isAr ? 0 : '-0.025em',
                      lineHeight: isAr ? 1.32 : 1.16,
                      textWrap: 'balance',
                    }}
                    className="text-[30px] sm:text-[36px] leading-[1.12] font-bold"
                  >
                    {authMode === 'login'
                      ? isAr
                        ? 'تسجيل الدخول إلى أتريوم'
                        : isFr
                        ? 'Connexion à Atrium'
                        : 'Sign in to Atrium'
                      : isAr
                      ? 'إنشاء مساحة أتريوم'
                      : isFr
                      ? 'Rejoindre Atrium'
                      : 'Start with Atrium'}
                  </h1>
                  <p
                    style={{ fontFamily: bodyFont, color: 'var(--prev-muted)' }}
                    className="text-[14px] max-w-[36ch] leading-[1.45]"
                  >
                    {authMode === 'login'
                      ? isAr
                        ? 'استعد عملياتك وفروعك في مساحة هادئة.'
                        : isFr
                        ? 'Retrouvez vos équipes et vos opérations au calme.'
                        : 'Return to your teams, journals, and daily flow.'
                      : isAr
                      ? 'تهيئة سريعة لمساحة عملك خلال دقائق.'
                      : isFr
                      ? 'Configurez votre espace de travail en quelques minutes.'
                      : 'Set up your workspace in a few calm minutes.'}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewNotice(
                        isAr
                          ? 'تمت تجربة زر Google في وضع المعاينة.'
                          : isFr
                          ? 'Aperçu — connexion Google inactive ici.'
                          : 'Preview mode — Google sign-in runs on Original.'
                      )
                    }
                    style={{
                      backgroundColor: 'var(--prev-input-bg)',
                      borderColor: 'var(--prev-input-border)',
                      color: 'var(--prev-ink)',
                      fontFamily: bodyFont,
                    }}
                    className="w-full h-[46px] px-5 rounded-[12px] border text-[15px] leading-[22px] tracking-[-0.01em] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer backdrop-blur-sm transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[rgba(56,50,45,0.28)] active:scale-[0.99] shadow-[0_6px_18px_-14px_rgba(56,50,45,0.26)]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>
                      {isAr
                        ? 'المتابعة بحساب Google'
                        : isFr
                        ? 'Continuer avec Google'
                        : 'Continue with Google'}
                    </span>
                  </button>

                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewNotice(
                          isAr
                            ? 'معاينة — إدخال رمز الدعوة متاح في النسخة الأصلية.'
                            : isFr
                            ? 'Aperçu — le code parrainage s’ouvre dans Original.'
                            : 'Preview mode — referral modal opens on Original.'
                        )
                      }
                      style={{
                        backgroundColor: 'var(--prev-input-bg)',
                        borderColor: 'var(--prev-input-border)',
                        color: 'var(--prev-ink)',
                        fontFamily: bodyFont,
                      }}
                      className="w-full h-[46px] px-5 rounded-[12px] border text-[15px] leading-[22px] tracking-[-0.01em] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer backdrop-blur-sm transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[rgba(56,50,45,0.28)] active:scale-[0.99] shadow-[0_6px_18px_-14px_rgba(56,50,45,0.22)]"
                    >
                      <Gift size={15} strokeWidth={1.8} aria-hidden="true" />
                      <span>
                        {isAr
                          ? 'هل لديك رمز دعوة؟'
                          : isFr
                          ? 'Code de parrainage ?'
                          : 'Have a referral code?'}
                      </span>
                    </button>
                  )}
                </div>

                <div className="w-full flex items-center gap-3">
                  <span
                    className="h-px flex-1"
                    style={{
                      backgroundColor: isDarkCanvas
                        ? 'rgba(255,245,235,0.12)'
                        : 'rgba(56,50,45,0.12)',
                    }}
                  />
                  <span
                    style={{ fontFamily: bodyFont, color: 'var(--prev-muted)' }}
                    className="text-[12px] tracking-[0.02em]"
                  >
                    {isAr ? 'أو بالبريد الإلكتروني' : isFr ? 'ou par e-mail' : 'or with email'}
                  </span>
                  <span
                    className="h-px flex-1"
                    style={{
                      backgroundColor: isDarkCanvas
                        ? 'rgba(255,245,235,0.12)'
                        : 'rgba(56,50,45,0.12)',
                    }}
                  />
                </div>

                <form onSubmit={handlePreviewSubmit} className="w-full flex flex-col gap-3 text-start">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="prev-email-wordmark"
                      style={{
                        fontFamily: bodyFont,
                        color: 'var(--prev-muted)',
                      }}
                      className="text-[13.5px] leading-[19px] font-medium"
                    >
                      {isAr ? 'البريد الإلكتروني' : isFr ? 'E-mail' : 'Work Email'}
                    </label>
                    <input
                      id="prev-email-wordmark"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      style={{
                        backgroundColor: 'var(--prev-input-bg)',
                        borderColor: 'var(--prev-input-border)',
                        color: 'var(--prev-ink)',
                        fontFamily: bodyFont,
                      }}
                      className={inputBaseClass}
                    />
                  </div>

                  {authMode === 'login' && (
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="prev-pass-wordmark"
                        style={{
                          fontFamily: bodyFont,
                          color: 'var(--prev-muted)',
                        }}
                        className="text-[13.5px] leading-[19px] font-medium"
                      >
                        {isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                      </label>
                      <div className="relative">
                        <input
                          id="prev-pass-wordmark"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          style={{
                            backgroundColor: 'var(--prev-input-bg)',
                            borderColor: 'var(--prev-input-border)',
                            color: 'var(--prev-ink)',
                            fontFamily: bodyFont,
                          }}
                          className={`${inputBaseClass} pe-11`}
                        />
                        <button
                          type="button"
                          aria-label={
                            showPassword
                              ? isAr
                                ? 'إخفاء كلمة المرور'
                                : isFr
                                ? 'Masquer le mot de passe'
                                : 'Hide password'
                              : isAr
                              ? 'إظهار كلمة المرور'
                              : isFr
                              ? 'Afficher le mot de passe'
                              : 'Show password'
                          }
                          onClick={() => setShowPassword((v) => !v)}
                          style={{ color: 'var(--prev-muted)' }}
                          className="absolute inset-y-0 end-0 w-10 inline-flex items-center justify-center cursor-pointer hover:opacity-100 opacity-75"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    style={{
                      backgroundColor: 'var(--prev-cta-bg)',
                      color: 'var(--prev-cta-ink)',
                      fontFamily: bodyFont,
                    }}
                    className="group mt-1 w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-92 active:scale-[0.99] shadow-[0_12px_28px_-14px_rgba(32,25,20,0.45)]"
                  >
                    <span>
                      {authMode === 'login'
                        ? isAr
                          ? 'دخول إلى مساحة العمل'
                          : isFr
                          ? 'Se connecter'
                          : 'Sign In'
                        : isAr
                        ? 'متابعة'
                        : isFr
                        ? 'Continuer'
                        : 'Continue'}
                    </span>
                    <ArrowRight
                      size={15}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:translate-x-[2px] rtl:rotate-180 rtl:group-hover:-translate-x-[2px]"
                    />
                  </button>

                  {previewNotice && (
                    <p
                      role="status"
                      style={{
                        fontFamily: bodyFont,
                        color: isDarkCanvas ? '#F3B49B' : '#9B3514',
                      }}
                      className="text-[12.5px] leading-[1.4] pt-0.5 text-center"
                    >
                      {previewNotice}
                    </p>
                  )}
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((m) => (m === 'login' ? 'signup' : 'login'));
                    setPreviewNotice(null);
                  }}
                  style={{ fontFamily: bodyFont, color: 'var(--prev-muted)' }}
                  className="mx-auto text-[14px] leading-[20px] cursor-pointer bg-transparent border-0 transition-colors hover:opacity-100"
                >
                  {authMode === 'login' ? (
                    <>
                      {isAr
                        ? 'جديد على أتريوم؟ '
                        : isFr
                        ? 'Nouveau sur Atrium ? '
                        : 'New to Atrium? '}
                      <span
                        style={{ color: 'var(--prev-ink)' }}
                        className="font-semibold underline underline-offset-4"
                      >
                        {isAr ? 'إنشاء حساب' : isFr ? 'Créer un compte' : 'Create account'}
                      </span>
                    </>
                  ) : (
                    <>
                      {isAr
                        ? 'لديك حساب بالفعل؟ '
                        : isFr
                        ? 'Déjà inscrit ? '
                        : 'Already have an account? '}
                      <span
                        style={{ color: 'var(--prev-ink)' }}
                        className="font-semibold underline underline-offset-4"
                      >
                        {isAr ? 'تسجيل الدخول' : isFr ? 'Se connecter' : 'Sign in'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Live Grid Controls (Wordmark & Form Mark tabs only — no bottom container on Photo grid) */}
            {!isPhotoTab && (
              <div
                className={`relative z-20 mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-2.5 px-3 py-1.5 rounded-[12px] border backdrop-blur-md max-w-full ${
                  isDarkCanvas
                    ? 'bg-[#181817]/88 border-white/14 text-[#E5DCD3]'
                    : 'bg-white/92 border-[#0D0D0D]/12 text-[#3E3A36]'
                }`}
                style={{ fontFamily: bodyFont }}
              >
                {activeTab === 'wordmark' ? (
                  <div className="inline-flex flex-wrap items-center justify-center gap-1">
                    {(
                      [
                        { id: 'aligned', en: 'Aligned', fr: 'Alignée', ar: 'منتظمة' },
                        { id: 'offset', en: 'Offset', fr: 'Décalée', ar: 'متبادلة' },
                        { id: 'lockup', en: 'Mark + Word', fr: 'Icône + Nom', ar: 'رمز + اسم' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={wordmarkLayout === m.id}
                        onClick={() => setWordmarkLayout(m.id)}
                        className={`px-2.5 py-1 rounded-[7px] text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          wordmarkLayout === m.id
                            ? isDarkCanvas
                              ? 'bg-[#F6F2EC] text-[#171412]'
                              : 'bg-[#171412] text-white'
                            : isDarkCanvas
                            ? 'hover:bg-white/10 text-[#BDB2A7]'
                            : 'hover:bg-black/5 text-[#5D534A]'
                        }`}
                      >
                        {isAr ? m.ar : isFr ? m.fr : m.en}
                      </button>
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="inline-flex items-center gap-1">
                      {(
                        [
                          { id: 'aligned', en: 'Aligned', fr: 'Alignée', ar: 'منتظمة' },
                          { id: 'offset', en: 'Offset', fr: 'Décalée', ar: 'متبادلة' },
                          { id: 'dense', en: 'Compact', fr: 'Compacte', ar: 'متقاربة' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-pressed={markRhythm === m.id}
                          onClick={() => setMarkRhythm(m.id)}
                          className={`px-2.5 py-1 rounded-[7px] text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                            markRhythm === m.id
                              ? isDarkCanvas
                                ? 'bg-[#F6F2EC] text-[#171412]'
                                : 'bg-[#171412] text-white'
                              : isDarkCanvas
                              ? 'hover:bg-white/10 text-[#BDB2A7]'
                              : 'hover:bg-black/5 text-[#5D534A]'
                          }`}
                        >
                          {isAr ? m.ar : isFr ? m.fr : m.en}
                        </button>
                      ))}
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-px h-4 ${isDarkCanvas ? 'bg-white/15' : 'bg-black/10'}`}
                    />

                    <div className="inline-flex items-center gap-1">
                      {(
                        [
                          { id: 'sm', label: 'S' },
                          { id: 'md', label: 'M' },
                          { id: 'lg', label: 'L' },
                        ] as const
                      ).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={markScale === s.id}
                          onClick={() => setMarkScale(s.id)}
                          className={`w-6 h-6 rounded-[6px] text-[11px] font-semibold cursor-pointer transition-colors ${
                            markScale === s.id
                              ? isDarkCanvas
                                ? 'bg-[#F6F2EC] text-[#171412]'
                                : 'bg-[#171412] text-white'
                              : isDarkCanvas
                              ? 'hover:bg-white/10 text-[#BDB2A7]'
                              : 'hover:bg-black/5 text-[#5D534A]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-px h-4 ${isDarkCanvas ? 'bg-white/15' : 'bg-black/10'}`}
                    />

                    <button
                      type="button"
                      aria-pressed={markAccentDot}
                      onClick={() => setMarkAccentDot((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        markAccentDot
                          ? isDarkCanvas
                            ? 'bg-[#CF5A2E]/25 text-[#FFD5C4]'
                            : 'bg-[#CF5A2E]/12 text-[#A63D19]'
                          : isDarkCanvas
                          ? 'hover:bg-white/10 text-[#BDB2A7]'
                          : 'hover:bg-black/5 text-[#5D534A]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rotate-45 rounded-[1px] shrink-0"
                        style={{ backgroundColor: markAccentDot ? '#CF5A2E' : 'currentColor', opacity: markAccentDot ? 0.9 : 0.45 }}
                      />
                      <span>{isAr ? 'نقطة برتقالية' : isFr ? 'Point orange' : 'Orange dot'}</span>
                    </button>
                  </>
                )}

                <span
                  aria-hidden="true"
                  className={`w-px h-4 ${isDarkCanvas ? 'bg-white/15' : 'bg-black/10'}`}
                />

                <div className="inline-flex items-center gap-1.5">
                  {WORDMARK_TONES.map((tone) => {
                    const active = wordmarkToneId === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        title={tone.label[language]}
                        aria-label={tone.label[language]}
                        aria-pressed={active}
                        onClick={() => setWordmarkToneId(tone.id)}
                        style={{ backgroundColor: tone.swatch }}
                        className={`w-5 h-5 rounded-full cursor-pointer transition-transform duration-150 ${
                          active
                            ? isDarkCanvas
                              ? 'scale-110 ring-2 ring-[#F6F2EC] ring-offset-2 ring-offset-[#1B1715]'
                              : 'scale-110 ring-2 ring-[#171412] ring-offset-2 ring-offset-white'
                            : 'ring-1 ring-black/15 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </main>
        </AuthValueDock>
      </div>

      {/* Light ink override for bare Découvrez Atrium trigger on dark Espresso preset */}
      {isDarkCanvas && (
        <style>{`
          [aria-label="${isAr ? 'معاينة شبكة الشعار' : isFr ? 'Aperçu Grille du logo' : 'Wordmark grid preview'}"] .atrium-dock-trigger span {
            color: #EAE3DB !important;
          }
          [aria-label="${isAr ? 'معاينة شبكة الشعار' : isFr ? 'Aperçu Grille du logo' : 'Wordmark grid preview'}"] .atrium-dock-trigger svg {
            color: #D6CCC3 !important;
          }
          [aria-label="${isAr ? 'معاينة شبكة الشعار' : isFr ? 'Aperçu Grille du logo' : 'Wordmark grid preview'}"] .atrium-dock-hide-btn {
            color: #D6CCC3 !important;
          }
        `}</style>
      )}
    </div>,
    document.body
  );
};
