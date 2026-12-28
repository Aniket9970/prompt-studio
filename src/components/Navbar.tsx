import React, { useState, useRef, useEffect } from 'react';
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
import { AnimatePresence, motion } from 'motion/react';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, orders } = useCart();
  const { favorites } = useFavorites();
  const { theme, toggleTheme, motionPaused, toggleMotionPaused } = useTheme();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut, openSignIn } = useClerk();
  const activePath = location.pathname;

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const isAdmin =
    isSignedIn &&
    (user?.primaryEmailAddress?.emailAddress?.toLowerCase().trim() ===
      'aniketkhatkhede123@gmail.com' ||
      user?.emailAddresses?.some(
        (e) => e.emailAddress.toLowerCase().trim() === 'aniketkhatkhede123@gmail.com'
      ));

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Library', path: '/browse' },
    { label: 'Previews', path: '/#trending' },
    { label: 'Architecture', path: '/#workflow' },
    { label: 'Sample', path: '/#sandbox' },
    { label: 'Pricing', path: '/#pricing' },
  ];

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    if (isSignedIn) {
      await signOut();
    }
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-canvas/90 backdrop-blur-md border-b border-hairline transition-colors duration-300">
      <div className="max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand Lockup */}
        <Link to="/" id="nav-logo" className="flex items-center group shrink-0 min-w-0">
          <BrandLogo size="sm" animated className="sm:hidden" />
          <BrandLogo size="md" animated className="hidden sm:inline-flex" />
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
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
            title={theme === 'light' ? 'Switch to Studio Dark' : 'Switch to Gallery Light'}
            className="w-9 h-9 rounded-full border border-hairline bg-elevated text-ink hover:bg-surface flex items-center justify-center transition-standard"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Motion Pause Toggle (Scrollhaus-inspired accessibility control) */}
          <button
            type="button"
            onClick={toggleMotionPaused}
            aria-label={motionPaused ? 'Resume motion' : 'Pause ambient motion'}
            title={motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}
            className={`hidden sm:flex w-9 h-9 rounded-full border items-center justify-center transition-standard ${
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
            className="relative w-9 h-9 rounded-full border border-hairline bg-elevated text-ink hover:bg-surface flex items-center justify-center transition-standard"
          >
            <ShoppingBag className="w-4 h-4" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-signal text-white text-[10px] font-mono font-medium tabular-nums rounded-full flex items-center justify-center border-2 border-canvas">
                {cart.length}
              </span>
            )}
          </Link>

          {/* Desktop Auth Controls (deduplicated) */}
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
                      : 'bg-elevated border-hairline text-ink hover:bg-surface'
                  }`}
                >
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
                        <p className="text-xs font-medium text-ink truncate">
                          {user?.fullName || 'Creator Member'}
                        </p>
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
              <UserButton
                appearance={{
                  elements: {
                    userButtonAvatarBox: 'w-9 h-9 border border-hairline',
                  },
                }}
              />
            </Show>
          </div>

          {/* Mobile Sign In Shortcut hidden on very narrow widths (accessible in mobile menu drawer) */}
          <div className="hidden min-[430px]:block sm:hidden">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="h-9 px-3 rounded-full bg-ink text-canvas text-xs font-medium flex items-center gap-1 whitespace-nowrap"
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
            className="lg:hidden w-9 h-9 rounded-full border border-hairline bg-elevated text-ink flex items-center justify-center shrink-0"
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
                  Library & Account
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
  );
};
