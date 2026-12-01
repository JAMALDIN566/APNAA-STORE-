import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string, preset?: 'all' | 'bestsellers' | 'new' | 'saved') => void;
}

export function Navbar({
  cartCount,
  wishlistCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onNavigateSection,
}: NavbarProps) {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: Array<{
    label: string;
    target: string;
    preset?: 'all' | 'bestsellers' | 'new';
  }> = [
    { label: 'Home', target: 'home' },
    { label: 'Shop', target: 'shop', preset: 'all' },
    { label: 'Categories', target: 'categories' },
    { label: 'New Arrivals', target: 'new-arrivals', preset: 'new' },
    { label: 'Offers', target: 'offers' },
  ];

  const handleNavClick = (target: string, preset?: 'all' | 'bestsellers' | 'new') => {
    setMobileMenuOpen(false);
    onNavigateSection(target, preset);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateSection('shop');
    setSearchOpen(false);
  };

  return (
    <>
      {showAnnouncement && (
        <div className="relative flex h-8 items-center justify-center bg-[#191919] px-10 text-center text-xs font-medium text-white">
          <span className="truncate">{SITE_CONFIG.announcementText}</span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header
        className={`sticky top-0 z-40 border-b transition-shadow duration-200 ${
          isScrolled
            ? 'border-[#EFEFEF] bg-white/96 shadow-[0_4px_18px_rgba(25,25,25,0.06)] backdrop-blur-sm'
            : 'border-[#EFEFEF] bg-white'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-6 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            aria-label={`${SITE_CONFIG.brandName} Home`}
            className="shrink-0 whitespace-nowrap rounded-lg focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
          >
            <BrandLogo variant="navbar" />
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={`#${item.target}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.target, item.preset);
                }}
                className="relative py-1 text-sm font-medium text-[#707070] transition-colors hover:text-[#191919] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#191919] transition-colors hover:bg-[#F7F7F5] focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('shop', 'saved')}
              aria-label={`View saved items (${wishlistCount})`}
              className="relative hidden sm:flex h-10 w-10 items-center justify-center rounded-lg text-[#191919] transition-colors hover:bg-[#F7F7F5] focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF5A0A] px-1 text-[10px] font-semibold tabular-nums text-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart with ${cartCount} items`}
              className="relative flex h-10 items-center gap-2 rounded-lg bg-[#191919] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#FF5A0A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span
                className="inline-flex min-w-[18px] items-center justify-center rounded bg-white/18 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none text-white"
                data-testid="navbar-cart-count"
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#191919] transition-colors hover:bg-[#F7F7F5] lg:hidden focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Inline Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#EFEFEF] bg-[#F7F7F5]">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8"
            >
              <Search className="h-4 w-4 shrink-0 text-[#707070]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search products by name or category..."
                aria-label="Search products"
                autoFocus
                className="w-full bg-transparent py-1.5 text-sm text-[#191919] placeholder:text-[#707070] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-xs font-medium text-[#707070] hover:text-[#191919] whitespace-nowrap shrink-0"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-[#FF5A0A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#E94700] whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#EFEFEF] bg-white lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col px-4 py-3 sm:px-6">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={`#${item.target}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.target, item.preset);
                  }}
                  className="flex min-h-[44px] items-center justify-between border-b border-[#EFEFEF] text-sm font-medium text-[#191919] transition-colors last:border-b-0 hover:text-[#FF5A0A]"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#707070]">→</span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateSection('shop', 'saved');
                }}
                className="flex min-h-[44px] items-center justify-between text-sm font-medium text-[#191919] hover:text-[#FF5A0A]"
              >
                <span>Saved Items ({wishlistCount})</span>
                <span className="text-xs text-[#707070]">→</span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
