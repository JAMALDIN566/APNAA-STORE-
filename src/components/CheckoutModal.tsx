import { useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import type {
  CartItem,
  CheckoutFormData,
  OrderChannel,
  OrderReceipt,
  OrderRecord,
} from '../types/store';
import {
  buildSupportMailtoUrl,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateDeliveryFee,
  formatPKR,
  isValidPakistaniPhone,
} from '../utils/formatters';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onSaveOrder: (order: Omit<OrderRecord, 'id' | 'createdAt'>) => Promise<void>;
  onOrderCompleted: () => void;
}

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  whatsappNumber: '',
  city: '',
  areaBlock: '',
  address: '',
  landmark: '',
};

const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Hyderabad',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Bahawalpur',
  'Sargodha',
  'Abbottabad',
] as const;

const CITY_AREA_SUGGESTIONS: Record<string, string[]> = {
  Karachi: [
    'DHA Phase 6',
    'Clifton Block 4',
    'Gulshan-e-Iqbal Block 13-D',
    'PECHS Block 2',
    'North Nazimabad Block H',
    'Bahadurabad',
    'Gulistan-e-Jauhar',
  ],
  Lahore: [
    'DHA Phase 5',
    'Gulberg III',
    'Johar Town',
    'Model Town',
    'Bahria Town',
    'Wapda Town',
    'Cavalry Ground',
  ],
  Islamabad: [
    'Sector F-6',
    'Sector F-7',
    'Sector F-10',
    'Sector G-11',
    'Sector E-11',
    'DHA Phase 2',
    'Bahria Town',
  ],
  Rawalpindi: [
    'Chaklala Scheme III',
    'Bahria Town Phase 7',
    'Satellite Town',
    'Saddar',
    'Peshawar Road',
  ],
};

const OTHER_CITY_VALUE = '__OTHER__';

export function CheckoutModal({
  isOpen,
  items,
  onClose,
  onSaveOrder,
  onOrderCompleted,
}: CheckoutModalProps) {
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [citySelectMode, setCitySelectMode] = useState<string>('');
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [submittingChannel, setSubmittingChannel] = useState<OrderChannel | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.pricePkr * item.quantity, 0);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  const areaSuggestions = CITY_AREA_SUGGESTIONS[form.city] ?? [];

  const handleClose = () => {
    setReceipt(null);
    setErrors({});
    setSubmittingChannel(null);
    onClose();
  };

  const clearFieldError = (field: keyof CheckoutFormData) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCityDropdownChange = (value: string) => {
    setCitySelectMode(value);
    clearFieldError('city');
    if (value === OTHER_CITY_VALUE) {
      setForm((prev) => ({ ...prev, city: '' }));
    } else {
      setForm((prev) => ({ ...prev, city: value }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof CheckoutFormData, string>> = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter customer name.';
    }

    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!isValidPakistaniPhone(form.phone)) {
      nextErrors.phone = 'Enter a valid Pakistani phone number (e.g. 0300 1234567 or +923001234567).';
    }

    if (!form.whatsappNumber.trim()) {
      nextErrors.whatsappNumber = 'Customer WhatsApp number is required.';
    } else if (!isValidPakistaniPhone(form.whatsappNumber)) {
      nextErrors.whatsappNumber =
        'Enter a valid Pakistani WhatsApp number (e.g. 0300 1234567 or +923001234567).';
    }

    if (!form.city.trim()) {
      nextErrors.city = 'Please select or enter your city.';
    }

    if (!form.areaBlock.trim() || form.areaBlock.trim().length < 2) {
      nextErrors.areaBlock = 'Please enter your sector, block, or area name.';
    }

    if (!form.address.trim() || form.address.trim().length < 8) {
      nextErrors.address = 'Please provide your complete street and house/apartment address.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const processOrder = async (channel: OrderChannel) => {
    if (!validate() || items.length === 0 || submittingChannel) return;

    setSubmittingChannel(channel);
    const orderNumber = `AS-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanedCustomer: CheckoutFormData = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      whatsappNumber: form.whatsappNumber.trim(),
      city: form.city.trim(),
      areaBlock: form.areaBlock.trim(),
      address: form.address.trim(),
      landmark: form.landmark?.trim() ?? '',
    };

    const message = buildWhatsAppOrderMessage(
      orderNumber,
      cleanedCustomer,
      items,
      subtotal,
      deliveryFee,
      total
    );
    // Always directed to official business WhatsApp number (+923715393803)
    const whatsappUrl = buildWhatsAppUrl(message);

    try {
      await onSaveOrder({
        orderNumber,
        orderChannel: channel,
        status: 'Pending',
        customer: cleanedCustomer,
        items: items.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          variantName: item.variantName,
          quantity: item.quantity,
          unitPricePkr: item.product.pricePkr,
          lineTotalPkr: item.product.pricePkr * item.quantity,
        })),
        subtotalPkr: subtotal,
        deliveryFeePkr: deliveryFee,
        totalPkr: total,
        whatsappUrl,
      });

      const newReceipt: OrderReceipt = {
        orderNumber,
        orderChannel: channel,
        createdAt: new Date().toLocaleTimeString('en-PK', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        customer: cleanedCustomer,
        items: [...items],
        subtotalPkr: subtotal,
        deliveryFeePkr: deliveryFee,
        totalPkr: total,
        whatsappUrl,
      };

      setReceipt(newReceipt);
      onOrderCompleted();
      setForm(INITIAL_FORM);
      setCitySelectMode('');

      if (channel === 'whatsapp') {
        const link = document.createElement('a');
        link.href = whatsappUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } finally {
      setSubmittingChannel(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-3 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-heading"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#EFEFEF] bg-[#F7F7F5] shadow-[0_28px_70px_rgba(25,25,25,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EFEFEF] bg-white px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FF5A0A]">
              Cash on Delivery (COD)
            </p>
            <h2
              id="checkout-heading"
              className="mt-0.5 font-display text-lg font-bold text-[#191919] sm:text-2xl"
            >
              {receipt
                ? receipt.orderChannel === 'buy-now'
                  ? 'Order Confirmed'
                  : 'Order Ready on WhatsApp'
                : 'Checkout & Delivery Address'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] text-[#191919] transition-colors hover:bg-[#191919] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {receipt ? (
          <div className="p-5 sm:p-10">
            <div className="mx-auto max-w-xl rounded-xl border border-[#EFEFEF] bg-white p-6 text-center sm:p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF5A0A]/12 text-[#FF5A0A]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#191919]">
                Order #{receipt.orderNumber} Saved
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#707070]">
                {receipt.orderChannel === 'buy-now'
                  ? 'Your Cash on Delivery order has been saved to our system and queued for dispatch.'
                  : `Your order receipt has been prepared for WhatsApp (${SITE_CONFIG.whatsappDisplayNumber}) and saved to our system.`}
              </p>

              <div className="mt-6 space-y-2 rounded-xl border border-[#EFEFEF] bg-[#F7F7F5] p-4 text-left text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-[#707070]">Customer Name</span>
                  <span className="font-semibold text-[#191919] text-right">
                    {receipt.customer.fullName}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#707070]">Phone Number</span>
                  <span className="font-semibold tabular-nums text-[#191919]">
                    {receipt.customer.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#707070]">WhatsApp Number</span>
                  <span className="font-semibold tabular-nums text-[#191919]">
                    {receipt.customer.whatsappNumber}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#707070]">City &amp; Area</span>
                  <span className="font-semibold text-[#191919] text-right">
                    {receipt.customer.areaBlock}, {receipt.customer.city}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="shrink-0 text-[#707070]">Full Address</span>
                  <span className="font-medium text-[#191919] text-right">
                    {receipt.customer.address}
                  </span>
                </div>
                {receipt.customer.landmark && (
                  <div className="flex justify-between gap-3">
                    <span className="shrink-0 text-[#707070]">Mashoor Jagah</span>
                    <span className="font-medium text-[#191919] text-right">
                      {receipt.customer.landmark}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#EFEFEF] pt-2.5 text-sm font-bold">
                  <span className="text-[#191919]">Total Payable (COD)</span>
                  <span className="tabular-nums text-[#E94700]">
                    {formatPKR(receipt.totalPkr)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={receipt.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#FF5A0A] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#E94700]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Open WhatsApp Chat</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[46px] rounded-lg border border-[#EFEFEF] bg-white px-5 py-2.5 text-xs font-semibold text-[#191919] transition-colors hover:border-[#191919]"
                >
                  Continue Shopping
                </button>
              </div>

              <p className="mt-4 text-[11px] text-[#707070]">
                Need help? Email{' '}
                <a
                  href={buildSupportMailtoUrl()}
                  className="font-semibold text-[#191919] underline hover:text-[#FF5A0A]"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
              </p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void processOrder('whatsapp');
            }}
            noValidate
            className="grid grid-cols-1 gap-5 p-4 sm:gap-6 sm:p-8 lg:grid-cols-12"
          >
            {/* Left Column: Customer Address Form */}
            <div className="space-y-5 lg:col-span-7">
              <div className="flex items-center gap-3 rounded-xl border border-[#EFEFEF] bg-white px-4 py-3 text-xs text-[#707070]">
                <Banknote className="h-4 w-4 shrink-0 text-[#FF5A0A]" />
                <span>
                  Payment Method: <strong className="text-[#191919]">Cash on Delivery (COD)</strong>{' '}
                  — Pay cash at your doorstep when your parcel arrives.
                </span>
              </div>

              {/* SECTION A — CONTACT DETAILS */}
              <div className="rounded-xl border border-[#EFEFEF] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2.5 border-b border-[#EFEFEF] pb-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF5A0A]/10 text-[#FF5A0A]">
                    <User className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#191919]">
                      Contact Details
                    </h3>
                    <p className="text-[11px] text-[#707070]">
                      Required for delivery rider &amp; order confirmation
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="cod-fullname"
                      className="block text-xs font-semibold text-[#191919]"
                    >
                      Customer Name <span className="text-[#D63333]">*</span>
                    </label>
                    <input
                      id="cod-fullname"
                      type="text"
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(e) => {
                        setForm({ ...form, fullName: e.target.value });
                        clearFieldError('fullName');
                      }}
                      placeholder="Enter your full name"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs font-medium text-[#D63333]">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cod-phone"
                        className="block text-xs font-semibold text-[#191919]"
                      >
                        Phone Number <span className="text-[#D63333]">*</span>
                      </label>
                      <input
                        id="cod-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => {
                          setForm({ ...form, phone: e.target.value });
                          clearFieldError('phone');
                        }}
                        placeholder="0300 1234567"
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm tabular-nums text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-[#D63333]">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="cod-whatsapp"
                          className="block text-xs font-semibold text-[#191919]"
                        >
                          Customer WhatsApp Number <span className="text-[#D63333]">*</span>
                        </label>
                        {form.phone.trim() && (
                          <button
                            type="button"
                            onClick={() => {
                              setForm((prev) => ({ ...prev, whatsappNumber: prev.phone }));
                              clearFieldError('whatsappNumber');
                            }}
                            className="text-[11px] font-semibold text-[#FF5A0A] hover:text-[#E94700]"
                          >
                            Same as phone
                          </button>
                        )}
                      </div>
                      <input
                        id="cod-whatsapp"
                        type="tel"
                        autoComplete="tel"
                        value={form.whatsappNumber}
                        onChange={(e) => {
                          setForm({ ...form, whatsappNumber: e.target.value });
                          clearFieldError('whatsappNumber');
                        }}
                        placeholder="0300 1234567 or +92..."
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm tabular-nums text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                      />
                      {errors.whatsappNumber && (
                        <p className="mt-1 text-xs font-medium text-[#D63333]">
                          {errors.whatsappNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION B — ADDRESS DETAILS */}
              <div className="rounded-xl border border-[#EFEFEF] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2.5 border-b border-[#EFEFEF] pb-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF5A0A]/10 text-[#FF5A0A]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#191919]">
                      Address Details
                    </h3>
                    <p className="text-[11px] text-[#707070]">
                      Where should we deliver your parcel?
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cod-city-select"
                        className="block text-xs font-semibold text-[#191919]"
                      >
                        City <span className="text-[#D63333]">*</span>
                      </label>
                      <select
                        id="cod-city-select"
                        value={citySelectMode}
                        onChange={(e) => handleCityDropdownChange(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3 text-sm text-[#191919] focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                      >
                        <option value="">Select City</option>
                        {PAKISTAN_CITIES.map((cityName) => (
                          <option key={cityName} value={cityName}>
                            {cityName}
                          </option>
                        ))}
                        <option value={OTHER_CITY_VALUE}>Other City (Type Manually)</option>
                      </select>

                      {citySelectMode === OTHER_CITY_VALUE && (
                        <input
                          id="cod-city-custom"
                          type="text"
                          value={form.city}
                          onChange={(e) => {
                            setForm({ ...form, city: e.target.value });
                            clearFieldError('city');
                          }}
                          placeholder="Enter your city name"
                          className="mt-2 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                        />
                      )}

                      {errors.city && (
                        <p className="mt-1 text-xs font-medium text-[#D63333]">{errors.city}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="cod-area"
                        className="block text-xs font-semibold text-[#191919]"
                      >
                        Sector / Block / Area Name <span className="text-[#D63333]">*</span>
                      </label>
                      <input
                        id="cod-area"
                        type="text"
                        list="cod-area-suggestions"
                        value={form.areaBlock}
                        onChange={(e) => {
                          setForm({ ...form, areaBlock: e.target.value });
                          clearFieldError('areaBlock');
                        }}
                        placeholder="e.g. DHA Phase 6, Gulberg III, F-10"
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                      />
                      {areaSuggestions.length > 0 && (
                        <datalist id="cod-area-suggestions">
                          {areaSuggestions.map((area) => (
                            <option key={area} value={area} />
                          ))}
                        </datalist>
                      )}
                      {errors.areaBlock && (
                        <p className="mt-1 text-xs font-medium text-[#D63333]">
                          {errors.areaBlock}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cod-address"
                      className="block text-xs font-semibold text-[#191919]"
                    >
                      Full Address <span className="text-[#D63333]">*</span>
                    </label>
                    <textarea
                      id="cod-address"
                      rows={3}
                      autoComplete="street-address"
                      value={form.address}
                      onChange={(e) => {
                        setForm({ ...form, address: e.target.value });
                        clearFieldError('address');
                      }}
                      placeholder="House / Flat no., Street no., Floor, Building name"
                      className="mt-1.5 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] p-3.5 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs font-medium text-[#D63333]">{errors.address}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cod-landmark"
                      className="block text-xs font-semibold text-[#191919]"
                    >
                      Mashoor Jagah <span className="font-normal text-[#707070]">(Optional)</span>
                    </label>
                    <input
                      id="cod-landmark"
                      type="text"
                      value={form.landmark ?? ''}
                      onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                      placeholder="Nearby famous place, masjid, school, or market"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Dynamic Order Summary + Action Buttons */}
            <div className="flex flex-col justify-between rounded-xl border border-[#EFEFEF] bg-white p-5 sm:p-6 lg:col-span-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#191919]">
                  Order Summary
                </h3>
                {items.length === 0 ? (
                  <p className="mt-4 rounded-lg bg-[#F7F7F5] p-4 text-xs text-[#707070]">
                    Your cart is empty. Add products before placing an order.
                  </p>
                ) : (
                  <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <li
                        key={`${item.product.id}-${item.variantName}`}
                        className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] pb-3 text-xs last:border-b-0"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#191919]">
                            {item.product.name}{' '}
                            <span className="font-semibold text-[#FF5A0A]">×{item.quantity}</span>
                          </p>
                          <p className="mt-0.5 text-[#707070]">
                            {item.variantName} · {formatPKR(item.product.pricePkr)} each
                          </p>
                        </div>
                        <span className="shrink-0 font-bold tabular-nums text-[#191919]">
                          {formatPKR(item.product.pricePkr * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 border-t border-[#EFEFEF] pt-4">
                <div className="space-y-2 text-xs text-[#707070]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium tabular-nums text-[#191919]">
                      {formatPKR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      Delivery Charges (Free over {formatPKR(SITE_CONFIG.freeDeliveryThresholdPkr)})
                    </span>
                    <span className="font-medium tabular-nums text-[#191919]">
                      {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#EFEFEF] pt-3 text-base font-bold text-[#191919]">
                    <span>Grand Total</span>
                    <span className="tabular-nums text-[#E94700]">{formatPKR(total)}</span>
                  </div>
                </div>

                {/* Primary Option 1: BUY NOW (Instant Direct COD + Save to Admin) */}
                <button
                  type="button"
                  disabled={submittingChannel !== null || items.length === 0}
                  onClick={() => void processOrder('buy-now')}
                  className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#191919] px-5 py-3 text-xs font-bold tracking-[0.06em] text-white transition-colors hover:bg-[#2c2c2c] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#FF5A0A]"
                >
                  {submittingChannel === 'buy-now' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShoppingBag className="h-4 w-4 text-[#FF9A24]" />
                  )}
                  <span>BUY NOW · INSTANT COD</span>
                </button>

                {/* Primary Option 2: PLACE ORDER VIA WHATSAPP (Directed to +923715393803) */}
                <button
                  type="submit"
                  disabled={submittingChannel !== null || items.length === 0}
                  className="mt-2.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF5A0A] px-5 py-3 text-xs font-bold tracking-[0.06em] text-white transition-colors hover:bg-[#E94700] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#191919]"
                >
                  {submittingChannel === 'whatsapp' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageCircle className="h-4 w-4" />
                  )}
                  <span>PLACE ORDER VIA WHATSAPP</span>
                </button>

                <p className="mt-3 text-center text-[11px] leading-relaxed text-[#707070]">
                  WhatsApp orders open directly with{' '}
                  <span className="font-semibold text-[#191919]">
                    {SITE_CONFIG.whatsappDisplayNumber}
                  </span>{' '}
                  with your complete receipt prefilled.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
