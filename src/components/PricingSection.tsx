import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ArrowUpRight, ChevronDown } from 'lucide-react';
import { SignInButton, SignUpButton, useAuth } from '@clerk/react';
import { useSubscription } from '../context/SubscriptionContext';

const FAQ_ITEMS = [
  {
    q: 'How does the 1 month free offer work?',
    a: 'Sign in with a free account and claim your 30-day Studio Pro trial instantly — no credit card required. Explore and copy every Master Prompt during your free month. After 30 days, continue for $9/month or stay on the Free tier.',
  },
  {
    q: 'Which AI builders work with ProPrompt Studio prompts?',
    a: 'Every Master Prompt is tested for single-file and modular output inside Claude Artifacts/Claude Code, Cursor, ChatGPT Canvas, Gemini Canvas, Bolt, Lovable, and v0.',
  },
  {
    q: 'Why don’t these prompts hallucinate or break layouts?',
    a: 'Instead of vague style adjectives, each prompt uses our 6-layer specification: exact color/type tokens, verbatim GLSL/JS animation engines, dt-clamped 60–120fps physics, and verified CDN asset URLs.',
  },
  {
    q: 'Can I use the generated sites for commercial client work?',
    a: 'Yes. Studio Pro ($9/month) includes a commercial license so freelancers and studios can ship client projects without attribution requirements.',
  },
  {
    q: 'Can I cancel anytime once billing starts?',
    a: 'Yes. You will never be auto-charged during your free month since no credit card is collected upfront. Once subscribed at $9/month, cancel in one click from your Account page.',
  },
  {
    q: 'Are external 3D models, videos, and textures guaranteed to load?',
    a: 'Yes. Preview loops stream from Cloudflare R2, and prompt asset manifests reference CORS-verified public CDN assets so browser sandboxes render cleanly.',
  },
];

export const PricingSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { isSignedIn } = useAuth();
  const { subscription, startStripeCheckout } = useSubscription();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleProAction = async () => {
    if (subscription.hasProAccess) {
      navigate('/account?tab=profile');
      return;
    }
    if (subscription.trialEligible) {
      navigate('/checkout?plan=pro');
      return;
    }
    setBusy(true);
    await startStripeCheckout();
    setBusy(false);
  };

  return (
    <section
      id="pricing"
      className="py-16 sm:py-24 bg-canvas border-b border-hairline scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2.5">
              Membership · 1 Month Free
            </p>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Simple pricing for builders.
            </h2>
          </div>

          <p className="text-sm text-muted max-w-md leading-relaxed">
            Start with 1 full month of Studio Pro free. No credit card required — just sign in to unlock.
          </p>
        </div>

        {/* Clean 2-Column Architectural Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch mb-16 sm:mb-24">
          {/* Free Tier */}
          <div className="lg:col-span-5 rounded-[16px] border border-hairline bg-elevated p-6 sm:p-8 flex flex-col card-shadow">
            <div className="mb-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted block mb-3">
                Free Account
              </span>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-display text-4xl sm:text-5xl font-medium text-ink tabular-nums">
                  $0
                </span>
                <span className="text-sm text-muted">/ forever</span>
              </div>
              <p className="text-sm text-muted">
                Browse the gallery, preview live 16:9 builds, and run open community prompts.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink/85 mb-8 flex-1">
              {[
                'All Free community Master Prompts',
                'Live 16:9 video & responsive viewport previews',
                'Open Sample prompt with zero signup',
                'Favourites & personal saved collection',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {isSignedIn ? (
              <Link
                to="/browse"
                className="h-11 w-full rounded-full border border-hairline bg-transparent text-ink text-sm font-medium inline-flex items-center justify-center hover:bg-surface transition-standard"
              >
                Browse Free Library
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="h-11 w-full rounded-full border border-hairline bg-transparent text-ink text-sm font-medium inline-flex items-center justify-center hover:bg-surface transition-standard"
                >
                  Create Free Account
                </button>
              </SignUpButton>
            )}
          </div>

          {/* Studio Pro Monthly ($9/mo slashed -> $0 first month, no card needed) */}
          <div className="lg:col-span-7 rounded-[16px] border border-signal bg-elevated p-6 sm:p-8 flex flex-col card-shadow relative">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                Studio Pro · Monthly
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-500">
                1 Month Free · No Card Needed
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-3 mb-2">
                <span className="font-display text-3xl sm:text-4xl font-medium text-muted line-through decoration-2 decoration-muted/70 tabular-nums">
                  $9
                </span>
                <span className="font-display text-5xl sm:text-6xl font-medium text-ink tracking-[-0.04em] tabular-nums">
                  $0
                </span>
                <span className="text-sm text-muted">for your first month</span>
              </div>
              <p className="font-mono text-xs text-muted tabular-nums mb-2">
                Then $9/month after 30 days · Just login required · Cancel anytime
              </p>
              <p className="text-sm text-muted max-w-lg">
                Full studio access to every 3D, WebGL, and scroll-motion Master Prompt without entering a credit card today.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-ink mb-8 flex-1">
              {[
                'Unlimited Master Prompt unlocks',
                'Every new weekly 3D & WebGL drop',
                'Full 6-layer specs + verified CDN assets',
                'Commercial client & agency license',
                'One-click AI builder handoff & remix',
                'No credit card required for Month 1',
              ].map((feat) => (
                <div key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-signal shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {isSignedIn ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleProAction}
                  className="flex-1 h-12 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard disabled:opacity-50"
                >
                  <span>
                    {busy
                      ? 'Opening Checkout...'
                      : subscription.status === 'active'
                      ? 'Studio Pro Active · Manage Plan'
                      : subscription.status === 'trialing'
                      ? 'Free Month Active · View Plan'
                      : subscription.trialEligible
                      ? 'Claim 1 Month Free'
                      : 'Subscribe for $9/month'}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              ) : (
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="flex-1 h-12 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
                  >
                    <span>Login to Claim 1 Month Free</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </SignInButton>
              )}
              <span className="font-mono text-[11px] text-muted text-center sm:text-left shrink-0">
                {subscription.trialEligible ? '$0 today · No card needed' : '$9/mo via Dodo Payments'}
              </span>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div
          id="faq"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4 scroll-mt-20 sm:scroll-mt-24"
        >
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2.5">
              FAQ
            </p>
            <h3 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.03em] text-ink leading-tight mb-3">
              Before you build.
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Clear answers on the free month, $9/mo billing, licensing, and tooling.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-hairline border-y border-hairline">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display font-medium text-base sm:text-lg text-ink">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-ink' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-muted leading-relaxed max-w-2xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
