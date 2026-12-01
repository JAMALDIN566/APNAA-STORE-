import { ArrowRight } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPKR } from '../utils/formatters';
import { StudioMedia } from './StudioMedia';

interface PromoBannerProps {
  featuredDealProduct: Product;
  onShopBestSellers: () => void;
  onQuickView: (product: Product) => void;
}

export function PromoBanner({
  featuredDealProduct,
  onShopBestSellers,
  onQuickView,
}: PromoBannerProps) {
  return (
    <section id="offers" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl bg-[#D63333] p-6 text-white sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
              Seasonal Campaign
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              The Season
              <br />
              of Better Deals.
            </h2>
            <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-white/88 sm:text-base">
              Complimentary Cash on Delivery shipping on orders above PKR 15,000 across Pakistan.
              Discover our most requested tech and everyday essentials.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onShopBestSellers}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#191919] transition-colors hover:bg-[#191919] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <span>Shop Best Sellers</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onQuickView(featuredDealProduct)}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-white/35 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/12 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                Inspect {featuredDealProduct.name}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onQuickView(featuredDealProduct)}
              className="group block w-full overflow-hidden rounded-xl bg-white text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-white"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7F7F5]">
                <StudioMedia
                  media={featuredDealProduct.media}
                  className="h-full w-full"
                  imgClassName="group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 text-[#191919]">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold">
                    {featuredDealProduct.name}
                  </p>
                  <p className="text-xs text-[#707070]">{featuredDealProduct.categoryLabel}</p>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-[#D63333]">
                  {formatPKR(featuredDealProduct.pricePkr)}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
