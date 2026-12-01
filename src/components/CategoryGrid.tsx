import { ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { CategorySlug } from '../types/store';
import { StudioMedia } from './StudioMedia';

interface CategoryGridProps {
  activeCategory: CategorySlug | 'all';
  onSelectCategory: (slug: CategorySlug) => void;
}

const CATEGORY_THEMES: Record<
  CategorySlug,
  {
    bgClass: string;
    titleClass: string;
    descClass: string;
    btnClass: string;
    spanClass: string;
  }
> = {
  electronics: {
    bgClass: 'bg-[#191919]',
    titleClass: 'text-white',
    descClass: 'text-white/75',
    btnClass: 'bg-white/14 text-white group-hover:bg-[#FF5A0A]',
    spanClass: 'md:col-span-6 lg:col-span-6',
  },
  gadgets: {
    bgClass: 'bg-[#F5C438]',
    titleClass: 'text-[#191919]',
    descClass: 'text-[#191919]/80',
    btnClass: 'bg-[#191919] text-white group-hover:bg-[#E94700]',
    spanClass: 'md:col-span-6 lg:col-span-6',
  },
  fashion: {
    bgClass: 'bg-[#D63333]',
    titleClass: 'text-white',
    descClass: 'text-white/85',
    btnClass: 'bg-white text-[#191919] group-hover:bg-[#191919] group-hover:text-white',
    spanClass: 'md:col-span-4 lg:col-span-4',
  },
  accessories: {
    bgClass: 'bg-[#1E6B4B]',
    titleClass: 'text-white',
    descClass: 'text-white/82',
    btnClass: 'bg-white text-[#191919] group-hover:bg-[#FF5A0A] group-hover:text-white',
    spanClass: 'md:col-span-4 lg:col-span-4',
  },
  'home-living': {
    bgClass: 'bg-[#EFEFEF]',
    titleClass: 'text-[#191919]',
    descClass: 'text-[#707070]',
    btnClass: 'bg-[#191919] text-white group-hover:bg-[#FF5A0A]',
    spanClass: 'md:col-span-4 lg:col-span-4',
  },
  'beauty-lifestyle': {
    bgClass: 'bg-[#FF5A0A]',
    titleClass: 'text-white',
    descClass: 'text-white/88',
    btnClass: 'bg-[#191919] text-white group-hover:bg-white group-hover:text-[#191919]',
    spanClass: 'md:col-span-12 lg:col-span-12',
  },
};

export function CategoryGrid({ activeCategory, onSelectCategory }: CategoryGridProps) {
  return (
    <section id="categories" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E94700]">
              Browse Categories
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <p className="max-w-[38ch] text-sm text-[#707070]">
            Curated essentials across electronics, gadgets, fashion, and modern home living.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-12">
          {CATEGORIES.map((category) => {
            const theme = CATEGORY_THEMES[category.slug];
            const isSelected = activeCategory === category.slug;
            const isWideBanner = category.slug === 'beauty-lifestyle';

            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => onSelectCategory(category.slug)}
                className={`group relative flex overflow-hidden rounded-2xl p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#FF5A0A] ${
                  theme.bgClass
                } ${theme.spanClass} ${
                  isWideBanner
                    ? 'flex-col items-stretch justify-between gap-6 sm:flex-row sm:items-center'
                    : 'flex-col justify-between gap-5'
                } ${isSelected ? 'ring-2 ring-[#FF5A0A] ring-offset-2' : ''}`}
              >
                <div className={isWideBanner ? 'max-w-md' : ''}>
                  <p className={`text-xs font-medium ${theme.descClass}`}>
                    {category.itemCountLabel}
                  </p>
                  <h3 className={`mt-1 font-display text-xl font-bold sm:text-2xl ${theme.titleClass}`}>
                    {category.name}
                  </h3>
                  <p className={`mt-1.5 text-sm leading-relaxed ${theme.descClass}`}>
                    {category.description}
                  </p>
                  <span
                    className={`mt-4 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${theme.btnClass}`}
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>

                <div
                  className={`overflow-hidden rounded-xl bg-white/15 ${
                    isWideBanner
                      ? 'aspect-[16/9] w-full sm:w-72 shrink-0'
                      : 'aspect-[16/10] w-full'
                  }`}
                >
                  <StudioMedia
                    media={category.media}
                    className="h-full w-full"
                    imgClassName="group-hover:scale-105"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
