import { ArrowUpDown, Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { CategorySlug, Product, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

interface ProductCatalogProps {
  products: Product[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: CategorySlug | 'all';
  onSelectCategory: (category: CategorySlug | 'all') => void;
  collectionPreset: 'all' | 'bestsellers' | 'new' | 'saved';
  onCollectionPresetChange: (preset: 'all' | 'bestsellers' | 'new' | 'saved') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantName: string) => void;
  onQuickView: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductCatalog({
  products,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  collectionPreset,
  onCollectionPresetChange,
  sortBy,
  onSortChange,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  onResetFilters,
}: ProductCatalogProps) {
  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'all' || collectionPreset !== 'all';

  return (
    <section id="shop" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E94700]">
              Store Collection
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl">
              Curated Products
            </h2>
          </div>

          <p className="text-xs font-medium tabular-nums text-[#707070]">
            Showing {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Compact Commercial Filter & Search Toolbar */}
        <div className="mt-6 rounded-xl border border-[#EFEFEF] bg-[#F7F7F5] p-3 sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search & Sort */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
              <div className="relative min-w-[220px] flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#707070]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="h-10 w-full rounded-lg border border-[#EFEFEF] bg-white pl-9 pr-8 text-sm text-[#191919] placeholder:text-[#707070] focus:border-[#FF5A0A] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#707070] hover:text-[#191919]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="relative flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#707070]" />
                <select
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-[#EFEFEF] bg-white pl-8 pr-8 text-xs font-semibold text-[#191919] focus:border-[#FF5A0A] focus:outline-none sm:w-auto"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Sort: Newest</option>
                </select>
              </div>
            </div>

            {/* Collection Presets */}
            <div className="flex items-center gap-1 overflow-x-auto rounded-lg border border-[#EFEFEF] bg-white p-1 self-start">
              {(
                [
                  { id: 'all', label: 'All Items' },
                  { id: 'bestsellers', label: 'Best Sellers' },
                  { id: 'new', label: 'New Arrivals' },
                  { id: 'saved', label: `Saved (${wishlistIds.length})` },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onCollectionPresetChange(preset.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5A0A] ${
                    collectionPreset === preset.id
                      ? 'bg-[#191919] text-white'
                      : 'text-[#707070] hover:text-[#191919]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] pt-3">
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
              role="tablist"
              aria-label="Filter by category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => onSelectCategory('all')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5A0A] ${
                  selectedCategory === 'all'
                    ? 'bg-[#FF5A0A] text-white'
                    : 'bg-white text-[#707070] hover:text-[#191919]'
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category.slug}
                  onClick={() => onSelectCategory(category.slug)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5A0A] ${
                    selectedCategory === category.slug
                      ? 'bg-[#FF5A0A] text-white'
                      : 'bg-white text-[#707070] hover:text-[#191919]'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-xs font-semibold text-[#E94700] hover:underline whitespace-nowrap shrink-0"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {products.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-[#EFEFEF] bg-[#F7F7F5] px-6 py-14 text-center">
            <p className="font-display text-lg font-bold text-[#191919]">
              {collectionPreset === 'saved' ? 'No saved items yet' : 'No matching products'}
            </p>
            <p className="mt-1.5 max-w-[38ch] text-sm text-[#707070]">
              {collectionPreset === 'saved'
                ? 'Tap the heart icon on any product to save items for later.'
                : 'Try adjusting your search query or switching back to all categories.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 rounded-lg bg-[#FF5A0A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#E94700]"
            >
              Show All Products
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
