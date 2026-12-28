import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PromptItem } from '../types';
import { Copy, Check, Heart, ArrowUpRight } from 'lucide-react';
import { useAuth, useClerk } from '@clerk/react';
import { useFavorites } from '../context/FavoritesContext';
import { usePrompts } from '../context/PromptsContext';
import { getPromptUrl } from '../lib/utils';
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

  const favorited = isFavorite(prompt.id);
  const isPaid = typeof prompt.price === 'number' && prompt.price > 0;
  const priceLabel = isPaid ? `$${prompt.price}` : 'FREE';
  const promptUrl = getPromptUrl(prompt);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(prompt);
  };

  const handleCopyPrompt = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSignedIn) {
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
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/65 text-white font-mono text-[9px] uppercase tracking-[0.12em] border border-white/10">
            {prompt.category}
          </span>
        </Link>

        <div className="flex-1 min-w-0 py-0.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {prompt.typeLabel || prompt.model}
            </span>
            <span className="text-hairline">·</span>
            <span className="text-xs text-muted truncate">
              @{prompt.creator.handle.replace(/^@+/, '')}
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
          <span className="font-mono text-xs tabular-nums text-muted">{priceLabel}</span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? 'Remove from favourites' : 'Add to favourites'}
              className="w-9 h-9 rounded-full border border-hairline bg-canvas flex items-center justify-center text-muted hover:text-rose-500 hover:border-rose-500/30 transition-colors"
            >
              <Heart className={`w-3.5 h-3.5 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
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
    <article className="group h-full flex flex-col bg-elevated border border-hairline rounded-[16px] overflow-hidden card-shadow hover:border-ink/30 transition-all duration-200">
      {/* Exact 16:9 Website Preview Frame */}
      <div className="relative aspect-video bg-surface overflow-hidden">
        <Link to={promptUrl} className="block w-full h-full">
          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <PromptMediaThumbnail prompt={prompt} mode="card" />
          </div>
          {/* Bottom-only crisp hover scrim */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
        </Link>

        {/* Top-left Favorite Button */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          title={favorited ? 'Remove from favourites' : 'Add to favourites'}
          aria-label={favorited ? 'Remove from favourites' : 'Add to favourites'}
          className="absolute top-2.5 left-2.5 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 flex items-center justify-center transition-colors"
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              favorited ? 'fill-rose-500 text-rose-500' : 'text-white'
            }`}
          />
        </button>

        {/* Top-right Category Tag */}
        <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-md bg-black/60 border border-white/10 text-white font-mono text-[10px] uppercase tracking-[0.1em] pointer-events-none">
          {prompt.category}
        </span>

        {/* Bottom-right Quick Copy Pill */}
        <button
          type="button"
          onClick={handleCopyPrompt}
          className={`absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
            copied
              ? 'bg-emerald-600 text-white opacity-100'
              : 'bg-white text-[#09090B] hover:bg-[#F4F4F5] opacity-100 md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0'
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
              <span>Copy Prompt</span>
            </>
          )}
        </button>
      </div>

      {/* Quiet, High-Contrast Footer */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-display font-medium text-[16px] leading-snug text-ink truncate">
              <Link to={promptUrl} className="hover:opacity-80 transition-opacity">
                {prompt.title}
              </Link>
            </h3>
            <span className="font-mono text-[10px] tabular-nums text-muted shrink-0">
              {priceLabel}
            </span>
          </div>

          <p className="text-[13px] text-muted line-clamp-2 leading-relaxed">
            {prompt.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-hairline mt-auto text-xs">
          <span className="text-muted truncate">
            @{prompt.creator.handle.replace(/^@+/, '')}
          </span>
          <Link
            to={promptUrl}
            className="inline-flex items-center gap-1 font-medium text-ink/80 hover:text-ink transition-colors shrink-0 group/link"
          >
            <span>Inspect</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
