import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { TrendingSection } from '../components/TrendingSection';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { FeaturedPrompts } from '../components/FeaturedPrompts';
import { WorkflowSection } from '../components/WorkflowSection';
import { PricingSection } from '../components/PricingSection';
import { GalleryReelSection } from '../components/GalleryReelSection';
import { CtaBanner } from '../components/CtaBanner';
import { usePrompts } from '../context/PromptsContext';
import { SEO } from '../components/SEO';

const HOME_FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does the 1 month free offer work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sign in with a free account and claim your 30-day Studio Pro trial instantly — no credit card required. After 30 days, continue at $9/month via Dodo Payments, upgrade to Unlimited Lifetime, or stay on Free Access.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is included in Unlimited Lifetime?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pay $149 once via Dodo Payments for ongoing access to every current and future 3D, WebGL, and motion prompt in the library, with zero recurring monthly fees and a multi-client agency license.',
      },
    },
    {
      '@type': 'Question',
      name: 'Which AI builders are these prompts formatted for?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Each prompt is structured as a single-file specification formatted for Claude, Antigravity, and Codex.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is inside each Master Prompt?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Every release follows a 6-section layout: color and typography tokens, viewport bounds, inline GLSL/JS animation engines, motion timing, hosted media references, and a completion checklist.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I use the generated sites for commercial client work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Both Studio Pro ($9/month) and Unlimited Lifetime ($149 one-time) include a commercial license for client projects.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I cancel anytime once monthly billing starts?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. No card is collected during your free month. Once subscribed at $9/month via Dodo Payments, manage or cancel anytime from your Account page.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I connect ProPrompt Studio directly inside Cursor, Claude Code, or Antigravity via MCP?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Connect our Remote Streamable HTTP MCP server at https://www.propromptstudio.in/api/mcp. Anyone can browse the catalog and pull the open Solaire Atlas sample with no key, while Studio Pro, 30-day Trial, and Unlimited Lifetime members can generate a personal API key to unlock full Master Prompts directly inside their AI agent.',
      },
    },
  ],
};

export const HomePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { prompts } = usePrompts();

  return (
    <main>
      <SEO
        title="3D Website & Motion AI Prompts | propromptstudio"
        description="Single-file 3D website, WebGL, and scroll-animation AI prompts built for Claude, Antigravity, and Codex. Try free samples or start a 30-day trial."
        canonical="/"
        schema={HOME_FAQ_SCHEMA}
      />
      <Hero
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      {/* Interactive Catalog FIRST — immediate access for prompt visitors */}
      <div className="relative bg-canvas border-b border-hairline">
        <CategoryCarousel
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        <FeaturedPrompts
          prompts={prompts}
          selectedCategory={selectedCategory}
          searchQuery=""
        />
      </div>
      <TrendingSection />
      <WorkflowSection />
      <PricingSection />
      <GalleryReelSection />
      <CtaBanner />
    </main>
  );
};
