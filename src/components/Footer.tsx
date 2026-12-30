import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Instagram, Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { trackEvent } from '../lib/analytics';

const ThreadsIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M19 12a7 7 0 1 0-2.1 5" />
    <path d="M15.5 11.5c-.2-2-1.4-3.3-3.4-3.3-1.6 0-2.8.8-3.2 2" />
    <path d="M15.6 12.2c0 2.1-1.3 3.4-3.2 3.4-1.6 0-2.8-.9-2.8-2.2 0-1.4 1.2-2.2 3-2.2 1.1 0 2.1.2 3 .7" />
    <path d="M15.5 11.5c0 2.4.8 4 2.3 4 1.1 0 1.7-.9 1.7-2.6" />
  </svg>
);

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const resp = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          source: 'footer',
          referrer: typeof window !== 'undefined' ? window.location.pathname : null,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setError(data?.error || 'Could not save your email right now. Please try again.');
        return;
      }
      setSubscribed(true);
      setEmail('');
      trackEvent('newsletter_subscribed', { source: 'footer' });
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-hairline bg-canvas text-ink transition-colors duration-300">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-14 sm:mb-16">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center group mb-4">
              <BrandLogo size="sm" />
            </Link>
            <p className="text-sm text-muted leading-relaxed max-w-xs mb-4">
              Curated single-file 3D WebGL, interactive motion, and editorial Master Prompts for AI builders.
            </p>
            <a
              href="mailto:contact@propromptstudio.in"
              className="inline-block font-mono text-xs text-ink/85 hover:text-signal transition-colors mb-5"
            >
              contact@propromptstudio.in
            </a>
            <div className="flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/propromptstudio"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow ProPrompt Studio on Instagram"
                title="Instagram (@propromptstudio)"
                className="w-9 h-9 rounded-full bg-surface border border-hairline flex items-center justify-center text-muted hover:text-ink hover:border-ink/30 transition-standard"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.threads.net/@propromptstudio"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow ProPrompt Studio on Threads"
                title="Threads (@propromptstudio)"
                className="w-9 h-9 rounded-full bg-surface border border-hairline flex items-center justify-center text-muted hover:text-ink hover:border-ink/30 transition-standard"
              >
                <ThreadsIcon className="w-4 h-4" />
              </a>
              <a
                href="mailto:contact@propromptstudio.in"
                aria-label="Email contact@propromptstudio.in"
                title="contact@propromptstudio.in"
                className="w-9 h-9 rounded-full bg-surface border border-hairline flex items-center justify-center text-muted hover:text-ink hover:border-ink/30 transition-standard"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-4">
              Library
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/#featured" className="text-ink/80 hover:text-ink transition-colors">
                  Catalog
                </Link>
              </li>
              <li>
                <Link to="/#trending" className="text-ink/80 hover:text-ink transition-colors">
                  Featured Previews
                </Link>
              </li>
              <li>
                <Link to="/browse" className="text-ink/80 hover:text-ink transition-colors">
                  All Prompts
                </Link>
              </li>
              <li>
                <Link to="/#gallery" className="text-ink/80 hover:text-ink transition-colors">
                  Gallery Reel
                </Link>
              </li>
              <li>
                <Link to="/category/3d" className="text-ink/80 hover:text-ink transition-colors">
                  3D &amp; WebGL Prompts
                </Link>
              </li>
              <li>
                <Link to="/category/hero" className="text-ink/80 hover:text-ink transition-colors">
                  Hero Prompts
                </Link>
              </li>
              <li>
                <Link to="/category/landing-page" className="text-ink/80 hover:text-ink transition-colors">
                  Landing Pages
                </Link>
              </li>
              <li>
                <Link to="/category/portfolio" className="text-ink/80 hover:text-ink transition-colors">
                  Portfolio Prompts
                </Link>
              </li>
              <li>
                <Link to="/category/creative" className="text-ink/80 hover:text-ink transition-colors">
                  Creative Prompts
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/#workflow" className="text-ink/80 hover:text-ink transition-colors">
                  Architecture
                </Link>
              </li>
              <li>
                <Link to="/#pricing" className="text-ink/80 hover:text-ink transition-colors">
                  Pricing Plans
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="text-ink/80 hover:text-ink transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-ink/80 hover:text-ink transition-colors">
                  Account &amp; Plan
                </Link>
              </li>
              <li>
                <Link to="/mcp" className="text-ink/80 hover:text-ink transition-colors">
                  MCP Server
                </Link>
              </li>
              <li>
                <Link to="/claude-website-prompts" className="text-ink/80 hover:text-ink transition-colors">
                  Claude Prompts
                </Link>
              </li>
              <li>
                <Link to="/antigravity-prompts" className="text-ink/80 hover:text-ink transition-colors">
                  Antigravity Prompts
                </Link>
              </li>
              <li>
                <Link to="/codex-prompts" className="text-ink/80 hover:text-ink transition-colors">
                  Codex Prompts
                </Link>
              </li>
              <li>
                <Link to="/3d-motion-websites" className="text-ink/80 hover:text-ink transition-colors">
                  3D &amp; Motion Sites
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-4">
              New Drops
            </h4>
            <p className="text-sm text-muted leading-relaxed mb-4">
              Get notified when new 3D, WebGL, and scroll-motion prompts are added to the library.
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-medium">
                <Check className="w-3.5 h-3.5" />
                <span>You&apos;re on the list for new drops.</span>
              </div>
            ) : (
              <div className="space-y-2">
                <form
                  onSubmit={handleSubmit}
                  className="flex items-center p-1.5 rounded-xl bg-surface border border-hairline focus-within:border-signal transition-colors"
                >
                  <input
                    type="email"
                    required
                    disabled={submitting}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="you@studio.com"
                    className="flex-1 min-w-0 bg-transparent px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-label="Subscribe to new drops"
                    className="w-8 h-8 rounded-lg bg-ink text-canvas flex items-center justify-center shrink-0 hover:opacity-90 transition-standard disabled:opacity-60"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
                {error && <p className="text-xs text-rose-500 px-1">{error}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted">
          <p>© 2026 propromptstudio · All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="hover:text-ink transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-ink transition-colors">
              Terms
            </Link>
            <Link to="/refund" className="hover:text-ink transition-colors">
              Refund Policy
            </Link>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]">
            Single-file 3D &amp; motion specs
          </p>
        </div>
      </div>
    </footer>
  );
};
