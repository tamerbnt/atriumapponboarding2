import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Eye, EyeOff, Gift, X } from 'lucide-react';
import { AtriumLogo } from '@/atrium/core';
import type { SupportedLanguage } from '../../types/index';
import { t } from '../../utils/i18n';
import { AtriumBrandMark } from '../modals/DesktopUpgradeModal';
import { OnbFormRow, OnbNoticeRow, OnbRowGroup } from './OnboardingRowSystem';

const LANDING_PAGE_URL =
  ((import.meta.env.VITE_LANDING_PAGE_URL as string | undefined) || '').trim() ||
  'https://atrium.atriumdz.workers.dev/';

export interface AuthRedesignPreviewProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  initialLanguage: SupportedLanguage;
  onClose: () => void;
}

type ChapterId = 'teamwork' | 'structure' | 'traceability' | 'growth' | 'docs';

type LocalizedText = { en: string; fr: string; ar: string };

interface ChapterExampleRow {
  label: LocalizedText;
  value: LocalizedText;
  description: LocalizedText;
  steps: ReadonlyArray<LocalizedText>;
}

interface ChapterSpec {
  id: ChapterId;
  label: LocalizedText;
  tagline: LocalizedText;
  footnote: LocalizedText;
  exampleRows: ReadonlyArray<ChapterExampleRow>;
  bg: string;
  ink: string;
  mutedInk: string;
  hairline: string;
  ctaBg: string;
  ctaInk: string;
  isDark: boolean;
  dotColor: string;
}

const CHAPTERS: ReadonlyArray<ChapterSpec> = [
  {
    id: 'teamwork',
    label: { en: 'Teamwork', fr: 'Équipe', ar: 'العمل الجماعي' },
    tagline: {
      en: 'Keep every person, shift, and handoff moving together.',
      fr: 'Alignez chaque membre, chaque shift et chaque passage de relais.',
      ar: 'اجعل كل عضو وفريق ومناوبة يتحركون بتناغم واحد.',
    },
    footnote: {
      en: 'Real Atrium modules · Tasks, Routines & RBAC',
      fr: 'Modules réels Atrium · Tâches, Routines & RBAC',
      ar: 'وحدات أتريوم الفعلية · المهام والروتين والصلاحيات',
    },
    exampleRows: [
      {
        label: { en: 'Tasks & Dispatch', fr: 'Tâches', ar: 'المهام والتوزيع' },
        value: { en: 'Live board', fr: 'Tableau live', ar: 'لوحة مباشرة' },
        description: {
          en: 'Filter My Day or All Tasks, assign owners and priorities, and inspect details from the dispatch board.',
          fr: 'Filtrez Ma journée ou Tout, assignez responsables et priorités, et suivez la charge sur le tableau d’équipe.',
          ar: 'صفّ مهام يومك أو الكل وأسند المسؤوليات والأولويات عبر لوحة التوزيع.',
        },
        steps: [
          { en: 'Open Tasks and switch between My Day or All.', fr: 'Ouvrez Tâches et basculez entre Ma journée ou Tout.', ar: 'افتح المهام وبدّل بين يومي أو الكل.' },
          { en: 'Assign each task to a role or teammate.', fr: 'Attribuez chaque mission à un rôle ou un membre.', ar: 'أسند كل مهمة لدور أو موظف محدد.' },
          { en: 'Open the slide-over inspector without losing focus.', fr: 'Ouvrez le panneau latéral sans quitter la vue.', ar: 'افتح لوحة التفاصيل الجانبية دون مغادرة الشاشة.' },
        ],
      },
      {
        label: { en: 'Routines & Calendar', fr: 'Routines', ar: 'الروتين والتقويم' },
        value: { en: 'Scheduled', fr: 'Planifié', ar: 'مجدول' },
        description: {
          en: 'Turn opening, closing, and weekly checks into recurring routines on a shared team calendar.',
          fr: 'Transformez ouvertures, clôtures et contrôles en routines récurrentes sur le calendrier partagé.',
          ar: 'حوّل فحوصات الفتح والإغلاق والمراجعات إلى روتين متكرر على التقويم.',
        },
        steps: [
          { en: 'Create a daily, weekly, or monthly routine.', fr: 'Créez un modèle quotidien, hebdomadaire ou mensuel.', ar: 'أنشئ روتيناً يومياً أو أسبوعياً أو شهرياً.' },
          { en: 'Review upcoming due dates in the calendar pod.', fr: 'Consultez les échéances dans la vue calendrier.', ar: 'راجع المواعيد القادمة في عرض التقويم.' },
          { en: 'Keep shifts consistent across every location.', fr: 'Gardez la même rigueur sur chaque équipe et site.', ar: 'حافظ على نفس جودة التنفيذ في كل فرع.' },
        ],
      },
      {
        label: { en: 'Roles & Access', fr: 'Rôles & accès', ar: 'الأدوار والصلاحيات' },
        value: { en: 'RBAC', fr: 'Sur mesure', ar: 'مخصص' },
        description: {
          en: 'Role-based permissions and read-only auditor mode ensure everyone sees only what they own.',
          fr: 'Droits par rôle et mode auditeur en lecture seule : chacun voit uniquement les écrans qui le concernent.',
          ar: 'صلاحيات حسب الدور ووضع مدقق للقراءة فقط ليرى كل شخص ما يخصه.',
        },
        steps: [
          { en: 'Go to Settings → Roles & Access.', fr: 'Allez dans Réglages → Rôles et accès.', ar: 'افتح الإعدادات ← الأدوار والصلاحيات.' },
          { en: 'Enable only allowed screens and actions per role.', fr: 'Cochez les écrans et actions autorisés par rôle.', ar: 'فعّل الشاشات والإجراءات المسموحة لكل دور.' },
          { en: 'Invite teammates with zero shared passwords.', fr: 'Invitez vos équipes sans partager vos mots de passe.', ar: 'ادعُ فريقك دون مشاركة كلمات المرور.' },
        ],
      },
    ],
    bg: '#EAE3DB',
    ink: '#0D0B09',
    mutedInk: 'rgba(13, 11, 9, 0.72)',
    hairline: 'rgba(13, 11, 9, 0.08)',
    ctaBg: '#14110F',
    ctaInk: '#FFFFFF',
    isDark: false,
    dotColor: '#C9461F',
  },
  {
    id: 'structure',
    label: { en: 'Structure', fr: 'Structure', ar: 'التنظيم' },
    tagline: {
      en: 'One clean architecture uniting 16 trades, branches, and operations.',
      fr: 'Une seule architecture claire pour 16 métiers, agences et opérations.',
      ar: 'بنية واحدة واضحة تجمع 16 قطاعاً وفروعك وعملياتك.',
    },
    footnote: {
      en: 'Real Atrium modules · Workspace, 16 Verticals & WMS',
      fr: 'Modules réels Atrium · Workspace, 16 Métiers & WMS',
      ar: 'وحدات أتريوم الفعلية · مساحة العمل و16 قطاعاً والمستودعات',
    },
    exampleRows: [
      {
        label: { en: 'Unified Workspace', fr: 'Workspace', ar: 'مساحة العمل' },
        value: { en: '12 views', fr: '12 onglets', ar: '12 قسماً' },
        description: {
          en: 'Overview, branches, clients, sales, finance, stock, staff, tasks, marketing, goals, alerts, and reports together.',
          fr: 'Vue globale, agences, clients, ventes, finance, stock, équipe, tâches, marketing, objectifs, alertes et rapports.',
          ar: 'الملخص والفروع والعملاء والمبيعات والمالية والمخزون والفريق والمهام والتقارير معاً.',
        },
        steps: [
          { en: 'Open Workspace from the main navigation.', fr: 'Ouvrez Workspace depuis le menu principal.', ar: 'افتح مساحة العمل من القائمة الرئيسية.' },
          { en: 'Switch scope between one branch or all entities.', fr: 'Basculez entre une agence ou toutes vos entités.', ar: 'بدّل النطاق بين فرع واحد أو جميع الفروع.' },
          { en: 'Export CSV or printable reports anytime.', fr: 'Exportez en CSV ou rapport prêt à imprimer.', ar: 'صدّر ملفات CSV أو تقارير للطباعة متى شئت.' },
        ],
      },
      {
        label: { en: '16 Business Verticals', fr: '16 métiers', ar: '16 قطاعاً' },
        value: { en: '16 trades', fr: '16 secteurs', ar: '16 قطاعاً' },
        description: {
          en: 'Dedicated screens for retail, clinics, salons, garages, gyms, BTP, wholesale, education, legal, logistics, and more.',
          fr: 'Écrans dédiés : commerce, clinique, salon, garage, sport, BTP, gros, éducation, droit, logistique et plus.',
          ar: 'واجهات مخصصة للتجارة والعيادات والصالونات والورشات والنوادي والبناء والتعليم.',
        },
        steps: [
          { en: 'Select your business category during setup.', fr: 'Choisissez votre métier lors de la configuration.', ar: 'اختر نشاطك التجاري أثناء الإعداد.' },
          { en: 'Navigation, units, and forms adapt automatically.', fr: 'Menus, unités et fiches s’adaptent automatiquement.', ar: 'تتكيف القوائم والوحدات والنماذج تلقائياً.' },
          { en: 'Toggle extra modules on as your company grows.', fr: 'Activez de nouveaux modules selon votre croissance.', ar: 'فعّل وحدات إضافية مع نمو شركتك.' },
        ],
      },
      {
        label: { en: 'Multi-Branch & WMS', fr: 'Sites & Stock', ar: 'الفروع والمستودعات' },
        value: { en: 'QR & Barcodes', fr: 'QR & Codes', ar: 'QR وباركود' },
        description: {
          en: 'Manage multiple locations with warehouse barcode printing, camera scanning, and smart QR verification passes.',
          fr: 'Pilotez plusieurs sites avec impression codes-barres, scan caméra et passes QR vérifiables.',
          ar: 'أدر عدة فروع مع طباعة الباركود ومسح الكاميرا وبطاقات التحقق عبر QR.',
        },
        steps: [
          { en: 'Assign stock and numbering cleanly per branch.', fr: 'Séparez stocks et numérotations par agence.', ar: 'افصل المخزون والترقيم لكل فرع بوضوح.' },
          { en: 'Print barcodes directly from the WMS screen.', fr: 'Imprimez les codes-barres depuis le module Stock.', ar: 'اطبع الباركود مباشرة من شاشة المستودع.' },
          { en: 'Scan QR passes to verify clients or documents.', fr: 'Scannez les passes QR pour vérifier clients et reçus.', ar: 'امسح بطاقات QR للتحقق من العملاء والوثائق.' },
        ],
      },
    ],
    bg: '#DFD9D2',
    ink: '#0D0B09',
    mutedInk: 'rgba(13, 11, 9, 0.72)',
    hairline: 'rgba(13, 11, 9, 0.09)',
    ctaBg: '#14110F',
    ctaInk: '#FFFFFF',
    isDark: false,
    dotColor: '#C9461F',
  },
  {
    id: 'traceability',
    label: { en: 'Traceability', fr: 'Traçabilité', ar: 'التتبع' },
    tagline: {
      en: 'Every entry, approval, and change stays verifiable and protected.',
      fr: 'Chaque écriture, validation et modification reste vérifiable et protégée.',
      ar: 'كل قيد واعتماد وتعديل يبقى موثقاً ومحمياً وقابلاً للتحقق.',
    },
    footnote: {
      en: 'Real Atrium modules · SCF Accounting, History & 2FA',
      fr: 'Modules réels Atrium · Compta SCF, Historique & 2FA',
      ar: 'وحدات أتريوم الفعلية · المحاسبة SCF والسجل والأمان',
    },
    exampleRows: [
      {
        label: { en: 'SCF Accounting', fr: 'Compta SCF', ar: 'محاسبة SCF' },
        value: { en: 'Ledger', fr: 'Journaux', ar: 'قيود موثقة' },
        description: {
          en: 'Built-in SCF journals, general ledger, manual entries, closed accounting periods, and printable statements.',
          fr: 'Journaux SCF intégrés, grand livre, écritures manuelles, clôture de période et états imprimables.',
          ar: 'دفاتر يومية SCF ودفتر أستاذ وقيود يدوية وإقفال فترات وتقارير جاهزة للطباعة.',
        },
        steps: [
          { en: 'Operations post automatically to SCF journals.', fr: 'Vos opérations alimentent les journaux SCF.', ar: 'تُسجل العمليات تلقائياً في يوميات SCF.' },
          { en: 'Filter the general ledger by period or vertical.', fr: 'Filtrez le grand livre par période ou activité.', ar: 'صفّ دفتر الأستاذ حسب الفترة أو النشاط.' },
          { en: 'Close periods to prevent accidental edits.', fr: 'Clôturez les périodes pour verrouiller vos comptes.', ar: 'أقفل الفترات المحاسبية لمنع التعديلات غير المقصودة.' },
        ],
      },
      {
        label: { en: 'Audit & History', fr: 'Historique', ar: 'السجل والتدقيق' },
        value: { en: '100%', fr: 'Traçable', ar: 'موثق' },
        description: {
          en: 'Timestamped history across vertical operations, archived tasks, and restorable design snapshots.',
          fr: 'Historique horodaté des opérations, tâches archivées et versions de design restaurables.',
          ar: 'سجل زمني دقيق للعمليات والمهام المؤرشفة ولقطات التصميم القابلة للاستعادة.',
        },
        steps: [
          { en: 'Open History inside any business module.', fr: 'Ouvrez l’onglet Historique dans chaque module.', ar: 'افتح السجل داخل أي وحدة عمل.' },
          { en: 'Inspect archived tasks or past document actions.', fr: 'Consultez les tâches archivées et actions passées.', ar: 'راجع المهام المؤرشفة والإجراءات السابقة.' },
          { en: 'Restore previous design snapshots in one click.', fr: 'Restaurez une version de design en un clic.', ar: 'استعد لقطات التصميم السابقة بنقرة واحدة.' },
        ],
      },
      {
        label: { en: '2FA, PIN & AI Logs', fr: 'Sécurité', ar: 'الأمان والسجلات' },
        value: { en: '2FA · PIN', fr: '2FA · PIN', ar: '2FA · PIN' },
        description: {
          en: 'Server-encrypted owner 2FA with password step-up, optional PIN lock, revocable AI keys, and activity logs.',
          fr: '2FA chiffrée côté serveur, verrouillage PIN, clés IA révocables et journal complet d’activité.',
          ar: 'تحقق ثنائي مشفر وقفل PIN ومفاتيح ذكاء اصطناعي قابلة للإيقاف وسجل نشاط.',
        },
        steps: [
          { en: 'Activate TOTP 2FA and PIN lock in Security.', fr: 'Activez la 2FA et le code PIN dans Sécurité.', ar: 'فعّل التحقق الثنائي وقفل PIN من الأمان.' },
          { en: 'Keep medical and legal fields redacted for AI.', fr: 'Masquez automatiquement les données sensibles.', ar: 'أبقِ البيانات الطبية والقانونية محجوبة عن الوكلاء.' },
          { en: 'Revoke any device or agent key instantly.', fr: 'Révoquez tout appareil ou clé d’agent aussitôt.', ar: 'أوقف أي جهاز أو مفتاح وكيل فوراً.' },
        ],
      },
    ],
    bg: '#231E1A',
    ink: '#FFFFFF',
    mutedInk: 'rgba(255, 255, 255, 0.72)',
    hairline: 'rgba(255, 255, 255, 0.12)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0B09',
    isDark: true,
    dotColor: '#F2793F',
  },
  {
    id: 'growth',
    label: { en: 'Growth', fr: 'Croissance', ar: 'النمو' },
    tagline: {
      en: 'Turn daily operations into repeat clients, live websites, and AI workflows.',
      fr: 'Transformez votre activité en clients fidèles, site web actif et flux IA.',
      ar: 'حوّل عملياتك اليومية إلى عملاء دائمين وموقع حي وسير عمل ذكي.',
    },
    footnote: {
      en: 'Real Atrium modules · AI MCP, Website Studio & Reminders',
      fr: 'Modules réels Atrium · IA MCP, Site web & Rappels',
      ar: 'وحدات أتريوم الفعلية · وكلاء MCP والموقع والتذكيرات',
    },
    exampleRows: [
      {
        label: { en: 'AI Agents (MCP)', fr: 'IA · MCP', ar: 'وكلاء الذكاء MCP' },
        value: { en: 'HTTP MCP', fr: 'HTTP MCP', ar: 'HTTP MCP' },
        description: {
          en: 'Connect Claude, ChatGPT, Cursor, or n8n with scoped, revocable keys and live design-approval previews.',
          fr: 'Connectez Claude, ChatGPT, Cursor ou n8n via des clés limitées, révocables et aperçus à valider.',
          ar: 'اربط Claude وChatGPT وCursor وn8n بمفاتيح مقيدة ومعاينات تصميم قبل الاعتماد.',
        },
        steps: [
          { en: 'Open Settings → Integrations → AI Agents (MCP).', fr: 'Ouvrez Réglages → Intégrations → Agents IA (MCP).', ar: 'افتح الإعدادات ← التكاملات ← وكلاء الذكاء الاصطناعي.' },
          { en: 'Create a scoped key and copy the client snippet.', fr: 'Créez une clé limitée et copiez la configuration.', ar: 'أنشئ مفتاحاً مقيداً وانسخ إعداد التطبيق.' },
          { en: 'Approve proposals from the live preview queue.', fr: 'Validez les propositions depuis la file d’aperçus.', ar: 'اعتمد المقترحات من قائمة المعاينات.' },
        ],
      },
      {
        label: { en: 'Website Studio', fr: 'Site web', ar: 'استوديو الموقع' },
        value: { en: 'Live site', fr: 'En direct', ar: 'موقع حي' },
        description: {
          en: 'Built-in site builder with custom sections, live preview, and direct ERP conversions for signups and admissions.',
          fr: 'Créateur de site intégré avec sections libres, aperçu direct et conversions ERP (inscriptions, admissions).',
          ar: 'منشئ مواقع مدمج بأقسام مخصصة ومعاينة مباشرة وتحويل التسجيلات مباشرة للنظام.',
        },
        steps: [
          { en: 'Open Website Studio and customize sections.', fr: 'Ouvrez Website Studio et personnalisez les sections.', ar: 'افتح استوديو الموقع وخصّص الأقسام.' },
          { en: 'Check mobile and desktop in the preview studio.', fr: 'Vérifiez mobile et bureau dans l’aperçu en direct.', ar: 'عاين الهاتف والحاسوب مباشرة قبل النشر.' },
          { en: 'Route incoming inquiries straight into Atrium.', fr: 'Recevez inscriptions et demandes dans Atrium.', ar: 'حوّل الطلبات والتسجيلات مباشرة داخل أتريوم.' },
        ],
      },
      {
        label: { en: 'Loyalty & Reminders', fr: 'Fidélité', ar: 'الولاء والتذكيرات' },
        value: { en: 'WhatsApp', fr: 'WhatsApp', ar: 'واتساب وبريد' },
        description: {
          en: 'Checkout promotions, loyalty rewards, and automated WhatsApp or Brevo email reminders with quiet hours.',
          fr: 'Promotions en caisse, fidélité et rappels WhatsApp ou e-mail Brevo avec plages horaires calmes.',
          ar: 'عروض ونقاط ولاء عند الدفع وتذكيرات عبر واتساب وبريد Brevo مع ساعات هدوء.',
        },
        steps: [
          { en: 'Configure offers and reward rules for checkout.', fr: 'Définissez vos offres et règles de fidélité.', ar: 'اضبط العروض وقواعد مكافآت الولاء.' },
          { en: 'Set WhatsApp or Brevo templates and quiet hours.', fr: 'Réglez modèles WhatsApp ou Brevo et heures calmes.', ar: 'جهز قوالب واتساب أو البريد وساعات الهدوء.' },
          { en: 'Track every sent reminder in delivery logs.', fr: 'Suivez chaque envoi dans le journal de livraison.', ar: 'تابع حالة كل تذكير في سجل التسليم.' },
        ],
      },
    ],
    bg: '#0E0D0C',
    ink: '#FFFFFF',
    mutedInk: 'rgba(255, 255, 255, 0.72)',
    hairline: 'rgba(255, 255, 255, 0.12)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0B09',
    isDark: true,
    dotColor: '#F2793F',
  },
  {
    id: 'docs',
    label: { en: 'Documentation', fr: 'Documentation', ar: 'التوثيق' },
    tagline: {
      en: 'Quick guide to start and run Atrium every day.',
      fr: 'Guide pratique pour démarrer et utiliser Atrium au quotidien.',
      ar: 'دليل عملي سريع للبدء واستخدام أتريوم يومياً.',
    },
    footnote: {
      en: 'Atrium guide · Available in FR, EN & AR (RTL)',
      fr: 'Guide Atrium · Disponible en FR, EN & AR (RTL)',
      ar: 'دليل أتريوم · متاح بالعربية والفرنسية والإنجليزية',
    },
    exampleRows: [
      {
        label: { en: 'Getting started', fr: 'Démarrer', ar: 'البداية السريعة' },
        value: { en: '3 steps', fr: '3 étapes', ar: '3 خطوات' },
        description: {
          en: 'Sign in or create your space, pick your trade from 16 verticals, and choose FR, EN, or AR (native RTL).',
          fr: 'Connectez-vous ou créez un espace, choisissez parmi 16 métiers et réglez FR, EN ou AR (RTL natif).',
          ar: 'سجّل الدخول أو أنشئ مساحتك واختر قطاعك من 16 نشاطاً وحدد اللغة المناسبة.',
        },
        steps: [
          { en: 'Create your account and pick your business trade.', fr: 'Créez votre compte et sélectionnez votre métier.', ar: 'أنشئ حسابك واختر نوع نشاطك التجاري.' },
          { en: 'Set branches, currency, and language in Settings.', fr: 'Réglez agences, devise et langue dans Réglages.', ar: 'اضبط الفروع والعملة واللغة في الإعدادات.' },
          { en: 'Enable only the modules your team needs today.', fr: 'Activez uniquement les modules utiles aujourd’hui.', ar: 'فعّل الوحدات التي يحتاجها فريقك فقط.' },
        ],
      },
      {
        label: { en: 'Daily workflow', fr: 'Mode d’emploi', ar: 'العمل اليومي' },
        value: { en: 'Offline OK', fr: 'Hors ligne', ar: 'يعمل بلا نت' },
        description: {
          en: 'Start in Home or Workspace, dispatch Tasks, issue A4/thermal documents, and keep working during outages.',
          fr: 'Pilotez depuis Accueil ou Workspace, assignez les Tâches, imprimez A4/reçus et continuez hors ligne.',
          ar: 'ابدأ من الرئيسية أو مساحة العمل ووزع المهام وأصدر الفواتير وواصل العمل بلا إنترنت.',
        },
        steps: [
          { en: 'Check live KPIs and alerts in Workspace.', fr: 'Vérifiez indicateurs et alertes dans Workspace.', ar: 'تابع المؤشرات والتنبيهات في مساحة العمل.' },
          { en: 'Run shifts using Tasks, Routines, and Automations.', fr: 'Organisez la journée avec Tâches et Routines.', ar: 'نظّم يوم العمل عبر المهام والروتين والأتمتة.' },
          { en: 'Queued actions sync automatically once back online.', fr: 'Vos actions se synchronisent au retour du réseau.', ar: 'تُزامن العمليات المحفوظة تلقائياً عند عودة الاتصال.' },
        ],
      },
      {
        label: { en: 'Team & AI setup', fr: 'Équipe & IA', ar: 'إعداد الفريق وAI' },
        value: { en: 'Settings', fr: 'Réglages', ar: 'الإعدادات' },
        description: {
          en: 'Configure roles & 2FA in Security, email/WhatsApp in Messaging, and connect Claude/Cursor in AI Agents (MCP).',
          fr: 'Réglez rôles et 2FA dans Sécurité, e-mail/WhatsApp dans Messagerie et Claude/Cursor dans Agents IA (MCP).',
          ar: 'اضبط الأدوار والتحقق الثنائي في الأمان والرسائل وربط الوكلاء في إعدادات MCP.',
        },
        steps: [
          { en: 'Invite staff and assign permissions in Roles & Access.', fr: 'Invitez vos membres dans Rôles et accès.', ar: 'ادعُ الموظفين وحدد صلاحياتهم من الأدوار.' },
          { en: 'Connect Brevo or WhatsApp templates for reminders.', fr: 'Activez Brevo ou WhatsApp pour vos rappels.', ar: 'فعّل قوالب Brevo أو واتساب للتذكيرات.' },
          { en: 'Generate a scoped MCP key to link your AI assistant.', fr: 'Créez une clé MCP limitée pour votre assistant IA.', ar: 'أنشئ مفتاح MCP مقيداً لربط مساعدك الذكي.' },
        ],
      },
    ],
    bg: '#332F2B',
    ink: '#FFFFFF',
    mutedInk: 'rgba(255, 255, 255, 0.76)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0B09',
    isDark: true,
    dotColor: '#F2793F',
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

  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [openColumnIdx, setOpenColumnIdx] = useState(0);
  const [colStepsOpen, setColStepsOpen] = useState(false);
  const [switchDir, setSwitchDir] = useState<1 | -1>(1);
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
  const [notice, setNotice] = useState<string | null>(null);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const colBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveChapter(null);
    setOpenColumnIdx(0);
    setColStepsOpen(false);
    setAuthMode(initialMode);
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeChapter !== null) {
          setActiveChapter(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, activeChapter, onClose]);

  const currentChapter = useMemo(
    () => (activeChapter ? CHAPTERS.find((c) => c.id === activeChapter) || null : null),
    [activeChapter]
  );

  if (!isOpen) return null;

  const isSheetOpen = currentChapter !== null;
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';
  const bodyFont = isAr ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)';

  const easeStudio: [number, number, number, number] = [0.16, 1, 0.3, 1];
  const sheetTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.36, ease: easeStudio };
  const directionalShift = (isAr ? -1 : 1) * switchDir * 20;

  const selectChapter = (id: ChapterId) => {
    setActiveChapter((prev) => {
      if (prev === id) {
        return null;
      }
      if (prev !== null) {
        const prevIdx = CHAPTERS.findIndex((c) => c.id === prev);
        const nextIdx = CHAPTERS.findIndex((c) => c.id === id);
        setSwitchDir(nextIdx >= prevIdx ? 1 : -1);
      } else {
        setSwitchDir(1);
      }
      setOpenColumnIdx(0);
      setColStepsOpen(false);
      return id;
    });
  };

  const handleToggleChapter = (id: ChapterId) => {
    selectChapter(id);
  };

  const handleDismissSheet = () => {
    setActiveChapter(null);
  };

  const handleOpenColumn = (idx: number) => {
    setOpenColumnIdx(idx);
    setColStepsOpen(false);
  };

  const handleColsKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    const len = currentChapter?.exampleRows.length ?? 0;
    if (len === 0) return;
    const prevKey = isAr ? 'ArrowRight' : 'ArrowLeft';
    const nextKey = isAr ? 'ArrowLeft' : 'ArrowRight';
    let nextIdx: number | null = null;
    if (e.key === nextKey) {
      nextIdx = (openColumnIdx + 1) % len;
    } else if (e.key === prevKey) {
      nextIdx = (openColumnIdx - 1 + len) % len;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      e.stopPropagation();
      setOpenColumnIdx(nextIdx);
      setColStepsOpen(false);
      colBtnRefs.current[nextIdx]?.focus();
    }
  };

  const handleDockKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const prevKey = isAr ? 'ArrowRight' : 'ArrowLeft';
    const nextKey = isAr ? 'ArrowLeft' : 'ArrowRight';
    let targetIdx: number | null = null;
    if (e.key === nextKey) {
      targetIdx = (idx + 1) % CHAPTERS.length;
    } else if (e.key === prevKey) {
      targetIdx = (idx - 1 + CHAPTERS.length) % CHAPTERS.length;
    } else if (e.key === 'Home') {
      targetIdx = 0;
    } else if (e.key === 'End') {
      targetIdx = CHAPTERS.length - 1;
    }
    if (targetIdx !== null) {
      e.preventDefault();
      const targetChapter = CHAPTERS[targetIdx];
      tabRefs.current[targetIdx]?.focus();
      if (activeChapter !== null && activeChapter !== targetChapter.id) {
        const prevIdx = CHAPTERS.findIndex((c) => c.id === activeChapter);
        setSwitchDir(targetIdx >= prevIdx ? 1 : -1);
      } else {
        setSwitchDir(1);
      }
      setActiveChapter(targetChapter.id);
      setOpenColumnIdx(0);
      setColStepsOpen(false);
    }
  };

  const openAuthMode = (mode: 'login' | 'signup' | 'forgot') => {
    setNotice(null);
    setResetSuccess(false);
    setShowReferralInput(false);
    setAuthMode(mode);
    handleDismissSheet();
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
        backgroundColor: '#FFFFFF',
        fontFamily: bodyFont,
      }}
      className="fixed inset-0 z-[9990] w-full h-[100dvh] flex flex-col text-[#0D0B09] overflow-hidden"
    >
      {/* ═══ FULL-BLEED PURE WHITE STAGE ═══ */}
      <section
        style={
          {
            '--onb-canvas': '#FFFFFF',
            backgroundColor: '#FFFFFF',
          } as React.CSSProperties
        }
        className="onboarding-backdrop--light onb-pure-white-shell relative flex-1 min-h-0 w-full overflow-hidden !flex !flex-col"
      >
        {/* Subtle Exit Preview Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={isAr ? 'إغلاق المعاينة' : isFr ? "Fermer l'aperçu" : 'Close preview'}
          className="absolute top-3.5 end-3.5 sm:top-4 sm:end-4 z-30 w-9 h-9 rounded-full inline-flex items-center justify-center text-[#6E6A65] hover:text-[#0D0B09] hover:bg-[#0D0B09]/[0.05] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9461F]"
        >
          <X size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>

        {/* Auth Content Area (locked in place — never shifts, resizes, or swaps when sheet opens) */}
        <div
          aria-hidden={isSheetOpen ? 'true' : undefined}
          className="relative z-10 w-full flex-1 min-h-0 px-5 sm:px-8 py-6 sm:py-10 flex flex-col items-center justify-center overflow-y-auto"
        >
          <div className="w-full max-w-[440px] flex flex-col items-center gap-7">
            {/* Brand Wordmark */}
            <div className="flex items-center justify-center shrink-0">
              <AtriumLogo variant="horizontal" tone="on-white" height={28} />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {/* ─── LOGIN ─── */}
              {authMode === 'login' && (
                <motion.div
                  key="orig-login"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: easeStudio }}
                  className="w-full flex flex-col justify-center gap-6"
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

                  <>
                      <div className="flex flex-col gap-2.5 w-full">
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

                      <div className="flex flex-col gap-5 w-full">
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

                      <div className="pt-1 flex items-center justify-center w-full">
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
                  </>
                </motion.div>
              )}

              {/* ─── SIGN UP ─── */}
              {authMode === 'signup' && (
                <motion.div
                  key="orig-signup"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: easeStudio }}
                  className="w-full flex flex-col justify-center gap-6"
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

                  <>
                      <div className="flex flex-col gap-2.5 w-full">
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
                        className="flex flex-col gap-5 w-full"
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

                        <div className="pt-1 flex items-center justify-between gap-4 w-full">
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
                  </>
                </motion.div>
              )}

              {/* ─── FORGOT PASSWORD ─── */}
              {authMode === 'forgot' && (
                <motion.div
                  key="orig-forgot"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: easeStudio }}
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
                        : "Enter your email address and we'll send you a link to set a new password."}
                    </p>
                  </div>

                  {resetSuccess ? (
                      <button
                        type="button"
                        onClick={() => openAuthMode('login')}
                        className="w-full min-h-[48px] px-5 rounded-[var(--r-ctl,12px)] bg-[#14110F] hover:bg-[#26221F] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center cursor-pointer transition-colors"
                      >
                        {isAr
                          ? 'العودة لتسجيل الدخول'
                          : isFr
                          ? 'Retour à la connexion'
                          : 'Back to Sign In'}
                      </button>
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
                            className="w-full min-h-[48px] px-5 rounded-[var(--r-ctl,12px)] bg-[#14110F] hover:bg-[#26221F] text-[#FFFFFF] text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
                            onClick={() => openAuthMode('login')}
                            className="w-full min-h-[38px] px-3 rounded-[var(--r-ctl,12px)] text-[13px] font-medium text-[#6E6A65] hover:text-[#14110F] hover:bg-[rgba(20,17,15,0.035)] transition-colors cursor-pointer"
                          >
                            {isAr ? 'إلغاء' : isFr ? 'Annuler' : 'Cancel'}
                          </button>
                        </div>
                      </form>
                    )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quiet bottom caption matching the open white layout */}
            <p className="text-[13.5px] leading-[1.4] text-[#4E4A46] text-center">
              {isAr
                ? 'اكتشف أتريوم عبر البطاقات أدناه.'
                : isFr
                ? 'Découvrez Atrium avec les tuiles ci-dessous.'
                : 'Discover Atrium with the tiles below.'}
            </p>
          </div>
        </div>

        {/* Subtle click-to-dismiss scrim (opacity only — auth form underneath stays completely frozen) */}
        <AnimatePresence>
          {isSheetOpen && (
            <motion.button
              key="sheet-scrim"
              type="button"
              tabIndex={-1}
              aria-label={isAr ? 'إغلاق اللوحة' : isFr ? 'Fermer le panneau' : 'Dismiss panel'}
              onClick={handleDismissSheet}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: easeStudio }}
              className="absolute inset-0 z-[15] bg-[#0D0B09]/[0.07] cursor-pointer"
            />
          )}
        </AnimatePresence>

        {/* ═══ RISING BOTTOM SHEET OVERLAY (PURE TRANSFORM + DIRECTIONAL HANDOFF) ═══ */}
        <AnimatePresence>
          {currentChapter && (
            <motion.div
              key="chapter-sheet"
              id={`chapter-panel-${currentChapter.id}`}
              role="tabpanel"
              aria-labelledby={`chapter-tab-${currentChapter.id}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { y: '100%' }}
              animate={{
                y: 0,
                backgroundColor: currentChapter.bg,
                color: currentChapter.ink,
              }}
              exit={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{
                y: sheetTransition,
                backgroundColor: { duration: prefersReducedMotion ? 0 : 0.28, ease: easeStudio },
                color: { duration: prefersReducedMotion ? 0 : 0.22, ease: easeStudio },
              }}
              style={{
                borderColor: currentChapter.hairline,
                willChange: 'transform',
                contain: 'layout paint',
              }}
              className="absolute inset-x-2.5 sm:inset-x-3 bottom-0 z-20 max-h-[68%] md:max-h-[62%] min-h-[300px] rounded-t-[var(--r-panel,24px)] border-t border-x overflow-y-auto shadow-[0_-16px_40px_rgba(13,11,9,0.10)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentChapter.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: directionalShift }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: -directionalShift * 0.65 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: easeStudio }}
                  className="w-full px-5 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5 flex flex-col gap-4"
                >
                  {/* Top Header Row: Title + Inline Tagline (left), Fermer Button (right) */}
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
                    <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 min-w-0">
                      <h2
                        style={{
                          fontFamily: displayFont,
                          letterSpacing: isAr ? 0 : '-0.025em',
                        }}
                        className="text-[clamp(28px,2.8vw,34px)] leading-[1.05] font-bold shrink-0"
                      >
                        {currentChapter.label[lang]}
                      </h2>
                      <p
                        style={{ color: currentChapter.mutedInk }}
                        className="text-[14.5px] sm:text-[15.5px] leading-[1.35] font-normal"
                      >
                        {currentChapter.tagline[lang]}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleDismissSheet}
                      style={{
                        backgroundColor: currentChapter.ctaBg,
                        color: currentChapter.ctaInk,
                      }}
                      className="h-[40px] px-5 rounded-[var(--r-ctl,12px)] text-[14px] font-semibold inline-flex items-center justify-center shrink-0 cursor-pointer hover:opacity-90 active:scale-[0.98] transition-transform focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2"
                    >
                      {isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
                    </button>
                  </div>

                  {/* Full-Width Expanding 3-Column Accordion */}
                  <div
                    className="cols"
                    style={
                      {
                        '--c': currentChapter.bg,
                        '--f': currentChapter.ink,
                      } as React.CSSProperties
                    }
                    onKeyDown={handleColsKeyDown}
                  >
                    {currentChapter.exampleRows.map((row, rIdx) => {
                      const isColOpen = openColumnIdx === rIdx;
                      const isStepsVisible = isColOpen && colStepsOpen;
                      return (
                        <div
                          key={`${currentChapter.id}-col-${rIdx}`}
                          className={`sub${isColOpen ? ' on' : ''}${isStepsVisible ? ' steps' : ''}`}
                        >
                          <button
                            ref={(el) => {
                              colBtnRefs.current[rIdx] = el;
                            }}
                            type="button"
                            aria-expanded={isColOpen}
                            onClick={() => handleOpenColumn(rIdx)}
                          >
                            {row.label[lang]}
                          </button>
                          <div>
                            <div className="info">
                              <strong>{row.value[lang]}</strong>
                              <p>{row.description[lang]}</p>
                            </div>
                            <ol>
                              {row.steps.map((step, sIdx) => (
                                <li key={sIdx}>{step[lang]}</li>
                              ))}
                            </ol>
                            <button
                              type="button"
                              className="how"
                              onClick={() => setColStepsOpen((v) => !v)}
                            >
                              {isStepsVisible
                                ? isAr
                                  ? 'رجوع'
                                  : isFr
                                  ? 'Revenir'
                                  : 'Back'
                                : isAr
                                ? 'كيف يعمل ذلك'
                                : isFr
                                ? 'Comment ça marche'
                                : 'How it works'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Footer caption grounded in real app modules */}
                  <p
                    style={{ color: currentChapter.mutedInk }}
                    className="text-[12px] leading-[16px] font-normal"
                  >
                    {currentChapter.footnote[lang]}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ═══ 6-BOX BOTTOM DOCK: VALUES + DOCUMENTATION + COLLABORATE WITH US ═══ */}
      <nav
        aria-label={isAr ? 'استكشاف أتريوم' : isFr ? 'Explorer Atrium' : 'Explore Atrium'}
        className="w-full shrink-0 px-2.5 sm:px-3 pt-2 pb-2.5 sm:pb-3 flex items-stretch gap-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory bg-[#FFFFFF]"
      >
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="flex items-stretch gap-2 flex-[5] min-w-0"
        >
          {CHAPTERS.map((ch, idx) => {
            const isActive = ch.id === activeChapter;
            // Expand horizontally ONLY when actively selected (never on hover)
            const targetFlexGrow = isActive ? 4.5 : 1;

            return (
              <button
                key={ch.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`chapter-tab-${ch.id}`}
                type="button"
                role="tab"
                data-sq="tile"
                data-active={isActive ? 'true' : 'false'}
                data-dark={ch.isDark ? 'true' : 'false'}
                aria-selected={isActive}
                aria-controls={`chapter-panel-${ch.id}`}
                tabIndex={isActive || (activeChapter === null && idx === 0) ? 0 : -1}
                onClick={() => handleToggleChapter(ch.id)}
                onKeyDown={(e) => handleDockKeyDown(e, idx)}
                style={{
                  backgroundColor: ch.bg,
                  color: ch.ink,
                  flexGrow: targetFlexGrow,
                  flexBasis: 0,
                }}
                className="atrium-dock-tile relative min-w-[120px] md:min-w-[112px] snap-start h-[64px] sm:h-[74px] px-4 sm:px-5 rounded-[var(--r-tile,12px)] flex items-center justify-start text-left shrink-0 md:shrink overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2"
              >
                <span
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.015em',
                  }}
                  className={`block w-full text-start leading-[1.1] whitespace-nowrap truncate ${
                    isActive
                      ? 'text-[22px] sm:text-[26px] font-bold pe-6'
                      : 'text-[14px] sm:text-[15px] font-normal'
                  }`}
                >
                  {ch.label[lang]}
                </span>

                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: ch.dotColor,
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? 'translateY(-50%) scale(1)' : 'translateY(-50%) scale(0.35)',
                  }}
                  className="atrium-dock-dot pointer-events-none absolute top-1/2 end-4 sm:end-5 w-2.5 h-2.5 rounded-full"
                />
              </button>
            );
          })}
        </div>

        {/* Last tile: direct link to Atrium landing page */}
        <a
          href={LANDING_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-sq="tile"
          data-active="false"
          data-dark="true"
          style={{
            backgroundColor: '#B83D18',
            color: '#FFFFFF',
            flexGrow: 1.15,
            flexBasis: 0,
          }}
          className="atrium-dock-tile relative min-w-[164px] md:min-w-[148px] snap-start h-[64px] sm:h-[74px] px-4 sm:px-5 rounded-[var(--r-tile,12px)] flex items-center justify-between gap-2 text-start shrink-0 overflow-hidden cursor-pointer no-underline focus-visible:outline-2 focus-visible:outline-[#FFFFFF] focus-visible:outline-offset-2"
        >
          <span
            style={{
              fontFamily: displayFont,
              letterSpacing: isAr ? 0 : '-0.015em',
            }}
            className="text-[14px] sm:text-[15px] font-bold leading-[1.1] whitespace-nowrap truncate"
          >
            {isAr
              ? 'تعاون معنا'
              : isFr
              ? 'Collaborer avec nous'
              : 'Collaborate with us'}
          </span>
          <ArrowUpRight
            size={18}
            strokeWidth={2}
            aria-hidden="true"
            className="atrium-dock-arrow shrink-0 rtl:-scale-x-100"
          />
        </a>
      </nav>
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
