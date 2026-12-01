export type CategorySlug =
  | 'electronics'
  | 'fashion'
  | 'home-living'
  | 'accessories'
  | 'beauty-lifestyle'
  | 'gadgets';

export type ProductBadge = 'BESTSELLER' | 'NEW' | 'LIMITED';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export type OrderChannel = 'buy-now' | 'whatsapp';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled';

export type MediaAsset =
  | {
      type: 'photo';
      src: string;
      alt: string;
    }
  | {
      type: 'studio-art';
      artId:
        | 'desk-dock'
        | 'sunglasses-atelier'
        | 'ceramic-diffuser'
        | 'pocket-powerbank'
        | 'ceramic-vessel'
        | 'precision-timer';
      alt: string;
    };

export interface ProductVariant {
  name: string;
  swatchHex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryLabel: string;
  pricePkr: number;
  originalPricePkr?: number;
  badge?: ProductBadge;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  releaseOrder: number;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  description: string;
  specs: string[];
  variants: ProductVariant[];
  media: MediaAsset;
}

export interface CategoryItem {
  slug: CategorySlug;
  name: string;
  description: string;
  itemCountLabel: string;
  gridSpanClass: string;
  media: MediaAsset;
}

export interface CartItem {
  product: Product;
  variantName: string;
  quantity: number;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  city: string;
  productPurchased: string;
  rating: number;
  comment: string;
  dateLabel: string;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  whatsappNumber: string;
  city: string;
  areaBlock: string;
  address: string;
  landmark?: string;
  notes?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  variantName: string;
  quantity: number;
  unitPricePkr: number;
  lineTotalPkr: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  orderChannel: OrderChannel;
  status: OrderStatus;
  createdAt: string;
  customer: CheckoutFormData;
  items: OrderItemSnapshot[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  whatsappUrl: string;
}

export interface OrderReceipt {
  orderNumber: string;
  orderChannel: OrderChannel;
  createdAt: string;
  customer: CheckoutFormData;
  items: CartItem[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  whatsappUrl: string;
}
