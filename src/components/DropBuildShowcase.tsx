import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, RotateCcw, Bookmark } from 'lucide-react';
import type { RecipeRecord } from '../types';

interface DropBuildShowcaseProps {
  recipes: RecipeRecord[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectRecipe: (recipe: RecipeRecord) => void;
  onExit: () => void;
}

const SHOWCASE_ORDER = [
  'gajar-ka-halwa-family',
  'gokul-pitha',
  'patishapta',
  'nadru-yakhni',
  'enduri-pitha',
  'ada-pradhaman',
];

const SHORT_LABELS: Record<string, string> = {
  'gajar-ka-halwa-family': 'GAJAR HALWA',
  'gokul-pitha': 'GOKUL PITHA',
  patishapta: 'PATISHAPTA',
  'dudh-puli': 'DUDH PULI',
  'bhapa-pitha': 'BHAPA PITHA',
  'hokh-syun': 'HOKH SYUN',
  'nadru-yakhni': 'NADRU YAKHNI',
  rasabali: 'RASABALI',
  'enduri-pitha': 'ENDURI PITHA',
  thekua: 'THEKUA',
  'ker-sangri': 'KER SANGRI',
  'masor-tenga': 'MASOR TENGA',
  'ada-pradhaman': 'ADA PRADHAMAN',
  'puran-poli': 'PURAN POLI',
  'sarson-ka-saag': 'SARSON SAAG',
  'fusion-mishti-doi-cheesecake': 'MISHTI DOI CAKE',
  'fusion-black-sesame-momos': 'SESAME MOMOS',
};

const DROP_ELEMENTS: Record<string, string[]> = {
  'gajar-ka-halwa-family': ['Red winter carrots', 'Desi ghee', 'Reduced full milk', 'Green cardamom'],
  'gokul-pitha': ['Grated coconut', 'Khoya discs', 'Rice-flour batter', 'Nolen gur syrup'],
  patishapta: ['Fine rice crêpe', 'Caramelized coconut', 'Kheer strip', 'Date-palm jaggery'],
  'dudh-puli': ['Hot-water rice dough', 'Coconut & gur core', 'Reduced saffron milk', 'Crushed pistachios'],
  'bhapa-pitha': ['Moist rice flour', 'Shaved patali gur', 'Grated coconut', 'Clay-pot steam'],
  'hokh-syun': ['Sun-dried turnips', 'Dried nadru rings', 'Kashmiri red chillies', 'Smoked mustard oil'],
  'nadru-yakhni': ['Lotus stem rings', 'Whisked yogurt', 'Fennel & dry ginger', 'Dried mint'],
  rasabali: ['Fresh chhena patties', 'Warm desi ghee', 'Saffron rabri', 'Rose petal'],
  'enduri-pitha': ['Fresh turmeric leaf', 'Fermented rice batter', 'Coconut & chhena', 'Warm steam'],
  thekua: ['Coarse wheat flour', 'Carved wooden mould', 'Jaggery & fennel', 'Golden ghee'],
  'ker-sangri': ['Desert ker berries', 'Khejri sangri pods', 'Golden raisins', 'Mathania chillies'],
  'masor-tenga': ['Freshwater river fish', 'Elephant apple petals', 'Fenugreek seeds', 'Slit green chillies'],
  'ada-pradhaman': ['Steamed rice ada', 'Dark palm jaggery', 'Triple coconut milk', 'Ghee-roasted cashews'],
  'puran-poli': ['Silky chana dal puran', 'Grated nutmeg', 'Paper-thin dough', 'Warm desi ghee'],
  'sarson-ka-saag': ['Winter mustard greens', 'Maize-meal binding', 'Fresh white makkhan', 'Makki Ki Roti'],
  'fusion-mishti-doi-cheesecake': ['Hung Mishti Doi', 'Spiced biscuit crust', 'Nolen gur tuile', 'Black sesame'],
  'fusion-black-sesame-momos': ['Charcoal-pleated wrap', 'Fermented bamboo shoot', 'Black sesame oil', 'Smoky chilli dip'],
};

const STEP_COOLDOWN_MS = 1100;
const SLIDE_MS = 800;

export function DropBuildShowcase({
  recipes,
  savedIds,
  onToggleSave,
  onSelectRecipe,
  onExit,
}: DropBuildShowcaseProps) {
  const [collectionMode, setCollectionMode] = useState<'featured' | 'all' | 'fusion'>('featured');

  const dishes = useMemo(() => {
    const withPhotos = recipes.filter((r) => Boolean(r.imageUrl));
    if (collectionMode === 'all') return withPhotos;
    if (collectionMode === 'fusion') {
      const f = withPhotos.filter((r) => r.isFusion);
      return f.length > 0 ? f : withPhotos;
    }
    const ordered = SHOWCASE_ORDER.map((id) => withPhotos.find((r) => r.recipeId === id)).filter(
      (r): r is RecipeRecord => Boolean(r)
    );
    return ordered.length > 0 ? ordered : withPhotos.slice(0, 6);
  }, [recipes, collectionMode]);

  const [idx, setIdx] = useState(0);
  const [builtMap, setBuiltMap] = useState<Record<number, 'idle' | 'building' | 'done'>>({});
  const [shownMap, setShownMap] = useState<Record<number, boolean>>({});
  const [lineStyle, setLineStyle] = useState<{ width: number; x: number }>({ width: 0, x: 0 });
  const [qty, setQty] = useState<Record<string, number>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  const tabsRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const busyRef = useRef(false);
  const lastStepTimeRef = useRef(0);
  const queuedDirRef = useRef<number | null>(null);
  const queueTimerRef = useRef<number | null>(null);
  const idxRef = useRef(0);

  // Wheel impulse / inertia tracking
  const wheelDeltasRef = useRef<number[]>([]);
  const lastWheelTimeRef = useRef(0);
  const wheelArmedRef = useRef(true);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchSteppedRef = useRef(false);

  useEffect(() => {
    idxRef.current = idx;
  }, [idx]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Recompute sliding gold underline position & width
  const updateUnderline = useCallback(() => {
    const container = tabsRef.current;
    const btn = tabBtnRefs.current[idx];
    if (!container || !btn) return;
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    setLineStyle({
      width: bRect.width,
      x: bRect.left - cRect.left + container.scrollLeft,
    });
  }, [idx]);

  useLayoutEffect(() => {
    updateUnderline();
  }, [updateUnderline, dishes.length]);

  useEffect(() => {
    window.addEventListener('resize', updateUnderline);
    document.fonts?.ready?.then(updateUnderline);
    return () => window.removeEventListener('resize', updateUnderline);
  }, [updateUnderline]);

  // Run the choreographed dish drop-build animation once per section
  const runBuild = useCallback(
    (sectionIndex: number, force = false) => {
      if (!force && builtMap[sectionIndex] && builtMap[sectionIndex] !== 'idle') return;

      if (reducedMotion) {
        setBuiltMap((p) => ({ ...p, [sectionIndex]: 'done' }));
        setShownMap((p) => ({ ...p, [sectionIndex]: true }));
        return;
      }

      setBuiltMap((p) => ({ ...p, [sectionIndex]: 'building' }));
      setShownMap((p) => ({ ...p, [sectionIndex]: false }));

      // Reveal staggered copy right on the mid-build beat (matches Seoul Street 1.9–2.2s beat rhythm)
      const revealTimer = window.setTimeout(() => {
        setShownMap((p) => ({ ...p, [sectionIndex]: true }));
      }, 950);

      // Settle onto finished plate with warm bloom faded out
      const doneTimer = window.setTimeout(() => {
        setBuiltMap((p) => ({ ...p, [sectionIndex]: 'done' }));
      }, 2200);

      return () => {
        window.clearTimeout(revealTimer);
        window.clearTimeout(doneTimer);
      };
    },
    [builtMap, reducedMotion]
  );

  // Trigger Section 1 build on mount
  useEffect(() => {
    const t = window.setTimeout(() => {
      runBuild(0, true);
    }, reducedMotion ? 0 : 120);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  const goTo = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(dishes.length - 1, target));
      if (clamped === idxRef.current || busyRef.current) return;

      busyRef.current = true;
      lastStepTimeRef.current = performance.now();
      setIdx(clamped);
      idxRef.current = clamped;

      const wait = reducedMotion ? 0 : SLIDE_MS;
      window.setTimeout(() => {
        busyRef.current = false;
        setBuiltMap((prev) => {
          if (prev[clamped] === 'done' || prev[clamped] === 'building') return prev;
          return { ...prev, [clamped]: reducedMotion ? 'done' : 'building' };
        });
        if (reducedMotion) {
          setShownMap((p) => ({ ...p, [clamped]: true }));
        } else {
          window.setTimeout(() => {
            setShownMap((p) => ({ ...p, [clamped]: true }));
          }, 850);
          window.setTimeout(() => {
            setBuiltMap((p) => ({ ...p, [clamped]: 'done' }));
          }, 2150);
        }
      }, wait);
    },
    [dishes.length, reducedMotion]
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      const next = idxRef.current + dir;
      if (next < 0 || next >= dishes.length) return;

      const now = performance.now();
      const elapsed = now - lastStepTimeRef.current;
      if (elapsed < STEP_COOLDOWN_MS) {
        queuedDirRef.current = dir;
        if (!queueTimerRef.current) {
          queueTimerRef.current = window.setTimeout(() => {
            queueTimerRef.current = null;
            const qd = queuedDirRef.current;
            queuedDirRef.current = null;
            if (qd === 1 || qd === -1) step(qd);
          }, STEP_COOLDOWN_MS - elapsed);
        }
        return;
      }
      goTo(next);
    },
    [dishes.length, goTo]
  );

  // Wheel impulse & inertia tail detection (from Seoul Street spec)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const scale = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY * scale : e.deltaX * scale;
      const mag = Math.abs(raw);
      if (mag < 0.5) return;

      const now = performance.now();
      if (now - lastWheelTimeRef.current > 180) {
        wheelDeltasRef.current = [];
        wheelArmedRef.current = true;
      }
      lastWheelTimeRef.current = now;

      const prevList = wheelDeltasRef.current;
      const prevDelta = prevList.length > 0 ? prevList[prevList.length - 1] : 0;
      if (prevList.length > 0 && mag < 0.97 * prevDelta) {
        wheelArmedRef.current = true;
      }

      const recent4 = prevList.slice(-4);
      const avg4 =
        recent4.length > 0 ? recent4.reduce((a, b) => a + b, 0) / recent4.length : mag;

      const isImpulse =
        wheelArmedRef.current && (prevList.length === 0 || mag > 1.35 * avg4 + 2);
      const isSustained =
        prevList.length >= 2 &&
        mag >= 0.98 * avg4 &&
        mag >= 8 &&
        now - lastStepTimeRef.current >= STEP_COOLDOWN_MS;

      wheelDeltasRef.current = [...prevList.slice(-7), mag];

      if (isImpulse || isSustained) {
        wheelArmedRef.current = false;
        step(raw > 0 ? 1 : -1);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'Escape') {
        onExit();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      touchStartYRef.current = e.touches[0].clientY;
      touchStartXRef.current = e.touches[0].clientX;
      touchSteppedRef.current = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchSteppedRef.current || touchStartYRef.current === null || touchStartXRef.current === null || !e.touches[0]) return;
      const dy = touchStartYRef.current - e.touches[0].clientY;
      const dx = touchStartXRef.current - e.touches[0].clientX;
      if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx)) {
        touchSteppedRef.current = true;
        step(dy > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      if (queueTimerRef.current) window.clearTimeout(queueTimerRef.current);
    };
  }, [onExit, step]);

  // Lock body scroll while Showcase is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const replayCurrent = () => {
    setBuiltMap((p) => ({ ...p, [idx]: 'idle' }));
    setShownMap((p) => ({ ...p, [idx]: false }));
    window.setTimeout(() => runBuild(idx, true), 40);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#0c0b0b] text-[#efe3cf] select-none"
      role="region"
      aria-label="ANDAAZ SE Drop-Build Culinary Showcase"
    >
      {/* Inline keyframes for the drop-build bloom & drifting steam particles */}
      <style>{`
        @keyframes hearthBloom {
          0% { opacity: 0; transform: scale(0.85); }
          35% { opacity: 0.72; transform: scale(1.06); }
          100% { opacity: 0; transform: scale(1.24); }
        }
        @keyframes dropPlateIn {
          0% { opacity: 0.14; transform: scale(1.09) translateY(-18px); filter: brightness(0.45) blur(3px); }
          45% { opacity: 0.92; transform: scale(1.02) translateY(0); filter: brightness(1.08) blur(0px); }
          100% { opacity: 1; transform: scale(1) translateY(0); filter: brightness(1) blur(0px); }
        }
        @keyframes ingredientDrop {
          0% { opacity: 0; transform: translateY(-22px); }
          30% { opacity: 1; transform: translateY(0); }
          75% { opacity: 0.92; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(6px); }
        }
      `}</style>

      {/* FIXED NAV & SLIDING GOLD-UNDERLINE TABS */}
      <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none">
        <div className="mx-4 sm:mx-10 flex h-16 sm:h-[78px] items-center justify-between border-b border-[#efe3cf]/28 pointer-events-auto">
          <div className="flex items-center gap-4 sm:gap-8">
            <span className="font-serif text-lg sm:text-2xl tracking-[0.26em] text-[#efe3cf] whitespace-nowrap">
              ANDAAZ SE
            </span>
            <div className="hidden lg:flex items-center gap-1 rounded-sm border border-[#efe3cf]/20 p-0.5 text-[11px] tracking-wider uppercase">
              {[
                { id: 'featured' as const, label: 'Signature' },
                { id: 'all' as const, label: `All Photos (${recipes.filter((r) => Boolean(r.imageUrl)).length})` },
                { id: 'fusion' as const, label: 'Fusion' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setCollectionMode(m.id);
                    setIdx(0);
                    idxRef.current = 0;
                    setBuiltMap({});
                    setShownMap({});
                    window.setTimeout(() => runBuild(0, true), 60);
                  }}
                  className={`px-2.5 py-1 rounded-xs transition-colors cursor-pointer whitespace-nowrap ${
                    collectionMode === m.id
                      ? 'bg-[#b9803a] text-[#16120f] font-semibold'
                      : 'text-[#958a80] hover:text-[#efe3cf]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={replayCurrent}
              aria-label="Replay dish build animation"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#efe3cf]/30 px-3 py-1.5 text-xs tracking-wider uppercase text-[#efe3cf]/90 hover:border-[#b9803a] hover:text-[#efe3cf] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              aria-label="Back to museum"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#efe3cf] px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase text-[#16120f] hover:bg-[#e3d2b6] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Archive</span>
            </button>
          </div>
        </div>

        {/* Centered tabs with sliding gold underline */}
        <div className="pointer-events-auto flex justify-center pt-3.5 px-4 overflow-x-auto">
          <div ref={tabsRef} className="relative flex items-center gap-4 sm:gap-8 pb-2.5">
            {dishes.map((d, i) => {
              const active = i === idx;
              return (
                <React.Fragment key={d.recipeId}>
                  {i > 0 && (
                    <i
                      aria-hidden="true"
                      className="h-4 w-px bg-[#efe3cf]/35 shrink-0 hidden sm:block"
                    />
                  )}
                  <button
                    ref={(el) => {
                      tabBtnRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => goTo(i)}
                    className={`px-1 py-1 text-[11px] sm:text-[13px] font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors duration-400 cursor-pointer ${
                      active ? 'text-[#efe3cf]' : 'text-[#958a80] hover:text-[#efe3cf]/80'
                    }`}
                  >
                    {SHORT_LABELS[d.recipeId] || d.dishName}
                  </button>
                </React.Fragment>
              );
            })}

            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[2px] bg-[#b9803a]"
              style={{
                width: `${lineStyle.width}px`,
                transform: `translateX(${lineStyle.x}px)`,
                transition: reducedMotion
                  ? 'none'
                  : 'transform 0.55s cubic-bezier(.65,0,.35,1), width 0.55s cubic-bezier(.65,0,.35,1)',
              }}
            />
          </div>
        </div>
      </header>

      {/* FULL-SCREEN SLIDING TRACK (0.8s eased cubic-bezier(.65,0,.35,1)) */}
      <main
        className="fixed inset-0 will-change-transform"
        style={{
          transform: `translateY(-${idx * 100}vh)`,
          transition: reducedMotion ? 'none' : `transform ${SLIDE_MS}ms cubic-bezier(.65,0,.35,1)`,
        }}
      >
        {dishes.map((dish, i) => {
          const state = builtMap[i] || 'idle';
          const isShown = Boolean(shownMap[i]) || reducedMotion;
          const isSaved = savedIds.includes(dish.recipeId);
          const servingsVal = qty[dish.recipeId] ?? 1;
          const drops = DROP_ELEMENTS[dish.recipeId] || [];

          return (
            <section
              key={dish.recipeId}
              className="relative h-screen w-full overflow-hidden bg-[#0c0b0b]"
              aria-label={dish.dishName}
            >
              {/* Soft top-right radial glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1]"
                style={{
                  background:
                    'radial-gradient(60% 70% at 85% 15%, rgba(46,44,43,0.42), transparent 70%)',
                }}
              />

              {/* 3-Layer Media Stack: start vessel gloom -> bloom/drop choreography -> finished plate */}
              <div className="absolute inset-0">
                {/* Layer 1: Start still (dark ambient vessel stage) */}
                <img
                  src={dish.imageUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute bottom-0 right-0 h-[58%] md:h-full w-full object-cover object-center md:object-[70%_50%] opacity-25 brightness-[0.35] blur-[2px] scale-105"
                />

                {/* Layer 2: Drop-build reveal & finished plate */}
                <img
                  src={dish.imageUrl}
                  alt={dish.dishName}
                  referrerPolicy="no-referrer"
                  className="absolute bottom-0 right-0 h-[58%] md:h-full w-full object-cover object-center md:object-[70%_50%]"
                  style={{
                    opacity: state === 'done' || reducedMotion ? 1 : state === 'building' ? 1 : 0,
                    animation:
                      state === 'building' && !reducedMotion
                        ? 'dropPlateIn 1.85s cubic-bezier(.22,1,.36,1) forwards'
                        : 'none',
                  }}
                />

                {/* Warm hearth / steam light bloom during build beat */}
                {state === 'building' && !reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[2]"
                    style={{
                      background:
                        'radial-gradient(45% 45% at 70% 55%, rgba(235,148,52,0.52), rgba(185,128,58,0.18) 45%, transparent 72%)',
                      animation: 'hearthBloom 1.6s cubic-bezier(.22,1,.36,1) forwards',
                    }}
                  />
                )}

                {/* Choreographed ingredient drop beat indicators on right half */}
                {state === 'building' && !reducedMotion && drops.length > 0 && (
                  <div className="pointer-events-none absolute right-6 md:right-20 top-1/3 z-[3] flex flex-col items-end gap-2.5">
                    {drops.map((ing, dIdx) => (
                      <span
                        key={ing}
                        className="font-serif italic text-sm md:text-lg text-[#efe3cf]/95 tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
                        style={{
                          opacity: 0,
                          animation: `ingredientDrop 0.95s cubic-bezier(.22,1,.36,1) ${dIdx * 0.24}s forwards`,
                        }}
                      >
                        ↓ {ing}
                      </span>
                    ))}
                  </div>
                )}

                {/* Mobile seamless bottom-to-top melt scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 md:hidden z-[2]"
                  style={{
                    top: 'calc(40% - 1px)',
                    height: '30%',
                    background:
                      'linear-gradient(180deg, #0c0b0b 0%, rgba(12,11,11,.85) 28%, rgba(12,11,11,.38) 65%, rgba(12,11,11,0) 100%)',
                  }}
                />
              </div>

              {/* Left copy scrim & top nav scrim for crisp WCAG contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[2]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(12,11,11,0.78) 0%, rgba(12,11,11,0) 28%), linear-gradient(90deg, rgba(12,11,11,0.90) 0%, rgba(12,11,11,0.68) 38%, rgba(12,11,11,0.12) 66%, rgba(12,11,11,0) 85%)',
                }}
              />

              {/* STAGGERED COPY BLOCK (0ms / 50ms / 90ms fade-in on the beat) */}
              <div className="relative z-[4] mx-auto flex h-full max-w-7xl flex-col justify-start pt-32 md:pt-40 px-6 md:px-12 lg:px-16">
                <div className="max-w-lg">
                  <p
                    className="text-xs tracking-[0.18em] uppercase text-[#b9803a]"
                    style={{
                      opacity: isShown ? 1 : 0,
                      transition: reducedMotion ? 'none' : 'opacity 0.35s ease-out 0ms',
                    }}
                  >
                    {dish.state} · {dish.authenticityStatus}
                  </p>

                  {i === 0 ? (
                    <h1
                      className="mt-3 font-serif text-4xl sm:text-6xl lg:text-[72px] font-medium leading-[1.03] tracking-[-0.005em] text-[#efe3cf]"
                      style={{
                        opacity: isShown ? 1 : 0,
                        transition: reducedMotion ? 'none' : 'opacity 0.35s ease-out 0ms',
                      }}
                    >
                      {dish.dishName}
                    </h1>
                  ) : (
                    <h2
                      className="mt-3 font-serif text-4xl sm:text-6xl lg:text-[72px] font-medium leading-[1.03] tracking-[-0.005em] text-[#efe3cf]"
                      style={{
                        opacity: isShown ? 1 : 0,
                        transition: reducedMotion ? 'none' : 'opacity 0.35s ease-out 0ms',
                      }}
                    >
                      {dish.dishName}
                    </h2>
                  )}

                  <p
                    className="mt-4 text-sm sm:text-base leading-relaxed text-[#b9aea2]"
                    style={{
                      opacity: isShown ? 1 : 0,
                      transition: reducedMotion ? 'none' : 'opacity 0.35s ease-out 50ms',
                    }}
                  >
                    {dish.summary}
                  </p>

                  <p
                    className="mt-5 font-mono text-xs sm:text-sm text-[#efe3cf]/85 tabular-nums"
                    style={{
                      opacity: isShown ? 1 : 0,
                      transition: reducedMotion ? 'none' : 'opacity 0.35s ease-out 90ms',
                    }}
                  >
                    {dish.cookingTime || 'Slow-cooked'} · {dish.servings || 'Family batch'} · {dish.dietary}
                  </p>

                  {/* Interactive Controls matching Drop-Build rhythm */}
                  <div
                    className="mt-7 flex flex-wrap items-center gap-3.5"
                    style={{
                      opacity: isShown ? 1 : 0,
                      transition: reducedMotion ? 'none' : 'opacity 0.35s ease-out 90ms',
                    }}
                  >
                    {/* Serving multiplier stepper */}
                    <div className="flex h-12 w-32 items-center justify-between rounded-lg border border-[#efe3cf]/38 px-3.5">
                      <button
                        type="button"
                        aria-label="Less"
                        onClick={() =>
                          setQty((p) => ({ ...p, [dish.recipeId]: Math.max(1, servingsVal - 1) }))
                        }
                        className="p-1 text-[#efe3cf] hover:text-[#b9803a] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-serif text-base tabular-nums">{servingsVal}×</span>
                      <button
                        type="button"
                        aria-label="More"
                        onClick={() =>
                          setQty((p) => ({ ...p, [dish.recipeId]: Math.min(9, servingsVal + 1) }))
                        }
                        className="p-1 text-[#efe3cf] hover:text-[#b9803a] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onExit();
                        onSelectRecipe(dish);
                      }}
                      className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#efe3cf] px-6 text-sm font-medium text-[#16120f] transition-transform duration-150 active:scale-[0.97] hover:bg-[#e5d5bc] cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" />
                      Read Full Recipe
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSave(dish.recipeId)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save recipe'}
                      className={`inline-flex h-12 items-center justify-center rounded-lg border px-3.5 transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#b9803a] bg-[#b9803a]/25 text-[#efe3cf]'
                          : 'border-[#efe3cf]/35 text-[#efe3cf]/85 hover:border-[#efe3cf]'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#b9803a] text-[#b9803a]' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Chevron (steps next, loops to 0 on final dish) */}
              <button
                type="button"
                aria-label={i === dishes.length - 1 ? 'Back to top' : 'Next dish'}
                onClick={() => (i === dishes.length - 1 ? goTo(0) : step(1))}
                className="absolute bottom-6 left-1/2 z-[4] -translate-x-1/2 p-2 opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <svg
                  width="34"
                  height="20"
                  viewBox="0 0 34 20"
                  fill="none"
                  className={i === dishes.length - 1 ? 'rotate-180' : ''}
                >
                  <path d="M2 2l15 15L32 2" stroke="#efe3cf" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </section>
          );
        })}
      </main>
    </div>
  );
}
