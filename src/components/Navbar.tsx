import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  FolderHeart,
  LogOut,
  User,
  ChevronDown,
  Lock,
  Menu,
  X,
  Sun,
  Moon,
  Pause,
  Play,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  SignInButton,
  SignUpButton,
  Show,
  UserButton,
  useAuth,
  useClerk,
  useUser,
} from '@clerk/react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { usePrompts } from '../context/PromptsContext';
import { useSubscription } from '../context/SubscriptionContext';
import { getPromptUrl } from '../lib/utils';
import { isOpenSamplePrompt } from '../lib/access';
import { PromptMediaThumbnail } from './PromptMediaThumbnail';
import { AnimatePresence, motion } from 'motion/react';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, orders } = useCart();
  const { favorites } = useFavorites();
  const { theme, toggleTheme, motionPaused, toggleMotionPaused } = useTheme();
  const { prompts } = usePrompts();
  const { subscription } = useSubscription();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut, openSignIn } = useClerk();
  const activePath = location.pathname;

  const isPro = Boolean(isSignedIn && subscription.hasProAccess);
  const isLifetime = Boolean(isPro && subscription.plan === 'lifetime');

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResult, setSelectedResult] = useState(0);

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isAdmin =
    isSignedIn &&
    (user?.primaryEmailAddress?.emailAddress?.toLowerCase().trim() ===
      'aniketkhatkhede123@gmail.com' ||
      user?.emailAddresses?.some(
        (e) => e.emailAddress.toLowerCase().trim() === 'aniketkhatkhede123@gmail.com'
      ));

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return prompts.slice(0, 6);
    return prompts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.model || '').toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [prompts, searchQuery]);

  useEffect(() => {
    setSelectedResult(0);
  }, [searchQuery]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll while mobile drawer or search modal is open
  useEffect(() => {
    if (mobileMenuOpen || searchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, searchOpen]);

  const navLinks = [
    { label: 'Library', path: '/browse' },
    { label: 'Previews', path: '/#trending' },
    { label: 'Architecture', path: '/#workflow' },
    { label: 'Pricing', path: '/#pricing' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (searchResults[selectedResult] && !q) {
      navigate(getPromptUrl(searchResults[selectedResult]));
      setSearchOpen(false);
      return;
    }
    if (q) {
      navigate(`/browse?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/browse');
    }
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    if (isSignedIn) {
      await signOut();
    }
    navigate('/');
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-canvas/90 backdrop-blur-md border-b border-hairline transition-colors duration-300">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Brand Lockup (glows & shows PRO / ∞ badge for Pro & Lifetime members) */}
          <Link to="/" id="nav-logo" className="flex items-center group shrink-0 min-w-0">
            <BrandLogo
              size="sm"
              animated
              isPro={isPro}
              isLifetime={isLifetime}
              className="sm:hidden"
            />
            <BrandLogo
              size="md"
              animated
              isPro={isPro}
              isLifetime={isLifetime}
              className="hidden sm:inline-flex"
            />
          </Link>

          {/* Center: Clean Editorial Nav Links */}
          <div className="hidden lg:flex items-center gap-1 px-1.5 py-1 rounded-full bg-surface/80 border border-hairline">
            {navLinks.map((link) => {
              const isActive =
                link.path === activePath ||
                (link.path.startsWith('/#') && location.hash === link.path.slice(1) && activePath === '/');
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`px-3.5 py-1.5 text-[13px] rounded-full transition-standard whitespace-nowrap ${
                    isActive
                      ? 'bg-elevated text-ink font-medium shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search Trigger (compact icon on phone/tablet, sleek Search pill with ⌘K on xl+) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search prompts"
              title="Search prompts (⌘K)"
              className="h-8 w-8 sm:h-9 sm:w-9 xl:w-auto xl:px-3 rounded-full border border-hairline bg-elevated text-muted hover:text-ink hover:bg-surface flex items-center justify-center gap-2 transition-standard shrink-0"
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden xl:inline text-xs">Search</span>
              <kbd className="hidden xl:inline-flex items-center font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface border border-hairline text-muted leading-none">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              title={theme === 'light' ? 'Switch to Studio Dark' : 'Switch to Gallery Light'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-hairline bg-elevated text-ink hover:bg-surface flex items-center justify-center transition-standard shrink-0"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>

            {/* Motion Pause Toggle */}
            <button
              type="button"
              onClick={toggleMotionPaused}
              aria-label={motionPaused ? 'Resume motion' : 'Pause ambient motion'}
              title={motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}
              className={`hidden sm:flex w-9 h-9 rounded-full border items-center justify-center transition-standard shrink-0 ${
                motionPaused
                  ? 'border-signal bg-signal/10 text-signal'
                  : 'border-hairline bg-elevated text-muted hover:text-ink hover:bg-surface'
              }`}
            >
              {motionPaused ? <Play className="w-3.5 h-3.5 ml-0.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            {/* Cart */}
            <Link
              to="/cart"
              id="nav-cart"
              aria-label="Shopping Cart"
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-hairline bg-elevated text-ink hover:bg-surface flex items-center justify-center transition-standard shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-signal text-white text-[10px] font-mono font-medium tabular-nums rounded-full flex items-center justify-center border-2 border-canvas">
                  {cart.length}
                </span>
              )}
            </Link>

            {/* Desktop Auth Controls */}
            <div className="hidden sm:flex items-center gap-2 ml-1">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="h-9 px-3.5 text-[13px] font-medium text-muted hover:text-ink transition-colors whitespace-nowrap"
                  >
                    Log in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button
                    type="button"
                    className="h-9 px-4 rounded-full bg-ink text-canvas text-[13px] font-medium hover:opacity-90 transition-standard whitespace-nowrap"
                  >
                    Get Started
                  </button>
                </SignUpButton>
              </Show>

              <Show when="signed-in">
                <div className="relative" ref={accountMenuRef}>
                  <button
                    type="button"
                    id="nav-account-button"
                    onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                    className={`flex items-center gap-1.5 h-9 px-3 rounded-full border text-[13px] font-medium transition-standard ${
                      accountMenuOpen || activePath.startsWith('/account')
                        ? 'bg-ink text-canvas border-ink'
                        : isPro
                        ? isLifetime
                          ? 'bg-elevated border-amber-300/45 text-ink shadow-[0_0_14px_rgba(229,192,123,0.28)]'
                          : 'bg-elevated border-signal/45 text-ink shadow-[0_0_14px_rgba(110,155,255,0.3)]'
                        : 'bg-elevated border-hairline text-ink hover:bg-surface'
                    }`}
                  >
                    {isPro && (
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.1em] px-1.5 py-0.5 rounded-full leading-none ${
                          isLifetime
                            ? 'bg-amber-400/20 text-amber-300'
                            : 'bg-signal/20 text-signal'
                        }`}
                      >
                        {isLifetime ? '∞' : 'PRO'}
                      </span>
                    )}
                    <span>Account</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        accountMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {accountMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-60 bg-elevated rounded-2xl border border-hairline shadow-card-hover p-2 z-50"
                      >
                        <div className="px-3 py-2 border-b border-hairline mb-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-medium text-ink truncate">
                              {user?.fullName || 'Creator Member'}
                            </p>
                            {isPro && (
                              <span
                                className={`font-mono text-[9px] px-1.5 py-0.5 rounded-full leading-none shrink-0 ${
                                  isLifetime
                                    ? 'bg-amber-400/15 text-amber-300 border border-amber-300/35'
                                    : 'bg-signal/15 text-signal border border-signal/35'
                                }`}
                              >
                                {isLifetime ? 'UNLIMITED' : 'PRO'}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted truncate">
                            {user?.primaryEmailAddress?.emailAddress || 'Connected'}
                          </p>
                        </div>

                        <div className="space-y-0.5">
                          <Link
                            to="/account?tab=orders"
                            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-surface transition-colors"
                          >
                            <span className="flex items-center gap-2.5">
                              <ShoppingBag className="w-3.5 h-3.5 text-muted" />
                              Orders
                            </span>
                            <span className="font-mono text-[10px] tabular-nums text-muted">
                              {orders.length}
                            </span>
                          </Link>
                          <Link
                            to="/account?tab=collection"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-surface transition-colors"
                          >
                            <FolderHeart className="w-3.5 h-3.5 text-muted" />
                            Your Collection
                          </Link>
                          <Link
                            to="/account?tab=favourites"
                            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-surface transition-colors"
                          >
                            <span className="flex items-center gap-2.5">
                              <Heart className="w-3.5 h-3.5 text-muted" />
                              Favourites
                            </span>
                            {favorites.length > 0 && (
                              <span className="font-mono text-[10px] tabular-nums text-rose-500">
                                {favorites.length}
                              </span>
                            )}
                          </Link>
                          {isAdmin && (
                            <Link
                              to="/creator"
                              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-ink hover:bg-surface transition-colors"
                            >
                              <span className="flex items-center gap-2.5">
                                <Lock className="w-3.5 h-3.5 text-emerald-500" />
                                Creator Studio
                              </span>
                              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                ADMIN
                              </span>
                            </Link>
                          )}
                        </div>

                        <div className="border-t border-hairline mt-1 pt-1">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Log out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Concentric avatar ring aligned directly to Clerk's 36px circular trigger */}
                <div className="relative w-9 h-9 shrink-0 rounded-full flex items-center justify-center">
                  <UserButton
                    appearance={{
                      elements: {
                        rootBox: 'w-9 h-9 flex items-center justify-center shrink-0',
                        userButtonBox: 'w-9 h-9 flex items-center justify-center',
                        userButtonTrigger: isPro
                          ? isLifetime
                            ? 'w-9 h-9 rounded-full p-0 flex items-center justify-center ring-2 ring-amber-300/80 ring-offset-2 ring-offset-canvas shadow-[0_0_14px_rgba(229,192,123,0.42)] focus:shadow-none'
                            : 'w-9 h-9 rounded-full p-0 flex items-center justify-center ring-2 ring-signal/80 ring-offset-2 ring-offset-canvas shadow-[0_0_14px_rgba(110,155,255,0.45)] focus:shadow-none'
                          : 'w-9 h-9 rounded-full p-0 flex items-center justify-center ring-1 ring-hairline focus:shadow-none',
                        userButtonAvatarBox: 'w-9 h-9 rounded-full',
                      },
                    }}
                  />
                </div>
              </Show>
            </div>

            {/* Mobile Sign In Shortcut hidden on narrow widths */}
            <div className="hidden min-[440px]:block sm:hidden">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="h-8 px-2.5 rounded-full bg-ink text-canvas text-xs font-medium flex items-center gap-1 whitespace-nowrap"
                  >
                    <User className="w-3.5 h-3.5" />
                    Log in
                  </button>
                </SignInButton>
              </Show>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-hairline bg-elevated text-ink flex items-center justify-center shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden bg-canvas border-b border-hairline overflow-hidden"
            >
              <div className="px-5 py-6 space-y-5 max-h-[calc(100dvh-64px)] overflow-y-auto">
                {/* Quick toggles */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex-1 h-10 rounded-full border border-hairline bg-surface text-xs font-medium text-ink flex items-center justify-center gap-2"
                  >
                    {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                    <span>{theme === 'light' ? 'Studio Dark' : 'Gallery Light'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleMotionPaused}
                    className={`flex-1 h-10 rounded-full border text-xs font-medium flex items-center justify-center gap-2 ${
                      motionPaused
                        ? 'border-signal bg-signal/10 text-signal'
                        : 'border-hairline bg-surface text-ink'
                    }`}
                  >
                    {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{motionPaused ? 'Resume Motion' : 'Pause Motion'}</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted px-3 pb-1">
                    Explore
                  </p>
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-base font-medium text-ink hover:bg-surface transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    to="/#gallery"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-base font-medium text-ink hover:bg-surface transition-colors"
                  >
                    Art Gallery Reel
                  </Link>
                </div>

                <div className="pt-3 border-t border-hairline space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted px-3 pb-1">
                    Library &amp; Account
                  </p>
                  <Link
                    to="/account?tab=orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-surface"
                  >
                    <span>Orders</span>
                    <span className="font-mono text-xs tabular-nums text-muted">{orders.length}</span>
                  </Link>
                  <Link
                    to="/account?tab=collection"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-surface"
                  >
                    Your Collection
                  </Link>
                  <Link
                    to="/account?tab=favourites"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-ink hover:bg-surface"
                  >
                    <span>Favourites</span>
                    <span className="font-mono text-xs tabular-nums text-muted">{favorites.length}</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/creator"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2.5 rounded-xl text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:bg-surface"
                    >
                      Creator Studio (Admin)
                    </Link>
                  )}
                </div>

                <div className="pt-3 border-t border-hairline">
                  {isSignedIn ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full h-11 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <SignUpButton mode="modal">
                        <button
                          type="button"
                          onClick={() => setMobileMenuOpen(false)}
                          className="w-full h-11 rounded-full bg-ink text-canvas text-sm font-medium"
                        >
                          Get Started Free
                        </button>
                      </SignUpButton>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          openSignIn();
                        }}
                        className="w-full h-11 rounded-full border border-hairline text-ink text-sm font-medium"
                      >
                        Log in
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Instant Search Modal (⌘K / Ctrl+K) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Search prompts"
              className="w-full max-w-xl rounded-[18px] bg-elevated border border-hairline shadow-2xl overflow-hidden"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-3 px-4 h-14 border-b border-hairline"
              >
                <Search className="w-4 h-4 text-muted shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setSelectedResult((i) =>
                        searchResults.length ? (i + 1) % searchResults.length : 0
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setSelectedResult((i) =>
                        searchResults.length
                          ? (i - 1 + searchResults.length) % searchResults.length
                          : 0
                      );
                    }
                  }}
                  placeholder="Search 3D scenes, portfolios, ecommerce, shaders..."
                  className="flex-1 min-w-0 bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-1 text-muted hover:text-ink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface border border-hairline text-muted hover:text-ink"
                >
                  ESC
                </button>
              </form>

              <div className="max-h-[55vh] overflow-y-auto p-2">
                {searchResults.length > 0 ? (
                  <ul className="space-y-1">
                    {searchResults.map((p, idx) => {
                      const active = idx === selectedResult;
                      const isSample = isOpenSamplePrompt(p);
                      return (
                        <li key={p.id}>
                          <Link
                            to={getPromptUrl(p)}
                            onMouseEnter={() => setSelectedResult(idx)}
                            onClick={() => setSearchOpen(false)}
                            className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${
                              active ? 'bg-surface' : 'hover:bg-surface/60'
                            }`}
                          >
                            <div className="w-16 aspect-video rounded-md overflow-hidden bg-surface border border-hairline shrink-0">
                              <PromptMediaThumbnail prompt={p} mode="thumb" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-ink truncate">
                                {p.title}
                              </p>
                              <p className="font-mono text-[10px] text-muted truncate">
                                {p.category} · {isSample ? 'OPEN SAMPLE' : 'PRO'}
                              </p>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted shrink-0" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="py-10 text-center text-sm text-muted">
                    No prompts match &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-hairline bg-surface/50 flex items-center justify-between text-[11px] text-muted">
                <span className="font-mono hidden sm:inline">↑↓ Navigate · Enter to view all</span>
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="font-medium text-ink hover:text-signal inline-flex items-center gap-1 ml-auto sm:ml-0"
                >
                  <span>Browse all in Library</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
