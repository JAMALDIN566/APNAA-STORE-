import { SITE_CONFIG } from '../data/siteConfig';

interface BrandLogoProps {
  variant?: 'navbar' | 'footer' | 'admin';
}

const LOGO_SRC = '/assets/aistudio/LOGO_STORE__b8abc30e.png';

export function BrandLogo({ variant = 'navbar' }: BrandLogoProps) {
  if (variant === 'footer') {
    return (
      <div className="inline-flex items-center gap-3.5">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#FAF9F6] p-1 shadow-xs sm:h-16 sm:w-16">
          <img
            src={LOGO_SRC}
            alt={`${SITE_CONFIG.brandName} logo`}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="flex flex-col">
          <span className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
            {SITE_CONFIG.brandName}
          </span>
          <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#C8A252]">
            Easy Solution
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'admin') {
    return (
      <div className="inline-flex items-center gap-3">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#FAF9F6] p-0.5">
          <img
            src={LOGO_SRC}
            alt={`${SITE_CONFIG.brandName} logo`}
            className="h-full w-full object-cover object-[50%_18%] scale-[1.5]"
          />
        </div>
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF9A24]">
            Admin Studio
          </p>
          <h1 className="mt-0.5 font-display text-base font-extrabold tracking-tight text-white">
            {SITE_CONFIG.brandName}
          </h1>
        </div>
      </div>
    );
  }

  // Default: compact, razor-sharp navbar lockup pairing the bag mark with crisp typography
  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3">
      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EFEFEF] bg-[#FAF9F6] sm:h-10 sm:w-10">
        <img
          src={LOGO_SRC}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-[50%_18%] scale-[1.55]"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-extrabold tracking-tight text-[#0B1A33] sm:text-lg">
          {SITE_CONFIG.brandName}
        </span>
        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-[#C49A45] sm:text-[10px]">
          Easy Solution
        </span>
      </span>
    </span>
  );
}
