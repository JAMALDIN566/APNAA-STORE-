import { useEffect, useState } from 'react';
import { Check, Heart, Minus, Plus, ShieldCheck, Truck, X, Zap } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPKR, getDiscountPercent } from '../utils/formatters';
import { StudioMedia } from './StudioMedia';

interface QuickViewModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantName: string, quantity: number) => void;
  onBuyNow: (product: Product, variantName: string, quantity: number) => void;
}

export function QuickViewModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}: QuickViewModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]?.name ?? 'Standard');
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const discount = getDiscountPercent(product.pricePkr, product.originalPricePkr);

  const handleConfirmAdd = () => {
    onAddToCart(product, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl border border-[#EFEFEF] bg-white shadow-[0_28px_70px_rgba(25,25,25,0.22)] md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product quick view"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-lg border border-[#EFEFEF] bg-white text-[#191919] shadow-xs transition-colors hover:bg-[#191919] hover:text-white focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Visual */}
        <div className="bg-[#F7F7F5] md:col-span-6">
          <StudioMedia media={product.media} className="h-full min-h-[260px] w-full md:min-h-[460px]" />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-[0.1em] text-[#FF5A0A]">
                {product.categoryLabel}
              </span>
              {product.badge && (
                <>
                  <span aria-hidden="true" className="text-[#707070]">·</span>
                  <span className="rounded bg-[#F7F7F5] px-2 py-0.5 text-[11px] font-semibold text-[#191919]">
                    {product.badge}
                  </span>
                </>
              )}
            </div>

            <h3
              id="quick-view-title"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#191919] sm:text-3xl"
            >
              {product.name}
            </h3>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl font-bold tabular-nums text-[#191919]">
                {formatPKR(product.pricePkr)}
              </span>
              {product.originalPricePkr && (
                <span className="text-sm tabular-nums text-[#707070] line-through">
                  {formatPKR(product.originalPricePkr)}
                </span>
              )}
              {discount && (
                <span className="rounded bg-[#FF5A0A]/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#E94700]">
                  Save {discount}%
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#707070]">{product.description}</p>

            {/* Variant / Finish Selection */}
            {product.variants.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#707070]">
                  Finish: <span className="text-[#191919]">{selectedVariant}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant.name;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        onClick={() => setSelectedVariant(variant.name)}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#191919] bg-[#191919] text-white'
                            : 'border-[#EFEFEF] bg-[#F7F7F5] text-[#191919] hover:border-[#191919]/35'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Key Specifications */}
            <ul className="mt-6 space-y-1.5 border-t border-[#EFEFEF] pt-4 text-xs text-[#707070]">
              {product.specs.map((spec) => (
                <li key={spec} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A0A]" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quantity + Buy Now + Add to Cart + Wishlist */}
          <div className="mt-7 space-y-2.5 border-t border-[#EFEFEF] pt-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 items-center rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[#191919] hover:bg-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums text-[#191919]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[#191919] hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#191919] bg-white px-4 text-xs font-bold tracking-[0.04em] text-[#191919] transition-colors hover:bg-[#191919] hover:text-white focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4 text-[#FF5A0A]" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>Add to Bag</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  isWishlisted
                    ? 'border-[#FF5A0A] bg-[#FF5A0A] text-white'
                    : 'border-[#EFEFEF] bg-[#F7F7F5] text-[#191919] hover:border-[#FF5A0A] hover:text-[#FF5A0A]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onBuyNow(product, selectedVariant, quantity);
                onClose();
              }}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FF5A0A] px-5 text-xs font-bold tracking-[0.05em] text-white transition-colors hover:bg-[#E94700] focus-visible:outline-2 focus-visible:outline-[#191919]"
            >
              <Zap className="h-4 w-4" />
              <span>BUY NOW · {formatPKR(product.pricePkr * quantity)}</span>
            </button>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#707070]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#FF5A0A]" />
                Cash on Delivery Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#FF5A0A]" />
                7-Day Hassle-Free Exchange
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
