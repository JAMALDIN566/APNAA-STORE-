import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import type { CartItem } from '../types/store';
import { calculateDeliveryFee, formatPKR } from '../utils/formatters';
import { StudioMedia } from './StudioMedia';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantName: string, delta: number) => void;
  onRemoveItem: (productId: string, variantName: string) => void;
  onProceedToCheckout: () => void;
  onExploreShop: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onExploreShop,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.pricePkr * item.quantity, 0);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, SITE_CONFIG.freeDeliveryThresholdPkr - subtotal);
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / SITE_CONFIG.freeDeliveryThresholdPkr) * 100)
  );

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#191919]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-[#EFEFEF] bg-white shadow-[-20px_0_50px_rgba(25,25,25,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFEFEF] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#FF5A0A]" />
            <h2 className="font-display text-lg font-bold text-[#191919]">
              Your Bag
            </h2>
            <span className="rounded bg-[#F7F7F5] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#707070]">
              {totalItems}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] text-[#191919] transition-colors hover:bg-[#191919] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="border-b border-[#EFEFEF] bg-[#F7F7F5] px-5 py-3.5 sm:px-6">
            <p className="text-xs font-medium text-[#707070]">
              {remainingForFreeDelivery === 0 ? (
                <span className="font-semibold text-[#1E6B4B]">
                  You unlocked complimentary Cash on Delivery shipping!
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-semibold tabular-nums text-[#191919]">
                    {formatPKR(remainingForFreeDelivery)}
                  </strong>{' '}
                  more for free nationwide delivery.
                </span>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEFEF]">
              <div
                className="h-full rounded-full bg-[#FF5A0A] transition-all duration-300"
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items List or Empty State */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F7F7F5] text-[#707070]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#191919]">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-[28ch] text-sm text-[#707070]">
                Explore our electronics, everyday gadgets, and lifestyle gear to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onExploreShop();
                }}
                className="mt-6 rounded-lg bg-[#FF5A0A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E94700]"
              >
                Explore Products
              </button>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {items.map((item) => (
                <li
                  key={`${item.product.id}-${item.variantName}`}
                  className="flex gap-3.5 rounded-xl border border-[#EFEFEF] bg-white p-3"
                >
                  <StudioMedia
                    media={item.product.media}
                    className="h-20 w-24 shrink-0 rounded-lg bg-[#F7F7F5]"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="truncate font-display text-sm font-semibold text-[#191919]">
                          {item.product.name}
                        </h4>
                        <p className="mt-0.5 truncate text-xs text-[#707070]">
                          {item.variantName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.variantName)}
                        aria-label={`Remove ${item.product.name}`}
                        className="rounded-md p-1.5 text-[#707070] transition-colors hover:bg-[#F7F7F5] hover:text-[#D63333]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-[#EFEFEF] bg-[#F7F7F5]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.variantName, -1)
                          }
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-l-lg text-[#191919] transition-colors hover:bg-[#EFEFEF]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#191919]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.variantName, 1)
                          }
                          aria-label={`Increase quantity of ${item.product.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-r-lg text-[#191919] transition-colors hover:bg-[#EFEFEF]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold tabular-nums text-[#191919]">
                        {formatPKR(item.product.pricePkr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout Trigger */}
        {items.length > 0 && (
          <div className="border-t border-[#EFEFEF] bg-[#F7F7F5] px-5 py-5 sm:px-6">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#707070]">
                <span>Subtotal ({totalItems} items)</span>
                <span className="font-medium tabular-nums text-[#191919]">
                  {formatPKR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#707070]">
                <span>COD Delivery Fee</span>
                <span className="font-medium tabular-nums text-[#191919]">
                  {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#EFEFEF] pt-3 text-base font-bold text-[#191919]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF5A0A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E94700] focus-visible:outline-2 focus-visible:outline-[#191919]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
