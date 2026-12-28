import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowUpRight, ChevronDown, Clock } from 'lucide-react';
import { FREE_SAMPLE_PROMPT_ID } from '../lib/access';

const FAQ_ITEMS = [
  {
    q: 'Are paid plans live right now?',
    a: 'Not yet — we are finishing payment gateway verification before opening Studio Pro ($9/month) and Unlimited Lifetime ($149 one-time). You can preview every 16:9 build and test the open Solaire Atlas sample prompt free right now.',
  },
  {
    q: 'Why is only one prompt open right now?',
    a: 'Solaire Atlas is intentionally open as a full sample so you can inspect the exact format and depth before subscribing. The other prompts stay locked until paid checkout launches.',
  },
  {
    q: 'What will be included in Unlimited Lifetime?',
    a: 'Pay $149 once when checkout opens to get ongoing access to every current and future 3D, WebGL, and motion prompt in the library, plus downloadable source code packages once linked.',
  },
  {
    q: 'Which AI builders are these prompts formatted for?',
    a: 'Each prompt is structured as a single-file specification formatted for Claude, Cursor, Codex, Antigravity, Bolt, Lovable, and v0.',
  },
  {
    q: 'What is inside a typical prompt specification?',
    a: 'Each release uses a 6-section layout: color and typography tokens, viewport bounds, inline GLSL/JS animation engines, motion timing, hosted media references, and a completion checklist.',
  },
  {
    q: 'How can I get notified when payments open?',
    a: 'Subscribe to the New Drops form in the footer or email contact@propromptstudio.in and we will let you know as soon as Pro and Lifetime checkout go live.',
  },
];

export const PricingSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
            Explore every preview and try the open Solaire Atlas sample free today. Paid checkout is coming soon while payment verification wraps up.
          </p>
        </div>

        {/* 3-Column Pricing Grid: Free Active / Pro Coming Soon / Lifetime Coming Soon */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch mb-16 sm:mb-24">
          {/* Card 1: Free Access (Available Now) */}
          <div className="rounded-[16px] border border-hairline bg-elevated p-6 sm:p-8 flex flex-col card-shadow">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Free Access
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-500">
                Available Now
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-display text-4xl sm:text-5xl font-medium text-ink tabular-nums">
                  $0
                </span>
                <span className="text-sm text-muted">/ forever</span>
              </div>
              <p className="text-sm text-muted">
                Browse the full 16:9 gallery and inspect one complete open Master Prompt sample.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink/85 mb-8 flex-1">
              {[
                '1 full open sample prompt (Solaire Atlas)',
                'All 16:9 video & responsive viewport previews',
                'Favourites & saved gallery bookmarks',
                'No credit card required',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link
              to={`/prompt/solaire-atlas-world-horizons-3d-gallery--${FREE_SAMPLE_PROMPT_ID}`}
              className="h-11 w-full rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
            >
              <span>Open Free Sample</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 2: Studio Pro Monthly (Coming Soon — payments not live yet) */}
          <div className="rounded-[16px] border border-hairline bg-elevated p-6 sm:p-8 flex flex-col card-shadow relative">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Studio Pro · Monthly
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-surface border border-hairline font-mono text-[10px] uppercase tracking-[0.1em] text-muted inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Coming Soon</span>
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-display text-4xl sm:text-5xl font-medium text-ink tracking-[-0.04em] tabular-nums">
                  $9
                </span>
                <span className="text-sm text-muted">/ month</span>
              </div>
              <p className="font-mono text-[11px] text-muted mb-2">
                Planned rate · Checkout not live yet
              </p>
              <p className="text-sm text-muted">
                Full prompt access to every 3D, WebGL, and scroll-motion build once live checkout opens.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink/75 mb-8 flex-1">
              {[
                'Full access to every Master Prompt in the library',
                'Full 6-layer prompt specs with media links',
                'Downloadable source code packages (rolling out)',
                'Commercial client license',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="h-11 w-full rounded-full border border-hairline bg-surface text-muted text-sm font-medium inline-flex items-center justify-center gap-2 cursor-not-allowed"
            >
              <Clock className="w-4 h-4" />
              <span>Coming Soon</span>
            </button>
          </div>

          {/* Card 3: Unlimited Lifetime Access (Coming Soon — payments not live yet) */}
          <div className="rounded-[16px] border border-hairline bg-elevated p-6 sm:p-8 flex flex-col card-shadow">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Unlimited · Lifetime
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-surface border border-hairline font-mono text-[10px] uppercase tracking-[0.1em] text-muted inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Coming Soon</span>
              </span>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-display text-4xl sm:text-5xl font-medium text-ink tabular-nums">
                  $149
                </span>
                <span className="text-sm text-muted">once · forever</span>
              </div>
              <p className="font-mono text-[11px] text-muted mb-2">
                Planned one-time price · Checkout not live yet
              </p>
              <p className="text-sm text-muted">
                Pay once when checkout opens and keep ongoing access to current and future drops.
              </p>
            </div>

            <ul className="space-y-3 text-sm text-ink/75 mb-8 flex-1">
              {[
                'Everything inside Studio Pro, one-time fee',
                'No recurring monthly billing',
                'All future 3D, WebGL & motion additions',
                'Multi-client agency license',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="h-11 w-full rounded-full border border-hairline bg-surface text-muted text-sm font-medium inline-flex items-center justify-center gap-2 cursor-not-allowed"
            >
              <Clock className="w-4 h-4" />
              <span>Coming Soon</span>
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
              Clear answers on launch timing, the open sample, and planned pricing.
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
