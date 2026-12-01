import {
  Banknote,
  Headphones,
  Mail,
  MessageCircle,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/reviews';
import { SITE_CONFIG } from '../data/siteConfig';
import { buildSupportMailtoUrl, buildWhatsAppUrl } from '../utils/formatters';

export function BrandStoryAndTrust() {
  const trustPillars = [
    {
      icon: Banknote,
      title: 'Cash on Delivery',
      description: 'Pay at your doorstep across Pakistan.',
    },
    {
      icon: Truck,
      title: 'Nationwide Shipping',
      description: 'Free delivery above PKR 15,000.',
    },
    {
      icon: ShieldCheck,
      title: 'Easy Shopping',
      description: 'Clear PKR pricing with no hidden fees.',
    },
    {
      icon: Headphones,
      title: 'Customer Support',
      description: 'Direct assistance via WhatsApp & email.',
    },
  ];

  return (
    <section id="about" className="bg-[#F7F7F5] py-12 sm:py-16">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Compact Horizontal Trust & Service Bar */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#EFEFEF] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
          {trustPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F7F7F5] text-[#FF5A0A]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#191919]">
                    {pillar.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#707070]">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dedicated Customer Support Contact Strip */}
        <div className="mt-6 flex flex-col justify-between gap-5 rounded-2xl border border-[#EFEFEF] bg-white p-5 sm:p-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5 sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF5A0A]/10 text-[#FF5A0A]">
              <Mail className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E94700]">
                Customer Support
              </p>
              <h3 className="mt-0.5 font-display text-base font-bold text-[#191919] sm:text-lg">
                Questions about an order or product? We&apos;re here to help.
              </h3>
              <p className="mt-0.5 text-xs text-[#707070]">
                Email{' '}
                <a
                  href={buildSupportMailtoUrl()}
                  className="font-semibold text-[#191919] underline decoration-[#EFEFEF] underline-offset-4 hover:text-[#FF5A0A]"
                >
                  {SITE_CONFIG.contactEmail}
                </a>{' '}
                or message us on WhatsApp ({SITE_CONFIG.whatsappDisplayNumber}).
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center shrink-0">
            <a
              href={buildSupportMailtoUrl()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#191919] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#FF5A0A] whitespace-nowrap"
            >
              <Mail className="h-4 w-4" />
              <span>Contact Us</span>
            </a>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-5 py-2.5 text-xs font-semibold text-[#191919] transition-colors hover:border-[#FF5A0A] hover:text-[#FF5A0A] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 text-[#FF5A0A]" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="mt-12">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E94700]">
                Customer Reviews
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#191919]">
                Trusted by Shoppers
              </h2>
            </div>
            <p className="text-xs font-medium text-[#707070]">
              Verified feedback from Karachi, Lahore &amp; Islamabad
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-xl border border-[#EFEFEF] bg-white p-5 sm:p-6"
              >
                <div>
                  <div
                    className="flex items-center gap-0.5 text-[#FF5A0A]"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#191919]/85">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 border-t border-[#EFEFEF] pt-3.5">
                  <p className="font-display text-sm font-semibold text-[#191919]">
                    {review.customerName}
                    <span className="ml-1.5 font-sans text-xs font-normal text-[#707070]">
                      · {review.city}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#707070]">{review.productPurchased}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
