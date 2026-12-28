import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { usePrompts } from '../context/PromptsContext';
import { useTheme } from '../context/ThemeContext';
import { getPromptUrl, getSafeMediaUrl, isSafeUrl } from '../lib/utils';
import { PromptItem } from '../types';

/**
 * Art-Gallery 16:9 (1920x1080) Widescreen Infinite Horizontal Reel
 * Pure GPU-composited single-rAF engine:
 * - Zero layout/width/height/clip-path mutations inside rAF (transform-only 120fps)
 * - Exact 16:9 website preview cards so desktop builds are never cropped sideways
 * - Brisk, silky continuous glide + Left/Right arrow impulse + hold-to-accelerate + drag inertia
 * - Section & horizontal viewport video gating for zero decoder stutter
 */
export const GalleryReelSection: React.FC = () => {
  const { prompts, isLoading } = usePrompts();
  const { motionPaused } = useTheme();
  const navigate = useNavigate();

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Measured once on mount/resize (never inside rAF)
  const metricsRef = useRef({
    stageW: 1280,
    cardW: 512,
    cardH: 288,
    gap: 24,
  });

  // Physics & change-cached flags strictly in refs (zero React re-renders per frame)
  const offsetRef = useRef(0);
  const velocityRef = useRef(-115);
  const dirRef = useRef<-1 | 1>(-1);
  const hoveredRef = useRef(false);
  const inSectionViewRef = useRef(false);
  const draggingRef = useRef(false);
  const dragLastXRef = useRef(0);
  const dragLastTimeRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const holdDirRef = useRef<-1 | 0 | 1>(0);
  const visibleFlagsRef = useRef<boolean[]>([]);
  const playingFlagsRef = useRef<boolean[]>([]);

  const [direction, setDirection] = useState<-1 | 1>(-1);
  const [cardDims, setCardDims] = useState({ w: 512, h: 288 });

  // Ensure seamless infinite wrap even on ultrawide monitors
  const reelItems: PromptItem[] = useMemo(() => {
    if (prompts.length === 0) return [];
    const targetMin = 10;
    const result: PromptItem[] = [];
    while (result.length < Math.max(prompts.length, targetMin)) {
      result.push(...prompts);
    }
    return result.slice(0, Math.max(prompts.length, targetMin));
  }, [prompts]);

  // Measure stage width via ResizeObserver and compute exact 16:9 (1920x1080) site card dimensions
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateMetrics = () => {
      const w = stage.clientWidth || window.innerWidth || 1280;
      let cardW = 528;
      let gap = 24;
      if (w < 640) {
        cardW = 304;
        gap = 14;
      } else if (w < 1024) {
        cardW = 432;
        gap = 20;
      }
      const cardH = Math.round((cardW * 9) / 16); // Exact 16:9 (1080/1920)
      metricsRef.current = { stageW: w, cardW, cardH, gap };
      setCardDims((prev) => (prev.w === cardW && prev.h === cardH ? prev : { w: cardW, h: cardH }));
    };

    updateMetrics();
    const ro = new ResizeObserver(updateMetrics);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Track vertical visibility of the gallery section so offscreen videos pause cleanly
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0].isIntersecting;
        inSectionViewRef.current = isVisible;
        if (!isVisible) {
          for (let i = 0; i < videoRefs.current.length; i++) {
            const v = videoRefs.current[i];
            if (v && playingFlagsRef.current[i]) {
              v.pause();
              playingFlagsRef.current[i] = false;
            }
          }
        }
      },
      { rootMargin: '220px 0px' }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  // Single GPU-composited rAF loop (transform-only — zero layout/paint thrash)
  useEffect(() => {
    if (reelItems.length === 0) return;

    visibleFlagsRef.current = new Array(reelItems.length).fill(false);
    playingFlagsRef.current = new Array(reelItems.length).fill(false);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const { stageW, cardW, gap } = metricsRef.current;
      const stride = cardW + gap;
      const totalTrack = stride * reelItems.length;

      // Brisk, buttery velocity integration with exponential decay
      if (!draggingRef.current) {
        if (holdDirRef.current !== 0) {
          const targetHold = holdDirRef.current * 720;
          velocityRef.current += (targetHold - velocityRef.current) * (1 - Math.exp(-9 * dt));
        } else {
          const targetDrift =
            motionPaused || hoveredRef.current ? 0 : dirRef.current * 115;
          velocityRef.current += (targetDrift - velocityRef.current) * (1 - Math.exp(-5.5 * dt));
        }
        offsetRef.current += velocityRef.current * dt;
      }

      // Seamless modulo wrap
      offsetRef.current = ((offsetRef.current % totalTrack) + totalTrack) % totalTrack;

      const halfTrack = totalTrack * 0.5;
      const halfStage = stageW * 0.5;
      const invHalfStage = 1 / Math.max(halfStage, 480);
      const isCompact = stageW < 640;
      const sectionVisible = inSectionViewRef.current;

      for (let i = 0; i < reelItems.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let rawX = i * stride + offsetRef.current;
        rawX = ((rawX % totalTrack) + totalTrack) % totalTrack;
        if (rawX > halfTrack) rawX -= totalTrack;

        const x = halfStage + rawX - cardW * 0.5;
        const inHorizontalView = x + cardW > -140 && x < stageW + 140;

        // Change-cached visibility writes (avoid per-frame style recalc)
        if (visibleFlagsRef.current[i] !== inHorizontalView) {
          visibleFlagsRef.current[i] = inHorizontalView;
          el.style.opacity = inHorizontalView ? '1' : '0';
          el.style.pointerEvents = inHorizontalView ? 'auto' : 'none';
        }

        if (inHorizontalView) {
          const norm = Math.max(-1.25, Math.min(1.25, rawX * invHalfStage));
          const absN = Math.abs(norm);
          // Subtle concave gallery wall curve on GPU compositor (rotateY + gentle vertical arc + scale)
          const rotY = norm * (isCompact ? -10 : -16);
          const arcY = absN * absN * (isCompact ? -8 : -16) + (isCompact ? 14 : 24);
          const scale = 1 - absN * (isCompact ? 0.03 : 0.045);

          el.style.transform = `translate3d(${x.toFixed(2)}px, ${arcY.toFixed(2)}px, 0) perspective(1600px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        }

        // Strict video decode gating: only play the 3-4 visible cards near center
        const vid = videoRefs.current[i];
        if (vid) {
          const shouldPlay =
            sectionVisible &&
            !motionPaused &&
            inHorizontalView &&
            Math.abs(rawX) < stageW * 0.65;

          if (playingFlagsRef.current[i] !== shouldPlay) {
            playingFlagsRef.current[i] = shouldPlay;
            if (shouldPlay) {
              vid.play().catch(() => {});
            } else {
              vid.pause();
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reelItems, motionPaused]);

  const nudgeDirection = (dir: -1 | 1) => {
    dirRef.current = dir;
    setDirection(dir);
    // Snappy momentum burst smoothly gliding ~1 widescreen site card across
    velocityRef.current = dir * 1050;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    draggingRef.current = true;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    dragDistanceRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - dragLastXRef.current;
    const dt = Math.max((now - dragLastTimeRef.current) / 1000, 0.008);

    offsetRef.current += dx;
    dragDistanceRef.current += Math.abs(dx);
    const instantVel = dx / dt;
    velocityRef.current = Math.max(-1600, Math.min(1600, instantVel));
    if (Math.abs(dx) > 2) {
      dirRef.current = dx > 0 ? 1 : -1;
    }

    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = now;
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDirection(dirRef.current);
  };

  const handleCardClick = (prompt: PromptItem) => {
    if (dragDistanceRef.current < 8) {
      navigate(getPromptUrl(prompt));
    }
  };

  if (reelItems.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="py-16 sm:py-24 bg-surface/40 border-b border-hairline overflow-x-clip relative scroll-mt-20 sm:scroll-mt-24"
    >
      {/* Header + Tactile Arrow Controls */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Walk the full{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                gallery
              </span>
              .
            </h2>
            <p className="mt-2.5 text-sm text-muted max-w-lg leading-relaxed">
              Every build framed in native 16:9 widescreen. Drag horizontally, hover to inspect, or steer left and right with the arrows.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="hidden sm:inline-block font-mono text-[11px] text-muted mr-2 tabular-nums">
              {direction === -1 ? 'Right → Left' : 'Left → Right'}
            </span>

            <button
              type="button"
              onClick={() => nudgeDirection(1)}
              onPointerDown={() => {
                holdDirRef.current = 1;
                dirRef.current = 1;
                setDirection(1);
              }}
              onPointerUp={() => (holdDirRef.current = 0)}
              onPointerLeave={() => (holdDirRef.current = 0)}
              aria-label="Scroll gallery left to right"
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-standard ${
                direction === 1
                  ? 'bg-ink text-canvas border-ink'
                  : 'bg-elevated text-ink border-hairline hover:border-ink/40'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => nudgeDirection(-1)}
              onPointerDown={() => {
                holdDirRef.current = -1;
                dirRef.current = -1;
                setDirection(-1);
              }}
              onPointerUp={() => (holdDirRef.current = 0)}
              onPointerLeave={() => (holdDirRef.current = 0)}
              aria-label="Scroll gallery right to left"
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-standard ${
                direction === -1
                  ? 'bg-ink text-canvas border-ink'
                  : 'bg-elevated text-ink border-hairline hover:border-ink/40'
              }`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 16:9 GPU-Composited Curved Gallery Track */}
      <div
        ref={stageRef}
        onMouseEnter={() => (hoveredRef.current = true)}
        onMouseLeave={() => {
          hoveredRef.current = false;
          holdDirRef.current = 0;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') nudgeDirection(1);
          if (e.key === 'ArrowRight') nudgeDirection(-1);
        }}
        aria-label="Infinite 16:9 art gallery reel — drag or use arrow keys to browse"
        style={{ height: `${cardDims.h + 52}px` }}
        className="relative w-full cursor-grab active:cursor-grabbing select-none overflow-hidden touch-pan-y focus:outline-none"
      >
        {/* Subtle edge vignettes */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-canvas via-canvas/40 to-transparent z-20 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-canvas via-canvas/40 to-transparent z-20 pointer-events-none"
        />

        {reelItems.map((prompt, idx) => {
          const safeVideo = getSafeMediaUrl(prompt.previewVideo);
          const safeImg =
            prompt.imageUrl && isSafeUrl(prompt.imageUrl) ? prompt.imageUrl : undefined;

          return (
            <div
              key={`${prompt.id}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => handleCardClick(prompt)}
              style={{
                width: `${cardDims.w}px`,
                height: `${cardDims.h}px`,
                willChange: 'transform',
                backfaceVisibility: 'hidden',
                opacity: 0,
              }}
              className="group absolute top-0 left-0 rounded-[14px] overflow-hidden bg-elevated border border-hairline hover:border-ink/35 shadow-card cursor-pointer transition-[border-color] duration-200"
            >
              {/* Pure 16:9 Website Video Surface */}
              <div className="relative w-full h-full bg-[#111113]">
                {safeImg && (
                  <img
                    src={safeImg}
                    alt={prompt.title}
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                {safeVideo && (
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={safeVideo}
                    poster={safeImg}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}

                {/* Top-right Download Code badge */}
                <span
                  title="Full code download (Pro)"
                  className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-black/55 border border-white/15 backdrop-blur-sm text-white/90 flex items-center justify-center pointer-events-none"
                >
                  <Download className="w-3.5 h-3.5" />
                </span>

                {/* Crisp Bottom-Only Scrim */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                {/* Clean Gallery Caption */}
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white z-10 pointer-events-none">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/70 block mb-0.5 truncate">
                      {prompt.category}
                    </span>
                    <p className="font-display font-medium text-sm sm:text-base leading-tight truncate">
                      {prompt.title}
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-white group-hover:text-[#09090B]">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quiet bottom legend */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mt-4 flex items-center justify-between text-[11px] font-mono text-muted">
        <span>Drag · Hover to pause · Use ← / → arrows</span>
        <span className="tabular-nums">
          16:9 · {isLoading ? '—' : prompts.length} live builds
        </span>
      </div>
    </section>
  );
};
