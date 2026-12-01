import { PRODUCTS as DEFAULT_PRODUCTS } from '../data/products';
import { getSupabaseClient } from '../lib/supabaseClient';
import type {
  CategorySlug,
  MediaAsset,
  OrderRecord,
  OrderStatus,
  Product,
  ProductBadge,
  ProductVariant,
} from '../types/store';

const LOCAL_PRODUCTS_KEY = 'apnaa_admin_products_v1';
const LOCAL_ORDERS_KEY = 'apnaa_admin_orders_v1';

interface SupabaseProductRow {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  category_label: string;
  price_pkr: number;
  original_price_pkr: number | null;
  badge: ProductBadge | null;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  release_order: number;
  rating: number;
  review_count: number;
  short_description: string;
  description: string;
  specs: string[];
  variants: ProductVariant[];
  media: MediaAsset;
}

interface SupabaseOrderRow {
  id: string;
  order_number: string;
  order_channel: 'buy-now' | 'whatsapp';
  status: OrderStatus;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  customer_city: string;
  customer_address: string;
  customer_notes: string;
  items: OrderRecord['items'];
  subtotal_pkr: number;
  delivery_fee_pkr: number;
  total_pkr: number;
  whatsapp_url: string;
}

function mapRowToProduct(row: SupabaseProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    categoryLabel: row.category_label,
    pricePkr: Number(row.price_pkr),
    originalPricePkr: row.original_price_pkr ? Number(row.original_price_pkr) : undefined,
    badge: row.badge ?? undefined,
    isBestSeller: Boolean(row.is_best_seller),
    isNewArrival: Boolean(row.is_new_arrival),
    releaseOrder: Number(row.release_order ?? 1),
    rating: Number(row.rating ?? 4.8),
    reviewCount: Number(row.review_count ?? 0),
    shortDescription: row.short_description ?? '',
    description: row.description ?? '',
    specs: Array.isArray(row.specs) ? row.specs : [],
    variants: Array.isArray(row.variants) ? row.variants : [],
    media: row.media,
  };
}

function mapProductToRow(product: Product): SupabaseProductRow {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    category_label: product.categoryLabel,
    price_pkr: product.pricePkr,
    original_price_pkr: product.originalPricePkr ?? null,
    badge: product.badge ?? null,
    is_best_seller: Boolean(product.isBestSeller),
    is_new_arrival: Boolean(product.isNewArrival),
    release_order: product.releaseOrder,
    rating: product.rating,
    review_count: product.reviewCount,
    short_description: product.shortDescription,
    description: product.description,
    specs: product.specs,
    variants: product.variants,
    media: product.media,
  };
}

function parseOrderAddressFields(rawAddress: string): { areaBlock: string; address: string } {
  const separator = ' — ';
  const idx = rawAddress.indexOf(separator);
  if (idx > 0) {
    return {
      areaBlock: rawAddress.slice(0, idx).trim(),
      address: rawAddress.slice(idx + separator.length).trim(),
    };
  }
  return { areaBlock: '', address: rawAddress };
}

function parseOrderNotesFields(rawNotes: string): {
  whatsappNumber: string;
  landmark: string;
  legacyNotes: string;
} {
  if (!rawNotes) {
    return { whatsappNumber: '', landmark: '', legacyNotes: '' };
  }

  let whatsappNumber = '';
  let landmark = '';
  const remaining: string[] = [];

  for (const part of rawNotes.split(' | ').map((s) => s.trim()).filter(Boolean)) {
    if (part.startsWith('WhatsApp:')) {
      whatsappNumber = part.slice('WhatsApp:'.length).trim();
    } else if (part.startsWith('Mashoor Jagah:')) {
      landmark = part.slice('Mashoor Jagah:'.length).trim();
    } else {
      remaining.push(part);
    }
  }

  return { whatsappNumber, landmark, legacyNotes: remaining.join(' | ') };
}

function mapRowToOrder(row: SupabaseOrderRow): OrderRecord {
  const parsedAddress = parseOrderAddressFields(row.customer_address ?? '');
  const parsedNotes = parseOrderNotesFields(row.customer_notes ?? '');

  return {
    id: row.id,
    orderNumber: row.order_number,
    orderChannel: row.order_channel,
    status: row.status,
    createdAt: row.created_at,
    customer: {
      fullName: row.customer_name,
      phone: row.customer_phone,
      whatsappNumber: parsedNotes.whatsappNumber || row.customer_phone,
      city: row.customer_city,
      areaBlock: parsedAddress.areaBlock,
      address: parsedAddress.address,
      landmark: parsedNotes.landmark,
      notes: parsedNotes.legacyNotes,
    },
    items: Array.isArray(row.items) ? row.items : [],
    subtotalPkr: Number(row.subtotal_pkr),
    deliveryFeePkr: Number(row.delivery_fee_pkr),
    totalPkr: Number(row.total_pkr),
    whatsappUrl: row.whatsapp_url ?? '',
  };
}

function readLocalProducts(): Product[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Product[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read failure
  }
  return DEFAULT_PRODUCTS;
}

function writeLocalProducts(products: Product[]): void {
  try {
    window.localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage write failure
  }
}

function readLocalOrders(): OrderRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OrderRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read failure
  }
  return [];
}

function writeLocalOrders(orders: OrderRecord[]): void {
  try {
    window.localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage write failure
  }
}

export interface SyncResult<T> {
  data: T;
  source: 'supabase' | 'local';
  error?: string;
}

export async function testSupabaseConnection(): Promise<{
  connected: boolean;
  needsSchema?: boolean;
  message: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      message: 'Enter your Supabase Anon/Publishable Key or set VITE_SUPABASE_ANON_KEY.',
    };
  }

  const { error: prodError } = await client.from('products').select('id').limit(1);
  if (prodError) {
    const msgLower = prodError.message.toLowerCase();
    const missingTable =
      prodError.code === '42P01' ||
      msgLower.includes('does not exist') ||
      msgLower.includes('schema cache');
    const permissionDenied =
      prodError.code === '42501' || msgLower.includes('permission denied');

    return {
      connected: false,
      needsSchema: missingTable || permissionDenied,
      message: permissionDenied
        ? 'Permission denied for table "products". Copy and run the updated SQL script in your Supabase SQL Editor.'
        : missingTable
        ? 'Connected to Supabase project, but "products" table is not created yet. Run the SQL setup script.'
        : prodError.message,
    };
  }

  const { data: userData } = await client.auth.getUser();
  if (userData.user) {
    const { error: ordError } = await client.from('orders').select('id').limit(1);
    if (ordError) {
      const msgLower = ordError.message.toLowerCase();
      const missingTable =
        ordError.code === '42P01' ||
        msgLower.includes('does not exist') ||
        msgLower.includes('schema cache');
      const permissionDenied =
        ordError.code === '42501' || msgLower.includes('permission denied');

      return {
        connected: false,
        needsSchema: missingTable || permissionDenied,
        message: permissionDenied
          ? 'Signed-in user does not have Admin access on "orders". Ensure your email is in public.admin_users and run the updated SQL script.'
          : missingTable
          ? 'Connected to Supabase, but the "orders" table is missing. Run the SQL setup script.'
          : ordError.message,
      };
    }

    return {
      connected: true,
      message: 'Connected to Supabase database as verified Admin (products & orders ready).',
    };
  }

  return {
    connected: true,
    message: 'Connected to Supabase project. Sign in with your Admin account to access orders & catalog management.',
  };
}

export async function fetchProducts(): Promise<SyncResult<Product[]>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: readLocalProducts(), source: 'local' };
  }

  const { data, error } = await client
    .from('products')
    .select('*')
    .order('release_order', { ascending: false });

  if (error || !data) {
    return {
      data: readLocalProducts(),
      source: 'local',
      error: error?.message,
    };
  }

  if (data.length === 0) {
    // Seed initial catalog automatically if Supabase products table is brand new & empty
    const seeded = await seedDefaultProductsToSupabase();
    if (seeded.source === 'supabase') {
      return seeded;
    }
    return { data: readLocalProducts(), source: 'supabase' };
  }

  const mapped = (data as SupabaseProductRow[]).map(mapRowToProduct);
  writeLocalProducts(mapped);
  return { data: mapped, source: 'supabase' };
}

export async function seedDefaultProductsToSupabase(): Promise<SyncResult<Product[]>> {
  const client = getSupabaseClient();
  if (!client) {
    writeLocalProducts(DEFAULT_PRODUCTS);
    return { data: DEFAULT_PRODUCTS, source: 'local' };
  }

  const rows = DEFAULT_PRODUCTS.map(mapProductToRow);
  const { data, error } = await client
    .from('products')
    .upsert(rows, { onConflict: 'id' })
    .select('*');

  if (error || !data) {
    return { data: readLocalProducts(), source: 'local', error: error?.message };
  }

  const mapped = (data as SupabaseProductRow[]).map(mapRowToProduct);
  writeLocalProducts(mapped);
  return { data: mapped, source: 'supabase' };
}

export async function saveProductRecord(product: Product): Promise<SyncResult<Product>> {
  const currentLocal = readLocalProducts();
  const existsIdx = currentLocal.findIndex((p) => p.id === product.id);
  const nextLocal =
    existsIdx > -1
      ? currentLocal.map((p) => (p.id === product.id ? product : p))
      : [product, ...currentLocal];
  writeLocalProducts(nextLocal);

  const client = getSupabaseClient();
  if (!client) {
    return { data: product, source: 'local' };
  }

  const { data, error } = await client
    .from('products')
    .upsert(mapProductToRow(product), { onConflict: 'id' })
    .select('*')
    .single();

  if (error || !data) {
    return { data: product, source: 'local', error: error?.message };
  }

  return { data: mapRowToProduct(data as SupabaseProductRow), source: 'supabase' };
}

export async function deleteProductRecord(productId: string): Promise<{ source: 'supabase' | 'local'; error?: string }> {
  const nextLocal = readLocalProducts().filter((p) => p.id !== productId);
  writeLocalProducts(nextLocal);

  const client = getSupabaseClient();
  if (!client) {
    return { source: 'local' };
  }

  const { error } = await client.from('products').delete().eq('id', productId);
  if (error) {
    return { source: 'local', error: error.message };
  }

  return { source: 'supabase' };
}

export async function fetchOrders(): Promise<SyncResult<OrderRecord[]>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: readLocalOrders(), source: 'local' };
  }

  const { data, error } = await client
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return {
      data: readLocalOrders(),
      source: 'local',
      error: error?.message,
    };
  }

  const mapped = (data as SupabaseOrderRow[]).map(mapRowToOrder);
  writeLocalOrders(mapped);
  return { data: mapped, source: 'supabase' };
}

export async function createOrderRecord(
  orderInput: Omit<OrderRecord, 'id' | 'createdAt'>
): Promise<SyncResult<OrderRecord>> {
  const fallbackRecord: OrderRecord = {
    ...orderInput,
    id: `local-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  const client = getSupabaseClient();
  if (!client) {
    const nextOrders = [fallbackRecord, ...readLocalOrders()];
    writeLocalOrders(nextOrders);
    return { data: fallbackRecord, source: 'local' };
  }

  const combinedAddress = orderInput.customer.areaBlock.trim()
    ? `${orderInput.customer.areaBlock.trim()} — ${orderInput.customer.address.trim()}`
    : orderInput.customer.address.trim();

  const noteSegments = [
    orderInput.customer.whatsappNumber.trim()
      ? `WhatsApp: ${orderInput.customer.whatsappNumber.trim()}`
      : '',
    orderInput.customer.landmark?.trim()
      ? `Mashoor Jagah: ${orderInput.customer.landmark.trim()}`
      : '',
  ].filter(Boolean);

  // Insert without .select() so anonymous storefront customers don't require SELECT access on orders
  const { error } = await client.from('orders').insert({
    order_number: orderInput.orderNumber,
    order_channel: orderInput.orderChannel,
    status: orderInput.status,
    customer_name: orderInput.customer.fullName.trim(),
    customer_phone: orderInput.customer.phone.trim(),
    customer_city: orderInput.customer.city.trim(),
    customer_address: combinedAddress,
    customer_notes: noteSegments.join(' | '),
    items: orderInput.items,
    subtotal_pkr: orderInput.subtotalPkr,
    delivery_fee_pkr: orderInput.deliveryFeePkr,
    total_pkr: orderInput.totalPkr,
    whatsapp_url: orderInput.whatsappUrl,
  });

  if (error) {
    const nextOrders = [fallbackRecord, ...readLocalOrders()];
    writeLocalOrders(nextOrders);
    return { data: fallbackRecord, source: 'local', error: error.message };
  }

  writeLocalOrders([
    fallbackRecord,
    ...readLocalOrders().filter((o) => o.orderNumber !== fallbackRecord.orderNumber),
  ]);
  return { data: fallbackRecord, source: 'supabase' };
}

export async function updateOrderStatusRecord(
  orderId: string,
  status: OrderStatus
): Promise<{ source: 'supabase' | 'local'; error?: string }> {
  const nextLocal = readLocalOrders().map((order) =>
    order.id === orderId ? { ...order, status } : order
  );
  writeLocalOrders(nextLocal);

  const client = getSupabaseClient();
  if (!client || orderId.startsWith('local-')) {
    return { source: 'local' };
  }

  const { error } = await client.from('orders').update({ status }).eq('id', orderId);
  if (error) {
    return { source: 'local', error: error.message };
  }
  return { source: 'supabase' };
}

export async function deleteOrderRecord(orderId: string): Promise<{ source: 'supabase' | 'local'; error?: string }> {
  const nextLocal = readLocalOrders().filter((order) => order.id !== orderId);
  writeLocalOrders(nextLocal);

  const client = getSupabaseClient();
  if (!client || orderId.startsWith('local-')) {
    return { source: 'local' };
  }

  const { error } = await client.from('orders').delete().eq('id', orderId);
  if (error) {
    return { source: 'local', error: error.message };
  }
  return { source: 'supabase' };
}
