import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { TrendingSection } from '../components/TrendingSection';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { FeaturedPrompts } from '../components/FeaturedPrompts';
import { WorkflowSection } from '../components/WorkflowSection';
import { FreeSampleSection } from '../components/FreeSampleSection';
import { PricingSection } from '../components/PricingSection';
import { GalleryReelSection } from '../components/GalleryReelSection';
import { CtaBanner } from '../components/CtaBanner';
import { usePrompts } from '../context/PromptsContext';
import { SEO } from '../components/SEO';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { prompts } = usePrompts();

  return (
    <main>
      <SEO
        title="ProPrompt Studio — One-Shot 3D, WebGL & Motion Master Prompts"
        description="Deterministic single-file 3D, WebGL, and scroll-motion Master Prompts engineered to compile one-shot inside Claude, Cursor, ChatGPT, Gemini, Bolt, Lovable, and v0."
        canonical="/"
        keywords="AI Prompts, 3D WebGL Prompts, Motion Website Prompts, Claude Prompts, Cursor Rules, Single-File HTML Prompts, ProPrompt Studio"
      />
      <Hero searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <TrendingSection />
      <div className="relative bg-canvas">
        <CategoryCarousel
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        <FeaturedPrompts
          prompts={prompts}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
        />
      </div>
      <WorkflowSection />
      <FreeSampleSection />
      <PricingSection />
      <GalleryReelSection />
      <CtaBanner />
    </main>
  );
};
