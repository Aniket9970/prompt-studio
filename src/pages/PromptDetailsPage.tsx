import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Info,
  Copy,
  Check,
  ChevronDown,
  Share2,
  Lock,
  Monitor,
  Tablet,
  Smartphone,
  Video,
  Maximize2,
  Minimize2,
  Download,
  BadgeCheck,
  ArrowRight,
  Layers,
  Globe,
  Zap,
} from 'lucide-react';
import { usePrompts } from '../context/PromptsContext';
import { PromptCard } from '../components/PromptCard';
import { PromptMediaThumbnail } from '../components/PromptMediaThumbnail';
import { useFavorites } from '../context/FavoritesContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth, useClerk } from '@clerk/react';
import { getSafeMediaUrl, extractPromptId, getPromptUrl, isSafeUrl } from '../lib/utils';
import { canCopyFullPrompt, isOpenSamplePrompt } from '../lib/access';
import { SEO } from '../components/SEO';
import { getCategorySlug } from '../data/categories';
import { trackEvent } from '../lib/analytics';

type PreviewDevice = 'video' | 'desktop' | 'tablet' | 'phone';

const AntigravityLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <path
      d="M8 1.5L13.5 13H10.7L8 7.2L5.3 13H2.5L8 1.5Z"
      fill="currentColor"
    />
    <path
      d="M4.2 14.5C5.6 13.4 10.4 13.4 11.8 14.5"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
  </svg>
);

const ClaudeLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <path
      d="M8 1.5V14.5M1.5 8H14.5M3.4 3.4L12.6 12.6M12.6 3.4L3.4 12.6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="8" cy="8" r="1.5" fill="currentColor" />
  </svg>
);

const CodexLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <rect x="1.75" y="2.25" width="12.5" height="11.5" rx="2.5" stroke="currentColor" strokeWidth="1.35" />
    <path
      d="M5 6.25L7.1 8L5 9.75M8.5 9.75H11"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CursorLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <path
      d="M8 1.5L13.75 4.8V11.2L8 14.5L2.25 11.2V4.8L8 1.5Z"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />
    <path
      d="M8 1.5L13.75 4.8L8 8.2L2.25 4.8L8 1.5Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <path d="M8 8.2V14.5" stroke="currentColor" strokeWidth="1.25" />
  </svg>
);

const BUILDER_TOOLS = [
  { id: 'Antigravity', label: 'Antigravity', Icon: AntigravityLogo },
  { id: 'Claude', label: 'Claude', Icon: ClaudeLogo },
  { id: 'Codex', label: 'Codex', Icon: CodexLogo },
  { id: 'Cursor', label: 'Cursor', Icon: CursorLogo },
] as const;

export const PromptDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    prompts,
    isLoading,
    getPromptById,
    trackPromptCopy,
    trackPromptView,
    fetchPromptVideo,
    fetchPromptTemplateFallback,
  } = usePrompts();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { subscription } = useSubscription();
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [infoOpen, setInfoOpen] = useState(false);
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);
  const [copiedState, setCopiedState] = useState<string | null>(null);
  const [remixText, setRemixText] = useState('');
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isFullscreenFallback, setIsFullscreenFallback] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const copyMenuRef = useRef<HTMLDivElement>(null);

  const cleanId = extractPromptId(id);
  const prompt = cleanId ? getPromptById(cleanId) : id ? getPromptById(id) : prompts[0];

  const relatedPrompts = useMemo(() => {
    if (!prompt) return [];
    const others = prompts.filter((p) => p.id !== prompt.id);
    const sameCat = others.filter(
      (p) => p.category.toLowerCase() === prompt.category.toLowerCase()
    );
    const rest = others.filter(
      (p) => p.category.toLowerCase() !== prompt.category.toLowerCase()
    );
    return [...sameCat, ...rest].slice(0, 6);
  }, [prompts, prompt]);

  useEffect(() => {
    if (prompt?.id) {
      trackPromptView(prompt.id);
      trackEvent('prompt_viewed', { prompt_id: prompt.id, category: prompt.category });
      if (!prompt.previewVideo) fetchPromptVideo(prompt.id);
      if (!prompt.promptTemplate) fetchPromptTemplateFallback(prompt.id);
    }
  }, [
    prompt?.id,
    prompt?.category,
    prompt?.previewVideo,
    prompt?.promptTemplate,
    trackPromptView,
    fetchPromptVideo,
    fetchPromptTemplateFallback,
  ]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (infoRef.current && !infoRef.current.contains(e.target as Node)) setInfoOpen(false);
      if (copyMenuRef.current && !copyMenuRef.current.contains(e.target as Node))
        setCopyMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreenFallback(false);
        setInfoOpen(false);
        setCopyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  if (isLoading && !prompt) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-canvas px-6 py-20 text-center">
        <div className="w-8 h-8 border-2 border-ink border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          Loading build spec...
        </p>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-canvas px-6 py-20 text-center">
        <SEO title="Prompt Not Found" noIndex />
        <h1 className="font-display text-3xl font-medium text-ink mb-2">Prompt Not Found</h1>
        <p className="text-sm text-muted max-w-md mx-auto mb-8">
          This prompt does not exist or has been removed from the studio catalog.
        </p>
        <Link
          to="/browse"
          className="h-11 px-6 rounded-full bg-ink text-canvas text-xs font-medium inline-flex items-center"
        >
          Explore Library
        </Link>
      </div>
    );
  }

  const isSample = isOpenSamplePrompt(prompt);
  const isUnlocked = canCopyFullPrompt(prompt, subscription.hasProAccess, Boolean(isSignedIn));
  const hasFullCopyLabel = Boolean(subscription.hasProAccess || isSignedIn || !isSample);
  const badgeLabel = subscription.hasProAccess
    ? subscription.plan === 'lifetime'
      ? 'UNLIMITED'
      : 'PRO'
    : isSample
    ? 'OPEN SAMPLE'
    : isSignedIn
    ? 'FREE'
    : 'PRO';
  const fullPromptText = prompt.promptTemplate || prompt.promptSnippet || prompt.description;
  const snippetText = prompt.promptSnippet || fullPromptText.slice(0, 600);
  const favorited = isFavorite(prompt.id);
  const safeImage =
    prompt.imageUrl && isSafeUrl(prompt.imageUrl) ? prompt.imageUrl : undefined;
  const hasTabletMedia = Boolean(prompt.previewVideoTablet || prompt.imageUrlTablet);
  const hasMobileMedia = Boolean(prompt.previewVideoMobile || prompt.imageUrlMobile);
  const activeVideoUrl =
    device === 'tablet'
      ? prompt.previewVideoTablet || prompt.previewVideo
      : device === 'phone'
      ? prompt.previewVideoMobile || prompt.previewVideo
      : prompt.previewVideo;
  const activeImageUrl =
    device === 'tablet'
      ? prompt.imageUrlTablet || prompt.imageUrl
      : device === 'phone'
      ? prompt.imageUrlMobile || prompt.imageUrl
      : prompt.imageUrl;
  const safeActiveVideo = getSafeMediaUrl(activeVideoUrl);
  const safeActiveImage =
    activeImageUrl && isSafeUrl(activeImageUrl) ? activeImageUrl : undefined;
  const promptUrl = getPromptUrl(prompt);

  const requireAuthAndCopy = (text: string, label: string, toastMsg?: string) => {
    if (!isUnlocked) {
      setShowUpgradePrompt(true);
      showToast('Log in to copy free — or unlock Studio Pro.');
      return;
    }
    if (!isSample && !isSignedIn && !subscription.hasProAccess) {
      openSignIn();
      return;
    }
    navigator.clipboard.writeText(text);
    trackPromptCopy(prompt.id);
    trackEvent('prompt_copied', {
      prompt_id: prompt.id,
      tool: label,
      is_sample: isSample,
    });
    setCopiedState(label);
    if (toastMsg) showToast(toastMsg);
    setTimeout(() => setCopiedState(null), 2000);
  };

  const handleCopyRemix = (e: React.FormEvent) => {
    e.preventDefault();
    const twist = remixText.trim();
    if (!twist) {
      requireAuthAndCopy(fullPromptText, 'full', 'Full prompt copied to clipboard');
      return;
    }
    const remixed = `${fullPromptText}\n\n---\n## USER CUSTOMIZATION OVERRIDE\nAdapt the build above with these exact changes while preserving the architecture, animation physics, and polish:\n${twist}\n`;
    requireAuthAndCopy(
      remixed,
      'remix',
      'Copied Master Prompt with your custom remix instructions!'
    );
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: prompt.title, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    navigator.clipboard.writeText(shareUrl);
    showToast('Prompt link copied to clipboard');
  };

  const handleToggleFavFromMenu = () => {
    toggleFavorite(prompt);
    setCopyMenuOpen(false);
    showToast(favorited ? 'Removed from favourites' : 'Saved to favourites');
  };

  const handleFullscreen = () => {
    setIsFullscreenFallback((prev) => !prev);
  };

  const handleDownloadCode = () => {
    if (!subscription.hasProAccess) {
      setShowUpgradePrompt((prev) => !prev);
      return;
    }

    const codeUrl = (prompt as unknown as { codeUrl?: string }).codeUrl;
    if (codeUrl && isSafeUrl(codeUrl)) {
      window.open(codeUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening source code package download...');
      return;
    }

    navigator.clipboard.writeText(fullPromptText);
    trackPromptCopy(prompt.id);
    showToast(
      'Full source code package will be linked here shortly — prompt copied to clipboard in the meantime'
    );
  };

  // Real, context-aware web/3D/AI use cases derived from the prompt's category & format
  const dynamicUseCases = [
    {
      icon: Globe,
      title: `${prompt.category} Production Launches`,
      body: `Deploy directly as a flagship ${prompt.typeLabel || 'interactive web experience'} with responsive viewport framing, crisp scroll pacing, and clean semantic structure.`,
    },
    {
      icon: Layers,
      title: 'Client Pitches & Rapid Prototypes',
      body: `Paste into Antigravity, Claude, Codex, or Cursor to deliver live interactive directions in minutes instead of static Figma screenshots.`,
    },
    {
      icon: Zap,
      title: 'Design System & Motion Foundation',
      body: `Reuse its typography ratios, surface contrast, and GPU-friendly animation timing as the base system for multi-page product sites.`,
    },
  ];

  const deviceWrapperClass =
    device === 'phone'
      ? `h-[92%] ${hasMobileMedia ? 'aspect-[390/844]' : 'aspect-[9/16]'} rounded-[24px] border-[5px] border-[#1E1E1C] shadow-2xl`
      : device === 'tablet'
      ? `h-[90%] ${hasTabletMedia ? 'aspect-[3/4]' : 'aspect-[4/3]'} rounded-[18px] border-[4px] border-[#1E1E1C] shadow-xl`
      : 'w-full h-full rounded-none border-0';

  const categorySlug = getCategorySlug(prompt.category);
  const fullPromptPageUrl = `https://www.propromptstudio.in${promptUrl}`;
  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: 'https://www.propromptstudio.in/',
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Browse',
      item: 'https://www.propromptstudio.in/browse',
    },
  ];
  if (categorySlug) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: prompt.category,
      item: `https://www.propromptstudio.in/category/${categorySlug}`,
    });
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: prompt.title,
    item: fullPromptPageUrl,
  });

  const promptOffer = isSample
    ? {
        '@type': 'Offer',
        price: '0.00',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: fullPromptPageUrl,
      }
    : {
        '@type': 'Offer',
        price: '9.00',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: fullPromptPageUrl,
        description:
          'Included with Studio Pro ($9/month after 30-day free trial) or Unlimited Lifetime ($149 one-time).',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '9.00',
          priceCurrency: 'USD',
          billingDuration: 1,
          unitCode: 'MON',
        },
      };

  const promptSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${fullPromptPageUrl}#product`,
        name: prompt.title,
        description: prompt.description,
        category: prompt.category,
        image: safeImage || 'https://www.propromptstudio.in/og-image.png',
        offers: promptOffer,
        brand: {
          '@type': 'Brand',
          name: prompt.creator?.name || 'propromptstudio',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ],
  };

  return (
    <main className="bg-canvas text-ink pb-24 sm:pb-32">
      <SEO
        title={`${prompt.title} — Master Prompt`}
        description={`${prompt.description} Formatted for AI builders by @${prompt.creator.handle}.`}
        canonical={promptUrl}
        image={safeImage}
        type="product"
        schema={promptSchema}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#141413] text-[#F7F6F2] text-xs font-medium shadow-xl border border-white/10 whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Split Hero Workspace (True 16:9 Stage / Compact Action Card) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-5"
        >
          <Link to="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/browse" className="hover:text-ink transition-colors">
            Browse
          </Link>
          {categorySlug && (
            <>
              <span>/</span>
              <Link
                to={`/category/${categorySlug}`}
                className="hover:text-ink transition-colors"
              >
                {prompt.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-ink truncate max-w-[260px]">{prompt.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: True 16:9 (1920x1080) Interactive Preview Stage */}
          <div className="lg:col-span-8">
            <div
              className={
                isFullscreenFallback
                  ? 'fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8'
                  : 'w-full'
              }
              onClick={isFullscreenFallback ? () => setIsFullscreenFallback(false) : undefined}
            >
              <div
                ref={stageRef}
                onClick={isFullscreenFallback ? (e) => e.stopPropagation() : undefined}
                className={
                  isFullscreenFallback
                    ? 'relative aspect-video w-full max-w-[1440px] max-h-[85vh] rounded-[14px] bg-[#09090B] border border-white/15 overflow-hidden flex items-center justify-center shadow-2xl'
                    : 'relative aspect-video w-full rounded-[14px] bg-surface border border-hairline overflow-hidden flex items-center justify-center card-shadow'
                }
              >
                {/* Floating Top-Left Back Pill */}
                <button
                  type="button"
                  onClick={() =>
                    isFullscreenFallback
                      ? setIsFullscreenFallback(false)
                      : window.history.length > 1
                      ? navigate(-1)
                      : navigate('/browse')
                  }
                  className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-20 h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 backdrop-blur-md text-white text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 sm:gap-1.5 transition-standard"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isFullscreenFallback ? 'Close' : 'Back'}</span>
                </button>

                {/* Floating Top-Right Like Pill */}
                <button
                  type="button"
                  onClick={() => toggleFavorite(prompt)}
                  className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 backdrop-blur-md text-white text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 sm:gap-1.5 transition-standard tabular-nums"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      favorited ? 'fill-rose-500 text-rose-500' : 'text-white'
                    }`}
                  />
                  <span>{(prompt.likes || 0) + (favorited ? 1 : 0)}</span>
                </button>

                {/* Viewport-Resizing Preview Frame */}
                <div
                  className={`relative overflow-hidden bg-[#121211] transition-all duration-300 ease-out flex items-center justify-center ${deviceWrapperClass}`}
                >
                  {device === 'video' && safeActiveVideo ? (
                    <video
                      key={safeActiveVideo}
                      src={safeActiveVideo}
                      poster={safeActiveImage}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <PromptMediaThumbnail
                      key={`${prompt.id}-${device}`}
                      prompt={prompt}
                      mode="hero"
                      videoUrlOverride={activeVideoUrl}
                      imageUrlOverride={activeImageUrl}
                      fit="contain"
                    />
                  )}
                </div>

                {/* Floating Bottom Capsule Toolbar */}
                <div className="absolute bottom-2 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 p-0.5 sm:p-1 rounded-full bg-black/65 border border-white/15 backdrop-blur-md text-white shadow-lg max-w-[94%] overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'video', label: 'Video', icon: Video },
                      { id: 'desktop', label: 'Desktop', icon: Monitor },
                      { id: 'tablet', label: 'Tablet', icon: Tablet },
                      { id: 'phone', label: 'Phone', icon: Smartphone },
                    ] as const
                  ).map(({ id: modeId, label, icon: Icon }) => {
                    const active = device === modeId;
                    return (
                      <button
                        key={modeId}
                        type="button"
                        onClick={() => setDevice(modeId)}
                        className={`h-7 sm:h-8 px-2.5 sm:px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 transition-standard whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#141413]'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{label}</span>
                      </button>
                    );
                  })}
                  <span className="w-px h-3.5 sm:h-4 bg-white/20 mx-0.5 sm:mx-1" />
                  <button
                    type="button"
                    onClick={handleDownloadCode}
                    aria-label="Download full code"
                    title="Download full code (Pro)"
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleFullscreen}
                    aria-label={isFullscreenFallback ? 'Exit fullscreen preview' : 'Toggle fullscreen preview'}
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    {isFullscreenFallback ? (
                      <Minimize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Elevated Action & Metadata Card */}
          <div className="lg:col-span-4">
            <div className="rounded-[16px] bg-elevated border border-hairline p-5 sm:p-6 flex flex-col card-shadow">
              {/* Top Row: Badges + Info Popover */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  {categorySlug ? (
                    <Link
                      to={`/category/${categorySlug}`}
                      className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-surface border border-hairline text-ink hover:border-ink/30 transition-colors"
                    >
                      {prompt.category}
                    </Link>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-surface border border-hairline text-ink">
                      {prompt.category}
                    </span>
                  )}
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full tabular-nums ${
                      isSample
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-surface border border-hairline text-muted'
                    }`}
                  >
                    {badgeLabel}
                  </span>
                </div>

                {/* (i) Design Info Popover */}
                <div className="relative" ref={infoRef}>
                  <button
                    type="button"
                    onClick={() => setInfoOpen((v) => !v)}
                    aria-label="Design metadata"
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-standard ${
                      infoOpen
                        ? 'bg-ink text-canvas border-ink'
                        : 'bg-canvas border-hairline text-muted hover:text-ink'
                    }`}
                  >
                    <Info className="w-4 h-4" />
                  </button>

                  {infoOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-elevated border border-hairline shadow-card-hover p-4 z-30 text-xs space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted pb-2 border-b border-hairline">
                        Build Metadata
                      </p>
                      <div className="flex justify-between">
                        <span className="text-muted">Type</span>
                        <span className="font-medium text-ink">{prompt.typeLabel || 'Interactive App'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Category</span>
                        <span className="font-medium text-ink">{prompt.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Engine</span>
                        <span className="font-medium text-ink">{prompt.model || 'AI APP'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Access</span>
                        <span className="font-medium text-ink">
                          {subscription.hasProAccess
                            ? subscription.plan === 'lifetime'
                              ? 'Unlimited'
                              : 'Studio Pro'
                            : isSignedIn
                            ? 'Free (Signed in)'
                            : isSample
                            ? 'Open Sample'
                            : 'Studio Pro / Free Login'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Format</span>
                        <span className="font-medium text-ink">Master Prompt Spec</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Title & Description */}
              <h1 className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.03em] leading-[1.04] text-ink mb-3">
                {prompt.title}
              </h1>
              <p className="text-sm sm:text-[15px] text-muted leading-relaxed mb-6">
                {prompt.description}
              </p>

              {/* Explicit Creator Attribution Row */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-surface/60 border border-hairline mb-6">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      prompt.creator.avatarUrl ||
                      'https://api.dicebear.com/7.x/identicon/svg?seed=promptstudio&backgroundColor=1a1a18'
                    }
                    alt={prompt.creator.name}
                    className="w-9 h-9 rounded-full object-cover border border-hairline shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-ink truncate">
                        {prompt.creator.name.toLowerCase().replace(/\s+/g, '') === 'promptstudio'
                          ? 'propromptstudio'
                          : prompt.creator.name}
                      </span>
                      <BadgeCheck className="w-4 h-4 text-signal shrink-0" />
                    </div>
                    <p className="font-mono text-[10px] text-muted truncate">
                      @{prompt.creator.handle.replace(/^@+/, '').toLowerCase() === 'promptstudio'
                        ? 'propromptstudio'
                        : prompt.creator.handle.replace(/^@+/, '')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary Split CTA Row (Open Sample: Copy Full Prompt ⌄ + Share | Locked: Preview Notice + Share) */}
              <div className="flex items-center gap-2 mb-3">
                {isUnlocked ? (
                  <div className="relative flex-1 flex" ref={copyMenuRef}>
                    <button
                      type="button"
                      onClick={() =>
                        requireAuthAndCopy(
                          fullPromptText,
                          'full',
                          hasFullCopyLabel
                            ? 'Full prompt copied to clipboard'
                            : 'Sample prompt copied to clipboard'
                        )
                      }
                      className={`flex-1 h-11 px-4 rounded-l-full text-sm font-medium inline-flex items-center justify-center gap-2 transition-standard ${
                        copiedState === 'full'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-ink text-canvas hover:opacity-90'
                      }`}
                    >
                      {copiedState === 'full' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Prompt Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{hasFullCopyLabel ? 'Copy Full Prompt' : 'Copy Sample Prompt'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setCopyMenuOpen((v) => !v)}
                      aria-label="More prompt actions"
                      className="h-11 w-10 rounded-r-full bg-ink text-canvas border-l border-canvas/15 flex items-center justify-center hover:opacity-90 transition-standard"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>

                    {copyMenuOpen && (
                      <div className="absolute right-0 top-12 mt-1 w-56 rounded-2xl bg-elevated border border-hairline shadow-card-hover p-1.5 z-30 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setCopyMenuOpen(false);
                            requireAuthAndCopy(snippetText, 'snippet', 'Prompt snippet copied');
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left font-medium text-ink hover:bg-surface flex items-center gap-2"
                        >
                          <Copy className="w-3.5 h-3.5 text-muted" />
                          <span>Copy Short Snippet</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleFavFromMenu}
                          className="w-full px-3 py-2.5 rounded-xl text-left font-medium text-ink hover:bg-surface flex items-center gap-2"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              favorited ? 'fill-rose-500 text-rose-500' : 'text-muted'
                            }`}
                          />
                          <span>{favorited ? 'Remove Favourite' : 'Save to Favourites'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowUpgradePrompt((prev) => !prev)}
                    className="flex-1 h-11 px-4 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Unlock with Studio Pro</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share prompt"
                  className="w-11 h-11 rounded-full border border-hairline bg-canvas text-ink hover:bg-surface flex items-center justify-center shrink-0 transition-standard"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Download Full Code (Paid / Pro Plan Gated) */}
              <div className="mb-5">
                <button
                  type="button"
                  onClick={handleDownloadCode}
                  className="w-full h-11 px-4 rounded-full border border-hairline bg-surface hover:bg-hairline/70 text-ink text-sm font-medium inline-flex items-center justify-between gap-2 transition-standard"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Download className="w-4 h-4 text-ink shrink-0" />
                    <span className="truncate">Download Full Code</span>
                  </span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-signal/30 bg-signal/10 text-signal leading-none shrink-0">
                    PRO
                  </span>
                </button>
                <p className="mt-1.5 text-[11px] text-muted px-1">
                  Complete source code · Included in Pro &amp; Unlimited plans
                </p>

                {!subscription.hasProAccess && showUpgradePrompt && (
                  <div className="mt-3 p-3.5 rounded-xl bg-surface border border-hairline text-xs space-y-2.5">
                    <p className="text-ink font-medium leading-snug">
                      {!isSignedIn
                        ? 'Log in to unlock & copy prompts free right now — or start Studio Pro.'
                        : 'Upgrade to Studio Pro or Unlimited for full source code packages.'}
                    </p>
                    <p className="text-muted leading-relaxed">
                      {!isSignedIn
                        ? 'Prompts are currently free for signed-in accounts. Studio Pro adds full code downloads.'
                        : 'Start with 1 month free — no credit card required — then $9/month, or go Unlimited once for $149.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {!isSignedIn ? (
                        <button
                          type="button"
                          onClick={() => openSignIn()}
                          className="h-8 px-3.5 rounded-full bg-ink text-canvas font-medium inline-flex items-center gap-1 hover:opacity-90 transition-standard"
                        >
                          <span>Log in Free</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <Link
                          to="/checkout?plan=pro"
                          className="h-8 px-3.5 rounded-full bg-ink text-canvas font-medium inline-flex items-center gap-1 hover:opacity-90 transition-standard"
                        >
                          <span>Start Free Month</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                      <Link
                        to="/#pricing"
                        className="h-8 px-3.5 rounded-full border border-hairline bg-elevated text-ink font-medium inline-flex items-center hover:bg-canvas transition-standard"
                      >
                        View Plans
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* AI Builder Logo Bar (Copy for Antigravity, Claude, Codex, Cursor) */}
              <div className="mb-5">
                <p className="text-xs text-muted mb-2">
                  {isUnlocked ? 'Copy for' : 'Built for'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {BUILDER_TOOLS.map(({ id: toolId, label, Icon }) => {
                    const isCopied = copiedState === toolId;
                    return (
                      <button
                        key={toolId}
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() =>
                          requireAuthAndCopy(
                            fullPromptText,
                            toolId,
                            `Copied for ${label} — paste into a new session!`
                          )
                        }
                        className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-2 transition-standard ${
                          !isUnlocked
                            ? 'bg-canvas border-hairline text-muted cursor-not-allowed opacity-75'
                            : isCopied
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-canvas border-hairline text-ink hover:bg-surface hover:border-ink/25'
                        }`}
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Icon className="w-4 h-4 shrink-0" />
                        )}
                        <span className="truncate">{isCopied ? 'Copied' : label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline Prompt Remix Bar (open sample / unlocked only) */}
              {isUnlocked && (
                <form
                  onSubmit={handleCopyRemix}
                  className="pt-4 border-t border-hairline"
                >
                  <label className="text-xs text-muted block mb-2">
                    Quick remix before copy
                  </label>
                  <div className="flex items-center p-1.5 rounded-xl bg-surface border border-hairline focus-within:border-signal transition-colors">
                    <input
                      type="text"
                      value={remixText}
                      onChange={(e) => setRemixText(e.target.value)}
                      placeholder="e.g. Swap palette to emerald, FinTech brand..."
                      className="flex-1 min-w-0 bg-transparent px-3 text-xs text-ink placeholder:text-muted/70 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-8 px-3.5 rounded-lg bg-ink text-canvas text-xs font-medium inline-flex items-center gap-1 shrink-0 hover:opacity-90 transition-standard"
                    >
                      <span>{copiedState === 'remix' ? 'Copied' : 'Remix'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Below-the-Fold Spec Sections (always mounted in DOM for crawlability) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 space-y-14">
        <div className="flex items-center gap-1 p-1 rounded-full bg-surface border border-hairline w-fit overflow-x-auto max-w-full">
          {[
            { href: '#spec-prompt', label: 'Master Prompt' },
            { href: '#spec-features', label: 'Architecture & Features' },
            { href: '#spec-use-cases', label: 'Use Cases' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-4 sm:px-5 py-2 rounded-full text-xs font-medium text-muted hover:text-ink hover:bg-elevated transition-standard whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div id="spec-prompt" className="scroll-mt-24">
          <h2 className="font-display font-medium text-2xl sm:text-3xl tracking-[-0.03em] text-ink mb-5">
            Master Prompt
          </h2>
          <div>
            {isUnlocked ? (
              <div className="rounded-[16px] bg-[#0D0D10] text-[#E4E4E7] border border-hairline overflow-hidden [color-scheme:dark]">
                <div className="px-5 py-3.5 border-b border-[#2A2A27] flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9FA6B5] tabular-nums">
                    MASTER_PROMPT.md · {fullPromptText.length.toLocaleString()} chars
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      requireAuthAndCopy(fullPromptText, 'tab', 'Full prompt copied!')
                    }
                    className="h-8 px-4 rounded-full bg-[#F7F6F2] text-[#141413] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white transition-colors"
                  >
                    {copiedState === 'tab' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy All</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-6 whitespace-pre-wrap font-mono text-xs sm:text-[13px] leading-[1.68] text-[#D8DAE2] overflow-x-auto max-h-[600px]">
                  {fullPromptText}
                </pre>
              </div>
            ) : (
              <div className="relative rounded-[16px] overflow-hidden border border-hairline bg-[#0D0D10]">
                <div className="p-8 text-white/25 font-mono text-xs sm:text-sm leading-relaxed blur-md select-none pointer-events-none">
                  <p className="mb-3"># MASTER GENERATION PROMPT — {prompt.title.toUpperCase()}</p>
                  <p className="mb-3">## 01 / Design Tokens, Palette &amp; Typography Hierarchy</p>
                  <p className="mb-3">Define exact CSS variables, tracking, fluid clamp() scales, and light/dark surface systems...</p>
                  <p className="mb-3">## 02 / Inline GLSL Shaders &amp; Animation Engine</p>
                  <p>Run a single unified requestAnimationFrame loop with reduced-motion guards...</p>
                </div>

                <div className="absolute inset-0 bg-[#121211]/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white mb-4">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-white mb-2">
                    Unlock this Master Prompt
                  </h3>
                  <p className="text-sm text-[#9FA6B5] max-w-md mb-6">
                    Log in to unlock and copy {prompt.title} for free right now — or start Studio Pro for full source code packages.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => openSignIn()}
                      className="h-11 px-6 rounded-full bg-[#F7F6F2] text-[#141413] text-xs font-medium inline-flex items-center gap-2 hover:bg-white transition-standard"
                    >
                      <span>Log in to Unlock Free</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      to="/checkout?plan=pro"
                      className="h-11 px-5 rounded-full border border-white/20 text-white text-xs font-medium inline-flex items-center hover:bg-white/10 transition-standard"
                    >
                      Studio Pro
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div id="spec-features" className="scroll-mt-24">
          <h2 className="font-display font-medium text-2xl sm:text-3xl tracking-[-0.03em] text-ink mb-5">
            Architecture &amp; Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(prompt.keyFeatures && prompt.keyFeatures.length > 0
              ? prompt.keyFeatures
              : [
                  {
                    title: 'Single-File Architecture',
                    subtitle: 'Exact tokens, layout, and JS engine bundled cleanly for direct AI generation.',
                    icon: 'Layers',
                  },
                  {
                    title: 'GPU-Friendly Motion',
                    subtitle: 'Structured CSS and JS transforms designed for smooth animation.',
                    icon: 'Zap',
                  },
                  {
                    title: 'Responsive Framing',
                    subtitle: 'Desktop, tablet, and mobile layout rules included in the spec.',
                    icon: 'Check',
                  },
                ]
            ).map((feat, idx) => (
              <div
                key={idx}
                className="rounded-[24px] bg-elevated border border-hairline p-6 card-shadow"
              >
                <span className="font-mono text-[10px] text-signal tracking-[0.14em] block mb-4">
                  0{idx + 1}
                </span>
                <h3 className="font-display font-medium text-lg text-ink mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{feat.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="spec-use-cases" className="scroll-mt-24">
          <h2 className="font-display font-medium text-2xl sm:text-3xl tracking-[-0.03em] text-ink mb-5">
            Use Cases &amp; AI Builder Compatibility
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {dynamicUseCases.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-[24px] bg-elevated border border-hairline p-6 card-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-surface border border-hairline flex items-center justify-center text-signal mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-medium text-lg text-ink mb-2">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Studio Builds (3-Column Grid) */}
      {relatedPrompts.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 border-t border-hairline">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink">
                More studio builds.
              </h2>
            </div>
            <Link
              to="/browse"
              className="text-sm font-medium text-ink hover:text-signal transition-colors"
            >
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
            {relatedPrompts.map((rel) => (
              <PromptCard key={rel.id} prompt={rel} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
