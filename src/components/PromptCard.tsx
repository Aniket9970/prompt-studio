import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PromptItem } from '../types';
import { Copy, Check, Heart, ArrowUpRight, Lock, Download } from 'lucide-react';
import { useAuth, useClerk } from '@clerk/react';
import { useFavorites } from '../context/FavoritesContext';
import { usePrompts } from '../context/PromptsContext';
import { useSubscription } from '../context/SubscriptionContext';
import { getPromptUrl } from '../lib/utils';
import { canCopyFullPrompt, isOpenSamplePrompt } from '../lib/access';
import { PromptMediaThumbnail } from './PromptMediaThumbnail';

interface PromptCardProps {
  prompt: PromptItem;
  variant?: 'grid' | 'list';
}

export const PromptCard: React.FC<PromptCardProps> = ({ prompt, variant = 'grid' }) => {
  const [copied, setCopied] = useState(false);
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { trackPromptCopy } = usePrompts();
  const { subscription } = useSubscription();

  const favorited = isFavorite(prompt.id);
  const isSample = isOpenSamplePrompt(prompt);
  const isUnlocked = canCopyFullPrompt(prompt, subscription.hasProAccess, Boolean(isSignedIn));
  const hasFullCopyLabel = Boolean(subscription.hasProAccess || isSignedIn || !isSample);
  const badgeLabel = subscription.hasProAccess
    ? subscription.plan === 'lifetime'
      ? '∞'
      : 'PRO'
    : isSample
    ? 'SAMPLE'
    : isSignedIn
    ? 'FREE'
    : 'PRO';
  const promptUrl = getPromptUrl(prompt);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(prompt);
  };

  const handleCopyPrompt = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isUnlocked) return;

    if (!isSample && !isSignedIn && !subscription.hasProAccess) {
      openSignIn();
      return;
    }

    const textToCopy = prompt.promptTemplate || prompt.promptSnippet || prompt.description;
    navigator.clipboard.writeText(textToCopy);
    trackPromptCopy(prompt.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (variant === 'list') {
    return (
      <article className="group bg-elevated border border-hairline rounded-[14px] p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5 hover:border-ink/30 transition-standard">
        <Link
          to={promptUrl}
          className="relative w-full sm:w-56 aspect-video shrink-0 rounded-[10px] overflow-hidden bg-surface"
        >
          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <PromptMediaThumbnail prompt={prompt} mode="card" />
          </div>
          <span
            title="Source code download (Pro)"
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 border border-white/15 text-white flex items-center justify-center backdrop-blur-sm"
          >
            <Download className="w-3.5 h-3.5" />
          </span>
        </Link>

        <div className="flex-1 min-w-0 py-0.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {prompt.category}
            </span>
            <span className="text-hairline">·</span>
            <span className="font-mono text-[10px] text-muted">
              {badgeLabel}
            </span>
          </div>
          <h3 className="font-display font-medium text-lg text-ink leading-tight mb-1 truncate">
            <Link to={promptUrl} className="hover:opacity-80 transition-opacity">
              {prompt.title}
            </Link>
          </h3>
          <p className="text-sm text-muted line-clamp-2 max-w-2xl leading-relaxed">
            {prompt.description}
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-hairline shrink-0">
          <span
            className={`font-mono text-[10px] px-2 py-0.5 rounded border leading-none ${
              isSample
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-hairline bg-surface text-muted'
            }`}
          >
            {badgeLabel}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? 'Remove from favourites' : 'Add to favourites'}
              className="w-9 h-9 rounded-full border border-hairline bg-canvas flex items-center justify-center text-muted hover:text-rose-500 hover:border-rose-500/30 transition-colors"
            >
              <Heart className={`w-3.5 h-3.5 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            {isUnlocked ? (
              <button
                type="button"
                onClick={handleCopyPrompt}
                className={`h-9 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-standard ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-ink text-canvas hover:opacity-90'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            ) : (
              <Link
                to={promptUrl}
                className="h-9 px-3.5 rounded-full border border-hairline text-xs font-medium text-muted hover:text-ink hover:bg-surface flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Preview</span>
              </Link>
            )}
            <Link
              to={promptUrl}
              className="h-9 px-3.5 rounded-full border border-hairline text-xs font-medium text-ink hover:bg-surface flex items-center gap-1 transition-colors"
            >
              <span>Open</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      {/* Pure Edge-to-Edge 16:9 Website Preview Frame */}
      <div className="relative aspect-video rounded-[12px] overflow-hidden bg-surface border border-hairline group-hover:border-ink/30 transition-colors duration-200">
        <Link to={promptUrl} className="block w-full h-full">
          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <PromptMediaThumbnail prompt={prompt} mode="card" />
          </div>
          {/* Bottom-only crisp hover scrim (desktop hover only so phone artwork stays 100% clean) */}
          <div className="hidden md:block absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
        </Link>

        {/* Top-right subtle Download Code icon indicator inside every preview */}
        <Link
          to={promptUrl}
          title={isSample ? 'Open sample & source code details' : 'Full source code download (Pro)'}
          aria-label="Download full code"
          className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 backdrop-blur-sm text-white/90 hover:text-white flex items-center justify-center transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
        </Link>

        {/* Bottom-left Favorite Button (desktop hover; phone accesses cleanly on detail page) */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          title={favorited ? 'Remove from favourites' : 'Add to favourites'}
          aria-label={favorited ? 'Remove from favourites' : 'Add to favourites'}
          className={`hidden md:flex absolute bottom-2.5 left-2.5 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 items-center justify-center transition-all duration-200 ${
            favorited
              ? 'opacity-100'
              : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              favorited ? 'fill-rose-500 text-rose-500' : 'text-white'
            }`}
          />
        </button>

        {/* Bottom-right Action Pill (desktop hover — Copy for open sample / Lock for others) */}
        {isUnlocked ? (
          <button
            type="button"
            onClick={handleCopyPrompt}
            className={`hidden md:flex absolute bottom-2.5 right-2.5 z-20 items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              copied
                ? 'bg-emerald-600 text-white opacity-100'
                : 'bg-white text-[#09090B] hover:bg-[#F4F4F5] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{hasFullCopyLabel ? 'Copy Full Prompt' : 'Copy Sample'}</span>
              </>
            )}
          </button>
        ) : (
          <Link
            to={promptUrl}
            className="hidden md:flex absolute bottom-2.5 right-2.5 z-20 items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-black/70 border border-white/20 text-white backdrop-blur-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
          >
            <Lock className="w-3 h-3" />
            <span>Preview</span>
          </Link>
        )}
      </div>

      {/* MotionSites-Style Single-Line Minimal Caption */}
      <div className="pt-3 px-0.5 flex items-center justify-between gap-3">
        <h3 className="text-[15px] font-medium text-ink truncate leading-snug">
          <Link to={promptUrl} className="hover:opacity-75 transition-opacity">
            {prompt.title}
          </Link>
        </h3>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted truncate max-w-[90px]">
            {prompt.category}
          </span>
          <span
            className={`font-mono text-[10px] px-1.5 py-0.5 rounded border leading-none tabular-nums ${
              isSample
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-hairline bg-surface text-muted'
            }`}
          >
            {badgeLabel}
          </span>
        </div>
      </div>
    </article>
  );
};
