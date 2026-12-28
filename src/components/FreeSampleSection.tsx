import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check, ArrowUpRight } from 'lucide-react';
import { usePrompts } from '../context/PromptsContext';
import { isOpenSamplePrompt } from '../lib/access';
import { PromptMediaThumbnail } from './PromptMediaThumbnail';
import { getPromptUrl } from '../lib/utils';

export const FreeSampleSection: React.FC = () => {
  const { prompts, isLoading, trackPromptCopy } = usePrompts();
  const [copied, setCopied] = useState(false);

  const samplePrompt = useMemo(() => {
    return prompts.find((p) => isOpenSamplePrompt(p)) || prompts[0];
  }, [prompts]);

  if (isLoading || !samplePrompt) {
    return (
      <section
        id="sandbox"
        className="py-16 sm:py-24 bg-canvas border-b border-hairline scroll-mt-20 sm:scroll-mt-24"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-10 w-72 rounded-lg bg-surface animate-pulse mb-10" />
          <div className="h-[360px] rounded-[16px] bg-surface border border-hairline animate-pulse" />
        </div>
      </section>
    );
  }

  const fullText = samplePrompt.promptTemplate || samplePrompt.description;
  const excerpt =
    fullText.length > 1350
      ? `${fullText.slice(0, 1350).trim()}\n\n// ... full specification included on copy (${fullText.length.toLocaleString()} chars)`
      : fullText;

  const handleCopySample = () => {
    navigator.clipboard.writeText(fullText);
    trackPromptCopy(samplePrompt.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="sandbox"
      className="py-16 sm:py-24 bg-canvas border-b border-hairline scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Inspect a complete{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                prompt
              </span>
              .
            </h2>
          </div>
          <p className="text-sm text-muted max-w-md leading-relaxed">
            Our one open sample prompt so you can inspect the exact format before paid plans launch. Every other build preview stays locked until release.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[16px] border border-hairline bg-elevated overflow-hidden card-shadow">
          {/* Left: Clean 16:9 Live Preview */}
          <div className="lg:col-span-5 flex flex-col border-b lg:border-b-0 lg:border-r border-hairline">
            <div className="relative aspect-video lg:aspect-auto lg:flex-1 bg-surface overflow-hidden">
              <PromptMediaThumbnail prompt={samplePrompt} mode="hero" />
            </div>

            <div className="p-5 bg-surface/60 border-t border-hairline flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted mb-0.5">
                  {samplePrompt.category} · Free Sample
                </p>
                <p className="font-display font-medium text-base text-ink truncate">
                  {samplePrompt.title}
                </p>
              </div>
              <Link
                to={getPromptUrl(samplePrompt)}
                className="h-9 px-4 rounded-full border border-hairline bg-elevated text-xs font-medium text-ink inline-flex items-center gap-1 shrink-0 hover:bg-surface transition-colors"
              >
                <span>Open</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Clean Monospace Spec Viewer */}
          <div className="lg:col-span-7 bg-[#0D0D10] text-[#E4E4E7] flex flex-col [color-scheme:dark]">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-[#9A9AA6] truncate tabular-nums">
                MASTER_PROMPT.md · {fullText.length.toLocaleString()} chars
              </span>

              <button
                type="button"
                onClick={handleCopySample}
                className={`h-8 px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-standard ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F4F4F5] text-[#09090B] hover:bg-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied full prompt</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy full sample</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-auto max-h-[380px] flex-1">
              <pre className="whitespace-pre-wrap font-mono text-[12px] sm:text-[13px] leading-[1.68] text-[#D4D4D8]">
                {excerpt}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
