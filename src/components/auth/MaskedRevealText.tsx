import React from 'react';

export interface MaskedRevealTextProps {
  text: string;
  isRtl?: boolean;
  /** Delay before the first word starts rising (ms) */
  delayMs?: number;
  /** Stagger step between consecutive words (ms) */
  wordStaggerMs?: number;
  /** Duration for each word slide (ms) */
  durationMs?: number;
  className?: string;
}

/**
 * Word-by-word masked vertical reveal matching the Atrium website's heading entrance
 * (`cubic-bezier(0.16, 1, 0.3, 1)`). Preserves Arabic RTL ligatures by sliding the
 * entire line as one masked block instead of splitting Arabic words.
 */
export const MaskedRevealText: React.FC<MaskedRevealTextProps> = ({
  text,
  isRtl = false,
  delayMs = 0,
  wordStaggerMs = 26,
  durationMs = 460,
  className = '',
}) => {
  const isMotionOff =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-atr-motion') === 'off';

  if (isMotionOff || !text) {
    return <span className={className}>{text}</span>;
  }

  if (isRtl) {
    return (
      <span className={`block overflow-hidden pb-[0.16em] -mb-[0.16em] ${className}`}>
        <span
          style={
            {
              '--atr-mask-delay': `${delayMs}ms`,
              '--atr-mask-dur': `${Math.max(380, durationMs - 40)}ms`,
            } as React.CSSProperties
          }
          className="atrium-word-reveal block"
        >
          {text}
        </span>
      </span>
    );
  }

  const words = text.trim().split(/\s+/);
  const clampedStagger = Math.min(wordStaggerMs, 220 / Math.max(1, words.length));

  return (
    <span className={className} aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]"
            aria-hidden="true"
          >
            <span
              style={
                {
                  '--atr-mask-delay': `${Math.round(delayMs + idx * clampedStagger)}ms`,
                  '--atr-mask-dur': `${durationMs}ms`,
                } as React.CSSProperties
              }
              className="atrium-word-reveal inline-block"
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
};
