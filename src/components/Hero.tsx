import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Headphones,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import type { Product } from '../types/store';
import { formatPKR } from '../utils/formatters';
import { StudioMedia } from './StudioMedia';

interface HeroProps {
  spotlightProducts: Product[];
  onShopCollection: () => void;
  onExploreProducts: () => void;
  onQuickViewProduct: (product: Product) => void;
}

const TRUST_ITEMS = [
  { icon: Truck, label: 'Cash on Delivery' },
  { icon: ShieldCheck, label: '7-Day Easy Exchange' },
  { icon: ShoppingBag, label: 'Easy Shopping' },
  { icon: Headphones, label: 'Customer Support' },
] as const;

export function Hero({
  spotlightProducts,
  onShopCollection,
  onExploreProducts,
  onQuickViewProduct,
}: HeroProps) {
  const items = spotlightProducts.filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgStateById, setImgStateById] = useState<
    Record<string, 'loading' | 'loaded' | 'error'>
  >({});

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const currentProduct = items[safeIndex];

  useEffect(() => {
    if (items.length < 3 || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [items.length, isPaused]);

  const currentMedia = currentProduct?.media;
  const currentPhotoSrc = currentMedia?.type === 'photo' ? currentMedia.src : null;
  const currentImgKey = currentProduct ? `${currentProduct.id}:${currentPhotoSrc ?? 'art'}` : '';
  const currentImgState = currentImgKey ? imgStateById[currentImgKey] ?? 'loading' : 'loading';

  return (
    <section
      id="home"
      className="relative w-full overflow-x-clip bg-gradient-to-b from-white via-white to-[#F7F7F5]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Main Split Layout */}
        <div className="flex flex-col items-center gap-8 py-8 sm:py-10 lg:min-h-[560px] lg:flex-row lg:items-center lg:gap-10 lg:py-10 xl:min-h-[590px]">
          {/* Left Column (~45%): Story & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full flex-col justify-center lg:w-[45%]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF5A0A]">
              The Latest Collection
            </p>

            <h1
              className="mt-3 font-display text-[35px] font-bold leading-[1.06] tracking-[-0.02em] text-[#191919] sm:text-[40px] lg:text-[clamp(40px,4.5vw,62px)]"
              style={{ textWrap: 'balance' }}
            >
              Technology.
              <br />
              Style.
              <br />
              Everyday.
            </h1>

            <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-[#707070] sm:text-base">
              Discover products that bring innovation, style and convenience into your everyday
              life.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onShopCollection}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF5A0A] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E94700] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919] sm:w-auto"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onExploreProducts}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border border-[#191919]/15 bg-white px-6 py-3 text-sm font-semibold text-[#191919] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#191919]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5A0A] sm:w-auto"
              >
                Explore Collection
              </button>
            </div>
          </motion.div>

          {/* Right Column (~55%): Hero Product Stage */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative flex w-full flex-col items-center justify-center lg:w-[55%]"
          >
            <div className="relative mx-auto flex aspect-[4/3] w-[90%] max-w-[540px] items-center justify-center sm:w-[85%] lg:w-full lg:max-w-[580px]">
              {/* Flat Soft Orange Circle Accent Behind Product */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[74%] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF5A0A]"
              />

              {/* Soft Natural Shadow Directly Underneath Product */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[7%] left-1/2 h-5 w-[56%] -translate-x-1/2 rounded-full bg-[#191919]/15 blur-sm"
              />

              {currentProduct ? (
                <>
                  <button
                    type="button"
                    onClick={() => onQuickViewProduct(currentProduct)}
                    aria-label={`View ${currentProduct.name}`}
                    className="group relative z-10 flex h-full w-full items-center justify-center p-4 focus-visible:outline-2 focus-visible:outline-[#191919] sm:p-6"
                  >
                    {currentMedia?.type === 'photo' ? (
                      currentImgState === 'error' ? (
                        <div className="flex aspect-[4/3] w-[84%] flex-col items-center justify-center rounded-2xl border border-[#EFEFEF] bg-[#F7F7F5] p-6 text-center shadow-sm">
                          <Package className="mb-2 h-8 w-8 text-[#707070]" strokeWidth={1.5} />
                          <span className="max-w-[24ch] text-xs font-medium text-[#707070]">
                            {currentProduct.name}
                          </span>
                        </div>
                      ) : (
                        <div className="relative flex h-full w-full items-center justify-center">
                          {currentImgState === 'loading' && (
                            <div
                              aria-hidden="true"
                              className="absolute inset-4 rounded-2xl bg-[#F7F7F5]"
                            />
                          )}
                          <img
                            key={currentImgKey}
                            src={currentMedia.src}
                            alt={currentMedia.alt}
                            width={800}
                            height={600}
                            loading="eager"
                            fetchPriority="high"
                            referrerPolicy="no-referrer"
                            onLoad={() =>
                              setImgStateById((prev) => ({
                                ...prev,
                                [currentImgKey]: 'loaded',
                              }))
                            }
                            onError={() =>
                              setImgStateById((prev) => ({
                                ...prev,
                                [currentImgKey]: 'error',
                              }))
                            }
                            className="relative z-10 max-h-full max-w-full rounded-2xl object-contain drop-shadow-[0_18px_28px_rgba(25,25,25,0.16)] transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                      )
                    ) : currentMedia ? (
                      <div className="h-[82%] w-[84%] overflow-hidden rounded-2xl border border-[#EFEFEF] bg-[#F7F7F5] shadow-[0_18px_36px_rgba(25,25,25,0.12)]">
                        <StudioMedia
                          media={currentMedia}
                          className="h-full w-full"
                          imgClassName="group-hover:scale-[1.02]"
                        />
                      </div>
                    ) : null}
                  </button>

                  {/* Clean Product Info Chips (only when real product data exists) */}
                  <button
                    type="button"
                    onClick={() => onQuickViewProduct(currentProduct)}
                    className="absolute left-1 top-2 z-20 max-w-[65%] truncate rounded-lg border border-[#EFEFEF] bg-white px-3 py-1.5 text-left text-xs font-semibold text-[#191919] shadow-[0_6px_16px_rgba(25,25,25,0.08)] transition-colors hover:border-[#191919]/30 sm:left-3 sm:top-4 sm:px-3.5 sm:py-2"
                  >
                    {currentProduct.name}
                  </button>

                  <button
                    type="button"
                    onClick={() => onQuickViewProduct(currentProduct)}
                    aria-label={`View ${currentProduct.name} details`}
                    className="absolute bottom-2 right-1 z-20 inline-flex items-center gap-2 rounded-lg border border-[#EFEFEF] bg-white px-3 py-1.5 text-xs font-bold text-[#191919] shadow-[0_6px_16px_rgba(25,25,25,0.08)] transition-colors hover:border-[#FF5A0A] sm:bottom-4 sm:right-3 sm:px-3.5 sm:py-2"
                  >
                    <span className="tabular-nums">{formatPKR(currentProduct.pricePkr)}</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#FF5A0A]">
                      View
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </>
              ) : (
                /* Tasteful Neutral Placeholder When Product Data Has Not Loaded */
                <div
                  role="img"
                  aria-label="Featured product preview"
                  className="relative z-10 flex aspect-[4/3] w-[82%] flex-col items-center justify-center rounded-2xl border border-[#EFEFEF] bg-[#F7F7F5] p-6 text-center shadow-[0_18px_36px_rgba(25,25,25,0.1)]"
                >
                  <Package className="mb-2.5 h-9 w-9 text-[#707070]" strokeWidth={1.5} />
                  <p className="text-xs font-medium text-[#707070]">Featured Edition</p>
                </div>
              )}
            </div>

            {/* Tiny Dot Indicators When 3+ Featured Products Exist */}
            {items.length >= 3 && (
              <div
                className="mt-2 flex items-center justify-center gap-2"
                role="tablist"
                aria-label="Featured products"
              >
                {items.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show ${item.name}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#191919] ${
                        isActive ? 'w-6 bg-[#FF5A0A]' : 'w-2 bg-[#191919]/20 hover:bg-[#191919]/40'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>

        {/* Slim Compact Trust Strip Inside Hero */}
        <div className="border-t border-[#EFEFEF] py-3.5 sm:py-4">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4 sm:gap-6">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-start gap-2 text-xs font-medium text-[#191919] sm:justify-center sm:text-[13px]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#FF5A0A]" strokeWidth={2} />
                  <span className="truncate text-[#707070] sm:text-[#191919]">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
