import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Star,
  LayoutGrid,
  List,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { usePrompts } from '../context/PromptsContext';
import { PromptCard } from '../components/PromptCard';
import { motion, AnimatePresence } from 'motion/react';
import { SEO } from '../components/SEO';
import {
  INDEXABLE_CATEGORIES,
  getCategoryBySlug,
  getCategorySlug,
} from '../data/categories';

const PROMPTS_PER_PAGE = 15;

const FILTER_CATEGORIES = [
  'Sections',
  'Hero',
  'Landing Page',
  'SaaS',
  'Agency',
  'Creative',
  'Portfolio',
  '3D',
  'AI',
  'Fintech',
  'Technology',
  'Travel',
  'Wellness',
  '3D Website',
  'Ecommerce',
  'Carousel',
];

export const BrowsePage: React.FC = () => {
  const { slug: categorySlug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const activeCategoryMeta = categorySlug ? getCategoryBySlug(categorySlug) : undefined;
  const { prompts, isLoading, getPromptPopularity } = usePrompts();
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    if (activeCategoryMeta) return [activeCategoryMeta.name];
    const categoryParam = searchParams.get('category');
    return categoryParam ? [categoryParam] : [];
  });
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(100);
  const [minRating4, setMinRating4] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('Popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    if (categorySlug) {
      setSelectedCategories(activeCategoryMeta ? [activeCategoryMeta.name] : []);
    } else {
      const categoryParam = searchParams.get('category');
      if (categoryParam) {
        const matched = getCategoryBySlug(categoryParam);
        setSelectedCategories([matched ? matched.name : categoryParam]);
      } else {
        setSelectedCategories([]);
      }
    }
    const queryParam = searchParams.get('search') || searchParams.get('q');
    if (queryParam) {
      setSearch(queryParam);
    }
  }, [categorySlug, activeCategoryMeta, searchParams]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategories, selectedModels, maxPrice, minRating4, sortBy]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.some((c) => c.toLowerCase() === cat.toLowerCase())
        ? prev.filter((c) => c.toLowerCase() !== cat.toLowerCase())
        : [...prev, cat]
    );
  };

  const toggleModel = (model: string) => {
    setSelectedModels((prev) =>
      prev.includes(model) ? prev.filter((m) => m !== model) : [...prev, model]
    );
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setSelectedModels([]);
    setMaxPrice(100);
    setMinRating4(false);
    setSearch('');
    setSortBy('Popular');
    setCurrentPage(1);
  };

  const filteredPrompts = useMemo(() => {
    return prompts
      .filter((prompt) => {
        if (search.trim()) {
          const q = search.toLowerCase();
          const matches =
            prompt.title.toLowerCase().includes(q) ||
            prompt.description.toLowerCase().includes(q) ||
            prompt.creator.name.toLowerCase().includes(q) ||
            prompt.creator.handle.toLowerCase().includes(q) ||
            prompt.category.toLowerCase().includes(q);
          if (!matches) return false;
        }

        if (
          selectedCategories.length > 0 &&
          !selectedCategories.some(
            (sc) => sc.toLowerCase() === (prompt.category || '').toLowerCase()
          )
        ) {
          return false;
        }

        if (selectedModels.length > 0) {
          const matchesFmt =
            selectedModels.includes(prompt.model) ||
            (prompt.typeLabel && selectedModels.includes(prompt.typeLabel));
          if (!matchesFmt) return false;
        }

        const numericPrice = typeof prompt.price === 'number' ? prompt.price : 0;
        if (numericPrice > maxPrice) return false;

        if (minRating4 && (prompt.rating || 0) < 4.0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'Popular') return getPromptPopularity(b) - getPromptPopularity(a);
        if (sortBy === 'Newest') return (b.isRecent ? 1 : 0) - (a.isRecent ? 1 : 0);
        if (sortBy === 'PriceLow') {
          const pA = typeof a.price === 'number' ? a.price : 0;
          const pB = typeof b.price === 'number' ? b.price : 0;
          return pA - pB;
        }
        if (sortBy === 'PriceHigh') {
          const pA = typeof a.price === 'number' ? a.price : 0;
          const pB = typeof b.price === 'number' ? b.price : 0;
          return pB - pA;
        }
        return 0;
      });
  }, [
    prompts,
    search,
    selectedCategories,
    selectedModels,
    maxPrice,
    minRating4,
    sortBy,
    getPromptPopularity,
  ]);

  const activeFiltersCount =
    selectedCategories.length +
    selectedModels.length +
    (minRating4 ? 1 : 0) +
    (maxPrice < 100 ? 1 : 0);

  const filterContent = (
    <div id="categories" className="space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Categories
          </h3>
          {selectedCategories.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="text-xs font-medium text-signal hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 no-scrollbar">
          {FILTER_CATEGORIES.map((cat) => {
            const checked = selectedCategories.some(
              (c) => c.toLowerCase() === cat.toLowerCase()
            );
            return (
              <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleCategory(cat)}
                  className="w-4 h-4 rounded border-hairline accent-signal cursor-pointer"
                />
                <span className="text-sm text-ink/80 group-hover:text-ink transition-colors">
                  {cat}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted mb-4">
          Format
        </h3>
        <div className="space-y-2.5">
          {[
            { label: 'Interactive Apps', key: 'Interactive App' },
            { label: 'Full Landing Pages', key: 'Full Landing Page' },
            { label: '3D & WebGL Experiences', key: '3D Web' },
            { label: 'Hero Sections', key: 'Hero Section' },
            { label: 'Feature Sections', key: 'Feature Section' },
          ].map((fmt) => (
            <label key={fmt.key} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedModels.includes(fmt.key)}
                onChange={() => toggleModel(fmt.key)}
                className="w-4 h-4 rounded border-hairline accent-signal cursor-pointer"
              />
              <span className="text-sm text-ink/80 group-hover:text-ink transition-colors">
                {fmt.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Max Price
          </h3>
          <span className="font-mono text-xs text-ink tabular-nums">
            {maxPrice >= 100 ? '$100+' : `$${maxPrice}`}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="range-slider w-full appearance-none bg-transparent cursor-pointer"
        />
        <div className="flex justify-between mt-2 text-[11px] font-mono text-muted">
          <span>Free</span>
          <span>$100+</span>
        </div>
      </div>

      <div>
        <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted mb-3">
          Rating
        </h3>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={minRating4}
            onChange={(e) => setMinRating4(e.target.checked)}
            className="w-4 h-4 rounded border-hairline accent-signal cursor-pointer"
          />
          <span className="inline-flex items-center gap-1.5 text-sm text-ink/80">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            4.0 &amp; up
          </span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full h-10 rounded-full bg-surface border border-hairline text-xs font-medium text-ink hover:bg-hairline/70 transition-colors"
      >
        Reset Filters
      </button>
    </div>
  );

  const queryCatParam = searchParams.get('category');
  const queryCatMeta = queryCatParam ? getCategoryBySlug(queryCatParam) : undefined;
  const activeCategoryLinks = useMemo(() => {
    const counts = new Map<string, number>();
    prompts.forEach((p) => {
      const slug = getCategorySlug(p.category);
      if (slug) counts.set(slug, (counts.get(slug) || 0) + 1);
    });
    return INDEXABLE_CATEGORIES.filter((c) => (counts.get(c.slug) || 0) > 0).map((c) => ({
      ...c,
      itemCount: counts.get(c.slug) || 0,
    }));
  }, [prompts]);

  if (categorySlug && !activeCategoryMeta) {
    return (
      <main className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center px-4 py-20">
        <SEO title="Category Not Found" noIndex />
        <div className="max-w-md text-center space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            Error 404
          </p>
          <h1 className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.035em] text-ink">
            Category not found.
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            That prompt category doesn&apos;t exist. Explore all available categories in the catalog.
          </p>
          <Link
            to="/browse"
            className="h-10 px-5 rounded-full bg-ink text-canvas text-xs font-medium inline-flex items-center justify-center hover:opacity-90 transition-standard"
          >
            Browse All Prompts
          </Link>
        </div>
      </main>
    );
  }

  const canonicalPath = activeCategoryMeta
    ? `/category/${activeCategoryMeta.slug}`
    : queryCatMeta
    ? `/category/${queryCatMeta.slug}`
    : '/browse';

  const pageTitle = activeCategoryMeta
    ? activeCategoryMeta.seoTitle
    : selectedCategories.length === 1
    ? `${selectedCategories[0]} AI Prompts`
    : search.trim()
    ? `Search "${search}"`
    : 'AI Website Design Prompts & 3D Templates';

  const pageDescription = activeCategoryMeta
    ? activeCategoryMeta.description
    : 'Explore AI website design prompts and 3D website templates built for Claude, Antigravity, and Codex. Filter by category, format, and price.';

  const pageHeading = activeCategoryMeta
    ? activeCategoryMeta.heading
    : selectedCategories.length === 1
    ? `${selectedCategories[0]} AI Prompts`
    : 'AI Website Design Prompts & 3D Templates';

  const pageIntro = activeCategoryMeta
    ? activeCategoryMeta.intro
    : 'Verified single-file 3D website templates, WebGL specs, and scroll-animation prompts formatted for Claude, Antigravity, and Codex.';

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: pageHeading,
        description: pageDescription,
        url: `https://www.propromptstudio.in${canonicalPath}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: activeCategoryMeta
          ? [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://www.propromptstudio.in/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Browse',
                item: 'https://www.propromptstudio.in/browse',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: activeCategoryMeta.name,
                item: `https://www.propromptstudio.in/category/${activeCategoryMeta.slug}`,
              },
            ]
          : [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://www.propromptstudio.in/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Browse',
                item: 'https://www.propromptstudio.in/browse',
              },
            ],
      },
    ],
  };

  const totalPages = Math.max(1, Math.ceil(filteredPrompts.length / PROMPTS_PER_PAGE));
  const startIndex = (currentPage - 1) * PROMPTS_PER_PAGE;
  const endIndex = Math.min(startIndex + PROMPTS_PER_PAGE, filteredPrompts.length);
  const paginatedPrompts = filteredPrompts.slice(startIndex, startIndex + PROMPTS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setCurrentPage(newPage);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  return (
    <main className="bg-canvas text-ink pb-24">
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalPath}
        noIndex={Boolean(search.trim())}
        schema={collectionSchema}
      />

      {/* Header */}
      <header className="py-10 sm:py-16 border-b border-hairline hero-studio-light">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-5"
          >
            <Link to="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            {activeCategoryMeta ? (
              <>
                <Link to="/browse" className="hover:text-ink transition-colors">
                  Browse
                </Link>
                <span>/</span>
                <span className="text-ink">{activeCategoryMeta.name}</span>
              </>
            ) : (
              <span className="text-ink">Browse</span>
            )}
          </nav>

          <h1 className="font-display font-medium text-4xl sm:text-6xl tracking-[-0.04em] leading-[0.98] text-ink mb-4">
            {pageHeading}
          </h1>
          <p className="text-sm sm:text-base text-muted max-w-xl mb-6">
            {pageIntro}
          </p>

          {activeCategoryLinks.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-7 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
              <Link
                to="/browse"
                className={`shrink-0 h-8 px-3.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-standard whitespace-nowrap ${
                  !activeCategoryMeta
                    ? 'bg-ink text-canvas border-ink'
                    : 'bg-surface border-hairline text-ink/80 hover:text-ink hover:border-ink/30'
                }`}
              >
                <span>All</span>
              </Link>
              {activeCategoryLinks.map((cat) => {
                const isCurrent = activeCategoryMeta?.slug === cat.slug;
                return (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    className={`shrink-0 h-8 px-3.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-standard whitespace-nowrap ${
                      isCurrent
                        ? 'bg-ink text-canvas border-ink'
                        : 'bg-surface border-hairline text-ink/80 hover:text-ink hover:border-ink/30'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isCurrent ? 'text-canvas/65' : 'text-muted'
                      }`}
                    >
                      {cat.itemCount}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 items-stretch max-w-2xl">
            <div className="flex-1 flex items-center h-12 px-4 rounded-xl bg-surface border border-hairline focus-within:border-signal transition-colors">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search titles, categories, styles..."
                className="flex-1 min-w-0 bg-transparent px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-muted hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden h-12 px-5 rounded-full bg-elevated border border-hairline text-sm font-medium text-ink inline-flex items-center justify-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-ink text-canvas font-mono text-[10px] flex items-center justify-center tabular-nums">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-x-0 bottom-0 max-h-[85vh] bg-canvas rounded-t-[28px] border-t border-hairline p-6 overflow-y-auto flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-hairline mb-6">
                <h3 className="font-display font-medium text-lg text-ink">Filters</h3>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-surface flex items-center justify-center text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto pb-4">{filterContent}</div>
              <div className="pt-4 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full h-11 rounded-full bg-ink text-canvas text-sm font-medium"
                >
                  Show {filteredPrompts.length} Results
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
          <aside className="hidden lg:block w-[240px] shrink-0">
            <div className="sticky top-28">{filterContent}</div>
          </aside>

          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div className="text-sm text-muted tabular-nums">
                {isLoading ? (
                  <div className="h-4 w-40 rounded bg-surface animate-pulse" />
                ) : filteredPrompts.length > 0 ? (
                  <>
                    Showing <strong className="text-ink font-medium">{startIndex + 1}–{endIndex}</strong> of{' '}
                    <strong className="text-ink font-medium">{filteredPrompts.length}</strong> builds
                  </>
                ) : (
                  'No matching builds'
                )}
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 px-3 rounded-full bg-surface border border-hairline text-xs font-medium text-ink focus:outline-none cursor-pointer"
                >
                  <option value="Popular">Popular</option>
                  <option value="Newest">Newest</option>
                  <option value="PriceLow">Price: Low → High</option>
                  <option value="PriceHigh">Price: High → Low</option>
                </select>

                <div className="inline-flex items-center p-0.5 rounded-full bg-surface border border-hairline">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      viewMode === 'grid' ? 'bg-elevated text-ink shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      viewMode === 'list' ? 'bg-elevated text-ink shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-8">
                {Array.from({ length: 9 }).map((_, idx) => (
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
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-8'
                    : 'flex flex-col gap-4'
                }
              >
                {paginatedPrompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} variant={viewMode} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 rounded-[28px] bg-surface/50 border border-hairline px-6">
                <p className="font-display text-xl font-medium text-ink mb-2">No prompts found</p>
                <p className="text-sm text-muted mb-6">Try adjusting or clearing your filters.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-10 px-6 rounded-full bg-ink text-canvas text-xs font-medium"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-between gap-4 py-3 px-5 rounded-full bg-elevated border border-hairline card-shadow">
                <p className="font-mono text-xs text-muted tabular-nums">
                  Page <span className="text-ink">{currentPage}</span> / {totalPages}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="h-9 px-3 rounded-full border border-hairline text-xs font-medium text-ink inline-flex items-center gap-1 disabled:opacity-35 hover:enabled:bg-surface"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-9 h-9 rounded-full font-mono text-xs tabular-nums ${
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
                    className="h-9 px-3 rounded-full border border-hairline text-xs font-medium text-ink inline-flex items-center gap-1 disabled:opacity-35 hover:enabled:bg-surface"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
