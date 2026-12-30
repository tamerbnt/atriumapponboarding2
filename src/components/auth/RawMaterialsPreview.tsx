import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Check,
  X,
} from 'lucide-react';
import type { BusinessCategory, SupportedLanguage } from '../../types/index';
import {
  LOCKUP_METRICS,
  MARK_DIAMOND,
  MARK_PETALS,
  WORDMARK_LETTERS,
  WORDMARK_ORDER,
} from '../../atrium/components/Logo/atriumBrandData';
import {
  CATEGORY_SHOWCASE_META,
  preloadAllCategoryShowcasePhotos,
} from './categoryShowcaseAssets';

type ChapterKey = 'entry' | 'teamwork' | 'structure' | 'traceability' | 'serenity' | 'trades' | 'growth';
type RoleLensId = 'owner' | 'manager' | 'employee';
type BoardTabId = 'myday' | 'all' | 'routines';

interface Localized {
  en: string;
  fr: string;
  ar: string;
}

interface ChapterDef {
  id: ChapterKey;
  index: string;
  label: Localized;
  bg: string;
  ink: string;
  muted: string;
  hairline: string;
  ctaBg: string;
  ctaInk: string;
  isDark: boolean;
  border?: string;
}

const CHAPTERS: ReadonlyArray<ChapterDef> = [
  {
    id: 'entry',
    index: '00',
    label: { en: 'Atrium', fr: 'Atrium', ar: 'أتريوم' },
    bg: '#FAF7F2',
    ink: '#161311',
    muted: 'rgba(22, 19, 17, 0.62)',
    hairline: 'rgba(22, 19, 17, 0.14)',
    ctaBg: '#161311',
    ctaInk: '#FAF7F2',
    isDark: false,
    border: 'rgba(22, 19, 17, 0.16)',
  },
  {
    id: 'teamwork',
    index: '01',
    label: { en: 'Teamwork', fr: 'Équipe', ar: 'الفريق' },
    bg: '#EAE3DB',
    ink: '#14110F',
    muted: 'rgba(20, 17, 15, 0.66)',
    hairline: 'rgba(20, 17, 15, 0.14)',
    ctaBg: '#14110F',
    ctaInk: '#FAF7F2',
    isDark: false,
  },
  {
    id: 'structure',
    index: '02',
    label: { en: 'Structure', fr: 'Structure', ar: 'التنظيم' },
    bg: '#DFD9D2',
    ink: '#14110F',
    muted: 'rgba(20, 17, 15, 0.66)',
    hairline: 'rgba(20, 17, 15, 0.14)',
    ctaBg: '#14110F',
    ctaInk: '#FAF7F2',
    isDark: false,
  },
  {
    id: 'traceability',
    index: '03',
    label: { en: 'Traceability', fr: 'Traçabilité', ar: 'التتبع' },
    bg: '#38322D',
    ink: '#FAF6F0',
    muted: 'rgba(250, 246, 240, 0.72)',
    hairline: 'rgba(250, 246, 240, 0.16)',
    ctaBg: '#FAF6F0',
    ctaInk: '#1A1614',
    isDark: true,
  },
  {
    id: 'serenity',
    index: '04',
    label: { en: 'Serenity', fr: 'Sérénité', ar: 'الوضوح' },
    bg: '#1C1816',
    ink: '#FAF6F0',
    muted: 'rgba(250, 246, 240, 0.68)',
    hairline: 'rgba(250, 246, 240, 0.15)',
    ctaBg: '#FAF6F0',
    ctaInk: '#14110F',
    isDark: true,
  },
  {
    id: 'trades',
    index: '05',
    label: { en: 'Trades', fr: 'Métiers', ar: 'القطاعات' },
    bg: '#0D0B0A',
    ink: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.68)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0B0A',
    isDark: true,
  },
  {
    id: 'growth',
    index: '06',
    label: { en: 'Growth', fr: 'Croissance', ar: 'النمو' },
    bg: '#B83D18',
    ink: '#FFFFFF',
    muted: 'rgba(255, 246, 240, 0.80)',
    hairline: 'rgba(255, 246, 240, 0.22)',
    ctaBg: '#FAF7F2',
    ctaInk: '#161311',
    isDark: true,
  },
];

const TRADE_LABELS: ReadonlyArray<{ id: BusinessCategory; label: Localized }> = [
  { id: 'pos_inventory', label: { en: 'Point of Sale', fr: 'Vente & Caisse', ar: 'نقطة بيع' } },
  { id: 'appointment_service', label: { en: 'Appointments', fr: 'Rendez-vous', ar: 'مواعيد' } },
  { id: 'medical_clinic', label: { en: 'Patient Care', fr: 'Cabinets médicaux', ar: 'رعاية صحية' } },
  { id: 'membership_session', label: { en: 'Memberships', fr: 'Abonnements', ar: 'اشتراكات' } },
  { id: 'auto_garage', label: { en: 'Repair & Service', fr: 'Réparation', ar: 'صيانة' } },
  { id: 'trading_commercial', label: { en: 'Trade & B2B', fr: 'Négoce & Gros', ar: 'تجارة جملة' } },
  { id: 'construction_contractor', label: { en: 'Site Projects', fr: 'Chantiers BTP', ar: 'مشاريع BTP' } },
  { id: 'education_cohort', label: { en: 'Cohort Training', fr: 'Formation', ar: 'تكوين' } },
  { id: 'legal_accounting', label: { en: 'Advisory & Files', fr: 'Cabinet & Dossiers', ar: 'استشارات' } },
  { id: 'real_estate', label: { en: 'Property & Leases', fr: 'Immobilier', ar: 'عقارات' } },
  { id: 'logistics_delivery', label: { en: 'Delivery & COD', fr: 'Livraison & COD', ar: 'توصيل' } },
  { id: 'manufacturing_production', label: { en: 'Production', fr: 'Fabrication', ar: 'تصنيع' } },
  { id: 'rental_booking', label: { en: 'Booking & Assets', fr: 'Locations', ar: 'تأجير' } },
  { id: 'project_milestone', label: { en: 'Project Delivery', fr: 'Agences & Projets', ar: 'مشاريع' } },
  { id: 'freelance_solo', label: { en: 'Independent', fr: 'Indépendant', ar: 'عمل مستقل' } },
  { id: 'agriculture_farming', label: { en: 'Field & Harvest', fr: 'Exploitation', ar: 'فلاحة' } },
];

const WORKSPACE_VIEWS: ReadonlyArray<{ id: string; label: Localized; detail: Localized }> = [
  {
    id: 'overview',
    label: { en: 'Overview', fr: 'Vue globale', ar: 'نظرة عامة' },
    detail: {
      en: 'Revenue, open tasks, alerts, and branch pace on one calm sheet.',
      fr: 'Chiffre, tâches en cours, alertes et rythme par agence sur une seule vue.',
      ar: 'الإيرادات والمهام والتنبيهات وإيقاع الفروع في شاشة واحدة.',
    },
  },
  {
    id: 'branches',
    label: { en: 'Branches', fr: 'Agences', ar: 'الفروع' },
    detail: {
      en: 'Separate numbering, cash registers, and teams per site without extra apps.',
      fr: 'Numérotation, caisses et équipes isolées par site sans multiplier les outils.',
      ar: 'فصل الترقيم والصناديق والفرق لكل فرع بوضوح تام.',
    },
  },
  {
    id: 'clients',
    label: { en: 'Clients', fr: 'Clients', ar: 'العملاء' },
    detail: {
      en: 'Shared directory, balances, loyalty points, and QR passes across desks.',
      fr: 'Répertoire partagé, encours, fidélité et passes QR sur chaque comptoir.',
      ar: 'دليل موحد وأرصدة وولاء وبطاقات QR عبر جميع نقاط البيع.',
    },
  },
  {
    id: 'sales',
    label: { en: 'Sales', fr: 'Ventes', ar: 'المبيعات' },
    detail: {
      en: 'Quotes, delivery slips, counter checkout, and printable invoices aligned.',
      fr: 'Devis, bons de livraison, caisse rapide et factures imprimables reliés.',
      ar: 'عروض الأسعار وسندات التسليم والبيع والفواتير مترابطة.',
    },
  },
  {
    id: 'finance',
    label: { en: 'Finance', fr: 'Finance', ar: 'المالية' },
    detail: {
      en: 'SCF journals, cash desks, expenses, and period closing built right in.',
      fr: 'Journaux SCF, caisses, dépenses et clôture mensuelle intégrés.',
      ar: 'يوميات SCF والصناديق والمصاريف وإقفال الفترات مدمجة.',
    },
  },
  {
    id: 'stock',
    label: { en: 'Stock & WMS', fr: 'Stock & WMS', ar: 'المخزون' },
    detail: {
      en: 'Multi-depot tracking, barcode labels, camera scans, and reorder alerts.',
      fr: 'Multi-dépôts, codes-barres, scan caméra et alertes de réapprovisionnement.',
      ar: 'تعدد المستودعات والباركود والمسح بالكاميرا وتنبيهات النفاد.',
    },
  },
  {
    id: 'staff',
    label: { en: 'Staff', fr: 'Équipe', ar: 'الموظفون' },
    detail: {
      en: 'Named accounts, custom roles, shift schedules, and PIN locking per device.',
      fr: 'Comptes nominatifs, rôles dédiés, horaires et verrou PIN par poste.',
      ar: 'حسابات مخصصة وصلاحيات ومناوبات وقفل PIN لكل جهاز.',
    },
  },
  {
    id: 'tasks',
    label: { en: 'Tasks', fr: 'Tâches', ar: 'المهام' },
    detail: {
      en: 'Assign daily actions, track recurring routines, and archive completed shifts.',
      fr: 'Distribuez les missions, suivez les routines et archivez chaque clôture.',
      ar: 'وزّع المهام اليومية والروتين وأرشف كل وردية مكتملة.',
    },
  },
  {
    id: 'reports',
    label: { en: 'Reports', fr: 'Rapports', ar: 'التقارير' },
    detail: {
      en: 'Instant CSV exports and clean printable summaries ready for your accountant.',
      fr: 'Exports CSV et synthèses imprimables prêtes pour votre comptable.',
      ar: 'تصدير CSV وتقارير جاهزة للطباعة لمحاسبك.',
    },
  },
];

const ROLE_MODULES: ReadonlyArray<{
  id: string;
  label: Localized;
  access: Record<RoleLensId, boolean>;
}> = [
  { id: 'pos', label: { en: 'Register & sales', fr: 'Caisse & ventes', ar: 'الصندوق والمبيعات' }, access: { owner: true, manager: true, employee: true } },
  { id: 'tasks', label: { en: 'Assigned tasks', fr: 'Tâches assignées', ar: 'المهام المسندة' }, access: { owner: true, manager: true, employee: true } },
  { id: 'stock', label: { en: 'Branch inventory', fr: 'Stock de l’agence', ar: 'مخزون الفرع' }, access: { owner: true, manager: true, employee: false } },
  { id: 'team', label: { en: 'Team & routines', fr: 'Équipe & routines', ar: 'الفريق والروتين' }, access: { owner: true, manager: true, employee: false } },
  { id: 'ledger', label: { en: 'SCF ledger & margins', fr: 'Journaux SCF & marges', ar: 'المحاسبة والهوامش' }, access: { owner: true, manager: false, employee: false } },
  { id: 'security', label: { en: '2FA, roles & keys', fr: '2FA, rôles & clés', ar: 'الأمان والصلاحيات' }, access: { owner: true, manager: false, employee: false } },
];

const BOARD_ROWS: Record<
  BoardTabId,
  ReadonlyArray<{ title: Localized; owner: Localized; state: Localized }>
> = {
  myday: [
    {
      title: { en: 'Open register #02 and verify float', fr: 'Ouvrir caisse #02 et contrôler le fond', ar: 'فتح الصندوق #02 ومراجعة الرصيد' },
      owner: { en: 'Cashier', fr: 'Caisse', ar: 'أمين الصندوق' },
      state: { en: '08:00', fr: '08:00', ar: '08:00' },
    },
    {
      title: { en: 'Confirm supplier delivery — Algiers depot', fr: 'Valider livraison fournisseur — dépôt Alger', ar: 'تأكيد استلام المورد — مستودع الجزائر' },
      owner: { en: 'Stock', fr: 'Stock', ar: 'المخزون' },
      state: { en: '10:30', fr: '10:30', ar: '10:30' },
    },
    {
      title: { en: 'Follow up 3 overdue quotes', fr: 'Relancer 3 devis en attente', ar: 'متابعة 3 عروض أسعار معلقة' },
      owner: { en: 'Manager', fr: 'Manager', ar: 'المدير' },
      state: { en: '14:00', fr: '14:00', ar: '14:00' },
    },
  ],
  all: [
    {
      title: { en: 'Print shelf barcode batch (42 SKUs)', fr: 'Imprimer lot codes-barres (42 réf.)', ar: 'طباعة ملصقات باركود (42 صنفاً)' },
      owner: { en: 'WMS', fr: 'WMS', ar: 'المستودع' },
      state: { en: 'Active', fr: 'En cours', ar: 'قيد التنفيذ' },
    },
    {
      title: { en: 'Close monthly sales journal (SCF)', fr: 'Clôturer journal des ventes (SCF)', ar: 'إقفال يومية المبيعات (SCF)' },
      owner: { en: 'Finance', fr: 'Finance', ar: 'المالية' },
      state: { en: 'Review', fr: 'Revue', ar: 'مراجعة' },
    },
    {
      title: { en: 'Approve new staff branch assignment', fr: 'Valider affectation agence employé', ar: 'اعتماد تعيين موظف بفرع جديد' },
      owner: { en: 'Owner', fr: 'Direction', ar: 'المالك' },
      state: { en: 'Queued', fr: 'En file', ar: 'في الانتظار' },
    },
  ],
  routines: [
    {
      title: { en: 'Daily opening checklist', fr: 'Vérification d’ouverture quotidienne', ar: 'قائمة الفتح اليومية' },
      owner: { en: 'Every branch', fr: 'Chaque agence', ar: 'كل فرع' },
      state: { en: 'Daily', fr: 'Quotidien', ar: 'يومي' },
    },
    {
      title: { en: 'Weekly low-stock review', fr: 'Revue hebdomadaire stock critique', ar: 'مراجعة المخزون المنخفض أسبوعياً' },
      owner: { en: 'Store lead', fr: 'Responsable', ar: 'المسؤول' },
      state: { en: 'Mon', fr: 'Lundi', ar: 'الإثنين' },
    },
    {
      title: { en: 'Month-end ledger lock', fr: 'Verrouillage comptable fin de mois', ar: 'قفل الدفتر نهاية الشهر' },
      owner: { en: 'Owner · 2FA', fr: 'Direction · 2FA', ar: 'المالك · 2FA' },
      state: { en: 'Monthly', fr: 'Mensuel', ar: 'شهري' },
    },
  ],
};

/* Official Atrium wordmark rendered at monumental scale */
const MonumentalWordmark: React.FC<{ color: string; dotColor?: string; className?: string }> = ({
  color,
  dotColor,
  className = '',
}) => (
  <svg
    viewBox={LOCKUP_METRICS.wordmark.viewBox}
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
    className={`block select-none pointer-events-none ${className}`}
  >
    {WORDMARK_ORDER.map((ch) => (
      <path key={ch} d={WORDMARK_LETTERS[ch]} fill={color} />
    ))}
    <g
      transform={`translate(${LOCKUP_METRICS.wordmark.iDotCenter[0]}, ${LOCKUP_METRICS.wordmark.iDotCenter[1]}) scale(${LOCKUP_METRICS.wordmark.iDotScale})`}
    >
      <path d={MARK_DIAMOND} fill={dotColor || color} />
    </g>
  </svg>
);

const OfficialMarkGlyph: React.FC<{ size: number; color: string; dotColor?: string }> = ({
  size,
  color,
  dotColor,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="-312.5 -312.5 625 625"
    aria-hidden="true"
    className="block shrink-0"
  >
    {MARK_PETALS.map((d, idx) => (
      <path key={idx} d={d} fill={color} />
    ))}
    <path d={MARK_DIAMOND} fill={dotColor || color} />
  </svg>
);

export interface RawMaterialsPreviewProps {
  initialMode: 'login' | 'signup';
  initialLanguage: SupportedLanguage;
  onExit: () => void;
  onSwitchPreviewTab: (tab: 'photo' | 'approach2' | 'approach3' | 'wordmark' | 'mark') => void;
}

export const RawMaterialsPreview: React.FC<RawMaterialsPreviewProps> = ({
  initialMode,
  initialLanguage,
  onExit,
  onSwitchPreviewTab,
}) => {
  const [lang, setLang] = useState<SupportedLanguage>(initialLanguage);
  const [activeId, setActiveId] = useState<ChapterKey>('entry');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [boardTab, setBoardTab] = useState<BoardTabId>('myday');
  const [activeWorkspaceViewId, setActiveWorkspaceViewId] = useState<string>('overview');
  const [roleLens, setRoleLens] = useState<RoleLensId>('owner');
  const [tradeIdx, setTradeIdx] = useState(0);
  const [heroTradeIdx, setHeroTradeIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const slabScrollRef = useRef<HTMLDivElement | null>(null);

  const isAr = lang === 'ar';
  const isFr = lang === 'fr';
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';
  const bodyFont = isAr ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)';

  const isReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  useEffect(() => {
    preloadAllCategoryShowcasePhotos('pos_inventory');
  }, []);

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (activeId !== 'entry' || isReducedMotion) return;
    const id = window.setInterval(() => {
      setHeroTradeIdx((p) => (p + 1) % 6);
    }, 4800);
    return () => window.clearInterval(id);
  }, [activeId, isReducedMotion]);

  useEffect(() => {
    slabScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    setNotice(null);
  }, [activeId]);

  const activeIdx = CHAPTERS.findIndex((c) => c.id === activeId);
  const active = CHAPTERS[activeIdx] ?? CHAPTERS[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (e.key === 'Escape') {
        onExit();
        return;
      }
      if (isInput) return;
      if (e.key === 'ArrowDown' && activeId !== 'trades') {
        e.preventDefault();
        setActiveId(CHAPTERS[(activeIdx + 1) % CHAPTERS.length].id);
      } else if (e.key === 'ArrowUp' && activeId !== 'trades') {
        e.preventDefault();
        setActiveId(CHAPTERS[(activeIdx - 1 + CHAPTERS.length) % CHAPTERS.length].id);
      } else if (activeId === 'trades' && e.key === 'ArrowDown') {
        e.preventDefault();
        setTradeIdx((i) => (i + 1) % TRADE_LABELS.length);
      } else if (activeId === 'trades' && e.key === 'ArrowUp') {
        e.preventDefault();
        setTradeIdx((i) => (i - 1 + TRADE_LABELS.length) % TRADE_LABELS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, activeIdx, onExit]);

  const goChapter = (delta: 1 | -1) => {
    const next = (activeIdx + delta + CHAPTERS.length) % CHAPTERS.length;
    setActiveId(CHAPTERS[next].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(
      isAr
        ? 'وضع المعاينة — اضغط «الأصلي» لإكمال تسجيل الدخول الحقيقي.'
        : isFr
        ? 'Mode aperçu — cliquez sur Original pour vous connecter.'
        : 'Preview mode — return to Original for live sign-in.'
    );
  };

  const selectedTrade = TRADE_LABELS[tradeIdx] ?? TRADE_LABELS[0];
  const selectedTradeMeta = CATEGORY_SHOWCASE_META[selectedTrade.id];

  const heroTrade = TRADE_LABELS[heroTradeIdx] ?? TRADE_LABELS[0];
  const heroTradeMeta = CATEGORY_SHOWCASE_META[heroTrade.id];

  const selectedWorkspaceView =
    WORKSPACE_VIEWS.find((v) => v.id === activeWorkspaceViewId) ?? WORKSPACE_VIEWS[0];

  const txt = (obj: Localized) => obj[lang];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={isFr ? 'Nouvelle approche Atrium' : isAr ? 'التصميم الجديد لأتريوم' : 'Atrium new concept preview'}
      style={{
        backgroundColor: '#EDE5D9',
        fontFamily: bodyFont,
      }}
      className="fixed inset-0 z-[130] w-screen h-[100dvh] p-[8px] sm:p-[10px] lg:p-[12px] flex flex-col gap-[8px] lg:gap-[10px] overflow-hidden"
    >
      {/* Top Mortar Utility Row — zero floating chrome overlapping the design */}
      <div className="shrink-0 flex items-center justify-between gap-2 min-h-[38px]">
        {/* Preview Switcher (Original / New Approach / Wordmark / Form Mark) */}
        <div className="inline-flex items-center gap-1 p-1 rounded-[10px] bg-[#FAF7F2] border border-[#161311]/12 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={onExit}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#5A5149] hover:text-[#161311] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'الأصلي' : 'Original'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('photo')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#5A5149] hover:text-[#161311] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'شبكة الصور' : isFr ? 'Grille photos' : 'Photo grid'}
          </button>
          <button
            type="button"
            aria-pressed="true"
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-semibold bg-[#161311] text-[#FAF7F2] whitespace-nowrap shrink-0 cursor-default"
          >
            {isAr ? 'المقاربة 1' : isFr ? 'Approche 1' : 'Approach 1'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('approach2')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#5A5149] hover:text-[#161311] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'المقاربة 2' : isFr ? 'Approche 2' : 'Approach 2'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('approach3')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#5A5149] hover:text-[#161311] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'المقاربة 3' : isFr ? 'Nouvelle approche 3' : 'New approach 3'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('wordmark')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#5A5149] hover:text-[#161311] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'شبكة الشعار' : isFr ? 'Grille du logo' : 'Wordmark'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('mark')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#5A5149] hover:text-[#161311] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'الرمز' : isFr ? 'Symbole seul' : 'Form mark'}
          </button>
        </div>

        {/* Language + Exit */}
        <div className="hidden sm:inline-flex items-center gap-1 shrink-0">
          <div className="inline-flex items-center gap-0.5 p-1 rounded-[10px] bg-[#FAF7F2] border border-[#161311]/12">
            {(['en', 'fr', 'ar'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold uppercase cursor-pointer transition-colors ${
                  lang === code
                    ? 'bg-[#161311] text-[#FAF7F2]'
                    : 'text-[#6A6057] hover:text-[#161311]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Exit preview'}
            onClick={onExit}
            className="w-[34px] h-[34px] rounded-[10px] bg-[#FAF7F2] border border-[#161311]/12 text-[#161311] inline-flex items-center justify-center cursor-pointer hover:bg-white transition-colors"
          >
            <X size={15} strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Main Architectural Grid: Left Vertical Chapter Rail (Desktop) + Unified Full-Height Stage */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-[8px] lg:gap-[12px] overflow-hidden">
        {/* Desktop Vertical Chapter Rail */}
        <nav
          aria-label={isFr ? 'Chapitres Atrium' : isAr ? 'أقسام أتريوم' : 'Atrium chapters'}
          className="hidden lg:flex flex-col gap-[8px] w-[166px] xl:w-[192px] shrink-0 min-h-0"
        >
          {CHAPTERS.map((ch) => {
            const isActive = ch.id === activeId;
            return (
              <button
                key={ch.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveId(ch.id)}
                style={{
                  backgroundColor: ch.bg,
                  color: ch.ink,
                  border: ch.border ? `1px solid ${ch.border}` : '1px solid transparent',
                  flexGrow: isActive ? 3.8 : 1,
                  flexBasis: 0,
                  transition: isReducedMotion
                    ? 'none'
                    : 'flex-grow 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms ease-out',
                }}
                className="group relative rounded-[16px] px-3.5 py-3 flex flex-col justify-between text-start overflow-hidden cursor-pointer hover:brightness-[0.98] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161311]"
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className="text-[11px] font-medium tabular-nums"
                    style={{ color: ch.muted }}
                  >
                    {ch.index}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="w-[6px] h-[6px] rounded-full shrink-0"
                      style={{ backgroundColor: ch.isDark ? '#FFFFFF' : '#161311' }}
                    />
                  )}
                </div>

                {isActive && ch.id === 'entry' ? (
                  <div className="flex flex-col items-start gap-2.5 mt-auto">
                    <OfficialMarkGlyph size={28} color="#161311" dotColor="#CF5A2E" />
                    <span
                      style={{ fontFamily: displayFont }}
                      className="text-[15px] font-bold tracking-[-0.02em] leading-none"
                    >
                      Atrium
                    </span>
                  </div>
                ) : (
                  <span
                    style={{ fontFamily: displayFont }}
                    className={`font-semibold tracking-[-0.015em] leading-[1.15] truncate w-full ${
                      isActive ? 'text-[16px]' : 'text-[13.5px]'
                    }`}
                  >
                    {txt(ch.label)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Unified Stage (Top Ribbon + Full-Height Transforming Slab) */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-[8px] lg:gap-[10px] overflow-hidden">
          {/* Colored Orientation Ribbon matching active slab */}
          <header
            style={{
              backgroundColor: active.bg,
              color: active.ink,
              border: active.border ? `1px solid ${active.border}` : '1px solid transparent',
              transition: isReducedMotion
                ? 'none'
                : 'background-color 360ms cubic-bezier(0.22, 1, 0.36, 1), color 260ms ease',
            }}
            className="shrink-0 min-h-[42px] px-4 sm:px-5 rounded-[14px] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0 text-[12.5px]">
              {active.id === 'entry' ? (
                <div className="flex items-center gap-2 min-w-0 truncate">
                  <span className="font-semibold whitespace-nowrap">
                    {authMode === 'login'
                      ? isAr
                        ? 'تسجيل الدخول'
                        : isFr
                        ? 'Connexion'
                        : 'Sign in'
                      : isAr
                      ? 'إنشاء حساب'
                      : isFr
                      ? 'Inscription'
                      : 'Sign up'}
                  </span>
                  <span aria-hidden="true" style={{ color: active.muted }}>·</span>
                  <span className="truncate" style={{ color: active.muted }}>
                    {isAr ? '16 قطاعاً · نظام واحد' : isFr ? '16 métiers · Un seul espace' : '16 trades · One operating core'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-3 min-w-0">
                  <span className="truncate">
                    <span style={{ color: active.muted }}>
                      {isAr ? 'تستعرض الآن ' : isFr ? 'Vous parcourez ' : 'You are viewing '}
                    </span>
                    <span className="font-semibold">({txt(active.label)})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveId('entry')}
                    className="hidden sm:inline-flex items-center gap-1 text-[12px] font-medium underline underline-offset-4 whitespace-nowrap cursor-pointer opacity-80 hover:opacity-100"
                    style={{ color: active.ink }}
                  >
                    {isAr ? 'العودة للدخول' : isFr ? 'Retour connexion' : 'Back to sign in'}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 text-[12px] font-medium tabular-nums">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rotate-45 inline-block"
                style={{ backgroundColor: active.ink }}
              />
              <span>{active.index} / 06</span>
            </div>
          </header>

          {/* The Main Slab — transforms color, ink, and content completely per chapter */}
          <main
            style={{
              backgroundColor: active.bg,
              color: active.ink,
              border: active.border ? `1px solid ${active.border}` : '1px solid transparent',
              transition: isReducedMotion
                ? 'none'
                : 'background-color 360ms cubic-bezier(0.22, 1, 0.36, 1), color 260ms ease',
            }}
            className="relative flex-1 min-h-0 rounded-[20px] overflow-hidden flex flex-col"
          >
            <div ref={slabScrollRef} className="flex-1 min-h-0 overflow-y-auto flex flex-col">
              {/* ============================================================ */}
              {/* 00 — ENTRY SLAB (Sign In / Sign Up + Monumental Identity)    */}
              {/* ============================================================ */}
              {active.id === 'entry' && (
                <div className="flex-1 min-h-full flex flex-col justify-between">
                  <div className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(360px,46%)_1fr] items-stretch min-h-0">
                    {/* Auth Form Zone */}
                    <section className="flex flex-col justify-between px-6 sm:px-9 lg:px-11 xl:px-14 py-7 sm:py-9 min-h-0">
                      <div className="flex items-center justify-between gap-4">
                        <div className="inline-flex items-center gap-2.5">
                          <OfficialMarkGlyph size={24} color="#161311" dotColor="#CF5A2E" />
                          <span
                            style={{ fontFamily: displayFont }}
                            className="text-[17px] font-bold tracking-[-0.025em] text-[#161311]"
                          >
                            Atrium
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1 p-0.5 rounded-[8px] bg-[#EFE9E0]">
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode('login');
                              setNotice(null);
                            }}
                            className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium cursor-pointer transition-colors ${
                              authMode === 'login'
                                ? 'bg-[#161311] text-[#FAF7F2]'
                                : 'text-[#5E544C] hover:text-[#161311]'
                            }`}
                          >
                            {isAr ? 'دخول' : isFr ? 'Connexion' : 'Sign in'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode('signup');
                              setNotice(null);
                            }}
                            className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium cursor-pointer transition-colors ${
                              authMode === 'signup'
                                ? 'bg-[#161311] text-[#FAF7F2]'
                                : 'text-[#5E544C] hover:text-[#161311]'
                            }`}
                          >
                            {isAr ? 'حساب جديد' : isFr ? 'Inscription' : 'Sign up'}
                          </button>
                        </div>
                      </div>

                      <div className="my-auto py-7 flex flex-col gap-5 max-w-[400px] w-full">
                        <div className="flex flex-col gap-1.5">
                          <h1
                            style={{
                              fontFamily: displayFont,
                              letterSpacing: isAr ? 0 : '-0.03em',
                              textWrap: 'balance',
                            }}
                            className="text-[32px] sm:text-[38px] leading-[1.06] font-bold text-[#161311]"
                          >
                            {authMode === 'login'
                              ? isAr
                                ? 'عد إلى عملك بهدوء.'
                                : isFr
                                ? 'Retrouvez votre rythme.'
                                : 'Back to calm control.'
                              : isAr
                              ? 'ابدأ مساحة عملك.'
                              : isFr
                              ? 'Ouvrez votre espace.'
                              : 'Open your workspace.'}
                          </h1>
                          <p className="text-[14px] leading-[1.5] text-[#5F554C]">
                            {authMode === 'login'
                              ? isAr
                                ? 'سجّل الدخول إلى فروعك ودفاترك وفريقك.'
                                : isFr
                                ? 'Accédez à vos équipes, ventes et journaux.'
                                : 'Sign in to your branches, ledgers, and team.'
                              : isAr
                              ? 'مبني لستة عشر قطاعاً حقيقياً دون تعقيد.'
                              : isFr
                              ? 'Configuré pour 16 métiers réels, en quelques minutes.'
                              : 'Tailored for 16 real-world trades, ready in minutes.'}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setNotice(
                                isFr
                                  ? 'Aperçu — la connexion Google s’exécute dans Original.'
                                  : isAr
                                  ? 'وضع المعاينة — اتصال Google في النسخة الأصلية.'
                                  : 'Preview mode — Google sign-in runs on Original.'
                              )
                            }
                            className="w-full h-[46px] px-4 rounded-[11px] bg-white border border-[#161311]/16 text-[#161311] text-[14px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer hover:border-[#161311]/35 transition-colors"
                          >
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                              <path
                                fill="currentColor"
                                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                              />
                            </svg>
                            <span>
                              {isAr ? 'المتابعة مع Google' : isFr ? 'Continuer avec Google' : 'Continue with Google'}
                            </span>
                          </button>

                          {authMode === 'login' && (
                            <button
                              type="button"
                              onClick={() =>
                                setNotice(
                                  isFr
                                    ? 'Aperçu — le code parrainage s’ouvre dans Original.'
                                    : isAr
                                    ? 'وضع المعاينة — رمز الدعوة في النسخة الأصلية.'
                                    : 'Preview mode — referral modal opens on Original.'
                                )
                              }
                              className="w-full h-[44px] px-4 rounded-[11px] bg-transparent border border-[#161311]/12 text-[#3F3832] text-[13.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer hover:border-[#161311]/30 hover:text-[#161311] transition-colors"
                            >
                              <Gift size={14} strokeWidth={1.8} />
                              <span>
                                {isAr ? 'هل لديك رمز دعوة؟' : isFr ? 'Code de parrainage ?' : 'Have a referral code?'}
                              </span>
                            </button>
                          )}
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={isFr ? 'Adresse e-mail' : isAr ? 'البريد الإلكتروني' : 'Work email'}
                            className="w-full h-[46px] px-3.5 rounded-[11px] bg-white border border-[#161311]/16 text-[#161311] text-[14px] outline-none focus:border-[#B83D18] transition-colors placeholder:text-[#8E847A]"
                          />
                          {authMode === 'login' && (
                            <div className="relative">
                              <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={isFr ? 'Mot de passe' : isAr ? 'كلمة المرور' : 'Password'}
                                className="w-full h-[46px] ps-3.5 pe-11 rounded-[11px] bg-white border border-[#161311]/16 text-[#161311] text-[14px] outline-none focus:border-[#B83D18] transition-colors placeholder:text-[#8E847A]"
                              />
                              <button
                                type="button"
                                aria-label="Toggle password"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute inset-y-0 end-0 w-10 inline-flex items-center justify-center text-[#756A60] hover:text-[#161311] cursor-pointer"
                              >
                                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                              </button>
                            </div>
                          )}

                          <button
                            type="submit"
                            className="group w-full h-[48px] px-5 rounded-[11px] bg-[#161311] hover:bg-[#2A2420] text-[#FAF7F2] text-[14px] font-semibold inline-flex items-center justify-between cursor-pointer transition-colors"
                          >
                            <span>
                              {authMode === 'login'
                                ? isAr
                                  ? 'تسجيل الدخول'
                                  : isFr
                                  ? 'Se connecter'
                                  : 'Sign in'
                                : isAr
                                ? 'متابعة'
                                : isFr
                                ? 'Continuer'
                                : 'Continue'}
                            </span>
                            <ArrowRight
                              size={16}
                              className="transition-transform duration-150 group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                            />
                          </button>

                          {notice && (
                            <p role="status" className="text-[12.5px] text-[#A23514] leading-[1.4]">
                              {notice}
                            </p>
                          )}
                        </form>
                      </div>

                      <div className="flex items-center justify-between text-[12px] text-[#6E6359]">
                        <span>{isAr ? 'اختر قسماً لاستكشاف المنصة' : isFr ? 'Explorez les chapitres à gauche' : 'Explore chapters on the rail'}</span>
                        <button
                          type="button"
                          onClick={() => setActiveId('teamwork')}
                          className="font-semibold text-[#161311] underline underline-offset-4 cursor-pointer"
                        >
                          {isAr ? 'اكتشف أتريوم' : isFr ? 'Découvrir' : 'Discover'}
                        </button>
                      </div>
                    </section>

                    {/* Architectural Visual Anchor inside 00 (no dead side wing!) */}
                    <section className="hidden lg:flex flex-col p-4 ps-0 min-h-0">
                      <button
                        type="button"
                        onClick={() => setActiveId('trades')}
                        className="group relative flex-1 min-h-0 w-full rounded-[16px] overflow-hidden bg-[#1D1916] text-start cursor-pointer"
                      >
                        {TRADE_LABELS.slice(0, 6).map((t, idx) => {
                          const meta = CATEGORY_SHOWCASE_META[t.id];
                          const show = idx === heroTradeIdx;
                          const broken = Boolean(imgFailed[t.id]);
                          return (
                            <div
                              key={t.id}
                              aria-hidden={!show}
                              className={`absolute inset-0 transition-opacity duration-700 ${
                                show ? 'opacity-100' : 'opacity-0'
                              }`}
                            >
                              {broken ? (
                                <div className="w-full h-full bg-gradient-to-br from-[#38322D] to-[#161311]" />
                              ) : (
                                <img
                                  src={meta.imageUrl}
                                  alt={txt(meta.promise)}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setImgFailed((prev) => ({ ...prev, [t.id]: true }))
                                  }
                                  style={{ objectPosition: meta.objectPosition || '50% 25%' }}
                                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                                />
                              )}
                            </div>
                          );
                        })}

                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#0F0C0A]/85 via-[#0F0C0A]/18 to-transparent"
                        />

                        <div className="absolute inset-x-0 top-0 p-5 flex items-center justify-between text-white/90 text-[12px] font-medium">
                          <span>{txt(heroTrade.label)}</span>
                          <span className="tabular-nums opacity-75">
                            0{heroTradeIdx + 1} / 16
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4 text-white">
                          <p
                            style={{ fontFamily: displayFont, textWrap: 'balance' }}
                            className="text-[22px] xl:text-[26px] leading-[1.15] font-semibold max-w-[26ch]"
                          >
                            {txt(heroTradeMeta.promise)}
                          </p>
                          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold whitespace-nowrap shrink-0 underline underline-offset-4 group-hover:translate-x-[2px] transition-transform">
                            {isAr ? '16 قطاعاً' : isFr ? '16 métiers' : '16 trades'}
                            <ArrowRight size={14} className="rtl:rotate-180" />
                          </span>
                        </div>
                      </button>
                    </section>
                  </div>

                  {/* Monumental cropped Atrium wordmark anchoring the bottom edge of 00 */}
                  <div className="hidden lg:block shrink-0 w-full h-[110px] xl:h-[132px] overflow-hidden border-t border-[#161311]/10 bg-[#F4EFE7] px-6 pt-3">
                    <MonumentalWordmark
                      color="#161311"
                      dotColor="#B83D18"
                      className="w-full h-[155px] xl:h-[190px]"
                    />
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 01 — TEAMWORK (#EAE3DB)                                      */}
              {/* ============================================================ */}
              {active.id === 'teamwork' && (
                <div className="flex-1 p-6 sm:p-9 lg:p-12 flex flex-col justify-between gap-8">
                  <div className="flex flex-col gap-3 max-w-[68ch]">
                    <span className="text-[12.5px] font-medium tabular-nums" style={{ color: active.muted }}>
                      01 · {txt(active.label)}
                    </span>
                    <h2
                      style={{ fontFamily: displayFont, letterSpacing: isAr ? 0 : '-0.035em', textWrap: 'balance' }}
                      className="text-[38px] sm:text-[52px] xl:text-[66px] leading-[0.98] font-bold"
                    >
                      {isAr
                        ? 'كل فرد يعرف دوره اليوم.'
                        : isFr
                        ? 'Chaque équipe sait quoi faire.'
                        : 'Everyone knows what moves today.'}
                    </h2>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: active.hairline }}>
                      {(
                        [
                          { id: 'myday', en: 'My Day', fr: 'Ma journée', ar: 'يومي' },
                          { id: 'all', en: 'All Tasks', fr: 'Toutes les tâches', ar: 'الكل' },
                          { id: 'routines', en: 'Routines', fr: 'Routines', ar: 'الروتين' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          aria-pressed={boardTab === tab.id}
                          onClick={() => setBoardTab(tab.id)}
                          className={`px-3.5 py-1.5 rounded-[9px] text-[13px] font-semibold cursor-pointer transition-colors ${
                            boardTab === tab.id
                              ? 'bg-[#14110F] text-[#FAF7F2]'
                              : 'text-[#5A5047] hover:bg-black/5'
                          }`}
                        >
                          {txt(tab)}
                        </button>
                      ))}
                    </div>

                    <div className="divide-y" style={{ borderColor: active.hairline }}>
                      {BOARD_ROWS[boardTab].map((row, idx) => (
                        <div
                          key={`${boardTab}-${idx}`}
                          className="py-4 sm:py-5 flex items-center justify-between gap-4 border-b"
                          style={{ borderColor: active.hairline }}
                        >
                          <div className="flex items-baseline gap-4 min-w-0">
                            <span className="text-[12px] tabular-nums shrink-0" style={{ color: active.muted }}>
                              0{idx + 1}
                            </span>
                            <span className="text-[16px] sm:text-[19px] font-semibold tracking-[-0.01em] truncate">
                              {txt(row.title)}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 shrink-0 text-[13px]">
                            <span className="hidden sm:inline" style={{ color: active.muted }}>
                              {txt(row.owner)}
                            </span>
                            <span className="font-semibold tabular-nums">{txt(row.state)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 02 — STRUCTURE (#DFD9D2)                                     */}
              {/* ============================================================ */}
              {active.id === 'structure' && (
                <div className="flex-1 p-6 sm:p-9 lg:p-12 flex flex-col justify-between gap-8">
                  <div className="flex flex-col gap-3 max-w-[68ch]">
                    <span className="text-[12.5px] font-medium tabular-nums" style={{ color: active.muted }}>
                      02 · {txt(active.label)}
                    </span>
                    <h2
                      style={{ fontFamily: displayFont, letterSpacing: isAr ? 0 : '-0.035em', textWrap: 'balance' }}
                      className="text-[38px] sm:text-[52px] xl:text-[66px] leading-[0.98] font-bold"
                    >
                      {isAr
                        ? 'هيكل واحد يربط كل شيء.'
                        : isFr
                        ? 'Tout tient dans un seul outil.'
                        : 'One workspace, zero silos.'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(280px,38%)] gap-8 items-end">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {WORKSPACE_VIEWS.map((view, idx) => {
                        const isSel = view.id === activeWorkspaceViewId;
                        return (
                          <button
                            key={view.id}
                            type="button"
                            onClick={() => setActiveWorkspaceViewId(view.id)}
                            className={`px-4 py-4 rounded-[12px] text-start flex flex-col justify-between gap-4 cursor-pointer transition-colors ${
                              isSel
                                ? 'bg-[#14110F] text-[#FAF7F2]'
                                : 'bg-black/[0.045] hover:bg-black/[0.09] text-[#14110F]'
                            }`}
                          >
                            <span className="text-[11px] tabular-nums opacity-60">
                              0{idx + 1}
                            </span>
                            <span className="text-[14.5px] font-semibold leading-tight">
                              {txt(view.label)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-2 pb-1 border-t pt-5 lg:border-t-0 lg:pt-0" style={{ borderColor: active.hairline }}>
                      <span style={{ fontFamily: displayFont }} className="text-[28px] font-bold tracking-[-0.025em]">
                        {txt(selectedWorkspaceView.label)}
                      </span>
                      <p className="text-[15.5px] leading-[1.55]" style={{ color: active.muted }}>
                        {txt(selectedWorkspaceView.detail)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 03 — TRACEABILITY (#38322D)                                  */}
              {/* ============================================================ */}
              {active.id === 'traceability' && (
                <div className="flex-1 p-6 sm:p-9 lg:p-12 flex flex-col justify-between gap-8">
                  <div className="flex flex-col gap-3 max-w-[68ch]">
                    <span className="text-[12.5px] font-medium tabular-nums" style={{ color: active.muted }}>
                      03 · {txt(active.label)}
                    </span>
                    <h2
                      style={{ fontFamily: displayFont, letterSpacing: isAr ? 0 : '-0.035em', textWrap: 'balance' }}
                      className="text-[38px] sm:text-[52px] xl:text-[66px] leading-[0.98] font-bold"
                    >
                      {isAr
                        ? 'كل حركة موثقة ومحاسَب عليها.'
                        : isFr
                        ? 'Chaque écriture reste traçable.'
                        : 'Every entry accounted for.'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-8 items-end">
                    <div className="flex flex-col border-t" style={{ borderColor: active.hairline }}>
                      {[
                        { code: '411', label: { en: 'Client receivable', fr: 'Clients', ar: 'العملاء' }, amount: '+48 500 DZD' },
                        { code: '700', label: { en: 'Goods & sales', fr: 'Ventes de marchandises', ar: 'مبيعات بضائع' }, amount: '48 500 DZD' },
                        { code: '512', label: { en: 'Bank settlement', fr: 'Banque & règlement', ar: 'تسوية بنكية' }, amount: '48 500 DZD' },
                        { code: 'SCF', label: { en: 'Period closed', fr: 'Période clôturée', ar: 'فترة مقفلة' }, amount: '2FA · PIN' },
                      ].map((row) => (
                        <div
                          key={row.code}
                          className="py-4 border-b flex items-center justify-between gap-4"
                          style={{ borderColor: active.hairline }}
                        >
                          <div className="flex items-center gap-4">
                            <span className="font-mono text-[12px] w-10 tabular-nums opacity-65">
                              {row.code}
                            </span>
                            <span className="text-[16px] font-medium">{txt(row.label)}</span>
                          </div>
                          <span className="font-mono text-[14px] tabular-nums">{row.amount}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col gap-3">
                      <p className="text-[15px] leading-[1.55]" style={{ color: active.muted }}>
                        {isAr
                          ? 'يوميات SCF مدمجة وسجل تدقيق كامل وتشفير للتحقق الثنائي وقفل PIN لحماية القرارات الحساسة.'
                          : isFr
                          ? 'Journaux SCF intégrés, historique horodaté, 2FA chiffrée côté serveur et verrouillage PIN.'
                          : 'Built-in SCF journals, timestamped history, server-encrypted 2FA, and PIN locks.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 04 — SERENITY (#1C1816)                                      */}
              {/* ============================================================ */}
              {active.id === 'serenity' && (
                <div className="flex-1 p-6 sm:p-9 lg:p-12 flex flex-col justify-between gap-8">
                  <div className="flex flex-col gap-3 max-w-[68ch]">
                    <span className="text-[12.5px] font-medium tabular-nums" style={{ color: active.muted }}>
                      04 · {txt(active.label)}
                    </span>
                    <h2
                      style={{ fontFamily: displayFont, letterSpacing: isAr ? 0 : '-0.035em', textWrap: 'balance' }}
                      className="text-[38px] sm:text-[52px] xl:text-[66px] leading-[0.98] font-bold"
                    >
                      {isAr
                        ? 'كل شخص يرى ما يخصه فقط.'
                        : isFr
                        ? 'Chacun voit uniquement son périmètre.'
                        : 'Right sightlines for every role.'}
                    </h2>
                  </div>

                  <div className="flex flex-col gap-5">
                    <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: active.hairline }}>
                      {(
                        [
                          { id: 'owner', en: 'Owner', fr: 'Propriétaire', ar: 'المالك' },
                          { id: 'manager', en: 'Manager', fr: 'Manager', ar: 'المدير' },
                          { id: 'employee', en: 'Employee', fr: 'Employé', ar: 'الموظف' },
                        ] as const
                      ).map((role) => (
                        <button
                          key={role.id}
                          type="button"
                          aria-pressed={roleLens === role.id}
                          onClick={() => setRoleLens(role.id)}
                          className={`px-4 py-1.5 rounded-[9px] text-[13px] font-semibold cursor-pointer transition-colors ${
                            roleLens === role.id
                              ? 'bg-[#FAF6F0] text-[#14110F]'
                              : 'text-white/65 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {txt(role)}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {ROLE_MODULES.map((mod) => {
                        const allowed = mod.access[roleLens];
                        return (
                          <div
                            key={mod.id}
                            className={`px-4 py-4 rounded-[12px] flex items-center justify-between gap-3 transition-all duration-200 ${
                              allowed
                                ? 'bg-white/[0.11] text-white'
                                : 'bg-white/[0.03] text-white/35'
                            }`}
                          >
                            <span className="text-[14.5px] font-medium">{txt(mod.label)}</span>
                            {allowed ? (
                              <Check size={15} strokeWidth={2.2} className="shrink-0" />
                            ) : (
                              <Lock size={14} strokeWidth={1.8} className="shrink-0 opacity-70" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 05 — TRADES (#0D0B0A) — All 16 real bundled hero photos!     */}
              {/* ============================================================ */}
              {active.id === 'trades' && (
                <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(250px,34%)_1fr] items-stretch">
                  <div className="flex flex-col p-5 sm:p-7 min-h-0 max-h-[300px] lg:max-h-none overflow-y-auto border-b lg:border-b-0 lg:border-e" style={{ borderColor: active.hairline }}>
                    <span className="text-[12px] mb-3 tabular-nums" style={{ color: active.muted }}>
                      05 · {isAr ? '16 قطاعاً حقيقياً' : isFr ? '16 métiers adaptés' : '16 tailored trades'}
                    </span>
                    <div className="flex flex-col">
                      {TRADE_LABELS.map((item, idx) => {
                        const isSel = idx === tradeIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setTradeIdx(idx)}
                            className={`py-2 px-2.5 rounded-[8px] flex items-center justify-between gap-2 text-start cursor-pointer transition-colors ${
                              isSel ? 'bg-white text-[#0D0B0A] font-semibold' : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="text-[13.5px] truncate">{txt(item.label)}</span>
                            <span className="text-[11px] tabular-nums opacity-60">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative min-h-[300px] lg:min-h-0 overflow-hidden bg-[#161311]">
                    {TRADE_LABELS.map((item, idx) => {
                      const isSel = idx === tradeIdx;
                      const meta = CATEGORY_SHOWCASE_META[item.id];
                      const broken = Boolean(imgFailed[item.id]);
                      return (
                        <div
                          key={item.id}
                          aria-hidden={!isSel}
                          className={`absolute inset-0 transition-opacity duration-500 ${
                            isSel ? 'opacity-100' : 'opacity-0 pointer-events-none'
                          }`}
                        >
                          {broken ? (
                            <div className="w-full h-full bg-gradient-to-br from-[#2B2520] to-[#0D0B0A]" />
                          ) : (
                            <img
                              src={meta.imageUrl}
                              alt={txt(item.label)}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setImgFailed((prev) => ({ ...prev, [item.id]: true }))
                              }
                              style={{ objectPosition: meta.objectPosition || '50% 25%' }}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      );
                    })}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0D0B0A]/90 via-[#0D0B0A]/25 to-transparent"
                    />

                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-9 flex flex-col gap-2 text-white">
                      <span className="text-[12px] tabular-nums text-white/75">
                        {String(tradeIdx + 1).padStart(2, '0')} / 16 · {txt(selectedTrade.label)}
                      </span>
                      <p
                        style={{ fontFamily: displayFont, textWrap: 'balance' }}
                        className="text-[28px] sm:text-[38px] leading-[1.08] font-bold max-w-[26ch]"
                      >
                        {txt(selectedTradeMeta.promise)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* 06 — GROWTH (#B83D18)                                        */}
              {/* ============================================================ */}
              {active.id === 'growth' && (
                <div className="relative flex-1 p-6 sm:p-9 lg:p-12 flex flex-col justify-between gap-8 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden lg:block absolute -bottom-24 -end-24 opacity-[0.14]"
                  >
                    <OfficialMarkGlyph size={440} color="#FFFFFF" />
                  </div>

                  <div className="relative z-10 flex flex-col gap-4 max-w-[72ch]">
                    <span className="text-[12.5px] font-medium tabular-nums" style={{ color: active.muted }}>
                      06 · {txt(active.label)}
                    </span>
                    <h2
                      style={{ fontFamily: displayFont, letterSpacing: isAr ? 0 : '-0.035em', textWrap: 'balance' }}
                      className="text-[40px] sm:text-[58px] xl:text-[74px] leading-[0.96] font-bold"
                    >
                      {isAr
                        ? 'ابدأ صغيراً. توسع بلا تغيير.'
                        : isFr
                        ? 'Démarrez simple. Grandissez sans migrer.'
                        : 'Start focused. Scale without switching.'}
                    </h2>
                  </div>

                  <div className="relative z-10 flex flex-col gap-6 max-w-[680px]">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-5" style={{ borderColor: active.hairline }}>
                      {[
                        {
                          title: { en: 'AI Agents (MCP)', fr: 'Agents IA (MCP)', ar: 'وكلاء الذكاء' },
                          sub: { en: 'Scoped, revocable keys.', fr: 'Clés limitées et révocables.', ar: 'مفاتيح مقيدة وآمنة.' },
                        },
                        {
                          title: { en: 'Website Studio', fr: 'Site web intégré', ar: 'استوديو الموقع' },
                          sub: { en: 'Live site linked to ERP.', fr: 'Site connecté aux données.', ar: 'موقع متصل بالنظام.' },
                        },
                        {
                          title: { en: 'Multi-Branch', fr: 'Multi-agences', ar: 'تعدد الفروع' },
                          sub: { en: 'Add sites in seconds.', fr: 'Nouveaux sites en un clic.', ar: 'أضف فروعك بسهولة.' },
                        },
                      ].map((item, i) => (
                        <div key={i} className="flex flex-col gap-1">
                          <span className="text-[15.5px] font-semibold">{txt(item.title)}</span>
                          <span className="text-[13.5px]" style={{ color: active.muted }}>
                            {txt(item.sub)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setActiveId('entry');
                      }}
                      className="self-start inline-flex items-center gap-3 h-[50px] px-6 rounded-[12px] bg-[#FAF7F2] text-[#161311] text-[14.5px] font-semibold cursor-pointer hover:bg-white transition-colors"
                    >
                      <span>{isAr ? 'إنشاء مساحة العمل' : isFr ? 'Créer mon espace' : 'Create your workspace'}</span>
                      <ArrowRight size={16} className="rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Persistent bottom slab bar for chapters 01..06 */}
            {active.id !== 'entry' && (
              <footer
                className="shrink-0 px-5 sm:px-8 lg:px-10 py-3.5 border-t flex items-center justify-between gap-4"
                style={{ borderColor: active.hairline }}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous chapter"
                    onClick={() => goChapter(-1)}
                    className="h-[36px] px-3 rounded-[9px] inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      color: active.ink,
                      border: `1px solid ${active.hairline}`,
                    }}
                  >
                    <ArrowLeft size={14} className="rtl:rotate-180" />
                    <span className="hidden sm:inline">{isAr ? 'السابق' : isFr ? 'Précédent' : 'Previous'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Next chapter"
                    onClick={() => goChapter(1)}
                    className="h-[36px] px-3 rounded-[9px] inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer transition-colors"
                    style={{
                      color: active.ink,
                      border: `1px solid ${active.hairline}`,
                    }}
                  >
                    <span className="hidden sm:inline">{isAr ? 'التالي' : isFr ? 'Suivant' : 'Next'}</span>
                    <ArrowRight size={14} className="rtl:rotate-180" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setActiveId('entry');
                  }}
                  style={{ backgroundColor: active.ctaBg, color: active.ctaInk }}
                  className="h-[38px] px-4 rounded-[9px] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap hover:opacity-90 transition-opacity"
                >
                  <span>{isAr ? 'إنشاء حساب' : isFr ? 'Commencer' : 'Get started'}</span>
                  <ArrowRight size={14} className="rtl:rotate-180" />
                </button>
              </footer>
            )}
          </main>
        </div>

        {/* Mobile Bottom Scrollable Chapter Rail */}
        <nav
          aria-label={isFr ? 'Chapitres Atrium' : isAr ? 'أقسام أتريوم' : 'Atrium chapters'}
          className="flex lg:hidden items-center gap-2 overflow-x-auto pb-0.5 shrink-0 snap-x snap-proximity"
        >
          {CHAPTERS.map((ch) => {
            const isActive = ch.id === activeId;
            return (
              <button
                key={ch.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveId(ch.id)}
                style={{
                  backgroundColor: ch.bg,
                  color: ch.ink,
                  border: ch.border ? `1px solid ${ch.border}` : '1px solid transparent',
                }}
                className={`snap-start shrink-0 min-h-[48px] px-4 rounded-[12px] flex items-center gap-2.5 cursor-pointer transition-transform ${
                  isActive ? 'ring-2 ring-[#161311]/40' : 'opacity-90'
                }`}
              >
                <span className="text-[11px] tabular-nums opacity-65">{ch.index}</span>
                <span className="text-[13px] font-semibold whitespace-nowrap">{txt(ch.label)}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
