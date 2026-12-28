import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CreditCard, Lock, Trash2, Check, ArrowRight, ShieldCheck, User, Clock } from 'lucide-react';
import { SignInButton, useAuth, useUser } from '@clerk/react';
import { useCart } from '../context/CartContext';
import { useSubscription } from '../context/SubscriptionContext';
import { FREE_SAMPLE_PROMPT_ID } from '../lib/access';
import { PromptMediaThumbnail } from '../components/PromptMediaThumbnail';

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get('plan'); // 'pro' | 'lifetime' | null

  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { subscription, startFreeTrial, startStripeCheckout } = useSubscription();
  const {
    cart,
    removeFromCart,
    subtotal,
    discount,
    promoCode,
    applyPromo,
    clearCart,
    addOrder,
  } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'razorpay' | 'apple'>('card');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress && !email) {
      setEmail(user.primaryEmailAddress.emailAddress);
    }
    if (user?.fullName && !fullName) {
      setFullName(user.fullName);
    }
  }, [user, email, fullName]);

  const isLifetimeFlow = planParam === 'lifetime';
  const isProPlanFlow = planParam === 'pro' || isLifetimeFlow;
  const isProTrialCheckout = planParam === 'pro' && subscription.trialEligible;
  const isProPaidStripeCheckout = isLifetimeFlow || (planParam === 'pro' && !subscription.trialEligible);
  const effectiveSubtotal = isLifetimeFlow ? 149 : planParam === 'pro' ? 9 : subtotal;
  const effectiveDiscount = isProTrialCheckout ? 9 : discount;
  const effectiveTotal = Math.max(0, effectiveSubtotal - effectiveDiscount);
  const isNoCardRequired = isProTrialCheckout || (!isProPaidStripeCheckout && effectiveTotal === 0);

  if (isProPlanFlow) {
    return (
      <main className="min-h-[75vh] bg-canvas text-ink flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-[20px] bg-elevated border border-hairline p-8 sm:p-10 text-center card-shadow">
          <div className="w-12 h-12 rounded-2xl bg-surface border border-hairline flex items-center justify-center text-muted mx-auto mb-5">
            <Clock className="w-5 h-5" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
            {isLifetimeFlow ? 'Unlimited · $149 One-Time' : 'Studio Pro · $9/Month'}
          </p>
          <h1 className="font-display font-medium text-3xl tracking-[-0.03em] text-ink mb-3">
            Paid plans are coming soon.
          </h1>
          <p className="text-sm text-muted leading-relaxed mb-7">
            We are completing live payment verification so checkout works reliably before accepting orders. Meanwhile, you can explore all 16:9 previews and copy our open Solaire Atlas sample prompt free.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={`/prompt/solaire-atlas-world-horizons-3d-gallery--${FREE_SAMPLE_PROMPT_ID}`}
              className="h-11 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard w-full sm:w-auto"
            >
              <span>Open Free Sample</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="mailto:contact@propromptstudio.in?subject=Early%20Access%20-%20propromptstudio"
              className="h-11 px-6 rounded-full border border-hairline bg-transparent text-ink text-sm font-medium inline-flex items-center justify-center hover:bg-surface transition-standard w-full sm:w-auto"
            >
              Email for Early Access
            </a>
          </div>
        </div>
      </main>
    );
  }

  const trialEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleApplyPromo = () => {
    if (!promoInput.trim()) return;
    const ok = applyPromo(promoInput.trim());
    setPromoFeedback(
      ok ? `Code ${promoInput.trim().toUpperCase()} applied` : 'Invalid promo code'
    );
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    setSubmitting(true);
    try {
      if (isProTrialCheckout) {
        const res = await startFreeTrial();
        if (!res.ok) {
          setCheckoutError(res.error || 'Could not activate your free month.');
          return;
        }
        navigate('/account?tab=profile');
        return;
      }

      if (isProPaidStripeCheckout) {
        const res = await startStripeCheckout(isLifetimeFlow ? 'lifetime' : 'pro');
        if (!res.ok) {
          setCheckoutError(res.error || 'Could not launch Dodo Payments Checkout.');
        }
        return;
      }

      if (cart.length > 0) {
        const methodLabel =
          effectiveTotal === 0
            ? 'Instant Free Claim'
            : paymentMethod === 'card'
            ? 'Card'
            : paymentMethod === 'razorpay'
            ? 'UPI / Razorpay'
            : 'Apple Pay';
        await addOrder(cart, effectiveTotal, methodLabel);
        clearCart();
      }
      navigate('/confirmation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-canvas text-ink py-10 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-10 sm:mb-14">
          <nav className="flex items-center gap-3 sm:gap-6 font-mono text-[11px] uppercase tracking-[0.14em]">
            <Link to={isProTrialCheckout ? '/#pricing' : '/cart'} className="flex items-center gap-2 text-muted hover:text-ink">
              <span className="w-6 h-6 rounded-full border border-hairline flex items-center justify-center">
                1
              </span>
              <span>{isProTrialCheckout ? 'Plan' : 'Cart'}</span>
            </Link>
            <span className="w-6 h-px bg-hairline" />
            <span className="flex items-center gap-2 text-ink font-medium">
              <span className="w-6 h-6 rounded-full bg-ink text-canvas flex items-center justify-center">
                2
              </span>
              <span>{isProTrialCheckout ? 'Activate Free Month' : 'Checkout'}</span>
            </span>
            <span className="w-6 h-px bg-hairline" />
            <span className="flex items-center gap-2 text-muted">
              <span className="w-6 h-6 rounded-full border border-hairline flex items-center justify-center">
                3
              </span>
              <span>Access</span>
            </span>
          </nav>
        </div>

        <form onSubmit={handleComplete} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
                {isProTrialCheckout
                  ? '1 Month Free · No Credit Card Required'
                  : 'Digital Delivery · Instant Access'}
              </p>
              <h1 className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.035em] text-ink">
                {isLifetimeFlow
                  ? 'Unlock Unlimited Lifetime Access.'
                  : isProTrialCheckout
                  ? 'Start your free month of Studio Pro.'
                  : effectiveTotal === 0
                  ? 'Claim your prompts instantly.'
                  : 'Complete your order.'}
              </h1>
            </div>

            {/* Login Gate when claiming Pro flow while signed out */}
            {isProPlanFlow && !isSignedIn ? (
              <div className="rounded-[16px] bg-elevated border border-hairline p-6 sm:p-8 space-y-5 card-shadow">
                <div className="w-11 h-11 rounded-xl bg-surface border border-hairline flex items-center justify-center text-ink">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-medium text-xl text-ink mb-1.5">
                    Sign in to activate your free month
                  </h2>
                  <p className="text-sm text-muted leading-relaxed">
                    No credit card is asked or stored. Log in with your account to unlock 30 days of Studio Pro immediately (renews optionally at $9/month after {trialEndDate}).
                  </p>
                </div>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="h-12 px-7 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
                  >
                    <span>Login to Claim 1 Month Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </SignInButton>
              </div>
            ) : (
              <>
                <div className="rounded-[16px] bg-elevated border border-hairline p-6 sm:p-7 space-y-5 card-shadow">
                  <h2 className="font-display font-medium text-lg text-ink">Account Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-2 block">
                        Full Name
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full h-11 px-4 rounded-xl bg-surface border border-hairline text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-signal transition-colors"
                      />
                    </label>

                    <label className="block">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-2 block">
                        Email
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@studio.com"
                        className="w-full h-11 px-4 rounded-xl bg-surface border border-hairline text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-signal transition-colors"
                      />
                    </label>
                  </div>
                </div>

                {isNoCardRequired ? (
                  <div className="rounded-[16px] bg-emerald-500/10 border border-emerald-500/25 p-5 sm:p-6 flex items-start gap-4">
                    <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-medium text-base text-ink mb-1">
                        {isProTrialCheckout
                          ? 'No credit card required today'
                          : 'No payment required'}
                      </h3>
                      <p className="text-sm text-muted leading-relaxed">
                        {isProTrialCheckout
                          ? `Your 30-day Studio Pro trial runs free through ${trialEndDate}. You’ll only add a payment method if you choose to continue at $9/month.`
                          : 'All items in your cart are free digital prompts. Confirm below to save them into your collection immediately.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[16px] bg-elevated border border-hairline p-6 sm:p-7 space-y-5 card-shadow">
                    <h2 className="font-display font-medium text-lg text-ink">Payment Method</h2>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'card', label: 'Card' },
                          { id: 'razorpay', label: 'UPI / Razorpay' },
                          { id: 'apple', label: 'Apple Pay' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`h-11 rounded-xl border text-xs font-medium transition-standard ${
                            paymentMethod === m.id
                              ? 'bg-ink text-canvas border-ink'
                              : 'bg-surface border-hairline text-ink hover:border-ink/30'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <div className="rounded-xl bg-surface border border-hairline p-4 flex items-start gap-3 text-xs text-muted leading-relaxed">
                      <CreditCard className="w-4 h-4 text-signal shrink-0 mt-0.5" />
                      <span>
                        You will be redirected to secure <strong className="text-ink font-medium">Dodo Payments Checkout</strong> (Cards, Apple Pay, Google Pay &amp; UPI) to activate your $9/month Studio Pro subscription. Cancel anytime in one click.
                      </span>
                    </div>
                  </div>
                )}

                {checkoutError && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400">
                    {checkoutError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard disabled:opacity-50"
                >
                  {isProTrialCheckout ? (
                    <>
                      <span>{submitting ? 'Activating...' : 'Activate 1 Month Free (No Card Needed)'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : isProPaidStripeCheckout ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>
                        {submitting
                          ? 'Redirecting to Dodo...'
                          : isLifetimeFlow
                          ? 'Continue to Dodo Payments · $149.00'
                          : 'Continue to Dodo Payments · $9.00/mo'}
                      </span>
                    </>
                  ) : effectiveTotal === 0 ? (
                    <>
                      <span>Claim Free Prompts Instantly</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>{submitting ? 'Processing...' : `Pay $${effectiveTotal.toFixed(2)}`}</span>
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-2 text-xs text-muted">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Instant digital access · Cancel anytime</span>
                </p>
              </>
            )}
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-5">
            <div className="rounded-[16px] bg-elevated border border-hairline p-6 sm:p-7 sticky top-28 card-shadow">
              <h2 className="font-display font-medium text-xl text-ink mb-6">Order Summary</h2>

              {isProPlanFlow ? (
                <div className="p-4 rounded-xl bg-surface border border-hairline mb-6">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <span className="font-display font-medium text-base text-ink">
                      {isLifetimeFlow ? 'Unlimited Lifetime Access' : 'Studio Pro Monthly'}
                    </span>
                    <div className="flex items-baseline gap-2 font-mono tabular-nums">
                      {isLifetimeFlow ? (
                        <span className="text-sm font-medium text-ink">$149.00</span>
                      ) : isProTrialCheckout ? (
                        <>
                          <span className="text-xs text-muted line-through">$9.00</span>
                          <span className="text-sm font-medium text-emerald-500">$0.00</span>
                        </>
                      ) : (
                        <span className="text-sm font-medium text-ink">$9.00/mo</span>
                      )}
                    </div>
                  </div>
                  <p className="font-mono text-[11px] text-muted">
                    {isLifetimeFlow
                      ? 'One-time payment via Dodo Payments · Forever access'
                      : isProTrialCheckout
                      ? `First 30 days free · $9/mo after ${trialEndDate}`
                      : 'Recurring $9/month via Dodo Payments · Cancel anytime'}
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p className="text-sm text-muted mb-6">No prompts in cart yet.</p>
              ) : (
                <div className="space-y-3 mb-6">
                  {cart.map((item) => (
                    <div
                      key={item.prompt.id}
                      className="flex items-center gap-3.5 p-2.5 rounded-xl bg-surface/60 border border-hairline"
                    >
                      <div className="w-16 aspect-video rounded-lg overflow-hidden bg-surface shrink-0">
                        <PromptMediaThumbnail prompt={item.prompt} mode="thumb" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink truncate">
                          {item.prompt.title}
                        </p>
                        <p className="font-mono text-[10px] text-muted tabular-nums">
                          {typeof item.prompt.price === 'number' && item.prompt.price > 0
                            ? `$${item.prompt.price.toFixed(2)}`
                            : 'Free'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.prompt.id)}
                        className="p-1.5 text-muted hover:text-rose-500 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {!isProTrialCheckout && (
                <>
                  <div className="flex gap-2 mb-5">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code"
                      className="flex-1 min-w-0 h-10 px-3.5 rounded-xl bg-surface border border-hairline text-xs text-ink placeholder:text-muted/70 focus:outline-none focus:border-signal"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="h-10 px-4 rounded-xl bg-surface border border-hairline text-xs font-medium text-ink hover:bg-hairline/70 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {promoFeedback && (
                    <p className="text-xs text-signal -mt-3 mb-4">{promoFeedback}</p>
                  )}
                </>
              )}

              <div className="space-y-2.5 text-sm pt-4 border-t border-hairline">
                <div className="flex justify-between">
                  <span className="text-muted">Monthly Plan</span>
                  <span className="font-mono text-ink tabular-nums">
                    ${effectiveSubtotal.toFixed(2)}
                  </span>
                </div>
                {effectiveDiscount > 0 && (
                  <div className="flex justify-between text-emerald-500">
                    <span>{isProTrialCheckout ? '1 Month Free Offer' : `Discount (${promoCode})`}</span>
                    <span className="font-mono tabular-nums">
                      -${effectiveDiscount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t border-hairline items-baseline">
                  <span className="font-medium text-ink">Due Today</span>
                  <span className="font-display text-2xl font-medium text-ink tabular-nums">
                    ${effectiveTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
};
