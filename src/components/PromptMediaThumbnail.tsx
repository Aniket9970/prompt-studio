import React, { useEffect, useRef, useState } from 'react';
import { PromptItem } from '../types';
import { usePrompts } from '../context/PromptsContext';
import { useTheme } from '../context/ThemeContext';
import { getSafeMediaUrl, isSafeUrl } from '../lib/utils';
import { Box, Image as ImageIcon, FileText, Music, BarChart2, Play } from 'lucide-react';

interface PromptMediaThumbnailProps {
  prompt: PromptItem;
  mode?: 'card' | 'thumb' | 'hero';
  forcePaused?: boolean;
  controls?: boolean;
  hoverPlayOnly?: boolean;
  videoUrlOverride?: string;
  imageUrlOverride?: string;
  fit?: 'cover' | 'contain';
  className?: string;
}

const fallbackIcons: Record<string, React.FC<{ className?: string }>> = {
  Image: ImageIcon,
  FileText: FileText,
  Music: Music,
  BarChart: BarChart2,
};

/**
 * Shared media renderer eliminating blank video boxes and broken thumbnails.
 * Uses IntersectionObserver to play only visible clips and fade smoothly on loadeddata.
 */
export const PromptMediaThumbnail: React.FC<PromptMediaThumbnailProps> = ({
  prompt,
  mode = 'card',
  forcePaused = false,
  controls = false,
  hoverPlayOnly = false,
  videoUrlOverride,
  imageUrlOverride,
  fit = 'cover',
  className = '',
}) => {
  const { fetchPromptVideo } = usePrompts();
  const { motionPaused } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [inView, setInView] = useState(mode === 'hero');
  const [isHovered, setIsHovered] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [imageError, setImageError] = useState(false);

  const rawVideo = videoUrlOverride !== undefined ? videoUrlOverride : prompt.previewVideo;
  const rawImage = imageUrlOverride !== undefined ? imageUrlOverride : prompt.imageUrl;
  const fitClass = fit === 'contain' ? 'object-contain bg-black' : 'object-cover';

  const safeVideoUrl = !videoError ? getSafeMediaUrl(rawVideo) : undefined;
  const safeImageUrl = !imageError && rawImage && isSafeUrl(rawImage) ? rawImage : undefined;
  const FallbackIcon = prompt.fallbackIcon ? fallbackIcons[prompt.fallbackIcon] || Box : Box;

  // Observe visibility to lazy-fetch video URL and gate playback
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = entry.isIntersecting;
        setInView(visible);
        if (visible && !rawVideo) {
          fetchPromptVideo(prompt.id);
        }
      },
      { rootMargin: mode === 'thumb' ? '60px 0px' : '160px 0px', threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prompt.id, rawVideo, fetchPromptVideo, mode]);

  // Reset loaded/error state when source changes
  useEffect(() => {
    setIsVideoLoaded(false);
    setVideoError(false);
  }, [rawVideo]);

  useEffect(() => {
    setImageError(false);
  }, [rawImage]);

  // Gate playback to viewport visibility, user motion settings, and hover rules
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !safeVideoUrl || mode === 'thumb') return;

    const shouldPlay =
      inView &&
      !forcePaused &&
      (!motionPaused || controls) &&
      (!hoverPlayOnly || isHovered);

    if (shouldPlay) {
      video.play().catch(() => {});
    } else if (!controls) {
      video.pause();
    }
  }, [inView, forcePaused, motionPaused, hoverPlayOnly, isHovered, safeVideoUrl, mode, controls]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        setIsHovered(true);
        if (!rawVideo) fetchPromptVideo(prompt.id);
      }}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative w-full h-full overflow-hidden bg-surface ${className}`}
    >
      {/* Subtle architectural placeholder underneath media so no card ever flashes black/blank */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface via-canvas to-hairline/40 flex flex-col items-center justify-center p-3 text-center">
        <div
          className={`${
            mode === 'thumb' ? 'w-7 h-7 rounded-lg' : 'w-11 h-11 rounded-2xl'
          } bg-elevated/80 border border-hairline flex items-center justify-center text-muted`}
        >
          <FallbackIcon className={mode === 'thumb' ? 'w-3.5 h-3.5' : 'w-5 h-5'} />
        </div>
        {mode !== 'thumb' && (
          <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted/80 line-clamp-1">
            {prompt.category || prompt.model}
          </span>
        )}
      </div>

      {/* Poster / Static Image Layer */}
      {safeImageUrl && (
        <img
          src={safeImageUrl}
          alt={prompt.title}
          loading={mode === 'hero' ? 'eager' : 'lazy'}
          onError={() => setImageError(true)}
          className={`absolute inset-0 w-full h-full ${fitClass} transition-opacity duration-500 ${
            safeVideoUrl && isVideoLoaded && mode !== 'thumb' ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}

      {/* Video Layer */}
      {safeVideoUrl && (mode !== 'thumb' || !safeImageUrl) && (
        <video
          ref={videoRef}
          src={mode === 'thumb' ? `${safeVideoUrl}#t=0.5` : safeVideoUrl}
          poster={safeImageUrl}
          autoPlay={mode === 'hero' && !motionPaused}
          muted={!controls}
          loop
          playsInline
          controls={controls}
          preload={mode === 'hero' ? 'auto' : 'metadata'}
          onLoadedData={() => setIsVideoLoaded(true)}
          onCanPlay={() => setIsVideoLoaded(true)}
          onError={() => {
            setVideoError(true);
            setIsVideoLoaded(false);
          }}
          className={`absolute inset-0 w-full h-full ${fitClass} transition-opacity duration-500 ${
            isVideoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Small subtle indicator when motion is paused on card mode */}
      {mode === 'card' && motionPaused && safeVideoUrl && (
        <div
          aria-hidden="true"
          className="absolute bottom-2.5 left-2.5 z-10 w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center border border-white/15 pointer-events-none"
        >
          <Play className="w-3 h-3 fill-white ml-0.5" />
        </div>
      )}
    </div>
  );
};
