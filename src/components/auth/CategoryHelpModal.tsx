import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, Mail, MessageCircle, X } from 'lucide-react';
import type { SupportedLanguage } from '../../types/index';
import { KineticModalShell } from '../ui/kinetic/KineticModalShell';
import { AtriumBrandMark } from '../modals/DesktopUpgradeModal';
import { getLicensingSupportContact } from '../../utils/membershipUpgradeContext';

export interface CategoryHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: SupportedLanguage;
}

function getDefaultDraft(language: SupportedLanguage): string {
  if (language === 'ar') {
    return [
      'مرحباً فريق أتريوم،',
      '',
      'لم أجد نشاطي التجاري ضمن القائمة. هذا وصف مختصر لعملي:',
      '- النشاط: ',
      '- الاحتياج الرئيسي: ',
      '',
      'هل يمكنكم مساعدتي في اختيار أو إعداد النموذج المناسب؟',
    ].join('\n');
  }
  if (language === 'fr') {
    return [
      "Bonjour l'équipe Atrium,",
      '',
      "Je n'ai pas trouvé mon secteur d'activité dans la liste. Voici ce que fait mon entreprise :",
      '- Activité : ',
      '- Besoin principal : ',
      '',
      "Pouvez-vous m'aider à choisir ou configurer le bon modèle ?",
    ].join('\n');
  }
  return [
    'Hi Atrium team,',
    '',
    "I didn't find my business category in the list. Here is what my business does:",
    '- Activity: ',
    '- Main workflow needed: ',
    '',
    'Could you help me choose or configure the right model?',
  ].join('\n');
}

export const CategoryHelpModal: React.FC<CategoryHelpModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const isAr = language === 'ar';
  const isFr = language === 'fr';
  const displayFont = isAr ? 'var(--auth-font-display-ar)' : 'var(--auth-font-display)';
  const bodyFont = isAr ? 'var(--auth-font-body-ar)' : 'var(--auth-font-body)';

  const supportContact = useMemo(() => getLicensingSupportContact(), []);

  const [message, setMessage] = useState(() => getDefaultDraft(language));
  const [contact, setContact] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentRequestId, setSentRequestId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMessage((prev) => (prev.trim() ? prev : getDefaultDraft(language)));
      setError(null);
      setCopied(false);
    }
  }, [isOpen, language]);

  const handleClose = () => {
    if (isSending) return;
    onClose();
    window.setTimeout(() => {
      if (sentRequestId) {
        setSentRequestId(null);
        setMessage(getDefaultDraft(language));
        setContact('');
      }
      setError(null);
      setCopied(false);
    }, 220);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError(
        isAr
          ? 'يرجى كتابة وصف قصير لنشاطك قبل الإرسال.'
          : isFr
          ? 'Merci de décrire brièvement votre activité avant d’envoyer.'
          : 'Please include a short description of your activity before sending.'
      );
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const response = await fetch('/api/public/support/category-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          contact: contact.trim(),
          language,
          source: 'trades_dock',
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        requestId?: string;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        throw new Error(
          payload.error ||
            (isAr
              ? 'تعذر إرسال طلبك الآن. حاول مرة أخرى بعد لحظة.'
              : isFr
              ? 'Impossible d’envoyer votre message pour le moment. Réessayez dans un instant.'
              : 'Unable to send your message right now. Please try again shortly.')
        );
      }
      setSentRequestId(payload.requestId || 'SENT');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر إرسال طلبك الآن. حاول مرة أخرى.'
          : isFr
          ? 'Impossible d’envoyer votre message pour le moment.'
          : 'Unable to send your message right now.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  return (
    <KineticModalShell
      isOpen={isOpen}
      onClose={handleClose}
      closeOnScrimClick={!isSending}
      closeOnEscape={!isSending}
      maxWidthClass="max-w-[480px]"
      zIndexClass="z-[9992]"
      ariaLabelledBy="atrium-category-help-title"
      dir={isAr ? 'rtl' : 'ltr'}
      scrimClassName="bg-[#14110F]/30 backdrop-blur-[8px]"
    >
      <div
        data-pal="default"
        data-theme="light"
        data-mode="light"
        data-sound="none"
        dir={isAr ? 'rtl' : 'ltr'}
        style={{
          backgroundColor: '#FFFFFF',
          fontFamily: bodyFont,
        }}
        className="relative w-full rounded-[24px] border border-[rgba(20,17,15,0.08)] p-6 sm:p-8 text-[#14110F] shadow-[0_1px_1px_rgba(13,11,9,0.04),0_2px_4px_rgba(13,11,9,0.04),0_6px_10px_rgba(13,11,9,0.045),0_14px_22px_-4px_rgba(13,11,9,0.06),0_28px_44px_-10px_rgba(13,11,9,0.10)] flex flex-col gap-5 antialiased"
      >
        <button
          type="button"
          data-no-liquid="true"
          disabled={isSending}
          onClick={handleClose}
          aria-label={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
          title={isAr ? 'إغلاق' : isFr ? 'Fermer' : 'Close'}
          className="absolute top-4 end-4 w-[40px] h-[40px] rounded-[var(--r-ctl,12px)] border-0 inline-flex items-center justify-center bg-black/[0.045] hover:bg-black/[0.085] active:bg-black/[0.12] text-[#14110F] cursor-pointer transition-[background-color,box-shadow] duration-150 disabled:opacity-40 focus:outline-none focus-visible:shadow-[0_0_0_3px_rgba(20,17,15,0.14)]"
        >
          <X size={18} strokeWidth={1.9} aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center text-center gap-2 pt-1">
          <div className="mb-0.5">
            {sentRequestId ? (
              <span className="w-11 h-11 rounded-full bg-[#EEF6F2] text-[#1F6E4A] grid place-items-center">
                <CheckCircle2 size={22} strokeWidth={2} aria-hidden="true" />
              </span>
            ) : (
              <AtriumBrandMark size={26} />
            )}
          </div>

          <h2
            id="atrium-category-help-title"
            style={{
              fontFamily: displayFont,
              letterSpacing: isAr ? 0 : '-0.02em',
              textWrap: 'balance',
            }}
            className="text-[22px] sm:text-[24px] leading-[1.15] font-bold text-[#14110F]"
          >
            {sentRequestId
              ? isAr
                ? 'تم إرسال رسالتك'
                : isFr
                ? 'Message envoyé'
                : 'Message sent'
              : isAr
              ? 'أخبرنا عن نشاطك'
              : isFr
              ? 'Aidez-nous à vous orienter'
              : 'Help us find your fit'}
          </h2>

          <p className="text-[14px] leading-[1.45] text-[#6E6862] max-w-[36ch]">
            {sentRequestId
              ? isAr
                ? `تلقى فريقنا طلبك (${sentRequestId}) وسيتواصل معك لاقتراح أو إعداد النموذج المناسب.`
                : isFr
                ? `Notre équipe a bien reçu votre message (${sentRequestId}) et vous aidera à configurer le bon modèle.`
                : `Our team received your message (${sentRequestId}) and will help you set up the right model.`
              : isAr
              ? 'الرسالة جاهزة أدناه. عدّلها بما يناسب نشاطك ثم أرسلها لنا مباشرة.'
              : isFr
              ? 'Un message est déjà prêt ci-dessous. Complétez-le et envoyez-le directement à notre équipe.'
              : 'We pre-filled a short note below. Edit it with your activity details and send it straight to us.'}
          </p>
        </div>

        {sentRequestId ? (
          <div className="flex flex-col gap-3 pt-1">
            <button
              type="button"
              onClick={handleClose}
              style={{
                fontFamily: bodyFont,
                letterSpacing: isAr ? 0 : '-0.005em',
              }}
              className="h-[44px] w-full px-5 rounded-[12px] border-0 bg-[#14110F] hover:bg-[#2A2623] active:bg-[#000000] text-[#FFFFFF] text-[15px] leading-none font-semibold cursor-pointer transition-[background-color,box-shadow] duration-150 focus:outline-none focus-visible:shadow-[0_0_0_3px_rgba(20,17,15,0.18)]"
            >
              {isAr ? 'تم' : isFr ? 'Terminer' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="category-help-message"
                className="text-[12.5px] font-medium text-[#4E4A46]"
              >
                {isAr ? 'رسالتك' : isFr ? 'Votre message' : 'Your message'}
              </label>
              <textarea
                id="category-help-message"
                rows={6}
                maxLength={2000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError(null);
                }}
                style={{ fontFamily: bodyFont }}
                className="w-full rounded-[14px] border border-[rgba(20,17,15,0.10)] bg-[#FAF9F7] px-3.5 py-3 text-[14px] leading-[1.5] text-[#14110F] placeholder:text-[#9A948E] resize-none transition-[background-color,border-color,box-shadow] duration-150 hover:border-[rgba(20,17,15,0.16)] focus:bg-[#FFFFFF] focus:border-[rgba(20,17,15,0.28)] focus:outline-none focus:shadow-[0_0_0_3px_rgba(20,17,15,0.08)]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="category-help-contact"
                className="text-[12.5px] font-medium text-[#4E4A46]"
              >
                {isAr
                  ? 'البريد الإلكتروني أو الهاتف (اختياري للرد عليك)'
                  : isFr
                  ? 'E-mail ou téléphone (optionnel pour vous répondre)'
                  : 'Email or phone (optional, so we can reply)'}
              </label>
              <input
                id="category-help-contact"
                type="text"
                maxLength={160}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={isAr ? 'name@company.com أو +213...' : 'name@company.com'}
                style={{ fontFamily: bodyFont }}
                className="w-full h-[44px] rounded-[12px] border border-[rgba(20,17,15,0.10)] bg-[#FAF9F7] px-3.5 text-[14px] leading-none text-[#14110F] placeholder:text-[#9A948E] transition-[background-color,border-color,box-shadow] duration-150 hover:border-[rgba(20,17,15,0.16)] focus:bg-[#FFFFFF] focus:border-[rgba(20,17,15,0.28)] focus:outline-none focus:shadow-[0_0_0_3px_rgba(20,17,15,0.08)]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-[13px] leading-[1.4] text-[#B83D18] px-1"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSending}
              style={{
                fontFamily: bodyFont,
                letterSpacing: isAr ? 0 : '-0.005em',
              }}
              className="group h-[44px] w-full px-5 rounded-[12px] border-0 bg-[#14110F] hover:bg-[#2A2623] active:bg-[#000000] disabled:opacity-50 text-[#FFFFFF] text-[15px] leading-none font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-[background-color,opacity,box-shadow] duration-150 focus:outline-none focus-visible:shadow-[0_0_0_3px_rgba(20,17,15,0.18)]"
            >
              <span>
                {isSending
                  ? isAr
                    ? 'جارٍ الإرسال...'
                    : isFr
                    ? 'Envoi...'
                    : 'Sending...'
                  : isAr
                  ? 'إرسال إلى فريق أتريوم'
                  : isFr
                  ? 'Envoyer à Atrium'
                  : 'Send to Atrium'}
              </span>
              {!isSending && (
                <ArrowRight
                  size={15}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px]"
                />
              )}
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                style={{ fontFamily: bodyFont }}
                className="h-[34px] px-3 rounded-[10px] border border-[rgba(20,17,15,0.08)] bg-[#FFFFFF] hover:bg-[#F4F2EE] text-[13px] font-medium text-[#4E4A46] hover:text-[#14110F] inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,border-color,color,box-shadow] duration-150 focus:outline-none focus-visible:shadow-[0_0_0_3px_rgba(20,17,15,0.10)]"
              >
                {copied ? <Check size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.7} />}
                <span>
                  {copied
                    ? isAr
                      ? 'تم النسخ'
                      : isFr
                      ? 'Copié'
                      : 'Copied'
                    : isAr
                    ? 'نسخ النص'
                    : isFr
                    ? 'Copier'
                    : 'Copy text'}
                </span>
              </button>

              {supportContact.whatsappDigits && (
                <a
                  href={`https://wa.me/${supportContact.whatsappDigits}?text=${encodeURIComponent(
                    message.trim()
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontFamily: bodyFont }}
                  className="h-[34px] px-3 rounded-[10px] border border-[rgba(20,17,15,0.08)] bg-[#FFFFFF] hover:bg-[#F4F2EE] text-[13px] font-medium text-[#4E4A46] hover:text-[#14110F] inline-flex items-center gap-1.5 no-underline transition-[background-color,border-color,color,box-shadow] duration-150 focus:outline-none focus-visible:shadow-[0_0_0_3px_rgba(20,17,15,0.10)]"
                >
                  <MessageCircle size={13} strokeWidth={1.7} />
                  <span>WhatsApp</span>
                </a>
              )}

              {supportContact.email && (
                <a
                  href={`mailto:${supportContact.email}?subject=${encodeURIComponent(
                    isFr ? 'Activité absente de la liste Atrium' : isAr ? 'نشاط غير موجود في قائمة أتريوم' : 'Category not listed on Atrium'
                  )}&body=${encodeURIComponent(message.trim())}`}
                  style={{ fontFamily: bodyFont }}
                  className="h-[34px] px-3 rounded-[10px] border border-[rgba(20,17,15,0.08)] bg-[#FFFFFF] hover:bg-[#F4F2EE] text-[13px] font-medium text-[#4E4A46] hover:text-[#14110F] inline-flex items-center gap-1.5 no-underline transition-[background-color,border-color,color,box-shadow] duration-150 focus:outline-none focus-visible:shadow-[0_0_0_3px_rgba(20,17,15,0.10)]"
                >
                  <Mail size={13} strokeWidth={1.7} />
                  <span>{isAr ? 'بريد' : isFr ? 'E-mail' : 'Email'}</span>
                </a>
              )}
            </div>
          </form>
        )}
      </div>
    </KineticModalShell>
  );
};
