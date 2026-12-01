import { SITE_CONFIG } from '../data/siteConfig';
import type { CartItem, CheckoutFormData } from '../types/store';

export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function getDiscountPercent(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function calculateDeliveryFee(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal >= SITE_CONFIG.freeDeliveryThresholdPkr
    ? 0
    : SITE_CONFIG.deliveryFeePkr;
}

/**
 * Validates Pakistani mobile & landline phone numbers in local or international formats:
 * e.g. 03001234567, 0300-1234567, +923715393803, 923715393803, 00923715393803
 */
export function isValidPakistaniPhone(input: string): boolean {
  const normalized = input.replace(/[\s\-().]/g, '');
  if (!normalized) return false;
  // Pakistani mobile (03XX-XXXXXXX or +92/92/0092 3XX-XXXXXXX)
  if (/^(?:\+92|0092|92|0)?3\d{9}$/.test(normalized)) {
    return true;
  }
  // Pakistani landline with city code (e.g. 021-35800000 or +92-21-35800000)
  if (/^(?:\+92|0092|92|0)[1-9]\d{8,10}$/.test(normalized)) {
    return true;
  }
  return false;
}

export function buildSupportMailtoUrl(subject = SITE_CONFIG.supportEmailSubject): string {
  return `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}`;
}

export function buildWhatsAppOrderMessage(
  orderNumber: string,
  customer: CheckoutFormData,
  items: CartItem[],
  subtotalPkr: number,
  deliveryFeePkr: number,
  totalPkr: number
): string {
  const itemBlocks = items
    .map((item) => {
      const unitPrice = item.product.pricePkr;
      const lineTotal = unitPrice * item.quantity;
      const variantLabel = item.variantName ? ` (${item.variantName})` : '';
      return [
        `${item.product.name}${variantLabel}`,
        `Quantity: ${item.quantity}`,
        `Price: ${formatPKR(unitPrice)}`,
        `Item Total: ${formatPKR(lineTotal)}`,
      ].join('\n');
    })
    .join('\n\n');

  const landmarkLine = customer.landmark?.trim()
    ? `Nearby Landmark: ${customer.landmark.trim()}`
    : null;

  const addressLines = [
    `City: ${customer.city.trim()}`,
    `Area / Block: ${customer.areaBlock.trim()}`,
    `Full Address: ${customer.address.trim()}`,
    ...(landmarkLine ? [landmarkLine] : []),
  ];

  return [
    `*${SITE_CONFIG.brandName} — NEW ORDER*`,
    `Order Ref: #${orderNumber}`,
    ``,
    `*CUSTOMER DETAILS*`,
    `Customer Name: ${customer.fullName.trim()}`,
    `Phone Number: ${customer.phone.trim()}`,
    `WhatsApp Number: ${customer.whatsappNumber.trim()}`,
    ``,
    `*DELIVERY ADDRESS*`,
    ...addressLines,
    ``,
    `*ORDER DETAILS*`,
    itemBlocks,
    ``,
    `*ORDER SUMMARY*`,
    `Subtotal: ${formatPKR(subtotalPkr)}`,
    `Delivery Charges: ${deliveryFeePkr === 0 ? 'FREE' : formatPKR(deliveryFeePkr)}`,
    `Grand Total: ${formatPKR(totalPkr)}`,
    `Payment Method: Cash on Delivery`,
    ``,
    `*Please confirm this order.*`,
    `Thank you for shopping with ${SITE_CONFIG.brandName}.`,
  ].join('\n');
}

export function buildWhatsAppUrl(message?: string): string {
  const cleanNumber = SITE_CONFIG.whatsappOrderNumber.replace(/[^\d]/g, '');
  if (!message) {
    return `https://wa.me/${cleanNumber}`;
  }
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
