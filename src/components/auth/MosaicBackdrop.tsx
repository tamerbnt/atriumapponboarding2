import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BusinessCategory, SupportedLanguage } from '../../types/index';
import {
  CATEGORY_SHOWCASE_META,
  preloadAllCategoryShowcasePhotos,
} from './categoryShowcaseAssets';

/* 7 balanced columns covering edge-to-edge ultra-wide screens with zero empty corners */
const MOSAIC_COLUMNS: ReadonlyArray<{
  dir: 'up' | 'down';
  durationSec: number;
  offsetClass: string;
  items: ReadonlyArray<BusinessCategory>;
}> = [
  {
    dir: 'up',
    durationSec: 66,
    offsetClass: '-mt-16',
    items: ['construction_contractor', 'auto_garage', 'agriculture_farming', 'legal_accounting'],
  },
  {
    dir: 'down',
    durationSec: 76,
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
    durationSec: 72,
    offsetClass: '-mt-12',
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
    durationSec: 68,
    offsetClass: '-mt-4',
    items: ['agriculture_farming', 'real_estate', 'auto_garage', 'trading_commercial'],
  },
  {
    dir: 'up',
    durationSec: 74,
    offsetClass: '-mt-14',
    items: ['membership_session', 'freelance_solo', 'education_cohort', 'rental_booking'],
  },
];

interface TileProps {
  tileKey: string;
  cat: BusinessCategory;
  isHovered: boolean;
  isReducedMotion: boolean;
  filterId: string;
  onEnter: (tileKey: string, el: HTMLDivElement) => void;
  onMove: (e: React.PointerEvent<HTMLDivElement>, el: HTMLDivElement) => void;
  onLeave: (tileKey: string) => void;
}

const EDGE_KEEP_CENTER_MASK: React.CSSProperties = {
  maskImage:
    'linear-gradient(to right, transparent 0%, black 19%, black 81%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 17%, black 83%, transparent 100%)',
  WebkitMaskImage:
    'linear-gradient(to right, transparent 0%, black 19%, black 81%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 17%, black 83%, transparent 100%)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
};

const MosaicTile: React.FC<TileProps> = React.memo(
  ({
    tileKey,
    cat,
    isHovered,
    isReducedMotion,
    filterId,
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
        {/* Distorted layer (visible only around outer edges when hovered) */}
        <div
          className="absolute inset-0"
          style={{
            filter: showEdgeWarp ? `url(#${filterId})` : 'none',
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
              ...EDGE_KEEP_CENTER_MASK,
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

export interface MosaicBackdropProps {
  language: SupportedLanguage;
  tiltAngleDeg?: number;
  isDark?: boolean;
  clearCenterFog?: boolean;
  /** 'leftEdge' ends naturally with whole uncut rounded tiles facing the form (no clip-path slice) */
  variant?: 'full' | 'leftEdge';
}

export const MosaicBackdrop: React.FC<MosaicBackdropProps> = ({
  language,
  tiltAngleDeg = 17,
  isDark = false,
  clearCenterFog = false,
  variant = 'full',
}) => {
  const isRtl = language === 'ar';
  const isEdgeVariant = variant === 'leftEdge';
  const activeColumns = useMemo(
    () => (isEdgeVariant ? MOSAIC_COLUMNS.slice(0, 6) : MOSAIC_COLUMNS),
    [isEdgeVariant]
  );
  const filterId = 'atrium-orig-mosaic-lens';
  const [hoveredTileKey, setHoveredTileKey] = useState<string | null>(null);
  const hoveredTileRef = useRef<string | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const lensRef = useRef<{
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

  const isReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  useEffect(() => {
    preloadAllCategoryShowcasePhotos();
    return () => {
      if (lensRef.current.raf !== null) {
        cancelAnimationFrame(lensRef.current.raf);
      }
    };
  }, []);

  const tickLens = useCallback(() => {
    const st = lensRef.current;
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

  const wakeLens = useCallback(
    (burst: number) => {
      if (isReducedMotion) return;
      const st = lensRef.current;
      st.target = Math.max(st.target, Math.min(40, burst));
      if (st.raf === null) {
        st.raf = requestAnimationFrame(tickLens);
      }
    },
    [isReducedMotion, tickLens]
  );

  const handleEnter = useCallback(
    (tileKey: string, el: HTMLDivElement) => {
      hoveredTileRef.current = tileKey;
      setHoveredTileKey(tileKey);
      const rect = el.getBoundingClientRect();
      lensRef.current.lastX = rect.left + rect.width / 2;
      lensRef.current.lastY = rect.top + rect.height / 2;
      wakeLens(32);
    },
    [wakeLens]
  );

  const handleMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, _el: HTMLDivElement) => {
      if (isReducedMotion) return;
      const dx = e.clientX - lensRef.current.lastX;
      const dy = e.clientY - lensRef.current.lastY;
      const speed = Math.hypot(dx, dy);
      lensRef.current.lastX = e.clientX;
      lensRef.current.lastY = e.clientY;
      if (speed > 1.5) {
        wakeLens(18 + speed * 0.9);
      }
    },
    [isReducedMotion, wakeLens]
  );

  const handleLeave = useCallback((tileKey: string) => {
    if (hoveredTileRef.current === tileKey) {
      hoveredTileRef.current = null;
      setHoveredTileKey(null);
      lensRef.current.target = 0;
    }
  }, []);

  const veilRgb = isDark ? '13, 13, 13' : '255, 255, 255';

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: isDark ? '#0D0D0D' : '#FFFFFF' }}
    >
      <style>{`
        @keyframes origMosaicUp {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(0, -50%, 0); }
        }
        @keyframes origMosaicDown {
          0% { transform: translate3d(0, -50%, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .orig-mosaic-col-up {
          animation: origMosaicUp var(--orig-dur, 72s) linear infinite;
          backface-visibility: hidden;
          will-change: transform;
        }
        .orig-mosaic-col-down {
          animation: origMosaicDown var(--orig-dur, 78s) linear infinite;
          backface-visibility: hidden;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .orig-mosaic-col-up, .orig-mosaic-col-down { animation: none !important; }
        }
      `}</style>

      {/* Hidden inline SVG filter applied strictly to hovered tile */}
      <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
        <defs>
          <filter
            id={filterId}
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
              seed="11"
              result="origLensNoise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="origLensNoise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Tilted counter-scrolling grid — 'leftEdge' ends naturally with complete uncut rounded tiles */}
      <div
        aria-label={
          language === 'fr'
            ? 'Mosaïque des secteurs Atrium'
            : language === 'ar'
            ? 'فسيفساء قطاعات أتريوم'
            : 'Atrium sector photo mosaic'
        }
        className="absolute inset-0 overflow-hidden"
      >
        <div
          className={
            isEdgeVariant
              ? 'absolute top-1/2 grid grid-cols-6 gap-3.5 sm:gap-4 lg:gap-[18px]'
              : 'absolute left-1/2 top-1/2 w-[136%] h-[160%] min-w-[1220px] grid grid-cols-7 gap-3.5 sm:gap-4'
          }
          style={
            isEdgeVariant
              ? {
                  width: 'clamp(780px, 72vw, 1340px)',
                  height: '185vh',
                  ...(isRtl
                    ? {
                        left: '54vw',
                        transformOrigin: '0% 50%',
                        transform: `translateY(-50%) rotate(${-Math.abs(tiltAngleDeg)}deg)`,
                      }
                    : {
                        right: '54vw',
                        transformOrigin: '100% 50%',
                        transform: `translateY(-50%) rotate(${Math.abs(tiltAngleDeg)}deg)`,
                      }),
                }
              : {
                  transform: `translate(-50%, -50%) rotate(${tiltAngleDeg}deg)`,
                }
          }
        >
          {activeColumns.map((col, colIdx) => {
            const extraA = MOSAIC_COLUMNS[(colIdx + 2) % MOSAIC_COLUMNS.length].items[0];
            const extraB = MOSAIC_COLUMNS[(colIdx + 3) % MOSAIC_COLUMNS.length].items[1];
            const cycleItems = isEdgeVariant ? [...col.items, extraA, extraB] : col.items;
            return (
              <div key={colIdx} className={`relative overflow-visible ${col.offsetClass}`}>
                <div
                  className={`${
                    col.dir === 'up' ? 'orig-mosaic-col-up' : 'orig-mosaic-col-down'
                  } flex flex-col gap-3.5 sm:gap-4 lg:gap-[18px]`}
                  style={{
                    ['--orig-dur' as string]: `${Math.round(col.durationSec * (isEdgeVariant ? 1.45 : 1))}s`,
                  }}
                >
                  {[...cycleItems, ...cycleItems].map((cat, itemIdx) => {
                    const tileKey = `${colIdx}-${itemIdx}-${cat}`;
                    const isHovered = hoveredTileKey === tileKey;
                    return (
                      <MosaicTile
                        key={tileKey}
                        tileKey={tileKey}
                        cat={cat}
                        isHovered={isHovered}
                        isReducedMotion={isReducedMotion}
                        filterId={filterId}
                        onEnter={handleEnter}
                        onMove={handleMove}
                        onLeave={handleLeave}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!clearCenterFog && (
        <>
          {/* Carved quiet reading well behind the centered Original form (outer photos stay hoverable!) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background: `radial-gradient(ellipse 430px 380px at 50% 47%, rgba(${veilRgb}, 0.98) 0%, rgba(${veilRgb}, 0.94) 50%, rgba(${veilRgb}, 0.62) 72%, rgba(${veilRgb}, 0.10) 90%, rgba(${veilRgb}, 0) 100%)`,
            }}
          />

          {/* Soft top edge fade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[110px] z-10"
            style={{
              background: `linear-gradient(to bottom, rgba(${veilRgb}, 0.72) 0%, rgba(${veilRgb}, 0) 100%)`,
            }}
          />

          {/* Bottom fade keeping the real AuthValueDock trigger crystal clear */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[155px] z-10"
            style={{
              background: `linear-gradient(to top, rgba(${veilRgb}, 0.92) 0%, rgba(${veilRgb}, 0.56) 48%, rgba(${veilRgb}, 0) 100%)`,
            }}
          />
        </>
      )}
    </div>
  );
};
