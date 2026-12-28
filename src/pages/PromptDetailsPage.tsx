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
  ShoppingBag,
  Lock,
  Monitor,
  Tablet,
  Smartphone,
  Video,
  Maximize2,
  BadgeCheck,
  ArrowRight,
  Layers,
  Globe,
  Zap,
} from 'lucide-react';
import { usePrompts } from '../context/PromptsContext';
import { PromptCard } from '../components/PromptCard';
import { PromptMediaThumbnail } from '../components/PromptMediaThumbnail';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth, useClerk } from '@clerk/react';
import { getSafeMediaUrl, extractPromptId, getPromptUrl, isSafeUrl } from '../lib/utils';
import { SEO } from '../components/SEO';

type PreviewDevice = 'video' | 'desktop' | 'tablet' | 'phone';
type SpecTab = 'prompt' | 'features' | 'use-cases';

const BUILDER_TOOLS = ['Claude', 'Cursor', 'ChatGPT', 'Gemini', 'Bolt', 'Lovable'] as const;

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
  } = usePrompts();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();

  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [activeTab, setActiveTab] = useState<SpecTab>('prompt');
  const [infoOpen, setInfoOpen] = useState(false);
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);
  const [copiedState, setCopiedState] = useState<string | null>(null);
  const [remixText, setRemixText] = useState('');
  const [addedToCart, setAddedToCart] = useState(false);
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
      if (!prompt.previewVideo) fetchPromptVideo(prompt.id);
    }
  }, [prompt?.id, prompt?.previewVideo, trackPromptView, fetchPromptVideo]);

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
        <h2 className="font-display text-3xl font-medium text-ink mb-2">Prompt Not Found</h2>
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

  const isPaid = typeof prompt.price === 'number' && prompt.price > 0;
  const priceLabel = isPaid ? `$${(prompt.price as number).toFixed(2)}` : 'Free';
  const fullPromptText = prompt.promptTemplate || prompt.promptSnippet || prompt.description;
  const snippetText = prompt.promptSnippet || fullPromptText.slice(0, 600);
  const favorited = isFavorite(prompt.id);
  const safeVideo = getSafeMediaUrl(prompt.previewVideo);
  const safeImage =
    prompt.imageUrl && isSafeUrl(prompt.imageUrl) ? prompt.imageUrl : undefined;
  const promptUrl = getPromptUrl(prompt);

  const requireAuthAndCopy = (text: string, label: string, toastMsg?: string) => {
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    navigator.clipboard.writeText(text);
    trackPromptCopy(prompt.id);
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

  const handleAddToCart = () => {
    addToCart(prompt);
    setAddedToCart(true);
    setCopyMenuOpen(false);
    showToast('Added to your cart');
    setTimeout(() => setAddedToCart(false), 1800);
  };

  const handleFullscreen = () => {
    setIsFullscreenFallback((prev) => !prev);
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
      body: `Paste into Claude, Cursor, Bolt, or Lovable to deliver live interactive directions in minutes instead of static Figma screenshots.`,
    },
    {
      icon: Zap,
      title: 'Design System & Motion Foundation',
      body: `Reuse its typography ratios, surface contrast, and GPU-friendly animation timing as the base system for multi-page product sites.`,
    },
  ];

  const deviceWrapperClass =
    device === 'phone'
      ? 'w-[280px] sm:w-[310px] aspect-[9/16] max-h-[540px] rounded-[28px] border-[6px] border-[#1E1E1C] shadow-2xl'
      : device === 'tablet'
      ? 'w-[82%] sm:w-[68%] aspect-[4/3] max-h-[520px] rounded-[20px] border-[4px] border-[#1E1E1C] shadow-xl'
      : 'w-full h-full rounded-none border-0';

  const promptSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `https://www.propromptstudio.in${promptUrl}#product`,
        name: prompt.title,
        description: prompt.description,
        category: prompt.category,
        image: safeImage || 'https://www.propromptstudio.in/og-image.png',
        offers: {
          '@type': 'Offer',
          price: isPaid ? (prompt.price as number).toFixed(2) : '0.00',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: `https://www.propromptstudio.in${promptUrl}`,
        },
        brand: {
          '@type': 'Brand',
          name: prompt.creator?.name || 'pro promptstudio',
        },
      },
    ],
  };

  return (
    <main className="bg-canvas text-ink pb-24 sm:pb-32">
      <SEO
        title={`${prompt.title} — Master Prompt`}
        description={`${prompt.description} Engineered for ${prompt.model || 'AI builders'} by @${prompt.creator.handle}.`}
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

      {/* Split Hero Workspace (Reelmark-v2 Inspired: ~60% Preview Stage / ~40% Action Card) */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT: Interactive Preview Stage */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              ref={stageRef}
              className={
                isFullscreenFallback
                  ? 'fixed inset-4 z-50 rounded-[16px] bg-[#09090B] border border-white/15 overflow-hidden flex items-center justify-center shadow-2xl'
                  : 'relative flex-1 min-h-[340px] sm:min-h-[460px] lg:min-h-[520px] rounded-[16px] bg-surface border border-hairline overflow-hidden flex items-center justify-center card-shadow'
              }
            >
              {/* Floating Top-Left Back Pill */}
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/browse'))}
                className="absolute top-4 left-4 z-20 h-9 px-3.5 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-md text-white text-xs font-medium inline-flex items-center gap-1.5 transition-standard"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              {/* Floating Top-Right Like Pill */}
              <button
                type="button"
                onClick={() => toggleFavorite(prompt)}
                className="absolute top-4 right-4 z-20 h-9 px-3.5 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-md text-white text-xs font-medium inline-flex items-center gap-1.5 transition-standard tabular-nums"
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
                {device === 'video' && safeVideo ? (
                  <video
                    src={safeVideo}
                    poster={safeImage}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-cover bg-black"
                  />
                ) : (
                  <PromptMediaThumbnail prompt={prompt} mode="hero" />
                )}
              </div>

              {/* Floating Bottom Capsule Toolbar (Reelmark-v2 signature) */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 p-1 rounded-full bg-black/65 border border-white/15 backdrop-blur-md text-white shadow-lg max-w-[92%] overflow-x-auto no-scrollbar">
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
                      className={`h-8 px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 transition-standard whitespace-nowrap ${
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
                <span className="w-px h-4 bg-white/20 mx-1" />
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen preview"
                  className="h-8 w-8 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Elevated Action & Metadata Card */}
          <div className="lg:col-span-5">
            <div className="h-full rounded-[16px] bg-elevated border border-hairline p-6 sm:p-7 flex flex-col card-shadow">
              {/* Top Row: Badges + Info Popover */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-surface border border-hairline text-ink">
                    {prompt.category}
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full tabular-nums ${
                      isPaid
                        ? 'bg-signal/10 text-signal'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {priceLabel}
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
                        <span className="text-muted">License</span>
                        <span className="font-medium text-ink">{isPaid ? 'Commercial' : 'Free / Personal'}</span>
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
                        {prompt.creator.name}
                      </span>
                      <BadgeCheck className="w-4 h-4 text-signal shrink-0" />
                    </div>
                    <p className="font-mono text-[10px] text-muted truncate">
                      @{prompt.creator.handle.replace(/^@+/, '')} · {prompt.creator.followers || 'Official Studio'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary Split CTA Row (Copy Full Prompt ⌄ + Share) */}
              <div className="flex items-center gap-2.5 mb-5">
                <div className="relative flex-1 flex" ref={copyMenuRef}>
                  <button
                    type="button"
                    onClick={() =>
                      requireAuthAndCopy(
                        fullPromptText,
                        'full',
                        'Full Master Prompt copied to clipboard'
                      )
                    }
                    className={`flex-1 h-12 px-5 rounded-l-full text-sm font-medium inline-flex items-center justify-center gap-2 transition-standard ${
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
                        <span>{isSignedIn ? 'Copy Full Prompt' : 'Sign In to Copy'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCopyMenuOpen((v) => !v)}
                    aria-label="More prompt actions"
                    className="h-12 w-11 rounded-r-full bg-ink text-canvas border-l border-canvas/15 flex items-center justify-center hover:opacity-90 transition-standard"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {copyMenuOpen && (
                    <div className="absolute right-0 top-14 w-56 rounded-2xl bg-elevated border border-hairline shadow-card-hover p-1.5 z-30 text-xs">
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
                        onClick={handleAddToCart}
                        className="w-full px-3 py-2.5 rounded-xl text-left font-medium text-ink hover:bg-surface flex items-center gap-2"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-muted" />
                        <span>{addedToCart ? 'Added to Cart!' : 'Save to Cart / Checkout'}</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share prompt"
                  className="w-12 h-12 rounded-full border border-hairline bg-canvas text-ink hover:bg-surface flex items-center justify-center shrink-0 transition-standard"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* AI Builder Quick Handoff Pills */}
              <div className="mb-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-2.5">
                  One-Click Handoff
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {BUILDER_TOOLS.map((tool) => (
                    <button
                      key={tool}
                      type="button"
                      onClick={() =>
                        requireAuthAndCopy(
                          fullPromptText,
                          tool,
                          `Copied for ${tool} — paste straight into a new chat!`
                        )
                      }
                      className={`h-9 rounded-full border text-xs font-medium transition-standard ${
                        copiedState === tool
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-canvas border-hairline text-ink hover:bg-surface hover:border-ink/25'
                      }`}
                    >
                      {copiedState === tool ? 'Copied ✓' : tool}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inline Prompt Remix Bar (Reelmark-v2 "Edit visuals" pattern) */}
              <form
                onSubmit={handleCopyRemix}
                className="mt-auto pt-5 border-t border-hairline"
              >
                <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block mb-2">
                  Quick Remix Before Copy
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
            </div>
          </div>
        </div>
      </section>

      {/* Below-the-Fold Spec Tabs */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="flex items-center gap-1 p-1 rounded-full bg-surface border border-hairline w-fit mb-8 overflow-x-auto max-w-full">
          {(
            [
              { id: 'prompt', label: 'Master Prompt' },
              { id: 'features', label: 'Architecture & Features' },
              { id: 'use-cases', label: 'Use Cases' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-elevated text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'prompt' && (
          <div>
            {isSignedIn ? (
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
                  <p className="mb-3">## 02 / Verbatim GLSL Shaders &amp; 120fps Physics Engine</p>
                  <p>Run a single unified requestAnimationFrame loop with dt clamping and reduced-motion guards...</p>
                </div>

                <div className="absolute inset-0 bg-[#121211]/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#8AAAFF] mb-4">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-white mb-2">
                    Unlock the full Master Prompt
                  </h3>
                  <p className="text-sm text-[#9FA6B5] max-w-md mb-6">
                    Sign in with a free account to view and copy the complete single-file specification for {prompt.title}.
                  </p>
                  <button
                    type="button"
                    onClick={() => openSignIn()}
                    className="h-11 px-6 rounded-full bg-[#F7F6F2] text-[#141413] text-xs font-medium inline-flex items-center gap-2 hover:bg-white transition-standard"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Sign In to Unlock</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'features' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(prompt.keyFeatures && prompt.keyFeatures.length > 0
              ? prompt.keyFeatures
              : [
                  {
                    title: 'Single-File Architecture',
                    subtitle: 'Exact tokens, layout, and JS engine bundled cleanly for one-shot AI generation.',
                    icon: 'Layers',
                  },
                  {
                    title: 'Motion-Engineered',
                    subtitle: 'Smooth, GPU-composited transitions tuned for 60–120fps responsiveness.',
                    icon: 'Zap',
                  },
                  {
                    title: 'Ready to Ship',
                    subtitle: 'Responsive desktop, tablet, and mobile framing verified before release.',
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
                <h4 className="font-display font-medium text-lg text-ink mb-2">
                  {feat.title}
                </h4>
                <p className="text-sm text-muted leading-relaxed">{feat.subtitle}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'use-cases' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {dynamicUseCases.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-[24px] bg-elevated border border-hairline p-6 card-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-surface border border-hairline flex items-center justify-center text-signal mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-display font-medium text-lg text-ink mb-2">{title}</h4>
                <p className="text-sm text-muted leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Studio Builds (3-Column Grid) */}
      {relatedPrompts.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 border-t border-hairline">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted mb-2">
                Continue Exploring
              </p>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {relatedPrompts.map((rel) => (
              <PromptCard key={rel.id} prompt={rel} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
