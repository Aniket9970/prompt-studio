import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PromptItem } from '../types';
import { Image as ImageIcon, FileText, Music, BarChart2, Copy, Check, Sparkles, Heart } from 'lucide-react';
import { Tilt } from './motion-primitives/tilt';
import { BorderTrail } from './motion-primitives/border-trail';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth, useClerk } from '@clerk/react';
import { useFavorites } from '../context/FavoritesContext';
import { usePrompts } from '../context/PromptsContext';
import { getSafeMediaUrl, getPromptUrl, isSafeUrl } from '../lib/utils';

interface PromptCardProps {
  prompt: PromptItem;
}

const fallbackIcons: Record<string, React.FC<{ className?: string }>> = {
  Image: ImageIcon,
  FileText: FileText,
  Music: Music,
  BarChart: BarChart2,
};

export const PromptCard: React.FC<PromptCardProps> = ({ prompt }) => {
  const [imageError, setImageError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const FallbackIcon = prompt.fallbackIcon ? fallbackIcons[prompt.fallbackIcon] || ImageIcon : ImageIcon;
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { trackPromptCopy, fetchPromptVideo } = usePrompts();
  const favorited = isFavorite(prompt.id);

  const safeVideoUrl = !videoError ? getSafeMediaUrl(prompt.previewVideo) : undefined;
  const safeImageUrl = prompt.imageUrl && isSafeUrl(prompt.imageUrl) ? prompt.imageUrl : undefined;

  // Viewport tracking to fetch video if needed
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !prompt.previewVideo) {
          fetchPromptVideo(prompt.id);
        }
      },
      { rootMargin: '200px 0px 200px 0px' }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [prompt.id, prompt.previewVideo, fetchPromptVideo]);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(prompt);
  };

  // Ensure continuous autoplay without interruption
  useEffect(() => {
    if (!videoRef.current || !safeVideoUrl) return;
    videoRef.current.play().catch(() => {});
  }, [safeVideoUrl]);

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
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div ref={cardRef} className="h-full w-full">
      <Tilt
        rotationFactor={5}
        isRevese={false}
        className="h-full flex"
      >
        <div
          onMouseEnter={() => {
            if (!prompt.previewVideo) {
              fetchPromptVideo(prompt.id);
            }
          }}
          className="group relative w-full bg-white border border-[#E8E9F0] rounded-[22px] sm:rounded-[28px] overflow-hidden card-shadow flex flex-col hover:-translate-y-1 transition-transform duration-200"
        >
          {/* Subtle animated border trail on popular prompts when hovered */}
          {prompt.isPopular && (
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <BorderTrail
                size={90}
                className="bg-gradient-to-r from-transparent via-[#8AAAFF] to-transparent opacity-80"
                transition={{ repeat: Infinity, duration: 5, ease: 'linear' }}
              />
            </div>
          )}

          {/* Visual / Video Area */}
          <div className="aspect-[16/10] bg-[#EEF0F5] relative overflow-hidden">
            {/* Favourite Button */}
            <button
              type="button"
              onClick={handleToggleFavorite}
              title={favorited ? 'Remove from favourites' : 'Add to favourites'}
              className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center transition-all duration-200 active:scale-90 group/fav"
            >
              <Heart
                className={`w-4 h-4 transition-transform duration-200 group-hover/fav:scale-110 ${
                  favorited ? 'fill-rose-500 text-rose-500' : 'text-white'
                }`}
              />
            </button>

            <Link to={getPromptUrl(prompt)} className="block w-full h-full relative group">
              {safeVideoUrl ? (
                <div className="w-full h-full relative overflow-hidden bg-black/5">
                  {/* Loading shimmer while video initializes */}
                  {!isVideoLoaded && (
                    <div className="absolute inset-0 bg-[#EEF0F5] flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full border-2 border-[#8AAAFF]/30 border-t-[#8AAAFF] animate-spin" />
                    </div>
                  )}
                  <video
                    ref={videoRef}
                    src={safeVideoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onLoadedData={() => {
                      setIsVideoLoaded(true);
                      videoRef.current?.play().catch(() => {});
                    }}
                    onCanPlay={() => {
                      setIsVideoLoaded(true);
                      videoRef.current?.play().catch(() => {});
                    }}
                    onError={() => {
                      setVideoError(true);
                      setIsVideoLoaded(false);
                    }}
                    className={`w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105 ${
                      isVideoLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </div>
              ) : safeImageUrl && !imageError ? (
              <img
                src={safeImageUrl}
                alt={prompt.title}
                onError={() => setImageError(true)}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#1A1A18]/[0.03] via-[#EEF0F5] to-[#E5E7EB] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="w-11 h-11 rounded-2xl bg-white/80 backdrop-blur-sm border border-white/60 shadow-sm flex items-center justify-center text-[#1A1A18]/60 transition-transform duration-300 group-hover:scale-110">
                  <FallbackIcon className="w-5 h-5 text-[#1A1A18]/70" />
                </div>
                <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#1A1A18]/40 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8AAAFF] animate-pulse" />
                  {prompt.model || 'Interactive Prompt'}
                </span>
              </div>
            )}
          </Link>

          {/* Quick Copy Prompt Button overlaid on image */}
          <button
            onClick={handleCopyPrompt}
            type="button"
            title="Copy prompt to clipboard"
            className={`absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-20 flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 shadow-md backdrop-blur-md ${
              copied
                ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                : 'bg-white/95 text-[#1A1A18] hover:bg-white hover:scale-105 active:scale-95 border border-[#E8E9F0]'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="flex items-center gap-1 text-[11px]"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Copied!</span>
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="flex items-center gap-1 text-[11px]"
                >
                  <Copy className="w-3.5 h-3.5 text-[#1A1A18]/60 group-hover:text-[#8AAAFF]" />
                  <span>Copy Prompt</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Tag Pill */}
          <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2 sm:px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-xl text-[9px] sm:text-[10px] font-black tracking-wider text-[#1A1A18] uppercase shadow-sm border border-[#E8E9F0]/60 pointer-events-none z-10 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#8AAAFF]" />
            <span>{prompt.category}</span>
          </div>
        </div>

        {/* Details Area */}
        <div className="p-4 sm:p-6 flex flex-col flex-1 justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#8AAAFF] bg-[#8AAAFF]/10 px-2.5 py-0.5 rounded-full">
                {prompt.typeLabel || prompt.category}
              </span>
            </div>

            <h3 className="font-display font-bold text-sm sm:text-base leading-snug mb-1.5 sm:mb-2 text-[#1A1A18] transition-colors group-hover:text-[#8AAAFF]">
              <Link to={getPromptUrl(prompt)} className="hover:underline underline-offset-2 line-clamp-1">
                {prompt.title}
              </Link>
            </h3>

            <p className="text-xs text-[#6B6D75] line-clamp-2 leading-relaxed mb-3 sm:mb-4">
              {prompt.description}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#F0F1F6] mt-auto">
            <div className="flex items-center gap-2">
              {prompt.creator.avatarUrl ? (
                <img
                  src={prompt.creator.avatarUrl}
                  alt={prompt.creator.name}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover border border-[#E8E9F0]"
                />
              ) : (
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#E8E9F0] flex items-center justify-center text-[10px] font-bold text-[#8B8E9A]">
                  {prompt.creator.name.charAt(0)}
                </div>
              )}
              <span className="text-xs font-semibold text-[#1A1A18]/70">
                @{prompt.creator.handle.replace(/^@+/, '')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                typeof prompt.price === 'number' && prompt.price > 0
                  ? 'text-[#1A1A18] bg-[#F0F1F6]'
                  : 'text-emerald-600 bg-emerald-50'
              }`}>
                {typeof prompt.price === 'number' && prompt.price > 0 ? `$${prompt.price}` : 'FREE'}
              </span>
              <Link
                to={getPromptUrl(prompt)}
                className="text-xs font-bold text-[#1A1A18]/40 hover:text-[#1A1A18] transition-colors"
              >
                Details →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Tilt>
    </div>
  );
};
