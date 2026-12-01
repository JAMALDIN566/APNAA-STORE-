import { useState } from 'react';
import { Package } from 'lucide-react';
import type { MediaAsset } from '../types/store';

interface StudioMediaProps {
  media: MediaAsset;
  className?: string;
  imgClassName?: string;
}

export function StudioMedia({ media, className = '', imgClassName = '' }: StudioMediaProps) {
  const [hasError, setHasError] = useState(false);

  if (media.type === 'photo') {
    if (!hasError) {
      return (
        <div className={`relative overflow-hidden bg-[#F7F7F5] ${className}`}>
          <img
            src={media.src}
            alt={media.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setHasError(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
          />
        </div>
      );
    }

    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#F7F7F5] p-6 text-center ${className}`}
        role="img"
        aria-label={media.alt}
      >
        <Package className="mb-2 h-8 w-8 text-[#FF5A0A]" strokeWidth={1.5} />
        <span className="max-w-[20ch] text-xs font-medium text-[#707070]">{media.alt}</span>
      </div>
    );
  }

  // Bespoke industrial-design SVG studio artwork for secondary catalog & category slots
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#F7F7F5] ${className}`}
      role="img"
      aria-label={media.alt}
    >
      <div className={`h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}>
        <StudioVectorArt artId={media.artId} />
      </div>
    </div>
  );
}

function StudioVectorArt({ artId }: { artId: Extract<MediaAsset, { type: 'studio-art' }>['artId'] }) {
  switch (artId) {
    case 'desk-dock':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" fill="none">
          <defs>
            <linearGradient id="dockPlinth" x1="60" y1="210" x2="340" y2="265" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DDD5CA" />
              <stop offset="100%" stopColor="#C4B9AA" />
            </linearGradient>
            <linearGradient id="dockBody" x1="120" y1="80" x2="290" y2="225" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2B2B2B" />
              <stop offset="100%" stopColor="#141414" />
            </linearGradient>
            <linearGradient id="orangeRing" x1="150" y1="90" x2="215" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF9A24" />
              <stop offset="100%" stopColor="#FF5A0A" />
            </linearGradient>
          </defs>
          {/* Travertine stone plinth */}
          <ellipse cx="205" cy="238" rx="130" ry="22" fill="#171717" fillOpacity="0.12" />
          <path d="M75 215 L325 215 L340 245 L60 245 Z" fill="url(#dockPlinth)" />
          <rect x="60" y="245" width="280" height="14" rx="2" fill="#B6AA99" />
          {/* Weighted base */}
          <rect x="108" y="190" width="184" height="32" rx="12" fill="url(#dockBody)" />
          <rect x="112" y="192" width="176" height="6" rx="3" fill="#3D3D3D" />
          {/* Angled magnetic charging stand */}
          <path d="M168 192 L182 88 C184 78 194 72 204 72 L222 72 C230 72 236 79 234 88 L218 192 Z" fill="#232323" />
          {/* MagSafe circular puck */}
          <circle cx="192" cy="126" r="44" fill="#181818" stroke="#363636" strokeWidth="2" />
          <circle cx="192" cy="126" r="34" stroke="url(#orangeRing)" strokeWidth="4.5" />
          <circle cx="192" cy="126" r="14" fill="#262626" />
          {/* Watch arm + AirPods landing pad */}
          <path d="M220 132 L276 132 C284 132 290 138 290 146 L290 152 L222 152 Z" fill="#2E2E2E" />
          <circle cx="272" cy="126" r="16" fill="#1D1D1D" stroke="#FF5A0A" strokeWidth="2" />
          <rect x="122" y="185" width="44" height="7" rx="3.5" fill="#FF5A0A" />
        </svg>
      );

    case 'sunglasses-atelier':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" fill="none">
          <defs>
            <linearGradient id="lensAmber" x1="85" y1="100" x2="175" y2="175" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF9A24" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#E94700" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#171717" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="stoneBlock" x1="70" y1="200" x2="330" y2="255" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E4DDD3" />
              <stop offset="100%" stopColor="#C8BEB0" />
            </linearGradient>
          </defs>
          {/* Architectural stone block */}
          <ellipse cx="200" cy="235" rx="125" ry="18" fill="#171717" fillOpacity="0.14" />
          <rect x="75" y="198" width="250" height="40" rx="6" fill="url(#stoneBlock)" />
          <rect x="75" y="198" width="250" height="8" rx="3" fill="#EFEAE2" />
          {/* Temple arms */}
          <path d="M88 122 L138 92 L292 92 L314 120" stroke="#242424" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Frame front */}
          <rect x="80" y="114" width="106" height="72" rx="22" fill="#171717" />
          <rect x="214" y="114" width="106" height="72" rx="22" fill="#171717" />
          <path d="M182 132 C192 124 208 124 218 132" stroke="#171717" strokeWidth="12" strokeLinecap="round" />
          {/* Polarized amber lenses */}
          <rect x="90" y="124" width="86" height="52" rx="14" fill="url(#lensAmber)" />
          <rect x="224" y="124" width="86" height="52" rx="14" fill="url(#lensAmber)" />
          {/* Specular highlights */}
          <path d="M104 134 L132 134 L112 164 L96 164 Z" fill="#FFF8F0" fillOpacity="0.28" />
          <path d="M238 134 L266 134 L246 164 L230 164 Z" fill="#FFF8F0" fillOpacity="0.28" />
          {/* Signature orange hinge dot */}
          <circle cx="88" cy="134" r="3" fill="#FF5A0A" />
          <circle cx="312" cy="134" r="3" fill="#FF5A0A" />
        </svg>
      );

    case 'ceramic-diffuser':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" fill="none">
          <defs>
            <linearGradient id="ceramicBody" x1="135" y1="88" x2="265" y2="232" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF6F0" />
              <stop offset="55%" stopColor="#E6DFD4" />
              <stop offset="100%" stopColor="#CCC2B4" />
            </linearGradient>
            <radialGradient id="amberHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF9A24" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FF5A0A" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Ambient glow behind vessel */}
          <circle cx="200" cy="155" r="88" fill="url(#amberHalo)" />
          {/* Mist plume */}
          <path d="M200 84 C194 64 210 52 200 34" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="5" strokeLinecap="round" />
          <path d="M210 80 C214 66 202 58 210 44" stroke="#FFF8F0" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
          {/* Base shadow */}
          <ellipse cx="200" cy="238" rx="82" ry="15" fill="#171717" fillOpacity="0.14" />
          {/* Matte ceramic dome vessel */}
          <path
            d="M138 224 C138 142 152 88 200 88 C248 88 262 142 262 224 C262 232 234 238 200 238 C166 238 138 232 138 224 Z"
            fill="url(#ceramicBody)"
          />
          {/* Top aperture */}
          <ellipse cx="200" cy="92" rx="18" ry="6" fill="#32302E" />
          <ellipse cx="200" cy="92" rx="8" ry="2.8" fill="#171717" />
          {/* Warm amber base ring */}
          <path d="M140 218 C160 226 240 226 260 218" stroke="#FF5A0A" strokeWidth="4" strokeLinecap="round" />
          {/* Minimalist brass touch button */}
          <circle cx="200" cy="192" r="5" fill="#171717" />
        </svg>
      );

    case 'pocket-powerbank':
    default:
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" fill="none">
          <defs>
            <linearGradient id="powerShell" x1="125" y1="65" x2="275" y2="235" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF6B1A" />
              <stop offset="55%" stopColor="#FF5A0A" />
              <stop offset="100%" stopColor="#C93A00" />
            </linearGradient>
            <linearGradient id="powerEdge" x1="255" y1="70" x2="285" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#262626" />
              <stop offset="100%" stopColor="#141414" />
            </linearGradient>
          </defs>
          <ellipse cx="205" cy="242" rx="95" ry="15" fill="#171717" fillOpacity="0.16" />
          {/* Side aluminum frame */}
          <rect x="136" y="64" width="138" height="174" rx="22" fill="url(#powerEdge)" />
          {/* Main anodized orange shell */}
          <rect x="126" y="60" width="136" height="174" rx="22" fill="url(#powerShell)" />
          {/* Precision OLED readout window */}
          <rect x="148" y="84" width="92" height="44" rx="8" fill="#171717" />
          <text
            x="194"
            y="112"
            textAnchor="middle"
            fill="#FFF8F0"
            fontSize="20"
            fontWeight="700"
            fontFamily="monospace"
          >
            100%
          </text>
          {/* MagSafe alignment ring */}
          <circle cx="194" cy="176" r="28" stroke="#FFF8F0" strokeOpacity="0.4" strokeWidth="3" />
          <line x1="194" y1="208" x2="194" y2="220" stroke="#FFF8F0" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
          {/* USB-C indicator */}
          <rect x="266" y="138" width="4" height="22" rx="2" fill="#FF9A24" />
        </svg>
      );
  }
}
