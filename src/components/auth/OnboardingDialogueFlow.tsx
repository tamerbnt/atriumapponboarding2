import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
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
import { OnbSelect } from './OnboardingRowSystem';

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
  selectedFrustrations?: FrustrationId[];
  onSelectFrustration: (id: FrustrationId) => void;
  onToggleFrustration?: (id: FrustrationId) => void;
  selectedGoalId: UniversalStrategicGoalId | null;
  selectedGoalIds?: UniversalStrategicGoalId[];
  onSelectGoal: (id: UniversalStrategicGoalId) => void;
  onToggleGoal?: (id: UniversalStrategicGoalId) => void;
  onOpenGoalPreview: (id: UniversalStrategicGoalId) => void;
  dailyWorkflow: DailyWorkflowId | null;
  selectedWorkflows?: DailyWorkflowId[];
  onSelectWorkflow: (id: DailyWorkflowId) => void;
  onToggleWorkflow?: (id: DailyWorkflowId) => void;
  teamScale: OnboardingTeamScale | null;
  onSelectTeamScale: (id: OnboardingTeamScale) => void;
  settlementStyle: SettlementStyleId | null;
  selectedSettlements?: SettlementStyleId[];
  onSelectSettlement: (id: SettlementStyleId) => void;
  onToggleSettlement?: (id: SettlementStyleId) => void;
  catalogSearchQuery: string;
  onChangeCatalogSearchQuery: (q: string) => void;
  topTradeMatches: CatalogBusinessTrade[];
  selectedTrade: CatalogBusinessTrade | null;
  onSelectTrade: (trade: CatalogBusinessTrade) => void;
  referralSources: ReferralSourceItem[];
  referralSource: string | null;
  selectedReferralSources?: string[];
  onSelectReferral: (id: string) => void;
  onToggleReferral?: (id: string) => void;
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
  | 'language'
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

const INFERENCE_NODES: ReadonlySet<DialogueNodeId> = new Set([
  'frustration',
  'goal',
  'workflow',
  'team_scale',
  'settlement',
  'trade',
]);

function splitRevealTokens(text: string, byWord: boolean): string[] {
  if (!text) return [];
  if (byWord) {
    return text.match(/\S+\s*/g) || [text];
  }
  return Array.from(text);
}

function getTokenDelayMs(token: string, baseDelayMs: number, byWord: boolean): number {
  const trimmed = token.trimEnd();
  const last = trimmed[trimmed.length - 1] || '';
  if (last === '.' || last === '?' || last === '؟' || last === '!' || last === '—') {
    return baseDelayMs + (byWord ? 110 : 125);
  }
  if (last === ',' || last === '،' || last === ';' || last === ':') {
    return baseDelayMs + (byWord ? 65 : 75);
  }
  if (byWord) return baseDelayMs;
  if (token === ' ') return Math.max(8, Math.round(baseDelayMs * 0.7));
  return baseDelayMs;
}

/**
 * Reflow-free, Arabic-safe typewriter prompt.
 * Reserves the final 1–2 line bounding box via an invisible grid twin so choices below never jump.
 * Reveals word-by-word for RTL/Arabic to keep ligatures shaped cleanly.
 */
const TypedPrompt: React.FC<{
  text: string;
  active: boolean;
  instant: boolean;
  byWord?: boolean;
  skipSignal?: number;
  charDelayMs?: number;
  startDelayMs?: number;
  onComplete?: () => void;
  className?: string;
  as?: 'p' | 'h1' | 'h2' | 'span';
}> = ({
  text,
  active,
  instant,
  byWord = false,
  skipSignal = 0,
  charDelayMs = 14,
  startDelayMs = 0,
  onComplete,
  className = '',
  as = 'p',
}) => {
  const tokens = useMemo(() => splitRevealTokens(text, byWord), [text, byWord]);
  const total = tokens.length;
  const [count, setCount] = useState<number>(instant || !active ? total : 0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const completedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishImmediately = useCallback(() => {
    setCount(total);
    setIsPaused(false);
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [total]);

  // Snap to complete when parent broadcasts a skip signal (Space / Enter while typing)
  const prevSkipRef = useRef(skipSignal);
  useEffect(() => {
    if (skipSignal !== prevSkipRef.current) {
      prevSkipRef.current = skipSignal;
      if (active && !instant && count < total) {
        finishImmediately();
      }
    }
  }, [skipSignal, active, instant, count, total, finishImmediately]);

  // Finish cleanly if the tab goes into the background so users never return to a half-typed line
  useEffect(() => {
    if (!active || instant) return;
    const onVisibility = () => {
      if (document.hidden && !completedRef.current) {
        finishImmediately();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [active, instant, finishImmediately]);

  useEffect(() => {
    completedRef.current = false;
    setIsPaused(false);
    if (instant || total === 0) {
      setCount(total);
      if (active) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }
    if (!active) {
      setCount(total);
      return;
    }

    setCount(0);
    let idx = 0;
    let timerId: number | null = null;
    let cancelled = false;
    const effectiveBase = byWord ? Math.max(38, charDelayMs * 3) : charDelayMs;

    const scheduleNext = () => {
      if (cancelled) return;
      const currentToken = tokens[idx] ?? '';
      const delay = getTokenDelayMs(currentToken, effectiveBase, byWord);
      setIsPaused(delay > effectiveBase + 25);
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        idx += 1;
        setCount(Math.min(total, idx));
        if (idx >= total) {
          setIsPaused(false);
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }
          return;
        }
        scheduleNext();
      }, delay);
    };

    timerId = window.setTimeout(scheduleNext, startDelayMs);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [tokens, total, active, instant, byWord, charDelayMs, startDelayMs]);

  const isTyping = active && !instant && count < total;
  const visibleText = useMemo(
    () => (count >= total ? text : tokens.slice(0, count).join('')),
    [count, total, text, tokens]
  );
  const Tag = as;

  return (
    <Tag
      onClick={isTyping ? finishImmediately : undefined}
      className={`grid ${isTyping ? 'cursor-pointer select-none' : ''} ${className}`}
      style={
        as === 'h1' || as === 'h2'
          ? { fontFamily: 'var(--font-display, var(--auth-font-display))' }
          : undefined
      }
    >
      {/* Full text twin reserves exact final wrapping height from frame 0 */}
      <span aria-hidden="true" className="col-start-1 row-start-1 invisible pointer-events-none">
        {text}
      </span>
      <span className="col-start-1 row-start-1">
        <span>{visibleText}</span>
        {!instant && active && (
          <span
            aria-hidden="true"
            className={`onb-dialogue-caret ${isTyping && isPaused ? 'is-paused' : ''} ${
              !isTyping ? 'is-done' : ''
            }`}
          />
        )}
      </span>
    </Tag>
  );
};

/**
 * Unboxed editorial choice row with clear grammar distinguishing:
 * - 'single': pure typographic row with quiet 6px hover/selected dot (auto-advances)
 * - 'multi': crisp 12px hollow monochrome square that fills #14110F with a Check (stays to toggle)
 * - 'toggle': fixed subject label + quiet right-aligned On/Off state word
 * - 'action': commit / continue line
 */
const TextChoice: React.FC<{
  label: React.ReactNode;
  trailing?: React.ReactNode;
  selected?: boolean;
  dimmed?: boolean;
  mode?: 'single' | 'multi' | 'action' | 'toggle';
  stateLabel?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  testId?: string;
  secondaryAction?: React.ReactNode;
  subtle?: boolean;
}> = ({
  label,
  trailing,
  selected = false,
  dimmed = false,
  mode = 'single',
  stateLabel,
  onClick,
  testId,
  secondaryAction,
  subtle = false,
}) => {
  const isMulti = mode === 'multi';
  const isToggle = mode === 'toggle';

  return (
    <div
      data-onb-choice-row="true"
      className={`flex items-baseline justify-between gap-4 py-[3px] min-h-[34px] transition-opacity duration-200 ${
        dimmed ? 'opacity-25 pointer-events-none' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        data-testid={testId}
        data-onb-choice="true"
        data-choice-mode={mode}
        aria-pressed={selected}
        onClick={onClick}
        className={`group/choice inline-flex items-baseline gap-2.5 text-start bg-transparent border-0 p-0 shadow-none cursor-pointer transition-colors duration-150 focus-visible:outline-none ${
          subtle
            ? 'text-[14.5px] leading-[22px] text-[#8E8983] hover:text-[#14110F] focus-visible:text-[#14110F] data-[kb-active=true]:text-[#14110F]'
            : selected
            ? 'text-[17px] leading-[26px] font-medium text-[#14110F]'
            : 'text-[17px] leading-[26px] font-normal text-[#6E6A65] hover:text-[#14110F] focus-visible:text-[#14110F] data-[kb-active=true]:text-[#14110F]'
        }`}
      >
        {isMulti ? (
          <span
            aria-hidden="true"
            className={`inline-flex items-center justify-center w-[13px] h-[13px] shrink-0 translate-y-[1.5px] border transition-colors duration-150 ${
              selected
                ? 'bg-[#14110F] border-[#14110F] text-[#FFFFFF]'
                : 'bg-transparent border-[#14110F]/30 text-transparent group-hover/choice:border-[#14110F]/65 group-focus-visible/choice:border-[#14110F]/65 group-data-[kb-active=true]/choice:border-[#14110F]/65'
            }`}
          >
            <Check size={9} strokeWidth={3} />
          </span>
        ) : isToggle ? (
          <span
            aria-hidden="true"
            className={`inline-block w-[6px] h-[6px] shrink-0 translate-y-[-2px] transition-colors duration-150 ${
              selected
                ? 'bg-[#14110F]'
                : 'bg-[#14110F]/20 group-hover/choice:bg-[#14110F]/45 group-focus-visible/choice:bg-[#14110F]/45 group-data-[kb-active=true]/choice:bg-[#14110F]/45'
            }`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`inline-block w-[6px] h-[6px] shrink-0 translate-y-[-2px] transition-all duration-150 ${
              selected
                ? 'bg-[#14110F] opacity-100 scale-100'
                : 'bg-[#14110F] opacity-0 scale-50 group-hover/choice:opacity-45 group-hover/choice:scale-100 group-focus-visible/choice:opacity-45 group-focus-visible/choice:scale-100 group-data-[kb-active=true]/choice:opacity-45 group-data-[kb-active=true]/choice:scale-100'
            }`}
          />
        )}
        <span className="text-balance">{label}</span>
      </button>
      <div className="flex items-baseline gap-4 shrink-0">
        {isToggle && stateLabel && (
          <span
            className={`text-[13px] leading-[20px] transition-colors ${
              selected ? 'font-medium text-[#14110F]' : 'font-normal text-[#9A948E]'
            }`}
          >
            {stateLabel}
          </span>
        )}
        {trailing && (
          <span className="text-[13.5px] leading-[20px] tabular-nums text-[#8E8983]">
            {trailing}
          </span>
        )}
        {secondaryAction}
      </div>
    </div>
  );
};

/** Locked previous answer row — quiet dot + espresso text + optional contextual micro-ack. */
const LockedAnswer: React.FC<{
  text: string;
  ack?: string;
  onEdit: () => void;
  editHint: string;
}> = ({ text, ack, onEdit, editHint }) => (
  <div className="flex flex-col gap-1.5 items-start">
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
    {ack && (
      <p className="onb-dialogue-ack text-[13.5px] leading-[20px] text-[#8E8983] ps-[16px]">
        {ack}
      </p>
    )}
  </div>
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
  selectedFrustrations,
  onSelectFrustration,
  onToggleFrustration,
  selectedGoalId,
  selectedGoalIds,
  onSelectGoal,
  onToggleGoal,
  onOpenGoalPreview,
  dailyWorkflow,
  selectedWorkflows,
  onSelectWorkflow,
  onToggleWorkflow,
  teamScale,
  onSelectTeamScale,
  settlementStyle,
  selectedSettlements,
  onSelectSettlement,
  onToggleSettlement,
  catalogSearchQuery,
  onChangeCatalogSearchQuery,
  topTradeMatches,
  selectedTrade,
  onSelectTrade,
  referralSources,
  referralSource,
  selectedReferralSources,
  onSelectReferral,
  onToggleReferral,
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
      'language',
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
  const nodeRefs = useRef<Partial<Record<DialogueNodeId, HTMLElement | null>>>({});
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  // Opening greeting sequence: Line 1 -> Line 2 -> Active dialogue step 0
  const [introStage, setIntroStage] = useState<0 | 1 | 2>(isReducedMotion ? 2 : 0);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [unlockedMaxIndex, setUnlockedMaxIndex] = useState<number>(0);
  const [promptReadyFor, setPromptReadyFor] = useState<Record<string, boolean>>({});
  const [skipTypingTick, setSkipTypingTick] = useState<number>(0);
  const [userScrolledAway, setUserScrolledAway] = useState<boolean>(false);
  const [committing, setCommitting] = useState<{ nodeId: DialogueNodeId; choiceKey: string } | null>(null);
  const [editingFromUnlocked, setEditingFromUnlocked] = useState<DialogueNodeId | null>(null);
  // Track skipped steps cleanly so locked transcript lines read accurately
  const [skippedTrade, setSkippedTrade] = useState<boolean>(false);
  const [tailorStepIdx, setTailorStepIdx] = useState<number>(0);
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

  const activeNodeId = sequence[activeIndex];

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current !== null) window.clearTimeout(programmaticTimerRef.current);
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const scrollActiveNodeIntoReadingZone = useCallback(
    (nodeId: DialogueNodeId | undefined, force = false) => {
      const container = scrollRef.current;
      if (!container || !nodeId) return;
      if (!force && userScrolledAway) return;
      const targetEl = nodeRefs.current[nodeId];
      if (!targetEl) return;

      const containerRect = container.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const relativeTop = targetRect.top - containerRect.top + container.scrollTop;
      const desiredOffset = Math.round(container.clientHeight * 0.28);
      const nextTop = Math.max(0, relativeTop - desiredOffset);

      if (Math.abs(container.scrollTop - nextTop) < 12) return;

      isProgrammaticScrollRef.current = true;
      if (programmaticTimerRef.current !== null) window.clearTimeout(programmaticTimerRef.current);
      container.scrollTo({
        top: nextTop,
        behavior: isReducedMotion ? 'auto' : 'smooth',
      });
      programmaticTimerRef.current = window.setTimeout(
        () => {
          isProgrammaticScrollRef.current = false;
        },
        isReducedMotion ? 40 : 480
      );
    },
    [isReducedMotion, userScrolledAway]
  );

  // Subtle tick when external modal confirms category
  const prevCatTickRef = useRef(externalConfirmCategoryTick);
  useEffect(() => {
    if (externalConfirmCategoryTick !== prevCatTickRef.current) {
      prevCatTickRef.current = externalConfirmCategoryTick;
      const catIdx = sequence.indexOf('category');
      if (catIdx >= 0) {
        setShowAllCategories(false);
        setUserScrolledAway(false);
        const nextIdx = Math.min(sequence.length - 1, catIdx + 1);
        setActiveIndex(nextIdx);
        setUnlockedMaxIndex((prev) => Math.max(prev, nextIdx));
      }
    }
  }, [externalConfirmCategoryTick, sequence]);

  // Anchor active turn in the comfortable upper-third reading zone instead of fighting the user with block:'end'
  useEffect(() => {
    if (introStage < 2) return;
    const raf = window.requestAnimationFrame(() => {
      scrollActiveNodeIntoReadingZone(activeNodeId, false);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [introStage, activeIndex, activeNodeId, scrollActiveNodeIntoReadingZone]);

  // Keep section heading anchored cleanly when expanding tall inline panels
  useEffect(() => {
    if (introStage < 2) return;
    if (!showAllCategories && !showLicenseInput && !showPlanMatrix) return;
    const raf = window.requestAnimationFrame(() => {
      scrollActiveNodeIntoReadingZone(activeNodeId, true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [showAllCategories, showLicenseInput, showPlanMatrix, introStage, activeNodeId, scrollActiveNodeIntoReadingZone]);

  // Track manual scroll-away so delayed typing completion never yanks the user back down
  const handleContainerScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;
    const container = scrollRef.current;
    const targetEl = activeNodeId ? nodeRefs.current[activeNodeId] : null;
    if (!container || !targetEl) return;
    const containerRect = container.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const isFarAbove = targetRect.bottom < containerRect.top + 40;
    const isFarBelow = targetRect.top > containerRect.bottom - 80;
    setUserScrolledAway(isFarAbove || isFarBelow);
  }, [activeNodeId]);

  const markPromptReady = useCallback((key: string) => {
    setPromptReadyFor((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const advanceAfter = useCallback(
    (nodeId: DialogueNodeId, delayMs = 240, choiceKey?: string) => {
      const idx = sequence.indexOf(nodeId);
      if (idx < 0 || idx >= sequence.length - 1) return;
      const nextIdx = idx + 1;
      const nextId = sequence[nextIdx];
      setUserScrolledAway(false);
      setEditingFromUnlocked(null);

      const run = () => {
        setCommitting(null);
        setPromptReadyFor((prev) => {
          const copy = { ...prev };
          delete copy[nextId];
          return copy;
        });
        setActiveIndex(nextIdx);
        setUnlockedMaxIndex((prev) => Math.max(prev, nextIdx));
      };

      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);

      if (isReducedMotion || delayMs <= 0) {
        run();
      } else {
        if (choiceKey) {
          setCommitting({ nodeId, choiceKey });
        }
        advanceTimerRef.current = window.setTimeout(run, delayMs);
      }
    },
    [isReducedMotion, sequence]
  );

  const jumpToEdit = useCallback(
    (nodeId: DialogueNodeId) => {
      const idx = sequence.indexOf(nodeId);
      if (idx < 0) return;
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      setCommitting(null);
      setUserScrolledAway(false);
      setEditingFromUnlocked(INFERENCE_NODES.has(nodeId) && unlockedMaxIndex > sequence.indexOf('category') - 1 ? nodeId : null);
      if (nodeId === 'tailor') {
        setTailorStepIdx(0);
      }
      setPromptReadyFor((prev) => ({ ...prev, [nodeId]: true }));
      setActiveIndex(idx);
    },
    [sequence, unlockedMaxIndex]
  );

  // Keyboard dialogue navigation: Space/Enter skips typing or activates highlighted option, ArrowDown/ArrowUp moves across visible text fields & choices (including trade search results), Home/End jumps choices, 1–9 picks choices, Esc steps back
  useEffect(() => {
    const clearKbActive = (root?: ParentNode | null) => {
      const scope = root ?? document;
      scope
        .querySelectorAll<HTMLElement>('button[data-onb-choice="true"][data-kb-active="true"]')
        .forEach((el) => el.removeAttribute('data-kb-active'));
    };

    const isElementVisible = (el: HTMLElement): boolean => {
      if (el.closest('.onb-dialogue-expand:not(.is-open)')) return false;
      if (el.closest('[aria-hidden="true"]')) return false;
      if (el.closest('.pointer-events-none')) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      return el.getClientRects().length > 0;
    };

    const getVisibleChoices = (section: HTMLElement): HTMLButtonElement[] =>
      Array.from(
        section.querySelectorAll<HTMLButtonElement>('button[data-onb-choice="true"]:not(:disabled)')
      ).filter(isElementVisible);

    const getVisibleControls = (section: HTMLElement): HTMLElement[] =>
      Array.from(
        section.querySelectorAll<HTMLElement>(
          'input:not([type="hidden"]):not(:disabled), select:not(:disabled), button[data-onb-select-trigger="true"]:not(:disabled), button[data-onb-choice="true"]:not(:disabled)'
        )
      ).filter(isElementVisible);

    const isTextInputEl = (el: HTMLElement | null): boolean => {
      if (!el) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === 'textarea') return true;
      if (el.isContentEditable) return true;
      if (tag !== 'input') return false;
      const type = (el as HTMLInputElement).type.toLowerCase();
      return type !== 'checkbox' && type !== 'radio' && type !== 'button' && type !== 'submit';
    };

    const activateControl = (section: HTMLElement, el: HTMLElement) => {
      clearKbActive(section);
      if (el.matches('button[data-onb-choice="true"]')) {
        el.setAttribute('data-kb-active', 'true');
      }
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'nearest', behavior: isReducedMotion ? 'auto' : 'smooth' });
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const target = (e.target as HTMLElement | null)?.closest?.(
        'button[data-onb-choice="true"]'
      ) as HTMLButtonElement | null;
      if (target) {
        // Clear keyboard highlight so mouse hover and keyboard never highlight two rows at once
        clearKbActive(scrollRef.current);
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches?.('button[data-onb-choice="true"]')) {
        clearKbActive(scrollRef.current);
        target.setAttribute('data-kb-active', 'true');
      } else if (isTextInputEl(target)) {
        clearKbActive(scrollRef.current);
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches?.('button[data-onb-choice="true"]')) {
        target.removeAttribute('data-kb-active');
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.querySelector(
          '[role="tabpanel"][data-open="true"], [role="dialog"][aria-modal="true"], .onb-select-popover'
        )
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isSelectEl = tag === 'select';
      const isTextAreaEl = tag === 'textarea' || Boolean(target?.isContentEditable);
      const isTextInput = isTextInputEl(target) && !isTextAreaEl;
      const isEditingField = isTextInput || isTextAreaEl || isSelectEl;

      const isTypingActive =
        introStage < 2 || (activeNodeId && !isReducedMotion && !promptReadyFor[activeNodeId]);

      if (isTypingActive && !isEditingField && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setSkipTypingTick((t) => t + 1);
        return;
      }

      if (introStage < 2 || !activeNodeId) return;

      const activeSection = nodeRefs.current[activeNodeId];

      // Allow ArrowDown / ArrowUp to move seamlessly across text inputs AND choices (including trade search box -> results -> back up to search box)
      if (
        (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
        !isSelectEl &&
        !isTextAreaEl &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        if (!activeSection || committing) return;
        const controls = getVisibleControls(activeSection);
        if (controls.length === 0) return;
        e.preventDefault();
        const focusedEl = document.activeElement as HTMLElement | null;
        const activeAttrEl = activeSection.querySelector<HTMLElement>(
          'button[data-onb-choice="true"][data-kb-active="true"]'
        );
        const curIdx =
          focusedEl && controls.includes(focusedEl)
            ? controls.indexOf(focusedEl)
            : activeAttrEl && controls.includes(activeAttrEl)
            ? controls.indexOf(activeAttrEl)
            : -1;
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx =
          curIdx < 0
            ? delta === 1
              ? 0
              : controls.length - 1
            : (curIdx + delta + controls.length) % controls.length;
        activateControl(activeSection, controls[nextIdx]);
        return;
      }

      if (isEditingField) return;

      if (e.key === 'Escape') {
        if (showAllCategories) {
          e.preventDefault();
          setShowAllCategories(false);
          return;
        }
        if (showPlanMatrix) {
          e.preventDefault();
          setShowPlanMatrix(false);
          return;
        }
        if (activeIndex > 0) {
          e.preventDefault();
          jumpToEdit(sequence[activeIndex - 1]);
        }
        return;
      }

      if (committing || !activeSection) return;

      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.altKey) {
        const actionBtn = activeSection.querySelector<HTMLButtonElement>(
          'button[data-onb-choice="true"][data-choice-mode="action"]:not(:disabled)'
        );
        if (actionBtn) {
          e.preventDefault();
          actionBtn.click();
          return;
        }
      }

      if (e.key === 'Home' || e.key === 'End') {
        const controls = getVisibleControls(activeSection);
        if (controls.length === 0) return;
        e.preventDefault();
        activateControl(activeSection, e.key === 'Home' ? controls[0] : controls[controls.length - 1]);
        return;
      }

      if ((e.key === 'Enter' || e.key === ' ') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const activeEl = document.activeElement as HTMLElement | null;
        // If a button or link already has native DOM focus, let the browser handle its click once
        if (activeEl && (activeEl.tagName === 'BUTTON' || activeEl.tagName === 'A')) {
          return;
        }
        const items = getVisibleChoices(activeSection);
        if (items.length === 0) return;
        const highlighted = activeSection.querySelector<HTMLButtonElement>(
          'button[data-onb-choice="true"][data-kb-active="true"]'
        );
        if (highlighted && items.includes(highlighted)) {
          e.preventDefault();
          highlighted.click();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          activateControl(activeSection, items[0]);
          return;
        }
      }

      if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = Number(e.key) - 1;
        const selectable = getVisibleChoices(activeSection).filter((btn) => {
          const mode = btn.getAttribute('data-choice-mode');
          return mode === 'single' || mode === 'multi' || mode === 'toggle';
        });
        if (selectable[idx]) {
          e.preventDefault();
          activateControl(activeSection, selectable[idx]);
          selectable[idx].click();
        }
      }
    };

    const scrollEl = scrollRef.current;
    clearKbActive(scrollEl);
    window.addEventListener('keydown', onKeyDown);
    scrollEl?.addEventListener('pointerover', onPointerOver);
    scrollEl?.addEventListener('focusin', onFocusIn);
    scrollEl?.addEventListener('focusout', onFocusOut);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      scrollEl?.removeEventListener('pointerover', onPointerOver);
      scrollEl?.removeEventListener('focusin', onFocusIn);
      scrollEl?.removeEventListener('focusout', onFocusOut);
    };
  }, [
    introStage,
    activeNodeId,
    activeIndex,
    isReducedMotion,
    promptReadyFor,
    showAllCategories,
    showPlanMatrix,
    committing,
    sequence,
    jumpToEdit,
  ]);

  // Reliably focus the active step's primary text field after .onb-dialogue-expand becomes visible
  useEffect(() => {
    if (introStage < 2 || !activeNodeId) return;
    const isReady = isReducedMotion || Boolean(promptReadyFor[activeNodeId]);
    if (!isReady) return;
    const timer = window.setTimeout(() => {
      const section = nodeRefs.current[activeNodeId];
      if (!section) return;
      const input = section.querySelector<HTMLInputElement>(
        'input[data-onb-primary-input="true"]:not(:disabled)'
      );
      if (!input) return;
      const activeEl = document.activeElement;
      if (activeEl && section.contains(activeEl)) return;
      input.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [introStage, activeNodeId, promptReadyFor, isReducedMotion]);

  // Focus license key field immediately when toggled open on the plan turn
  useEffect(() => {
    if (!showLicenseInput || activeNodeId !== 'plan') return;
    const timer = window.setTimeout(() => {
      const section = nodeRefs.current.plan;
      const input = section?.querySelector<HTMLInputElement>(
        'input[data-onb-license-input="true"]:not(:disabled)'
      );
      input?.focus({ preventScroll: true });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [showLicenseInput, activeNodeId]);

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
      case 'language':
        return isAr
          ? 'أتريوم يتحدث العربية والفرنسية والإنجليزية. وأنت، بأي لغة تتحدث؟'
          : isFr
          ? 'Atrium parle العربية, français et anglais. Et vous, quelle langue parlez-vous ?'
          : 'Atrium speaks العربية, French, and English. What do you speak?';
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

  const activeFrustrations: FrustrationId[] =
    selectedFrustrations && selectedFrustrations.length > 0
      ? selectedFrustrations
      : primaryFrustration
      ? [primaryFrustration]
      : [];
  const activeGoalIds: UniversalStrategicGoalId[] =
    selectedGoalIds && selectedGoalIds.length > 0
      ? selectedGoalIds
      : selectedGoalId
      ? [selectedGoalId]
      : [];
  const activeWorkflows: DailyWorkflowId[] =
    selectedWorkflows && selectedWorkflows.length > 0
      ? selectedWorkflows
      : dailyWorkflow
      ? [dailyWorkflow]
      : [];
  const activeSettlements: SettlementStyleId[] =
    selectedSettlements && selectedSettlements.length > 0
      ? selectedSettlements
      : settlementStyle
      ? [settlementStyle]
      : [];
  const activeReferrals: string[] =
    selectedReferralSources && selectedReferralSources.length > 0
      ? selectedReferralSources
      : referralSource
      ? [referralSource]
      : [];

  const joinLabels = (labels: string[]): string =>
    labels.length === 0
      ? isAr
        ? 'تم التخطي'
        : isFr
        ? 'Passé'
        : 'Skipped'
      : labels.join(isAr ? '، ' : ' · ');

  const multiHintText = (count: number, max?: number): string => {
    if (max && count >= max) {
      return isAr
        ? `الحد الأقصى ${max} — ألغِ اختياراً للتعديل`
        : isFr
        ? `${max} max — décochez un choix pour modifier`
        : `Up to ${max} — uncheck one to change`;
    }
    if (max) {
      return isAr
        ? `يمكنك اختيار حتى ${max} خيارات`
        : isFr
        ? `Plusieurs choix possibles · ${max} max`
        : `Select all that apply · up to ${max}`;
    }
    return isAr
      ? 'يمكنك اختيار أكثر من خيار'
      : isFr
      ? 'Plusieurs choix possibles'
      : 'Select all that apply';
  };

  const multiContinueLabel = (count: number): string => {
    if (count === 0) {
      return isAr ? 'تخطي هذا السؤال ←' : isFr ? 'Passer cette question →' : 'Skip for now →';
    }
    if (count === 1) {
      return isAr ? 'متابعة ←' : isFr ? 'Continuer →' : 'Continue →';
    }
    return isAr
      ? `متابعة بـ ${count} اختيارات ←`
      : isFr
      ? `Continuer (${count} sélectionnés) →`
      : `Continue with ${count} selected →`;
  };

  const lockedAnswerText = (id: DialogueNodeId): string => {
    switch (id) {
      case 'password':
        return isAr ? 'تم إنشاء كلمة المرور' : isFr ? 'Mot de passe configuré' : 'Password set';
      case 'language':
        return language === 'ar' ? 'العربية' : language === 'fr' ? 'Français' : 'English';
      case 'frustration':
        return joinLabels(
          activeFrustrations
            .map((fid) => frustrationOptions.find((o) => o.id === fid)?.label || '')
            .filter(Boolean)
        );
      case 'goal':
        return joinLabels(
          activeGoalIds
            .map((gid) => goalOptions.find((o) => o.id === gid)?.label || '')
            .filter(Boolean)
        );
      case 'workflow':
        return joinLabels(
          activeWorkflows
            .map((wid) => workflowOptions.find((o) => o.id === wid)?.label || '')
            .filter(Boolean)
        );
      case 'team_scale': {
        const hit = teamOptions.find((o) => o.id === teamScale);
        return hit ? `${hit.tier.label[langKey]} · ${hit.tier.headcountRange[langKey]}` : '';
      }
      case 'settlement':
        return joinLabels(
          activeSettlements
            .map((sid) => settlementOptions.find((o) => o.id === sid)?.label || '')
            .filter(Boolean)
        );
      case 'trade':
        if (skippedTrade || !selectedTrade) {
          return isAr ? 'تم التخطي' : isFr ? 'Passé' : 'Skipped';
        }
        return isAr ? selectedTrade.name.ar : isFr ? selectedTrade.name.fr : selectedTrade.name.en;
      case 'referral':
        return joinLabels(
          activeReferrals
            .map((rid) => {
              const hit = referralSources.find((r) => r.id === rid);
              return hit ? (isAr ? hit.labelAr : isFr ? hit.labelFr : hit.labelEn) : '';
            })
            .filter(Boolean)
        );
      case 'category':
        return categoryTitleFor(manualCategoryOverride || activeCategory);
      case 'tailor': {
        const enabledLabels = (CATEGORY_TAILORING_QUESTIONS[activeCategory] || [])
          .filter((q) =>
            tailorAnswers.categoryAnswers[q.id] !== undefined
              ? tailorAnswers.categoryAnswers[q.id]
              : q.defaultValue
          )
          .map((q) => q.label[language] || q.label.en);
        if (enabledLabels.length === 0) {
          return isAr
            ? `${tailorPlan.activeScreens.length + 1} شاشات مفعّلة`
            : isFr
            ? `${tailorPlan.activeScreens.length + 1} écrans activés`
            : `${tailorPlan.activeScreens.length + 1} screens ready`;
        }
        if (enabledLabels.length <= 2) {
          return enabledLabels.join(isAr ? '، ' : ', ');
        }
        return isAr
          ? `${enabledLabels[0]}، ${enabledLabels[1]} + ${enabledLabels.length - 2}`
          : `${enabledLabels[0]}, ${enabledLabels[1]} + ${enabledLabels.length - 2} more`;
      }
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

  /** Quiet 1-line contextual micro-acknowledgment (no bubble chrome, zero avatars). */
  const lockedAckText = (id: DialogueNodeId): string | undefined => {
    switch (id) {
      case 'language':
        return language === 'ar'
          ? 'ممتاز — سنواصل بالعربية.'
          : language === 'fr'
          ? 'Parfait — nous continuons en français.'
          : 'Great — we’ll continue in English.';
      case 'frustration':
        if (activeFrustrations.includes('postal_payments')) {
          return isAr
            ? 'حسناً — سنُبرز متابعة حوالات CCP أولاً.'
            : isFr
            ? 'Noté — nous mettrons le suivi CCP en avant.'
            : 'Noted — we’ll put CCP tracking up front.';
        }
        if (activeFrustrations.includes('inventory')) {
          return isAr
            ? 'مفهوم — سنفعّل تنبيهات المخزون منذ اليوم الأول.'
            : isFr
            ? 'Compris — alertes de stock actives dès le départ.'
            : 'Got it — low-stock alerts ready from day one.';
        }
        if (activeFrustrations.includes('scheduling')) {
          return isAr
            ? 'تم — سنركّز على تنظيم المواعيد والتذكير.'
            : isFr
            ? 'C’est noté — agenda et rappels au premier plan.'
            : 'Got it — scheduling and reminders stay front and center.';
        }
        return undefined;
      case 'team_scale':
        if (teamScale === 'solo') {
          return isAr
            ? 'سنبقي الواجهة خفيفة ومباشرة.'
            : isFr
            ? 'Nous garderons l’interface épurée.'
            : 'We’ll keep your workspace lean and focused.';
        }
        if (teamScale === 'large') {
          return isAr
            ? 'سيتم تفعيل تقارير الفروع وصلاحيات الفريق.'
            : isFr
            ? 'Consolidation multi-succursales et rôles activés.'
            : 'Multi-branch reporting and roles unlocked.';
        }
        return undefined;
      case 'trade':
        if (skippedTrade || !selectedTrade) {
          return isAr
            ? 'لا بأس — يمكنك تحديده لاحقاً من الإعدادات.'
            : isFr
            ? 'Aucun souci — modifiable à tout moment.'
            : 'No problem — we’ll narrow it down next.';
        }
        return undefined;
      case 'category':
        return isAr
          ? 'يمكنك إضافة أو إخفاء أي شاشة لاحقاً.'
          : isFr
          ? 'Vous pourrez ajuster chaque module ensuite.'
          : 'You can always tweak modules later.';
      default:
        return undefined;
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

  type TailorSubStepId = 'locations' | 'website' | 'tasks' | 'workflow';
  const tailorSubSteps = useMemo<TailorSubStepId[]>(() => {
    const steps: TailorSubStepId[] = [];
    if (showLocationsQ) steps.push('locations');
    if (showWebsiteQ) steps.push('website');
    if (showTasksQ) steps.push('tasks');
    if (categoryQuestions.length > 0) steps.push('workflow');
    return steps;
  }, [showLocationsQ, showWebsiteQ, showTasksQ, categoryQuestions.length]);

  useEffect(() => {
    setTailorStepIdx(0);
  }, [activeCategory]);

  useEffect(() => {
    if (introStage < 2 || activeNodeId !== 'tailor') return;
    const raf = window.requestAnimationFrame(() => {
      scrollActiveNodeIntoReadingZone('tailor', false);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [tailorStepIdx, introStage, activeNodeId, scrollActiveNodeIntoReadingZone]);

  const advanceTailorSubStep = useCallback(
    (subId: TailorSubStepId, choiceKey: string, delayMs = 220) => {
      const idx = tailorSubSteps.indexOf(subId);
      const isLast = idx < 0 || idx >= tailorSubSteps.length - 1;
      if (isLast) {
        advanceAfter('tailor', delayMs, choiceKey);
        return;
      }
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      const run = () => {
        setCommitting(null);
        setTailorStepIdx(idx + 1);
      };
      if (isReducedMotion || delayMs <= 0) {
        run();
      } else {
        setCommitting({ nodeId: 'tailor', choiceKey });
        advanceTimerRef.current = window.setTimeout(run, delayMs);
      }
    },
    [tailorSubSteps, advanceAfter, isReducedMotion]
  );

  const comparisonMatrix = useMemo(
    () => buildPaywallComparisonMatrix(language),
    [language]
  );

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      data-testid="onb-dialogue-flow"
      className="relative flex-1 min-h-0 h-full w-full bg-[#FFFFFF] text-[#14110F] flex flex-col"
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

      {/* Single centered white conversation canvas — pure typography, soft edge fade */}
      <div
        ref={scrollRef}
        onScroll={handleContainerScroll}
        className="onb-dialogue-scroll relative flex-1 min-h-0 overflow-y-auto px-6 sm:px-10"
      >
        <div className="mx-auto w-full max-w-[660px] pt-[clamp(48px,12dvh,120px)] pb-[44dvh] flex flex-col gap-12">
          {/* Opening Typed Greeting */}
          <div className="flex flex-col gap-2">
            <TypedPrompt
              as="h1"
              text={greetingLine1}
              active={introStage === 0}
              instant={isReducedMotion}
              byWord={isAr}
              skipSignal={skipTypingTick}
              charDelayMs={18}
              startDelayMs={120}
              onComplete={() => setIntroStage(1)}
              className="text-[clamp(26px,3.2vw,38px)] leading-[1.16] tracking-[-0.025em] rtl:tracking-normal font-bold text-[#14110F]"
            />
            {introStage >= 1 && (
              <TypedPrompt
                as="p"
                text={greetingLine2}
                active={introStage === 1}
                instant={isReducedMotion}
                byWord={isAr}
                skipSignal={skipTypingTick}
                charDelayMs={15}
                startDelayMs={140}
                onComplete={() => {
                  window.setTimeout(() => setIntroStage(2), isReducedMotion ? 0 : 180);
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
            const isNodeCommitting = committing?.nodeId === nodeId;
            const showEditImpactNote = isActive && editingFromUnlocked === nodeId;

            return (
              <section
                key={nodeId}
                ref={(el) => {
                  nodeRefs.current[nodeId] = el;
                }}
                data-dialogue-node={nodeId}
                className={`flex flex-col gap-3 transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                }`}
              >
                <TypedPrompt
                  as="h2"
                  text={promptCopy(nodeId)}
                  active={isActive && !promptReadyFor[nodeId]}
                  instant={isReducedMotion || !isActive || Boolean(promptReadyFor[nodeId])}
                  byWord={isAr || nodeId === 'language'}
                  skipSignal={skipTypingTick}
                  charDelayMs={13}
                  startDelayMs={40}
                  onComplete={() => markPromptReady(nodeId)}
                  className={`text-[clamp(19px,2vw,23px)] leading-[1.32] tracking-[-0.018em] rtl:tracking-normal font-bold ${
                    isActive ? 'text-[#14110F]' : 'text-[#5A5651]'
                  }`}
                />

                {showEditImpactNote && (
                  <p className="text-[13px] leading-[19px] text-[#8E8983]">
                    {isAr
                      ? 'تغيير هذه الإجابة قد يحدّث القطاع المقترح تلقائياً.'
                      : isFr
                      ? 'Modifier cette réponse peut ajuster le secteur suggéré.'
                      : 'Updating this may refresh your suggested sector.'}
                  </p>
                )}

                {/* Locked past answer */}
                {!isActive && (
                  <LockedAnswer
                    text={lockedAnswerText(nodeId)}
                    ack={lockedAckText(nodeId)}
                    editHint={editHint}
                    onEdit={() => jumpToEdit(nodeId)}
                  />
                )}

                {/* Active Turn Body — zero button chrome, smooth grid-row height reveal */}
                {isActive && (
                  <div
                    className={`onb-dialogue-expand ${showBody ? 'is-open' : ''}`}
                    aria-hidden={!showBody}
                  >
                    <div className="onb-dialogue-expand-inner">
                      <div className="flex flex-col gap-1.5 pt-1">
                    {nodeId === 'password' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handlePasswordSubmit();
                        }}
                        className="flex flex-col gap-4 max-w-[380px] pt-1"
                      >
                        <input
                          data-onb-primary-input="true"
                          type="password"
                          value={pwValue}
                          onChange={(e) => {
                            setPwValue(e.target.value);
                            if (pwError) setPwError(null);
                          }}
                          placeholder={isAr ? 'كلمة المرور الجديدة' : isFr ? 'Nouveau mot de passe' : 'New password'}
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[16px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150"
                        />
                        <input
                          type="password"
                          value={pwConfirm}
                          onChange={(e) => {
                            setPwConfirm(e.target.value);
                            if (pwError) setPwError(null);
                          }}
                          placeholder={isAr ? 'تأكيد كلمة المرور' : isFr ? 'Confirmer le mot de passe' : 'Confirm password'}
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[16px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150"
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

                    {nodeId === 'language' &&
                      (
                        [
                          { id: 'ar' as SupportedLanguage, label: <span dir="rtl" lang="ar">العربية</span> },
                          { id: 'fr' as SupportedLanguage, label: 'Français' },
                          { id: 'en' as SupportedLanguage, label: 'English' },
                        ] as const
                      ).map((opt) => (
                        <TextChoice
                          key={opt.id}
                          testId={`onb-dialogue-lang-${opt.id}`}
                          mode="single"
                          label={opt.label}
                          selected={language === opt.id}
                          dimmed={isNodeCommitting && committing?.choiceKey !== opt.id}
                          onClick={() => {
                            onSelectLanguage(opt.id);
                            advanceAfter('language', 260, opt.id);
                          }}
                        />
                      ))}

                    {nodeId === 'frustration' && (
                      <>
                        <p className="text-[12.5px] leading-[18px] text-[#9A948E] pb-0.5">
                          {multiHintText(activeFrustrations.length, 3)}
                        </p>
                        {frustrationOptions.map((opt) => {
                          const isChecked = activeFrustrations.includes(opt.id);
                          const atCap = activeFrustrations.length >= 3 && !isChecked;
                          return (
                            <TextChoice
                              key={opt.id}
                              mode="multi"
                              label={opt.label}
                              selected={isChecked}
                              dimmed={atCap}
                              onClick={() => {
                                if (onToggleFrustration) onToggleFrustration(opt.id);
                                else onSelectFrustration(opt.id);
                              }}
                            />
                          );
                        })}
                        <div className="pt-2">
                          <TextChoice
                            mode="action"
                            subtle={activeFrustrations.length === 0}
                            selected={activeFrustrations.length > 0}
                            label={multiContinueLabel(activeFrustrations.length)}
                            onClick={() => advanceAfter('frustration', 140)}
                          />
                        </div>
                      </>
                    )}

                    {nodeId === 'goal' && (
                      <>
                        <p className="text-[12.5px] leading-[18px] text-[#9A948E] pb-0.5">
                          {multiHintText(activeGoalIds.length, 3)}
                        </p>
                        {goalOptions.map((opt) => {
                          const isChecked = activeGoalIds.includes(opt.id);
                          const atCap = activeGoalIds.length >= 3 && !isChecked;
                          return (
                            <TextChoice
                              key={opt.id}
                              mode="multi"
                              label={opt.label}
                              selected={isChecked}
                              dimmed={atCap}
                              onClick={() => {
                                if (onToggleGoal) onToggleGoal(opt.id);
                                else onSelectGoal(opt.id);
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
                          );
                        })}
                        <div className="pt-2">
                          <TextChoice
                            mode="action"
                            subtle={activeGoalIds.length === 0}
                            selected={activeGoalIds.length > 0}
                            label={multiContinueLabel(activeGoalIds.length)}
                            onClick={() => advanceAfter('goal', 140)}
                          />
                        </div>
                      </>
                    )}

                    {nodeId === 'workflow' && (
                      <>
                        <p className="text-[12.5px] leading-[18px] text-[#9A948E] pb-0.5">
                          {multiHintText(activeWorkflows.length)}
                        </p>
                        {workflowOptions.map((opt) => {
                          const isChecked = activeWorkflows.includes(opt.id);
                          return (
                            <TextChoice
                              key={opt.id}
                              mode="multi"
                              label={opt.label}
                              selected={isChecked}
                              onClick={() => {
                                if (onToggleWorkflow) onToggleWorkflow(opt.id);
                                else onSelectWorkflow(opt.id);
                              }}
                            />
                          );
                        })}
                        <div className="pt-2">
                          <TextChoice
                            mode="action"
                            subtle={activeWorkflows.length === 0}
                            selected={activeWorkflows.length > 0}
                            label={multiContinueLabel(activeWorkflows.length)}
                            onClick={() => advanceAfter('workflow', 140)}
                          />
                        </div>
                      </>
                    )}

                    {nodeId === 'team_scale' &&
                      teamOptions.map(({ id, tier }) => (
                        <TextChoice
                          key={id}
                          testId={`onb-size-${id}`}
                          label={tier.label[langKey]}
                          trailing={tier.headcountRange[langKey]}
                          selected={teamScale === id}
                          dimmed={isNodeCommitting && committing?.choiceKey !== id}
                          onClick={() => {
                            onSelectTeamScale(id);
                            advanceAfter('team_scale', 240, id);
                          }}
                        />
                      ))}

                    {nodeId === 'settlement' && (
                      <>
                        <p className="text-[12.5px] leading-[18px] text-[#9A948E] pb-0.5">
                          {multiHintText(activeSettlements.length)}
                        </p>
                        {settlementOptions.map((opt) => {
                          const isChecked = activeSettlements.includes(opt.id);
                          return (
                            <TextChoice
                              key={opt.id}
                              mode="multi"
                              label={opt.label}
                              selected={isChecked}
                              onClick={() => {
                                if (onToggleSettlement) onToggleSettlement(opt.id);
                                else onSelectSettlement(opt.id);
                              }}
                            />
                          );
                        })}
                        <div className="pt-2">
                          <TextChoice
                            mode="action"
                            subtle={activeSettlements.length === 0}
                            selected={activeSettlements.length > 0}
                            label={multiContinueLabel(activeSettlements.length)}
                            onClick={() => advanceAfter('settlement', 140)}
                          />
                        </div>
                      </>
                    )}

                    {nodeId === 'trade' && (
                      <div className="flex flex-col gap-3 pt-1 max-w-[460px]">
                        <input
                          data-onb-primary-input="true"
                          type="text"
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
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[17px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150"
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
                      <>
                        <p className="text-[12.5px] leading-[18px] text-[#9A948E] pb-0.5">
                          {multiHintText(activeReferrals.length)}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0.5 pt-1">
                          {referralSources.map((src) => {
                            const isChecked = activeReferrals.includes(src.id);
                            return (
                              <TextChoice
                                key={src.id}
                                mode="multi"
                                label={isAr ? src.labelAr : isFr ? src.labelFr : src.labelEn}
                                selected={isChecked}
                                onClick={() => {
                                  if (onToggleReferral) onToggleReferral(src.id);
                                  else onSelectReferral(src.id);
                                }}
                              />
                            );
                          })}
                        </div>
                        <div className="pt-2">
                          <TextChoice
                            mode="action"
                            subtle={activeReferrals.length === 0}
                            selected={activeReferrals.length > 0}
                            label={multiContinueLabel(activeReferrals.length)}
                            onClick={() => advanceAfter('referral', 140)}
                          />
                        </div>
                      </>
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

                    {nodeId === 'tailor' && (() => {
                      const safeIdx = Math.min(tailorStepIdx, Math.max(0, tailorSubSteps.length - 1));
                      const activeSubId = tailorSubSteps[safeIdx];

                      const activeMultiCount = categoryQuestions.reduce((acc, q) => {
                        const checked =
                          tailorAnswers.categoryAnswers[q.id] !== undefined
                            ? tailorAnswers.categoryAnswers[q.id]
                            : q.defaultValue;
                        return acc + (checked ? 1 : 0);
                      }, 0);

                      const locationOptions: ReadonlyArray<{ id: LocationSetupMode; label: string }> = [
                        {
                          id: 'single',
                          label: isAr
                            ? 'فرع واحد فقط'
                            : isFr
                            ? 'Un seul établissement'
                            : 'One branch / location',
                        },
                        {
                          id: 'multi',
                          label: isAr
                            ? 'عدة فروع أو مقرات'
                            : isFr
                            ? 'Plusieurs établissements'
                            : 'Multiple branches',
                        },
                      ];

                      const websiteOptions: ReadonlyArray<{ id: WebsiteSetupMode; label: string }> = [
                        {
                          id: 'build',
                          label: isAr
                            ? 'إنشاء موقع إلكتروني في أتريوم'
                            : isFr
                            ? 'Créer mon site internet sur Atrium'
                            : 'Build a website in Atrium',
                        },
                        {
                          id: 'have_one',
                          label: isAr
                            ? 'لدي موقع إلكتروني بالفعل'
                            : isFr
                            ? "J'ai déjà un site internet"
                            : 'I already have a website',
                        },
                        {
                          id: 'not_needed',
                          label: isAr
                            ? 'لا أحتاجه حالياً'
                            : isFr
                            ? 'Pas besoin pour le moment'
                            : 'Not needed right now',
                        },
                      ];

                      const subTitleFor = (id: TailorSubStepId): string => {
                        switch (id) {
                          case 'locations':
                            return isAr
                              ? 'الفروع والمقرات'
                              : isFr
                              ? 'Établissements & succursales'
                              : 'Locations & branches';
                          case 'website':
                            return isAr
                              ? 'الموقع الإلكتروني'
                              : isFr
                              ? 'Site internet'
                              : 'Website';
                          case 'tasks':
                            return isAr
                              ? 'المهام اليومية'
                              : isFr
                              ? 'Tâches quotidiennes'
                              : 'Daily tasks';
                          case 'workflow':
                            return isAr
                              ? 'تفاصيل النشاط'
                              : isFr
                              ? 'Votre activité'
                              : 'Your workflow';
                        }
                      };

                      const subSummaryFor = (id: TailorSubStepId): string => {
                        switch (id) {
                          case 'locations':
                            return (
                              locationOptions.find((o) => o.id === tailorAnswers.locations)?.label ||
                              locationOptions[0].label
                            );
                          case 'website':
                            return (
                              websiteOptions.find((o) => o.id === tailorAnswers.websiteMode)?.label ||
                              websiteOptions[0].label
                            );
                          case 'tasks':
                            return tailorAnswers.useTasks
                              ? isAr
                                ? 'المهام اليومية مفعّلة'
                                : isFr
                                ? 'Tâches & routines activées'
                                : 'Tasks & routines enabled'
                              : isAr
                              ? 'المهام اليومية مخفية'
                              : isFr
                              ? 'Tâches & routines masquées'
                              : 'Tasks & routines hidden';
                          case 'workflow':
                            return isAr
                              ? `${activeMultiCount} خيار مفعّل`
                              : isFr
                              ? `${activeMultiCount} activé${activeMultiCount > 1 ? 's' : ''}`
                              : `${activeMultiCount} enabled`;
                        }
                      };

                      if (tailorSubSteps.length === 0) {
                        return (
                          <div className="pt-1">
                            <TextChoice
                              mode="action"
                              selected
                              label={isAr ? 'متابعة ←' : isFr ? 'Continuer →' : 'Continue →'}
                              onClick={() => advanceAfter('tailor', 140)}
                            />
                          </div>
                        );
                      }

                      return (
                        <div className="flex flex-col gap-4 pt-1">
                          {/* Previously answered tailor sub-questions collapse into editable lines */}
                          {tailorSubSteps.slice(0, safeIdx).map((subId, idx) => (
                            <div key={subId} className="flex flex-col gap-0.5">
                              <span className="text-[12.5px] text-[#9A948E]">
                                {subTitleFor(subId)}
                              </span>
                              <LockedAnswer
                                text={subSummaryFor(subId)}
                                onEdit={() => {
                                  if (advanceTimerRef.current !== null) {
                                    window.clearTimeout(advanceTimerRef.current);
                                  }
                                  setCommitting(null);
                                  setTailorStepIdx(idx);
                                }}
                                editHint={editHint}
                              />
                            </div>
                          ))}

                          {/* Current tailor sub-question (revealed strictly one by one) */}
                          <div
                            key={activeSubId}
                            className="flex flex-col gap-1.5 pt-1 animate-in fade-in duration-200"
                          >
                            {activeSubId === 'locations' && (
                              <>
                                <span className="text-[13px] text-[#8E8983]">
                                  {subTitleFor('locations')}
                                </span>
                                {locationOptions.map((opt) => (
                                  <TextChoice
                                    key={opt.id}
                                    mode="single"
                                    selected={tailorAnswers.locations === opt.id}
                                    dimmed={
                                      isNodeCommitting &&
                                      committing?.choiceKey !== `loc:${opt.id}`
                                    }
                                    label={opt.label}
                                    onClick={() => {
                                      onChangeTailorAnswers({
                                        ...tailorAnswers,
                                        locations: opt.id,
                                      });
                                      advanceTailorSubStep('locations', `loc:${opt.id}`);
                                    }}
                                  />
                                ))}
                              </>
                            )}

                            {activeSubId === 'website' && (
                              <>
                                <span className="text-[13px] text-[#8E8983]">
                                  {subTitleFor('website')}
                                </span>
                                {websiteOptions.map((opt) => (
                                  <TextChoice
                                    key={opt.id}
                                    mode="single"
                                    selected={tailorAnswers.websiteMode === opt.id}
                                    dimmed={
                                      isNodeCommitting &&
                                      committing?.choiceKey !== `web:${opt.id}`
                                    }
                                    label={opt.label}
                                    onClick={() => {
                                      onChangeTailorAnswers({
                                        ...tailorAnswers,
                                        websiteMode: opt.id,
                                      });
                                      advanceTailorSubStep('website', `web:${opt.id}`);
                                    }}
                                  />
                                ))}
                              </>
                            )}

                            {activeSubId === 'tasks' && (
                              <>
                                <span className="text-[13px] text-[#8E8983]">
                                  {subTitleFor('tasks')}
                                </span>
                                <TextChoice
                                  mode="single"
                                  selected={tailorAnswers.useTasks}
                                  dimmed={
                                    isNodeCommitting && committing?.choiceKey !== 'tasks:on'
                                  }
                                  label={
                                    isAr
                                      ? 'تفعيل المهام والروتين اليومي'
                                      : isFr
                                      ? 'Activer les tâches & routines'
                                      : 'Enable daily tasks & routines'
                                  }
                                  onClick={() => {
                                    onChangeTailorAnswers({
                                      ...tailorAnswers,
                                      useTasks: true,
                                    });
                                    advanceTailorSubStep('tasks', 'tasks:on');
                                  }}
                                />
                                <TextChoice
                                  mode="single"
                                  selected={!tailorAnswers.useTasks}
                                  dimmed={
                                    isNodeCommitting && committing?.choiceKey !== 'tasks:off'
                                  }
                                  label={
                                    isAr
                                      ? 'إخفاء المهام حالياً'
                                      : isFr
                                      ? 'Masquer pour le moment'
                                      : 'Keep hidden for now'
                                  }
                                  onClick={() => {
                                    onChangeTailorAnswers({
                                      ...tailorAnswers,
                                      useTasks: false,
                                    });
                                    advanceTailorSubStep('tasks', 'tasks:off');
                                  }}
                                />
                              </>
                            )}

                            {activeSubId === 'workflow' && (
                              <>
                                <div className="flex items-baseline justify-between gap-4">
                                  <span className="text-[13px] text-[#8E8983]">
                                    {subTitleFor('workflow')}
                                  </span>
                                  <span className="text-[12.5px] text-[#9A948E]">
                                    {isAr
                                      ? 'اختر كل ما ينطبق'
                                      : isFr
                                      ? 'Choisissez tout ce qui s’applique'
                                      : 'Select any that apply'}
                                  </span>
                                </div>
                                {categoryQuestions.map((q) => {
                                  const checked =
                                    tailorAnswers.categoryAnswers[q.id] !== undefined
                                      ? tailorAnswers.categoryAnswers[q.id]
                                      : q.defaultValue;
                                  return (
                                    <TextChoice
                                      key={q.id}
                                      mode="multi"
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

                                <p className="text-[13.5px] leading-[21px] text-[#8E8983] pt-2">
                                  {isAr
                                    ? `سيتم تفعيل ${tailorPlan.activeScreens.length + 1} شاشة: الرئيسية، `
                                    : isFr
                                    ? `${tailorPlan.activeScreens.length + 1} écrans activés : Accueil, `
                                    : `${tailorPlan.activeScreens.length + 1} screens ready: Home, `}
                                  {tailorPlan.activeScreens
                                    .map((s) => s.label[language] || s.label.en)
                                    .join(' · ')}
                                </p>

                                <div className="pt-1">
                                  <TextChoice
                                    mode="action"
                                    selected
                                    label={
                                      activeMultiCount > 0
                                        ? isAr
                                          ? `متابعة بـ ${activeMultiCount} اختيار ←`
                                          : isFr
                                          ? `Continuer avec ${activeMultiCount} sélectionné${activeMultiCount > 1 ? 's' : ''} →`
                                          : `Continue with ${activeMultiCount} selected →`
                                        : isAr
                                        ? 'متابعة ←'
                                        : isFr
                                        ? 'Continuer →'
                                        : 'Continue →'
                                    }
                                    onClick={() => advanceAfter('tailor', 140)}
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {nodeId === 'business' && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (onValidateStage9()) advanceAfter('business');
                        }}
                        className="flex flex-col gap-4 max-w-[440px] pt-1"
                      >
                        <input
                          data-onb-primary-input="true"
                          type="text"
                          value={workspaceName}
                          onChange={(e) => onChangeWorkspaceName(e.target.value)}
                          placeholder={
                            isAr ? 'اسم المؤسسة أو النشاط' : isFr ? 'Nom de l’entreprise' : 'Business name'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[17px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150"
                        />
                        <input
                          type="tel"
                          dir="ltr"
                          value={phone}
                          onChange={(e) => onChangePhone(e.target.value)}
                          placeholder={
                            isAr ? 'رقم الهاتف (0550...)' : isFr ? 'Téléphone (0550...)' : 'Phone (0550...)'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[17px] tabular-nums text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150 text-start"
                        />
                        <input
                          type="text"
                          value={branchAddress}
                          onChange={(e) => onChangeBranchAddress(e.target.value)}
                          placeholder={
                            isAr ? 'العنوان (اختياري)' : isFr ? 'Adresse (optionnel)' : 'Address (optional)'
                          }
                          className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[16px] text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150"
                        />
                        <OnbSelect
                          id="onb-dialogue-wilaya"
                          name="wilayaCode"
                          variant="underline"
                          value={wilayaCode}
                          options={wilayaOptions}
                          onChange={onChangeWilayaCode}
                          ariaLabel={isAr ? 'الولاية' : isFr ? 'Wilaya' : 'Wilaya'}
                          placeholder={
                            isAr ? 'اختر الولاية' : isFr ? 'Choisir une wilaya' : 'Select wilaya'
                          }
                          searchPlaceholder={
                            isAr
                              ? 'ابحث عن ولاية…'
                              : isFr
                              ? 'Rechercher une wilaya…'
                              : 'Search wilaya…'
                          }
                          emptyText={
                            isAr ? 'لا توجد نتائج' : isFr ? 'Aucun résultat' : 'No matches'
                          }
                          dir={isAr ? 'rtl' : 'ltr'}
                          searchable
                        />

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
                              data-onb-license-input="true"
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
                              className="w-full bg-transparent border-0 border-b border-[#14110F]/25 focus:border-[#14110F] focus:shadow-[0_1px_0_0_#14110F] py-2 text-[15px] tabular-nums text-[#14110F] placeholder:text-[#9A948E] outline-none transition-[border-color,box-shadow] duration-150"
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
                    </div>
                  </div>
                )}
              </section>
            );
          })}

          <div ref={bottomAnchorRef} className="h-4 shrink-0" />
        </div>
      </div>

      {/* Quiet floating jump cue shown only when user manually scrolls away from the active question */}
      {introStage >= 2 && userScrolledAway && activeNodeId && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-6">
          <button
            type="button"
            onClick={() => {
              setUserScrolledAway(false);
              scrollActiveNodeIntoReadingZone(activeNodeId, true);
            }}
            className="pointer-events-auto bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#14110F]/12 px-3.5 py-1.5 text-[13px] font-medium text-[#14110F] hover:border-[#14110F]/30 cursor-pointer transition-colors focus-visible:outline-none focus-visible:underline underline-offset-4"
          >
            {isAr ? '↓ السؤال الحالي' : isFr ? '↓ Question actuelle' : '↓ Back to current'}
          </button>
        </div>
      )}
    </div>
  );
};
