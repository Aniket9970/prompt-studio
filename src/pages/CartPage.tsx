import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ArrowRight, Zap, ShieldCheck, LifeBuoy, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { usePrompts } from '../context/PromptsContext';
import { PromptCard } from '../components/PromptCard';
import { PromptMediaThumbnail } from '../components/PromptMediaThumbnail';
import { getPromptUrl } from '../lib/utils';

export const CartPage: React.FC = () => {
  const { cart, removeFromCart, subtotal, discount, total, promoCode, applyPromo, promoError } =
    useCart();
  const { prompts } = usePrompts();
  const [inputPromo, setInputPromo] = useState('');
  const [promoSuccess, setPromoSuccess] = useState(false);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPromo.trim()) return;
    const success = applyPromo(inputPromo);
    setPromoSuccess(success);
  };

  const recommendedPrompts = prompts.slice(0, 3);

  return (
    <main className="min-h-screen bg-canvas text-ink pt-8 sm:pt-12 pb-24 sm:pb-32">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-8">
          <Link to="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/browse" className="hover:text-ink transition-colors">
            Library
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-ink">Cart</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Items */}
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.03em] mb-8 text-ink">
              Your cart{' '}
              <span className="font-mono text-xl sm:text-2xl text-muted tabular-nums">
                ({cart.length})
              </span>
            </h1>

            {cart.length === 0 ? (
              <div className="rounded-[28px] bg-elevated border border-hairline p-10 sm:p-14 text-center card-shadow">
                <p className="font-display text-xl text-ink mb-2">Your cart is empty</p>
                <p className="text-sm text-muted mb-7">
                  Save prompts to claim or check out in one step.
                </p>
                <Link
                  to="/browse"
                  className="inline-flex h-12 px-7 rounded-full bg-ink text-canvas text-sm font-medium items-center gap-2 hover:opacity-90 transition-standard"
                >
                  Browse Library <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.prompt.id}
                    className="rounded-[24px] bg-elevated border border-hairline p-4 sm:p-5 flex items-center gap-4 sm:gap-6 card-shadow"
                  >
                    <Link
                      to={getPromptUrl(item.prompt)}
                      className="w-24 sm:w-32 aspect-[16/10] rounded-xl overflow-hidden bg-surface border border-hairline shrink-0"
                    >
                      <PromptMediaThumbnail prompt={item.prompt} mode="thumb" />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <Link
                          to={getPromptUrl(item.prompt)}
                          className="font-display font-medium text-base sm:text-lg text-ink hover:text-signal transition-colors truncate"
                        >
                          {item.prompt.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.prompt.id)}
                          aria-label="Remove item"
                          className="text-muted hover:text-rose-500 p-1 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-3">
                        {item.prompt.category} · @{item.prompt.creator.handle.replace(/^@+/, '')}
                      </p>
                      <p className="font-mono text-sm font-medium text-ink tabular-nums">
                        {typeof item.prompt.price === 'number' && item.prompt.price > 0
                          ? `$${item.prompt.price.toFixed(2)}`
                          : 'Free'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Guarantees */}
            <div className="mt-10 pt-8 border-t border-hairline grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { icon: Zap, title: 'Instant Access', desc: 'Digital delivery right away' },
                { icon: ShieldCheck, title: 'One-Shot Verified', desc: 'Tested across top AI tools' },
                { icon: LifeBuoy, title: 'Lifetime Updates', desc: 'Access latest prompt specs' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-surface border border-hairline flex items-center justify-center text-signal shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{title}</p>
                    <p className="text-xs text-muted">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Sidebar */}
          <aside className="w-full lg:w-[380px] shrink-0">
            <div className="rounded-[28px] bg-elevated border border-hairline p-6 sm:p-8 sticky top-28 card-shadow">
              <h2 className="font-display font-medium text-2xl text-ink mb-6">Summary</h2>

              <form onSubmit={handleApplyPromo} className="flex gap-2 mb-6">
                <input
                  type="text"
                  value={inputPromo}
                  onChange={(e) => setInputPromo(e.target.value)}
                  placeholder="Promo code (e.g. STUDIO20)"
                  className="flex-1 min-w-0 h-10 px-4 rounded-full bg-surface border border-hairline text-xs text-ink placeholder:text-muted/70 focus:outline-none focus:border-signal"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-full bg-surface border border-hairline text-xs font-medium text-ink hover:bg-hairline/70 transition-colors"
                >
                  Apply
                </button>
              </form>
              {promoError && <p className="text-xs text-rose-500 -mt-4 mb-4">{promoError}</p>}
              {promoSuccess && promoCode && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 -mt-4 mb-4">
                  Code {promoCode} applied!
                </p>
              )}

              <div className="space-y-3 text-sm pb-5 border-b border-hairline">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-mono text-ink tabular-nums">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Digital Delivery</span>
                  <span className="font-mono text-ink">Free</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline py-5 mb-2">
                <span className="font-medium text-ink">Total</span>
                <span className="font-display text-3xl font-medium text-ink tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="w-full h-12 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
              >
                <span>{total === 0 && cart.length > 0 ? 'Claim Free Prompts' : 'Continue to Checkout'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>

        {/* Recommended */}
        {recommendedPrompts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-hairline">
            <h2 className="font-display font-medium text-2xl sm:text-3xl text-ink mb-8">
              Recommended builds
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedPrompts.map((p) => (
                <PromptCard key={p.id} prompt={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
