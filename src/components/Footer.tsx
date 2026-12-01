import { useState } from 'react';
import { ArrowRight, Check, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { SITE_CONFIG } from '../data/siteConfig';
import type { CategorySlug } from '../types/store';
import { buildSupportMailtoUrl, buildWhatsAppUrl } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectCategory: (slug: CategorySlug) => void;
  onNavigateSection: (sectionId: string, preset?: 'all' | 'bestsellers' | 'new' | 'saved') => void;
}

export function Footer({ onSelectCategory, onNavigateSection }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-[#EFEFEF] bg-[#191919] text-white">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column + Newsletter */}
          <div className="lg:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('home');
              }}
              aria-label={`${SITE_CONFIG.brandName} Home`}
              className="inline-block rounded-xl focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
            >
              <BrandLogo variant="footer" />
            </a>
            <p className="mt-3.5 max-w-[38ch] text-sm leading-relaxed text-white/65">
              {SITE_CONFIG.brandTagline}
            </p>

            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FF9A24]">
                Store Updates &amp; Offers
              </p>
              <p className="mt-1 text-xs text-white/60">
                Get notified about seasonal drops and member pricing.
              </p>

              {subscribed ? (
                <div className="mt-3.5 inline-flex items-center gap-2 rounded-lg border border-[#FF5A0A]/40 bg-[#FF5A0A]/15 px-4 py-2.5 text-xs font-medium text-[#FF9A24]">
                  <Check className="h-4 w-4" />
                  <span>You&apos;re subscribed to {SITE_CONFIG.brandName} updates.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3.5 flex max-w-md items-center gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Newsletter email address"
                    className="h-10 flex-1 rounded-lg border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#FF5A0A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#FF5A0A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#E94700]"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Shop Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('shop', 'all')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    All Products
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('shop', 'new')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    New Arrivals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('shop', 'bestsellers')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    Best Sellers
                  </button>
                </li>
                {CATEGORIES.slice(0, 4).map((cat) => (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug)}
                      className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Support */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('about')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    Cash on Delivery Info
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('about')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    7-Day Return Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('categories')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    Browse Categories
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('offers')}
                    className="text-white/75 transition-colors hover:text-[#FF5A0A]"
                  >
                    Seasonal Offers
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact & Socials */}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white/50">
                Contact
              </h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-white/70">
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5A0A]" />
                  <a
                    href={buildSupportMailtoUrl()}
                    className="break-all transition-colors hover:text-[#FF5A0A]"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5A0A]" />
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tabular-nums transition-colors hover:text-[#FF5A0A]"
                  >
                    {SITE_CONFIG.whatsappDisplayNumber}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5A0A]" />
                  <span>{SITE_CONFIG.studioAddress}</span>
                </li>
              </ul>

              <div className="mt-5 flex items-center gap-2">
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('home');
                  }}
                  aria-label={`${SITE_CONFIG.brandName} on Instagram`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/75 transition-colors hover:border-[#FF5A0A] hover:bg-[#FF5A0A] hover:text-white"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('home');
                  }}
                  aria-label={`${SITE_CONFIG.brandName} on YouTube`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/75 transition-colors hover:border-[#FF5A0A] hover:bg-[#FF5A0A] hover:text-white"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>
            &copy; {SITE_CONFIG.copyrightYear} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
          <p>{SITE_CONFIG.supportHours}</p>
        </div>
      </div>
    </footer>
  );
}
