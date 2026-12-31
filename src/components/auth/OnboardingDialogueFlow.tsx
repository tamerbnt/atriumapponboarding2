import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppPalette,
  AppTheme,
  AppThemeMode,
  BusinessCategory,
  SupportedLanguage,
} from '../../types/index';
import type { UniversalStrategicGoalId } from '../modals/FeatureBlueprintModal';
import type { PaywallOnboardingLaunchPayload } from '../screens/PaywallScreen';
import type {
  CatalogBusinessTrade,
  OnboardingTeamScale,
} from '../../utils/businessMapping';
import { BUSINESS_SIZE_TIERS } from '../../utils/roleCatalog';
import {
  CATEGORY_TAILORING_QUESTIONS,
  type LocationSetupMode,
  type OnboardingModulePlan,
  type WebsiteSetupMode,
  type WorkspaceTailoringAnswers,
} from '../../utils/onboardingModulePlanner';
import {
  isPhase2_5Enabled,
  isTasksModuleEnabled,
  isWebsitesModuleEnabled,
} from '../../config/featureFlags';
import {
  buildPaywallComparisonMatrix,
  formatLicensingAmount,
  getTierCycleSavings,
  PAID_TIER_ORDER,
  TIER_CATALOG_SPECS,
  type BillingCycleKey,
  type PaidTierKey,
} from '../../utils/membershipUpgradeContext';
import { authService } from '../../lib/supabase/services/authService';
import { validateStaffPassword } from '../../utils/passwordSecurity';
import { AtriumInteractiveLogo } from './AtriumInteractiveLogo';

export type FrustrationId =
  | 'scheduling'
  | 'inventory'
  | 'billing_creep'
  | 'postal_payments'
  | 'paper_records'
  | 'commercial_invoicing';

export type DailyWorkflowId =
  | 'walkin_pos'
  | 'appointment_schedule'
  | 'membership_turnstile'
  | 'project_deliverables'
  | 'patient_queue'
  | 'wholesale_dispatch';

export type SettlementStyleId =
  | 'pos_cash'
  | 'b2b_tva'
  | 'ccp_postal'
  | 'recurring_retainer';

export interface ReferralSourceItem {
  id: string;
  labelFr: string;
  labelAr: string;
  labelEn: string;
}

export interface OnboardingDialogueFlowProps {
  language: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  landingPageUrl: string;
  isReducedMotion: boolean;
  fullName: string;
  email: string;
  // OAuth password setup (if needed)
  oauthNeedsPasswordSetup: boolean;
  onPasswordSetupDone: () => void;
  // Step 1..7 Discovery state & handlers
  primaryFrustration: FrustrationId | null;
  onSelectFrustration: (id: FrustrationId) => void;
  selectedGoalId: UniversalStrategicGoalId | null;
  onSelectGoal: (id: UniversalStrategicGoalId) => void;
  onOpenGoalPreview: (id: UniversalStrategicGoalId) => void;
  dailyWorkflow: DailyWorkflowId | null;
  onSelectWorkflow: (id: DailyWorkflowId) => void;
  teamScale: OnboardingTeamScale | null;
  onSelectTeamScale: (id: OnboardingTeamScale) => void;
  settlementStyle: SettlementStyleId | null;
  onSelectSettlement: (id: SettlementStyleId) => void;
  catalogSearchQuery: string;
  onChangeCatalogSearchQuery: (q: string) => void;
  topTradeMatches: CatalogBusinessTrade[];
  selectedTrade: CatalogBusinessTrade | null;
  onSelectTrade: (trade: CatalogBusinessTrade) => void;
  referralSources: ReferralSourceItem[];
  referralSource: string | null;
  onSelectReferral: (id: string) => void;
  // Step 8 Category & Details
  orderedCategories: BusinessCategory[];
  categoryTitleFor: (cat: BusinessCategory) => string;
  derivedCategory: BusinessCategory;
  hasDiscoveryCategorySignal: boolean;
  manualCategoryOverride: BusinessCategory | null;
  activeCategory: BusinessCategory;
  activeCategoryTitle: string;
  onSelectCategory: (cat: BusinessCategory) => void;
  onOpenCategoryDetails: (cat: BusinessCategory) => void;
  // Tailor
  tailorAnswers: WorkspaceTailoringAnswers;
  tailorPlan: OnboardingModulePlan;
  onChangeTailorAnswers: (next: WorkspaceTailoringAnswers) => void;
  // Step 9 Business Profile
  workspaceName: string;
  onChangeWorkspaceName: (v: string) => void;
  phone: string;
  onChangePhone: (v: string) => void;
  branchAddress: string;
  onChangeBranchAddress: (v: string) => void;
  wilayaCode: string;
  onChangeWilayaCode: (v: string) => void;
  wilayaOptions: Array<{ value: string; label: string }>;
  stage9Error: string | null;
  onValidateStage9: () => boolean;
  // Step 10 Plan / Trial / License
  selectedPlanTier: PaidTierKey;
  onSelectPlanTier: (tier: PaidTierKey) => void;
  selectedBillingCycle: BillingCycleKey;
  onSelectBillingCycle: (cycle: BillingCycleKey) => void;
  licenseKeyInput: string;
  onChangeLicenseKeyInput: (v: string) => void;
  appliedVoucherCode?: string;
  appliedVoucherTier: PaidTierKey | null;
  appliedVoucherCycle: BillingCycleKey | null;
  licenseKeyError: string | null;
  onApplyLicenseKey: () => boolean;
  // Step 11 Appearance & Launch
  theme: AppTheme;
  themeMode: AppThemeMode;
  palette: AppPalette;
  onSelectThemeMode: (mode: AppThemeMode, e: React.MouseEvent<HTMLButtonElement>) => void;
  onSelectPalette: (pal: AppPalette, e: React.MouseEvent<HTMLButtonElement>) => void;
  isLaunchingToDashboard: boolean;
  onLaunchWorkspace: (payload: PaywallOnboardingLaunchPayload) => void;
  // Optional sign out / switch account escape hatch
  onSignOut?: () => void;
  // External step jump cue (e.g. when returning from CategoryShowcaseScreen confirmation)
  externalConfirmCategoryTick?: number;
}

type DialogueNodeId =
  | 'password'
  | 'frustration'
  | 'goal'
  | 'workflow'
  | 'team_scale'
  | 'settlement'
  | 'trade'
  | 'referral'
  | 'category'
  | 'tailor'
  | 'business'
  | 'plan'
  | 'appearance';

const PALETTE_LIST: ReadonlyArray<{ id: AppPalette; labels: Record<SupportedLanguage, string> }> = [
  { id: 'default', labels: { en: 'Atrium Default', fr: 'Atrium Classique', ar: 'أتريوم الافتراضي' } },
  { id: 'calm', labels: { en: 'Calm', fr: 'Calme', ar: 'هادئ' } },
  { id: 'color', labels: { en: 'Colorful', fr: 'Coloré', ar: 'ملوّن' } },
  { id: 'pro', labels: { en: 'Professional', fr: 'Professionnel', ar: 'احترافي' } },
  { id: 'dune', labels: { en: 'Dune', fr: 'Dune', ar: 'كثبان' } },
  { id: 'orchid', labels: { en: 'Orchid', fr: 'Orchidée', ar: 'أوركيد' } },
  { id: 'cobalt', labels: { en: 'Cobalt', fr: 'Cobalt', ar: 'كوبالت' } },
  { id: 'mocha', labels: { en: 'Mocha', fr: 'Moka', ar: 'موكا' } },
  { id: 'emerald', labels: { en: 'Emerald', fr: 'Émeraude', ar: 'زمردي' } },
  { id: 'signal', labels: { en: 'Signal', fr: 'Signal', ar: 'سيجنال' } },
  { id: 'glacier', labels: { en: 'Glacier', fr: 'Glacier', ar: 'جليدي' } },
  { id: 'ruby', labels: { en: 'Ruby', fr: 'Rubis', ar: 'ياقوتي' } },
];

/** Fast, tactile typewriter line using Atrium's own display font with zero box chrome. */
const TypedPrompt: React.FC<{
  text: string;
  active: boolean;
  instant: boolean;
  charDelayMs?: number;
  startDelayMs?: number;
  onComplete?: () => void;
  className?: string;
  as?: 'p' | 'h1' | 'h2' | 'span';
}> = ({
  text,
  active,
  instant,
  charDelayMs = 19,
  startDelayMs = 0,
  onComplete,
  className = '',
  as = 'p',
}) => {
  const [count, setCount] = useState<number>(instant ? text.length : 0);
  const completedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    completedRef.current = false;
    if (instant) {
      setCount(text.length);
      if (active) onCompleteRef.current?.();
      return;
    }
    if (!active) {
      setCount(text.length);
      return;
    }

    setCount(0);
    let charIdx = 0;
    let intervalId: number | null = null;
    const startId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        charIdx += 1;
        setCount(Math.min(text.length, charIdx));
        if (charIdx >= text.length) {
          if (intervalId !== null) window.clearInterval(intervalId);
          intervalId = null;
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }
        }
      }, charDelayMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startId);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [text, active, instant, charDelayMs, startDelayMs]);

  const isTyping = active && !instant && count < text.length;
  const Tag = as;

  return (
    <Tag
      className={className}
      style={
        as === 'h1' || as === 'h2'
          ? { fontFamily: 'var(--font-display, var(--auth-font-display))' }
          : undefined
      }
    >
      <span>{text.slice(0, count)}</span>
      {isTyping && (
        <span
          aria-hidden="true"
          className="inline-block w-[2px] h-[0.9em] ms-[3px] align-[-0.1em] bg-[#14110F] animate-pulse"
        />
      )}
    </Tag>
  );
};

/** Flat unboxed typographic option — zero pill, zero border, zero button chrome. */
const TextChoice: React.FC<{
  label: React.ReactNode;
  trailing?: React.ReactNode;
  selected?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  testId?: string;
  secondaryAction?: React.ReactNode;
  subtle?: boolean;
}> = ({
  label,
  trailing,
  selected = false,
  onClick,
  testId,
  secondaryAction,
  subtle = false,
}) => (
  <div className="group/choice flex items-baseline justify-between gap-4 py-[3px] min-h-[34px]">
    <button
      type="button"
      data-testid={testId}
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-baseline gap-2.5 text-start bg-transparent border-0 p-0 shadow-none cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:underline underline-offset-4 ${
        subtle
          ? 'text-[14.5px] leading-[22px] text-[#8E8983] hover:text-[#14110F]'
          : selected
          ? 'text-[17px] leading-[26px] font-medium text-[#14110F]'
          : 'text-[17px] leading-[26px] font-normal text-[#6E6A65] hover:text-[#14110F]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block w-[6px] h-[6px] shrink-0 translate-y-[-2px] transition-all duration-150 ${
          selected
            ? 'bg-[#14110F] opacity-100 scale-100'
            : 'bg-[#14110F] opacity-0 scale-50 group-hover/choice:opacity-45 group-hover/choice:scale-100'
        }`}
      />
      <span className="text-balance">{label}</span>
    </button>
    <div className="flex items-baseline gap-4 shrink-0">
      {trailing && (
        <span className="text-[13.5px] leading-[20px] tabular-nums text-[#8E8983]">
          {trailing}
        </span>
      )}
      {secondaryAction}
    </div>
  </div>
);

/** Locked previous answer row — quiet dot + espresso text; click to revisit/edit. */
const LockedAnswer: React.FC<{
  text: string;
  onEdit: () => void;
  editHint: string;
}> = ({ text, onEdit, editHint }) => (
  <button
    type="button"
    onClick={onEdit}
    title={editHint}
    className="group/edit inline-flex items-baseline gap-2.5 text-start bg-transparent border-0 p-0 shadow-none cursor-pointer text-[16px] leading-[24px] font-medium text-[#14110F] hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:underline underline-offset-4"
  >
    <span
      aria-hidden="true"
      className="inline-block w-[6px] h-[6px] bg-[#14110F] shrink-0 translate-y-[-2px]"
    />
    <span>{text}</span>
    <span className="text-[12px] font-normal text-[#8E8983] opacity-0 group-hover/edit:opacity-100 transition-opacity">
      {editHint}
    </span>
  </button>
);

export const OnboardingDialogueFlow: React.FC<OnboardingDialogueFlowProps> = ({
  language,
  onSelectLanguage,
  landingPageUrl,
  isReducedMotion,
  fullName,
  email,
  oauthNeedsPasswordSetup,
  onPasswordSetupDone,
  primaryFrustration,
  onSelectFrustration,
  selectedGoalId,
  onSelectGoal,
  onOpenGoalPreview,
  dailyWorkflow,
  onSelectWorkflow,
  teamScale,
  onSelectTeamScale,
  settlementStyle,
  onSelectSettlement,
  catalogSearchQuery,
  onChangeCatalogSearchQuery,
  topTradeMatches,
  selectedTrade,
  onSelectTrade,
  referralSources,
  referralSource,
  onSelectReferral,
  orderedCategories,
  categoryTitleFor,
  derivedCategory,
  hasDiscoveryCategorySignal,
  manualCategoryOverride,
  activeCategory,
  activeCategoryTitle,
  onSelectCategory,
  onOpenCategoryDetails,
  tailorAnswers,
  tailorPlan,
  onChangeTailorAnswers,
  workspaceName,
  onChangeWorkspaceName,
  phone,
  onChangePhone,
  branchAddress,
  onChangeBranchAddress,
  wilayaCode,
  onChangeWilayaCode,
  wilayaOptions,
  stage9Error,
  onValidateStage9,
  selectedPlanTier,
  onSelectPlanTier,
  selectedBillingCycle,
  onSelectBillingCycle,
  licenseKeyInput,
  onChangeLicenseKeyInput,
  appliedVoucherCode,
  appliedVoucherTier,
  appliedVoucherCycle,
  licenseKeyError,
  onApplyLicenseKey,
  theme,
  themeMode,
  palette,
  onSelectThemeMode,
  onSelectPalette,
  isLaunchingToDashboard,
  onLaunchWorkspace,
  onSignOut,
  externalConfirmCategoryTick = 0,
}) => {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const langKey = (isAr ? 'ar' : isFr ? 'fr' : 'en') as 'en' | 'fr' | 'ar';
  const firstName = (fullName || '').trim().split(/\s+/)[0] || '';

  const sequence = useMemo<DialogueNodeId[]>(() => {
    const list: DialogueNodeId[] = [];
    if (oauthNeedsPasswordSetup) list.push('password');
    list.push(
      'frustration',
      'goal',
      'workflow',
      'team_scale',
      'settlement',
      'trade',
      'referral',
      'category',
      'tailor',
      'business',
      'plan',
      'appearance'
    );
    return list;
  }, [oauthNeedsPasswordSetup]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  // Opening greeting sequence: Line 1 -> Line 2 -> Active dialogue step 0
  const [introStage, setIntroStage] = useState<0 | 1 | 2>(isReducedMotion ? 2 : 0);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [unlockedMaxIndex, setUnlockedMaxIndex] = useState<number>(0);
  // Whether the active question prompt has finished typing so choices fade in calmly right beneath it
  const [promptReadyFor, setPromptReadyFor] = useState<Record<string, boolean>>(() =>
    isReducedMotion ? {} : {}
  );
  // Track skipped steps cleanly so locked transcript lines read accurately
  const [skippedTrade, setSkippedTrade] = useState<boolean>(false);
  const [showAllCategories, setShowAllCategories] = useState<boolean>(false);
  const [showLicenseInput, setShowLicenseInput] = useState<boolean>(false);
  const [showPlanMatrix, setShowPlanMatrix] = useState<boolean>(false);
  const [chosenPlanSummary, setChosenPlanSummary] = useState<string | null>(null);
  const [pendingPlanLaunch, setPendingPlanLaunch] = useState<PaywallOnboardingLaunchPayload>({
    planTier: 'growth',
    billingCycle: 'yearly',
    isTrial: true,
  });

  // Inline OAuth password state
  const [pwValue, setPwValue] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  // Subtle tick when external modal confirms category
  const prevCatTickRef = useRef(externalConfirmCategoryTick);
  useEffect(() => {
    if (externalConfirmCategoryTick !== prevCatTickRef.current) {
      prevCatTickRef.current = externalConfirmCategoryTick;
      const catIdx = sequence.indexOf('category');
      if (catIdx >= 0) {
        setShowAllCategories(false);
        const nextIdx = Math.min(sequence.length - 1, catIdx + 1);
        setActiveIndex(nextIdx);
        setUnlockedMaxIndex((prev) => Math.max(prev, nextIdx));
      }
    }
  }, [externalConfirmCategoryTick, sequence]);

  // Smoothly scroll so the active message stays comfortably visible
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(() => {
      bottomAnchorRef.current?.scrollIntoView({
        behavior: isReducedMotion ? 'auto' : 'smooth',
        block: 'end',
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [introStage, activeIndex, promptReadyFor, showAllCategories, showLicenseInput, showPlanMatrix, isReducedMotion]);

  const activeNodeId = sequence[activeIndex];

  const markPromptReady = (key: string) => {
    setPromptReadyFor((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const advanceAfter = (nodeId: DialogueNodeId, delayMs = 150) => {
    const idx = sequence.indexOf(nodeId);
    if (idx < 0 || idx >= sequence.length - 1) return;
    const nextIdx = idx + 1;
    const nextId = sequence[nextIdx];
    const run = () => {
      setPromptReadyFor((prev) => {
        const copy = { ...prev };
        delete copy[nextId];
        return copy;
      });
      setActiveIndex(nextIdx);
      setUnlockedMaxIndex((prev) => Math.max(prev, nextIdx));
    };
    if (isReducedMotion || delayMs <= 0) {
      run();
    } else {
      window.setTimeout(run, delayMs);
    }
  };

  const jumpToEdit = (nodeId: DialogueNodeId) => {
    const idx = sequence.indexOf(nodeId);
    if (idx < 0) return;
    setPromptReadyFor((prev) => ({ ...prev, [nodeId]: true }));
    setActiveIndex(idx);
  };

  const editHint = isAr ? 'تعديل' : isFr ? 'modifier' : 'edit';

  // Option catalogs (exact existing IDs & trilingual copy)
  const frustrationOptions = useMemo<Array<{ id: FrustrationId; label: string }>>(
    () => [
      {
        id: 'scheduling',
        label: isAr
          ? 'فوضى المواعيد وغياب الزبائن'
          : isFr
          ? 'Rendez-vous manqués & agendas'
          : 'Chaotic scheduling & no-shows',
      },
      {
        id: 'inventory',
        label: isAr
          ? 'ضياع المخزون وصعوبة الجرد'
          : isFr
          ? 'Pertes de stock & multi-dépôts'
          : 'Inventory leaks & stockouts',
      },
      {
        id: 'billing_creep',
        label: isAr
          ? 'ساعات غير مفوترة وضياع المشاريع'
          : isFr
          ? 'Heures non facturées & dérive'
          : 'Unbilled hours & scope creep',
      },
      {
        id: 'postal_payments',
        label: isAr
          ? 'تأخر التحصيل وحوالات CCP'
          : isFr
          ? 'Retards & chèques CCP SFP 01'
          : 'Payment delays & postal CCP',
      },
      {
        id: 'paper_records',
        label: isAr
          ? 'الملفات الورقية وقاعات الانتظار'
          : isFr
          ? "Dossiers papier & salle d'attente"
          : 'Paper files & patient queue',
      },
      {
        id: 'commercial_invoicing',
        label: isAr
          ? 'الفواتير المعقدة ونزاعات الضريبة'
          : isFr
          ? 'Devis, BL & litiges fiscaux'
          : 'Complex B2B quotes & delivery slips',
      },
    ],
    [isAr, isFr]
  );

  const goalOptions = useMemo<Array<{ id: UniversalStrategicGoalId; label: string }>>(
    () => [
      {
        id: 'goal_structure_processes',
        label: isAr
          ? 'هيكلة النشاط والعمليات اليومية'
          : isFr
          ? 'Structurer mon activité & mes flux'
          : 'Structuring my business & workflows',
      },
      {
        id: 'goal_connect_team',
        label: isAr
          ? 'ربط وتنسيق فريق العمل'
          : isFr
          ? 'Connecter & coordonner mon équipe'
          : 'Connecting & coordinating my team',
      },
      {
        id: 'goal_secure_cashflow',
        label: isAr
          ? 'تأمين المقابيض والسيولة المالية'
          : isFr
          ? 'Sécuriser mes encaissements & trésorerie'
          : 'Securing cashflow & daily revenue',
      },
      {
        id: 'goal_client_retention',
        label: isAr
          ? 'تعزيز ولاء الزبائن والنمو'
          : isFr
          ? 'Fidéliser mes clients & croissance'
          : 'Customer retention & growth',
      },
    ],
    [isAr, isFr]
  );

  const workflowOptions = useMemo<Array<{ id: DailyWorkflowId; label: string }>>(
    () => [
      {
        id: 'walkin_pos',
        label: isAr
          ? 'صندوق سريع عند المنضدة'
          : isFr
          ? 'Caisse comptoir & scan code'
          : 'Walk-in counter & fast POS',
      },
      {
        id: 'appointment_schedule',
        label: isAr
          ? 'حجز مسبق وتوزيع كراسي'
          : isFr
          ? 'Rendez-vous & fauteuils'
          : 'Reserved appointments',
      },
      {
        id: 'membership_turnstile',
        label: isAr
          ? 'اشتراكات دورية وبوابات NFC'
          : isFr
          ? 'Abonnements & accès NFC'
          : 'Memberships & turnstiles',
      },
      {
        id: 'project_deliverables',
        label: isAr
          ? 'عقود خدمات ومراحل عمل BAT'
          : isFr
          ? 'Projets, BAT & livrables'
          : 'Retainers & deliverables',
      },
      {
        id: 'patient_queue',
        label: isAr
          ? 'استشارات طبية وفرز المرضى'
          : isFr
          ? 'Consultations & triage'
          : 'Medical queue & patients',
      },
      {
        id: 'wholesale_dispatch',
        label: isAr
          ? 'طلبيات جملة وشاحنات نقل'
          : isFr
          ? 'Commerce de gros & livraisons'
          : 'Wholesale orders & COD',
      },
    ],
    [isAr, isFr]
  );

  const teamOptions = useMemo(
    () => [
      { id: 'solo' as OnboardingTeamScale, tier: BUSINESS_SIZE_TIERS[0] },
      { id: 'small' as OnboardingTeamScale, tier: BUSINESS_SIZE_TIERS[1] },
      { id: 'mid' as OnboardingTeamScale, tier: BUSINESS_SIZE_TIERS[2] },
      { id: 'large' as OnboardingTeamScale, tier: BUSINESS_SIZE_TIERS[3] },
    ],
    []
  );

  const settlementOptions = useMemo<Array<{ id: SettlementStyleId; label: string }>>(
    () => [
      {
        id: 'pos_cash',
        label: isAr
          ? 'نقداً وبريدي موب بالصندوق'
          : isFr
          ? 'Espèces & BaridiMob au comptoir'
          : 'Instant cash & BaridiMob',
      },
      {
        id: 'b2b_tva',
        label: isAr
          ? 'فواتير رسمية B2B مع الضريبة'
          : isFr
          ? 'Factures B2B (TVA & timbre)'
          : 'Official B2B invoices & TVA',
      },
      {
        id: 'ccp_postal',
        label: isAr
          ? 'حوالات بريدية CCP وصكوك SFP 01'
          : isFr
          ? 'Virements CCP & mandats SFP 01'
          : 'Postal CCP & SFP 01 slips',
      },
      {
        id: 'recurring_retainer',
        label: isAr
          ? 'أقساط، ودائع ضمان واشتراكات'
          : isFr
          ? 'Acomptes, cautions & forfaits'
          : 'Installments & escrows',
      },
    ],
    [isAr, isFr]
  );

  const promptCopy = (id: DialogueNodeId): string => {
    switch (id) {
      case 'password':
        return isAr
          ? 'تم ربط حساب Google الخاص بك. اختر كلمة مرور لتسجيل الدخول لاحقاً.'
          : isFr
          ? 'Votre compte Google est connecté. Choisissez un mot de passe Atrium.'
          : 'Your Google account is connected. Set an Atrium password first.';
      case 'frustration':
        return isAr
          ? 'ما أكبر عائق يستهلك وقتك يومياً اليوم؟'
          : isFr
          ? "Qu'est-ce qui vous fait perdre le plus de temps chaque jour ?"
          : 'What slows down your day the most right now?';
      case 'goal':
        return isAr
          ? 'ماذا تريد أن تحقق أولاً مع أتريوم؟'
          : isFr
          ? "Quel résultat voulez-vous atteindre d'abord ?"
          : 'What do you want to fix first?';
      case 'workflow':
        return isAr
          ? 'كيف تتعامل مع عملائك يومياً؟'
          : isFr
          ? 'Comment fonctionnent vos journées avec vos clients ?'
          : 'How do you handle customers day to day?';
      case 'team_scale':
        return isAr
          ? 'كم شخصاً سيعمل داخل مساحة العمل؟'
          : isFr
          ? 'Combien de personnes travaillent avec vous ?'
          : 'How big is your team?';
      case 'settlement':
        return isAr
          ? 'كيف تقبض معظم مدفوعاتك؟'
          : isFr
          ? 'Comment encaissez-vous vos clients le plus souvent ?'
          : 'How do clients usually pay you?';
      case 'trade':
        return isAr
          ? 'ما نشاطك بالتحديد؟ اكتب للبحث أو تخطَّ.'
          : isFr
          ? 'Quel est votre métier exact ? Tapez pour chercher ou passez.'
          : 'What is your exact trade? Type to search, or skip.';
      case 'referral':
        return isAr
          ? 'كيف تعرفت على أتريوم؟'
          : isFr
          ? 'Comment avez-vous entendu parler d’Atrium ?'
          : 'How did you hear about Atrium?';
      case 'category':
        return hasDiscoveryCategorySignal
          ? isAr
            ? `مما شاركته، يبدو أن عالم «${categoryTitleFor(derivedCategory)}» هو الأنسب لك.`
            : isFr
            ? `D’après vos réponses, « ${categoryTitleFor(derivedCategory)} » correspond le mieux.`
            : `Based on what you shared, ${categoryTitleFor(derivedCategory)} fits best.`
          : isAr
          ? 'أي عالم أعمال يناسب نشاطك أكثر؟'
          : isFr
          ? 'Quel univers correspond le mieux à votre activité ?'
          : 'Which business world fits you best?';
      case 'tailor':
        return isAr
          ? `لنضبط «${activeCategoryTitle}» على طريقتك.`
          : isFr
          ? `Adaptons « ${activeCategoryTitle} » à votre quotidien.`
          : `Let’s shape ${activeCategoryTitle} to how you work.`;
      case 'business':
        return isAr
          ? 'رائع. ما اسم مؤسستك ومعلومات التواصل الأساسية؟'
          : isFr
          ? 'Parfait. Quel est le nom de votre entreprise et vos coordonnées ?'
          : 'Great. What is your business name and contact info?';
      case 'plan':
        return isAr
          ? 'كيف تفضل البدء اليوم؟ يمكنك تجربة أتريوم مجاناً لمدة 14 يوماً.'
          : isFr
          ? 'Comment souhaitez-vous démarrer ? Essai gratuit de 14 jours disponible.'
          : 'How would you like to start? You can begin with a 14-day free trial.';
      case 'appearance':
        return isAr
          ? firstName
            ? `كل شيء جاهز يا ${firstName}. اختر مظهرك وانطلق.`
            : 'كل شيء جاهز. اختر مظهرك وانطلق.'
          : isFr
          ? firstName
            ? `Tout est prêt, ${firstName}. Choisissez votre style et entrez.`
            : 'Tout est prêt. Choisissez votre style et entrez.'
          : firstName
          ? `Everything is ready, ${firstName}. Pick your look and step inside.`
          : 'Everything is ready. Pick your look and step inside.';
    }
  };

  const lockedAnswerText = (id: DialogueNodeId): string => {
    switch (id) {
      case 'password':
        return isAr ? 'تم إنشاء كلمة المرور' : isFr ? 'Mot de passe configuré' : 'Password set';
      case 'frustration':
        return frustrationOptions.find((o) => o.id === primaryFrustration)?.label || '';
      case 'goal':
        return goalOptions.find((o) => o.id === selectedGoalId)?.label || '';
      case 'workflow':
        return workflowOptions.find((o) => o.id === dailyWorkflow)?.label || '';
      case 'team_scale': {
        const hit = teamOptions.find((o) => o.id === teamScale);
        return hit ? `${hit.tier.label[langKey]} · ${hit.tier.headcountRange[langKey]}` : '';
      }
      case 'settlement':
        return settlementOptions.find((o) => o.id === settlementStyle)?.label || '';
      case 'trade':
        if (skippedTrade || !selectedTrade) {
          return isAr ? 'تم التخطي' : isFr ? 'Passé' : 'Skipped';
        }
        return isAr ? selectedTrade.name.ar : isFr ? selectedTrade.name.fr : selectedTrade.name.en;
      case 'referral': {
        const hit = referralSources.find((r) => r.id === referralSource);
        return hit ? (isAr ? hit.labelAr : isFr ? hit.labelFr : hit.labelEn) : '';
      }
      case 'category':
        return categoryTitleFor(manualCategoryOverride || activeCategory);
      case 'tailor':
        return isAr
          ? `${tailorPlan.activeScreens.length + 1} شاشات مفعّلة`
          : isFr
          ? `${tailorPlan.activeScreens.length + 1} écrans activés`
          : `${tailorPlan.activeScreens.length + 1} screens ready`;
      case 'business': {
        const wl = wilayaOptions.find((w) => w.value === wilayaCode)?.label || wilayaCode;
        return [workspaceName.trim(), phone.trim(), wl].filter(Boolean).join(' · ');
      }
      case 'plan':
        return (
          chosenPlanSummary ||
          (appliedVoucherCode
            ? `${TIER_CATALOG_SPECS[appliedVoucherTier || selectedPlanTier].name} (${appliedVoucherCode})`
            : isAr
            ? 'تجربة مجانية 14 يوماً'
            : isFr
            ? 'Essai gratuit 14 jours'
            : '14-day free trial')
        );
      case 'appearance':
        return '';
    }
  };

  const handlePasswordSubmit = async () => {
    setPwError(null);
    const check = validateStaffPassword({
      password: pwValue,
      confirmPassword: pwConfirm,
      required: true,
      email,
      language,
    });
    if (!check.ok) {
      setPwError(
        check.error ||
          check.confirmError ||
          (isAr
            ? 'أدخل كلمة مرور قوية (8 أحرف على الأقل).'
            : isFr
            ? 'Choisissez un mot de passe solide (8 caractères min.).'
            : 'Choose a strong password (at least 8 characters).')
      );
      return;
    }
    setPwBusy(true);
    try {
      const res = await authService.setInitialPassword({
        password: pwValue,
        confirmPassword: pwConfirm,
        email,
        language,
      });
      if (!res.ok && !res.alreadySet) {
        setPwError(res.error || 'Could not save password.');
        return;
      }
      onPasswordSetupDone();
      advanceAfter('password', 160);
    } finally {
      setPwBusy(false);
    }
  };

  const visibleNodes = introStage >= 2 ? sequence.slice(0, unlockedMaxIndex + 1) : [];

  const greetingLine1 = isAr
    ? 'مرحباً، معك أتريوم.'
    : isFr
    ? "Bonjour, c'est Atrium."
    : "Hi, it's Atrium.";
  const greetingLine2 = isAr
    ? 'لنتحدث عن نشاطك التجاري.'
    : isFr
    ? 'Parlons de votre activité.'
    : "Let's talk about your business.";

  const stepDisplayNumber = String(activeIndex + 1).padStart(2, '0');
  const totalDisplayNumber = String(sequence.length).padStart(2, '0');

  const showLocationsQ = isPhase2_5Enabled() && teamScale !== 'large';
  const showWebsiteQ = isWebsitesModuleEnabled();
  const showTasksQ = isTasksModuleEnabled();
  const categoryQuestions = useMemo(
    () => CATEGORY_TAILORING_QUESTIONS[activeCategory] || [],
    [activeCategory]
  );

  const comparisonMatrix = useMemo(
    () => buildPaywallComparisonMatrix(language),
    [language]
  );

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      data-testid="onb-dialogue-flow"
      className="fixed inset-0 z-20 bg-[#FFFFFF] text-[#14110F] flex flex-col"
    >
      {/* Ultra-minimal floating top bar: Atrium mark left, quiet text language & step counter right */}
      <header className="shrink-0 w-full px-6 sm:px-10 pt-5 pb-3 flex items-center justify-between gap-4 bg-[#FFFFFF]/95 backdrop-blur-sm">
        <a
          href={landingPageUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={isAr ? 'الانتقال إلى موقع أتريوم' : isFr ? 'Aller sur le site Atrium' : 'Go to Atrium website'}
          className="inline-flex items-center shrink-0 hover:opacity-75 transition-opacity focus-visible:outline-none"
        >
          <AtriumInteractiveLogo
            height={28}
            triggerKey={activeNodeId || 'intro'}
            isReducedMotion={isReducedMotion}
          />
        </a>

        <div className="flex items-center gap-5 shrink-0 text-[13px] leading-none">
          <div
            role="group"
            aria-label={isAr ? 'اللغة' : isFr ? 'Langue' : 'Language'}
            className="flex items-center gap-2.5"
          >
            {(
              [
                { code: 'fr', label: 'FR' },
                { code: 'ar', label: 'AR' },
                { code: 'en', label: 'EN' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onSelectLanguage(opt.code)}
                className={`bg-transparent border-0 p-0 shadow-none cursor-pointer transition-colors ${
                  language === opt.code
                    ? 'font-semibold text-[#14110F]'
                    : 'font-normal text-[#9A948E] hover:text-[#14110F]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {introStage >= 2 && (
            <span className="tabular-nums text-[#9A948E]" aria-live="polite">
              {stepDisplayNumber} / {totalDisplayNumber}
            </span>
          )}

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="hidden sm:inline bg-transparent border-0 p-0 shadow-none cursor-pointer text-[#9A948E] hover:text-[#14110F] transition-colors"
            >
              {isAr ? 'خروج' : isFr ? 'Sortir' : 'Sign out'}
            </button>
          )}
        </div>
      </header>

      {/* Single centered white conversation canvas — pure typography, zero buttons */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10"
      >
        <div className="mx-auto w-full max-w-[660px] pt-[clamp(48px,12dvh,120px)] pb-[38dvh] flex flex-col gap-10">
          {/* Opening Typed Greeting */}
          <div className="flex flex-col gap-2">
            <TypedPrompt
              as="h1"
              text={greetingLine1}
              active={introStage === 0}
              instant={isReducedMotion}
              charDelayMs={24}
              startDelayMs={140}
              onComplete={() => setIntroStage(1)}
              className="text-[clamp(26px,3.2vw,38px)] leading-[1.16] tracking-[-0.025em] rtl:tracking-normal font-bold text-[#14110F]"
            />
            {introStage >= 1 && (
              <TypedPrompt
                as="p"
                text={greetingLine2}
                active={introStage === 1}
                instant={isReducedMotion}
                charDelayMs={20}
                startDelayMs={180}
                onComplete={() => {
                  window.setTimeout(() => setIntroStage(2), isReducedMotion ? 0 : 240);
                }}
                className="text-[clamp(20px,2.2vw,26px)] leading-[1.3] tracking-[-0.02em] rtl:tracking-normal font-normal text-[#6E6A65]"
              />
            )}
          </div>

          {/* Progressive Dialogue Turns */}
          {visibleNodes.map((nodeId) => {
            const isActive = nodeId === activeNodeId;
            const isPromptDone = isReducedMotion || Boolean(promptReadyFor[nodeId]);
            const showBody = isActive && isPromptDone;

            return (
              <section
                key={nodeId}
                data-dialogue-node={nodeId}
                className={`flex flex-col gap-4 transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                }`}
              >
                <TypedPrompt
                  as="h2"
                  text={promptCopy(nodeId)}
                  active={isActive && !promptReadyFor[nodeId]}
                  instant={isReducedMotion || !isActive || Boolean(promptReadyFor[nodeId])}
                  charDelayMs={17}
                  startDelayMs={60}
                  onComplete={() => markPromptReady(nodeId)}
                  className={`text-[clamp(19px,2vw,23px)] leading-[1.32] tracking-[-0.018em] rtl:tracking-normal font-bold ${
                    isActive ? 'text-[#14110F]' : 'text-[#5A5651]'
                  }`}
                />

                {/* Locked past answer */}
                {!isActive && (
                  <LockedAnswer
                    text={lockedAnswerText(nodeId)}
                    editHint={editHint}
                    onEdit={() => jumpToEdit(nodeId)}
                  />
                )}

                {/* Active Turn Body — zero button chrome, pure typographic choices & underline inputs */}
                {showBody && (
                  <div
                    className={`flex flex-col gap-1.5 ${
                      isReducedMotion ? '' : 'animate-[obCascadeReveal_260ms_cubic-bezier(0.22,1,0.36,1)_both]'
                    }`}
                  >
                    {nodeId === 'password' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handlePasswordSubmit();
                        }}
                        className="flex flex-col gap-4 max-w-[380px] pt-1"
                      >
                        <input
                          type="password"
                          autoFocus
                          value={pwValue}
                          onChange={(e) => {
                            setPwValue(e.target.value);
                            if (pwError) setPwError(null);
                          }}
                          placeholder={isAr ? 'كلمة المرور الجديدة' : isFr ? 'Nouveau mot de passe' : 'New password'}
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[16px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-colors"
                        />
                        <input
                          type="password"
                          value={pwConfirm}
                          onChange={(e) => {
                            setPwConfirm(e.target.value);
                            if (pwError) setPwError(null);
                          }}
                          placeholder={isAr ? 'تأكيد كلمة المرور' : isFr ? 'Confirmer le mot de passe' : 'Confirm password'}
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[16px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-colors"
                        />
                        {pwError && (
                          <p role="alert" className="text-[13.5px] text-[#B83A10]">
                            {pwError}
                          </p>
                        )}
                        <div className="pt-1">
                          <TextChoice
                            selected
                            label={
                              pwBusy
                                ? isAr ? 'جارٍ الحفظ…' : isFr ? 'Enregistrement…' : 'Saving…'
                                : isAr ? 'حفظ والمتابعة ←' : isFr ? 'Enregistrer et continuer →' : 'Save & continue →'
                            }
                            onClick={() => void handlePasswordSubmit()}
                          />
                        </div>
                      </form>
                    )}

                    {nodeId === 'frustration' &&
                      frustrationOptions.map((opt) => (
                        <TextChoice
                          key={opt.id}
                          label={opt.label}
                          selected={primaryFrustration === opt.id}
                          onClick={() => {
                            onSelectFrustration(opt.id);
                            advanceAfter('frustration');
                          }}
                        />
                      ))}

                    {nodeId === 'goal' &&
                      goalOptions.map((opt) => (
                        <TextChoice
                          key={opt.id}
                          label={opt.label}
                          selected={selectedGoalId === opt.id}
                          onClick={() => {
                            onSelectGoal(opt.id);
                            advanceAfter('goal');
                          }}
                          secondaryAction={
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenGoalPreview(opt.id);
                              }}
                              className="bg-transparent border-0 p-0 shadow-none cursor-pointer text-[13.5px] text-[#9A948E] hover:text-[#14110F] transition-colors whitespace-nowrap"
                            >
                              {isAr ? 'معاينة' : isFr ? 'aperçu' : 'preview'}
                            </button>
                          }
                        />
                      ))}

                    {nodeId === 'workflow' &&
                      workflowOptions.map((opt) => (
                        <TextChoice
                          key={opt.id}
                          label={opt.label}
                          selected={dailyWorkflow === opt.id}
                          onClick={() => {
                            onSelectWorkflow(opt.id);
                            advanceAfter('workflow');
                          }}
                        />
                      ))}

                    {nodeId === 'team_scale' &&
                      teamOptions.map(({ id, tier }) => (
                        <TextChoice
                          key={id}
                          testId={`onb-size-${id}`}
                          label={tier.label[langKey]}
                          trailing={tier.headcountRange[langKey]}
                          selected={teamScale === id}
                          onClick={() => {
                            onSelectTeamScale(id);
                            advanceAfter('team_scale');
                          }}
                        />
                      ))}

                    {nodeId === 'settlement' &&
                      settlementOptions.map((opt) => (
                        <TextChoice
                          key={opt.id}
                          label={opt.label}
                          selected={settlementStyle === opt.id}
                          onClick={() => {
                            onSelectSettlement(opt.id);
                            advanceAfter('settlement');
                          }}
                        />
                      ))}

                    {nodeId === 'trade' && (
                      <div className="flex flex-col gap-3 pt-1 max-w-[460px]">
                        <input
                          type="text"
                          autoFocus
                          value={catalogSearchQuery}
                          onChange={(e) => {
                            setSkippedTrade(false);
                            onChangeCatalogSearchQuery(e.target.value);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const query = catalogSearchQuery.trim();
                              if (!query) {
                                setSkippedTrade(true);
                                advanceAfter('trade');
                                return;
                              }
                              const best = topTradeMatches[0];
                              if (best) {
                                setSkippedTrade(false);
                                onSelectTrade(best);
                              } else {
                                setSkippedTrade(false);
                                onSelectTrade({
                                  id: `custom_${Date.now()}`,
                                  category: 'project_milestone',
                                  name: { fr: query, ar: query, en: query },
                                  badge: { fr: 'Sur mesure', ar: 'مخصص', en: 'Custom' },
                                  keywords: [query.toLowerCase()],
                                });
                              }
                              advanceAfter('trade');
                            }
                          }}
                          placeholder={
                            isAr
                              ? 'مثال: عيادة، مطعم، مقاولات…'
                              : isFr
                              ? 'Ex : salon, restaurant, BTP…'
                              : 'e.g. clinic, salon, agency…'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[17px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-colors"
                        />

                        {catalogSearchQuery.trim().length > 0 && (
                          <div className="flex flex-col gap-1 pt-1">
                            {topTradeMatches.length > 0 ? (
                              topTradeMatches.map((trade) => {
                                const title = isAr
                                  ? trade.name.ar
                                  : isFr
                                  ? trade.name.fr
                                  : trade.name.en;
                                return (
                                  <TextChoice
                                    key={trade.id}
                                    label={title}
                                    selected={selectedTrade?.id === trade.id}
                                    onClick={() => {
                                      setSkippedTrade(false);
                                      onSelectTrade(trade);
                                      advanceAfter('trade');
                                    }}
                                  />
                                );
                              })
                            ) : (
                              <TextChoice
                                label={
                                  isAr
                                    ? `متابعة بـ «${catalogSearchQuery.trim()}»`
                                    : isFr
                                    ? `Continuer avec « ${catalogSearchQuery.trim()} »`
                                    : `Continue with “${catalogSearchQuery.trim()}”`
                                }
                                onClick={() => {
                                  const query = catalogSearchQuery.trim();
                                  setSkippedTrade(false);
                                  onSelectTrade({
                                    id: `custom_${Date.now()}`,
                                    category: 'project_milestone',
                                    name: { fr: query, ar: query, en: query },
                                    badge: { fr: 'Sur mesure', ar: 'مخصص', en: 'Custom' },
                                    keywords: [query.toLowerCase()],
                                  });
                                  advanceAfter('trade');
                                }}
                              />
                            )}
                          </div>
                        )}

                        <div className="pt-1">
                          <TextChoice
                            subtle
                            label={isAr ? 'تخطي هذا السؤال ←' : isFr ? 'Passer cette question →' : 'Skip for now →'}
                            onClick={() => {
                              setSkippedTrade(true);
                              advanceAfter('trade');
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {nodeId === 'referral' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0.5 pt-1">
                        {referralSources.map((src) => (
                          <TextChoice
                            key={src.id}
                            label={isAr ? src.labelAr : isFr ? src.labelFr : src.labelEn}
                            selected={referralSource === src.id}
                            onClick={() => {
                              onSelectReferral(src.id);
                              advanceAfter('referral');
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {nodeId === 'category' && (
                      <div className="flex flex-col gap-2 pt-1">
                        {hasDiscoveryCategorySignal && !showAllCategories && (
                          <>
                            <TextChoice
                              selected
                              label={
                                isAr
                                  ? `اعتماد ${categoryTitleFor(derivedCategory)}`
                                  : isFr
                                  ? `Choisir ${categoryTitleFor(derivedCategory)}`
                                  : `Use ${categoryTitleFor(derivedCategory)}`
                              }
                              onClick={() => {
                                onSelectCategory(derivedCategory);
                                advanceAfter('category');
                              }}
                              secondaryAction={
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenCategoryDetails(derivedCategory);
                                  }}
                                  className="bg-transparent border-0 p-0 shadow-none cursor-pointer text-[13.5px] text-[#9A948E] hover:text-[#14110F] transition-colors whitespace-nowrap"
                                >
                                  {isAr ? 'تفاصيل' : isFr ? 'détails' : 'details'}
                                </button>
                              }
                            />
                            <TextChoice
                              subtle
                              label={
                                isAr
                                  ? 'عرض كل القطاعات الـ 16'
                                  : isFr
                                  ? 'Voir les 16 secteurs'
                                  : 'See all 16 sectors'
                              }
                              onClick={() => setShowAllCategories(true)}
                            />
                          </>
                        )}

                        {(!hasDiscoveryCategorySignal || showAllCategories) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0.5 pt-1">
                            {orderedCategories.map((cat) => (
                              <TextChoice
                                key={cat}
                                selected={manualCategoryOverride === cat}
                                label={categoryTitleFor(cat)}
                                onClick={() => {
                                  onSelectCategory(cat);
                                  setShowAllCategories(false);
                                  advanceAfter('category');
                                }}
                                secondaryAction={
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onOpenCategoryDetails(cat);
                                    }}
                                    className="bg-transparent border-0 p-0 shadow-none cursor-pointer text-[12.5px] text-[#9A948E] hover:text-[#14110F] transition-colors"
                                  >
                                    {isAr ? 'عرض' : isFr ? 'voir' : 'view'}
                                  </button>
                                }
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {nodeId === 'tailor' && (
                      <div className="flex flex-col gap-5 pt-1">
                        {showLocationsQ && (
                          <div className="flex flex-col gap-1">
                            <span className="text-[13px] text-[#8E8983]">
                              {isAr ? 'الفروع' : isFr ? 'Sites' : 'Locations'}
                            </span>
                            {(
                              [
                                { id: 'single' as LocationSetupMode, label: isAr ? 'موقع واحد فقط' : isFr ? 'Un seul site' : 'One location' },
                                { id: 'multi' as LocationSetupMode, label: isAr ? 'عدة فروع أو مواقع' : isFr ? 'Plusieurs sites' : 'Multiple branches' },
                              ] as const
                            ).map((opt) => (
                              <TextChoice
                                key={opt.id}
                                selected={tailorAnswers.locations === opt.id}
                                label={opt.label}
                                onClick={() =>
                                  onChangeTailorAnswers({
                                    ...tailorAnswers,
                                    locations: opt.id,
                                  })
                                }
                              />
                            ))}
                          </div>
                        )}

                        {showWebsiteQ && (
                          <div className="flex flex-col gap-1">
                            <span className="text-[13px] text-[#8E8983]">
                              {isAr ? 'الموقع الإلكتروني' : isFr ? 'Site web' : 'Website'}
                            </span>
                            {(
                              [
                                { id: 'build' as WebsiteSetupMode, label: isAr ? 'إنشاء موقع في أتريوم' : isFr ? 'Créer mon site sur Atrium' : 'Build one in Atrium' },
                                { id: 'have_one' as WebsiteSetupMode, label: isAr ? 'لدي موقع بالفعل' : isFr ? "J'ai déjà un site" : 'I already have one' },
                                { id: 'not_needed' as WebsiteSetupMode, label: isAr ? 'لا أحتاجه حالياً' : isFr ? 'Pas besoin pour le moment' : 'Not needed right now' },
                              ] as const
                            ).map((opt) => (
                              <TextChoice
                                key={opt.id}
                                selected={tailorAnswers.websiteMode === opt.id}
                                label={opt.label}
                                onClick={() =>
                                  onChangeTailorAnswers({
                                    ...tailorAnswers,
                                    websiteMode: opt.id,
                                  })
                                }
                              />
                            ))}
                          </div>
                        )}

                        {showTasksQ && (
                          <div className="flex flex-col gap-1">
                            <span className="text-[13px] text-[#8E8983]">
                              {isAr ? 'المهام اليومية' : isFr ? 'Tâches quotidiennes' : 'Daily tasks'}
                            </span>
                            <TextChoice
                              selected={tailorAnswers.useTasks}
                              label={
                                tailorAnswers.useTasks
                                  ? isAr ? 'تفعيل شاشة المهام والروتين' : isFr ? 'Activer Tâches & routines' : 'Keep Tasks & routines enabled'
                                  : isAr ? 'إخفاء المهام حالياً' : isFr ? 'Masquer Tâches pour le moment' : 'Hide Tasks for now'
                              }
                              onClick={() =>
                                onChangeTailorAnswers({
                                  ...tailorAnswers,
                                  useTasks: !tailorAnswers.useTasks,
                                })
                              }
                            />
                          </div>
                        )}

                        {categoryQuestions.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <span className="text-[13px] text-[#8E8983]">
                              {isAr ? 'تفاصيل النشاط' : isFr ? 'Votre activité' : 'Your workflow'}
                            </span>
                            {categoryQuestions.map((q) => {
                              const checked =
                                tailorAnswers.categoryAnswers[q.id] !== undefined
                                  ? tailorAnswers.categoryAnswers[q.id]
                                  : q.defaultValue;
                              return (
                                <TextChoice
                                  key={q.id}
                                  selected={checked}
                                  label={q.label[language] || q.label.en}
                                  onClick={() =>
                                    onChangeTailorAnswers({
                                      ...tailorAnswers,
                                      categoryAnswers: {
                                        ...tailorAnswers.categoryAnswers,
                                        [q.id]: !checked,
                                      },
                                    })
                                  }
                                />
                              );
                            })}
                          </div>
                        )}

                        <p className="text-[13.5px] leading-[21px] text-[#8E8983] pt-1">
                          {isAr
                            ? `سيتم تفعيل ${tailorPlan.activeScreens.length + 1} شاشة: الرئيسية، `
                            : isFr
                            ? `${tailorPlan.activeScreens.length + 1} écrans activés : Accueil, `
                            : `${tailorPlan.activeScreens.length + 1} screens ready: Home, `}
                          {tailorPlan.activeScreens.map((s) => s.label[language] || s.label.en).join(' · ')}
                        </p>

                        <div className="pt-1">
                          <TextChoice
                            selected
                            label={isAr ? 'متابعة ←' : isFr ? 'Continuer →' : 'Continue →'}
                            onClick={() => advanceAfter('tailor')}
                          />
                        </div>
                      </div>
                    )}

                    {nodeId === 'business' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (onValidateStage9()) advanceAfter('business');
                        }}
                        className="flex flex-col gap-4 max-w-[440px] pt-1"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={workspaceName}
                          onChange={(e) => onChangeWorkspaceName(e.target.value)}
                          placeholder={
                            isAr ? 'اسم المؤسسة أو النشاط' : isFr ? 'Nom de l’entreprise' : 'Business name'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[17px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-colors"
                        />
                        <input
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => onChangePhone(e.target.value)}
                          placeholder={
                            isAr ? 'رقم الهاتف (0550...)' : isFr ? 'Téléphone (0550...)' : 'Phone (0550...)'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[17px] tabular-nums text-[#14110F] placeholder:text-[#9A948E] outline-none transition-colors text-start"
                        />
                        <input
                          type="text"
                          value={branchAddress}
                          onChange={(e) => onChangeBranchAddress(e.target.value)}
                          placeholder={
                            isAr ? 'العنوان (اختياري)' : isFr ? 'Adresse (optionnel)' : 'Address (optional)'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[16px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-colors"
                        />
                        <select
                          value={wilayaCode}
                          onChange={(e) => onChangeWilayaCode(e.target.value)}
                          aria-label={isAr ? 'الولاية' : isFr ? 'Wilaya' : 'Wilaya'}
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[16px] text-[#14110F] outline-none transition-colors cursor-pointer"
                        >
                          {wilayaOptions.map((w) => (
                            <option key={w.value} value={w.value}>
                              {w.label}
                            </option>
                          ))}
                        </select>

                        {stage9Error && (
                          <p role="alert" className="text-[13.5px] text-[#B83A10]">
                            {stage9Error}
                          </p>
                        )}

                        <div className="pt-2">
                          <TextChoice
                            selected
                            label={isAr ? 'متابعة ←' : isFr ? 'Continuer →' : 'Continue →'}
                            onClick={() => {
                              if (onValidateStage9()) advanceAfter('business');
                            }}
                          />
                        </div>
                      </form>
                    )}

                    {nodeId === 'plan' && (
                      <div className="flex flex-col gap-2 pt-1">
                        <TextChoice
                          testId="onb-free-trial-cta"
                          selected={pendingPlanLaunch.isTrial && !appliedVoucherCode}
                          label={
                            isAr
                              ? 'بدء تجربة مجانية لمدة 14 يوماً'
                              : isFr
                              ? 'Démarrer l’essai gratuit de 14 jours'
                              : 'Start my 14-day free trial'
                          }
                          onClick={() => {
                            setPendingPlanLaunch({
                              planTier: 'free',
                              billingCycle: 'monthly',
                              voucherCode: undefined,
                              isTrial: true,
                            });
                            setChosenPlanSummary(
                              isAr
                                ? 'تجربة مجانية 14 يوماً'
                                : isFr
                                ? 'Essai gratuit 14 jours'
                                : '14-day free trial'
                            );
                            advanceAfter('plan');
                          }}
                        />

                        <TextChoice
                          subtle
                          label={
                            isAr
                              ? 'لدي رمز ترخيص'
                              : isFr
                              ? "J'ai une clé de licence"
                              : 'I have a license key'
                          }
                          onClick={() => setShowLicenseInput((v) => !v)}
                        />

                        {showLicenseInput && (
                          <div className="flex flex-col gap-2.5 py-2 max-w-[440px]">
                            <input
                              type="text"
                              dir="ltr"
                              value={licenseKeyInput}
                              onChange={(e) => onChangeLicenseKeyInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (onApplyLicenseKey()) {
                                    const tier = appliedVoucherTier || selectedPlanTier;
                                    const cycle = appliedVoucherCycle || selectedBillingCycle;
                                    setPendingPlanLaunch({
                                      planTier: tier,
                                      billingCycle: cycle,
                                      voucherCode: licenseKeyInput.trim().toUpperCase(),
                                      isTrial: false,
                                    });
                                    setChosenPlanSummary(`${TIER_CATALOG_SPECS[tier].name} · ${cycle}`);
                                    advanceAfter('plan');
                                  }
                                }
                              }}
                              placeholder="ATR-GROWTH-YR-..."
                              className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] py-2 text-[15px] tabular-nums text-[#14110F] placeholder:text-[#9A948E] outline-none"
                            />
                            {licenseKeyError && (
                              <p role="alert" className="text-[13px] text-[#B83A10]">
                                {licenseKeyError}
                              </p>
                            )}
                            <TextChoice
                              selected
                              label={isAr ? 'تفعيل المفتاح ←' : isFr ? 'Activer la clé →' : 'Activate key →'}
                              onClick={() => {
                                if (onApplyLicenseKey()) {
                                  const tier = appliedVoucherTier || selectedPlanTier;
                                  const cycle = appliedVoucherCycle || selectedBillingCycle;
                                  setPendingPlanLaunch({
                                    planTier: tier,
                                    billingCycle: cycle,
                                    voucherCode: licenseKeyInput.trim().toUpperCase(),
                                    isTrial: false,
                                  });
                                  setChosenPlanSummary(`${TIER_CATALOG_SPECS[tier].name} · ${cycle}`);
                                  advanceAfter('plan');
                                }
                              }}
                            />
                          </div>
                        )}

                        <TextChoice
                          subtle
                          label={
                            showPlanMatrix
                              ? isAr ? 'إخفاء مقارنة الباقات' : isFr ? 'Masquer les forfaits' : 'Hide plan details'
                              : isAr ? 'مقارنة الباقات والأسعار' : isFr ? 'Comparer les forfaits' : 'Compare plans & pricing'
                          }
                          onClick={() => setShowPlanMatrix((v) => !v)}
                        />

                        {showPlanMatrix && (
                          <div className="flex flex-col gap-4 pt-3 pb-1 border-t border-[#14110F]/10">
                            <div className="flex items-center gap-4 text-[13.5px]">
                              {(['monthly', 'yearly'] as BillingCycleKey[]).map((cycle) => (
                                <button
                                  key={cycle}
                                  type="button"
                                  onClick={() => onSelectBillingCycle(cycle)}
                                  className={`bg-transparent border-0 p-0 shadow-none cursor-pointer ${
                                    selectedBillingCycle === cycle
                                      ? 'font-semibold text-[#14110F] underline underline-offset-4'
                                      : 'text-[#8E8983] hover:text-[#14110F]'
                                  }`}
                                >
                                  {cycle === 'yearly'
                                    ? isAr ? 'سنوي' : isFr ? 'Annuel' : 'Yearly'
                                    : isAr ? 'شهري' : isFr ? 'Mensuel' : 'Monthly'}
                                </button>
                              ))}
                            </div>
                            <div className="flex flex-col gap-2">
                              {PAID_TIER_ORDER.map((tierKey) => {
                                const spec = TIER_CATALOG_SPECS[tierKey];
                                const amount =
                                  selectedBillingCycle === 'yearly'
                                    ? Math.round(spec.yearlyDzd / 12)
                                    : spec.monthlyDzd;
                                const savings = getTierCycleSavings(tierKey);
                                const pct =
                                  selectedBillingCycle === 'yearly'
                                    ? savings.annualDiscountPercent
                                    : 0;
                                return (
                                  <TextChoice
                                    key={tierKey}
                                    selected={selectedPlanTier === tierKey}
                                    label={spec.name}
                                    trailing={`${formatLicensingAmount(amount, language)} / mo${
                                      pct > 0 ? ` · -${pct}%` : ''
                                    }`}
                                    onClick={() => {
                                      onSelectPlanTier(tierKey);
                                      setShowLicenseInput(true);
                                    }}
                                  />
                                );
                              })}
                            </div>
                            <div className="text-[12.5px] leading-[19px] text-[#8E8983]">
                              {comparisonMatrix.slice(0, 4).map((row) => (
                                <div key={row.key} className="flex justify-between gap-4 py-1 border-b border-[#14110F]/6">
                                  <span>{row.label[language] || row.label.en}</span>
                                  <span className="tabular-nums text-[#14110F]">
                                    {row.values[selectedPlanTier]}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {nodeId === 'appearance' && (
                      <div className="flex flex-col gap-6 pt-1">
                        <div className="flex flex-wrap items-center gap-6">
                          {(
                            [
                              { mode: 'light' as AppThemeMode, label: isAr ? 'فاتح' : isFr ? 'Clair' : 'Light' },
                              { mode: 'dark' as AppThemeMode, label: isAr ? 'داكن' : isFr ? 'Sombre' : 'Dark' },
                              { mode: 'auto' as AppThemeMode, label: isAr ? 'تلقائي' : isFr ? 'Automatique' : 'System auto' },
                            ] as const
                          ).map((opt) => (
                            <TextChoice
                              key={opt.mode}
                              selected={themeMode === opt.mode}
                              label={opt.label}
                              onClick={(e) => onSelectThemeMode(opt.mode, e)}
                            />
                          ))}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-0.5">
                          {PALETTE_LIST.map((pal) => (
                            <TextChoice
                              key={pal.id}
                              selected={palette === pal.id}
                              label={pal.labels[language] || pal.labels.en}
                              trailing={
                                <span
                                  data-pal={pal.id}
                                  data-theme={theme}
                                  data-mode={theme}
                                  aria-hidden="true"
                                  className="inline-flex overflow-hidden shrink-0"
                                  style={{ width: 20, height: 8 }}
                                >
                                  <span style={{ backgroundColor: 'var(--app)' }} className="w-1/3 h-full" />
                                  <span style={{ backgroundColor: 'var(--pri)' }} className="w-1/3 h-full" />
                                  <span style={{ backgroundColor: 'var(--ink)' }} className="w-1/3 h-full" />
                                </span>
                              }
                              onClick={(e) => onSelectPalette(pal.id, e)}
                            />
                          ))}
                        </div>

                        <div className="pt-4">
                          <button
                            id="onb-step-11-launch"
                            type="button"
                            disabled={isLaunchingToDashboard}
                            onClick={() => onLaunchWorkspace(pendingPlanLaunch)}
                            className="inline-flex items-baseline gap-2.5 bg-transparent border-0 p-0 shadow-none cursor-pointer text-[clamp(22px,2.4vw,28px)] leading-[1.2] tracking-[-0.02em] rtl:tracking-normal font-bold text-[#14110F] underline decoration-[1.5px] underline-offset-[6px] hover:opacity-65 disabled:opacity-40 transition-opacity focus-visible:outline-none"
                            style={{ fontFamily: 'var(--auth-font-display)' }}
                          >
                            <span>
                              {isLaunchingToDashboard
                                ? isAr ? 'جارٍ فتح مساحة عملك…' : isFr ? 'Ouverture de votre espace…' : 'Opening your workspace…'
                                : isAr ? 'دخول مساحة العمل ←' : isFr ? 'Entrer dans mon espace →' : 'Launch my workspace →'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          <div ref={bottomAnchorRef} className="h-4 shrink-0" />
        </div>
      </div>
    </div>
  );
};
