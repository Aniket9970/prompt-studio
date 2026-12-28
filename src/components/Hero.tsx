import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { usePrompts } from '../context/PromptsContext';
import { useTheme } from '../context/ThemeContext';
import { PromptMediaThumbnail } from './PromptMediaThumbnail';
import { getPromptUrl } from '../lib/utils';

interface HeroProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
}

const STACK_ITEMS = [
  'CLAUDE',
  'CURSOR',
  'CODEX',
  'ANTIGRAVITY',
  'BOLT',
  'LOVABLE',
  'V0',
  'THREE.JS',
  'WEBGL',
  'LENIS',
];

export const Hero: React.FC<HeroProps> = ({ selectedCategory, onSelectCategory }) => {
  const { prompts, isLoading, getPromptPopularity } = usePrompts();
  const { motionPaused, scrollToTarget } = useTheme();

  const stagePrompts = useMemo(() => {
    const withVideo = prompts.filter((p) => Boolean(p.previewVideo));
    const pool = withVideo.length >= 3 ? withVideo : prompts;
    return [...pool]
      .sort((a, b) => getPromptPopularity(b) - getPromptPopularity(a))
      .slice(0, 3);
  }, [prompts, getPromptPopularity]);

  // Real categories derived directly from live loaded prompts (no empty filter chips)
  const quickCategories = useMemo(() => {
    if (isLoading) return [];
    const counts = new Map<string, number>();
    prompts.forEach((p) => {
      const cat = (p.category || '').trim();
      if (!cat) return;
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [prompts, isLoading]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (motionPaused || stagePrompts.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stagePrompts.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [motionPaused, stagePrompts.length]);

  const activePrompt = stagePrompts[activeIndex] || stagePrompts[0];

  const handleFilterClick = (category: string | null) => {
    onSelectCategory(category);
    scrollToTarget('#featured', -80);
  };

  return (
    <section className="relative hero-studio-light pt-8 sm:pt-14 lg:pt-20 pb-10 sm:pb-14 border-b border-hairline overflow-x-clip">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Clean Editorial Copy, Filter Chips & ONE Primary CTA */}
          <div className="lg:col-span-6">
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-medium text-[clamp(2.35rem,5.4vw,4.65rem)] leading-[0.98] tracking-[-0.04em] text-ink mb-5 max-w-[13.5ch]"
            >
              Master prompts that ship like a{' '}
              <span className="font-editorial italic font-normal text-[1.16em] text-muted tracking-normal">
                studio
              </span>
              .
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-[15px] sm:text-base text-muted leading-[1.6] max-w-[44ch] mb-6"
            >
              Single-file 3D, WebGL, and scroll-motion prompt specs formatted for Claude, Cursor, Codex, Antigravity, Bolt, Lovable, and v0.
            </motion.p>

            {/* Quick Category Filter Chips (replaces search bar for compact curated catalog) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-7 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap"
            >
              {isLoading ? (
                <>
                  <span className="h-8 w-16 rounded-full bg-surface border border-hairline animate-pulse shrink-0" />
                  <span className="h-8 w-14 rounded-full bg-surface border border-hairline animate-pulse shrink-0" />
                  <span className="h-8 w-20 rounded-full bg-surface border border-hairline animate-pulse shrink-0" />
                  <span className="h-8 w-18 rounded-full bg-surface border border-hairline animate-pulse shrink-0" />
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleFilterClick(null)}
                    className={`shrink-0 h-8 px-3.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-standard whitespace-nowrap ${
                      selectedCategory === null
                        ? 'bg-ink text-canvas border-ink'
                        : 'bg-surface border-hairline text-ink/80 hover:text-ink hover:border-ink/30'
                    }`}
                  >
                    <span>All</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        selectedCategory === null ? 'text-canvas/65' : 'text-muted'
                      }`}
                    >
                      {prompts.length}
                    </span>
                  </button>
                  {quickCategories.map((cat) => {
                    const isActive =
                      selectedCategory?.toLowerCase() === cat.name.toLowerCase();
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => handleFilterClick(isActive ? null : cat.name)}
                        className={`shrink-0 h-8 px-3.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-standard whitespace-nowrap ${
                          isActive
                            ? 'bg-ink text-canvas border-ink'
                            : 'bg-surface border-hairline text-ink/80 hover:text-ink hover:border-ink/30'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span
                          className={`font-mono text-[10px] tabular-nums ${
                            isActive ? 'text-canvas/65' : 'text-muted'
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </motion.div>

            {/* Single Unmistakable Primary Action */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mb-8"
            >
              <Link
                to="/browse"
                id="hero-browse"
                className="h-11 px-7 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard w-full sm:w-auto"
              >
                <span>Explore Library</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>

            {/* Honest Factual Metadata Row (skeleton while loading to prevent count flicker) */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted pt-5 border-t border-hairline">
              <span className="inline-flex items-center gap-2">
                {isLoading ? (
                  <span className="inline-block w-6 h-3.5 rounded bg-surface animate-pulse" />
                ) : (
                  <strong className="font-mono font-medium text-ink tabular-nums">
                    {prompts.length}
                  </strong>
                )}
                Live previews
              </span>
              <span className="text-hairline hidden sm:inline">·</span>
              <span>Single-file specs</span>
              <span className="text-hairline hidden sm:inline">·</span>
              <span>1 open free sample</span>
            </div>
          </div>

          {/* Right: Clean Museum-Framed 16:9 Live Preview Stage */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            {isLoading || !activePrompt ? (
              <div className="rounded-[16px] bg-elevated border border-hairline overflow-hidden card-shadow">
                <div className="aspect-video bg-surface animate-pulse" />
                <div className="grid grid-cols-3 divide-x divide-hairline border-t border-hairline bg-surface/70">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="px-3.5 py-3 space-y-1.5">
                      <div className="w-5 h-2.5 rounded bg-hairline/60 animate-pulse" />
                      <div className="w-4/5 h-3 rounded bg-hairline/60 animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-[16px] bg-elevated border border-hairline overflow-hidden card-shadow">
                <Link
                  to={getPromptUrl(activePrompt)}
                  className="group relative block aspect-video bg-surface overflow-hidden"
                >
                  <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.02]">
                    <PromptMediaThumbnail
                      key={activePrompt.id}
                      prompt={activePrompt}
                      mode="hero"
                    />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 h-24 sm:h-28 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                  <div className="absolute inset-x-4 sm:inset-x-5 bottom-3.5 sm:bottom-4 flex items-end justify-between gap-3 text-white z-10">
                    <div className="min-w-0">
                      <span className="text-[11px] text-white/75 block mb-0.5">
                        {activePrompt.category}
                      </span>
                      <p className="font-display font-medium text-base sm:text-xl leading-tight truncate">
                        {activePrompt.title}
                      </p>
                    </div>
                    <span className="shrink-0 h-8 px-3 sm:px-3.5 rounded-full bg-white text-[#09090B] text-xs font-medium inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-0.5">
                      <span>Inspect</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>

                {/* Minimal Hairline Switcher */}
                <div className="grid grid-cols-3 divide-x divide-hairline border-t border-hairline bg-surface/70">
                  {stagePrompts.map((p, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`relative px-3 py-2.5 sm:px-3.5 sm:py-3 text-left transition-colors ${
                          isSelected
                            ? 'bg-elevated text-ink'
                            : 'text-muted hover:text-ink hover:bg-elevated/50'
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute inset-x-0 top-0 h-[2px] bg-signal" />
                        )}
                        <span className="font-mono text-[10px] text-muted tabular-nums block mb-0.5">
                          0{idx + 1}
                        </span>
                        <span className="text-[11px] sm:text-xs font-medium truncate block">
                          {p.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Quiet Monochrome Stack Strip */}
        <div className="mt-10 sm:mt-14 pt-6 border-t border-hairline overflow-hidden relative">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-canvas to-transparent z-10 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-canvas to-transparent z-10 pointer-events-none"
          />
          <div className="animate-pps-marquee items-center gap-10">
            {[...STACK_ITEMS, ...STACK_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="font-mono text-[11px] tracking-[0.18em] text-muted/70 whitespace-nowrap flex items-center gap-10"
              >
                <span>{item}</span>
                <span className="text-hairline">/</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
