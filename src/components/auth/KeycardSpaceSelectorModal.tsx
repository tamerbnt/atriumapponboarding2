import React, { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LayoutGrid,
  Layers,
  MapPin,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { BusinessCategory, SupportedLanguage } from '../../types/index';
import type { LoginSpaceOption } from '../../lib/supabase/services/authService';
import { CATEGORY_SHOWCASE_META } from './categoryShowcaseAssets';
import { AtriumBrandMark } from '../modals/DesktopUpgradeModal';
import { getRoleLocalizedLabel } from '../../utils/roleCatalog';

export interface KeycardSpaceSelectorModalProps {
  isOpen: boolean;
  email: string;
  spaces: LoginSpaceOption[];
  language: SupportedLanguage;
  isPreview?: boolean;
  isSubmitting?: boolean;
  error?: string | null;
  onSelect: (space: LoginSpaceOption) => void;
  onCancel: () => void;
}

function mtxt(lang: SupportedLanguage, en: string, fr: string, ar: string): string {
  return lang === 'ar' ? ar : lang === 'fr' ? fr : en;
}

function formatCategoryLabel(category: string | undefined, lang: SupportedLanguage): string {
  switch (category) {
    case 'membership_session':
      return mtxt(lang, 'Fitness & Club', 'Fitness & Club', 'نادي ولياقة');
    case 'appointment_service':
      return mtxt(lang, 'Salon & Booking', 'Salon & Rendez-vous', 'صالون ومواعيد');
    case 'pos_inventory':
      return mtxt(lang, 'Retail & POS', 'Commerce & Caisse', 'تجارة ونقطة بيع');
    case 'rental_booking':
    case 'rental_venue':
      return mtxt(lang, 'Rentals & Venue', 'Locations & Espaces', 'إيجار وقاعات');
    case 'education_cohort':
    case 'education_academy':
      return mtxt(lang, 'Education', 'Formation & École', 'تعليم وأكاديمية');
    case 'project_milestone':
      return mtxt(lang, 'Projects & Agency', 'Projets & Agence', 'مشاريع ووكالة');
    case 'trading_commercial':
    case 'b2b_trading':
      return mtxt(lang, 'Trading & B2B', 'Négoce & B2B', 'تجارة الجملة');
    case 'medical_clinic':
      return mtxt(lang, 'Clinic & Health', 'Clinique & Santé', 'عيادة وصحة');
    case 'auto_garage':
    case 'garage_auto':
      return mtxt(lang, 'Auto Workshop', 'Garage & Auto', 'ورشة سيارات');
    case 'real_estate':
      return mtxt(lang, 'Real Estate', 'Immobilier', 'عقارات');
    case 'manufacturing_production':
    case 'manufacturing':
      return mtxt(lang, 'Manufacturing', 'Production', 'تصنيع');
    case 'legal_accounting':
    case 'legal_notary':
      return mtxt(lang, 'Legal & Accounting', 'Juridique & Comptabilité', 'قانون ومحاسبة');
    case 'logistics_delivery':
    case 'logistics_fleet':
      return mtxt(lang, 'Logistics & Delivery', 'Logistique & Livraison', 'لوجستيك وتوصيل');
    case 'construction_contractor':
    case 'contractor_construction':
      return mtxt(lang, 'Construction', 'BTP & Chantiers', 'مقاولات وبناء');
    case 'agriculture_farming':
    case 'agri_commodity':
      return mtxt(lang, 'Agriculture', 'Agriculture', 'فلاحة');
    case 'freelance_solo':
    case 'freelance_studio':
      return mtxt(lang, 'Freelance Studio', 'Studio Indépendant', 'استوديو مستقل');
    default:
      return mtxt(lang, 'Workspace', 'Espace', 'مساحة عمل');
  }
}

function getHeroPhoto(category: string | undefined): string | undefined {
  if (!category) return undefined;
  const meta = CATEGORY_SHOWCASE_META[category as BusinessCategory];
  return meta?.imageUrl;
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'AT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
}

export const PREVIEW_KEYCARD_SPACES: LoginSpaceOption[] = [
  {
    accountId: 'preview-acc-1',
    businessId: 'preview-biz-atlas',
    businessName: 'Maison Atlas',
    businessCategory: 'pos_inventory',
    branchId: 'preview-br-hydra',
    branchName: 'Hydra Flagship',
    branchCode: 'ALG-01',
    branchAddress: 'Algiers',
    isMainBranch: true,
    role: 'Owner',
    roleKey: 'owner',
  },
  {
    accountId: 'preview-acc-1',
    businessId: 'preview-biz-elbiar',
    businessName: 'Clinique El Biar',
    businessCategory: 'medical_clinic',
    branchId: 'preview-br-elbiar',
    branchName: 'Medical Center',
    branchCode: 'ALG-02',
    branchAddress: 'El Biar, Algiers',
    isMainBranch: false,
    role: 'Manager',
    roleKey: 'manager',
    customJobTitle: 'Branch Director',
  },
  {
    accountId: 'preview-acc-1',
    businessId: 'preview-biz-khelifi',
    businessName: 'Atelier Khelifi',
    businessCategory: 'auto_garage',
    branchId: 'preview-br-oran',
    branchName: 'Oran Service Bay',
    branchCode: 'ORN-04',
    branchAddress: 'Bir El Djir, Oran',
    isMainBranch: false,
    role: 'Manager',
    roleKey: 'manager',
    customJobTitle: 'Operations Lead',
  },
  {
    accountId: 'preview-acc-1',
    businessId: 'preview-biz-kenza',
    businessName: 'Studio Kenza',
    businessCategory: 'appointment_service',
    branchId: 'preview-br-sidiyahia',
    branchName: 'Sidi Yahia Salon',
    branchCode: 'ALG-07',
    branchAddress: 'Hydra, Algiers',
    isMainBranch: false,
    role: 'Owner',
    roleKey: 'owner',
    customJobTitle: 'Managing Partner',
  },
];

// Card accent finishes subtle enough to feel like real anodized aluminum / matte cards
const CARD_ACCENT_LINE = [
  '#C9461F', // Atrium Terracotta
  '#C89A5B', // Warm Brushed Brass
  '#8C969E', // Titanium Slate
  '#9A7263', // Smoked Bronze
];

function computeFanPose(
  offset: number,
  total: number,
  isSelected: boolean,
  isHovered: boolean,
  isRtl: boolean
) {
  const dir = isRtl ? -1 : 1;
  const clamped = Math.max(-3, Math.min(3, offset));
  if (isSelected) {
    return {
      x: 0,
      y: -18,
      rotate: 0,
      scale: 1,
      zIndex: 40,
      opacity: 1,
    };
  }
  const abs = Math.abs(clamped);
  const spread = total <= 3 ? 132 : 108;
  const x = clamped * spread * dir;
  const y = 18 + abs * 16 - (isHovered ? 24 : 0);
  const rotate = clamped * (total <= 3 ? 8.5 : 7) * dir + (isHovered ? -clamped * 1.4 * dir : 0);
  const scale = Math.max(0.84, 0.94 - (abs - 1) * 0.05) + (isHovered ? 0.03 : 0);
  const zIndex = isHovered ? 35 : 30 - abs * 4;
  const opacity = abs > 2 ? 0.72 : 1 - (abs - 1) * 0.08;
  return { x, y, rotate, scale, zIndex, opacity };
}

export const KeycardSpaceSelectorModal: React.FC<KeycardSpaceSelectorModalProps> = ({
  isOpen,
  email,
  spaces,
  language,
  isPreview = false,
  isSubmitting = false,
  error = null,
  onSelect,
  onCancel,
}) => {
  const titleId = useId();
  const isRtl = language === 'ar';
  const prefersReducedMotion = useReducedMotion();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [layoutMode, setLayoutMode] = useState<'fan' | 'grid'>('fan');
  const [searchQuery, setSearchQuery] = useState('');
  const [insertedSpace, setInsertedSpace] = useState<LoginSpaceOption | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setHoveredIdx(null);
      setInsertedSpace(null);
      return;
    }
    const mainIdx = Math.max(
      0,
      spaces.findIndex((s) => s.isMainBranch)
    );
    setSelectedIdx(mainIdx);
    setLayoutMode(spaces.length > 6 ? 'grid' : 'fan');
    setSearchQuery('');
    setHoveredIdx(null);
    setInsertedSpace(null);
  }, [isOpen, spaces]);

  const filteredSpaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return spaces;
    return spaces.filter((sp) => {
      const roleLabel =
        sp.customJobTitle?.trim() ||
        getRoleLocalizedLabel(sp.businessCategory, sp.roleKey || sp.role, language);
      return [
        sp.businessName,
        sp.branchName,
        sp.branchCode || '',
        sp.branchAddress || '',
        roleLabel,
        formatCategoryLabel(sp.businessCategory, language),
      ].some((f) => f.toLowerCase().includes(q));
    });
  }, [spaces, searchQuery, language]);

  const safeIdx = Math.min(selectedIdx, Math.max(0, filteredSpaces.length - 1));
  const activeSpace = filteredSpaces[safeIdx] || null;

  // Global keyboard handling inside modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        e.preventDefault();
        onCancel();
      } else if (insertedSpace) {
        return;
      } else if (e.key === 'ArrowRight' && filteredSpaces.length > 1) {
        e.preventDefault();
        setSelectedIdx((prev) =>
          isRtl
            ? (prev - 1 + filteredSpaces.length) % filteredSpaces.length
            : (prev + 1) % filteredSpaces.length
        );
      } else if (e.key === 'ArrowLeft' && filteredSpaces.length > 1) {
        e.preventDefault();
        setSelectedIdx((prev) =>
          isRtl
            ? (prev + 1) % filteredSpaces.length
            : (prev - 1 + filteredSpaces.length) % filteredSpaces.length
        );
      } else if (e.key === 'ArrowDown' && filteredSpaces.length > 1 && layoutMode === 'grid') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev + 2) % filteredSpaces.length);
      } else if (e.key === 'ArrowUp' && filteredSpaces.length > 1 && layoutMode === 'grid') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev - 2 + filteredSpaces.length) % filteredSpaces.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, filteredSpaces.length, isRtl, layoutMode, insertedSpace, onCancel]);

  const handleConfirm = () => {
    if (!activeSpace || isSubmitting) return;
    if (isPreview) {
      setInsertedSpace(activeSpace);
      return;
    }
    onSelect(activeSpace);
  };

  const spring = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.85 };

  const activeRoleLabel = activeSpace
    ? activeSpace.customJobTitle?.trim() ||
      getRoleLocalizedLabel(
        activeSpace.businessCategory,
        activeSpace.roleKey || activeSpace.role,
        language
      )
    : '';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          dir={isRtl ? 'rtl' : 'ltr'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSubmitting) onCancel();
          }}
          className="fixed inset-0 z-[9996] flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-[#12100E]/70"
        >
          {/* Warm Limestone Reception Desk Surface */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
            style={{
              backgroundColor: '#F1ECE6',
              backgroundImage:
                'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.68) 0%, rgba(241,236,230,0) 65%)',
              fontFamily: isRtl ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)',
            }}
            className="relative w-full max-w-[920px] rounded-[24px] border border-[#17130F]/10 shadow-[0_32px_90px_-24px_rgba(12,10,8,0.52)] text-[#17130F] overflow-hidden flex flex-col"
          >
            {/* Top Desk Bar */}
            <div className="flex items-start sm:items-center justify-between gap-4 px-6 sm:px-8 pt-6 pb-4 border-b border-[#17130F]/[0.07]">
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-2.5">
                  <AtriumBrandMark size={18} />
                  <h2
                    id={titleId}
                    className="text-[20px] sm:text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] rtl:tracking-normal text-[#17130F]"
                  >
                    {mtxt(
                      language,
                      'Select your access card',
                      'Choisissez votre carte d’accès',
                      'اختر بطاقة الدخول'
                    )}
                  </h2>
                </div>
                <p className="text-[13px] leading-[1.45] text-[#5A5047] truncate">
                  {email}
                  <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                  <span className="tabular-nums">
                    {mtxt(
                      language,
                      `${spaces.length} branches`,
                      `${spaces.length} sites`,
                      `${spaces.length} فروع`
                    )}
                  </span>
                  {isPreview && (
                    <>
                      <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                      <span>
                        {mtxt(
                          language,
                          'Preview only',
                          'Aperçu uniquement',
                          'معاينة فقط'
                        )}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Fan / Grid View Switcher */}
                <div
                  role="tablist"
                  aria-label={mtxt(language, 'Card layout', 'Disposition', 'طريقة العرض')}
                  className="hidden sm:inline-flex items-center p-0.5 rounded-[10px] bg-[#17130F]/[0.06]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={layoutMode === 'fan'}
                    onClick={() => setLayoutMode('fan')}
                    className={`h-8 px-2.5 rounded-[8px] inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      layoutMode === 'fan'
                        ? 'bg-[#FFFFFF] text-[#17130F] shadow-[0_1px_2px_rgba(23,19,15,0.10)]'
                        : 'text-[#5A5047] hover:text-[#17130F]'
                    }`}
                  >
                    <Layers size={13} strokeWidth={2} aria-hidden="true" />
                    <span>{mtxt(language, 'Deck', 'Éventail', 'مجموعة')}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={layoutMode === 'grid'}
                    onClick={() => setLayoutMode('grid')}
                    className={`h-8 px-2.5 rounded-[8px] inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      layoutMode === 'grid'
                        ? 'bg-[#FFFFFF] text-[#17130F] shadow-[0_1px_2px_rgba(23,19,15,0.10)]'
                        : 'text-[#5A5047] hover:text-[#17130F]'
                    }`}
                  >
                    <LayoutGrid size={13} strokeWidth={2} aria-hidden="true" />
                    <span>{mtxt(language, 'Grid', 'Grille', 'شبكة')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  data-no-liquid="true"
                  disabled={isSubmitting}
                  onClick={onCancel}
                  aria-label={mtxt(language, 'Close', 'Fermer', 'إغلاق')}
                  className="w-9 h-9 rounded-full bg-[#17130F]/[0.06] hover:bg-[#17130F]/[0.11] text-[#17130F] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#17130F] focus-visible:outline-offset-2"
                >
                  <X size={16} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Optional Search for larger multi-branch orgs */}
            {spaces.length > 5 && !insertedSpace && (
              <div className="px-6 sm:px-8 pt-4">
                <div className="relative max-w-[320px]">
                  <Search
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 text-[#5A5047]"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedIdx(0);
                    }}
                    placeholder={mtxt(
                      language,
                      'Filter branch, city, or role',
                      'Filtrer site, ville ou rôle',
                      'تصفية حسب الفرع أو المدينة أو الدور'
                    )}
                    className="w-full h-10 ps-9 pe-3 rounded-[10px] bg-[#FFFFFF] border border-[#17130F]/10 text-[13.5px] text-[#17130F] placeholder:text-[#7B7065] focus:outline-none focus:border-[#17130F]/40"
                  />
                </div>
              </div>
            )}

            {/* Main Keycard Stage */}
            <div className="relative px-6 sm:px-8 py-8 sm:py-10 min-h-[330px] sm:min-h-[360px] flex flex-col items-center justify-center">
              {error && (
                <div
                  role="alert"
                  className="mb-5 w-full max-w-[520px] px-4 py-3 rounded-[12px] bg-[#FDE4DF] border border-[#C0283D]/20 text-[#9E2610] text-[13px]"
                >
                  {error}
                </div>
              )}

              <AnimatePresence mode="wait">
                {insertedSpace ? (
                  /* Tactile Card-Reader Insertion Preview Outcome */
                  <motion.div
                    key="inserted"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={spring}
                    className="w-full max-w-[440px] flex flex-col items-center text-center py-4 gap-5"
                  >
                    {/* Minimalist Recessed Reader Slot */}
                    <div className="relative w-full max-w-[300px] flex flex-col items-center">
                      <motion.div
                        initial={prefersReducedMotion ? { y: 0 } : { y: -38, scale: 0.96 }}
                        animate={{ y: 10, scale: 0.92 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                        className="w-[240px] h-[54px] rounded-t-[14px] bg-[#141210] border-x border-t border-white/10 shadow-[0_-6px_24px_rgba(0,0,0,0.18)] flex items-center justify-between px-4 text-white/90"
                      >
                        <span className="text-[12px] font-semibold truncate">{insertedSpace.branchName}</span>
                        <span className="text-[11px] font-mono tabular-nums text-white/60 shrink-0 ms-2">
                          {insertedSpace.branchCode || 'HQ'}
                        </span>
                      </motion.div>
                      <div className="relative z-10 w-full h-[14px] rounded-full bg-[#17130F] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.65)] flex items-center justify-center">
                        <span className="w-[82%] h-[3px] rounded-full bg-[#050403]" />
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1.5">
                      <span className="w-9 h-9 rounded-full bg-[#17130F] text-[#FFFFFF] inline-flex items-center justify-center">
                        <Check size={17} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#17130F] mt-1">
                        {mtxt(
                          language,
                          `Opening ${insertedSpace.branchName}`,
                          `Ouverture de ${insertedSpace.branchName}`,
                          `جارٍ فتح ${insertedSpace.branchName}`
                        )}
                      </h3>
                      <p className="text-[13.5px] text-[#5A5047]">
                        {insertedSpace.businessName}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {insertedSpace.customJobTitle ||
                          getRoleLocalizedLabel(
                            insertedSpace.businessCategory,
                            insertedSpace.roleKey || insertedSpace.role,
                            language
                          )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setInsertedSpace(null)}
                        className="h-10 px-4 rounded-[10px] border border-[#17130F]/15 bg-[#FFFFFF] hover:bg-[#FAF7F4] text-[13px] font-medium text-[#17130F] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
                        <span>
                          {mtxt(language, 'Pick another card', 'Changer de carte', 'اختيار بطاقة أخرى')}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={onCancel}
                        className="h-10 px-5 rounded-[10px] bg-[#17130F] hover:bg-[#2A241E] text-[13px] font-semibold text-[#FFFFFF] cursor-pointer transition-colors"
                      >
                        {mtxt(language, 'Done', 'Terminer', 'تم')}
                      </button>
                    </div>
                  </motion.div>
                ) : filteredSpaces.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-10 text-center text-[14px] text-[#5A5047]"
                  >
                    {mtxt(
                      language,
                      'No matching branch found.',
                      'Aucun site correspondant.',
                      'لم يتم العثور على فرع مطابق.'
                    )}
                  </motion.div>
                ) : layoutMode === 'fan' ? (
                  /* Fanned Physical Keycard Deck (Desktop) + Clean Snap Stack (Mobile) */
                  <motion.div
                    key="fan"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="w-full flex flex-col items-center gap-7"
                  >
                    {/* Desktop Fanned Hand */}
                    <div
                      role="radiogroup"
                      aria-label={mtxt(language, 'Available branch cards', 'Cartes de sites disponibles', 'بطاقات الفروع المتاحة')}
                      className="hidden sm:flex relative w-full h-[248px] items-center justify-center"
                    >
                      {filteredSpaces.map((space, idx) => {
                        const isSelected = idx === safeIdx;
                        const isHovered = hoveredIdx === idx;
                        const offset = idx - safeIdx;
                        const pose = computeFanPose(
                          offset,
                          filteredSpaces.length,
                          isSelected,
                          isHovered,
                          isRtl
                        );
                        const heroUrl = getHeroPhoto(space.businessCategory);
                        const accent = CARD_ACCENT_LINE[idx % CARD_ACCENT_LINE.length];
                        const roleLabel =
                          space.customJobTitle?.trim() ||
                          getRoleLocalizedLabel(
                            space.businessCategory,
                            space.roleKey || space.role,
                            language
                          );

                        return (
                          <motion.button
                            key={`${space.businessId}:${space.branchId}`}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setSelectedIdx(idx)}
                            onDoubleClick={handleConfirm}
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                            initial={false}
                            animate={{
                              x: pose.x,
                              y: pose.y,
                              rotate: pose.rotate,
                              scale: pose.scale,
                              opacity: pose.opacity,
                            }}
                            transition={spring}
                            style={{
                              zIndex: pose.zIndex,
                              transformOrigin: '50% 88%',
                              position: 'absolute',
                            }}
                            className={`group w-[348px] h-[220px] rounded-[18px] text-start overflow-hidden cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9461F] ${
                              isSelected
                                ? 'shadow-[0_28px_54px_-16px_rgba(17,14,12,0.52),0_4px_14px_rgba(17,14,12,0.22)] ring-1 ring-[#C9461F]/70'
                                : 'shadow-[0_14px_28px_-12px_rgba(17,14,12,0.34)] ring-1 ring-white/12'
                            }`}
                          >
                            <KeycardFace
                              space={space}
                              roleLabel={roleLabel}
                              categoryLabel={formatCategoryLabel(space.businessCategory, language)}
                              heroUrl={heroUrl}
                              accent={accent}
                              isSelected={isSelected}
                              isMainLabel={mtxt(language, 'Primary', 'Principal', 'رئيسي')}
                            />
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Mobile Horizontal Keycard Carousel */}
                    <div
                      role="radiogroup"
                      aria-label={mtxt(language, 'Available branch cards', 'Cartes de sites disponibles', 'بطاقات الفروع المتاحة')}
                      className="flex sm:hidden w-full overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-2 px-2"
                    >
                      {filteredSpaces.map((space, idx) => {
                        const isSelected = idx === safeIdx;
                        const heroUrl = getHeroPhoto(space.businessCategory);
                        const accent = CARD_ACCENT_LINE[idx % CARD_ACCENT_LINE.length];
                        const roleLabel =
                          space.customJobTitle?.trim() ||
                          getRoleLocalizedLabel(
                            space.businessCategory,
                            space.roleKey || space.role,
                            language
                          );
                        return (
                          <button
                            key={`m-${space.businessId}:${space.branchId}`}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setSelectedIdx(idx)}
                            className={`snap-center shrink-0 w-[286px] h-[184px] rounded-[16px] text-start overflow-hidden cursor-pointer ${
                              isSelected
                                ? 'shadow-[0_18px_36px_-12px_rgba(17,14,12,0.46)] ring-2 ring-[#C9461F]'
                                : 'opacity-80 ring-1 ring-white/12'
                            }`}
                          >
                            <KeycardFace
                              space={space}
                              roleLabel={roleLabel}
                              categoryLabel={formatCategoryLabel(space.businessCategory, language)}
                              heroUrl={heroUrl}
                              accent={accent}
                              isSelected={isSelected}
                              isMainLabel={mtxt(language, 'Primary', 'Principal', 'رئيسي')}
                            />
                          </button>
                        );
                      })}
                    </div>

                    {/* Subtle Desk Navigation Bar (Index Switcher) */}
                    {filteredSpaces.length > 1 && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedIdx(
                              (prev) => (prev - 1 + filteredSpaces.length) % filteredSpaces.length
                            )
                          }
                          aria-label={mtxt(language, 'Previous card', 'Carte précédente', 'البطاقة السابقة')}
                          className="w-8 h-8 rounded-full border border-[#17130F]/12 bg-[#FFFFFF]/80 hover:bg-[#FFFFFF] text-[#17130F] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          {isRtl ? (
                            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                          ) : (
                            <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          {filteredSpaces.map((sp, i) => (
                            <button
                              key={`dot-${sp.branchId}`}
                              type="button"
                              onClick={() => setSelectedIdx(i)}
                              aria-label={sp.branchName}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                i === safeIdx
                                  ? 'w-6 bg-[#17130F]'
                                  : 'w-1.5 bg-[#17130F]/22 hover:bg-[#17130F]/45'
                              }`}
                            />
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedIdx((prev) => (prev + 1) % filteredSpaces.length)}
                          aria-label={mtxt(language, 'Next card', 'Carte suivante', 'البطاقة التالية')}
                          className="w-8 h-8 rounded-full border border-[#17130F]/12 bg-[#FFFFFF]/80 hover:bg-[#FFFFFF] text-[#17130F] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          {isRtl ? (
                            <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
                          ) : (
                            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  /* Structured Desk Mat Grid (for 6+ branches or user preference) */
                  <motion.div
                    key="grid"
                    role="radiogroup"
                    aria-label={mtxt(language, 'Available branch cards', 'Cartes de sites disponibles', 'بطاقات الفروع المتاحة')}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto p-1"
                  >
                    {filteredSpaces.map((space, idx) => {
                      const isSelected = idx === safeIdx;
                      const heroUrl = getHeroPhoto(space.businessCategory);
                      const accent = CARD_ACCENT_LINE[idx % CARD_ACCENT_LINE.length];
                      const roleLabel =
                        space.customJobTitle?.trim() ||
                        getRoleLocalizedLabel(
                          space.businessCategory,
                          space.roleKey || space.role,
                          language
                        );
                      return (
                        <button
                          key={`g-${space.businessId}:${space.branchId}`}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setSelectedIdx(idx)}
                          onDoubleClick={handleConfirm}
                          className={`relative h-[182px] rounded-[16px] text-start overflow-hidden cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9461F] ${
                            isSelected
                              ? 'shadow-[0_18px_36px_-14px_rgba(17,14,12,0.44)] ring-2 ring-[#C9461F] -translate-y-0.5'
                              : 'shadow-[0_6px_16px_-10px_rgba(17,19,15,0.28)] opacity-90 hover:opacity-100 hover:-translate-y-0.5'
                          }`}
                        >
                          <KeycardFace
                            space={space}
                            roleLabel={roleLabel}
                            categoryLabel={formatCategoryLabel(space.businessCategory, language)}
                            heroUrl={heroUrl}
                            accent={accent}
                            isSelected={isSelected}
                            isMainLabel={mtxt(language, 'Primary', 'Principal', 'رئيسي')}
                          />
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Reader Slot Footer */}
            {!insertedSpace && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-8 py-4 border-t border-[#17130F]/[0.08] bg-[#EBE4DC]/75">
                <div className="min-w-0 flex flex-col gap-0.5">
                  {activeSpace ? (
                    <>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[14.5px] font-semibold text-[#17130F] truncate">
                          {activeSpace.branchName}
                        </span>
                        <span className="text-[12.5px] text-[#5A5047] truncate">
                          {activeSpace.businessName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[12.5px] text-[#5A5047] truncate">
                        <span>{activeRoleLabel}</span>
                        {activeSpace.branchAddress && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin size={11} strokeWidth={1.8} aria-hidden="true" />
                              <span className="truncate">{activeSpace.branchAddress}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <span className="text-[13px] text-[#5A5047]">
                      {mtxt(language, 'Select a branch to continue', 'Sélectionnez un site', 'اختر فرعاً للمتابعة')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onCancel}
                    className="h-11 px-4 rounded-[11px] text-[13.5px] font-medium text-[#5A5047] hover:text-[#17130F] hover:bg-[#17130F]/[0.05] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40"
                  >
                    {mtxt(language, 'Cancel', 'Annuler', 'إلغاء')}
                  </button>
                  <button
                    type="button"
                    disabled={!activeSpace || isSubmitting}
                    onClick={handleConfirm}
                    className="group h-11 px-5 rounded-[11px] bg-[#14110F] hover:bg-[#26211D] active:scale-[0.985] text-[#FFFFFF] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9461F]"
                  >
                    <span>
                      {mtxt(
                        language,
                        'Enter workspace',
                        'Entrer dans l’espace',
                        'دخول إلى المساحة'
                      )}
                    </span>
                    <ArrowIcon
                      size={15}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                    />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface KeycardFaceProps {
  space: LoginSpaceOption;
  roleLabel: string;
  categoryLabel: string;
  heroUrl?: string;
  accent: string;
  isSelected: boolean;
  isMainLabel: string;
}

const KeycardFace: React.FC<KeycardFaceProps> = ({
  space,
  roleLabel,
  categoryLabel,
  heroUrl,
  accent,
  isSelected,
  isMainLabel,
}) => {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-5 text-[#F6F1EB]"
      style={{
        backgroundColor: '#12100E',
        backgroundImage:
          'linear-gradient(155deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.28) 100%)',
      }}
    >
      {/* Subtle Architectural Sector Photography Window with Measured Dark Scrim */}
      {heroUrl && (
        <>
          <img
            src={heroUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.28] saturate-[0.55] transition-opacity duration-300"
            style={{ opacity: isSelected ? 0.36 : 0.2 }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-[#0E0C0A]/78 to-[#0E0C0A]/52"
          />
        </>
      )}

      {/* Subtle top-edge specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {/* Lanyard punch slot (physical keycard silhouette) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-[5px] rounded-full bg-black/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.12)]"
      />

      {/* Top Row: Engraved Monogram + Serial Code */}
      <div className="relative z-10 flex items-start justify-between gap-3 pt-1">
        <div className="flex items-center gap-2.5 min-w-0">
          {space.businessLogoUrl ? (
            <img
              src={space.businessLogoUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-[8px] object-cover border border-white/15 shrink-0"
            />
          ) : (
            <span
              className="w-8 h-8 rounded-[8px] border border-white/15 bg-white/[0.06] inline-flex items-center justify-center text-[11px] font-semibold tracking-[0.04em] text-[#F6F1EB] shrink-0"
              aria-hidden="true"
            >
              {getInitials(space.businessName)}
            </span>
          )}
          <div className="min-w-0 flex flex-col">
            <span className="text-[12.5px] font-medium text-[#EAE2D8] truncate">
              {space.businessName}
            </span>
            <span className="text-[11px] text-[#B7ABA0] truncate">{categoryLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-0.5">
          {space.isMainBranch && (
            <span
              className="text-[11px] font-medium tracking-[0.01em]"
              style={{ color: accent }}
            >
              {isMainLabel}
            </span>
          )}
          {space.branchCode && (
            <span className="text-[11px] font-mono tabular-nums text-[#C9BEB3]/80">
              {space.branchCode}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Row: Primary Branch Name + Unboxed Role/Location */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="min-w-0 flex flex-col gap-1">
          <div className="text-[20px] leading-[1.15] font-semibold tracking-[-0.015em] rtl:tracking-normal text-[#FFFFFF] truncate">
            {space.branchName}
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-[#CFC4B8] truncate">
            <span className="font-medium text-[#EDE6DE] truncate">{roleLabel}</span>
            {space.branchAddress && (
              <>
                <span aria-hidden="true" className="opacity-45">·</span>
                <span className="truncate">{space.branchAddress}</span>
              </>
            )}
          </div>
        </div>

        {/* Engraved Contact Pad / Active Selection Check */}
        <div
          aria-hidden="true"
          className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
            isSelected
              ? 'bg-[#C9461F] text-[#FFFFFF]'
              : 'border border-white/18 bg-white/[0.04] text-transparent'
          }`}
        >
          <Check size={13} strokeWidth={2.75} />
        </div>
      </div>

      {/* Ultra-fine bottom metallic edge rule (2px accent only when active) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-200"
        style={{
          backgroundColor: accent,
          opacity: isSelected ? 1 : 0.25,
        }}
      />
    </div>
  );
};
