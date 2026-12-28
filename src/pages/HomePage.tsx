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

export const HomePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { prompts } = usePrompts();

  return (
    <main>
      <SEO
        title="propromptstudio — Curated 3D, WebGL & Motion Master Prompts"
        description="Structured single-file 3D, WebGL, and scroll-motion Master Prompts formatted for Claude, Cursor, Codex, Antigravity, Bolt, Lovable, and v0."
        canonical="/"
        keywords="AI Prompts, 3D WebGL Prompts, Motion Website Prompts, Claude Prompts, Cursor Rules, Single-File HTML Prompts, propromptstudio"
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
