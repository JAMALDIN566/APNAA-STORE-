import { useState } from 'react';
import { Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPKR, getDiscountPercent } from '../utils/formatters';
import { StudioMedia } from './StudioMedia';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantName: string) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0]?.name ?? 'Standard'
  );
  const [justAdded, setJustAdded] = useState(false);
  const discount = getDiscountPercent(product.pricePkr, product.originalPricePkr);

  const handleAdd = () => {
    onAddToCart(product, selectedVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#EFEFEF] bg-white transition-all duration-200 hover:border-[#191919]/20 hover:shadow-[0_12px_28px_rgba(25,25,25,0.06)]">
      {/* Product Image Box */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F7F5]">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`View ${product.name}`}
          className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
        >
          <StudioMedia
            media={product.media}
            className="h-full w-full"
            imgClassName="group-hover:scale-[1.04]"
          />
        </button>

        {product.badge && (
          <span
            className={`pointer-events-none absolute left-3 top-3 rounded px-2 py-0.5 text-[11px] font-semibold tracking-wide ${
              product.badge === 'NEW'
                ? 'bg-[#FF5A0A] text-white'
                : product.badge === 'LIMITED'
                ? 'bg-[#D63333] text-white'
                : 'bg-[#191919] text-white'
            }`}
          >
            {product.badge}
          </span>
        )}

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-[#191919] opacity-0 shadow-xs transition-opacity duration-150 hover:bg-[#191919] hover:text-white group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            aria-pressed={isWishlisted}
            className={`flex h-8 w-8 items-center justify-center rounded-lg shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#FF5A0A] ${
              isWishlisted
                ? 'bg-[#FF5A0A] text-white'
                : 'bg-white/95 text-[#191919] hover:text-[#FF5A0A]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#707070]">
            <span>{product.categoryLabel}</span>
            <span className="tabular-nums">
              ★ {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-[#191919]">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left transition-colors hover:text-[#FF5A0A] focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              {product.name}
            </button>
          </h3>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#707070]">
            {product.shortDescription}
          </p>

          {/* Interactive Finish Swatches */}
          {product.variants.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label={`Select finish for ${product.name}`}>
                {product.variants.map((variant) => {
                  const isActive = selectedVariant === variant.name;
                  return (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() => setSelectedVariant(variant.name)}
                      title={variant.name}
                      aria-label={variant.name}
                      aria-pressed={isActive}
                      className={`h-4 w-4 rounded-full border transition-transform ${
                        isActive
                          ? 'scale-110 ring-2 ring-[#FF5A0A] ring-offset-1 border-black/25'
                          : 'border-black/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: variant.swatchHex }}
                    />
                  );
                })}
              </div>
              <span className="truncate text-[11px] text-[#707070]">{selectedVariant}</span>
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-[#EFEFEF] pt-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-[15px] font-bold tabular-nums text-[#191919]">
                {formatPKR(product.pricePkr)}
              </span>
              {product.originalPricePkr && (
                <span className="text-xs tabular-nums text-[#707070] line-through">
                  {formatPKR(product.originalPricePkr)}
                </span>
              )}
            </div>
            {discount && (
              <span className="text-xs font-semibold tabular-nums text-[#E94700]">
                -{discount}%
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FF5A0A] ${
                justAdded
                  ? 'bg-[#1E6B4B] text-white'
                  : 'bg-[#191919] text-white hover:bg-[#FF5A0A]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="flex min-h-[40px] items-center justify-center rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3 text-xs font-medium text-[#191919] transition-colors hover:border-[#191919]/30 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
