import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'motion/react';
import { usePrompts } from '../context/PromptsContext';
import { useTheme } from '../context/ThemeContext';
import { PromptMediaThumbnail } from './PromptMediaThumbnail';
import { getPromptUrl } from '../lib/utils';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const STACK_ITEMS = [
  'CLAUDE',
  'CURSOR',
  'CHATGPT CANVAS',
  'GEMINI CANVAS',
  'BOLT',
  'LOVABLE',
  'V0',
  'THREE.JS',
  'WEBGL',
  'LENIS',
];

export const Hero: React.FC<HeroProps> = ({ searchQuery, onSearchChange }) => {
  const { prompts, getPromptPopularity } = usePrompts();
  const { motionPaused, scrollToTarget } = useTheme();
  const navigate = useNavigate();

  const stagePrompts = useMemo(() => {
    const withVideo = prompts.filter((p) => Boolean(p.previewVideo));
    const pool = withVideo.length >= 3 ? withVideo : prompts;
    return [...pool]
      .sort((a, b) => getPromptPopularity(b) - getPromptPopularity(a))
      .slice(0, 3);
  }, [prompts, getPromptPopularity]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (motionPaused || stagePrompts.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stagePrompts.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [motionPaused, stagePrompts.length]);

  const activePrompt = stagePrompts[activeIndex] || stagePrompts[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      scrollToTarget('#featured', -80);
    }
  };

  return (
    <section className="relative hero-studio-light pt-10 sm:pt-14 lg:pt-20 pb-10 sm:pb-14 border-b border-hairline overflow-x-clip">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Editorial Copy & Search */}
          <div className="lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-5"
            >
              3D WebGL &amp; Motion Prompt Foundry
            </motion.p>

            {/* The ONE intentional Instrument Serif italic accent on the page (monochrome silver, never loud blue) */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-medium text-[clamp(2.65rem,5.4vw,4.85rem)] leading-[0.95] tracking-[-0.04em] text-ink mb-6 max-w-[13.5ch]"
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
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="text-[15px] sm:text-base text-muted leading-[1.6] max-w-[44ch] mb-7"
            >
              Deterministic single-file 3D, WebGL, and scroll-motion specifications engineered to compile cleanly on the first pass in Claude, Cursor, Bolt, Lovable, v0, and Gemini.
            </motion.p>

            {/* Clean Architectural Search Input */}
            <motion.form
              onSubmit={handleSearchSubmit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-lg mb-6"
            >
              <div className="flex items-center p-1.5 rounded-xl bg-surface border border-hairline focus-within:border-signal transition-colors">
                <Search className="w-4 h-4 text-muted ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search 3D scenes, heroes, portfolios, shaders..."
                  className="flex-1 min-w-0 bg-transparent px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-8 px-3.5 rounded-lg bg-elevated hover:bg-hairline/70 border border-hairline text-xs font-medium text-ink transition-colors shrink-0"
                >
                  Search
                </button>
              </div>
            </motion.form>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3 mb-9"
            >
              <Link
                to="/browse"
                id="hero-browse"
                className="h-11 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-standard"
              >
                <span>Explore Library</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToTarget('#sandbox', -80)}
                id="hero-sample"
                className="h-11 px-5 rounded-full border border-hairline bg-transparent text-ink text-sm font-medium inline-flex items-center gap-2 hover:bg-surface transition-standard"
              >
                <span>Try Free Sample</span>
                <ArrowDownRight className="w-4 h-4 text-muted" />
              </button>
            </motion.div>

            {/* Honest Quiet Fact Row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted pt-5 border-t border-hairline">
              <span className="inline-flex items-center gap-2">
                <strong className="font-mono font-medium text-ink tabular-nums">
                  {prompts.length}
                </strong>
                Verified builds
              </span>
              <span className="text-hairline hidden sm:inline">·</span>
              <span>Single-file specs</span>
              <span className="text-hairline hidden sm:inline">·</span>
              <span>60–120fps motion tested</span>
            </div>
          </div>

          {/* Right: Clean Museum-Framed 16:9 Live Preview Stage (Zero Fake Browser Chrome Dots) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            {activePrompt && (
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

                  {/* Bottom-only crisp editorial scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                  <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4 text-white z-10">
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 block mb-0.5">
                        {activePrompt.category}
                      </span>
                      <p className="font-display font-medium text-lg sm:text-xl leading-tight truncate">
                        {activePrompt.title}
                      </p>
                    </div>
                    <span className="shrink-0 h-8 px-3.5 rounded-full bg-white text-[#09090B] text-xs font-medium inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-0.5">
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
                        className={`relative px-3.5 py-3 text-left transition-colors ${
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
                        <span className="text-xs font-medium truncate block">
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
        <div className="mt-12 sm:mt-14 pt-6 border-t border-hairline overflow-hidden relative">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-canvas to-transparent z-10 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-canvas to-transparent z-10 pointer-events-none"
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
