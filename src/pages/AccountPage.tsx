import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, User, ChevronRight, ShieldCheck, Terminal } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth, useUser, useClerk } from '@clerk/react';
import { motion } from 'motion/react';
import { PromptCard } from '../components/PromptCard';
import { McpAccessPanel } from '../components/McpAccessPanel';
import { SEO } from '../components/SEO';

type TabType = 'favourites' | 'profile' | 'mcp';

export const AccountPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const initialTab: TabType =
    rawTab === 'profile' ? 'profile' : rawTab === 'mcp' ? 'mcp' : 'favourites';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  const { favorites } = useFavorites();
  const {
    subscription,
    refreshSubscription,
    startStripeCheckout,
    openBillingPortal,
    actionError,
  } = useSubscription();
  const [billingBusy, setBillingBusy] = useState(false);
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut, openSignIn } = useClerk();
  const navigate = useNavigate();
  const upgradedParam = searchParams.get('upgraded') === '1';

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl === 'profile' || tabFromUrl === 'favourites' || tabFromUrl === 'mcp') {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!upgradedParam || !isSignedIn) return;
    refreshSubscription();
    if (subscription.hasProAccess) return;
    const t1 = window.setTimeout(() => {
      refreshSubscription();
    }, 2500);
    const t2 = window.setTimeout(() => {
      refreshSubscription();
    }, 6000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [upgradedParam, isSignedIn, subscription.hasProAccess, refreshSubscription]);

  const switchTab = (tab: TabType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleLogout = async () => {
    if (isSignedIn) {
      await signOut();
    }
    navigate('/');
  };

  const userDisplayName =
    user?.fullName || user?.firstName || (isSignedIn ? 'Creator Member' : 'Guest Creator');
  const userEmail =
    user?.primaryEmailAddress?.emailAddress || (isSignedIn ? 'Signed in' : 'Not signed in');
  const userAvatar =
    user?.imageUrl || 'https://api.dicebear.com/7.x/identicon/svg?seed=propromptstudio';

  const trialEndLabel = subscription.trialEndsAt
    ? new Date(subscription.trialEndsAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;
  const periodEndLabel = subscription.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen bg-canvas text-ink pt-6 sm:pt-8 pb-24 sm:pb-32">
      <SEO title="Account" canonical="/account" noIndex />
      {/* Top Banner / Account Header */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-5">
          <Link to="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-ink">My Account</span>
        </nav>

        {upgradedParam && (
          <div className="mb-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {subscription.hasProAccess
                ? `Payment confirmed — your ${
                    subscription.plan === 'lifetime' ? 'Unlimited Lifetime' : 'Studio Pro'
                  } access is now active.`
                : 'Payment received — syncing your plan from Dodo Payments...'}
            </span>
          </div>
        )}

        <div className="bg-elevated border border-hairline rounded-[28px] p-5 sm:p-8 md:p-10 card-shadow flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 relative z-10">
            <img
              src={userAvatar}
              alt={userDisplayName}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover bg-surface ${
                subscription.hasProAccess
                  ? subscription.plan === 'lifetime'
                    ? 'border-2 border-amber-300/75 shadow-[0_0_20px_rgba(229,192,123,0.38)]'
                    : 'border-2 border-signal/75 shadow-[0_0_20px_rgba(110,155,255,0.42)]'
                  : 'border border-hairline'
              }`}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                <h1 className="font-display font-medium text-2xl sm:text-3xl text-ink">
                  {userDisplayName}
                </h1>
                {subscription.hasProAccess ? (
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] border flex items-center gap-1 ${
                      subscription.plan === 'lifetime'
                        ? 'bg-amber-400/15 text-amber-300 border-amber-300/40 shadow-[0_0_12px_rgba(229,192,123,0.28)]'
                        : 'bg-signal/15 text-signal border-signal/40 shadow-[0_0_12px_rgba(110,155,255,0.32)]'
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    {subscription.plan === 'lifetime' ? 'Unlimited' : 'Pro'}
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-surface text-muted border border-hairline font-mono text-[10px] uppercase tracking-[0.12em]">
                    Free
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted mb-2.5 break-all">{userEmail}</p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs text-muted tabular-nums">
                <span>
                  <strong className="text-ink font-medium">{favorites.length}</strong> Favourites
                </span>
                <span className="text-hairline">/</span>
                <span>
                  Plan:{' '}
                  <strong className="text-ink font-medium">
                    {subscription.plan === 'lifetime'
                      ? 'Unlimited Lifetime'
                      : subscription.hasProAccess
                      ? 'Studio Pro'
                      : 'Free'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10 w-full sm:w-auto">
            {isSignedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 text-xs font-medium transition-standard"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openSignIn()}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas hover:opacity-90 text-xs font-medium transition-standard"
              >
                <User className="w-4 h-4" />
                <span>Sign In / Connect</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Tab Container */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-surface border border-hairline w-fit max-w-full mb-8 sm:mb-10 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => switchTab('favourites')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
              activeTab === 'favourites'
                ? 'bg-elevated text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favourites</span>
            <span className="font-mono text-[10px] tabular-nums text-muted">
              {favorites.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('profile')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-elevated text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Account &amp; Plan</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('mcp')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
              activeTab === 'mcp'
                ? 'bg-elevated text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>MCP Access</span>
          </button>
        </div>

        {/* Tab 1: Favourites */}
        {activeTab === 'favourites' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <h2 className="font-display font-medium text-2xl text-ink">Favourite Prompts</h2>
                <p className="text-xs sm:text-sm text-muted mt-1">
                  Prompts you bookmarked for quick access and inspiration.
                </p>
              </div>
              <span className="font-mono text-xs text-rose-500 bg-rose-500/10 px-3 py-1.5 rounded-full flex items-center gap-1.5 self-start sm:self-auto tabular-nums">
                <Heart className="w-3.5 h-3.5 fill-rose-500" />
                {favorites.length} favourited
              </span>
            </div>

            {favorites.length === 0 ? (
              <div className="bg-elevated border border-hairline rounded-[28px] p-12 sm:p-16 text-center card-shadow">
                <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center mx-auto mb-4 text-rose-500">
                  <Heart className="w-6 h-6" />
                </div>
                <h3 className="font-display font-medium text-lg text-ink mb-2">
                  No favourites saved yet
                </h3>
                <p className="text-xs sm:text-sm text-muted mb-6 max-w-md mx-auto">
                  Tap the heart icon on any card or detail page to bookmark it here.
                </p>
                <Link
                  to="/browse"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                >
                  Browse Library
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
                {favorites.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 2: Account & Plan */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-3xl space-y-6"
          >
            <div>
              <h2 className="font-display font-medium text-2xl text-ink">Account &amp; Plan</h2>
              <p className="text-xs sm:text-sm text-muted mt-1">
                Manage your authentication, membership tier, and session.
              </p>
            </div>

            <div className="bg-elevated border border-hairline rounded-[28px] p-6 sm:p-8 card-shadow space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-hairline">
                <div>
                  <h4 className="font-medium text-sm text-ink">Active Account</h4>
                  <p className="text-xs text-muted mt-0.5 break-all">{userEmail}</p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-full font-mono text-[10px] uppercase tracking-[0.12em]">
                  Active
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-hairline">
                <div>
                  <h4 className="font-medium text-sm text-ink">Authentication Provider</h4>
                  <p className="text-xs text-muted mt-0.5">Secured by Clerk Authentication</p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 bg-surface text-muted rounded-full font-mono text-[10px] uppercase tracking-[0.12em] border border-hairline">
                  Connected
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-hairline">
                <div>
                  <h4 className="font-medium text-sm text-ink">Current Membership</h4>
                  <p className="text-xs text-muted mt-0.5">
                    {subscription.status === 'active'
                      ? `Studio Pro ($9/month) active${periodEndLabel ? ` · Renews ${periodEndLabel}` : ''}`
                      : subscription.status === 'trialing'
                      ? `Studio Pro · 1-Month Free Trial active${trialEndLabel ? ` through ${trialEndLabel}` : ''} (then $9/mo)`
                      : subscription.status === 'expired'
                      ? 'Your 1-month free trial has ended · Continue with Studio Pro for $9/month'
                      : 'Free Account · Claim 1 month of Studio Pro free (no credit card required)'}
                  </p>
                  {actionError && (
                    <p className="text-xs text-rose-400 mt-1.5">{actionError}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  {subscription.status === 'active' ? (
                    <>
                      <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] border border-emerald-500/25">
                        Pro Active
                      </span>
                      <button
                        type="button"
                        disabled={billingBusy}
                        onClick={async () => {
                          setBillingBusy(true);
                          await openBillingPortal();
                          setBillingBusy(false);
                        }}
                        className="px-3.5 py-1 rounded-full border border-hairline bg-surface text-ink text-xs font-medium hover:bg-hairline/70 transition-standard"
                      >
                        {billingBusy ? 'Opening...' : 'Manage Billing'}
                      </button>
                    </>
                  ) : subscription.status === 'trialing' ? (
                    <>
                      <span className="px-3 py-1 bg-signal/15 text-signal rounded-full font-mono text-[10px] uppercase tracking-[0.12em] border border-signal/35">
                        Pro Trial Active
                      </span>
                      <button
                        type="button"
                        disabled={billingBusy}
                        onClick={async () => {
                          setBillingBusy(true);
                          await startStripeCheckout('pro');
                          setBillingBusy(false);
                        }}
                        className="px-3.5 py-1 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                      >
                        {billingBusy ? 'Redirecting...' : 'Subscribe $9/mo'}
                      </button>
                    </>
                  ) : subscription.trialEligible ? (
                    <>
                      <span className="px-3 py-1 bg-surface text-ink rounded-full font-mono text-[10px] uppercase tracking-[0.12em] border border-hairline">
                        Free Plan
                      </span>
                      <Link
                        to="/checkout?plan=pro"
                        className="px-3.5 py-1 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                      >
                        Claim 1 Month Free
                      </Link>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={billingBusy}
                      onClick={async () => {
                        setBillingBusy(true);
                        await startStripeCheckout('pro');
                        setBillingBusy(false);
                      }}
                      className="px-4 py-1.5 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                    >
                      {billingBusy ? 'Redirecting...' : 'Subscribe $9/mo'}
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-medium text-sm text-rose-600 dark:text-rose-400">
                    End Session
                  </h4>
                  <p className="text-xs text-muted mt-0.5">Safely log out from this device</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-rose-600 text-white hover:bg-rose-700 text-xs font-medium transition-standard"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout Now</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 3: MCP Access */}
        {activeTab === 'mcp' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <McpAccessPanel />
          </motion.div>
        )}
      </div>
    </div>
  );
};
