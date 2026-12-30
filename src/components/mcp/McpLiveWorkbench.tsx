import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Copy, Check, RotateCcw, Terminal } from 'lucide-react';
import { usePrompts } from '../../context/PromptsContext';
import { useTheme } from '../../context/ThemeContext';
import { PromptItem } from '../../types';
import { PromptMediaThumbnail } from '../PromptMediaThumbnail';
import { getPromptUrl } from '../../lib/utils';

const MCP_ENDPOINT = 'https://www.propromptstudio.in/api/mcp';

interface WorkbenchScenario {
  id: string;
  index: string;
  tabLabel: string;
  badge?: string;
  userPrompt: string;
  toolChain: string[];
  resultSummary: string;
  preferredTitles: string[];
  preferredCategories: string[];
}

const SCENARIOS: WorkbenchScenario[] = [
  {
    id: 'hero',
    index: '01',
    tabLabel: '3D Hero',
    userPrompt:
      'Pull a 3D hero Master Prompt and scaffold it with exact typography tokens and scroll motion.',
    toolChain: ['search_prompts', 'get_prompt'],
    resultSummary: 'unlocked · 6 layers · tokens, bounds, shaders, motion, media, checks',
    preferredTitles: ['Orbit Lilly Flower', 'Overnight Camp', 'STILL MIND', 'PLANETARY PULSE'],
    preferredCategories: ['hero'],
  },
  {
    id: 'landing',
    index: '02',
    tabLabel: 'Landing Page',
    userPrompt:
      'Find a complete landing page spec and adapt all sections with my brand copy and palette.',
    toolChain: ['list_categories', 'get_prompt'],
    resultSummary: 'unlocked · 6 layers · full section cadence, responsive breakpoints',
    preferredTitles: ['Anchor AI Landing', 'Wayfinder', 'INTELLIGENCE LAYER'],
    preferredCategories: ['landing page', 'saas'],
  },
  {
    id: 'webgl',
    index: '03',
    tabLabel: 'WebGL Scene',
    userPrompt:
      'Fetch a WebGL / Three.js Master Prompt with inline shader math and reduced-motion fallbacks.',
    toolChain: ['search_prompts', 'get_prompt'],
    resultSummary: 'unlocked · verbatim GLSL/Three.js engine · single-rAF timing',
    preferredTitles: ['Caste and Render', 'Feathers Atlas', 'Design world', 'Space planet'],
    preferredCategories: ['3d', '3d website'],
  },
  {
    id: 'sample',
    index: '04',
    tabLabel: 'Free Sample',
    badge: 'No Key',
    userPrompt:
      'Fetch the open Solaire Atlas free sample with no API key and inspect its architecture layers.',
    toolChain: ['whoami', 'get_prompt'],
    resultSummary: 'free_sample · 0 auth required · full MASTER_PROMPT.md returned',
    preferredTitles: ['Solaire Atlas', 'Playful Idea', 'Flower Motion'],
    preferredCategories: ['all', 'hero'],
  },
];

export const McpLiveWorkbench: React.FC = () => {
  const { prompts, isLoading } = usePrompts();
  const { motionPaused } = useTheme();

  const [activeIndex, setActiveIndex] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [traceStep, setTraceStep] = useState<0 | 1 | 2>(motionPaused ? 2 : 0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Match each scenario to a distinct real prompt with video preview when available
  const matchedPrompts = useMemo<(PromptItem | undefined)[]>(() => {
    if (!prompts.length) return SCENARIOS.map(() => undefined);

    const usedIds = new Set<string>();
    const withVideo = prompts.filter((p) => Boolean(p.previewVideo));
    const pool = withVideo.length >= SCENARIOS.length ? withVideo : prompts;

    return SCENARIOS.map((scenario) => {
      for (const targetTitle of scenario.preferredTitles) {
        const lower = targetTitle.toLowerCase();
        const hit = pool.find(
          (p) => !usedIds.has(p.id) && p.title.toLowerCase().includes(lower)
        );
        if (hit) {
          usedIds.add(hit.id);
          return hit;
        }
      }

      for (const targetCat of scenario.preferredCategories) {
        const hit = pool.find(
          (p) =>
            !usedIds.has(p.id) &&
            (p.category || '').toLowerCase() === targetCat.toLowerCase()
        );
        if (hit) {
          usedIds.add(hit.id);
          return hit;
        }
      }

      const fallback = pool.find((p) => !usedIds.has(p.id)) || pool[0];
      if (fallback) usedIds.add(fallback.id);
      return fallback;
    });
  }, [prompts]);

  // Subtle staggered MCP trace reveal on scenario switch or Replay
  useEffect(() => {
    if (motionPaused) {
      setTraceStep(2);
      return;
    }
    setTraceStep(0);
    const t1 = window.setTimeout(() => setTraceStep(1), 240);
    const t2 = window.setTimeout(() => setTraceStep(2), 560);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [activeIndex, replayNonce, motionPaused]);

  const activeScenario = SCENARIOS[activeIndex];
  const activePrompt = matchedPrompts[activeIndex];

  const handleSelectScenario = (idx: number) => {
    setActiveIndex(idx);
    setReplayNonce((n) => n + 1);
  };

  const handleReplay = () => {
    setReplayNonce((n) => n + 1);
  };

  const handleCopyPrompt = useCallback(async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  }, []);

  const claudeUrl = useMemo(() => {
    const ref = activePrompt?.title ? ` (reference "${activePrompt.title}")` : '';
    const msg = `${activeScenario.userPrompt}${ref}\n\nUse the ProPrompt Studio MCP server at ${MCP_ENDPOINT}.`;
    return `https://claude.ai/new?q=${encodeURIComponent(msg)}`;
  }, [activeScenario.userPrompt, activePrompt?.title]);

  return (
    <div className="rounded-[20px] border border-hairline bg-elevated overflow-hidden card-shadow flex flex-col">
      {/* Top Architectural Status Bar */}
      <div className="px-4 py-2.5 bg-surface/80 border-b border-hairline flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
          <span className="font-mono text-[11px] text-ink truncate">
            propromptstudio · Streamable HTTP
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-block font-mono text-[10px] text-muted px-2 py-0.5 rounded-full bg-elevated border border-hairline tabular-nums">
            200 OK · 6-layer spec
          </span>
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay MCP trace"
            className="inline-flex items-center gap-1 h-6 px-2 rounded-md text-[11px] font-mono text-muted hover:text-ink hover:bg-elevated border border-transparent hover:border-hairline transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Replay</span>
          </button>
        </div>
      </div>

      {/* Upper Clean 16:9 Live Preview Stage (unobstructed artwork) */}
      <div className="relative aspect-video bg-[#09090B] overflow-hidden border-b border-hairline">
        <div className="absolute inset-0">
          {isLoading || !activePrompt ? (
            <div className="w-full h-full bg-surface animate-pulse" />
          ) : (
            <PromptMediaThumbnail
              key={activePrompt.id}
              prompt={activePrompt}
              mode="hero"
              className="!bg-[#09090B]"
            />
          )}
        </div>

        {/* Quiet bottom scrim mirroring Hero.tsx museum frame */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none"
        />

        {activePrompt && (
          <div className="absolute inset-x-4 bottom-3.5 z-10 flex items-end justify-between gap-3 text-white">
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/70 block mb-0.5">
                {activePrompt.category}
                {activeScenario.badge ? ` · ${activeScenario.badge}` : ''}
              </span>
              <p className="font-display font-medium text-sm sm:text-base leading-tight truncate">
                {activePrompt.title}
              </p>
            </div>
            <Link
              to={getPromptUrl(activePrompt)}
              className="shrink-0 h-8 px-3 rounded-full bg-white text-[#09090B] text-[11px] font-medium inline-flex items-center gap-1 hover:bg-white/90 transition-colors"
            >
              <span>Inspect Spec</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Lower Animated Agent-to-MCP Trace Panel */}
      <div className="bg-[#0D0D10] text-[#E4E4E7] [color-scheme:dark] p-4 sm:p-5 space-y-3.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeScenario.id}-${replayNonce}`}
            initial={motionPaused ? false : { opacity: 0.6 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            {/* Row 1: USER prompt */}
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-11 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A9AA6] pt-0.5">
                USER
              </span>
              <p className="text-xs sm:text-[13px] text-[#F4F4F5] leading-relaxed">
                &ldquo;{activeScenario.userPrompt}&rdquo;
              </p>
            </div>

            {/* Row 2: MCP Tool Call Chain */}
            <div
              className={`flex items-start gap-3 transition-opacity duration-300 ${
                traceStep >= 1 ? 'opacity-100' : 'opacity-25'
              }`}
            >
              <span className="shrink-0 w-11 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6E9BFF] pt-1">
                MCP
              </span>
              <div className="min-w-0 space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeScenario.toolChain.map((tool, i) => (
                    <React.Fragment key={tool}>
                      <code className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 font-mono text-[11px] text-[#E4E4E7]">
                        <Terminal className="w-3 h-3 text-[#6E9BFF]" />
                        {tool}
                      </code>
                      {i < activeScenario.toolChain.length - 1 && (
                        <span className="font-mono text-[11px] text-[#71717A]">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <p
                  className={`font-mono text-[11px] text-[#9A9AA6] leading-snug transition-opacity duration-300 ${
                    traceStep >= 2 ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="text-emerald-400">✓</span> {activeScenario.resultSummary}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Trace Panel Footer Actions */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyPrompt(activeScenario.id, activeScenario.userPrompt)}
              className="h-8 px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-[11px] font-medium text-[#F4F4F5] inline-flex items-center gap-1.5 transition-colors"
            >
              {copiedId === activeScenario.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied prompt</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy prompt</span>
                </>
              )}
            </button>

            <a
              href={claudeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-3 rounded-full bg-transparent hover:bg-white/[0.06] border border-white/12 text-[11px] font-medium text-[#D4D4D8] hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              <span>Try in Claude</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          <span className="font-mono text-[10px] text-[#71717A] tabular-nums">
            {activeScenario.index} / 0{SCENARIOS.length}
          </span>
        </div>
      </div>

      {/* Bottom Hairline 4-Tab Scenario Strip (matching Hero.tsx signature switcher) */}
      <div
        role="tablist"
        aria-label="MCP workbench scenarios"
        className="grid grid-cols-2 sm:grid-cols-4 border-t border-hairline bg-surface/70"
      >
        {SCENARIOS.map((scenario, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={scenario.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => handleSelectScenario(idx)}
              className={`relative px-3 py-2.5 sm:px-3.5 sm:py-3 text-left transition-colors border-hairline ${
                idx % 2 === 1 ? 'border-l' : ''
              } ${idx >= 2 ? 'border-t sm:border-t-0' : ''} ${
                idx > 0 ? 'sm:border-l' : ''
              } ${
                isActive
                  ? 'bg-elevated text-ink'
                  : 'text-muted hover:text-ink hover:bg-elevated/50'
              }`}
            >
              {isActive && (
                <span className="absolute inset-x-0 top-0 h-[2px] bg-signal" />
              )}
              <span className="font-mono text-[10px] text-muted tabular-nums block mb-0.5">
                {scenario.index}
              </span>
              <span className="text-[11px] sm:text-xs font-medium truncate block">
                {scenario.tabLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
