import React, { useState, useEffect } from 'react';
import { PromptItem } from '../types';
import { PromptCard } from './PromptCard';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePrompts } from '../context/PromptsContext';
import { isOpenSamplePrompt } from '../lib/access';

interface FeaturedPromptsProps {
  prompts: PromptItem[];
  selectedCategory: string | null;
  searchQuery: string;
}

type FilterTab = 'All' | 'Popular' | 'Sample';

const PROMPTS_PER_PAGE = 12;

export const FeaturedPrompts: React.FC<FeaturedPromptsProps> = ({
  prompts,
  selectedCategory,
  searchQuery,
}) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const { getPromptPopularity, isLoading } = usePrompts();

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, activeTab]);

  const filteredPrompts = prompts
    .filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.creator.name.toLowerCase().includes(q) ||
          p.creator.handle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }

      if (selectedCategory && selectedCategory.toLowerCase() !== 'all') {
        if (selectedCategory.toLowerCase() === 'popular') {
          if (!p.isPopular) return false;
        } else if (p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      if (activeTab === 'Sample') {
        return isOpenSamplePrompt(p);
      }

      return true;
    })
    .sort((a, b) => {
      if (activeTab === 'Popular') {
        return getPromptPopularity(b) - getPromptPopularity(a);
      }
      return 0;
    });

  const totalPages = Math.max(1, Math.ceil(filteredPrompts.length / PROMPTS_PER_PAGE));
  const startIndex = (currentPage - 1) * PROMPTS_PER_PAGE;
  const endIndex = Math.min(startIndex + PROMPTS_PER_PAGE, filteredPrompts.length);
  const paginatedPrompts = filteredPrompts.slice(startIndex, startIndex + PROMPTS_PER_PAGE);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setCurrentPage(newPage);
    const section = document.getElementById('featured');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="featured" className="py-14 sm:py-20 bg-canvas scroll-mt-20 sm:scroll-mt-24">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Interactive{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                catalog
              </span>
              .
            </h2>
            {isLoading ? (
              <div className="mt-2.5 h-4 w-44 rounded bg-surface animate-pulse" />
            ) : (
              filteredPrompts.length > 0 && (
                <p className="mt-2.5 text-sm text-muted tabular-nums">
                  Showing {startIndex + 1}–{endIndex} of {filteredPrompts.length} builds
                  {selectedCategory ? ` in ${selectedCategory}` : ''}
                </p>
              )
            )}
          </div>

          <div className="inline-flex items-center p-1 rounded-full bg-surface border border-hairline self-start md:self-auto">
            {(['All', 'Popular', 'Sample'] as FilterTab[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-standard ${
                    isActive
                      ? 'bg-elevated text-ink shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex flex-col">
                <div className="aspect-video rounded-[12px] bg-surface border border-hairline animate-pulse" />
                <div className="pt-3 px-0.5 flex items-center justify-between gap-3">
                  <div className="h-4 w-3/5 rounded bg-surface animate-pulse" />
                  <div className="h-4 w-16 rounded bg-surface animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : paginatedPrompts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
            {paginatedPrompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-surface/50 rounded-[16px] border border-hairline px-6">
            <p className="font-display text-xl font-medium text-ink mb-2">
              {prompts.length === 0 ? 'No prompts published yet' : 'No builds match your filter'}
            </p>
            <p className="text-sm text-muted mb-6 max-w-md mx-auto">
              {prompts.length === 0
                ? 'Published prompts will appear here as soon as they go live.'
                : 'Try another category, clear the search query, or switch back to All.'}
            </p>
            {prompts.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('All')}
                className="h-10 px-5 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-5 bg-elevated border border-hairline rounded-full">
            <p className="font-mono text-xs text-muted tabular-nums">
              Page <span className="text-ink font-medium">{currentPage}</span> / {totalPages}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="h-9 px-3 rounded-full border border-hairline text-xs font-medium text-ink flex items-center gap-1 disabled:opacity-35 hover:enabled:bg-surface transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-9 h-9 rounded-full font-mono text-xs tabular-nums transition-standard ${
                    pageNum === currentPage
                      ? 'bg-ink text-canvas font-medium'
                      : 'text-muted hover:text-ink hover:bg-surface'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="h-9 px-3 rounded-full border border-hairline text-xs font-medium text-ink flex items-center gap-1 disabled:opacity-35 hover:enabled:bg-surface transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {!isLoading && filteredPrompts.length > 0 && (
          <div className="mt-10 text-center">
            <Link
              to="/browse"
              className="inline-flex items-center gap-2.5 h-11 px-6 rounded-full border border-hairline bg-elevated text-ink text-sm font-medium hover:bg-surface hover:border-ink/30 transition-standard"
            >
              <span>Browse Full Catalog</span>
              <span className="font-mono text-[11px] tabular-nums text-muted">
                {prompts.length}
              </span>
              <ArrowUpRight className="w-4 h-4 text-muted" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
