import React, { useMemo } from 'react';
import { categories } from '../data/categories';
import { usePrompts } from '../context/PromptsContext';

interface CategoryCarouselProps {
  selectedCategory: string | null;
  onSelectCategory: (categoryId: string | null) => void;
}

export const CategoryCarousel: React.FC<CategoryCarouselProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const { prompts, isLoading } = usePrompts();

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    prompts.forEach((p) => {
      const key = (p.category || '').toLowerCase().trim();
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [prompts]);

  return (
    <section
      id="categories"
      className="py-5 border-b border-hairline bg-canvas scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 scroll-smooth touch-pan-x">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className="shrink-0 h-8 w-20 rounded-full bg-surface border border-hairline animate-pulse"
                  />
                ))
              : categories.map((cat) => {
                  const isAll = cat.id === 'all';
                  const isSelected =
                    (selectedCategory === null && isAll) ||
                    selectedCategory?.toLowerCase() === cat.name.toLowerCase();
                  const count = isAll
                    ? prompts.length
                    : cat.id === 'popular'
                    ? prompts.filter((p) => p.isPopular).length
                    : categoryCounts[cat.name.toLowerCase().trim()] || 0;

                  if (!isAll && count === 0) return null;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        if (isAll) {
                          onSelectCategory(null);
                        } else {
                          onSelectCategory(isSelected ? null : cat.name);
                        }
                      }}
                      className={`shrink-0 h-8 px-3.5 rounded-full border text-xs font-medium inline-flex items-center gap-2 transition-standard whitespace-nowrap ${
                        isSelected
                          ? 'bg-ink border-ink text-canvas'
                          : 'bg-surface border-hairline text-ink/80 hover:text-ink hover:border-ink/30'
                      }`}
                    >
                      <span>{cat.name}</span>
                      {count > 0 && (
                        <span
                          className={`font-mono text-[10px] tabular-nums ${
                            isSelected ? 'text-canvas/65' : 'text-muted'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
          </div>

          {selectedCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="shrink-0 h-8 px-3 rounded-full bg-surface border border-hairline text-xs font-medium text-ink hover:bg-hairline/70 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
