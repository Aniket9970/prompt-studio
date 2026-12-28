import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Copy, Check, Lock, Download } from 'lucide-react';
import { useAuth, useClerk } from '@clerk/react';
import { usePrompts } from '../context/PromptsContext';
import { useSubscription } from '../context/SubscriptionContext';
import { canCopyFullPrompt, isOpenSamplePrompt } from '../lib/access';
import { PromptMediaThumbnail } from './PromptMediaThumbnail';
import { getPromptUrl } from '../lib/utils';

export const TrendingSection: React.FC = () => {
  const { prompts, isLoading, getPromptPopularity, trackPromptCopy } = usePrompts();
  const { subscription } = useSubscription();
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const trendingPrompts = useMemo(() => {
    return [...prompts]
      .sort((a, b) => {
        const popDiff = getPromptPopularity(b) - getPromptPopularity(a);
        if (popDiff !== 0) return popDiff;
        return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
      })
      .slice(0, 5);
  }, [prompts, getPromptPopularity]);

  if (isLoading) {
    return (
      <section
        id="trending"
        className="py-16 sm:py-24 bg-canvas border-b border-hairline scroll-mt-20 sm:scroll-mt-24"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-10 w-64 rounded-lg bg-surface animate-pulse mb-10" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 aspect-video rounded-[16px] bg-surface border border-hairline animate-pulse" />
            <div className="lg:col-span-5 rounded-[16px] bg-surface border border-hairline h-[340px] animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  if (trendingPrompts.length === 0) return null;

  const activePrompt = trendingPrompts[selectedIndex] || trendingPrompts[0];
  const activeUnlocked = canCopyFullPrompt(activePrompt, subscription.hasProAccess, Boolean(isSignedIn));
  const activeIsSample = isOpenSamplePrompt(activePrompt);
  const activeHasFullCopyLabel = Boolean(subscription.hasProAccess || isSignedIn || !activeIsSample);

  const handleCopy = (e: React.MouseEvent, id: string, text: string, isSample: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isSample && !isSignedIn && !subscription.hasProAccess) {
      openSignIn();
      return;
    }
    navigator.clipboard.writeText(text);
    trackPromptCopy(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section
      id="trending"
      className="py-16 sm:py-24 bg-canvas border-b border-hairline scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Monochrome Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Featured{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                previews
              </span>
              .
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-sm text-muted max-w-sm">
              Select any build from the list to inspect its full 16:9 motion preview.
            </p>
            <Link
              to="/browse"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-muted transition-colors shrink-0"
            >
              <span>All builds</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Interactive Split Spotlight + Live Preview Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Large 16:9 Spotlight Preview */}
          <div className="lg:col-span-7 flex flex-col rounded-[16px] bg-elevated border border-hairline overflow-hidden card-shadow">
            <Link
              to={getPromptUrl(activePrompt)}
              className="group relative aspect-video bg-surface overflow-hidden block"
            >
              <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.02]">
                <PromptMediaThumbnail
                  key={activePrompt.id}
                  prompt={activePrompt}
                  mode="hero"
                />
              </div>

              <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-black/65 border border-white/15 text-white font-mono text-[10px] uppercase tracking-[0.12em] tabular-nums">
                <span>#0{selectedIndex + 1}</span>
                <span className="text-white/40">/</span>
                <span>{activePrompt.category}</span>
              </div>

              <span className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/65 border border-white/15 text-white font-mono text-[10px] uppercase tracking-[0.12em]">
                <Download className="w-3 h-3" />
                <span>{activeIsSample ? 'SAMPLE' : 'PRO'}</span>
              </span>
            </Link>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5 flex-1">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-muted mb-1">
                  {activePrompt.category} · {activeIsSample ? 'Open Sample' : 'Pro Preview'}
                </p>
                <h3 className="font-display font-medium text-2xl sm:text-[26px] tracking-[-0.03em] text-ink leading-tight mb-1.5">
                  <Link
                    to={getPromptUrl(activePrompt)}
                    className="hover:opacity-80 transition-opacity"
                  >
                    {activePrompt.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted line-clamp-2 max-w-lg leading-relaxed">
                  {activePrompt.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeUnlocked ? (
                  <button
                    type="button"
                    onClick={(e) =>
                      handleCopy(
                        e,
                        activePrompt.id,
                        activePrompt.promptTemplate ||
                          activePrompt.promptSnippet ||
                          activePrompt.description,
                        activeIsSample
                      )
                    }
                    className={`h-10 px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-standard ${
                      copiedId === activePrompt.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-ink text-canvas hover:opacity-90'
                    }`}
                  >
                    {copiedId === activePrompt.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{activeHasFullCopyLabel ? 'Copy Full Prompt' : 'Copy Sample'}</span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="h-10 px-3.5 rounded-full border border-hairline bg-surface text-muted text-xs font-medium inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Pro</span>
                  </span>
                )}
                <Link
                  to={getPromptUrl(activePrompt)}
                  className="h-10 px-4 rounded-full border border-hairline bg-transparent text-ink text-xs font-medium inline-flex items-center gap-1 hover:bg-surface transition-standard"
                >
                  <span>Inspect</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Crisp Hairline Interactive Rail */}
          <div className="lg:col-span-5 flex flex-col rounded-[16px] border border-hairline bg-elevated overflow-hidden divide-y divide-hairline card-shadow">
            {trendingPrompts.map((prompt, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={prompt.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                  className={`group relative w-full flex items-center gap-3.5 p-3.5 text-left transition-colors flex-1 ${
                    isSelected ? 'bg-surface/90' : 'hover:bg-surface/50'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute inset-y-0 left-0 w-[2px] bg-signal" />
                  )}

                  <span
                    className={`font-mono text-xs tabular-nums w-6 text-center shrink-0 ${
                      isSelected ? 'text-ink font-medium' : 'text-muted'
                    }`}
                  >
                    0{idx + 1}
                  </span>

                  {/* 16:9 Live Mini Preview */}
                  <div className="w-28 aspect-video rounded-[8px] overflow-hidden bg-surface border border-hairline shrink-0">
                    <PromptMediaThumbnail
                      prompt={prompt}
                      mode="card"
                      hoverPlayOnly={!isSelected}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted truncate">
                        {prompt.category}
                      </span>
                      <span className="font-mono text-[10px] text-muted tabular-nums">
                        {isOpenSamplePrompt(prompt) ? 'SAMPLE' : 'PRO'}
                      </span>
                    </div>
                    <p className="font-display font-medium text-[15px] leading-snug text-ink truncate">
                      {prompt.title}
                    </p>
                    <p className="text-xs text-muted truncate mt-0.5">
                      {prompt.description}
                    </p>
                  </div>

                  <Link
                    to={getPromptUrl(prompt)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Open ${prompt.title}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-standard ${
                      isSelected
                        ? 'bg-ink text-canvas'
                        : 'text-muted group-hover:text-ink'
                    }`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
