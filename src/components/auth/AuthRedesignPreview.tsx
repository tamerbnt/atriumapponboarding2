import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Gift } from 'lucide-react';
import { AtriumLogo } from '@/atrium/core';
import type { BusinessCategory, SupportedLanguage } from '../../types/index';
import { t } from '../../utils/i18n';
import { AtriumBrandMark } from '../modals/DesktopUpgradeModal';
import { OnbFormRow, OnbNoticeRow, OnbRowGroup } from './OnboardingRowSystem';
import { AuthChapterAnimation } from './AuthChapterAnimations';

export interface AuthRedesignPreviewProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  initialLanguage: SupportedLanguage;
  onClose: () => void;
}

type ChapterId = 'atrium' | 'clarity' | 'teamwork' | 'structure' | 'serenity' | 'trades' | 'create';

interface ChapterSpec {
  id: ChapterId;
  label: { en: string; fr: string; ar: string };
  bg: string;
  ink: string;
  hairline: string;
  isDark: boolean;
  dotColor: string;
}

const CHAPTERS: ReadonlyArray<ChapterSpec> = [
  {
    id: 'atrium',
    label: { en: 'Atrium', fr: 'Atrium', ar: 'أتريوم' },
    bg: '#FFFFFF',
    ink: '#0D0B09',
    hairline: 'rgba(13, 11, 9, 0.07)',
    isDark: false,
    dotColor: '#C9461F',
  },
  {
    id: 'clarity',
    label: { en: 'Clarity', fr: 'Clarté', ar: 'وضوح' },
    bg: '#EAE3DB',
    ink: '#0D0B09',
    hairline: 'rgba(13, 11, 9, 0.08)',
    isDark: false,
    dotColor: '#C9461F',
  },
  {
    id: 'teamwork',
    label: { en: 'Teamwork', fr: 'Équipe', ar: 'عمل جماعي' },
    bg: '#E2DFDB',
    ink: '#0D0B09',
    hairline: 'rgba(13, 11, 9, 0.08)',
    isDark: false,
    dotColor: '#C9461F',
  },
  {
    id: 'structure',
    label: { en: 'Structure', fr: 'Structure', ar: 'تنظيم' },
    bg: '#D6CFC6',
    ink: '#0D0B09',
    hairline: 'rgba(13, 11, 9, 0.09)',
    isDark: false,
    dotColor: '#C9461F',
  },
  {
    id: 'serenity',
    label: { en: 'Serenity', fr: 'Sérénité', ar: 'طمأنينة' },
    bg: '#1F1C19',
    ink: '#FFFFFF',
    hairline: 'rgba(255, 255, 255, 0.1)',
    isDark: true,
    dotColor: '#F2793F',
  },
  {
    id: 'trades',
    label: { en: 'Trades', fr: 'Métiers', ar: 'القطاعات' },
    bg: '#0C0B0A',
    ink: '#FFFFFF',
    hairline: 'rgba(255, 255, 255, 0.1)',
    isDark: true,
    dotColor: '#F2793F',
  },
  {
    id: 'create',
    label: { en: 'Included', fr: 'Inclus', ar: 'المشمول' },
    bg: '#B83D18',
    ink: '#FFFFFF',
    hairline: 'rgba(255, 255, 255, 0.16)',
    isDark: true,
    dotColor: '#FFFFFF',
  },
];

export const AuthRedesignPreview: React.FC<AuthRedesignPreviewProps> = ({
  isOpen,
  initialMode = 'login',
  initialLanguage,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const lang = initialLanguage;
  const isAr = lang === 'ar';
  const isFr = lang === 'fr';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [activeChapter, setActiveChapter] = useState<ChapterId>('atrium');
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);

  // Original Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);

  // Original Sign-Up (Step 0) state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Forgot Password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  // Referral inline toggle
  const [showReferralInput, setShowReferralInput] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [appliedReferral, setAppliedReferral] = useState<string | null>(null);

  // Selected trade + inline status notice
  const [selectedTrade, setSelectedTrade] = useState<BusinessCategory>('pos_inventory');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const currentChapter = useMemo(
    () => CHAPTERS.find((c) => c.id === activeChapter) || CHAPTERS[0],
    [activeChapter]
  );

  if (!isOpen) return null;

  const isAtriumHome = activeChapter === 'atrium';
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';
  const bodyFont = isAr ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)';
  const railSpring = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 340, damping: 32, mass: 0.9 };

  const openAuthOnAtrium = (mode: 'login' | 'signup' | 'forgot') => {
    setNotice(null);
    setResetSuccess(false);
    setShowReferralInput(false);
    setAuthMode(mode);
    setActiveChapter('atrium');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Atrium"
      data-auth-font-scope="true"
      data-pal="default"
      data-theme="light"
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        backgroundColor: '#F3EDE7',
        fontFamily: bodyFont,
      }}
      className="fixed inset-0 z-[9990] w-full h-[100dvh] p-3 overflow-y-auto lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-[204px_minmax(0,1fr)] gap-3 text-[#0D0B09]"
    >
      {/* ═══ ZONE 1: LEFT RAIL (Atrium stays fixed height; chapter boxes get taller when active) ═══ */}
      <aside className="hidden lg:flex flex-col gap-2.5 min-h-0 h-full">
        {CHAPTERS.map((ch) => {
          const isActive = ch.id === activeChapter;
          const isAtrium = ch.id === 'atrium';

          if (isAtrium) {
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => openAuthOnAtrium(authMode === 'forgot' ? 'login' : authMode)}
                style={{
                  backgroundColor: ch.bg,
                  color: ch.ink,
                  borderColor: ch.hairline,
                  height: '74px',
                  flexShrink: 0,
                  flexGrow: 0,
                }}
                className="relative w-full border rounded-[18px] px-4 flex items-center justify-center overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2 transition-opacity hover:opacity-90"
              >
                <AtriumLogo variant="horizontal" tone="on-white" height={26} />
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: ch.dotColor }}
                    className="absolute top-3 end-3 w-2 h-2 rounded-full"
                  />
                )}
              </button>
            );
          }

          return (
            <motion.button
              key={ch.id}
              type="button"
              layout
              transition={railSpring}
              onClick={() => setActiveChapter(ch.id)}
              style={{
                backgroundColor: ch.bg,
                color: ch.ink,
                borderColor: ch.hairline,
                flexGrow: isAtriumHome ? 1 : isActive ? 1 : 0,
                flexBasis: isAtriumHome ? '0px' : isActive ? '0px' : '58px',
                minHeight: isAtriumHome ? '58px' : isActive ? '168px' : '58px',
                borderRadius: isActive ? '24px' : '18px',
              }}
              className={`relative w-full border px-4 py-3.5 flex flex-col text-start overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2 ${
                isActive ? 'justify-between' : 'justify-center'
              }`}
            >
              {isActive && (
                <div className="flex items-center justify-end w-full">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: ch.dotColor }}
                    className="w-2 h-2 rounded-full shrink-0"
                  />
                </div>
              )}

              <span
                style={{
                  fontFamily: isActive ? displayFont : bodyFont,
                  letterSpacing: isAr ? 0 : isActive ? '-0.02em' : '-0.01em',
                }}
                className={`${
                  isActive ? 'text-[21px] font-bold' : 'text-[15.5px] font-semibold'
                } leading-[1.15] truncate`}
              >
                {ch.label[lang]}
              </span>
            </motion.button>
          );
        })}
      </aside>

      {/* Mobile Compact Chapter Strip */}
      <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0 order-2">
        {CHAPTERS.map((ch) => {
          const isActive = ch.id === activeChapter;
          const isAtrium = ch.id === 'atrium';
          return (
            <button
              key={`m-${ch.id}`}
              type="button"
              onClick={() =>
                isAtrium ? openAuthOnAtrium(authMode === 'forgot' ? 'login' : authMode) : setActiveChapter(ch.id)
              }
              style={{
                backgroundColor: ch.bg,
                color: ch.ink,
                borderColor: ch.hairline,
              }}
              className={`h-10 px-4 rounded-[14px] border text-[13.5px] whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                isActive ? 'font-bold' : 'font-medium'
              }`}
            >
              {isAtrium ? (
                <AtriumLogo variant="horizontal" tone="on-white" height={18} />
              ) : (
                <span>{ch.label[lang]}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ═══ RIGHT AREA: Either Full Original Auth (Atrium) OR Top Auth Bar + Chapter Breakdown ═══ */}
      <div className="order-1 lg:order-2 flex-1 min-w-0 min-h-0 h-full flex flex-col gap-2.5">
        {isAtriumHome ? (
          /* FULL RIGHT AREA: Exact Original Login / Sign-Up / Forgot Password */
          <section
            style={
              {
                '--onb-canvas': '#FFFFFF',
                backgroundColor: '#FFFFFF',
                borderColor: 'rgba(13, 11, 9, 0.07)',
              } as React.CSSProperties
            }
            className="onboarding-backdrop--light onb-pure-white-shell relative w-full h-full min-h-[540px] lg:min-h-0 rounded-[28px] border overflow-y-auto !flex !flex-col p-6 sm:p-10"
          >
            {/* Mobile Brand Anchor (Desktop logo is fixed in the left Atrium box; zero X button) */}
            <div className="flex lg:hidden items-center justify-center shrink-0 w-full">
              <AtriumLogo variant="horizontal" tone="on-white" height={28} />
            </div>

            {/* Centered Original Auth Card */}
            <div className="w-full max-w-[460px] mx-auto my-auto flex flex-col justify-center gap-8 py-4">
              <AnimatePresence mode="wait" initial={false}>
                {/* ─── ORIGINAL LOGIN SCREEN ─── */}
                {authMode === 'login' && (
                  <motion.div
                    key="orig-login"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                    className="w-full flex flex-col justify-center gap-8"
                  >
                    <div className="flex flex-col items-center text-center">
                      <h1 className="onboarding-auth-title text-[var(--onb-ink)]">
                        {isAr
                          ? 'تسجيل الدخول إلى أتريوم'
                          : isFr
                          ? 'Connexion à Atrium'
                          : 'Sign in to Atrium'}
                      </h1>
                    </div>

                    <div className="flex flex-col gap-3 w-full">
                      <button
                        type="button"
                        data-ob-btn="google"
                        onClick={() =>
                          setNotice(
                            isAr
                              ? 'دخول Google جاهز (معاينة).'
                              : isFr
                              ? 'Connexion Google prête (aperçu).'
                              : 'Google Sign-In ready (preview).'
                          )
                        }
                        className="w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] tracking-[-0.01em] font-medium text-[var(--onb-ink)] flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        <MonochromeGoogleGlyph />
                        <span>{t('login_with_google', lang)}</span>
                      </button>

                      <button
                        type="button"
                        data-ob-btn="referral"
                        onClick={() => setShowReferralInput((v) => !v)}
                        className="w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] tracking-[-0.01em] font-medium text-[var(--onb-ink)] flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        {appliedReferral ? (
                          <Check size={16} strokeWidth={2.1} className="shrink-0" aria-hidden="true" />
                        ) : (
                          <Gift size={16} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {appliedReferral
                            ? isAr
                              ? `تم تطبيق رمز الدعوة (${appliedReferral})`
                              : isFr
                              ? `Code appliqué (${appliedReferral})`
                              : `Referral applied (${appliedReferral})`
                            : isAr
                            ? 'هل لديك رمز دعوة؟'
                            : isFr
                            ? 'Code de parrainage ?'
                            : 'Have a referral code?'}
                        </span>
                      </button>

                      {showReferralInput && (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={referralCode}
                            onChange={(e) => setReferralCode(e.target.value)}
                            placeholder="ATRIUM-2026"
                            className="flex-1 h-[42px] px-3.5 rounded-[12px] bg-[#FAF9F7] border border-[rgba(20,17,15,0.10)] text-[14px] text-[#14110F] outline-none focus:border-[#14110F]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const cleaned = referralCode.trim().toUpperCase();
                              if (cleaned) {
                                setAppliedReferral(cleaned);
                                setShowReferralInput(false);
                              }
                            }}
                            className="onb-btn-primary !h-[42px] !px-4 !text-[13.5px]"
                          >
                            {isAr ? 'تطبيق' : isFr ? 'Appliquer' : 'Apply'}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-6 w-full">
                      {notice && <OnbNoticeRow role="status">{notice}</OnbNoticeRow>}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setNotice(
                            isAr
                              ? 'تم تسجيل الدخول (معاينة).'
                              : isFr
                              ? 'Connecté (aperçu).'
                              : 'Signed in (preview).'
                          );
                        }}
                        className="flex flex-col gap-5"
                      >
                        <OnbRowGroup>
                          <OnbFormRow
                            htmlFor="preview-login-email"
                            label={isAr ? 'البريد الإلكتروني' : isFr ? 'E-mail' : 'Work Email'}
                          >
                            <input
                              id="preview-login-email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              value={loginEmail}
                              onChange={(e) => {
                                setLoginEmail(e.target.value);
                                if (notice) setNotice(null);
                              }}
                              placeholder="name@company.com"
                              className="onb-form-input"
                            />
                          </OnbFormRow>

                          <OnbFormRow
                            htmlFor="preview-login-password"
                            label={isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                            divider={false}
                          >
                            <input
                              id="preview-login-password"
                              name="password"
                              type={showLoginPassword ? 'text' : 'password'}
                              autoComplete="current-password"
                              value={loginPassword}
                              onChange={(e) => {
                                setLoginPassword(e.target.value);
                                if (notice) setNotice(null);
                              }}
                              placeholder="••••••••"
                              className="onb-form-input"
                            />
                            <button
                              type="button"
                              onClick={() => setShowLoginPassword((v) => !v)}
                              aria-label={
                                showLoginPassword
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
                              {showLoginPassword ? (
                                <EyeOff size={16} strokeWidth={1.6} aria-hidden="true" />
                              ) : (
                                <Eye size={16} strokeWidth={1.6} aria-hidden="true" />
                              )}
                            </button>
                          </OnbFormRow>
                        </OnbRowGroup>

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
                              {isAr
                                ? 'إبقائي متصلاً'
                                : isFr
                                ? 'Rester connecté'
                                : 'Keep me signed in'}
                            </span>
                          </label>

                          <button
                            type="button"
                            onClick={() => {
                              setResetEmail(loginEmail.trim());
                              setResetSuccess(false);
                              setNotice(null);
                              setAuthMode('forgot');
                            }}
                            className="text-[14px] leading-[20px] font-medium text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors cursor-pointer"
                          >
                            {isAr
                              ? 'نسيت كلمة المرور؟'
                              : isFr
                              ? 'Mot de passe oublié ?'
                              : 'Forgot password?'}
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
                      </form>
                    </div>

                    <div className="pt-2 flex items-center justify-center w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setNotice(null);
                          setShowReferralInput(false);
                          setAuthMode('signup');
                        }}
                        className="text-[14px] leading-[20px] font-medium text-[var(--onb-ink)] hover:underline transition-colors cursor-pointer"
                      >
                        {isAr
                          ? 'إنشاء مساحة عمل'
                          : isFr
                          ? 'Créer un espace'
                          : 'Create a workspace'}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ─── ORIGINAL SIGN-UP (STEP 0) SCREEN ─── */}
                {authMode === 'signup' && (
                  <motion.div
                    key="orig-signup"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                    className="w-full flex flex-col justify-center gap-8"
                  >
                    <div className="flex flex-col items-center text-center">
                      <h1 className="onboarding-auth-title text-[var(--onb-ink)]">
                        {isAr
                          ? 'أنشئ حساب أتريوم'
                          : isFr
                          ? 'Créez votre compte Atrium'
                          : 'Create your Atrium account'}
                      </h1>
                    </div>

                    <div className="flex flex-col gap-3 w-full">
                      <button
                        type="button"
                        data-ob-btn="google"
                        onClick={() =>
                          setNotice(
                            isAr
                              ? 'التسجيل عبر Google جاهز (معاينة).'
                              : isFr
                              ? 'Inscription Google prête (aperçu).'
                              : 'Google Sign-Up ready (preview).'
                          )
                        }
                        className="w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] tracking-[-0.01em] font-medium text-[var(--onb-ink)] flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        <MonochromeGoogleGlyph />
                        <span>
                          {isAr
                            ? 'المتابعة باستخدام Google'
                            : isFr
                            ? 'Continuer avec Google'
                            : 'Continue with Google'}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-ob-btn="referral"
                        onClick={() => setShowReferralInput((v) => !v)}
                        className="w-full h-[48px] px-5 rounded-[12px] text-[15px] leading-[22px] tracking-[-0.01em] font-medium text-[var(--onb-ink)] flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        {appliedReferral ? (
                          <Check size={16} strokeWidth={2.1} className="shrink-0" aria-hidden="true" />
                        ) : (
                          <Gift size={16} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {appliedReferral
                            ? isAr
                              ? `تم تطبيق رمز الدعوة (${appliedReferral})`
                              : isFr
                              ? `Code appliqué (${appliedReferral})`
                              : `Referral applied (${appliedReferral})`
                            : isAr
                            ? 'هل لديك رمز دعوة؟'
                            : isFr
                            ? 'Code de parrainage ?'
                            : 'Have a referral code?'}
                        </span>
                      </button>

                      {showReferralInput && (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={referralCode}
                            onChange={(e) => setReferralCode(e.target.value)}
                            placeholder="ATRIUM-2026"
                            className="flex-1 h-[42px] px-3.5 rounded-[12px] bg-[#FAF9F7] border border-[rgba(20,17,15,0.10)] text-[14px] text-[#14110F] outline-none focus:border-[#14110F]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const cleaned = referralCode.trim().toUpperCase();
                              if (cleaned) {
                                setAppliedReferral(cleaned);
                                setShowReferralInput(false);
                              }
                            }}
                            className="onb-btn-primary !h-[42px] !px-4 !text-[13.5px]"
                          >
                            {isAr ? 'تطبيق' : isFr ? 'Appliquer' : 'Apply'}
                          </button>
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setNotice(
                          isAr
                            ? 'تم إنشاء الحساب (معاينة).'
                            : isFr
                            ? 'Compte créé (aperçu).'
                            : 'Account created (preview).'
                        );
                      }}
                      className="flex flex-col gap-6 w-full"
                    >
                      {notice && <OnbNoticeRow role="status">{notice}</OnbNoticeRow>}

                      <OnbRowGroup>
                        <OnbFormRow
                          htmlFor="preview-full-name"
                          label={isAr ? 'الاسم واللقب' : isFr ? 'Nom complet' : 'Full Name'}
                        >
                          <input
                            id="preview-full-name"
                            type="text"
                            autoComplete="name"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (notice) setNotice(null);
                            }}
                            placeholder={isAr ? 'الاسم الكامل' : isFr ? 'Votre nom' : 'Your name'}
                            className="onb-form-input"
                          />
                        </OnbFormRow>

                        <OnbFormRow
                          htmlFor="preview-signup-email"
                          label={isAr ? 'البريد الإلكتروني' : isFr ? 'E-mail' : 'Work Email'}
                        >
                          <input
                            id="preview-signup-email"
                            type="email"
                            autoComplete="email"
                            value={signupEmail}
                            onChange={(e) => {
                              setSignupEmail(e.target.value);
                              if (notice) setNotice(null);
                            }}
                            placeholder="name@company.com"
                            className="onb-form-input"
                          />
                        </OnbFormRow>

                        <OnbFormRow
                          htmlFor="preview-signup-password"
                          label={isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                          divider={false}
                        >
                          <input
                            id="preview-signup-password"
                            type={showSignupPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={signupPassword}
                            onChange={(e) => {
                              setSignupPassword(e.target.value);
                              if (notice) setNotice(null);
                            }}
                            placeholder="••••••••"
                            className="onb-form-input"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignupPassword((v) => !v)}
                            aria-label={
                              showSignupPassword
                                ? isAr
                                  ? 'إخفاء'
                                  : isFr
                                  ? 'Masquer'
                                  : 'Hide password'
                                : isAr
                                ? 'إظهار'
                                : isFr
                                ? 'Afficher'
                                : 'Show password'
                            }
                            className="shrink-0 ms-2 p-1.5 text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors cursor-pointer"
                          >
                            {showSignupPassword ? (
                              <EyeOff size={16} strokeWidth={1.6} aria-hidden="true" />
                            ) : (
                              <Eye size={16} strokeWidth={1.6} aria-hidden="true" />
                            )}
                          </button>
                        </OnbFormRow>
                      </OnbRowGroup>

                      <div className="pt-2 flex items-center justify-between gap-4 w-full">
                        <button
                          type="button"
                          onClick={() => {
                            setNotice(null);
                            setShowReferralInput(false);
                            setAuthMode('login');
                          }}
                          className="text-[14px] leading-[20px] font-medium text-[var(--onb-ink-muted)] hover:text-[var(--onb-ink)] transition-colors cursor-pointer text-start whitespace-nowrap"
                        >
                          {isAr
                            ? 'لديك حساب بالفعل؟ تسجيل الدخول'
                            : isFr
                            ? 'Déjà un compte ? Se connecter'
                            : 'Already have an account? Sign in'}
                        </button>

                        <button
                          type="submit"
                          className="onb-btn-primary !h-[42px] !px-5 shrink-0"
                        >
                          <span>{isAr ? 'متابعة' : isFr ? 'Continuer' : 'Continue'}</span>
                          <ArrowRight
                            size={15}
                            strokeWidth={1.8}
                            aria-hidden="true"
                            className={isAr ? 'rotate-180' : ''}
                          />
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* ─── ORIGINAL FORGOT PASSWORD SCREEN ─── */}
                {authMode === 'forgot' && (
                  <motion.div
                    key="orig-forgot"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                    className="w-full flex flex-col gap-6"
                  >
                    <div className="flex flex-col items-center text-center gap-2.5">
                      <div className="mb-0.5">
                        <AtriumBrandMark size={26} />
                      </div>
                      <h2 className="normal-case text-[22px] sm:text-[24px] leading-[1.2] font-semibold tracking-[-0.016em] rtl:tracking-normal text-[#14110F]">
                        {resetSuccess
                          ? isAr
                            ? 'تحقق من بريدك الإلكتروني'
                            : isFr
                            ? 'Consultez votre boîte mail'
                            : 'Check your inbox'
                          : isAr
                          ? 'إعادة تعيين كلمة المرور'
                          : isFr
                          ? 'Mot de passe oublié'
                          : 'Reset your password'}
                      </h2>
                      <p className="text-[13.5px] leading-[1.52] text-[#6E6A65] max-w-[36ch]">
                        {resetSuccess
                          ? isAr
                            ? `أرسلنا رابط إعادة التعيين إلى ${resetEmail}. افتحه لاختيار كلمة مرور جديدة.`
                            : isFr
                            ? `Un lien de réinitialisation a été envoyé à ${resetEmail}. Ouvrez-le pour choisir un nouveau mot de passe.`
                            : `We sent a reset link to ${resetEmail}. Open it to choose a new password.`
                          : isAr
                          ? 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإنشاء كلمة مرور جديدة.'
                          : isFr
                          ? 'Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.'
                          : 'Enter your email address and we’ll send you a link to set a new password.'}
                      </p>
                    </div>

                    {resetSuccess ? (
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => openAuthOnAtrium('login')}
                          className="w-full min-h-[48px] px-5 rounded-[13px] bg-[#14110F] hover:bg-[#26221F] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {isAr
                            ? 'العودة لتسجيل الدخول'
                            : isFr
                            ? 'Retour à la connexion'
                            : 'Back to Sign In'}
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (resetEmail.trim()) setResetSuccess(true);
                        }}
                        className="flex flex-col gap-4"
                      >
                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="preview-reset-email"
                            className="text-[12.5px] leading-[18px] font-medium text-[#4E4A46] px-0.5"
                          >
                            {isAr ? 'البريد الإلكتروني' : isFr ? 'Adresse e-mail' : 'Email address'}
                          </label>
                          <input
                            id="preview-reset-email"
                            type="email"
                            autoComplete="email"
                            dir="ltr"
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            placeholder="name@company.com"
                            className="w-full h-12 px-4 rounded-[12px] text-[15px] leading-[22px] text-[#14110F] placeholder:text-[#9A948D] outline-none bg-[#FAF9F7] border border-[rgba(20,17,15,0.10)] hover:border-[rgba(20,17,15,0.20)] focus:border-[#14110F] focus:bg-[#FFFFFF] transition-colors"
                          />
                        </div>

                        <div className="flex flex-col items-center gap-1.5 pt-1">
                          <button
                            type="submit"
                            className="group w-full min-h-[48px] px-5 rounded-[13px] bg-[#14110F] hover:bg-[#26221F] text-[#FFFFFF] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          >
                            <span>
                              {isAr
                                ? 'إرسال رابط إعادة التعيين'
                                : isFr
                                ? 'Envoyer le lien'
                                : 'Send reset link'}
                            </span>
                            <ArrowRight
                              size={16}
                              strokeWidth={2}
                              aria-hidden="true"
                              className="shrink-0 rtl:rotate-180"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => openAuthOnAtrium('login')}
                            className="w-full min-h-[38px] px-3 rounded-[10px] text-[13px] font-medium text-[#6E6A65] hover:text-[#14110F] hover:bg-[rgba(20,17,15,0.035)] transition-colors cursor-pointer"
                          >
                            {isAr ? 'إلغاء' : isFr ? 'Annuler' : 'Cancel'}
                          </button>
                        </div>
                      </form>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        ) : (
          /* NON-ATRIUM BOXES: Sign in & Sign up jump to TOP as a sleek bar + Full-width chapter below */
          <>
            <header
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: 'rgba(13, 11, 9, 0.07)',
              }}
              className="w-full px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-[20px] border shrink-0"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotice(
                    isAr
                      ? 'تم تسجيل الدخول (معاينة).'
                      : isFr
                      ? 'Connecté (aperçu).'
                      : 'Signed in (preview).'
                  );
                  setAuthMode('login');
                  setActiveChapter('atrium');
                }}
                className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full"
              >
                <div className="lg:hidden flex items-center justify-center pb-0.5 shrink-0">
                  <AtriumLogo variant="horizontal" tone="on-white" height={20} />
                </div>

                <input
                  type="email"
                  name="bar-email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (notice) setNotice(null);
                  }}
                  placeholder={isAr ? 'البريد الإلكتروني' : isFr ? 'E-mail' : 'Email'}
                  aria-label={isAr ? 'البريد الإلكتروني' : isFr ? 'E-mail' : 'Email'}
                  className="flex-1 min-w-0 h-[40px] px-3.5 rounded-[12px] bg-[#FAF9F7] border border-[rgba(13,11,9,0.08)] focus:border-[#14110F]/40 focus:bg-[#FFFFFF] text-[14px] text-[#14110F] placeholder:text-[#7A7168] outline-none transition-colors"
                />

                <input
                  type="password"
                  name="bar-password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (notice) setNotice(null);
                  }}
                  placeholder={isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                  aria-label={isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                  className="flex-1 min-w-0 h-[40px] px-3.5 rounded-[12px] bg-[#FAF9F7] border border-[rgba(13,11,9,0.08)] focus:border-[#14110F]/40 focus:bg-[#FFFFFF] text-[14px] text-[#14110F] placeholder:text-[#7A7168] outline-none transition-colors"
                />

                <button
                  type="submit"
                  className="h-[40px] px-5 rounded-[12px] bg-[#14110F] hover:bg-[#C9461F] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAr ? 'دخول' : isFr ? 'Se connecter' : 'Connect'}</span>
                  <ArrowIcon size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              </form>
            </header>

            <motion.section
              key="chapter-monolith"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              style={{
                backgroundColor: currentChapter.bg,
                color: currentChapter.ink,
                borderColor: currentChapter.hairline,
              }}
              className="relative flex-1 min-w-0 min-h-[420px] lg:min-h-0 rounded-[28px] border overflow-y-auto flex flex-col justify-between p-7 sm:p-10 xl:p-12 transition-colors duration-200"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentChapter.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                  className="w-full h-full flex flex-col justify-between gap-8"
                >
                  <div className="pt-1 shrink-0">
                    <h1
                      style={{
                        fontFamily: displayFont,
                        letterSpacing: isAr ? 0 : '-0.038em',
                      }}
                      className="text-[clamp(42px,4.8vw,72px)] leading-[0.96] font-bold"
                    >
                      {currentChapter.label[lang]}
                    </h1>
                  </div>

                  {/* Neutral Animated SVG Mirroring Atrium UI/UX */}
                  <div className="flex-1 min-h-0 flex items-center justify-center py-2">
                    {currentChapter.id !== 'atrium' && (
                      <AuthChapterAnimation
                        chapterId={currentChapter.id}
                        lang={lang}
                        selectedTrade={selectedTrade}
                        onSelectTrade={(tradeId) => setSelectedTrade(tradeId)}
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openAuthOnAtrium('signup')}
                      className={`h-[44px] px-6 rounded-full text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                        currentChapter.isDark
                          ? 'bg-[#FFFFFF] text-[#0D0B09] hover:bg-[#EAE3DB]'
                          : 'bg-[#0D0B09] text-[#FFFFFF] hover:bg-[#C9461F]'
                      }`}
                    >
                      <span>
                        {isAr ? 'ابدأ مع أتريوم' : isFr ? 'Démarrer avec Atrium' : 'Start with Atrium'}
                      </span>
                      <ArrowIcon size={15} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.section>
          </>
        )}
      </div>
    </div>
  );
};

const MonochromeGoogleGlyph: React.FC = () => (
  <svg className="w-4 h-4 shrink-0 text-[var(--onb-ink)]" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
    />
  </svg>
);
