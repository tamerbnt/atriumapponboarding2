import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, X } from 'lucide-react';
import type { SupportedLanguage } from '../../types/index';
import { AtriumLogo } from '@/atrium/core';
import { CategoryHelpModal } from './CategoryHelpModal';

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
    dotColor: '#FFFFFF',
  },
  {
    id: 'structure',
    label: { en: 'Structure', fr: 'Structure', ar: 'التنظيم' },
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
    dotColor: '#FFFFFF',
  },
  {
    id: 'traceability',
    label: { en: 'Traceability', fr: 'Traçabilité', ar: 'التتبع' },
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
    dotColor: '#FFFFFF',
  },
  {
    id: 'serenity',
    label: { en: 'Serenity', fr: 'Sérénité', ar: 'طمأنينة' },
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
    dotColor: '#FFFFFF',
  },
  {
    id: 'trades',
    label: { en: 'Trades', fr: 'Métiers', ar: 'القطاعات' },
    exampleRows: [
      {
        label: { en: 'Point of Sale', fr: 'Vente & Caisse', ar: 'نقطة بيع' },
        value: { en: 'Counter & Retail', fr: 'Comptoir & Vente', ar: 'مبيعات وكاشير' },
        description: {
          en: 'Cafés, restaurants, bakeries, boutiques, pharmacies, grocery stores, opticians, and florists with fast checkout and live stock.',
          fr: 'Cafés, restaurants, boulangeries, boutiques, pharmacies, épiceries, opticiens et fleuristes : caisse rapide et stock en direct.',
          ar: 'مقاهي ومطاعم ومخابز ومتاجر وصيدليات وبقالة ونظارات وزهور مع بيع سريع ومخزون مباشر.',
        },
        steps: [
          { en: 'Select Point of Sale during workspace setup.', fr: 'Choisissez Vente & Caisse à la création.', ar: 'اختر نموذج نقطة البيع عند الإعداد.' },
          { en: 'Load menus or barcodes and assign cash registers.', fr: 'Ajoutez cartes ou codes-barres et vos caisses.', ar: 'أضف القوائم أو الباركود وصناديق الدفع.' },
          { en: 'Print thermal receipts and track stock live.', fr: 'Imprimez les tickets et suivez le stock.', ar: 'اطبع الإيصالات وتابع المخزون لحظياً.' },
        ],
      },
      {
        label: { en: 'Appointments', fr: 'Rendez-vous', ar: 'حجز مواعيد' },
        value: { en: 'Appointment-based', fr: 'Sur rendez-vous', ar: 'قائم على المواعيد' },
        description: {
          en: 'Barbers, beauty salons, spas, physiotherapists, consultants, photo studios, and wellness centers with team timetables and packs.',
          fr: 'Barbers, salons, spas, kinés, consultants, studios photo et bien-être : plannings d’équipe, créneaux et forfaits.',
          ar: 'حلاقة وصالونات وسبا وعلاج طبيعي واستشارات واستوديوهات تصوير مع جداول الفريق والباقات.',
        },
        steps: [
          { en: 'Configure services, durations, and team schedules.', fr: 'Réglez prestations, durées et horaires équipe.', ar: 'اضبط الخدمات والمدد وأوقات الفريق.' },
          { en: 'Book clients by room or specialist with reminders.', fr: 'Réservez par spécialiste avec rappels automatiques.', ar: 'احجز المواعيد حسب المختص مع تذكيرات.' },
          { en: 'Sell service packs and track client visits.', fr: 'Vendez des forfaits et suivez la fidélité client.', ar: 'بع الباقات وتابع زيارات العملاء.' },
        ],
      },
      {
        label: { en: 'Patient Care', fr: 'Suivi patients', ar: 'رعاية صحية' },
        value: { en: 'Clinical care', fr: 'Dossiers médicaux', ar: 'ملفات طبية' },
        description: {
          en: 'Medical cabinets, dental clinics, labs, radiology centers, specialists, and veterinary clinics with patient records and prescriptions.',
          fr: 'Cabinets médicaux, dentistes, laboratoires, radiologie, spécialistes et vétérinaires : dossiers patients et ordonnances.',
          ar: 'عيادات طبية وأسنان ومخابر وأشعة ومختصين وبيطريين مع ملفات المرضى والوصفات.',
        },
        steps: [
          { en: 'Manage waiting room queues and visit agendas.', fr: 'Gérez la file d’attente et les rendez-vous.', ar: 'أدر قائمة الانتظار ومواعيد الكشوفات.' },
          { en: 'Record vitals, notes, and printable prescriptions.', fr: 'Saisissez constantes, notes et ordonnances.', ar: 'دوّن المؤشرات والوصفات القابلة للطباعة.' },
          { en: 'Keep clinical data redacted from external AI.', fr: 'Les données médicales restent protégées.', ar: 'تبقى البيانات الطبية محمية ومحجوبة.' },
        ],
      },
      {
        label: { en: 'Membership-based', fr: 'Abonnements', ar: 'اشتراكات' },
        value: { en: 'Memberships', fr: 'Par abonnement', ar: 'قائم على الاشتراكات' },
        description: {
          en: 'Gyms, fitness studios, dojos, pools, private clubs, associations, and member hubs with QR/NFC check-in and renewals.',
          fr: 'Salles de sport, studios, dojos, piscines, clubs privés, associations et cercles : accès QR/NFC et renouvellements.',
          ar: 'نوادي رياضية وستوديوهات ومسابح وجمعيات وأندية خاصة مع دخول QR/NFC وتجديد الاشتراكات.',
        },
        steps: [
          { en: 'Create monthly plans or prepaid session packs.', fr: 'Créez abonnements mensuels ou carnets de séances.', ar: 'أنشئ خططاً شهرية أو باقات حصص.' },
          { en: 'Scan member QR or NFC cards at the desk.', fr: 'Scannez les passes QR ou NFC à l’entrée.', ar: 'امسح بطاقات QR أو NFC عند الاستقبال.' },
          { en: 'Track renewals and overdue reminders cleanly.', fr: 'Suivez renouvellements et rappels d’échéance.', ar: 'تابع التجديدات وتذكيرات الدفع.' },
        ],
      },
      {
        label: { en: 'Repair & Service', fr: 'Réparation', ar: 'صيانة وإصلاح' },
        value: { en: 'Work orders', fr: 'Ordres de service', ar: 'أوامر صيانة' },
        description: {
          en: 'Auto garages, bodywork shops, tire centers, phone/PC repair, HVAC, appliance repair, and fleets with intake and diagnostics.',
          fr: 'Garages, carrosseries, pneus, réparation téléphones/PC, climatisation, électroménager et flottes : réception et diagnostics.',
          ar: 'ورشات سيارات وهياكل وإطارات وإصلاح هواتف وحواسيب وتكييف وأجهزة مع الفحص والتشخيص.',
        },
        steps: [
          { en: 'Log asset ID, condition, and initial intake.', fr: 'Enregistrez bien, état d’entrée et référence.', ar: 'سجل بيانات الجهاز أو المركبة وحالة الاستلام.' },
          { en: 'Attach parts, labor lines, and technician notes.', fr: 'Ajoutez pièces, main-d’œuvre et diagnostic.', ar: 'أضف القطع وأجرة العمل وملاحظات الفحص.' },
          { en: 'Convert completed orders straight into invoices.', fr: 'Transformez l’ordre clôturé en facture directe.', ar: 'حوّل أمر الصيانة المكتمل إلى فاتورة.' },
        ],
      },
      {
        label: { en: 'Trade & B2B', fr: 'Négoce & B2B', ar: 'تجارة وجملة' },
        value: { en: 'Distribution', fr: 'Distribution & Gros', ar: 'توزيع ومستودعات' },
        description: {
          en: 'Wholesalers, distributors, importers, hardware suppliers, spare-parts depots, and food brokers with quotes and multi-depot stock.',
          fr: 'Grossistes, distributeurs, importateurs, quincailleries, pièces détachées et fournisseurs B2B : devis, BL et multi-dépôts.',
          ar: 'تجار جملة وموزعون ومستوردون وعتاد وقطع غيار مع عروض أسعار وسندات تسليم ومستودعات متعددة.',
        },
        steps: [
          { en: 'Issue quotes and convert them into delivery slips.', fr: 'Émettez vos devis puis vos bons de livraison.', ar: 'أصدر العروض وحوّلها إلى سندات تسليم.' },
          { en: 'Track supplier purchase orders and balances.', fr: 'Suivez commandes fournisseurs et encours.', ar: 'تابع طلبيات الموردين والأرصدة.' },
          { en: 'Sync stock quantities across every warehouse.', fr: 'Synchronisez vos quantités sur chaque dépôt.', ar: 'زامن الكميات في جميع المستودعات.' },
        ],
      },
      {
        label: { en: 'Site Projects', fr: 'Chantiers', ar: 'مشاريع ميدانية' },
        value: { en: 'Field execution', fr: 'Travaux & Suivi', ar: 'أشغال ومواقع' },
        description: {
          en: 'Construction firms, electricians, plumbers, painters, solar installers, and civil engineering teams with phases and BOQ quotes.',
          fr: 'BTP, électricité, plomberie, peinture, énergie solaire et génie civil : avancement, devis quantitatifs et réceptions.',
          ar: 'مقاولات وكهرباء وسباكة وطلاء وطاقة شمسية وأشغال عمومية مع المراحل وجداول الكميات والاستلام.',
        },
        steps: [
          { en: 'Structure each project by phase, lot, and budget.', fr: 'Structurez chaque chantier par lot et budget.', ar: 'نظّم كل مشروع حسب المراحل والميزانية.' },
          { en: 'Log progress statements and site expenses.', fr: 'Suivez attachements, situations et dépenses.', ar: 'سجل نسب الإنجاز ومصاريف الورشة.' },
          { en: 'Archive guarantees and handover documents.', fr: 'Archivez cautions et PV de réception.', ar: 'أرشف الضمانات ومحاضر الاستلام.' },
        ],
      },
      {
        label: { en: 'Cohort-based', fr: 'Par groupes', ar: 'أفواج وتدريب' },
        value: { en: 'Training & Classes', fr: 'Formation & Cours', ar: 'تكوين وأفواج' },
        description: {
          en: 'Schools, language academies, tutoring centers, bootcamps, driving schools, and music institutes with groups and tuition.',
          fr: 'Écoles, langues, soutien scolaire, bootcamps, auto-écoles et instituts : groupes, présences et scolarité.',
          ar: 'مدارس ومعاهد لغات ودعم مدرسي ودورات وتكوين وسياقة وموسيقى مع الأفواج والحضور والأقساط.',
        },
        steps: [
          { en: 'Create cohorts, rooms, and teacher timetables.', fr: 'Planifiez groupes, salles et enseignants.', ar: 'أنشئ الأفواج والقاعات وجداول الأساتذة.' },
          { en: 'Enroll students and track tuition installments.', fr: 'Inscrivez les élèves et suivez les paiements.', ar: 'سجل الطلبة وتابع الأقساط الشهرية.' },
          { en: 'Mark attendance and notify guardians quickly.', fr: 'Notez les présences et prévenez les parents.', ar: 'سجل الحضور وأبلغ الأولياء بسرعة.' },
        ],
      },
      {
        label: { en: 'Case-based', fr: 'Par dossiers', ar: 'ملفات مهنية' },
        value: { en: 'Advisory & Files', fr: 'Cabinet & Conseil', ar: 'استشارات وملفات' },
        description: {
          en: 'Law firms, notaries, accountants, auditors, tax advisors, and compliance offices with structured dossiers, hearings, and retainers.',
          fr: 'Avocats, notaires, comptables, auditeurs, fiscalistes et bureaux d’étude : dossiers, audiences, délais et honoraires.',
          ar: 'محامون وموثقون ومحاسبون ومدققون ومستشارون مع الملفات والجلسات والآجال والأتعاب.',
        },
        steps: [
          { en: 'Open structured dossiers linked to each client.', fr: 'Ouvrez des dossiers classés par client.', ar: 'افتح ملفات منظمة مرتبطة بكل موكل.' },
          { en: 'Track court dates, deadlines, and documents.', fr: 'Suivez audiences, délais et pièces jointes.', ar: 'تابع مواعيد الجلسات والآجال والوثائق.' },
          { en: 'Bill retainers cleanly with privacy redaction.', fr: 'Facturez les honoraires en toute confidentialité.', ar: 'فوتر الأتعاب مع حماية كاملة للسرية.' },
        ],
      },
      {
        label: { en: 'Portfolio & Leases', fr: 'Biens & Baux', ar: 'أصول وعقود' },
        value: { en: 'Property mgmt', fr: 'Gestion d’actifs', ar: 'إدارة أملاك' },
        description: {
          en: 'Real estate agencies, property developers, syndics, landlords, commercial brokers, and facility managers with listings and leases.',
          fr: 'Agences immobilières, promoteurs, syndics, bailleurs et gestionnaires : biens, mandats, visites et suivi des baux.',
          ar: 'وكالات عقارية ومطورون ومسيرو أملاك ووسطاء مع العروض والتفويضات والزيارات وعقود الإيجار.',
        },
        steps: [
          { en: 'Catalog properties with status and mandate terms.', fr: 'Classez vos biens avec statut et mandat.', ar: 'صنّف العقارات حسب الحالة ونوع التفويض.' },
          { en: 'Match buyer or tenant inquiries to listings.', fr: 'Associez demandes clients et visites.', ar: 'اربط طلبات الشراء والإيجار بالعروض.' },
          { en: 'Track signed leases and recurring rent cycles.', fr: 'Suivez baux signés et échéances de loyers.', ar: 'تابع العقود الموقعة ومواعيد الإيجارات.' },
        ],
      },
      {
        label: { en: 'Delivery & Dispatch', fr: 'Expédition', ar: 'توصيل وشحن' },
        value: { en: 'Routes & COD', fr: 'Tournées & Colis', ar: 'مسارات وطرود' },
        description: {
          en: 'Couriers, e-commerce fulfillment, freight carriers, cold-chain delivery, shuttles, and moving firms with manifests and COD.',
          fr: 'Messageries, fulfillment e-commerce, transporteurs, froid, navettes et déménagement : suivi colis, tournées et COD.',
          ar: 'شركات توصيل ومتاجر إلكترونية ونقل وشحن وتبريد مع تتبع الطرود والمسارات والدفع عند الاستلام.',
        },
        steps: [
          { en: 'Register parcels with labels and destination zone.', fr: 'Enregistrez colis, étiquettes et zones.', ar: 'سجل الطرود والملصقات ومناطق التوزيع.' },
          { en: 'Assign manifests and run sheets to drivers.', fr: 'Affectez manifestes et tournées aux livreurs.', ar: 'أسند قوائم التوصيل والمسارات للسائقين.' },
          { en: 'Reconcile cash-on-delivery totals per shift.', fr: 'Réconciliez les encaissements COD par tournée.', ar: 'سوّي مبالغ الدفع عند الاستلام لكل جولة.' },
        ],
      },
      {
        label: { en: 'Production', fr: 'Production', ar: 'إنتاج وتصنيع' },
        value: { en: 'Manufacturing', fr: 'Fabrication & Lots', ar: 'تصنيع ودفعات' },
        description: {
          en: 'Factories, furniture & metal workshops, textile ateliers, food processing, printing presses, and packaging units with BOM and QC.',
          fr: 'Usines, menuiserie, métallerie, textile, agroalimentaire, imprimeries et emballage : nomenclatures, lots et contrôle qualité.',
          ar: 'مصانع ونجارة وحدادة ونسيج وصناعات غذائية ومطابع وتغليف مع مكونات الإنتاج وضبط الجودة.',
        },
        steps: [
          { en: 'Define raw materials and product BOM recipes.', fr: 'Définissez matières premières et nomenclatures.', ar: 'حدد المواد الأولية ومكونات التصنيع.' },
          { en: 'Launch batches and deduct inputs automatically.', fr: 'Lancez vos lots avec déduction de stock.', ar: 'أطلق دفعات الإنتاج بخصم تلقائي للمواد.' },
          { en: 'Validate quality checklists before dispatch.', fr: 'Validez les contrôles qualité avant sortie.', ar: 'اعتمد فحص الجودة قبل الشحن.' },
        ],
      },
      {
        label: { en: 'Booking & Assets', fr: 'Location d’actifs', ar: 'تأجير وحجز' },
        value: { en: 'Time-slot rentals', fr: 'Créneaux & Biens', ar: 'حجز حسب المدة' },
        description: {
          en: 'Car & equipment rentals, event venues, coworking spaces, studios, vacation stays, and AV gear with calendars and deposits.',
          fr: 'Location auto/matériel, salles d’événements, coworking, studios, hébergements et audiovisuel : créneaux et cautions.',
          ar: 'تأجير سيارات ومعدات وقاعات مناسبات ومساحات عمل واستوديوهات وإقامات مع التوقيت والضمانات.',
        },
        steps: [
          { en: 'List spaces or equipment with hourly/daily rates.', fr: 'Configurez salles ou biens à l’heure ou au jour.', ar: 'أضف القاعات أو المعدات بتسعيرة مرنة.' },
          { en: 'Block conflicts automatically on the live calendar.', fr: 'Évitez tout doublon sur le calendrier direct.', ar: 'امنع تعارض الحجوزات تلقائياً في التقويم.' },
          { en: 'Track deposits, check-outs, and returns.', fr: 'Suivez cautions, retraits et retours.', ar: 'تابع الضمانات والتسليم والاسترجاع.' },
        ],
      },
      {
        label: { en: 'Project-based', fr: 'Par projets', ar: 'قائم على المشاريع' },
        value: { en: 'Milestones & Clients', fr: 'Jalons & Missions', ar: 'مراحل ومشاريع' },
        description: {
          en: 'Creative & marketing agencies, IT integrators, consulting teams, event planners, interior designers, and PR studios.',
          fr: 'Agences créatives/marketing, intégrateurs IT, cabinets conseil, événementiel, architecture d’intérieur et communication.',
          ar: 'وكالات إبداعية وتسويق وتقنية واستشارات وتنظيم فعاليات وتصميم داخلي مع مراحل التسليم والعملاء.',
        },
        steps: [
          { en: 'Break client scopes into milestones and tasks.', fr: 'Découpez chaque mission en jalons et tâches.', ar: 'قسّم نطاق العمل إلى مراحل ومهام واضحة.' },
          { en: 'Share progress and collect staged approvals.', fr: 'Suivez l’avancement et validez chaque étape.', ar: 'تابع التقدم واعتمد كل مرحلة تباعاً.' },
          { en: 'Invoice milestones and track retainer margins.', fr: 'Facturez par jalon et suivez la rentabilité.', ar: 'فوتر كل مرحلة وتابع ربحية العقد.' },
        ],
      },
      {
        label: { en: 'Time-based', fr: 'Au temps passé', ar: 'بالساعة والعمل الحر' },
        value: { en: 'Independent work', fr: 'Travail indépendant', ar: 'عمل مستقل' },
        description: {
          en: 'Designers, developers, writers, photographers, translators, coaches, and solo advisors with timer tracking and 1-click billing.',
          fr: 'Designers, développeurs, rédacteurs, photographes, traducteurs, coachs et indépendants : chronomètre et facture en 1 clic.',
          ar: 'مصممون ومطورون وكتاب ومصورون ومترجمون ومدربون ومستقلون مع مؤقت عمل وفوترة سريعة.',
        },
        steps: [
          { en: 'Track billable hours from the floating timer.', fr: 'Chronométrez vos heures facturables en direct.', ar: 'سجل ساعات العمل مباشرة بالمؤقت العائم.' },
          { en: 'Organize client briefs and deliverables simply.', fr: 'Centralisez briefs clients et livrables.', ar: 'اجمع تفاصيل العملاء والمخرجات في مكان واحد.' },
          { en: 'Turn tracked work into clean invoices fast.', fr: 'Convertissez vos heures en facture en 1 clic.', ar: 'حوّل ساعاتك المسجلة إلى فاتورة فوراً.' },
        ],
      },
      {
        label: { en: 'Field & Harvest', fr: 'Exploitation', ar: 'إنتاج فلاحي' },
        value: { en: 'Land & Livestock', fr: 'Parcelles & Cycles', ar: 'أراضٍ ومواسم' },
        description: {
          en: 'Farms, greenhouses, orchards, dairy & livestock operations, poultry, olive mills, beekeeping, and agri-cooperatives.',
          fr: 'Fermes, serres, vergers, élevage, aviculture, huileries, apiculture et coopératives agricoles : parcelles, récoltes et cheptel.',
          ar: 'مزارع وبيوت بلاستيكية وبساتين وتربية مواشي ودواجن ومعاصر زيتون ونحل وتعاونيات فلاحية.',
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
    dotColor: '#FFFFFF',
  },
  {
    id: 'growth',
    label: { en: 'Growth', fr: 'Croissance', ar: 'النمو' },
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
    dotColor: '#FFFFFF',
  },
  {
    id: 'docs',
    label: { en: 'Documentation', fr: 'Documentation', ar: 'التوثيق' },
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
        label: { en: 'Categories', fr: 'Catégories', ar: 'التصنيفات' },
        value: { en: '16 models', fr: '16 modèles', ar: '16 نموذجاً' },
        description: {
          en: 'Your category sets the operating model — Atrium adapts menus, screens, forms, units, and workflows automatically from day one.',
          fr: 'Votre catégorie définit votre modèle : Atrium adapte menus, écrans, fiches, unités et flux automatiquement dès le départ.',
          ar: 'يحدد التصنيف نموذج عملك، فيكيّف أتريوم القوائم والشاشات والنماذج والوحدات تلقائياً من اليوم الأول.',
        },
        steps: [
          { en: 'Choose the closest operating model (e.g. Retail, Memberships, Projects).', fr: 'Choisissez le modèle proche (Vente, Abonnements, Projets…).', ar: 'اختر النموذج الأقرب لنشاطك (بيع، اشتراكات، مشاريع…).' },
          { en: 'Dedicated screens and terminology load automatically for your trade.', fr: 'Les écrans et termes dédiés s’activent automatiquement.', ar: 'تُفعّل الشاشات والمصطلحات المخصصة لنشاطك تلقائياً.' },
          { en: 'Turn on extra modules anytime as your business expands.', fr: 'Activez d’autres modules selon l’évolution de votre activité.', ar: 'فعّل وحدات إضافية متى توسع نشاطك.' },
        ],
      },
      {
        label: { en: 'Business & Branches', fr: 'Entreprise & Sites', ar: 'الشركة والفروع' },
        value: { en: 'Multi-branch', fr: 'Multi-sites', ar: 'متعدد الفروع' },
        description: {
          en: 'Run one headquarters or multiple locations under one account with separate stock, numbering, staff access, and combined views.',
          fr: 'Gérez un siège ou plusieurs agences sous un seul compte : stocks, numérotations, droits d’équipe et vue consolidée.',
          ar: 'أدر مقراً رئيسياً أو عدة فروع ضمن حساب واحد مع فصل المخزون والترقيم والصلاحيات وعرض موحد.',
        },
        steps: [
          { en: 'Configure your business profile and create branches in Settings.', fr: 'Réglez votre entreprise et ajoutez vos agences dans Réglages.', ar: 'اضبط بيانات شركتك وأضف الفروع من الإعدادات.' },
          { en: 'Assign teammates, inventory, and invoice sequences per site.', fr: 'Affectez équipes, stocks et numérotations à chaque site.', ar: 'خصص الموظفين والمخزون وترقيم الفواتير لكل فرع.' },
          { en: 'Switch Workspace between one branch or all locations live.', fr: 'Basculez Workspace entre une agence ou tout le réseau.', ar: 'بدّل مساحة العمل بين فرع واحد أو جميع الفروع.' },
        ],
      },
      {
        label: { en: 'Daily workflow', fr: 'Mode d’emploi', ar: 'العمل اليومي' },
        value: { en: 'Home & Tasks', fr: 'Accueil & Tâches', ar: 'الرئيسية والمهام' },
        description: {
          en: 'Start each day in Home or Workspace, dispatch Tasks by owner and priority, and run recurring team Routines.',
          fr: 'Démarrez depuis Accueil ou Workspace, assignez les Tâches par priorité et pilotez vos Routines récurrentes.',
          ar: 'ابدأ يومك من الرئيسية أو مساحة العمل ووزع المهام حسب الأولوية وأدر الروتين اليومي.',
        },
        steps: [
          { en: 'Review live KPIs, alerts, and due items in Workspace.', fr: 'Vérifiez indicateurs, alertes et échéances dans Workspace.', ar: 'راجع المؤشرات والتنبيهات والمواعيد في مساحة العمل.' },
          { en: 'Switch Tasks between My Day and All to assign shifts.', fr: 'Basculez Tâches entre Ma journée et Tout.', ar: 'بدّل بين يومي والكل لتوزيع المهام على الفريق.' },
          { en: 'Schedule opening, closing, and weekly checks in Routines.', fr: 'Planifiez ouvertures et contrôles dans Routines.', ar: 'جدول مهام الفتح والإغلاق والمراجعة في الروتين.' },
        ],
      },
      {
        label: { en: 'Import & Data', fr: 'Import & Données', ar: 'الاستيراد والبيانات' },
        value: { en: 'CSV & Files', fr: 'CSV & Exports', ar: 'CSV وتصدير' },
        description: {
          en: 'Bring existing lists via CSV import where supported, attach PDF/Excel/CSV files to records, and export anytime.',
          fr: 'Importez vos listes en CSV là où disponible, joignez vos fichiers PDF/Excel/CSV et exportez vos données à tout moment.',
          ar: 'استورد قوائمك عبر CSV وأرفق ملفات PDF أو Excel وصدّر تقاريرك متى شئت.',
        },
        steps: [
          { en: 'Import member lists directly from CSV inside Membership.', fr: 'Importez vos adhérents en CSV depuis le module Abonnements.', ar: 'استورد قوائم الأعضاء عبر CSV من وحدة الاشتراكات.' },
          { en: 'Attach PDF, Excel, CSV, or image files on any record.', fr: 'Ajoutez pièces PDF, Excel, CSV ou images sur vos fiches.', ar: 'أرفق ملفات PDF وExcel وCSV والصور على أي سجل.' },
          { en: 'Export clean CSV tables or printable reports per branch.', fr: 'Exportez tableaux CSV et rapports imprimables par agence.', ar: 'صدّر جداول CSV وتقارير للطباعة لكل فرع.' },
        ],
      },
      {
        label: { en: 'Print & QR', fr: 'Impression & QR', ar: 'الطباعة وQR' },
        value: { en: 'A4 & Thermal', fr: 'A4 & Tickets', ar: 'A4 وحراري' },
        description: {
          en: 'Issue clean A4 invoices and thermal receipts, print warehouse barcode labels, and verify clients with QR passes.',
          fr: 'Émettez factures A4 et tickets thermiques, imprimez des étiquettes codes-barres et vérifiez vos clients par QR.',
          ar: 'أصدر فواتير A4 وإيصالات حرارية واطبع الباركود وتحقق من العملاء عبر QR.',
        },
        steps: [
          { en: 'Generate A4 statements or thermal receipts from checkout.', fr: 'Générez factures A4 ou tickets depuis la caisse.', ar: 'أصدر فواتير A4 أو إيصالات مباشرة من نقطة البيع.' },
          { en: 'Print SKU barcode labels straight from the WMS module.', fr: 'Imprimez vos codes-barres depuis le module Stock (WMS).', ar: 'اطبع ملصقات الباركود مباشرة من شاشة المستودع.' },
          { en: 'Scan QR or NFC passes with the camera to verify records.', fr: 'Scannez les passes QR/NFC à la caméra pour vérifier.', ar: 'امسح بطاقات QR أو NFC بالكاميرا للتحقق الفوري.' },
        ],
      },
      {
        label: { en: 'Offline & Sync', fr: 'Hors ligne', ar: 'العمل بلا نت' },
        value: { en: 'Auto-sync', fr: 'Sync auto', ar: 'مزامنة تلقائية' },
        description: {
          en: 'Keep registering sales, tasks, and updates during internet outages — queued actions sync cleanly once back online.',
          fr: 'Continuez ventes, tâches et suivis pendant les coupures : vos actions en attente se synchronisent dès le retour réseau.',
          ar: 'واصل المبيعات والمهام أثناء انقطاع الإنترنت وتُزامن العمليات تلقائياً فور عودة الاتصال.',
        },
        steps: [
          { en: 'Work normally in your browser even when the signal drops.', fr: 'Travaillez normalement même si la connexion coupe.', ar: 'اعمل بشكل طبيعي حتى عند انقطاع الشبكة.' },
          { en: 'New actions are safely queued on your device locally.', fr: 'Les opérations sont conservées localement en attente.', ar: 'تُحفظ العمليات الجديدة محلياً على جهازك بأمان.' },
          { en: 'Reconnect to push and reconcile queued updates automatically.', fr: 'Reconnectez-vous pour synchroniser automatiquement.', ar: 'أعد الاتصال ليتم رفع التحديثات ومطابقتها تلقائياً.' },
        ],
      },
      {
        label: { en: 'Accounting', fr: 'Compta SCF', ar: 'المحاسبة والتقارير' },
        value: { en: 'SCF Ledger', fr: 'Journaux SCF', ar: 'دفاتر SCF' },
        description: {
          en: 'Track operations in built-in SCF journals and the general ledger, add manual entries, and lock closed periods.',
          fr: 'Suivez vos opérations dans les journaux SCF et le grand livre, saisissez des écritures et clôturez vos périodes.',
          ar: 'تابع العمليات في يوميات SCF ودفتر الأستاذ وأضف القيود اليدوية وأقفل الفترات.',
        },
        steps: [
          { en: 'Daily operations post automatically into SCF journals.', fr: 'Vos opérations alimentent automatiquement les journaux SCF.', ar: 'تُسجل العمليات اليومية تلقائياً في يوميات SCF.' },
          { en: 'Filter the general ledger by date range, account, or site.', fr: 'Filtrez le grand livre par période, compte ou agence.', ar: 'صفّ دفتر الأستاذ حسب الفترة أو الحساب أو الفرع.' },
          { en: 'Close periods and export CSV or printable statements.', fr: 'Clôturez la période et exportez CSV ou états imprimables.', ar: 'أقفل الفترة وصدّر تقارير CSV أو نسخاً للطباعة.' },
        ],
      },
      {
        label: { en: 'Security & Access', fr: 'Sécurité & Accès', ar: 'الأمان والصلاحيات' },
        value: { en: 'RBAC · 2FA', fr: 'RBAC · 2FA', ar: 'أدوار و2FA' },
        description: {
          en: 'Control every screen with role-based permissions, read-only auditor mode, encrypted owner 2FA, and optional PIN lock.',
          fr: 'Contrôlez chaque écran par rôle, mode auditeur en lecture seule, 2FA propriétaire chiffrée et code PIN optionnel.',
          ar: 'تحكم بكل شاشة عبر الصلاحيات ووضع المدقق والتحقق الثنائي المشفر وقفل PIN.',
        },
        steps: [
          { en: 'Invite staff and assign screen rights in Roles & Access.', fr: 'Invitez vos équipes et réglez les droits par rôle.', ar: 'ادعُ الموظفين واضبط الصلاحيات من الأدوار.' },
          { en: 'Turn on TOTP 2FA and optional PIN lock in Security.', fr: 'Activez la 2FA TOTP et le verrouillage PIN dans Sécurité.', ar: 'فعّل التحقق الثنائي وقفل PIN من إعدادات الأمان.' },
          { en: 'Revoke sessions, devices, or API keys in one click.', fr: 'Révoquez sessions, appareils ou clés API en un clic.', ar: 'أوقف أي جلسة أو جهاز أو مفتاح وصول بنقرة واحدة.' },
        ],
      },
      {
        label: { en: 'AI & Messaging', fr: 'IA & Messages', ar: 'الذكاء والرسائل' },
        value: { en: 'MCP · WhatsApp', fr: 'MCP · WhatsApp', ar: 'MCP وواتساب' },
        description: {
          en: 'Automate WhatsApp or Brevo email reminders with quiet hours and link Claude, ChatGPT, or Cursor via scoped MCP keys.',
          fr: 'Automatisez vos rappels WhatsApp ou Brevo avec heures calmes et connectez Claude, ChatGPT ou Cursor via clés MCP.',
          ar: 'فعّل تذكيرات واتساب وبريد Brevo بساعات هدوء واربط Claude وCursor بمفاتيح MCP.',
        },
        steps: [
          { en: 'Set WhatsApp or Brevo templates and quiet hours.', fr: 'Configurez modèles WhatsApp ou Brevo et heures calmes.', ar: 'جهز قوالب واتساب أو البريد وساعات الهدوء.' },
          { en: 'Generate a scoped, revocable key in AI Agents (MCP).', fr: 'Créez une clé limitée et révocable dans Agents IA (MCP).', ar: 'أنشئ مفتاحاً مقيداً وقابلاً للإيقاف في وكلاء MCP.' },
          { en: 'Review AI activity logs and keep sensitive data redacted.', fr: 'Contrôlez le journal IA : données sensibles masquées.', ar: 'راجع سجل الوكلاء مع حجب البيانات الحساسة.' },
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
    dotColor: '#FFFFFF',
  },
];

export interface AuthValueDockProps {
  language: SupportedLanguage;
  enabled?: boolean;
  primaryCtaLabel?: string;
  primaryCtaSound?: 'action' | 'none';
  onPrimaryCta?: () => void;
  children: React.ReactNode;
}

export const AuthValueDock: React.FC<AuthValueDockProps> = ({
  language,
  enabled = true,
  primaryCtaLabel,
  primaryCtaSound = 'none',
  onPrimaryCta,
  children,
}) => {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';
  const bodyFont = isAr ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)';

  const [isDockRevealed, setIsDockRevealed] = useState(false);
  const [isNearTrigger, setIsNearTrigger] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [waveActive, setWaveActive] = useState(false);
  const [waveIndex, setWaveIndex] = useState(-1);
  const [activeChapter, setActiveChapter] = useState<ChapterId | null>(null);
  const [renderedChapterId, setRenderedChapterId] = useState<ChapterId>('teamwork');
  const [isSwitching, setIsSwitching] = useState(false);
  const [chapterSwitchSeq, setChapterSwitchSeq] = useState(0);
  const [openColumnIdx, setOpenColumnIdx] = useState(0);
  const [colStepsOpen, setColStepsOpen] = useState(false);
  const [switchDir, setSwitchDir] = useState<1 | -1>(1);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const colBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dockNavRef = useRef<HTMLElement | null>(null);
  const revealTriggerRef = useRef<HTMLButtonElement | null>(null);
  const revealCursorRef = useRef<{ x: number; y: number } | null>(null);
  const activeChapterRef = useRef<ChapterId | null>(null);
  activeChapterRef.current = activeChapter;

  useEffect(() => {
    if (!enabled || isDockRevealed) {
      setIsNearTrigger(false);
      return;
    }
    const pointDistanceToRect = (x: number, y: number, rect: DOMRect) => {
      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      return Math.hypot(dx, dy);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const triggerEl = revealTriggerRef.current;
      if (!triggerEl) return;
      const dist = pointDistanceToRect(e.clientX, e.clientY, triggerEl.getBoundingClientRect());
      if (dist <= 96) {
        setIsNearTrigger(true);
      } else if (dist > 120) {
        setIsNearTrigger(false);
      }
    };
    const onPointerLeaveWindow = () => {
      setIsNearTrigger(false);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeaveWindow);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeaveWindow);
    };
  }, [enabled, isDockRevealed]);

  const stopWave = useCallback(() => {
    setWaveActive(false);
    setWaveIndex(-1);
    revealCursorRef.current = null;
  }, []);

  const revealDock = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    setIsNearTrigger(false);
    if (e && (e.clientX !== 0 || e.clientY !== 0)) {
      revealCursorRef.current = { x: e.clientX, y: e.clientY };
    } else {
      revealCursorRef.current = null;
    }
    setIsDockRevealed(true);
    setWaveIndex(-1);
    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.getAttribute('data-atr-motion') === 'off');
    setWaveActive(!prefersReduced);
  }, []);

  const hideDock = useCallback((returnFocus = false) => {
    setActiveChapter(null);
    setIsSwitching(false);
    setIsDockRevealed(false);
    setIsNearTrigger(false);
    setWaveActive(false);
    setWaveIndex(-1);
    revealCursorRef.current = null;
    if (returnFocus) {
      window.setTimeout(() => {
        revealTriggerRef.current?.focus();
      }, 40);
    }
  }, []);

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
      setIsDockRevealed(false);
      setWaveActive(false);
      setWaveIndex(-1);
      revealCursorRef.current = null;
      return;
    }
    if (activeChapter === null && !isDockRevealed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (activeChapter !== null) {
          closeSheet(true);
        } else if (isDockRevealed) {
          hideDock(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, activeChapter, isDockRevealed, closeSheet, hideDock]);

  useEffect(() => {
    if (!enabled || !isDockRevealed || !waveActive || activeChapter !== null) {
      if (waveIndex !== -1) setWaveIndex(-1);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.getAttribute('data-atr-motion') === 'off');
    if (prefersReduced) {
      setWaveActive(false);
      setWaveIndex(-1);
      return;
    }

    const totalTiles = CHAPTERS.length + 1;
    let timerId: number | null = null;
    let cancelled = false;

    const scheduleStep = (idx: number, delay: number) => {
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        if (idx < totalTiles) {
          setWaveIndex(idx);
          scheduleStep(idx + 1, 190);
        } else {
          setWaveIndex(-1);
          scheduleStep(0, 1150);
        }
      }, delay);
    };

    scheduleStep(0, 460);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [enabled, isDockRevealed, waveActive, activeChapter]);

  useEffect(() => {
    if (!enabled || !activeChapter) return;
    const idx = CHAPTERS.findIndex((c) => c.id === activeChapter);
    if (idx < 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.getAttribute('data-atr-motion') === 'off');
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';
    const raf = window.requestAnimationFrame(() => {
      tabRefs.current[idx]?.scrollIntoView({ behavior, inline: 'nearest', block: 'nearest' });
    });
    const timer = window.setTimeout(() => {
      tabRefs.current[idx]?.scrollIntoView({ behavior, inline: 'nearest', block: 'nearest' });
    }, 260);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [enabled, activeChapter]);

  const renderedChapter = useMemo(
    () => CHAPTERS.find((c) => c.id === renderedChapterId) || CHAPTERS[0],
    [renderedChapterId]
  );

  if (!enabled) {
    return <div className="relative flex-1 min-h-0 flex flex-col">{children}</div>;
  }

  const isSheetOpen = activeChapter !== null;
  const chapterAnimDir = (isAr ? -switchDir : switchDir) >= 0 ? 'next' : 'prev';
  const activeRow = renderedChapter.exampleRows[openColumnIdx] || renderedChapter.exampleRows[0];

  const openChapter = (id: ChapterId) => {
    setIsNearTrigger(false);
    stopWave();
    if (!isDockRevealed) {
      setIsDockRevealed(true);
    }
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

  const handleDockPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!waveActive) return;
    const origin = revealCursorRef.current;
    if (!origin) {
      stopWave();
      return;
    }
    if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) {
      stopWave();
    }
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

  const handleDockWheel = (e: React.WheelEvent<HTMLElement>) => {
    const el = dockNavRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += isAr ? -e.deltaY : e.deltaY;
    }
  };

  return (
    <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-transparent">
      {/* Locked Auth Stage (full viewport height behind floating dock; expands cleanly when dock is hidden) */}
      <div
        aria-hidden={isSheetOpen ? 'true' : undefined}
        data-dock-revealed={isDockRevealed ? 'true' : 'false'}
        className="atrium-dock-stage relative z-10 flex-1 min-h-0 w-full flex flex-col overflow-hidden"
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
        data-no-edge-nav="true"
        data-sound="none"
        className="atrium-dock-sheet-shell absolute inset-x-2.5 sm:inset-x-4 bottom-[100px] sm:bottom-[118px] z-[42] h-[430px] sm:h-[388px] max-h-[calc(100%-118px)] sm:max-h-[calc(100%-136px)] flex flex-col"
      >
        <div
          style={{
            backgroundColor: renderedChapter.bg,
            color: renderedChapter.ink,
            borderColor: renderedChapter.hairline,
          }}
          data-dark={renderedChapter.isDark ? 'true' : 'false'}
          className="atrium-dock-sheet-card flex-1 min-h-0 rounded-[var(--r-panel,24px)] border overflow-y-auto sm:overflow-hidden flex flex-col"
        >
          <div className="atrium-dock-sheet-body flex-1 min-h-0 w-full flex flex-col">
            <div
              key={isSwitching ? `${renderedChapter.id}-${chapterSwitchSeq}` : renderedChapter.id}
              data-dir={isSwitching ? chapterAnimDir : undefined}
              className={`${
                isSwitching ? 'atrium-chapter-enter ' : ''
              }flex-1 min-h-0 w-full px-5 pt-5 pb-5 sm:px-7 sm:pt-6 sm:pb-6 flex flex-col justify-between gap-4`}
            >
              {/* Single top header row: active column title (left), primary CTA + X (right) */}
              <div className="flex items-center justify-between gap-x-4 gap-y-2 shrink-0 min-h-[40px]">
                <h2
                  key={`${renderedChapter.id}-hdr-${openColumnIdx}`}
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.028em',
                  }}
                  className="atrium-sheet-col-title text-[clamp(24px,2.45vw,32px)] leading-[1.08] font-bold min-w-0 truncate"
                >
                  {activeRow.label[language]}
                </h2>

                <div className="flex items-center gap-2 shrink-0">
                  {primaryCtaLabel && onPrimaryCta && (
                    <button
                      type="button"
                      data-sound={primaryCtaSound}
                      tabIndex={isSheetOpen ? 0 : -1}
                      onClick={() => {
                        closeSheet(false);
                        onPrimaryCta();
                      }}
                      style={{
                        backgroundColor: renderedChapter.ctaBg,
                        color: renderedChapter.ctaInk,
                        fontFamily: bodyFont,
                        letterSpacing: isAr ? 0 : '-0.005em',
                      }}
                      className="group h-[40px] px-5 rounded-[var(--r-ctl,12px)] border-0 text-[15px] leading-none font-semibold whitespace-nowrap inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-[opacity,background-color,box-shadow] duration-150 hover:opacity-90 active:opacity-80"
                    >
                      <span>{primaryCtaLabel}</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    tabIndex={isSheetOpen ? 0 : -1}
                    aria-label={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
                    title={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
                    onClick={() => closeSheet(true)}
                    style={{
                      color: renderedChapter.ink,
                      fontFamily: bodyFont,
                    }}
                    className={`w-[40px] h-[40px] rounded-[var(--r-ctl,12px)] border-0 inline-flex items-center justify-center shrink-0 cursor-pointer transition-[background-color,opacity,box-shadow] duration-150 ${
                      renderedChapter.isDark
                        ? 'bg-white/[0.10] hover:bg-white/[0.16] active:bg-white/[0.22]'
                        : 'bg-black/[0.05] hover:bg-black/[0.09] active:bg-black/[0.13]'
                    }`}
                  >
                    <X size={18} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Full-width expanding accordion (column title lives in header when open, on spine when collapsed) */}
              <div className="flex-1 min-h-0 flex items-stretch">
                <div
                  className={`${
                    renderedChapter.exampleRows.length > 10
                      ? 'cols cols-16'
                      : renderedChapter.exampleRows.length > 3
                      ? 'cols cols-8'
                      : 'cols'
                  } w-full`}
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
                        <div className="sub-body">
                          <div className="sub-top">
                            <strong className="sub-value">{row.value[language]}</strong>
                            <div className="sub-fold sub-fold-desc" aria-hidden={isStepsVisible}>
                              <div className="sub-fold-inner">
                                <p className="sub-desc">{row.description[language]}</p>
                              </div>
                            </div>
                            <div className="sub-fold sub-fold-steps" aria-hidden={!isStepsVisible}>
                              <div className="sub-fold-inner">
                                <ol className="sub-steps">
                                  {row.steps.map((step, sIdx) => (
                                    <li key={sIdx}>{step[language]}</li>
                                  ))}
                                </ol>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            tabIndex={isSheetOpen && isColOpen ? 0 : -1}
                            aria-expanded={isStepsVisible}
                            className="how"
                            onClick={() => setColStepsOpen((v) => !v)}
                          >
                            <span>
                              {isAr
                                ? 'كيف يعمل ذلك'
                                : isFr
                                ? 'Comment ça marche'
                                : 'How it works'}
                            </span>
                            <ChevronDown
                              size={15}
                              strokeWidth={2}
                              aria-hidden="true"
                              className="how-chevron"
                            />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Trades-only contact link */}
              {renderedChapter.id === 'trades' && (
                <div className="flex items-center justify-end shrink-0 -mt-1">
                  <button
                    type="button"
                    tabIndex={isSheetOpen ? 0 : -1}
                    onClick={() => {
                      closeSheet(false);
                      setHelpModalOpen(true);
                    }}
                    style={{
                      color: renderedChapter.ink,
                      fontFamily: bodyFont,
                      letterSpacing: isAr ? 0 : '-0.005em',
                    }}
                    className="group inline-flex items-center gap-1.5 px-2 py-1 -mx-2 rounded-[8px] border-0 bg-transparent text-[12.5px] sm:text-[13px] leading-none whitespace-nowrap cursor-pointer transition-opacity duration-150 opacity-85 hover:opacity-100"
                  >
                    <span style={{ color: renderedChapter.mutedInk }} className="font-normal">
                      {isAr
                        ? 'لم تجد نشاطك التجاري؟'
                        : isFr
                        ? 'Activité introuvable ?'
                        : "Didn't find your category?"}
                    </span>
                    <span className="font-semibold underline underline-offset-4 decoration-white/35 group-hover:decoration-white/80">
                      {isAr ? 'تواصل معنا' : isFr ? 'Contactez-nous' : 'Contact us'}
                    </span>
                    <ArrowRight
                      size={13}
                      strokeWidth={1.9}
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px] rtl:rotate-180 rtl:group-hover:-translate-x-[2px]"
                    />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bare bottom trigger with Atrium logo and proximity-animated chevron */}
      <button
        ref={revealTriggerRef}
        type="button"
        data-hidden={isDockRevealed ? 'true' : 'false'}
        data-near={isNearTrigger && !isDockRevealed ? 'true' : 'false'}
        aria-expanded={isDockRevealed}
        aria-controls="atrium-floating-dock-nav"
        onClick={revealDock}
        style={{ fontFamily: bodyFont }}
        className="atrium-dock-trigger group absolute bottom-3.5 sm:bottom-5 left-1/2 z-[41] inline-flex items-center gap-2.5 px-2.5 py-1.5 text-[13.5px] leading-none whitespace-nowrap bg-transparent border-0 cursor-pointer rounded-[10px]"
      >
        <span aria-hidden="true" className="inline-flex items-center">
          <span
            data-sw="0"
            style={{ backgroundColor: '#EAE3DB' }}
            className="atrium-dock-swatch w-[10px] h-[10px] rounded-full ring-[1.5px] ring-white"
          />
          <span
            data-sw="1"
            style={{ backgroundColor: '#38322D' }}
            className="atrium-dock-swatch -ms-1 w-[10px] h-[10px] rounded-full ring-[1.5px] ring-white"
          />
          <span
            data-sw="2"
            style={{ backgroundColor: '#0D0B0A' }}
            className="atrium-dock-swatch -ms-1 w-[10px] h-[10px] rounded-full ring-[1.5px] ring-white"
          />
          <span
            data-sw="3"
            style={{ backgroundColor: '#B83D18' }}
            className="atrium-dock-swatch -ms-1 w-[10px] h-[10px] rounded-full ring-[1.5px] ring-white"
          />
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span
            style={{
              fontFamily: displayFont,
              letterSpacing: isAr ? 0 : '-0.015em',
            }}
            className="font-bold text-[#14110F]"
          >
            {isAr ? 'اكتشف' : isFr ? 'Découvrez' : 'Discover'}
          </span>
          <AtriumLogo
            variant="horizontal"
            tone="on-white"
            height={14}
            title="Atrium"
            className="-translate-y-[0.5px] shrink-0"
          />
        </span>

        <ChevronUp
          size={14}
          strokeWidth={1.9}
          aria-hidden="true"
          className="atrium-dock-trigger-chevron text-[#6E6862] transition-colors duration-150 group-hover:text-[#14110F] shrink-0"
        />
      </button>

      {/* Quiet dismiss link floating directly above the uncovered dock row */}
      <button
        type="button"
        data-visible={isDockRevealed && !isSheetOpen ? 'true' : 'false'}
        tabIndex={isDockRevealed && !isSheetOpen ? 0 : -1}
        aria-hidden={!isDockRevealed || isSheetOpen}
        onClick={() => hideDock(true)}
        style={{ fontFamily: bodyFont }}
        className="atrium-dock-hide-btn absolute bottom-[100px] sm:bottom-[120px] left-1/2 z-[41] inline-flex items-center gap-1 px-2.5 py-1 text-[12px] leading-none font-medium text-[#6E6862] hover:text-[#14110F] bg-transparent border-0 cursor-pointer rounded-[8px]"
      >
        <span>{isAr ? 'إخفاء' : isFr ? 'Masquer' : 'Hide'}</span>
        <ChevronDown size={13} strokeWidth={1.9} aria-hidden="true" />
      </button>

      {/* Floating 8-Box Bottom Dock (starts hidden; rises with staggered wave on click; wave stops immediately when user hovers or interacts) */}
      <nav
        id="atrium-floating-dock-nav"
        ref={dockNavRef}
        data-no-edge-nav="true"
        data-sound="none"
        aria-hidden={!isDockRevealed}
        onWheel={handleDockWheel}
        onPointerMove={handleDockPointerMove}
        onFocusCapture={stopWave}
        aria-label={isAr ? 'استكشاف أتريوم' : isFr ? 'Explorer Atrium' : 'Explore Atrium'}
        className={`atrium-dock-scroll absolute inset-x-0 bottom-0 z-40 w-full px-2.5 sm:px-4 pt-1.5 pb-2 sm:pb-2.5 flex items-end gap-1.5 sm:gap-2 overflow-x-auto overflow-y-hidden snap-x snap-proximity bg-transparent ${
          isDockRevealed ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="atrium-dock-lane pointer-events-none flex items-end gap-1.5 sm:gap-2 grow-[7] shrink-0"
        >
          {CHAPTERS.map((ch, idx) => {
            const isActive = ch.id === activeChapter;
            const isWaveCrest = isDockRevealed && waveActive && activeChapter === null && waveIndex === idx;
            const targetFlexGrow = isActive ? 5 : 1;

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
                data-sq-border="none"
                data-revealed={isDockRevealed ? 'true' : 'false'}
                data-wave={isWaveCrest ? 'true' : 'false'}
                data-active={isActive ? 'true' : 'false'}
                data-dark={ch.isDark ? 'true' : 'false'}
                aria-selected={isActive}
                aria-controls={`auth-dock-panel-${ch.id}`}
                tabIndex={
                  isDockRevealed && (isActive || (activeChapter === null && idx === 0)) ? 0 : -1
                }
                onClick={() => handleToggleChapter(ch.id)}
                onKeyDown={(e) => handleDockKeyDown(e, idx)}
                style={
                  {
                    backgroundColor: ch.bg,
                    color: ch.ink,
                    flexGrow: targetFlexGrow,
                    flexBasis: 0,
                    '--dock-idx': idx,
                  } as React.CSSProperties
                }
                className={`atrium-dock-tile relative snap-start scroll-mx-3 sm:scroll-mx-4 rounded-[var(--r-tile,12px)] flex items-center justify-start text-start shrink-0 overflow-hidden cursor-pointer ${
                  isActive
                    ? 'min-w-[310px] sm:min-w-[440px] md:min-w-[540px] px-4 sm:px-5'
                    : 'min-w-[104px] sm:min-w-[116px] lg:min-w-[126px] px-3 sm:px-3.5'
                }`}
              >
                <span
                  style={{
                    fontFamily: displayFont,
                    letterSpacing: isAr ? 0 : '-0.015em',
                  }}
                  className={`block w-full text-start leading-[1.45] font-bold whitespace-nowrap truncate ${
                    isActive
                      ? 'text-[22px] sm:text-[26px] pe-6'
                      : 'text-[13.5px] sm:text-[14.5px]'
                  }`}
                >
                  {ch.label[language]}
                </span>

                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: '#FFFFFF',
                    boxShadow: ch.isDark ? 'none' : '0 0 0 1px rgba(13, 11, 9, 0.12)',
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
          data-sq-border="none"
          data-revealed={isDockRevealed ? 'true' : 'false'}
          data-wave={
            isDockRevealed && waveActive && activeChapter === null && waveIndex === CHAPTERS.length
              ? 'true'
              : 'false'
          }
          data-active="false"
          data-dark="true"
          tabIndex={isDockRevealed ? 0 : -1}
          onClick={stopWave}
          style={
            {
              backgroundColor: '#B83D18',
              color: '#FFFFFF',
              flexGrow: 1,
              flexBasis: 'auto',
              '--dock-idx': CHAPTERS.length,
            } as React.CSSProperties
          }
          className="atrium-dock-tile relative min-w-[152px] sm:min-w-[168px] snap-start scroll-mx-3 sm:scroll-mx-4 px-3 sm:px-4 rounded-[var(--r-tile,12px)] flex items-center justify-between gap-2 text-start shrink-0 overflow-hidden cursor-pointer no-underline"
        >
          <span
            style={{
              fontFamily: displayFont,
              letterSpacing: isAr ? 0 : '-0.015em',
            }}
            className="text-[13.5px] sm:text-[14.5px] font-bold leading-[1.45] whitespace-nowrap truncate"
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

      <CategoryHelpModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
        language={language}
      />
    </div>
  );
};
