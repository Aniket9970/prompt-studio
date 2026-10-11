import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { FeaturedPrompts } from '../components/FeaturedPrompts';
import { CtaBanner } from '../components/CtaBanner';
import { usePrompts } from '../context/PromptsContext';
import { SEO } from '../components/SEO';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { prompts } = usePrompts();

  return (
    <div>
      <SEO
        title="Marketplace for High-Performance AI Prompts"
        description="Unlock the full potential of AI with curated, production-ready prompts for Claude, Cursor, ChatGPT, and AI web applications."
        canonical="/"
        keywords="AI Prompts, Claude 3.5 Sonnet Prompts, Cursor AI Rules, AI Prompt Marketplace, ChatGPT Prompts, Prompt Engineering"
      />
      <Hero searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <CategoryCarousel
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      <FeaturedPrompts
        prompts={prompts}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
      />
      <CtaBanner />
    </div>
  );
};
