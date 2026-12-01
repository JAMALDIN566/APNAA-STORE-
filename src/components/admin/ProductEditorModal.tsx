import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import type { CategorySlug, MediaAsset, Product, ProductBadge, ProductVariant } from '../../types/store';

interface ProductEditorModalProps {
  isOpen: boolean;
  initialProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product) => Promise<void>;
}

const STUDIO_MEDIA_PRESETS: Array<{ label: string; media: MediaAsset }> = [
  {
    label: 'Studio Photo: ANC Headphones',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_headphones_obsidian_1796031630990.jpg',
      alt: 'Matte obsidian wireless over-ear headphones on travertine stone',
    },
  },
  {
    label: 'Studio Photo: Titanium Smartwatch',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_smartwatch_titanium_1796031632311.jpg',
      alt: 'Brushed titanium smartwatch with amber display',
    },
  },
  {
    label: 'Studio Photo: Transit Backpack',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_backpack_transit_1796031632297.jpg',
      alt: 'Structured slate technical commuter backpack',
    },
  },
  {
    label: 'Studio Photo: Amber Desk Lamp',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_lamp_atelier_1796031633277.jpg',
      alt: 'Cordless brushed aluminum and amber glass desk lamp',
    },
  },
  {
    label: 'Studio Photo: Kinetic 360 Speaker',
    media: {
      type: 'photo',
      src: '/src/assets/images/product_speaker_kinetic_1796031633069.jpg',
      alt: 'Anodized charcoal portable aluminum Bluetooth speaker',
    },
  },
  {
    label: 'Studio Photo: Flagship Collection',
    media: {
      type: 'photo',
      src: '/src/assets/images/hero_nova_flagship_1796031630926.jpg',
      alt: 'Studio hardware flat-lay on travertine stone',
    },
  },
  {
    label: 'Studio Art: 3-in-1 Desk Dock',
    media: {
      type: 'studio-art',
      artId: 'desk-dock',
      alt: 'Magnetic wireless desk charging dock',
    },
  },
  {
    label: 'Studio Art: Polarized Frames',
    media: {
      type: 'studio-art',
      artId: 'sunglasses-atelier',
      alt: 'Architectural acetate sunglasses',
    },
  },
  {
    label: 'Studio Art: Ceramic Diffuser',
    media: {
      type: 'studio-art',
      artId: 'ceramic-diffuser',
      alt: 'Ultrasonic matte ceramic aroma diffuser',
    },
  },
  {
    label: 'Studio Art: MagPower Cell',
    media: {
      type: 'studio-art',
      artId: 'pocket-powerbank',
      alt: 'Anodized pocket power bank',
    },
  },
];

export function ProductEditorModal({
  isOpen,
  initialProduct,
  onClose,
  onSave,
}: ProductEditorModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategorySlug>('electronics');
  const [pricePkr, setPricePkr] = useState('9500');
  const [originalPricePkr, setOriginalPricePkr] = useState('');
  const [badge, setBadge] = useState<ProductBadge | ''>('NEW');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [specsText, setSpecsText] = useState('');
  const [variants, setVariants] = useState<ProductVariant[]>([
    { name: 'Obsidian Black', swatchHex: '#171717' },
  ]);
  const [mediaMode, setMediaMode] = useState<'preset' | 'custom-url'>('preset');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialProduct) {
      setName(initialProduct.name);
      setCategory(initialProduct.category);
      setPricePkr(String(initialProduct.pricePkr));
      setOriginalPricePkr(
        initialProduct.originalPricePkr ? String(initialProduct.originalPricePkr) : ''
      );
      setBadge(initialProduct.badge ?? '');
      setIsBestSeller(Boolean(initialProduct.isBestSeller));
      setIsNewArrival(Boolean(initialProduct.isNewArrival));
      setShortDescription(initialProduct.shortDescription);
      setDescription(initialProduct.description);
      setSpecsText(initialProduct.specs.join('\n'));
      setVariants(
        initialProduct.variants.length > 0
          ? initialProduct.variants
          : [{ name: 'Standard', swatchHex: '#171717' }]
      );

      const presetIdx = STUDIO_MEDIA_PRESETS.findIndex((preset) => {
        if (preset.media.type === 'photo' && initialProduct.media.type === 'photo') {
          return preset.media.src === initialProduct.media.src;
        }
        if (preset.media.type === 'studio-art' && initialProduct.media.type === 'studio-art') {
          return preset.media.artId === initialProduct.media.artId;
        }
        return false;
      });

      if (presetIdx >= 0) {
        setMediaMode('preset');
        setSelectedPresetIndex(presetIdx);
        setCustomImageUrl('');
      } else if (initialProduct.media.type === 'photo') {
        setMediaMode('custom-url');
        setCustomImageUrl(initialProduct.media.src);
      }
    } else {
      setName('');
      setCategory('electronics');
      setPricePkr('12500');
      setOriginalPricePkr('14900');
      setBadge('NEW');
      setIsBestSeller(false);
      setIsNewArrival(true);
      setShortDescription('');
      setDescription('');
      setSpecsText('Precision CNC Finish\n1-Year Brand Support');
      setVariants([
        { name: 'Obsidian Matte', swatchHex: '#171717' },
        { name: 'Burnt Orange', swatchHex: '#FF5A0A' },
      ]);
      setMediaMode('preset');
      setSelectedPresetIndex(0);
      setCustomImageUrl('');
    }
  }, [isOpen, initialProduct]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedPrice = Number(pricePkr);
    const parsedOriginal = originalPricePkr.trim() ? Number(originalPricePkr) : undefined;

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Enter a valid price in PKR.');
      return;
    }
    if (parsedOriginal !== undefined && (!Number.isFinite(parsedOriginal) || parsedOriginal <= 0)) {
      setError('Original price must be a positive number.');
      return;
    }

    let resolvedMedia: MediaAsset = STUDIO_MEDIA_PRESETS[selectedPresetIndex].media;
    if (mediaMode === 'custom-url') {
      const trimmedUrl = customImageUrl.trim();
      if (!trimmedUrl.startsWith('https://') && !trimmedUrl.startsWith('/')) {
        setError('Custom image URL must start with https:// or /.');
        return;
      }
      resolvedMedia = {
        type: 'photo',
        src: trimmedUrl,
        alt: name.trim(),
      };
    }

    const categoryObj = CATEGORIES.find((c) => c.slug === category);
    const slugBase = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const productPayload: Product = {
      id: initialProduct?.id ?? `prod-${slugBase}-${Date.now().toString().slice(-4)}`,
      slug: initialProduct?.slug ?? `${slugBase}-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category,
      categoryLabel: categoryObj?.name ?? 'Electronics',
      pricePkr: Math.round(parsedPrice),
      originalPricePkr: parsedOriginal ? Math.round(parsedOriginal) : undefined,
      badge: badge || undefined,
      isBestSeller,
      isNewArrival,
      releaseOrder: initialProduct?.releaseOrder ?? Math.floor(Date.now() / 1000),
      rating: initialProduct?.rating ?? 4.9,
      reviewCount: initialProduct?.reviewCount ?? 1,
      shortDescription:
        shortDescription.trim() || 'Designed for modern everyday utility and lasting durability.',
      description:
        description.trim() ||
        shortDescription.trim() ||
        'Curated hardware and lifestyle essential crafted with premium materials.',
      specs: specsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      variants: variants.filter((v) => v.name.trim()),
      media: resolvedMedia,
    };

    setSaving(true);
    try {
      await onSave(productPayload);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-editor-heading"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[24px] bg-white p-6 shadow-[0_28px_72px_rgba(23,23,23,0.28)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#171717]/10 pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#E94700]">
              Catalog Manager
            </p>
            <h2 id="product-editor-heading" className="font-display text-2xl font-extrabold text-[#171717]">
              {initialProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1EFEC] text-[#171717] hover:bg-[#171717] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
          {error && (
            <div className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/8 px-4 py-3 text-xs font-semibold text-[#DC2626]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Studio ANC Earbuds Pro"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 px-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategorySlug)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 bg-white px-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                Price (PKR) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={pricePkr}
                onChange={(e) => setPricePkr(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 px-3 font-mono text-sm tabular-nums focus:border-[#FF5A0A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                Original Price (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={originalPricePkr}
                onChange={(e) => setOriginalPricePkr(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 px-3 font-mono text-sm tabular-nums focus:border-[#FF5A0A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                Tag / Badge
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value as ProductBadge | '')}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 bg-white px-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
              >
                <option value="">None</option>
                <option value="BESTSELLER">BESTSELLER</option>
                <option value="NEW">NEW</option>
                <option value="LIMITED">LIMITED</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 rounded-xl border border-[#171717]/10 bg-[#FFF8F0] px-4 py-3 text-xs font-semibold">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="h-4 w-4 accent-[#FF5A0A]"
              />
              <span>Feature in Best Sellers</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="h-4 w-4 accent-[#FF5A0A]"
              />
              <span>Feature in New Drops</span>
            </label>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
              Visual Asset
            </label>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setMediaMode('preset')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  mediaMode === 'preset'
                    ? 'bg-[#171717] text-white'
                    : 'bg-[#F1EFEC] text-[#171717]/70'
                }`}
              >
                Studio Library
              </button>
              <button
                type="button"
                onClick={() => setMediaMode('custom-url')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  mediaMode === 'custom-url'
                    ? 'bg-[#171717] text-white'
                    : 'bg-[#F1EFEC] text-[#171717]/70'
                }`}
              >
                Custom Image URL
              </button>
            </div>

            {mediaMode === 'preset' ? (
              <select
                value={selectedPresetIndex}
                onChange={(e) => setSelectedPresetIndex(Number(e.target.value))}
                className="mt-2.5 h-10 w-full rounded-xl border border-[#171717]/15 bg-white px-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
              >
                {STUDIO_MEDIA_PRESETS.map((preset, idx) => (
                  <option key={preset.label} value={idx}>
                    {preset.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="url"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="https://example.com/product-photo.jpg"
                className="mt-2.5 h-10 w-full rounded-xl border border-[#171717]/15 px-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
              Short Summary
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise 1-line highlight shown on product cards"
              className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 px-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
              Full Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description shown in Quick View"
              className="mt-1.5 w-full rounded-xl border border-[#171717]/15 p-3 text-sm focus:border-[#FF5A0A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                Specs (One per line)
              </label>
              <textarea
                rows={3}
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#171717]/15 p-3 font-mono text-xs focus:border-[#FF5A0A] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                  Color Variants
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [...prev, { name: 'New Finish', swatchHex: '#FF5A0A' }])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#E94700] hover:text-[#171717]"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              <div className="mt-1.5 space-y-2">
                {variants.map((variant, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="color"
                      value={variant.swatchHex}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx ? { ...v, swatchHex: e.target.value } : v
                          )
                        )
                      }
                      aria-label="Variant color"
                      className="h-9 w-9 cursor-pointer rounded-lg border border-[#171717]/15 p-0.5"
                    />
                    <input
                      type="text"
                      value={variant.name}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) => (i === idx ? { ...v, name: e.target.value } : v))
                        )
                      }
                      className="h-9 flex-1 rounded-lg border border-[#171717]/15 px-2.5 text-xs focus:border-[#FF5A0A] focus:outline-none"
                    />
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setVariants((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove variant"
                        className="rounded-lg p-1.5 text-[#171717]/40 hover:bg-[#F1EFEC] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#171717]/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#171717]/15 px-5 py-2.5 text-xs font-semibold text-[#171717] hover:border-[#171717]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF5A0A] px-6 py-2.5 text-xs font-bold tracking-[0.06em] text-white transition-colors hover:bg-[#E94700] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{initialProduct ? 'SAVE CHANGES' : 'CREATE PRODUCT'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
