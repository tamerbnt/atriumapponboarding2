import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Gift,
  Lock,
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
import { AtriumInteractiveLogo } from './AtriumInteractiveLogo';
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
    label: { en: 'Sign in', fr: 'Connexion', ar: 'الدخول' },
    bg: '#FFFFFF',
    ink: '#0D0D0D',
    muted: 'rgba(13, 13, 13, 0.56)',
    hairline: 'rgba(13, 13, 13, 0.12)',
    ctaBg: '#0D0D0D',
    ctaInk: '#FFFFFF',
    isDark: false,
    border: 'rgba(13, 13, 13, 0.14)',
  },
  {
    id: 'teamwork',
    index: '01',
    label: { en: 'Teamwork', fr: 'Équipe', ar: 'الفريق' },
    bg: '#F4F3F0',
    ink: '#0D0D0D',
    muted: 'rgba(13, 13, 13, 0.62)',
    hairline: 'rgba(13, 13, 13, 0.12)',
    ctaBg: '#0D0D0D',
    ctaInk: '#FFFFFF',
    isDark: false,
  },
  {
    id: 'structure',
    index: '02',
    label: { en: 'Structure', fr: 'Structure', ar: 'التنظيم' },
    bg: '#E8E6E1',
    ink: '#0D0D0D',
    muted: 'rgba(13, 13, 13, 0.64)',
    hairline: 'rgba(13, 13, 13, 0.13)',
    ctaBg: '#0D0D0D',
    ctaInk: '#FFFFFF',
    isDark: false,
  },
  {
    id: 'traceability',
    index: '03',
    label: { en: 'Traceability', fr: 'Traçabilité', ar: 'التتبع' },
    bg: '#2A2623',
    ink: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.70)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0D0D',
    isDark: true,
  },
  {
    id: 'serenity',
    index: '04',
    label: { en: 'Serenity', fr: 'Sérénité', ar: 'الوضوح' },
    bg: '#161412',
    ink: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.68)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0D0D',
    isDark: true,
  },
  {
    id: 'trades',
    index: '05',
    label: { en: 'Trades', fr: 'Métiers', ar: 'القطاعات' },
    bg: '#0D0D0D',
    ink: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.66)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0D0D',
    isDark: true,
  },
  {
    id: 'growth',
    index: '06',
    label: { en: 'Growth', fr: 'Croissance', ar: 'النمو' },
    bg: '#CF5A2E',
    ink: '#FFFFFF',
    muted: 'rgba(255, 248, 244, 0.84)',
    hairline: 'rgba(255, 248, 244, 0.24)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0D0D',
    isDark: true,
  },
];

const TRADE_LIST: ReadonlyArray<{ id: BusinessCategory; label: Localized }> = [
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

const TRADE_LABEL_MAP: Record<BusinessCategory, Localized> = TRADE_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<BusinessCategory, Localized>
);

/* 6 balanced columns for the tilted counter-scrolling full-bleed mosaic */
const MOSAIC_COLUMNS: ReadonlyArray<{
  dir: 'up' | 'down';
  durationSec: number;
  offsetClass: string;
  items: ReadonlyArray<BusinessCategory>;
}> = [
  {
    dir: 'up',
    durationSec: 68,
    offsetClass: '-mt-16',
    items: ['construction_contractor', 'auto_garage', 'agriculture_farming', 'legal_accounting'],
  },
  {
    dir: 'down',
    durationSec: 78,
    offsetClass: '-mt-6',
    items: ['medical_clinic', 'trading_commercial', 'freelance_solo', 'logistics_delivery'],
  },
  {
    dir: 'up',
    durationSec: 84,
    offsetClass: '-mt-24',
    items: ['pos_inventory', 'education_cohort', 'manufacturing_production', 'real_estate'],
  },
  {
    dir: 'down',
    durationSec: 74,
    offsetClass: '-mt-10',
    items: ['appointment_service', 'rental_booking', 'project_milestone', 'membership_session'],
  },
  {
    dir: 'up',
    durationSec: 80,
    offsetClass: '-mt-20',
    items: ['logistics_delivery', 'pos_inventory', 'construction_contractor', 'medical_clinic'],
  },
  {
    dir: 'down',
    durationSec: 70,
    offsetClass: '-mt-4',
    items: ['agriculture_farming', 'real_estate', 'auto_garage', 'trading_commercial'],
  },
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

const LEDGER_ROWS: ReadonlyArray<{
  code: string;
  title: Localized;
  amount: string;
  type: 'debit' | 'credit';
}> = [
  { code: '5310', title: { en: 'Main counter cash desk', fr: 'Caisse principale comptoir', ar: 'الصندوق الرئيسي' }, amount: '+148 500 DA', type: 'debit' },
  { code: '7001', title: { en: 'Wholesale order #BL-0412', fr: 'Vente gros #BL-0412', ar: 'بيع جملة #BL-0412' }, amount: '+312 000 DA', type: 'credit' },
  { code: '4010', title: { en: 'Supplier settlement — Oran', fr: 'Règlement fournisseur — Oran', ar: 'تسوية مورد — وهران' }, amount: '-96 400 DA', type: 'debit' },
  { code: '4112', title: { en: 'Client balance receivable', fr: 'Encours client vérifié', ar: 'رصيد عميل موثق' }, amount: '+64 200 DA', type: 'credit' },
];

/* Subtle monochrome official Atrium wordmark for dark/growth headers */
const MonoWordmark: React.FC<{ color: string; dotColor?: string; height?: number }> = ({
  color,
  dotColor,
  height = 24,
}) => {
  const width = (height * LOCKUP_METRICS.wordmark.width) / LOCKUP_METRICS.wordmark.height;
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={LOCKUP_METRICS.wordmark.viewBox}
      fill="none"
      className="block shrink-0"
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
};

/* Kinetic double-slot label matching atrium.atriumdz.workers.dev nav hover */
const KineticLabel: React.FC<{ text: string; isRtl: boolean; className?: string }> = ({
  text,
  isRtl,
  className = '',
}) => {
  if (isRtl) {
    return (
      <span className={`atlas-kinetic-rtl ${className}`}>
        <span className="atlas-kinetic-line-primary">{text}</span>
        <span aria-hidden="true" className="atlas-kinetic-line-secondary">
          {text}
        </span>
      </span>
    );
  }
  return (
    <span className={`atlas-kinetic-label ${className}`} aria-label={text}>
      {Array.from(text).map((ch, idx) => (
        <span
          key={`${idx}-${ch}`}
          className="atlas-kinetic-char"
          style={{ transitionDelay: `${Math.min(idx * 16, 140)}ms` }}
          aria-hidden="true"
        >
          <span className="atlas-kinetic-primary">{ch === ' ' ? '\u00A0' : ch}</span>
          <span className="atlas-kinetic-secondary">{ch === ' ' ? '\u00A0' : ch}</span>
        </span>
      ))}
    </span>
  );
};

/* Individual tile inside the tilted counter-scrolling mosaic with edge-only optical lens hover */
interface MosaicTileProps {
  tileKey: string;
  cat: BusinessCategory;
  isHovered: boolean;
  isReducedMotion: boolean;
  onEnter: (tileKey: string, el: HTMLDivElement) => void;
  onMove: (e: React.PointerEvent<HTMLDivElement>, el: HTMLDivElement) => void;
  onLeave: (tileKey: string) => void;
}

const ATLAS_EDGE_KEEP_CENTER_MASK: React.CSSProperties = {
  maskImage:
    'linear-gradient(to right, transparent 0%, black 19%, black 81%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 17%, black 83%, transparent 100%)',
  WebkitMaskImage:
    'linear-gradient(to right, transparent 0%, black 19%, black 81%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 17%, black 83%, transparent 100%)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
};

const MosaicTile: React.FC<MosaicTileProps> = React.memo(
  ({
    tileKey,
    cat,
    isHovered,
    isReducedMotion,
    onEnter,
    onMove,
    onLeave,
  }) => {
    const meta = CATEGORY_SHOWCASE_META[cat];
    const tileRef = useRef<HTMLDivElement | null>(null);
    const showEdgeWarp = isHovered && !isReducedMotion;
    const imgFilterStyle = isHovered ? 'saturate(1.06) contrast(1.02)' : 'saturate(0.92)';

    return (
      <div
        ref={tileRef}
        onPointerEnter={() => tileRef.current && onEnter(tileKey, tileRef.current)}
        onPointerMove={(e) => tileRef.current && onMove(e, tileRef.current)}
        onPointerLeave={() => onLeave(tileKey)}
        className="relative w-full aspect-[4/5] rounded-[14px] overflow-hidden bg-[#EAE8E4] shadow-[0_6px_18px_-12px_rgba(13,13,13,0.16)]"
      >
        <div
          className="absolute inset-0"
          style={{
            filter: showEdgeWarp ? 'url(#atrium-atlas-lens)' : 'none',
            transform: 'scale(1.08)',
          }}
        >
          {meta?.imageUrl ? (
            <img
              src={meta.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover select-none"
              style={{
                objectPosition: meta.objectPosition || '50% 25%',
                filter: imgFilterStyle,
                transition: 'filter 200ms ease',
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#EFECE7] to-[#DCD8D0]" />
          )}
        </div>

        {/* Sharp unfiltered center overlay keeping center pixels locked while edges distort */}
        {showEdgeWarp && meta?.imageUrl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              ...ATLAS_EDGE_KEEP_CENTER_MASK,
              transform: 'scale(1.08)',
            }}
          >
            <img
              src={meta.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover select-none"
              style={{
                objectPosition: meta.objectPosition || '50% 25%',
                filter: imgFilterStyle,
              }}
            />
          </div>
        )}
      </div>
    );
  }
);
MosaicTile.displayName = 'MosaicTile';

export interface LandingAtlasPreviewProps {
  initialMode: 'login' | 'signup';
  initialLanguage: SupportedLanguage;
  onExit: () => void;
  onSwitchPreviewTab: (tab: 'photo' | 'approach' | 'approach2' | 'wordmark' | 'mark') => void;
}

export const LandingAtlasPreview: React.FC<LandingAtlasPreviewProps> = ({
  initialMode,
  initialLanguage,
  onExit,
  onSwitchPreviewTab,
}) => {
  const [lang, setLang] = useState<SupportedLanguage>(initialLanguage);
  const [activeId, setActiveId] = useState<ChapterKey>('entry');
  const [railExpanded, setRailExpanded] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [boardTab, setBoardTab] = useState<BoardTabId>('myday');
  const [activeWorkspaceViewId, setActiveWorkspaceViewId] = useState<string>('overview');
  const [roleLens, setRoleLens] = useState<RoleLensId>('owner');
  const [activeTradeId, setActiveTradeId] = useState<BusinessCategory>('pos_inventory');

  /* Hover lens state for the tilted mosaic */
  const [hoveredTileKey, setHoveredTileKey] = useState<string | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const lensAnimRef = useRef<{
    current: number;
    target: number;
    phase: number;
    raf: number | null;
    lastX: number;
    lastY: number;
  }>({
    current: 0,
    target: 0,
    phase: 0,
    raf: null,
    lastX: 0,
    lastY: 0,
  });

  const isAr = lang === 'ar';
  const isFr = lang === 'fr';
  const displayFont = isAr
    ? "'Alexandria', 'IBM Plex Sans Arabic', system-ui, sans-serif"
    : "'Bricolage Grotesque', 'IBM Plex Sans', system-ui, sans-serif";
  const bodyFont = isAr
    ? "'IBM Plex Sans Arabic', 'IBM Plex Sans', system-ui, sans-serif"
    : "'IBM Plex Sans', system-ui, sans-serif";
  const monoFont = "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace";

  const isReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  useEffect(() => {
    preloadAllCategoryShowcasePhotos();
  }, []);

  useEffect(() => {
    setAuthMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    return () => {
      if (lensAnimRef.current.raf !== null) {
        cancelAnimationFrame(lensAnimRef.current.raf);
      }
    };
  }, []);

  /* Keyboard chapter navigation */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const delta = isAr ? (e.key === 'ArrowLeft' ? 1 : -1) : e.key === 'ArrowRight' ? 1 : -1;
        setActiveId((curr) => {
          const idx = CHAPTERS.findIndex((c) => c.id === curr);
          const next = (idx + delta + CHAPTERS.length) % CHAPTERS.length;
          return CHAPTERS[next].id;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAr, onExit]);

  /* Smooth rAF optical lens ripple controller (runs ONLY while actively distorting) */
  const tickLens = useCallback(() => {
    const st = lensAnimRef.current;
    st.current += (st.target - st.current) * 0.22;
    st.target *= 0.91;
    if (hoveredTileRef.current && st.target < 18) {
      st.target = 18;
    }
    st.phase += 0.032;

    if (dispRef.current) {
      dispRef.current.setAttribute('scale', st.current < 0.08 ? '0' : st.current.toFixed(2));
    }
    if (turbRef.current && st.current >= 0.08) {
      const fx = 0.022 + Math.sin(st.phase) * 0.007;
      const fy = 0.030 + Math.cos(st.phase * 0.9) * 0.007;
      turbRef.current.setAttribute('baseFrequency', `${fx.toFixed(4)} ${fy.toFixed(4)}`);
    }

    if (st.current > 0.08 || st.target > 0.08 || hoveredTileRef.current) {
      st.raf = requestAnimationFrame(tickLens);
    } else {
      st.raf = null;
      if (dispRef.current) dispRef.current.setAttribute('scale', '0');
    }
  }, []);

  const hoveredTileRef = useRef<string | null>(null);

  const wakeLens = useCallback(
    (burst: number) => {
      if (isReducedMotion) return;
      const st = lensAnimRef.current;
      st.target = Math.max(st.target, Math.min(40, burst));
      if (st.raf === null) {
        st.raf = requestAnimationFrame(tickLens);
      }
    },
    [isReducedMotion, tickLens]
  );

  const handleTileEnter = useCallback(
    (tileKey: string, el: HTMLDivElement) => {
      hoveredTileRef.current = tileKey;
      setHoveredTileKey(tileKey);
      const rect = el.getBoundingClientRect();
      lensAnimRef.current.lastX = rect.left + rect.width / 2;
      lensAnimRef.current.lastY = rect.top + rect.height / 2;
      wakeLens(32);
    },
    [wakeLens]
  );

  const handleTileMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, _el: HTMLDivElement) => {
      if (isReducedMotion) return;
      const dx = e.clientX - lensAnimRef.current.lastX;
      const dy = e.clientY - lensAnimRef.current.lastY;
      const speed = Math.hypot(dx, dy);
      lensAnimRef.current.lastX = e.clientX;
      lensAnimRef.current.lastY = e.clientY;
      if (speed > 1.5) {
        wakeLens(18 + speed * 0.9);
      }
    },
    [isReducedMotion, wakeLens]
  );

  const handleTileLeave = useCallback((tileKey: string) => {
    if (hoveredTileRef.current === tileKey) {
      hoveredTileRef.current = null;
      setHoveredTileKey(null);
      lensAnimRef.current.target = 0;
    }
  }, []);

  const active = CHAPTERS.find((c) => c.id === activeId) ?? CHAPTERS[0];
  const activeIdx = CHAPTERS.findIndex((c) => c.id === activeId);
  const activeWorkspaceView =
    WORKSPACE_VIEWS.find((v) => v.id === activeWorkspaceViewId) ?? WORKSPACE_VIEWS[0];
  const activeTradeMeta = CATEGORY_SHOWCASE_META[activeTradeId];
  const txt = (loc: Localized) => loc[lang];

  const goChapter = (delta: number) => {
    const next = (activeIdx + delta + CHAPTERS.length) % CHAPTERS.length;
    setActiveId(CHAPTERS[next].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(
      isAr
        ? 'وضع المعاينة فقط — اضغط «الأصلي» للمتابعة.'
        : isFr
        ? 'Mode aperçu — cliquez sur Original pour vous connecter.'
        : 'Preview mode — click Original to continue with real sign-in.'
    );
  };

  const isEntry = active.id === 'entry';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'المقاربة الجديدة 3' : isFr ? 'Nouvelle approche 3' : 'New approach 3 preview'}
      style={{
        backgroundColor: '#F3F3F1',
        fontFamily: bodyFont,
      }}
      className="fixed inset-0 z-[130] w-screen h-[100dvh] p-[8px] sm:p-[10px] lg:p-[12px] flex flex-col gap-[8px] lg:gap-[10px] overflow-hidden"
    >
      {/* Scoped keyframes + kinetic slot hover CSS matching atrium.atriumdz.workers.dev */}
      <style>{`
        @keyframes atlasMosaicUp {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(0, -50%, 0); }
        }
        @keyframes atlasMosaicDown {
          0% { transform: translate3d(0, -50%, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .atlas-col-up {
          animation: atlasMosaicUp var(--atlas-dur, 72s) linear infinite;
          backface-visibility: hidden;
          will-change: transform;
        }
        .atlas-col-down {
          animation: atlasMosaicDown var(--atlas-dur, 78s) linear infinite;
          backface-visibility: hidden;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas-col-up, .atlas-col-down { animation: none !important; }
        }
        .atlas-kinetic-label {
          display: inline-flex;
          align-items: center;
          overflow: hidden;
          line-height: 1.15;
        }
        .atlas-kinetic-char {
          position: relative;
          display: inline-block;
          overflow: hidden;
          height: 1.15em;
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .atlas-kinetic-primary,
        .atlas-kinetic-secondary {
          display: block;
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
          transition-delay: inherit;
        }
        .atlas-kinetic-secondary {
          position: absolute;
          inset-inline-start: 0;
          top: 100%;
        }
        .group-atlas-tab:hover .atlas-kinetic-primary,
        .group-atlas-tab:focus-visible .atlas-kinetic-primary {
          transform: translateY(-100%);
        }
        .group-atlas-tab:hover .atlas-kinetic-secondary,
        .group-atlas-tab:focus-visible .atlas-kinetic-secondary {
          transform: translateY(-100%);
        }
        .atlas-kinetic-rtl {
          position: relative;
          display: inline-block;
          overflow: hidden;
          line-height: 1.2;
        }
        .atlas-kinetic-line-primary,
        .atlas-kinetic-line-secondary {
          display: block;
          transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .atlas-kinetic-line-secondary {
          position: absolute;
          inset-inline-start: 0;
          top: 100%;
          width: 100%;
        }
        .group-atlas-tab:hover .atlas-kinetic-line-primary,
        .group-atlas-tab:hover .atlas-kinetic-line-secondary {
          transform: translateY(-100%);
        }
      `}</style>

      {/* Hidden inline SVG optical displacement filter applied strictly to hovered tile */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute pointer-events-none"
      >
        <defs>
          <filter
            id="atrium-atlas-lens"
            x="-14%"
            y="-14%"
            width="128%"
            height="128%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.016 0.022"
              numOctaves="2"
              seed="7"
              result="lensNoise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="lensNoise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Top Switcher Bar */}
      <div className="shrink-0 flex items-center justify-between gap-2 min-h-[38px]">
        <div className="inline-flex items-center gap-1 p-1 rounded-[10px] bg-white border border-[#0D0D0D]/10 overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={onExit}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#525250] hover:text-[#0D0D0D] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'الأصلي' : 'Original'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('photo')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#525250] hover:text-[#0D0D0D] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'شبكة الصور' : isFr ? 'Grille photos' : 'Photo grid'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('approach')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#525250] hover:text-[#0D0D0D] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'المقاربة 1' : isFr ? 'Approche 1' : 'Approach 1'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('approach2')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#525250] hover:text-[#0D0D0D] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'المقاربة 2' : isFr ? 'Approche 2' : 'Approach 2'}
          </button>
          <button
            type="button"
            aria-pressed="true"
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-semibold bg-[#0D0D0D] text-white whitespace-nowrap shrink-0 cursor-default"
          >
            {isAr ? 'المقاربة 3' : isFr ? 'Nouvelle approche 3' : 'New approach 3'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('wordmark')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#525250] hover:text-[#0D0D0D] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'شبكة الشعار' : isFr ? 'Grille du logo' : 'Wordmark'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchPreviewTab('mark')}
            className="px-2.5 py-1 rounded-[7px] text-[12px] font-medium text-[#525250] hover:text-[#0D0D0D] hover:bg-black/5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAr ? 'الرمز' : isFr ? 'Symbole seul' : 'Form mark'}
          </button>
        </div>

        <div className="hidden sm:inline-flex items-center gap-1 shrink-0">
          <div className="inline-flex items-center gap-0.5 p-1 rounded-[10px] bg-white border border-[#0D0D0D]/10">
            {(['en', 'fr', 'ar'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className={`px-2 py-1 rounded-[6px] text-[11px] font-semibold uppercase cursor-pointer transition-colors ${
                  lang === code
                    ? 'bg-[#0D0D0D] text-white'
                    : 'text-[#61615F] hover:text-[#0D0D0D]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label={isAr ? 'إغلاق المعاينة' : isFr ? 'Quitter l’aperçu' : 'Exit preview'}
            onClick={onExit}
            className="w-[34px] h-[34px] rounded-[10px] bg-white border border-[#0D0D0D]/10 inline-flex items-center justify-center text-[#525250] hover:text-[#0D0D0D] hover:bg-[#FFFFFF] cursor-pointer transition-colors"
          >
            <X size={15} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Main Stage Slab — pure #FFFFFF matching the live landing page on 00 */}
      <main
        style={{
          backgroundColor: active.bg,
          color: active.ink,
          border: active.border ? `1px solid ${active.border}` : '1px solid transparent',
          transition: isReducedMotion
            ? 'none'
            : 'background-color 360ms cubic-bezier(0.22, 1, 0.36, 1), color 280ms ease',
        }}
        className="relative flex-1 min-h-0 rounded-[20px] sm:rounded-[24px] overflow-hidden flex flex-col"
      >
        {/* Inner Orientation Strip (clean minimal hairline, zero chrome bloat) */}
        <div
          className="relative z-30 shrink-0 px-5 sm:px-7 py-2.5 flex items-center justify-between gap-4 border-b"
          style={{
            borderColor: active.hairline,
            backgroundColor: isEntry ? 'rgba(255, 255, 255, 0.84)' : 'transparent',
            backdropFilter: isEntry ? 'blur(8px)' : undefined,
          }}
        >
          <span
            style={{ color: active.muted, fontFamily: monoFont }}
            className="text-[11.5px] font-medium truncate"
          >
            {isEntry
              ? isAr
                ? '16 قطاعاً حياً — مرّر على الصور للاستكشاف'
                : isFr
                ? '16 métiers en mouvement — survolez une image'
                : '16 sectors in motion — hover any photo'
              : `${active.index} · ${txt(active.label)}`}
          </span>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setRailExpanded((v) => !v)}
              style={{ color: active.muted }}
              className="hidden sm:inline-flex items-center gap-1 text-[11.5px] font-medium hover:opacity-100 opacity-85 cursor-pointer transition-opacity whitespace-nowrap"
            >
              <span>
                {railExpanded
                  ? isAr
                    ? 'إخفاء الشريط'
                    : isFr
                    ? 'Masquer les cases'
                    : 'Hide tiles'
                  : isAr
                  ? 'اكتشف أتريوم'
                  : isFr
                  ? 'Découvrez Atrium'
                  : 'Discover Atrium'}
              </span>
              {railExpanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            </button>

            <span
              style={{ color: active.muted, fontFamily: monoFont }}
              className="text-[11.5px] tabular-nums shrink-0"
            >
              {active.index} / 06
            </span>
          </div>
        </div>

        {/* STAGE CONTENT */}
        <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* 00 — ENTRY: Full-Bleed Tilted Moving Mosaic + Optical Lens Hover + Calm Carved Center Form */}
          {isEntry && (
            <div className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-white">
              {/* Tilted counter-scrolling documentary mosaic filling 100% of the stage */}
              <div
                aria-label={isFr ? 'Mosaïque des secteurs Atrium' : isAr ? 'فسيفساء قطاعات أتريوم' : 'Atrium sector photo mosaic'}
                className="absolute inset-0 overflow-hidden"
              >
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[132%] h-[155%] min-w-[1160px] grid grid-cols-6 gap-3.5 sm:gap-4"
                  style={{
                    transform: 'translate(-50%, -50%) rotate(-10deg)',
                  }}
                >
                  {MOSAIC_COLUMNS.map((col, colIdx) => (
                    <div key={colIdx} className={`relative overflow-visible ${col.offsetClass}`}>
                      <div
                        className={col.dir === 'up' ? 'atlas-col-up flex flex-col gap-3.5 sm:gap-4' : 'atlas-col-down flex flex-col gap-3.5 sm:gap-4'}
                        style={{
                          ['--atlas-dur' as string]: `${col.durationSec}s`,
                        }}
                      >
                        {/* Doubled list for seamless infinite loop */}
                        {[...col.items, ...col.items].map((cat, itemIdx) => {
                          const tileKey = `${colIdx}-${itemIdx}-${cat}`;
                          const isHovered = hoveredTileKey === tileKey;
                          return (
                            <MosaicTile
                              key={tileKey}
                              tileKey={tileKey}
                              cat={cat}
                              isHovered={isHovered}
                              isReducedMotion={isReducedMotion}
                              onEnter={handleTileEnter}
                              onMove={handleTileMove}
                              onLeave={handleTileLeave}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Carved pure-white center reading well (pointer-events-none so ALL outer photos stay hoverable!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    'radial-gradient(ellipse 430px 390px at 50% 50%, rgba(255,255,255,0.99) 0%, rgba(255,255,255,0.96) 50%, rgba(255,255,255,0.68) 72%, rgba(255,255,255,0.10) 92%, rgba(255,255,255,0) 100%)',
                }}
              />

              {/* Subtle top/bottom white feather edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-10"
                style={{
                  background: 'linear-gradient(to top, rgba(255,255,255,0.72), rgba(255,255,255,0))',
                }}
              />

              {/* Quiet centered Sign-In / Sign-Up Form floating cleanly inside the white clearing */}
              <div className="relative z-20 w-full max-w-[404px] px-5 sm:px-6 py-4 flex flex-col items-center text-center gap-4 sm:gap-5 max-h-full overflow-y-auto">
                <AtriumInteractiveLogo height={34} />

                <div className="flex flex-col gap-1.5 items-center">
                  <h1
                    style={{
                      fontFamily: displayFont,
                      letterSpacing: isAr ? 0 : '-0.03em',
                      textWrap: 'balance',
                    }}
                    className="text-[28px] sm:text-[34px] leading-[1.06] font-extrabold text-[#0D0D0D]"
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
                      ? 'Démarrer avec Atrium'
                      : 'Start with Atrium'}
                  </h1>
                  <p className="text-[14px] leading-[1.45] text-[#0D0D0D]/62 max-w-[34ch]">
                    {authMode === 'login'
                      ? isAr
                        ? 'قُد مؤسستك بقرارات واضحة لا بالحدس.'
                        : isFr
                        ? 'Pilotez votre entreprise avec des décisions, pas des tendances.'
                        : 'Return to your branches, ledgers, and daily rhythm.'
                      : isAr
                      ? 'تهيئة هادئة لمساحة عملك في دقائق.'
                      : isFr
                      ? 'Configurez votre espace multi-agences en quelques minutes.'
                      : 'Configure your multi-branch workspace in minutes.'}
                  </p>
                </div>

                <div className="w-full flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        isAr
                          ? 'معاينة — دخول Google متاح في الأصلي.'
                          : isFr
                          ? 'Aperçu — connexion Google disponible dans Original.'
                          : 'Preview mode — Google sign-in runs on Original.'
                      )
                    }
                    className="w-full h-[44px] px-4 rounded-[10px] border border-[#0D0D0D]/14 bg-white/95 hover:bg-white hover:border-[#0D0D0D]/30 text-[#0D0D0D] text-[14px] font-medium inline-flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>
                      {isAr
                        ? 'المتابعة باستخدام Google'
                        : isFr
                        ? 'Continuer avec Google'
                        : 'Continue with Google'}
                    </span>
                  </button>

                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() =>
                        setNotice(
                          isAr
                            ? 'معاينة — رمز الدعوة في الأصلي.'
                            : isFr
                            ? 'Aperçu — code de parrainage dans Original.'
                            : 'Preview mode — referral modal opens on Original.'
                        )
                      }
                      className="w-full h-[42px] px-4 rounded-[10px] border border-[#0D0D0D]/12 bg-white/90 hover:bg-white hover:border-[#0D0D0D]/26 text-[#0D0D0D]/85 text-[13.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Gift size={14} strokeWidth={1.8} aria-hidden="true" />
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
                  <span className="h-px flex-1 bg-[#0D0D0D]/10" />
                  <span
                    style={{ fontFamily: monoFont }}
                    className="text-[11px] text-[#0D0D0D]/48"
                  >
                    {isAr ? 'أو بالبريد' : isFr ? 'ou e-mail' : 'or email'}
                  </span>
                  <span className="h-px flex-1 bg-[#0D0D0D]/10" />
                </div>

                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-2.5 text-start">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="atlas-email"
                      className="text-[12px] font-medium text-[#0D0D0D]/68"
                    >
                      {isAr ? 'البريد الإلكتروني' : isFr ? 'Adresse e-mail' : 'Email address'}
                    </label>
                    <input
                      id="atlas-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isFr ? 'nom@entreprise.dz' : 'name@company.com'}
                      className="w-full h-[44px] px-3.5 rounded-[10px] border border-[#0D0D0D]/14 bg-white text-[#0D0D0D] text-[14px] outline-none transition-colors focus:border-[#0D0D0D]"
                    />
                  </div>

                  {authMode === 'login' && (
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="atlas-pass"
                        className="text-[12px] font-medium text-[#0D0D0D]/68"
                      >
                        {isAr ? 'كلمة المرور' : isFr ? 'Mot de passe' : 'Password'}
                      </label>
                      <div className="relative">
                        <input
                          id="atlas-pass"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full h-[44px] ps-3.5 pe-10 rounded-[10px] border border-[#0D0D0D]/14 bg-white text-[#0D0D0D] text-[14px] outline-none transition-colors focus:border-[#0D0D0D]"
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute inset-y-0 end-0 w-10 inline-flex items-center justify-center text-[#0D0D0D]/55 hover:text-[#0D0D0D] cursor-pointer"
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="group mt-1 w-full h-[46px] px-5 rounded-full bg-[#0D0D0D] hover:bg-[#232323] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>
                      {authMode === 'login'
                        ? isAr
                          ? 'دخول'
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
                      size={15}
                      className="transition-transform duration-150 group-hover:translate-x-[2px] rtl:rotate-180"
                    />
                  </button>

                  {notice && (
                    <p
                      role="status"
                      className="text-[12px] text-[#B83D18] text-center pt-0.5 leading-snug"
                    >
                      {notice}
                    </p>
                  )}
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((m) => (m === 'login' ? 'signup' : 'login'));
                    setNotice(null);
                  }}
                  className="text-[13px] text-[#0D0D0D]/62 hover:text-[#0D0D0D] cursor-pointer bg-transparent border-0"
                >
                  {authMode === 'login' ? (
                    <>
                      {isAr
                        ? 'جديد على أتريوم؟ '
                        : isFr
                        ? 'Nouveau sur Atrium ? '
                        : 'New to Atrium? '}
                      <span className="font-semibold text-[#0D0D0D] underline underline-offset-4">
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
                      <span className="font-semibold text-[#0D0D0D] underline underline-offset-4">
                        {isAr ? 'تسجيل الدخول' : isFr ? 'Se connecter' : 'Sign in'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* 01 — TEAMWORK */}
          {active.id === 'teamwork' && (
            <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10 lg:px-14 py-7 sm:py-10 flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 items-start lg:items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <h2
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.03em',
                    textWrap: 'balance',
                  }}
                  className="text-[36px] sm:text-[48px] xl:text-[54px] leading-[1.03] font-extrabold"
                >
                  {isAr
                    ? 'كل فريق في إيقاع واحد.'
                    : isFr
                    ? 'Chaque équipe sur le même rythme.'
                    : 'Every shift moves in sync.'}
                </h2>
                <p
                  className="text-[15.5px] leading-[1.6] max-w-[42ch]"
                  style={{ color: active.muted }}
                >
                  {isAr
                    ? 'المهام اليومية والروتين والمتابعات موزعة بوضوح لكل فرع ومناوبة دون فوضى الرسائل.'
                    : isFr
                    ? 'Missions quotidiennes, routines récurrentes et relances centralisées par agence — sans dépendre des groupes de messages.'
                    : 'Daily checklists, recurring routines, and handoffs organized by branch instead of buried in chat threads.'}
                </p>
              </div>

              <div className="lg:col-span-7 w-full rounded-[16px] bg-white border border-[#0D0D0D]/10 overflow-hidden">
                <div className="flex items-center gap-1 p-2 border-b border-[#0D0D0D]/10">
                  {(
                    [
                      { id: 'myday', label: { en: 'My day', fr: 'Ma journée', ar: 'يومي' } },
                      { id: 'all', label: { en: 'All tasks', fr: 'Toutes', ar: 'الكل' } },
                      { id: 'routines', label: { en: 'Routines', fr: 'Routines', ar: 'الروتين' } },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={boardTab === tab.id}
                      onClick={() => setBoardTab(tab.id)}
                      className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        boardTab === tab.id
                          ? 'bg-[#0D0D0D] text-white'
                          : 'text-[#0D0D0D]/62 hover:text-[#0D0D0D] hover:bg-black/5'
                      }`}
                    >
                      {txt(tab.label)}
                    </button>
                  ))}
                </div>
                <div className="divide-y divide-[#0D0D0D]/8">
                  {BOARD_ROWS[boardTab].map((row, idx) => (
                    <div
                      key={idx}
                      className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-[14.5px] font-medium text-[#0D0D0D] truncate">
                          {txt(row.title)}
                        </span>
                        <span className="text-[12px] text-[#0D0D0D]/55">
                          {txt(row.owner)}
                        </span>
                      </div>
                      <span
                        style={{ fontFamily: monoFont }}
                        className="text-[12px] tabular-nums text-[#0D0D0D]/60 shrink-0"
                      >
                        {txt(row.state)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 02 — STRUCTURE */}
          {active.id === 'structure' && (
            <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10 lg:px-14 py-7 sm:py-10 flex flex-col gap-8 justify-center">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <h2
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.03em',
                    textWrap: 'balance',
                  }}
                  className="text-[36px] sm:text-[48px] leading-[1.03] font-extrabold max-w-[16ch]"
                >
                  {isAr
                    ? 'نظام واحد بدل تسع أدوات.'
                    : isFr
                    ? 'Neuf vues, une seule structure.'
                    : 'Nine views. One clear spine.'}
                </h2>
                <p
                  className="text-[15px] leading-[1.55] max-w-[42ch]"
                  style={{ color: active.muted }}
                >
                  {txt(activeWorkspaceView.detail)}
                </p>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
                {WORKSPACE_VIEWS.map((view, idx) => {
                  const isSel = view.id === activeWorkspaceViewId;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      aria-pressed={isSel}
                      onClick={() => setActiveWorkspaceViewId(view.id)}
                      className={`p-3 rounded-[12px] border text-start flex flex-col justify-between gap-4 cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]'
                          : 'bg-white/75 text-[#0D0D0D] border-[#0D0D0D]/10 hover:bg-white'
                      }`}
                    >
                      <span
                        style={{ fontFamily: monoFont }}
                        className={`text-[10.5px] tabular-nums ${
                          isSel ? 'text-white/60' : 'text-[#0D0D0D]/45'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-[13px] font-semibold leading-tight truncate">
                        {txt(view.label)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 03 — TRACEABILITY */}
          {active.id === 'traceability' && (
            <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10 lg:px-14 py-7 sm:py-10 flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 items-start lg:items-center">
              <div className="lg:col-span-5 flex flex-col gap-4">
                <h2
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.03em',
                    textWrap: 'balance',
                  }}
                  className="text-[36px] sm:text-[48px] leading-[1.03] font-extrabold text-white"
                >
                  {isAr
                    ? 'شاهد أين تتسرب السيولة.'
                    : isFr
                    ? 'Voyez exactement où ça fuit.'
                    : 'Trace every dinar without guesswork.'}
                </h2>
                <p
                  className="text-[15.5px] leading-[1.6] max-w-[40ch]"
                  style={{ color: active.muted }}
                >
                  {isAr
                    ? 'يوميات SCF مدمجة، صناديق مرتبطة بكل فرع، وسجل واضح جاهز للمحاسب في أي لحظة.'
                    : isFr
                    ? 'Journaux SCF intégrés, caisses reliées à chaque site et écritures prêtes à exporter pour votre comptable.'
                    : 'Built-in SCF journals link counter cash, wholesale slips, and supplier settlements automatically.'}
                </p>
              </div>

              <div className="lg:col-span-7 w-full rounded-[16px] border border-white/14 bg-white/[0.04] divide-y divide-white/10">
                {LEDGER_ROWS.map((row) => (
                  <div
                    key={row.code}
                    className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        style={{ fontFamily: monoFont }}
                        className="text-[12px] text-white/50 tabular-nums shrink-0"
                      >
                        {row.code}
                      </span>
                      <span className="text-[14.5px] text-white font-medium truncate">
                        {txt(row.title)}
                      </span>
                    </div>
                    <span
                      style={{ fontFamily: monoFont }}
                      className={`text-[13px] tabular-nums font-medium shrink-0 ${
                        row.amount.startsWith('+') ? 'text-white' : 'text-[#F09B78]'
                      }`}
                    >
                      {row.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 04 — SERENITY */}
          {active.id === 'serenity' && (
            <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10 lg:px-14 py-7 sm:py-10 flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 items-start lg:items-center">
              <div className="lg:col-span-5 flex flex-col gap-5">
                <h2
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.03em',
                    textWrap: 'balance',
                  }}
                  className="text-[36px] sm:text-[48px] leading-[1.03] font-extrabold text-white"
                >
                  {isAr
                    ? 'لكل دور ما يحتاجه فقط.'
                    : isFr
                    ? 'Chacun voit juste ce qu’il faut.'
                    : 'Quiet access control, built in.'}
                </h2>
                <div className="inline-flex self-start items-center gap-1 p-1 rounded-[10px] bg-white/8 border border-white/12">
                  {(
                    [
                      { id: 'owner', label: { en: 'Owner', fr: 'Direction', ar: 'المالك' } },
                      { id: 'manager', label: { en: 'Manager', fr: 'Manager', ar: 'المدير' } },
                      { id: 'employee', label: { en: 'Employee', fr: 'Employé', ar: 'الموظف' } },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={roleLens === r.id}
                      onClick={() => setRoleLens(r.id)}
                      className={`px-3 py-1.5 rounded-[7px] text-[12.5px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        roleLens === r.id
                          ? 'bg-white text-[#0D0D0D]'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {txt(r.label)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLE_MODULES.map((mod) => {
                  const allowed = mod.access[roleLens];
                  return (
                    <div
                      key={mod.id}
                      className={`px-4 py-3.5 rounded-[12px] border flex items-center justify-between gap-3 transition-opacity duration-200 ${
                        allowed
                          ? 'border-white/20 bg-white/[0.06] text-white opacity-100'
                          : 'border-white/8 bg-transparent text-white/40 opacity-55'
                      }`}
                    >
                      <span className="text-[14px] font-medium truncate">{txt(mod.label)}</span>
                      {allowed ? (
                        <Check size={15} className="text-white shrink-0" />
                      ) : (
                        <Lock size={14} className="text-white/45 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 05 — TRADES (connected directly to clicks on the 00 moving mosaic!) */}
          {active.id === 'trades' && (
            <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10 lg:px-12 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              <div className="lg:col-span-6 relative rounded-[16px] overflow-hidden bg-[#181818] min-h-[240px]">
                {activeTradeMeta?.imageUrl && (
                  <img
                    src={activeTradeMeta.imageUrl}
                    alt={txt(TRADE_LABEL_MAP[activeTradeId])}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: activeTradeMeta.objectPosition || '50% 24%' }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/28 to-transparent flex flex-col justify-end p-5 sm:p-7 gap-1.5">
                  <span
                    style={{ fontFamily: monoFont }}
                    className="text-[11.5px] text-white/75"
                  >
                    {isAr ? 'قطاع مهيّأ مسبقاً' : isFr ? 'Atrium en situation' : 'Ready-made vertical'}
                  </span>
                  <h3
                    style={{ fontFamily: displayFont, letterSpacing: isAr ? 0 : '-0.025em' }}
                    className="text-[28px] sm:text-[36px] font-extrabold text-white leading-[1.06]"
                  >
                    {txt(TRADE_LABEL_MAP[activeTradeId])}
                  </h3>
                  <p className="text-[14.5px] text-white/80 max-w-[44ch]">
                    {txt(activeTradeMeta.promise)}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TRADE_LIST.map((item) => {
                    const isSel = item.id === activeTradeId;
                    const meta = CATEGORY_SHOWCASE_META[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSel}
                        onClick={() => setActiveTradeId(item.id)}
                        className={`group relative rounded-[10px] overflow-hidden aspect-[4/3] cursor-pointer text-start border transition-all ${
                          isSel
                            ? 'border-white ring-1 ring-white'
                            : 'border-white/12 opacity-70 hover:opacity-100'
                        }`}
                      >
                        {meta?.imageUrl && (
                          <img
                            src={meta.imageUrl}
                            alt={txt(item.label)}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            style={{ objectPosition: meta.objectPosition || '50% 24%' }}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/15 to-transparent flex items-end p-2">
                          <span className="text-[11px] font-medium text-white leading-tight truncate">
                            {txt(item.label)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 06 — GROWTH */}
          {active.id === 'growth' && (
            <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-10 lg:px-14 py-8 sm:py-12 flex flex-col justify-center">
              <div className="max-w-[760px] flex flex-col gap-6 sm:gap-8">
                <MonoWordmark color="#FFFFFF" dotColor="#0D0D0D" height={24} />
                <h2
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.03em',
                    textWrap: 'balance',
                  }}
                  className="text-[38px] sm:text-[54px] lg:text-[62px] leading-[1.01] font-extrabold text-white"
                >
                  {isAr
                    ? 'نظام ينمو مع كل فرع جديد.'
                    : isFr
                    ? 'Conçu pour durer et grandir.'
                    : 'Built for your next ten branches.'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-white/25 pt-5">
                  {[
                    {
                      title: { en: '16 Ready Sectors', fr: '16 secteurs prêts', ar: '16 قطاعاً جاهزاً' },
                      sub: { en: 'Workflows matched to your trade.', fr: 'Écrans adaptés à votre métier.', ar: 'إعدادات ملائمة لنشاطك.' },
                    },
                    {
                      title: { en: 'Connected Website', fr: 'Site web relié', ar: 'موقع متصل' },
                      sub: { en: 'Live offers synced from stock.', fr: 'Catalogue lié à vos stocks.', ar: 'متزامن مباشرة مع المخزون.' },
                    },
                    {
                      title: { en: 'Multi-Branch', fr: 'Multi-agences', ar: 'تعدد الفروع' },
                      sub: { en: 'Isolated cash & numbering.', fr: 'Caisses et séries séparées.', ar: 'صناديق وترقيم مستقل لكل فرع.' },
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-1">
                      <span className="text-[15.5px] font-semibold text-white">{txt(item.title)}</span>
                      <span className="text-[13.5px] text-white/82">{txt(item.sub)}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setActiveId('entry');
                  }}
                  className="self-start inline-flex items-center gap-2.5 h-[48px] px-6 rounded-full bg-white text-[#0D0D0D] text-[14.5px] font-semibold cursor-pointer hover:bg-[#F4F3F0] transition-colors"
                >
                  <span>{isAr ? 'إنشاء مساحة العمل' : isFr ? 'Créer mon espace' : 'Create your workspace'}</span>
                  <ArrowRight size={16} className="rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Inline Prev / Next Footer on chapters 01..06 */}
        {!isEntry && (
          <footer
            className="shrink-0 px-5 sm:px-7 py-3 border-t flex items-center justify-between gap-4"
            style={{ borderColor: active.hairline }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous chapter"
                onClick={() => goChapter(-1)}
                className="h-[34px] px-3 rounded-[9px] inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer"
                style={{ color: active.ink, border: `1px solid ${active.hairline}` }}
              >
                <ArrowLeft size={14} className="rtl:rotate-180" />
                <span className="hidden sm:inline">{isAr ? 'السابق' : isFr ? 'Précédent' : 'Previous'}</span>
              </button>
              <button
                type="button"
                aria-label="Next chapter"
                onClick={() => goChapter(1)}
                className="h-[34px] px-3 rounded-[9px] inline-flex items-center gap-1.5 text-[12.5px] font-medium cursor-pointer"
                style={{ color: active.ink, border: `1px solid ${active.hairline}` }}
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
              className="h-[36px] px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap hover:opacity-90 transition-opacity"
            >
              <span>{isAr ? 'إنشاء حساب' : isFr ? 'Commencer' : 'Get started'}</span>
              <ArrowRight size={14} className="rtl:rotate-180" />
            </button>
          </footer>
        )}
      </main>

      {/* Bottom Horizontal Chapter Boxes with Kinetic Slot Hover */}
      {railExpanded ? (
        <nav
          aria-label={isFr ? 'Chapitres Atrium' : isAr ? 'أقسام أتريوم' : 'Atrium chapters'}
          className="shrink-0 flex items-stretch gap-[8px] lg:gap-[10px] h-[68px] sm:h-[76px] lg:h-[84px] overflow-x-auto snap-x snap-proximity"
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
                  flexGrow: isActive ? 3.1 : 1,
                  flexBasis: 0,
                  transition: isReducedMotion
                    ? 'none'
                    : 'flex-grow 400ms cubic-bezier(0.22, 1, 0.36, 1), transform 160ms ease-out',
                }}
                className={`group-atlas-tab relative snap-start shrink-0 rounded-[16px] px-3.5 sm:px-4 py-2.5 flex flex-col justify-between text-start overflow-hidden cursor-pointer hover:brightness-[0.985] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D0D0D] ${
                  isActive ? 'min-w-[164px] sm:min-w-[230px]' : 'min-w-[94px] sm:min-w-[108px]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className="text-[11px] font-medium tabular-nums"
                    style={{ color: ch.muted, fontFamily: monoFont }}
                  >
                    {ch.index}
                  </span>
                </div>

                <span
                  style={{ fontFamily: displayFont }}
                  className={`font-bold tracking-[-0.02em] leading-[1.12] w-full truncate ${
                    isActive ? 'text-[17px] sm:text-[20px]' : 'text-[13px] sm:text-[14px]'
                  }`}
                >
                  <KineticLabel text={txt(ch.label)} isRtl={isAr} />
                </span>
              </button>
            );
          })}
        </nav>
      ) : (
        <div className="shrink-0 flex justify-center py-0.5">
          <button
            type="button"
            onClick={() => setRailExpanded(true)}
            className="inline-flex items-center gap-2.5 px-4 h-[40px] rounded-full bg-white border border-[#0D0D0D]/14 text-[#0D0D0D] text-[13px] font-semibold cursor-pointer hover:bg-[#FAFAFA] transition-colors"
          >
            <svg
              width="14"
              height="14"
              viewBox={LOCKUP_METRICS.mark.viewBox}
              aria-hidden="true"
              className="shrink-0"
            >
              <g transform={`translate(${LOCKUP_METRICS.mark.center[0]}, ${LOCKUP_METRICS.mark.center[1]})`}>
                {MARK_PETALS.map((d, idx) => (
                  <path key={idx} d={d} fill="#0D0D0D" />
                ))}
                <path d={MARK_DIAMOND} fill="#CF5A2E" />
              </g>
            </svg>
            <span>{isAr ? 'اكتشف أتريوم' : isFr ? 'Découvrez Atrium' : 'Discover Atrium'}</span>
            <ChevronUp size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
