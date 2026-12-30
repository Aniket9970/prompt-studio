import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ArrowUpRight, ChevronDown } from 'lucide-react';
import { SignInButton, SignUpButton, useAuth } from '@clerk/react';
import { useSubscription } from '../context/SubscriptionContext';
import { trackEvent } from '../lib/analytics';

const FAQ_ITEMS = [
  {
    q: 'How does the 1 month free offer work?',
    a: 'Sign in with a free account and claim your 30-day Studio Pro trial instantly — no credit card required. After 30 days, continue at $9/month via Dodo Payments, upgrade to Unlimited Lifetime, or stay on Free Access.',
  },
  {
    q: 'What is included in Unlimited Lifetime?',
    a: 'Pay $149 once via Dodo Payments for ongoing access to every current and future 3D, WebGL, and motion prompt in the library, with zero recurring monthly fees and a multi-client agency license.',
  },
  {
    q: 'Which AI builders are these prompts formatted for?',
    a: 'Each prompt is structured as a single-file specification formatted for Claude, Antigravity, and Codex.',
  },
  {
    q: 'What is inside each Master Prompt?',
    a: 'Every release follows a 6-section layout: color and typography tokens, viewport bounds, inline GLSL/JS animation engines, motion timing, hosted media references, and a completion checklist.',
  },
  {
    q: 'Can I use the generated sites for commercial client work?',
    a: 'Yes. Both Studio Pro ($9/month) and Unlimited Lifetime ($149 one-time) include a commercial license for client projects.',
  },
  {
    q: 'Can I cancel anytime once monthly billing starts?',
    a: 'Yes. No card is collected during your free month. Once subscribed at $9/month via Dodo Payments, manage or cancel anytime from your Account page.',
  },
  {
    q: 'Can I connect ProPrompt Studio directly inside Cursor, Claude Code, or Antigravity via MCP?',
    a: 'Yes. Connect our Remote Streamable HTTP MCP server at https://www.propromptstudio.in/api/mcp. Anyone can browse the catalog and pull the open Solaire Atlas sample with no key, while Studio Pro, 30-day Trial, and Unlimited Lifetime members can generate a personal API key to unlock full Master Prompts directly inside their AI agent.',
  },
];

export const PricingSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { isSignedIn } = useAuth();
  const { subscription, startStripeCheckout } = useSubscription();
  const [busyPlan, setBusyPlan] = useState<'pro' | 'lifetime' | null>(null);
  const navigate = useNavigate();

  const handleProAction = async () => {
    if (subscription.hasProAccess) {
      navigate('/account?tab=profile');
      return;
    }
    if (subscription.trialEligible) {
      trackEvent('checkout_clicked', { plan: 'pro', source: 'pricing' });
      navigate('/checkout?plan=pro');
      return;
    }
    trackEvent('checkout_clicked', { plan: 'pro', source: 'pricing' });
    setBusyPlan('pro');
    await startStripeCheckout('pro');
    setBusyPlan(null);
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
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Simple pricing for{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                builders
              </span>
              .
            </h2>
          </div>

          <p className="text-sm text-muted max-w-md leading-relaxed">
            Start with 1 full month of Studio Pro free — no credit card needed, just sign in. Or go Unlimited once via Dodo Payments.
          </p>
        </div>

        {/* 3-Column Pricing Grid: Free / Studio Pro ($9 slashed -> $0) / Unlimited Lifetime */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch mb-16 sm:mb-24">
          {/* Card 1: Free Account */}
          <div className="rounded-[16px] border border-hairline bg-elevated p-6 sm:p-8 flex flex-col card-shadow">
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
                Browse all 16:9 previews and try our open Solaire Atlas Master Prompt sample.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink/85 mb-8 flex-1">
              {[
                '1 full open sample prompt (Solaire Atlas)',
                'Public MCP server access (search & open sample)',
                'All 16:9 video & responsive viewport previews',
                'Favourites & saved gallery bookmarks',
                'No credit card required',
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

          {/* Card 2: Studio Pro Monthly ($9 slashed -> $0 first month, no card needed) */}
          <div className="rounded-[16px] border border-signal bg-elevated p-6 sm:p-8 flex flex-col card-shadow relative">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                Studio Pro · Monthly
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-500">
                1 Month Free
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2.5 mb-2">
                <span className="font-display text-2xl sm:text-3xl font-medium text-muted line-through decoration-2 decoration-muted/70 tabular-nums">
                  $9
                </span>
                <span className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-[-0.04em] tabular-nums">
                  $0
                </span>
                <span className="text-sm text-muted">/ first month</span>
              </div>
              <p className="font-mono text-[11px] text-muted tabular-nums mb-2">
                Then $9/mo via Dodo Payments · No card for Month 1
              </p>
              <p className="text-sm text-muted">
                Unlock every 3D, WebGL, and scroll-motion Master Prompt in the library.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink mb-8 flex-1">
              {[
                'Full access to every Master Prompt in the library',
                'Authenticated MCP server for Cursor, Claude & Antigravity',
                'Full 6-layer prompt specs with media references',
                'Source code downloads as packages are linked',
                'Commercial client license included',
                'No credit card required for Month 1',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-signal shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {isSignedIn ? (
              <button
                type="button"
                disabled={busyPlan !== null}
                onClick={handleProAction}
                className="h-11 w-full rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard disabled:opacity-50"
              >
                <span>
                  {busyPlan === 'pro'
                    ? 'Opening Checkout...'
                    : subscription.status === 'active'
                    ? 'Pro Active · Manage Plan'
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
                  className="h-11 w-full rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
                >
                  <span>Login to Claim 1 Month Free</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </SignInButton>
            )}
          </div>

          {/* Card 3: Unlimited Lifetime Access */}
          <div className="rounded-[16px] border border-hairline bg-elevated p-6 sm:p-8 flex flex-col card-shadow">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Unlimited · Lifetime
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                One-Time
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-display text-4xl sm:text-5xl font-medium text-ink tabular-nums">
                  $149
                </span>
                <span className="text-sm text-muted">once · forever</span>
              </div>
              <p className="text-sm text-muted">
                Pay once via Dodo Payments for ongoing access to every current and future drop.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink/85 mb-8 flex-1">
              {[
                'Everything inside Studio Pro, forever',
                'Lifetime MCP API access across every future drop',
                'Zero recurring monthly fees',
                'All future 3D, WebGL & motion additions',
                'Multi-client studio & agency license',
                'Priority custom remix requests',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => {
                trackEvent('checkout_clicked', { plan: 'lifetime', source: 'pricing' });
                navigate('/checkout?plan=lifetime');
              }}
              className="h-11 w-full rounded-full border border-hairline bg-surface text-ink text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-hairline/70 transition-standard"
            >
              <span>Go Unlimited Forever</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div
          id="faq"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4 scroll-mt-20 sm:scroll-mt-24"
        >
          <div className="lg:col-span-4">
            <h3 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.03em] text-ink leading-tight mb-3">
              Before you build.
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Clear answers on the free month, $9/mo billing, Unlimited Lifetime access, and licensing.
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
