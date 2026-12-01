import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { BrandStoryAndTrust } from './components/BrandStoryAndTrust';
import { CartDrawer } from './components/CartDrawer';
import { CategoryGrid } from './components/CategoryGrid';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { NewArrivals } from './components/NewArrivals';
import { ProductCatalog } from './components/ProductCatalog';
import { PromoBanner } from './components/PromoBanner';
import { QuickViewModal } from './components/QuickViewModal';
import { PRODUCTS as INITIAL_PRODUCTS } from './data/products';
import { createOrderRecord, fetchProducts } from './services/storeService';
import type {
  CartItem,
  CategorySlug,
  OrderRecord,
  Product,
  SortOption,
} from './types/store';

const CART_STORAGE_KEY = 'apnaa_shopping_cart_v1';
const WISHLIST_STORAGE_KEY = 'apnaa_shopping_wishlist_v1';

export default function App() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all');
  const [collectionPreset, setCollectionPreset] = useState<
    'all' | 'bestsellers' | 'new' | 'saved'
  >('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartToast, setCartToast] = useState<{ name: string; variant: string } | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const loadProducts = useCallback(async () => {
    const productsResult = await fetchProducts();
    setProducts(productsResult.data);
  }, []);

  useEffect(() => {
    if (window.location.hash === '#/admin' || window.location.pathname === '/admin') {
      window.location.replace('/admin.html');
      return;
    }
    void loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write failure in private browsing
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage write failure in private browsing
    }
  }, [wishlistIds]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (collectionPreset === 'bestsellers' && !product.isBestSeller) {
        return false;
      }
      if (collectionPreset === 'new' && !product.isNewArrival) {
        return false;
      }
      if (collectionPreset === 'saved' && !wishlistIds.includes(product.id)) {
        return false;
      }
      if (query) {
        const haystack =
          `${product.name} ${product.categoryLabel} ${product.shortDescription}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.pricePkr - b.pricePkr;
        case 'price-desc':
          return b.pricePkr - a.pricePkr;
        case 'newest':
          return b.releaseOrder - a.releaseOrder;
        case 'featured':
        default:
          return Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller));
      }
    });
  }, [products, searchQuery, selectedCategory, collectionPreset, sortBy, wishlistIds]);

  const cartItemCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const scrollToElement = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateSection = (
    sectionId: string,
    preset?: 'all' | 'bestsellers' | 'new' | 'saved'
  ) => {
    if (preset) {
      setCollectionPreset(preset);
      if (preset !== 'all') {
        setSelectedCategory('all');
      }
    }
    scrollToElement(sectionId);
  };

  const handleSelectCategory = (slug: CategorySlug | 'all') => {
    setSelectedCategory(slug);
    setCollectionPreset('all');
    scrollToElement('shop');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setCollectionPreset('all');
    setSortBy('featured');
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToCart = (product: Product, variantName: string, quantity = 1, showToast = true) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.variantName === variantName
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, variantName, quantity }];
    });

    if (showToast) {
      setCartToast({ name: product.name, variant: variantName });
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
      }
      toastTimeoutRef.current = window.setTimeout(() => {
        setCartToast(null);
      }, 3200);
    }
  };

  const handleBuyNowFromQuickView = (product: Product, variantName: string, quantity: number) => {
    handleAddToCart(product, variantName, quantity, false);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleUpdateQuantity = (productId: string, variantName: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variantName === variantName) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variantName: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variantName === variantName))
    );
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleSaveOrder = async (orderInput: Omit<OrderRecord, 'id' | 'createdAt'>) => {
    await createOrderRecord(orderInput);
  };

  const handleOrderCompleted = () => {
    setCart([]);
  };

  const activeCatalog = products.length > 0 ? products : INITIAL_PRODUCTS;
  const heroSpotlights = [
    activeCatalog[0],
    activeCatalog[1] ?? activeCatalog[0],
    activeCatalog[4] ?? activeCatalog[0],
  ];
  const newDropSpotlight = activeCatalog[4] ?? activeCatalog[0];
  const newDropSecondary = activeCatalog[1] ?? activeCatalog[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#191919]">
        <Navbar
          cartCount={cartItemCount}
          wishlistCount={wishlistIds.length}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim()) {
              scrollToElement('shop');
            }
          }}
          onOpenCart={() => setIsCartOpen(true)}
          onNavigateSection={handleNavigateSection}
        />

        <main>
          <Hero
            spotlightProducts={heroSpotlights}
            onShopCollection={() => handleNavigateSection('shop', 'all')}
            onExploreProducts={() => scrollToElement('categories')}
            onQuickViewProduct={(product) => setQuickViewProduct(product)}
          />

          <CategoryGrid
            activeCategory={selectedCategory}
            onSelectCategory={(slug) => handleSelectCategory(slug)}
          />

          <ProductCatalog
            products={filteredProducts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setCollectionPreset('all');
            }}
            collectionPreset={collectionPreset}
            onCollectionPresetChange={setCollectionPreset}
            sortBy={sortBy}
            onSortChange={setSortBy}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(product, variantName) => handleAddToCart(product, variantName, 1)}
            onQuickView={(product) => setQuickViewProduct(product)}
            onResetFilters={handleResetFilters}
          />

          <NewArrivals
            spotlightProduct={newDropSpotlight}
            secondaryProduct={newDropSecondary}
            onExploreNewDrops={() => handleNavigateSection('shop', 'new')}
            onQuickView={(product) => setQuickViewProduct(product)}
          />

          <PromoBanner
            featuredDealProduct={activeCatalog.find((p) => p.isBestSeller) ?? activeCatalog[0]}
            onShopBestSellers={() => handleNavigateSection('shop', 'bestsellers')}
            onQuickView={(product) => setQuickViewProduct(product)}
          />

          <BrandStoryAndTrust />
        </main>

        <Footer
          onSelectCategory={(slug) => handleSelectCategory(slug)}
          onNavigateSection={handleNavigateSection}
        />

        <QuickViewModal
          product={quickViewProduct}
          isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
          onClose={() => setQuickViewProduct(null)}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={(p, v, q) => handleAddToCart(p, v, q)}
          onBuyNow={handleBuyNowFromQuickView}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={cart}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveCartItem}
          onProceedToCheckout={handleProceedToCheckout}
          onExploreShop={() => handleNavigateSection('shop', 'all')}
        />

        <CheckoutModal
          isOpen={isCheckoutOpen}
          items={cart}
          onClose={() => setIsCheckoutOpen(false)}
          onSaveOrder={handleSaveOrder}
          onOrderCompleted={handleOrderCompleted}
        />

        <AnimatePresence>
          {cartToast && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-5 right-5 z-40 flex max-w-sm items-center gap-3 rounded-xl border border-[#EFEFEF] bg-[#191919] p-3.5 text-white shadow-[0_16px_36px_rgba(25,25,25,0.22)]"
              role="status"
              aria-live="polite"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF5A0A] text-white">
                <Check className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xs font-bold">{cartToast.name}</p>
                <p className="truncate text-[11px] text-white/65">{cartToast.variant}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartToast(null);
                  setIsCartOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-white/12 px-3 py-1.5 text-[11px] font-semibold text-[#FF9A24] transition-colors hover:bg-[#FF5A0A] hover:text-white"
              >
                <span>View Bag</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
