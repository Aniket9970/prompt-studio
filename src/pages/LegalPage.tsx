import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { SEO } from '../components/SEO';

export type LegalDocType = 'privacy' | 'terms' | 'refund';

interface LegalSection {
  heading: string;
  body: string[];
}

interface LegalDoc {
  eyebrow: string;
  title: string;
  canonical: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

const LEGAL_DOCS: Record<LegalDocType, LegalDoc> = {
  privacy: {
    eyebrow: 'Legal · Privacy',
    title: 'Privacy Policy',
    canonical: '/privacy',
    description:
      'How propromptstudio collects, uses, and protects your account, usage, and payment information.',
    updated: 'December 30, 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          'When you create an account or sign in to propromptstudio (www.propromptstudio.in), we receive basic profile details such as your name, email address, and profile avatar through our authentication provider, Clerk.',
          'When you subscribe to Studio Pro or purchase Unlimited Lifetime access, payment details (card, UPI, Apple Pay, Google Pay, billing address, and tax details) are collected and processed directly by our Merchant of Record, Dodo Payments. We never see or store your full card number or UPI PIN.',
        ],
      },
      {
        heading: '2. How We Use Your Data',
        body: [
          'We use your account email and user ID to authenticate sessions, activate your 30-day free trial, sync active subscriptions or Lifetime access in our database (Supabase), and send essential billing or support replies.',
          'We do not sell, rent, or trade your personal information to third parties.',
        ],
      },
      {
        heading: '3. Third-Party Services',
        body: [
          'propromptstudio relies on trusted infrastructure providers to operate the service: Clerk (authentication), Dodo Payments (billing, taxes, and invoices), Supabase (database), Cloudflare R2 (media hosting), and Vercel (web hosting). Each provider handles data under its own privacy and security standards.',
        ],
      },
      {
        heading: '4. Cookies & Local Storage',
        body: [
          'We use essential cookies and browser local storage to keep you signed in, remember your light/dark theme preference, and preserve saved favourites.',
        ],
      },
      {
        heading: '5. Data Deletion & Contact',
        body: [
          'You may request access to, correction of, or deletion of your account data at any time by emailing contact@propromptstudio.in. We respond to privacy requests within 7 business days.',
        ],
      },
    ],
  },
  terms: {
    eyebrow: 'Legal · Terms',
    title: 'Terms of Service',
    canonical: '/terms',
    description:
      'Terms of Service and commercial license terms for using propromptstudio Master Prompts and subscriptions.',
    updated: 'December 30, 2026',
    sections: [
      {
        heading: '1. Overview',
        body: [
          'By accessing or using propromptstudio (www.propromptstudio.in), you agree to these Terms of Service. propromptstudio provides curated single-file 3D, WebGL, motion, and UI Master Prompts for developers, designers, and AI builders.',
        ],
      },
      {
        heading: '2. Plans, Free Trial & Billing',
        body: [
          'Studio Pro Monthly includes a 30-day free trial with no credit card required upon account sign-in. After the free month, you may optionally subscribe at $9/month via Dodo Payments. Subscriptions renew monthly until canceled.',
          'Unlimited Lifetime is a one-time payment of $149 via Dodo Payments that grants ongoing access to all current and future prompts in the library with no recurring monthly fee.',
          'All payments, taxes (including VAT/GST where applicable), and receipts are processed by Dodo Payments as our Merchant of Record.',
        ],
      },
      {
        heading: '3. Commercial License & Permitted Use',
        body: [
          'Active Studio Pro and Unlimited Lifetime members receive a commercial license to use generated websites, code, and interfaces created from our Master Prompts in unlimited personal and client projects.',
          'You may NOT redistribute, resell, publish, scrape, or package propromptstudio Master Prompts themselves as a competing prompt library, template pack, or dataset.',
        ],
      },
      {
        heading: '4. Account Responsibility',
        body: [
          'Subscriptions and Lifetime licenses are tied to your individual account. Sharing account credentials or automated bulk scraping of the prompt library may result in suspension without refund.',
        ],
      },
      {
        heading: '5. Changes & Contact',
        body: [
          'We may update these terms as the platform evolves. Questions about licensing or terms can be sent to contact@propromptstudio.in.',
        ],
      },
    ],
  },
  refund: {
    eyebrow: 'Legal · Billing',
    title: 'Refund & Cancellation Policy',
    canonical: '/refund',
    description:
      'Cancellation and refund policy for propromptstudio Studio Pro Monthly subscriptions and Unlimited Lifetime purchases.',
    updated: 'December 30, 2026',
    sections: [
      {
        heading: '1. Free 30-Day Trial & Open Sample',
        body: [
          'Every user can inspect our 16:9 interactive previews, try our open sample Master Prompt, and activate a 30-day Studio Pro free trial with no credit card required before paying anything.',
        ],
      },
      {
        heading: '2. Canceling Studio Pro Monthly ($9/month)',
        body: [
          'You can cancel your Studio Pro monthly subscription at any time in one click from your Account page (Manage Billing Portal). Cancellation stops all future renewals immediately, and you retain full Pro access through the end of your current paid billing period.',
        ],
      },
      {
        heading: '3. Digital Product Refunds',
        body: [
          'Because Master Prompts are instant-access digital products that can be copied immediately after checkout, payments are generally non-refundable once prompt access has been delivered.',
          'However, if you experience a duplicate charge, accidental renewal within 48 hours of billing without usage, or a technical billing issue where access was not unlocked, email contact@propromptstudio.in with your order email and payment ID within 7 days and we will review and issue a refund promptly.',
        ],
      },
      {
        heading: '4. Refund Processing',
        body: [
          'Approved refunds are processed through Dodo Payments back to your original payment method (Card, UPI, Apple Pay, or Google Pay) and typically appear within 5–10 business days depending on your bank.',
        ],
      },
    ],
  },
};

export const LegalPage: React.FC<{ doc: LegalDocType }> = ({ doc }) => {
  const content = LEGAL_DOCS[doc];

  return (
    <main className="min-h-screen bg-canvas text-ink py-12 sm:py-20">
      <SEO
        title={content.title}
        description={content.description}
        canonical={content.canonical}
      />

      <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Studio</span>
        </Link>

        <header className="pb-8 mb-10 border-b border-hairline">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-3">
            {content.eyebrow}
          </p>
          <h1 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] text-ink mb-3">
            {content.title}
          </h1>
          <p className="font-mono text-xs text-muted">
            Last updated: {content.updated}
          </p>
        </header>

        <div className="space-y-8">
          {content.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-[16px] bg-elevated border border-hairline p-6 sm:p-7 card-shadow"
            >
              <h2 className="font-display font-medium text-lg sm:text-xl text-ink mb-3">
                {section.heading}
              </h2>
              <div className="space-y-3 text-sm text-muted leading-relaxed">
                {section.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-ink transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-ink transition-colors">
              Terms of Service
            </Link>
            <Link to="/refund" className="hover:text-ink transition-colors">
              Refund Policy
            </Link>
          </div>
          <a
            href="mailto:contact@propromptstudio.in"
            className="inline-flex items-center gap-2 font-mono text-ink/85 hover:text-signal transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>contact@propromptstudio.in</span>
          </a>
        </div>
      </div>
    </main>
  );
};
