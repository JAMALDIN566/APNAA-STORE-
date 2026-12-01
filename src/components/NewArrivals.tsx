import { ArrowRight } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPKR } from '../utils/formatters';
import { StudioMedia } from './StudioMedia';

interface NewArrivalsProps {
  spotlightProduct: Product;
  secondaryProduct: Product;
  onExploreNewDrops: () => void;
  onQuickView: (product: Product) => void;
}

export function NewArrivals({
  spotlightProduct,
  secondaryProduct,
  onExploreNewDrops,
  onQuickView,
}: NewArrivalsProps) {
  return (
    <section id="new-arrivals" className="bg-[#F7F7F5] py-12 sm:py-16">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Info Column */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EFEFEF] bg-white p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E94700]">
                New Arrivals
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl">
                Fresh Additions to the Store
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#707070] sm:text-base">
                Explore newly stocked audio gear, wearable tech, and cordless lighting selected for
                modern everyday setups.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <button
                type="button"
                onClick={() => onQuickView(secondaryProduct)}
                className="group flex w-full items-center gap-4 rounded-xl border border-[#EFEFEF] bg-[#F7F7F5] p-3 text-left transition-colors hover:border-[#191919]/25"
              >
                <StudioMedia
                  media={secondaryProduct.media}
                  className="h-16 w-20 shrink-0 rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-[#E94700]">New Release</p>
                  <p className="truncate font-display text-sm font-bold text-[#191919] group-hover:text-[#FF5A0A]">
                    {secondaryProduct.name}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#707070]">
                    {formatPKR(secondaryProduct.pricePkr)}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#707070] group-hover:text-[#191919]" />
              </button>

              <button
                type="button"
                onClick={onExploreNewDrops}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#191919] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF5A0A] focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
              >
                <span>Shop New Arrivals</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Product Spotlight */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#EFEFEF] bg-white lg:col-span-7">
            <div className="relative flex-1 min-h-[280px] overflow-hidden bg-[#EFEFEF]">
              <button
                type="button"
                onClick={() => onQuickView(spotlightProduct)}
                aria-label={`Inspect ${spotlightProduct.name}`}
                className="block h-full w-full text-left"
              >
                <StudioMedia
                  media={spotlightProduct.media}
                  className="h-full w-full"
                  imgClassName="hover:scale-[1.03]"
                />
              </button>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-[#EFEFEF] p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <p className="text-xs font-medium text-[#707070]">
                  {spotlightProduct.categoryLabel}
                  {spotlightProduct.badge ? ` · ${spotlightProduct.badge}` : ''}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-[#191919]">
                  {spotlightProduct.name}
                </h3>
                <p className="mt-0.5 text-sm font-bold tabular-nums text-[#E94700]">
                  {formatPKR(spotlightProduct.pricePkr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickView(spotlightProduct)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#FF5A0A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#E94700] whitespace-nowrap shrink-0"
              >
                Quick View
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
