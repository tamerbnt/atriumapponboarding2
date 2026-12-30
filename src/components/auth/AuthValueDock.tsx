import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { SupportedLanguage } from '../../types/index';

const LANDING_PAGE_URL =
  ((import.meta.env.VITE_LANDING_PAGE_URL as string | undefined) || '').trim() ||
  'https://atrium.atriumdz.workers.dev/';

type ChapterId = 'teamwork' | 'structure' | 'traceability' | 'serenity' | 'trades' | 'growth' | 'docs';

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
    bg: '#38322D',
    ink: '#FFFFFF',
    mutedInk: 'rgba(255, 255, 255, 0.74)',
    hairline: 'rgba(255, 255, 255, 0.12)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0B09',
    isDark: true,
    dotColor: '#F2793F',
  },
  {
    id: 'serenity',
    label: { en: 'Serenity', fr: 'Sérénité', ar: 'طمأنينة' },
    tagline: {
      en: 'Everyone sees only what they should.',
      fr: 'Chacun voit seulement ce qu’il doit voir.',
      ar: 'كل شخص يرى فقط ما يحتاج إليه.',
    },
    footnote: {
      en: 'Real Atrium modules · Roles, Permissions & Auditor mode',
      fr: 'Modules réels Atrium · Rôles, Permissions & Mode auditeur',
      ar: 'وحدات أتريوم الفعلية · الأدوار والصلاحيات ووضع المدقق',
    },
    exampleRows: [
      {
        label: { en: 'Owner', fr: 'Propriétaire', ar: 'المالك' },
        value: { en: 'Full access', fr: 'Accès complet', ar: 'وصول كامل' },
        description: {
          en: 'The owner sees and configures everything.',
          fr: 'Le propriétaire voit et règle tout.',
          ar: 'المالك يرى ويضبط كل شيء.',
        },
        steps: [
          { en: 'Manage every branch, journal, and team setting.', fr: 'Pilotez chaque agence, journal et réglage.', ar: 'أدر كل فرع ودفتر وإعداد فريق.' },
          { en: 'Protect owner controls with TOTP 2FA and step-up.', fr: 'Protégez les actions sensibles par 2FA TOTP.', ar: 'احمِ الإجراءات الحساسة بالتحقق الثنائي 2FA.' },
          { en: 'Assign custom permissions or read-only auditors.', fr: 'Définissez les droits ou un accès auditeur.', ar: 'حدد صلاحيات مخصصة أو مدقق للقراءة فقط.' },
        ],
      },
      {
        label: { en: 'Manager', fr: 'Manager', ar: 'المدير' },
        value: { en: 'Team & stock', fr: 'Équipe et stock', ar: 'الفريق والمخزون' },
        description: {
          en: 'The manager tracks their team and stock.',
          fr: 'Le manager suit son équipe et le stock.',
          ar: 'المدير يتابع فريقه والمخزون.',
        },
        steps: [
          { en: 'Dispatch daily tasks and recurring shift routines.', fr: 'Distribuez tâches et routines de votre équipe.', ar: 'وزّع المهام اليومية والروتين على فريقك.' },
          { en: 'Monitor branch inventory, alerts, and approvals.', fr: 'Suivez stocks, alertes et validations locales.', ar: 'راقب المخزون والتنبيهات والموافقات.' },
          { en: 'Global billing and owner security stay hidden.', fr: 'La finance globale et la sécurité restent cachées.', ar: 'تبقى المالية العامة وإعدادات الأمان مخفية.' },
        ],
      },
      {
        label: { en: 'Employee', fr: 'Employé', ar: 'الموظف' },
        value: { en: 'POS & tasks', fr: 'Caisse et tâches', ar: 'الصندوق والمهام' },
        description: {
          en: 'The employee sees their register and tasks.',
          fr: 'L’employé voit sa caisse et ses tâches.',
          ar: 'الموظف يرى صندوقه ومهامه.',
        },
        steps: [
          { en: 'Open My Day to focus strictly on assigned tasks.', fr: 'Ouvrez Ma journée pour voir vos missions.', ar: 'افتح يومي للتركيز على مهامك فقط.' },
          { en: 'Process sales, bookings, or orders cleanly.', fr: 'Encaissez ventes, réservations ou commandes.', ar: 'نفّذ المبيعات والحجوزات والطلبات بوضوح.' },
          { en: 'No access to other teams, margins, or settings.', fr: 'Aucun accès aux marges, autres équipes ou réglages.', ar: 'دون وصول إلى الهوامش أو الفرق الأخرى أو الإعدادات.' },
        ],
      },
    ],
    bg: '#1C1816',
    ink: '#FFFFFF',
    mutedInk: 'rgba(255, 255, 255, 0.74)',
    hairline: 'rgba(255, 255, 255, 0.12)',
    ctaBg: '#FFFFFF',
    ctaInk: '#0D0B09',
    isDark: true,
    dotColor: '#F2793F',
  },
  {
    id: 'trades',
    label: { en: 'Trades', fr: 'Métiers', ar: 'القطاعات' },
    tagline: {
      en: '16 business worlds adapted from day one.',
      fr: '16 métiers adaptés dès le premier jour.',
      ar: '16 قطاعاً مهيأً من اليوم الأول.',
    },
    footnote: {
      en: 'Real Atrium catalog · All 16 native verticals included',
      fr: 'Catalogue réel Atrium · Les 16 métiers natifs inclus',
      ar: 'دليل أتريوم الفعلي · جميع القطاعات الـ 16 متوفرة',
    },
    exampleRows: [
      {
        label: { en: 'Retail & POS', fr: 'Commerce', ar: 'تجارة' },
        value: { en: 'POS & Stock', fr: 'Caisse rapide', ar: 'نقطة بيع' },
        description: {
          en: 'Restaurants, cafés, bakeries, and boutiques with quick orders, tables, and live stock.',
          fr: 'Restaurants, cafés, boulangeries et boutiques : commandes, tables et stock en direct.',
          ar: 'مطاعم ومقاهي ومخابز ومتاجر مع طلبات سريعة وطاولات ومخزون مباشر.',
        },
        steps: [
          { en: 'Select Retail & POS during workspace setup.', fr: 'Choisissez Commerce & POS à la création.', ar: 'اختر التجارة ونقطة البيع عند الإعداد.' },
          { en: 'Load menus or barcodes and assign cash registers.', fr: 'Ajoutez cartes ou codes-barres et vos caisses.', ar: 'أضف القوائم أو الباركود وصناديق الدفع.' },
          { en: 'Print thermal receipts and track stock live.', fr: 'Imprimez les tickets et suivez le stock.', ar: 'اطبع الإيصالات وتابع المخزون لحظياً.' },
        ],
      },
      {
        label: { en: 'Salons', fr: 'Beauté', ar: 'تجميل' },
        value: { en: 'Bookings', fr: 'Rendez-vous', ar: 'مواعيد' },
        description: {
          en: 'Barbers, hair salons, and spas with stylist timetables, chair bookings, and packs.',
          fr: 'Barbers, salons et spas : plannings coiffeurs, réservations fauteuil et forfaits.',
          ar: 'حلاقة وتجميل وسبا مع جداول الموظفين وحجز الكراسي والباقات.',
        },
        steps: [
          { en: 'Configure services, durations, and team schedules.', fr: 'Réglez prestations, durées et horaires équipe.', ar: 'اضبط الخدمات والمدد وأوقات الفريق.' },
          { en: 'Book clients by chair or specialist with reminders.', fr: 'Réservez par fauteuil avec rappels automatiques.', ar: 'احجز المواعيد حسب المختص مع تذكيرات.' },
          { en: 'Sell treatment packs and track client visits.', fr: 'Vendez des cures et suivez la fidélité client.', ar: 'بع الباقات وتابع زيارات العملاء.' },
        ],
      },
      {
        label: { en: 'Medical', fr: 'Santé', ar: 'عيادات' },
        value: { en: 'Patient care', fr: 'Consultations', ar: 'ملفات مرضى' },
        description: {
          en: 'Clinics and cabinets with patient records, vitals, consultations, and prescriptions.',
          fr: 'Cabinets et cliniques : dossiers patients, constantes, consultations et ordonnances.',
          ar: 'عيادات طبية مع ملفات المرضى والمؤشرات الحيوية والوصفات.',
        },
        steps: [
          { en: 'Manage waiting room queues and visit agendas.', fr: 'Gérez la file d’attente et les rendez-vous.', ar: 'أدر قائمة الانتظار ومواعيد الكشوفات.' },
          { en: 'Record vitals, notes, and printable prescriptions.', fr: 'Saisissez constantes, notes et ordonnances.', ar: 'دوّن المؤشرات والوصفات القابلة للطباعة.' },
          { en: 'Keep clinical data redacted from external AI.', fr: 'Les données médicales restent protégées.', ar: 'تبقى البيانات الطبية محمية ومحجوبة.' },
        ],
      },
      {
        label: { en: 'Fitness', fr: 'Sport', ar: 'رياضة' },
        value: { en: 'Memberships', fr: 'Abonnements', ar: 'اشتراكات' },
        description: {
          en: 'Gyms, studios, and dojos with NFC/QR check-in, subscriptions, and session plans.',
          fr: 'Salles, studios et dojos : contrôle NFC/QR, abonnements et cartes de séances.',
          ar: 'نوادي رياضية مع دخول NFC/QR واشتراكات وخطط حصص.',
        },
        steps: [
          { en: 'Create monthly plans or prepaid session packs.', fr: 'Créez abonnements mensuels ou carnets de séances.', ar: 'أنشئ خططاً شهرية أو باقات حصص.' },
          { en: 'Scan member QR or NFC cards at the desk.', fr: 'Scannez les passes QR ou NFC à l’entrée.', ar: 'امسح بطاقات QR أو NFC عند الاستقبال.' },
          { en: 'Track renewals and overdue reminders cleanly.', fr: 'Suivez renouvellements et rappels d’échéance.', ar: 'تابع التجديدات وتذكيرات الدفع.' },
        ],
      },
      {
        label: { en: 'Auto Repair', fr: 'Garage', ar: 'سيارات' },
        value: { en: 'Work orders', fr: 'Ordres OR', ar: 'أوامر صيانة' },
        description: {
          en: 'Garages and fleets with vehicle intake, inspections, diagnostics, and repair orders.',
          fr: 'Garages et flottes : réception véhicule, contrôles, diagnostics et ordres de réparation.',
          ar: 'ورشات سيارات وأساطيل مع استقبال المركبات والفحص وأوامر الإصلاح.',
        },
        steps: [
          { en: 'Log mileage, plate, and initial vehicle intake.', fr: 'Enregistrez plaque, kilométrage et état d’entrée.', ar: 'سجل اللوحة والمسافة وحالة الاستلام.' },
          { en: 'Attach parts, labor lines, and technician notes.', fr: 'Ajoutez pièces, main-d’œuvre et diagnostic.', ar: 'أضف القطع وأجرة العمل وملاحظات الفحص.' },
          { en: 'Convert completed orders straight into invoices.', fr: 'Transformez l’OR clôturé en facture directe.', ar: 'حوّل أمر الإصلاح المكتمل إلى فاتورة.' },
        ],
      },
      {
        label: { en: 'Wholesale', fr: 'Négoce', ar: 'جملة' },
        value: { en: 'B2B & Depots', fr: 'Devis & Gros', ar: 'مخازن B2B' },
        description: {
          en: 'Distributors and wholesalers with quotes, delivery slips, POs, and multi-depot stock.',
          fr: 'Grossistes et distributeurs : devis, bons de livraison, achats et multi-dépôts.',
          ar: 'موزعون وتجار جملة مع عروض أسعار وسندات تسليم ومستودعات متعددة.',
        },
        steps: [
          { en: 'Issue quotes and convert them into delivery slips.', fr: 'Émettez vos devis puis vos bons de livraison.', ar: 'أصدر العروض وحوّلها إلى سندات تسليم.' },
          { en: 'Track supplier purchase orders and balances.', fr: 'Suivez commandes fournisseurs et encours.', ar: 'تابع طلبيات الموردين والأرصدة.' },
          { en: 'Sync stock quantities across every warehouse.', fr: 'Synchronisez vos quantités sur chaque dépôt.', ar: 'زامن الكميات في جميع المستودعات.' },
        ],
      },
      {
        label: { en: 'BTP', fr: 'BTP', ar: 'بناء' },
        value: { en: 'Site control', fr: 'Chantiers', ar: 'إدارة ورشات' },
        description: {
          en: 'Contractors with site progress, BOQ quotes, guarantees, and provisional handovers.',
          fr: 'Entreprises BTP : avancement chantiers, devis quantitatifs, cautions et réceptions.',
          ar: 'مقاولات وبناء مع متابعة الأشغال وجداول الكميات والضمانات والاستلام.',
        },
        steps: [
          { en: 'Structure each project by phase, lot, and budget.', fr: 'Structurez chaque chantier par lot et budget.', ar: 'نظّم كل مشروع حسب المراحل والميزانية.' },
          { en: 'Log progress statements and site expenses.', fr: 'Suivez attachements, situations et dépenses.', ar: 'سجل نسب الإنجاز ومصاريف الورشة.' },
          { en: 'Archive guarantees and handover documents.', fr: 'Archivez cautions et PV de réception.', ar: 'أرشف الضمانات ومحاضر الاستلام.' },
        ],
      },
      {
        label: { en: 'Education', fr: 'Éducation', ar: 'تعليم' },
        value: { en: 'Cohorts', fr: 'Groupes', ar: 'أفواج' },
        description: {
          en: 'Academies, tutoring, and schools with cohort schedules, enrollments, and tuition.',
          fr: 'Écoles, formations et cours : emplois du temps, inscriptions et suivis scolarité.',
          ar: 'أكاديميات ومدارس مع جداول الأفواج والتسجيلات ومتابعة الأقساط.',
        },
        steps: [
          { en: 'Create cohorts, rooms, and teacher timetables.', fr: 'Planifiez groupes, salles et enseignants.', ar: 'أنشئ الأفواج والقاعات وجداول الأساتذة.' },
          { en: 'Enroll students and track tuition installments.', fr: 'Inscrivez les élèves et suivez les paiements.', ar: 'سجل الطلبة وتابع الأقساط الشهرية.' },
          { en: 'Mark attendance and notify guardians quickly.', fr: 'Notez les présences et prévenez les parents.', ar: 'سجل الحضور وأبلغ الأولياء بسرعة.' },
        ],
      },
      {
        label: { en: 'Legal', fr: 'Droit', ar: 'قانون' },
        value: { en: 'Case files', fr: 'Dossiers', ar: 'ملفات قضايا' },
        description: {
          en: 'Lawyers, notaries, and accountants with dossiers, hearings, timesheets, and retainers.',
          fr: 'Avocats, notaires et comptables : dossiers, audiences, temps passé et honoraires.',
          ar: 'محامون وموثقون ومحاسبون مع الملفات والجلسات والساعات والأتعاب.',
        },
        steps: [
          { en: 'Open structured dossiers linked to each client.', fr: 'Ouvrez des dossiers classés par client.', ar: 'افتح ملفات منظمة مرتبطة بكل موكل.' },
          { en: 'Track court dates, deadlines, and documents.', fr: 'Suivez audiences, délais et pièces jointes.', ar: 'تابع مواعيد الجلسات والآجال والوثائق.' },
          { en: 'Bill retainers cleanly with privacy redaction.', fr: 'Facturez les honoraires en toute confidentialité.', ar: 'فوتر الأتعاب مع حماية كاملة للسرية.' },
        ],
      },
      {
        label: { en: 'Real Estate', fr: 'Immobilier', ar: 'عقارات' },
        value: { en: 'Listings', fr: 'Biens & Baux', ar: 'عقارات وعقود' },
        description: {
          en: 'Agencies and brokers with listings, mandates, client inquiries, and active leases.',
          fr: 'Agences et promoteurs : biens, mandats, visites clients et suivi des baux.',
          ar: 'وكالات عقارية مع العروض والتفويضات وطلبات العملاء وعقود الإيجار.',
        },
        steps: [
          { en: 'Catalog properties with status and mandate terms.', fr: 'Classez vos biens avec statut et mandat.', ar: 'صنّف العقارات حسب الحالة ونوع التفويض.' },
          { en: 'Match buyer or tenant inquiries to listings.', fr: 'Associez demandes clients et visites.', ar: 'اربط طلبات الشراء والإيجار بالعروض.' },
          { en: 'Track signed leases and recurring rent cycles.', fr: 'Suivez baux signés et échéances de loyers.', ar: 'تابع العقود الموقعة ومواعيد الإيجارات.' },
        ],
      },
      {
        label: { en: 'Logistics', fr: 'Logistique', ar: 'لوجستيك' },
        value: { en: 'Parcels COD', fr: 'Colis & COD', ar: 'طرود وتوصيل' },
        description: {
          en: 'Couriers and delivery hubs with parcel tracking, run sheets, manifests, and COD.',
          fr: 'Livreurs et messageries : suivi colis, feuilles de route, manifestes et COD.',
          ar: 'شركات توصيل مع تتبع الطرود وأوراق الطريق وتحصيل الدفع عند الاستلام.',
        },
        steps: [
          { en: 'Register parcels with labels and destination zone.', fr: 'Enregistrez colis, étiquettes et zones.', ar: 'سجل الطرود والملصقات ومناطق التوزيع.' },
          { en: 'Assign manifests and run sheets to drivers.', fr: 'Affectez manifestes et tournées aux livreurs.', ar: 'أسند قوائم التوصيل والمسارات للسائقين.' },
          { en: 'Reconcile cash-on-delivery totals per shift.', fr: 'Réconciliez les encaissements COD par tournée.', ar: 'سوّي مبالغ الدفع عند الاستلام لكل جولة.' },
        ],
      },
      {
        label: { en: 'Workshops', fr: 'Ateliers', ar: 'ورشات' },
        value: { en: 'Production', fr: 'Fabrication', ar: 'إنتاج' },
        description: {
          en: 'Manufacturing workshops with bills of materials, work orders, batches, and QC.',
          fr: 'Ateliers et usines : nomenclatures, ordres de fabrication, lots et contrôle qualité.',
          ar: 'ورشات تصنيع مع مكونات المنتج وأوامر الإنتاج والدفعات وضبط الجودة.',
        },
        steps: [
          { en: 'Define raw materials and product BOM recipes.', fr: 'Définissez matières premières et nomenclatures.', ar: 'حدد المواد الأولية ومكونات التصنيع.' },
          { en: 'Launch batches and deduct inputs automatically.', fr: 'Lancez vos lots avec déduction de stock.', ar: 'أطلق دفعات الإنتاج بخصم تلقائي للمواد.' },
          { en: 'Validate quality checklists before dispatch.', fr: 'Validez les contrôles qualité avant sortie.', ar: 'اعتمد فحص الجودة قبل الشحن.' },
        ],
      },
      {
        label: { en: 'Rentals', fr: 'Location', ar: 'تأجير' },
        value: { en: 'Slots & Keys', fr: 'Réservations', ar: 'حجز أصول' },
        description: {
          en: 'Venues, coworking hubs, and gear rentals with occupancy, time slots, and leases.',
          fr: 'Salles, coworking et matériel : occupation, créneaux horaires et contrats.',
          ar: 'قاعات ومساحات عمل وتأجير معدات مع الجداول الزمنية والعقود.',
        },
        steps: [
          { en: 'List spaces or equipment with hourly/daily rates.', fr: 'Configurez salles ou biens à l’heure ou au jour.', ar: 'أضف القاعات أو المعدات بتسعيرة مرنة.' },
          { en: 'Block conflicts automatically on the live calendar.', fr: 'Évitez tout doublon sur le calendrier direct.', ar: 'امنع تعارض الحجوزات تلقائياً في التقويم.' },
          { en: 'Track deposits, check-outs, and returns.', fr: 'Suivez cautions, retraits et retours.', ar: 'تابع الضمانات والتسليم والاسترجاع.' },
        ],
      },
      {
        label: { en: 'Agencies', fr: 'Agences', ar: 'وكالات' },
        value: { en: 'Milestones', fr: 'Livrables', ar: 'مراحل عمل' },
        description: {
          en: 'Agencies and consulting teams with client accounts, retainers, and deliverables.',
          fr: 'Agences et cabinets : comptes clients, forfaits et jalons livrables.',
          ar: 'وكالات واستشارات مع حسابات العملاء والعقود الدورية ومراحل التسليم.',
        },
        steps: [
          { en: 'Break client scopes into milestones and tasks.', fr: 'Découpez chaque mission en jalons et tâches.', ar: 'قسّم نطاق العمل إلى مراحل ومهام واضحة.' },
          { en: 'Share progress and collect staged approvals.', fr: 'Suivez l’avancement et validez chaque étape.', ar: 'تابع التقدم واعتمد كل مرحلة تباعاً.' },
          { en: 'Invoice milestones and track retainer margins.', fr: 'Facturez par jalon et suivez la rentabilité.', ar: 'فوتر كل مرحلة وتابع ربحية العقد.' },
        ],
      },
      {
        label: { en: 'Freelance', fr: 'Freelance', ar: 'مهن حرة' },
        value: { en: 'Solo studio', fr: 'Indépendant', ar: 'استوديو فردي' },
        description: {
          en: 'Solo experts with stopwatch tracking, Pomodoro focus, retainers, and 1-click billing.',
          fr: 'Indépendants : chronomètre flottant, focus Pomodoro, forfaits et facture en 1 clic.',
          ar: 'مستقلون مع مؤقت عمل وتركيز Pomodoro وعقود دورية وفوترة سريعة.',
        },
        steps: [
          { en: 'Track billable hours from the floating timer.', fr: 'Chronométrez vos heures facturables en direct.', ar: 'سجل ساعات العمل مباشرة بالمؤقت العائم.' },
          { en: 'Organize client briefs and deliverables simply.', fr: 'Centralisez briefs clients et livrables.', ar: 'اجمع تفاصيل العملاء والمخرجات في مكان واحد.' },
          { en: 'Turn tracked work into clean invoices fast.', fr: 'Convertissez vos heures en facture en 1 clic.', ar: 'حوّل ساعاتك المسجلة إلى فاتورة فوراً.' },
        ],
      },
      {
        label: { en: 'Agriculture', fr: 'Agriculture', ar: 'فلاحة' },
        value: { en: 'Parcels', fr: 'Exploitation', ar: 'مزارع' },
        description: {
          en: 'Farms and agri-businesses with crop parcels, harvest weights, irrigation, and livestock.',
          fr: 'Fermes et exploitations : parcelles, récoltes, irrigation et suivi cheptel.',
          ar: 'مزارع وإنتاج فلاحي مع القطع الأرضية والمحاصيل والري وتتبع المواشي.',
        },
        steps: [
          { en: 'Map crop parcels, seasons, and livestock tags.', fr: 'Suivez parcelles, saisons et boucles cheptel.', ar: 'سجل القطع الأرضية والمواسم ووسوم المواشي.' },
          { en: 'Log irrigation schedules and harvest weighings.', fr: 'Notez cycles d’irrigation et pesées récolte.', ar: 'دوّن جداول الري وأوزان المحاصيل.' },
          { en: 'Monitor feed, inputs, and sales per season.', fr: 'Maîtrisez intrants, aliments et ventes.', ar: 'تابع المدخلات والأعلاف والمبيعات لكل موسم.' },
        ],
      },
    ],
    bg: '#0D0B0A',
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
    bg: '#26211D',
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
    bg: '#C8BFB5',
    ink: '#0D0B09',
    mutedInk: 'rgba(13, 11, 9, 0.72)',
    hairline: 'rgba(13, 11, 9, 0.10)',
    ctaBg: '#14110F',
    ctaInk: '#FFFFFF',
    isDark: false,
    dotColor: '#C9461F',
  },
];

export interface AuthValueDockProps {
  language: SupportedLanguage;
  enabled?: boolean;
  primaryCtaLabel?: string;
  onPrimaryCta?: () => void;
  children: React.ReactNode;
}

export const AuthValueDock: React.FC<AuthValueDockProps> = ({
  language,
  enabled = true,
  primaryCtaLabel,
  onPrimaryCta,
  children,
}) => {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';

  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [renderedChapterId, setRenderedChapterId] = useState<ChapterId>('teamwork');
  const [isSwitching, setIsSwitching] = useState(false);
  const [chapterSwitchSeq, setChapterSwitchSeq] = useState(0);
  const [openColumnIdx, setOpenColumnIdx] = useState(0);
  const [colStepsOpen, setColStepsOpen] = useState(false);
  const [switchDir, setSwitchDir] = useState<1 | -1>(1);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const colBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeChapterRef = useRef<ChapterId | null>(null);
  activeChapterRef.current = activeChapter;

  const closeSheet = useCallback((returnFocus = false) => {
    const prev = activeChapterRef.current;
    setActiveChapter(null);
    setIsSwitching(false);
    if (returnFocus && prev !== null) {
      const prevIdx = CHAPTERS.findIndex((c) => c.id === prev);
      if (prevIdx >= 0) {
        tabRefs.current[prevIdx]?.focus();
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setActiveChapter(null);
      setIsSwitching(false);
      return;
    }
    if (activeChapter === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeSheet(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, activeChapter, closeSheet]);

  const renderedChapter = useMemo(
    () => CHAPTERS.find((c) => c.id === renderedChapterId) || CHAPTERS[0],
    [renderedChapterId]
  );

  if (!enabled) {
    return <div className="relative flex-1 min-h-0 flex flex-col">{children}</div>;
  }

  const isSheetOpen = activeChapter !== null;
  const chapterAnimDir = (isAr ? -switchDir : switchDir) >= 0 ? 'next' : 'prev';

  const openChapter = (id: ChapterId) => {
    if (activeChapter === id) {
      closeSheet(false);
      return;
    }
    if (activeChapter !== null) {
      const prevIdx = CHAPTERS.findIndex((c) => c.id === activeChapter);
      const nextIdx = CHAPTERS.findIndex((c) => c.id === id);
      setSwitchDir(nextIdx >= prevIdx ? 1 : -1);
      setIsSwitching(true);
      setChapterSwitchSeq((seq) => seq + 1);
    } else {
      setSwitchDir(1);
      setIsSwitching(false);
      setChapterSwitchSeq(0);
    }
    setRenderedChapterId(id);
    setActiveChapter(id);
    setOpenColumnIdx(0);
    setColStepsOpen(false);
  };

  const handleToggleChapter = (id: ChapterId) => {
    openChapter(id);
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
    const len = renderedChapter.exampleRows.length;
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
      if (activeChapter !== targetChapter.id) {
        openChapter(targetChapter.id);
      }
    }
  };

  return (
    <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-transparent">
      {/* Locked Auth Stage (full viewport height behind floating dock; never shifts or swaps DOM when the drop-up floats in) */}
      <div
        aria-hidden={isSheetOpen ? 'true' : undefined}
        className="relative z-10 flex-1 min-h-0 w-full flex flex-col overflow-hidden pb-[82px] sm:pb-[94px]"
      >
        {children}
      </div>

      {/* Click-to-dismiss scrim — unified CSS compositor transition matching .cols */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden={!isSheetOpen}
        aria-label={isAr ? 'إغلاق اللوحة' : isFr ? 'Fermer le panneau' : 'Dismiss panel'}
        data-open={isSheetOpen ? 'true' : 'false'}
        onClick={() => closeSheet(true)}
        className="atrium-dock-scrim absolute inset-0 z-[35] bg-[#0D0B09]/[0.06] cursor-pointer"
      />

      {/* Floating Drop-Up Card — rounded on all 4 corners, fixed height, floats cleanly above the dock */}
      <div
        id={`auth-dock-panel-${renderedChapter.id}`}
        role="tabpanel"
        aria-labelledby={`auth-dock-tab-${renderedChapter.id}`}
        aria-hidden={!isSheetOpen}
        data-open={isSheetOpen ? 'true' : 'false'}
        data-switching={isSwitching ? 'true' : 'false'}
        className="atrium-dock-sheet-shell absolute inset-x-2.5 sm:inset-x-4 bottom-[86px] sm:bottom-[98px] z-40 h-[430px] sm:h-[396px] max-h-[calc(100%-104px)] sm:max-h-[calc(100%-116px)] flex flex-col"
      >
        <div
          style={{
            backgroundColor: renderedChapter.bg,
            color: renderedChapter.ink,
            borderColor: renderedChapter.hairline,
          }}
          className="atrium-dock-sheet-card flex-1 min-h-0 rounded-[var(--r-panel,24px)] border overflow-y-auto sm:overflow-hidden flex flex-col"
        >
          <div className="atrium-dock-sheet-body flex-1 min-h-0 w-full flex flex-col">
            <div
              key={isSwitching ? `${renderedChapter.id}-${chapterSwitchSeq}` : renderedChapter.id}
              data-dir={isSwitching ? chapterAnimDir : undefined}
              className={`${
                isSwitching ? 'atrium-chapter-enter ' : ''
              }flex-1 min-h-0 w-full px-5 pt-5 pb-4 sm:px-7 sm:pt-5 sm:pb-4 flex flex-col justify-between gap-3.5`}
            >
              {/* Single top header row: title + inline tagline (left), Sign in/up CTA + Fermer (right) */}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 shrink-0">
                <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 min-w-0">
                  <h2
                    style={{
                      fontFamily: displayFont,
                      letterSpacing: isAr ? 0 : '-0.025em',
                    }}
                    className="text-[clamp(26px,2.5vw,32px)] leading-[1.05] font-bold shrink-0"
                  >
                    {renderedChapter.label[language]}
                  </h2>
                  <p
                    style={{ color: renderedChapter.mutedInk }}
                    className="text-[14px] sm:text-[15px] leading-[1.35] font-normal"
                  >
                    {renderedChapter.tagline[language]}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {primaryCtaLabel && onPrimaryCta && (
                    <button
                      type="button"
                      tabIndex={isSheetOpen ? 0 : -1}
                      onClick={() => {
                        closeSheet(false);
                        onPrimaryCta();
                      }}
                      style={{
                        backgroundColor: renderedChapter.ctaBg,
                        color: renderedChapter.ctaInk,
                      }}
                      className="h-[38px] px-4 sm:px-5 rounded-[var(--r-ctl,12px)] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer hover:opacity-90 active:scale-[0.98] transition-transform focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2"
                    >
                      <span>{primaryCtaLabel}</span>
                      <ArrowRight
                        size={14}
                        strokeWidth={2}
                        aria-hidden="true"
                        className={isAr ? 'rotate-180' : ''}
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    tabIndex={isSheetOpen ? 0 : -1}
                    onClick={() => closeSheet(true)}
                    style={
                      primaryCtaLabel && onPrimaryCta
                        ? {
                            backgroundColor: 'transparent',
                            color: renderedChapter.ink,
                            borderColor: renderedChapter.hairline,
                          }
                        : {
                            backgroundColor: renderedChapter.ctaBg,
                            color: renderedChapter.ctaInk,
                            borderColor: 'transparent',
                          }
                    }
                    className={`h-[38px] px-4 rounded-[var(--r-ctl,12px)] text-[13.5px] font-medium border inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.98] transition-transform focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2 ${
                      primaryCtaLabel && onPrimaryCta
                        ? renderedChapter.isDark
                          ? 'hover:bg-white/10'
                          : 'hover:bg-black/[0.06]'
                        : 'hover:opacity-90 font-semibold'
                    }`}
                  >
                    {isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
                  </button>
                </div>
              </div>

              {/* Full-width expanding accordion (fixed 260px height on desktop across all chapters) */}
              <div className="flex-1 min-h-0 flex items-center">
                <div
                  className={`${renderedChapter.exampleRows.length > 3 ? 'cols cols-16' : 'cols'} w-full`}
                  style={
                    {
                      '--c': renderedChapter.bg,
                      '--f': renderedChapter.ink,
                    } as React.CSSProperties
                  }
                  onKeyDown={handleColsKeyDown}
                >
                  {renderedChapter.exampleRows.map((row, rIdx) => {
                    const isColOpen = openColumnIdx === rIdx;
                    const isStepsVisible = isColOpen && colStepsOpen;
                    return (
                      <div
                        key={`${renderedChapter.id}-col-${rIdx}`}
                        className={`sub${isColOpen ? ' on' : ''}${isStepsVisible ? ' steps' : ''}`}
                      >
                        <button
                          ref={(el) => {
                            colBtnRefs.current[rIdx] = el;
                          }}
                          type="button"
                          tabIndex={isSheetOpen ? 0 : -1}
                          aria-expanded={isColOpen}
                          onClick={() => handleOpenColumn(rIdx)}
                        >
                          {row.label[language]}
                        </button>
                        <div>
                          <div className="info">
                            <strong>{row.value[language]}</strong>
                            <p>{row.description[language]}</p>
                          </div>
                          <ol>
                            {row.steps.map((step, sIdx) => (
                              <li key={sIdx}>{step[language]}</li>
                            ))}
                          </ol>
                          <button
                            type="button"
                            tabIndex={isSheetOpen ? 0 : -1}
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
              </div>

              {/* Footer caption grounded in real Atrium modules */}
              <div className="flex items-center justify-between gap-4 shrink-0">
                <p
                  style={{ color: renderedChapter.mutedInk }}
                  className="text-[12px] leading-[16px] font-normal truncate"
                >
                  {renderedChapter.footnote[language]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating 8-Box Bottom Dock (transparent wrapper — every tile floats directly on the onboarding background) */}
      <nav
        aria-label={isAr ? 'استكشاف أتريوم' : isFr ? 'Explorer Atrium' : 'Explore Atrium'}
        className="pointer-events-auto md:pointer-events-none absolute inset-x-0 bottom-0 z-40 w-full px-2.5 sm:px-4 pb-2.5 sm:pb-3 flex items-stretch gap-1.5 sm:gap-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory bg-transparent"
      >
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="pointer-events-auto flex items-stretch gap-1.5 sm:gap-2 flex-[7] min-w-0"
        >
          {CHAPTERS.map((ch, idx) => {
            const isActive = ch.id === activeChapter;
            const targetFlexGrow = isActive ? 2.8 : 1;

            return (
              <button
                key={ch.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`auth-dock-tab-${ch.id}`}
                type="button"
                role="tab"
                data-sq="tile"
                data-active={isActive ? 'true' : 'false'}
                data-dark={ch.isDark ? 'true' : 'false'}
                aria-selected={isActive}
                aria-controls={`auth-dock-panel-${ch.id}`}
                tabIndex={isActive || (activeChapter === null && idx === 0) ? 0 : -1}
                onClick={() => handleToggleChapter(ch.id)}
                onKeyDown={(e) => handleDockKeyDown(e, idx)}
                style={{
                  backgroundColor: ch.bg,
                  color: ch.ink,
                  flexGrow: targetFlexGrow,
                  flexBasis: 0,
                }}
                className="atrium-dock-tile relative min-w-[116px] md:min-w-[88px] snap-start h-[64px] sm:h-[74px] px-3 sm:px-4 rounded-[var(--r-tile,12px)] flex items-center justify-start text-start shrink-0 md:shrink overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9461F] focus-visible:outline-offset-2"
              >
                <span
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.015em',
                  }}
                  className={`block w-full text-start leading-[1.1] whitespace-nowrap truncate ${
                    isActive
                      ? 'text-[20px] sm:text-[24px] font-bold pe-5'
                      : 'text-[13.5px] sm:text-[14px] font-normal'
                  }`}
                >
                  {ch.label[language]}
                </span>

                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: ch.dotColor,
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? 'translateY(-50%) scale(1)' : 'translateY(-50%) scale(0.35)',
                  }}
                  className="atrium-dock-dot pointer-events-none absolute top-1/2 end-3.5 sm:end-4 w-2.5 h-2.5 rounded-full"
                />
              </button>
            );
          })}
        </div>

        {/* Last box: direct link to Atrium landing page */}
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
            flexGrow: 1.35,
            flexBasis: 0,
          }}
          className="pointer-events-auto atrium-dock-tile relative min-w-[172px] md:min-w-[162px] snap-start h-[64px] sm:h-[74px] px-3.5 sm:px-4 rounded-[var(--r-tile,12px)] flex items-center justify-between gap-2 text-start shrink-0 overflow-hidden cursor-pointer no-underline focus-visible:outline-2 focus-visible:outline-[#FFFFFF] focus-visible:outline-offset-2"
        >
          <span
            style={{
              fontFamily: displayFont,
              letterSpacing: isAr ? 0 : '-0.015em',
            }}
            className="text-[13.5px] sm:text-[14px] font-bold leading-[1.1] whitespace-nowrap truncate"
          >
            {isAr
              ? 'تعاون معنا'
              : isFr
              ? 'Collaborer avec nous'
              : 'Collaborate with us'}
          </span>
          <ArrowUpRight
            size={17}
            strokeWidth={2}
            aria-hidden="true"
            className="atrium-dock-arrow shrink-0 rtl:-scale-x-100"
          />
        </a>
      </nav>
    </div>
  );
};
