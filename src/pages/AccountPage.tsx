import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  FolderHeart,
  Heart,
  LogOut,
  User,
  Copy,
  Check,
  ChevronRight,
  ExternalLink,
  Download,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuth, useUser, useClerk } from '@clerk/react';
import { motion } from 'motion/react';
import { PromptCard } from '../components/PromptCard';
import { PromptMediaThumbnail } from '../components/PromptMediaThumbnail';
import { getPromptUrl } from '../lib/utils';

type TabType = 'orders' | 'collection' | 'favourites' | 'profile';

export const AccountPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabType) || 'orders';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { orders, deleteOrder, deletePromptFromOrder, clearOrders } = useCart();
  const { favorites } = useFavorites();
  const { subscription, startStripeCheckout, openBillingPortal, actionError } = useSubscription();
  const [billingBusy, setBillingBusy] = useState(false);
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut, openSignIn } = useClerk();
  const navigate = useNavigate();

  // Sync tab with URL
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab') as TabType;
    if (tabFromUrl && ['orders', 'collection', 'favourites', 'profile'].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  const switchTab = (tab: TabType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleCopyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadPrompt = (title: string, text: string) => {
    const element = document.createElement('a');
    const file = new Blob([`Prompt: ${title}\n\n${text}\n\nGenerated via Prompt Studio`], {
      type: 'text/plain',
    });
    element.href = URL.createObjectURL(file);
    element.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-prompt.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleLogout = async () => {
    if (isSignedIn) {
      await signOut();
    }
    navigate('/');
  };

  // Extract all unique prompts purchased across orders for "Your Collection"
  const collectionPrompts = React.useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (!map.has(item.prompt.id)) {
          map.set(item.prompt.id, item.prompt);
        }
      });
    });
    return Array.from(map.values());
  }, [orders]);

  const userDisplayName = user?.fullName || user?.firstName || (isSignedIn ? 'Creator Member' : 'Guest Creator');
  const userEmail = user?.primaryEmailAddress?.emailAddress || (isSignedIn ? 'user@promptstudio.ai' : 'guest@promptstudio.ai');
  const userAvatar = user?.imageUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=promptstudio';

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
      {/* Top Banner / Account Header */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-5">
          <Link to="/" className="hover:text-ink transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-ink">My Account</span>
        </nav>

        {/* Profile Card */}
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
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] uppercase tracking-[0.12em] flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted mb-2.5 break-all">{userEmail}</p>

              {/* Quick statistics */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs text-muted tabular-nums">
                <span>
                  <strong className="text-ink font-medium">{orders.length}</strong> Orders
                </span>
                <span className="text-hairline">/</span>
                <span>
                  <strong className="text-ink font-medium">{collectionPrompts.length}</strong> in Collection
                </span>
                <span className="text-hairline">/</span>
                <span>
                  <strong className="text-ink font-medium">{favorites.length}</strong> Favourites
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
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-surface border border-hairline w-fit max-w-full mb-8 sm:mb-10 overflow-x-auto no-scrollbar">
          <button
            onClick={() => switchTab('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-elevated text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Orders</span>
            <span className="font-mono text-[10px] tabular-nums text-muted">{orders.length}</span>
          </button>

          <button
            onClick={() => switchTab('collection')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
              activeTab === 'collection'
                ? 'bg-elevated text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <FolderHeart className="w-3.5 h-3.5" />
            <span>Collection</span>
            <span className="font-mono text-[10px] tabular-nums text-muted">{collectionPrompts.length}</span>
          </button>

          <button
            onClick={() => switchTab('favourites')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-standard whitespace-nowrap ${
              activeTab === 'favourites'
                ? 'bg-elevated text-ink shadow-sm'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favourites</span>
            <span className="font-mono text-[10px] tabular-nums text-muted">{favorites.length}</span>
          </button>

          <button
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
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-medium text-2xl text-ink">Order History</h2>
                <p className="text-sm text-muted mt-1">Review your receipts and instantly copy prompt templates.</p>
              </div>
              <div className="flex items-center gap-4">
                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={clearOrders}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-medium transition-standard"
                    title="Delete all order records"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Orders</span>
                  </button>
                )}
                <Link
                  to="/browse"
                  className="text-xs font-medium text-signal hover:underline flex items-center gap-1"
                >
                  <span>Browse more prompts</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="bg-elevated border border-hairline rounded-[28px] p-16 text-center card-shadow">
                <div className="w-16 h-16 rounded-2xl bg-surface border border-hairline flex items-center justify-center mx-auto mb-4 text-muted">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="font-display font-medium text-xl text-ink mb-2">No orders found yet</h3>
                <p className="text-sm text-muted mb-6 max-w-md mx-auto">
                  When you claim or unlock prompts, your order records and instant prompt access will appear here.
                </p>
                <Link
                  to="/browse"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                >
                  Explore Library
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-elevated border border-hairline rounded-[28px] overflow-hidden card-shadow"
                >
                  {/* Order Header */}
                  <div className="bg-surface/60 px-4 sm:px-8 py-4 sm:py-5 border-b border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-4 sm:gap-6 text-xs">
                      <div>
                        <span className="font-mono text-[10px] text-muted uppercase tracking-[0.12em] block mb-0.5">Order ID</span>
                        <span className="font-mono font-medium text-ink truncate block max-w-[140px] sm:max-w-none">{order.id}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-muted uppercase tracking-[0.12em] block mb-0.5">Date</span>
                        <span className="font-medium text-ink">{order.date}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-muted uppercase tracking-[0.12em] block mb-0.5">Total</span>
                        <span className="font-mono font-medium text-ink tabular-nums">${order.total.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-muted uppercase tracking-[0.12em] block mb-0.5">Method</span>
                        <span className="text-ink/80">{order.paymentMethod || 'Digital Claim'}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2.5">
                      <span className="px-3 py-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-full font-mono text-[10px] uppercase tracking-[0.12em]">
                        {order.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteOrder(order.id)}
                        title="Delete entire order"
                        className="flex items-center gap-1.5 px-3 py-1 bg-canvas hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-hairline rounded-full text-xs font-medium transition-standard"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="p-4 sm:p-8 divide-y divide-hairline">
                    {order.items.map((item) => {
                      const promptText = item.prompt.promptTemplate || item.prompt.promptSnippet || item.prompt.description;
                      const isItemCopied = copiedId === `${order.id}-${item.prompt.id}`;

                      return (
                        <div key={item.prompt.id} className="py-5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
                          <div className="flex items-start sm:items-center gap-4">
                            <Link
                              to={getPromptUrl(item.prompt)}
                              className="w-20 sm:w-24 aspect-[16/10] rounded-xl overflow-hidden bg-surface shrink-0 border border-hairline"
                            >
                              <PromptMediaThumbnail prompt={item.prompt} mode="thumb" />
                            </Link>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-signal bg-signal/10 px-2 py-0.5 rounded-full">
                                  {item.prompt.category}
                                </span>
                                <span className="text-[11px] text-muted truncate">
                                  @{item.prompt.creator.handle.replace(/^@+/, '')}
                                </span>
                              </div>
                              <h4 className="font-display font-medium text-base text-ink hover:text-signal transition-colors truncate">
                                <Link to={getPromptUrl(item.prompt)}>{item.prompt.title}</Link>
                              </h4>
                              <p className="text-xs text-muted line-clamp-1 max-w-lg mt-0.5">
                                {item.prompt.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyPrompt(`${order.id}-${item.prompt.id}`, promptText)}
                              className={`flex items-center justify-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium transition-standard ${
                                isItemCopied
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-ink text-canvas hover:opacity-90'
                              }`}
                            >
                              {isItemCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{isItemCopied ? 'Copied' : 'Copy'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadPrompt(item.prompt.title, promptText)}
                              title="Download Prompt File"
                              className="w-9 h-9 rounded-full border border-hairline hover:bg-surface text-ink flex items-center justify-center transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>

                            <Link
                              to={getPromptUrl(item.prompt)}
                              className="w-9 h-9 rounded-full border border-hairline hover:bg-surface text-ink flex items-center justify-center transition-colors"
                              title="View Details"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => deletePromptFromOrder(order.id, item.prompt.id)}
                              title="Delete Prompt from this order"
                              className="w-9 h-9 rounded-full border border-hairline hover:bg-rose-500/10 text-muted hover:text-rose-500 flex items-center justify-center transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {/* Tab 2: Your Collection */}
        {activeTab === 'collection' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <h2 className="font-display font-medium text-2xl text-ink">Your Collection</h2>
                <p className="text-xs sm:text-sm text-muted mt-1">
                  All templates and interactive workflows in your private library.
                </p>
              </div>
              <span className="font-mono text-xs text-muted bg-surface px-3 py-1.5 rounded-full border border-hairline self-start sm:self-auto tabular-nums">
                {collectionPrompts.length} saved
              </span>
            </div>

            {collectionPrompts.length === 0 ? (
              <div className="bg-elevated border border-hairline rounded-[28px] p-12 sm:p-16 text-center card-shadow">
                <div className="w-14 h-14 rounded-2xl bg-surface border border-hairline flex items-center justify-center mx-auto mb-4 text-muted">
                  <FolderHeart className="w-6 h-6" />
                </div>
                <h3 className="font-display font-medium text-lg text-ink mb-2">Your collection is empty</h3>
                <p className="text-xs sm:text-sm text-muted mb-6 max-w-md mx-auto">
                  Claim free or unlock pro prompts to store them in your permanent collection.
                </p>
                <Link
                  to="/browse"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                >
                  Explore Library
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {collectionPrompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 3: Favourites */}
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
                <h3 className="font-display font-medium text-lg text-ink mb-2">No favourites saved yet</h3>
                <p className="text-xs sm:text-sm text-muted mb-6 max-w-md mx-auto">
                  Tap the heart icon on any card to bookmark it here.
                </p>
                <Link
                  to="/browse"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                >
                  Browse Library
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 4: Account & Security / Logout */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-3xl space-y-6"
          >
            <div>
              <h2 className="font-display font-medium text-2xl text-ink">Account &amp; Plan</h2>
              <p className="text-xs sm:text-sm text-muted mt-1">Manage your authentication, membership tier, and session.</p>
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
                      <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full font-mono text-[10px] uppercase tracking-[0.12em] border border-emerald-500/25">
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
                  <h4 className="font-medium text-sm text-rose-600 dark:text-rose-400">End Session</h4>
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
      </div>
    </div>
  );
};
