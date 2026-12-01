import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { SITE_CONFIG } from '../../data/siteConfig';
import { BrandLogo } from '../BrandLogo';
import {
  ADMIN_SQL_SETUP_SCRIPT,
  DEFAULT_SUPABASE_PROJECT_ID,
  DEFAULT_SUPABASE_URL,
  getSupabaseConfig,
  setRuntimeSupabaseConfig,
} from '../../lib/supabaseClient';
import { testSupabaseConnection } from '../../services/storeService';
import type { CategorySlug, OrderRecord, OrderStatus, Product } from '../../types/store';
import { formatPKR } from '../../utils/formatters';
import { StudioMedia } from '../StudioMedia';
import { ProductEditorModal } from './ProductEditorModal';

type AdminTab = 'overview' | 'products' | 'orders' | 'database';

const SQL_SETUP_SCRIPT = ADMIN_SQL_SETUP_SCRIPT;

interface AdminPanelProps {
  adminEmail: string;
  products: Product[];
  orders: OrderRecord[];
  dataSource: 'supabase' | 'local';
  isLoadingData: boolean;
  onBackToStorefront: () => void;
  onSignOut: () => Promise<void>;
  onRefreshAll: () => Promise<void>;
  onSaveProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onSeedProductsToSupabase: () => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
}

export function AdminPanel({
  adminEmail,
  products,
  orders,
  dataSource,
  isLoadingData,
  onBackToStorefront,
  onSignOut,
  onRefreshAll,
  onSaveProduct,
  onDeleteProduct,
  onSeedProductsToSupabase,
  onUpdateOrderStatus,
  onDeleteOrder,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<CategorySlug | 'all'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Inline quick price editing state
  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');
  const [inlineOrigPriceValue, setInlineOrigPriceValue] = useState('');
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);

  // Orders state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  // Database config state
  const initialConfig = getSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(initialConfig.url || DEFAULT_SUPABASE_URL);
  const [supabaseKey, setSupabaseKey] = useState(initialConfig.anonKey);
  const [dbStatusMsg, setDbStatusMsg] = useState<string>('');
  const [dbConnected, setDbConnected] = useState<boolean>(dataSource === 'supabase');
  const [testingDb, setTestingDb] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    setDbConnected(dataSource === 'supabase');
  }, [dataSource]);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, order) => sum + order.totalPkr, 0),
    [orders]
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending').length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== 'all' && p.category !== productCategoryFilter) return false;
      if (q && !`${p.name} ${p.categoryLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, productSearch, productCategoryFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (q) {
        const text = `${o.orderNumber} ${o.customer.fullName} ${o.customer.phone} ${o.customer.city}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const startInlinePriceEdit = (product: Product) => {
    setInlinePriceId(product.id);
    setInlinePriceValue(String(product.pricePkr));
    setInlineOrigPriceValue(product.originalPricePkr ? String(product.originalPricePkr) : '');
  };

  const commitInlinePriceEdit = async (product: Product) => {
    const nextPrice = Number(inlinePriceValue);
    const nextOrig = inlineOrigPriceValue.trim() ? Number(inlineOrigPriceValue) : undefined;
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) return;

    await onSaveProduct({
      ...product,
      pricePkr: Math.round(nextPrice),
      originalPricePkr:
        nextOrig && Number.isFinite(nextOrig) && nextOrig > 0 ? Math.round(nextOrig) : undefined,
    });
    setInlinePriceId(null);
  };

  const handleTestAndSaveSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingDb(true);
    setRuntimeSupabaseConfig(supabaseUrl, supabaseKey);
    const result = await testSupabaseConnection();
    setDbConnected(result.connected);
    setDbStatusMsg(result.message);
    if (result.connected) {
      await onRefreshAll();
    }
    setTestingDb(false);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SETUP_SCRIPT);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setCopiedSql(false);
    }
  };

  const navTabs: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Prices', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'database', label: 'Supabase DB', icon: Database },
  ];

  const getStatusBadgeClasses = (status: OrderStatus) => {
    switch (status) {
      case 'Confirmed':
      case 'Delivered':
        return 'border-[#16A34A]/25 bg-[#16A34A]/10 text-[#15803D]';
      case 'Dispatched':
        return 'border-[#FF5A0A]/25 bg-[#FF5A0A]/10 text-[#E94700]';
      case 'Cancelled':
        return 'border-[#DC2626]/25 bg-[#DC2626]/10 text-[#DC2626]';
      case 'Pending':
      default:
        return 'border-[#D97706]/30 bg-[#D97706]/10 text-[#B45309]';
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F4F0] text-[#171717] lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col justify-between border-b border-white/10 bg-[#171717] p-5 text-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-6">
        <div>
          <div className="flex items-center justify-between lg:block">
            <BrandLogo variant="admin" />

            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/85 hover:border-[#FF5A0A] hover:text-white lg:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Storefront</span>
            </button>
          </div>

          <nav aria-label="Admin sections" className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:gap-1.5 lg:pb-0">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#FF5A0A] text-white'
                      : 'text-white/70 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.id === 'orders' && orders.length > 0 && (
                    <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] tabular-nums">
                      {orders.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden space-y-3 border-t border-white/10 pt-5 lg:block">
          <div className="rounded-xl bg-white/5 px-3.5 py-2.5 text-xs">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">
              Data Sync
            </p>
            <p className="mt-1 font-semibold text-white">
              {dbConnected ? 'Supabase Live' : 'Local Preview Storage'}
            </p>
            {adminEmail && (
              <p className="mt-1 truncate text-[11px] text-[#FF9A24]" title={adminEmail}>
                {adminEmail}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white/85 transition-colors hover:border-[#DC2626] hover:bg-[#DC2626] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
          <button
            type="button"
            onClick={onBackToStorefront}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FF5A0A] hover:bg-[#FF5A0A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171717]/10 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2 text-xs text-[#171717]/60">
            <span className="font-semibold text-[#171717]">{SITE_CONFIG.brandName}</span>
            <span>/</span>
            <span>Admin Console</span>
            <span>/</span>
            <span className="font-semibold text-[#E94700]">
              {navTabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void onRefreshAll()}
              disabled={isLoadingData}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#171717]/15 bg-white px-3.5 text-xs font-semibold text-[#171717] hover:border-[#171717] whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setIsEditorOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#FF5A0A] px-4 text-xs font-bold text-white transition-colors hover:bg-[#E94700] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Product</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[#171717]/10 bg-white p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#171717]/55">
                    Catalog Products
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#171717]">
                    {products.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#171717]/10 bg-white p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#171717]/55">
                    Saved Orders
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#171717]">
                    {orders.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#171717]/10 bg-white p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#171717]/55">
                    Pending COD
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#E94700]">
                    {pendingOrdersCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#171717]/10 bg-white p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#171717]/55">
                    Order Volume
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#171717]">
                    {formatPKR(totalRevenue)}
                  </p>
                </div>
              </div>

              {!dbConnected && (
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#FF5A0A]/30 bg-[#FFF8F0] p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-display text-base font-bold text-[#171717]">
                      Connect Supabase Project ({DEFAULT_SUPABASE_PROJECT_ID})
                    </p>
                    <p className="mt-1 text-xs text-[#171717]/70">
                      Currently saving changes locally in your browser. Connect your Supabase Anon
                      Key and run the schema script to sync live across devices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('database')}
                    className="rounded-full bg-[#171717] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF5A0A] whitespace-nowrap shrink-0"
                  >
                    Configure Supabase
                  </button>
                </div>
              )}

              {/* Recent Orders Preview */}
              <div className="rounded-2xl border border-[#171717]/10 bg-white">
                <div className="flex items-center justify-between border-b border-[#171717]/10 px-5 py-4">
                  <h2 className="font-display text-lg font-extrabold text-[#171717]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#E94700] hover:text-[#171717]"
                  >
                    View all orders →
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="px-6 py-12 text-center text-sm text-[#171717]/60">
                    No customer orders placed yet. Orders submitted via <strong>Buy Now</strong> or{' '}
                    <strong>Place Order via WhatsApp</strong> will appear here immediately.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#171717]/8 bg-[#F6F4F0]/60 font-mono text-[11px] uppercase text-[#171717]/60">
                        <tr>
                          <th className="px-5 py-3">Order</th>
                          <th className="px-5 py-3">Customer</th>
                          <th className="px-5 py-3">Channel</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#171717]/8">
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="hover:bg-[#FFF8F0]/60">
                            <td className="px-5 py-3.5 font-mono font-bold">#{order.orderNumber}</td>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-[#171717]">{order.customer.fullName}</p>
                              <p className="text-[#171717]/55">{order.customer.city}</p>
                            </td>
                            <td className="px-5 py-3.5 font-mono uppercase">
                              {order.orderChannel === 'buy-now' ? 'Buy Now' : 'WhatsApp'}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${getStatusBadgeClasses(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right font-mono font-bold tabular-nums">
                              {formatPKR(order.totalPkr)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRODUCTS & PRICES TAB */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#171717]/10 bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#171717]/40" />
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Filter catalog products..."
                      className="h-10 w-full rounded-xl border border-[#171717]/15 pl-9 pr-3 text-xs focus:border-[#FF5A0A] focus:outline-none"
                    />
                  </div>

                  <select
                    value={productCategoryFilter}
                    onChange={(e) =>
                      setProductCategoryFilter(e.target.value as CategorySlug | 'all')
                    }
                    className="h-10 rounded-xl border border-[#171717]/15 bg-white px-3 text-xs font-semibold focus:border-[#FF5A0A] focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {dbConnected && (
                  <button
                    type="button"
                    onClick={() => void onSeedProductsToSupabase()}
                    className="rounded-full border border-[#171717]/15 px-4 py-2 text-xs font-semibold text-[#171717] hover:border-[#171717] whitespace-nowrap shrink-0"
                  >
                    Restore Default Seed to Supabase
                  </button>
                )}
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#171717]/10 bg-white">
                {filteredProducts.length === 0 ? (
                  <div className="px-6 py-12 text-center text-sm text-[#171717]/60">
                    No products match your current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#171717]/10 bg-[#F6F4F0]/70 font-mono text-[11px] uppercase text-[#171717]/60">
                        <tr>
                          <th className="px-5 py-3.5">Product</th>
                          <th className="px-4 py-3.5">Category</th>
                          <th className="px-4 py-3.5">Price (PKR)</th>
                          <th className="px-4 py-3.5">Original Price</th>
                          <th className="px-4 py-3.5">Badge</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#171717]/8">
                        {filteredProducts.map((product) => {
                          const isEditingInline = inlinePriceId === product.id;
                          const isConfirmingDelete = confirmDeleteProductId === product.id;

                          return (
                            <tr key={product.id} className="hover:bg-[#FFF8F0]/55">
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-3">
                                  <StudioMedia
                                    media={product.media}
                                    className="h-11 w-14 shrink-0 rounded-lg"
                                  />
                                  <div className="min-w-0 max-w-[260px]">
                                    <p className="truncate font-display text-sm font-bold text-[#171717]">
                                      {product.name}
                                    </p>
                                    <p className="truncate text-[11px] text-[#171717]/60">
                                      {product.shortDescription || `${product.variants.length} finish options`}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3 font-medium text-[#171717]/75">
                                {product.categoryLabel}
                              </td>

                              <td className="px-4 py-3">
                                {isEditingInline ? (
                                  <input
                                    type="number"
                                    min={1}
                                    value={inlinePriceValue}
                                    onChange={(e) => setInlinePriceValue(e.target.value)}
                                    aria-label={`Price for ${product.name}`}
                                    className="h-8 w-28 rounded-lg border border-[#FF5A0A] px-2 font-mono text-xs font-bold tabular-nums focus:outline-none"
                                  />
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => startInlinePriceEdit(product)}
                                    title="Click to quick-edit price"
                                    className="font-mono text-xs font-bold tabular-nums text-[#171717] underline decoration-dashed decoration-[#171717]/30 underline-offset-4 hover:text-[#FF5A0A]"
                                  >
                                    {formatPKR(product.pricePkr)}
                                  </button>
                                )}
                              </td>

                              <td className="px-4 py-3">
                                {isEditingInline ? (
                                  <input
                                    type="number"
                                    min={0}
                                    value={inlineOrigPriceValue}
                                    onChange={(e) => setInlineOrigPriceValue(e.target.value)}
                                    placeholder="None"
                                    aria-label={`Original price for ${product.name}`}
                                    className="h-8 w-28 rounded-lg border border-[#171717]/20 px-2 font-mono text-xs tabular-nums focus:border-[#FF5A0A] focus:outline-none"
                                  />
                                ) : (
                                  <span className="font-mono text-xs tabular-nums text-[#171717]/50">
                                    {product.originalPricePkr
                                      ? formatPKR(product.originalPricePkr)
                                      : '—'}
                                  </span>
                                )}
                              </td>

                              <td className="px-4 py-3 font-mono text-[11px] font-bold text-[#E94700]">
                                {product.badge ?? '—'}
                              </td>

                              <td className="px-5 py-3 text-right">
                                <div className="inline-flex items-center justify-end gap-2">
                                  {isEditingInline ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => void commitInlinePriceEdit(product)}
                                        className="rounded-lg bg-[#171717] px-3 py-1.5 font-semibold text-white hover:bg-[#FF5A0A]"
                                      >
                                        Save Price
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setInlinePriceId(null)}
                                        className="rounded-lg border border-[#171717]/15 px-2.5 py-1.5 text-[#171717]/70"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : isConfirmingDelete ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await onDeleteProduct(product.id);
                                          setConfirmDeleteProductId(null);
                                        }}
                                        className="rounded-lg bg-[#DC2626] px-3 py-1.5 font-semibold text-white hover:bg-[#B91C1C]"
                                      >
                                        Confirm Delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteProductId(null)}
                                        className="rounded-lg border border-[#171717]/15 px-2.5 py-1.5 text-[#171717]/70"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => startInlinePriceEdit(product)}
                                        className="rounded-lg border border-[#171717]/15 px-2.5 py-1.5 font-semibold text-[#171717] hover:border-[#FF5A0A] hover:text-[#E94700]"
                                      >
                                        Price
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProduct(product);
                                          setIsEditorOpen(true);
                                        }}
                                        aria-label={`Edit ${product.name}`}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#171717]/15 px-2.5 py-1.5 font-semibold text-[#171717] hover:border-[#171717]"
                                      >
                                        <Edit3 className="h-3.5 w-3.5" />
                                        <span>Edit</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteProductId(product.id)}
                                        aria-label={`Delete ${product.name}`}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#DC2626]/20 px-2.5 py-1.5 font-semibold text-[#DC2626] hover:bg-[#DC2626] hover:text-white"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Delete</span>
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#171717]/10 bg-white p-4 sm:flex-row sm:items-center">
                <div className="relative min-w-[240px] flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#171717]/40" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order #, customer, phone, or city..."
                    className="h-10 w-full rounded-xl border border-[#171717]/15 pl-9 pr-3 text-xs focus:border-[#FF5A0A] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto">
                  {(['all', 'Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'] as const).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setOrderStatusFilter(status)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          orderStatusFilter === status
                            ? 'bg-[#171717] text-white'
                            : 'bg-[#F1EFEC] text-[#171717]/70 hover:text-[#171717]'
                        }`}
                      >
                        {status === 'all' ? 'All Orders' : status}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="overflow-hidden rounded-2xl border border-[#171717]/10 bg-white xl:col-span-8">
                  {filteredOrders.length === 0 ? (
                    <div className="px-6 py-14 text-center text-sm text-[#171717]/60">
                      No orders found. Place an order from the storefront via <strong>Buy Now</strong>{' '}
                      or <strong>Place Order via WhatsApp</strong> to see live records here.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#171717]/10 bg-[#F6F4F0]/70 font-mono text-[11px] uppercase text-[#171717]/60">
                          <tr>
                            <th className="px-4 py-3.5">Order Ref</th>
                            <th className="px-4 py-3.5">Customer &amp; City</th>
                            <th className="px-4 py-3.5">Product Summary</th>
                            <th className="px-4 py-3.5">Method</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5 text-right">Total</th>
                            <th className="px-4 py-3.5 text-right">Manage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#171717]/8">
                          {filteredOrders.map((order) => {
                            const isSelected = selectedOrder?.id === order.id;
                            const confirmingDel = confirmDeleteOrderId === order.id;
                            const summaryText = order.items
                              .map((it) => `${it.productName} (${it.variantName}) ×${it.quantity}`)
                              .join(', ');

                            return (
                              <tr
                                key={order.id}
                                onClick={() => setSelectedOrder(order)}
                                className={`cursor-pointer transition-colors ${
                                  isSelected ? 'bg-[#FFF8F0]' : 'hover:bg-[#FFF8F0]/55'
                                }`}
                              >
                                <td className="px-4 py-3.5 font-mono font-bold text-[#171717]">
                                  #{order.orderNumber}
                                </td>
                                <td className="px-4 py-3.5">
                                  <p className="font-semibold text-[#171717]">
                                    {order.customer.fullName}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#171717]/60">
                                    {order.customer.phone} · {order.customer.city}
                                  </p>
                                </td>
                                <td className="max-w-[220px] px-4 py-3.5">
                                  <p className="line-clamp-2 text-[11px] font-medium text-[#171717]">
                                    {summaryText || '—'}
                                  </p>
                                </td>
                                <td className="px-4 py-3.5 font-mono text-[11px] uppercase">
                                  {order.orderChannel === 'buy-now' ? 'Buy Now' : 'WhatsApp'}
                                </td>
                                <td
                                  className="px-4 py-3.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <select
                                    value={order.status}
                                    onChange={(e) =>
                                      void onUpdateOrderStatus(
                                        order.id,
                                        e.target.value as OrderStatus
                                      )
                                    }
                                    aria-label={`Status for order ${order.orderNumber}`}
                                    className={`rounded-md border px-2 py-1 font-mono text-[11px] font-bold focus:outline-none ${getStatusBadgeClasses(
                                      order.status
                                    )}`}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Dispatched">Dispatched</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                </td>
                                <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums">
                                  {formatPKR(order.totalPkr)}
                                </td>
                                <td
                                  className="px-4 py-3.5 text-right"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {confirmingDel ? (
                                    <div className="inline-flex gap-1.5">
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await onDeleteOrder(order.id);
                                          if (selectedOrder?.id === order.id) {
                                            setSelectedOrder(null);
                                          }
                                          setConfirmDeleteOrderId(null);
                                        }}
                                        className="rounded bg-[#DC2626] px-2 py-1 text-[11px] font-bold text-white"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteOrderId(null)}
                                        className="rounded border border-[#171717]/15 px-2 py-1 text-[11px]"
                                      >
                                        No
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteOrderId(order.id)}
                                      aria-label={`Delete order ${order.orderNumber}`}
                                      className="rounded-lg p-1.5 text-[#171717]/45 hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Order Details Side Inspector */}
                <div className="rounded-2xl border border-[#171717]/10 bg-white p-5 xl:col-span-4">
                  {selectedOrder ? (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between border-b border-[#171717]/10 pb-3">
                        <div>
                          <p className="font-mono text-[11px] font-bold uppercase text-[#E94700]">
                            Order Details
                          </p>
                          <h3 className="font-display text-xl font-extrabold text-[#171717]">
                            #{selectedOrder.orderNumber}
                          </h3>
                        </div>
                        <span
                          className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold ${getStatusBadgeClasses(
                            selectedOrder.status
                          )}`}
                        >
                          {selectedOrder.status}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p>
                          <span className="text-[#171717]/55">Customer:</span>{' '}
                          <strong>{selectedOrder.customer.fullName}</strong>
                        </p>
                        <p>
                          <span className="text-[#171717]/55">Phone:</span>{' '}
                          <span className="font-mono">{selectedOrder.customer.phone}</span>
                        </p>
                        {selectedOrder.customer.whatsappNumber && (
                          <p>
                            <span className="text-[#171717]/55">WhatsApp:</span>{' '}
                            <span className="font-mono">{selectedOrder.customer.whatsappNumber}</span>
                          </p>
                        )}
                        <p>
                          <span className="text-[#171717]/55">City:</span>{' '}
                          {selectedOrder.customer.city}
                        </p>
                        {selectedOrder.customer.areaBlock && (
                          <p>
                            <span className="text-[#171717]/55">Area / Block:</span>{' '}
                            {selectedOrder.customer.areaBlock}
                          </p>
                        )}
                        <p>
                          <span className="text-[#171717]/55">Address:</span>{' '}
                          {selectedOrder.customer.address}
                        </p>
                        {selectedOrder.customer.landmark && (
                          <p>
                            <span className="text-[#171717]/55">Mashoor Jagah:</span>{' '}
                            {selectedOrder.customer.landmark}
                          </p>
                        )}
                        {selectedOrder.customer.notes && (
                          <p>
                            <span className="text-[#171717]/55">Notes:</span>{' '}
                            {selectedOrder.customer.notes}
                          </p>
                        )}
                      </div>

                      <div className="border-t border-[#171717]/10 pt-3">
                        <p className="font-mono text-[11px] font-bold uppercase text-[#171717]/55">
                          Items Ordered
                        </p>
                        <ul className="mt-2 space-y-2 text-xs">
                          {selectedOrder.items.map((item, idx) => (
                            <li key={idx} className="flex justify-between gap-2">
                              <div>
                                <p className="font-semibold text-[#171717]">
                                  {item.productName}{' '}
                                  <span className="font-mono text-[#E94700]">×{item.quantity}</span>
                                </p>
                                <p className="text-[11px] text-[#171717]/55">{item.variantName}</p>
                              </div>
                              <span className="font-mono font-bold tabular-nums">
                                {formatPKR(item.lineTotalPkr)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1.5 border-t border-[#171717]/10 pt-3 text-xs">
                        <div className="flex justify-between text-[#171717]/65">
                          <span>Subtotal</span>
                          <span className="font-mono tabular-nums">
                            {formatPKR(selectedOrder.subtotalPkr)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#171717]/65">
                          <span>Delivery</span>
                          <span className="font-mono tabular-nums">
                            {selectedOrder.deliveryFeePkr === 0
                              ? 'FREE'
                              : formatPKR(selectedOrder.deliveryFeePkr)}
                          </span>
                        </div>
                        <div className="flex justify-between pt-1 text-sm font-bold text-[#171717]">
                          <span>Total COD</span>
                          <span className="font-mono tabular-nums text-[#E94700]">
                            {formatPKR(selectedOrder.totalPkr)}
                          </span>
                        </div>
                      </div>

                      {selectedOrder.whatsappUrl && (
                        <a
                          href={selectedOrder.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#FF5A0A]"
                        >
                          <span>Open WhatsApp Summary</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs text-[#171717]/55">
                      Select any order row to inspect full delivery address, itemized products, and
                      WhatsApp dispatch link.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SUPABASE DATABASE TAB */}
          {activeTab === 'database' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => void handleTestAndSaveSupabase(e)}
                className="space-y-5 rounded-2xl border border-[#171717]/10 bg-white p-6 lg:col-span-5"
              >
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#E94700]">
                    Supabase Connection
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#171717]">
                    Project: {DEFAULT_SUPABASE_PROJECT_ID}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#171717]/65">
                    Configure via <code className="font-mono">VITE_SUPABASE_URL</code> &amp;{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in Settings, or
                    connect here for instant preview sync.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                    Supabase Project URL
                  </label>
                  <input
                    type="url"
                    required
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[#171717]/15 px-3 font-mono text-xs focus:border-[#FF5A0A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/70">
                    Anon Public Key / Publishable Key
                  </label>
                  <textarea
                    rows={3}
                    value={supabaseKey}
                    onChange={(e) => setSupabaseKey(e.target.value)}
                    placeholder="Paste your Supabase anon public key (eyJ...) or publishable key"
                    className="mt-1.5 w-full rounded-xl border border-[#171717]/15 p-3 font-mono text-xs focus:border-[#FF5A0A] focus:outline-none"
                  />
                </div>

                {dbStatusMsg && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                      dbConnected
                        ? 'border-[#16A34A]/25 bg-[#16A34A]/8 text-[#15803D]'
                        : 'border-[#D97706]/30 bg-[#D97706]/10 text-[#B45309]'
                    }`}
                  >
                    {dbStatusMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={testingDb}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5A0A] px-5 py-2.5 text-xs font-bold tracking-[0.06em] text-white transition-colors hover:bg-[#E94700] disabled:opacity-60"
                >
                  {testingDb && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>CONNECT &amp; TEST SUPABASE</span>
                </button>
              </form>

              <div className="rounded-2xl border border-[#171717]/10 bg-white p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#E94700]">
                      One-Time Table Setup
                    </p>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-[#171717]">
                      Supabase SQL Schema
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleCopySql()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#FF5A0A]"
                  >
                    {copiedSql ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedSql ? 'Copied SQL' : 'Copy SQL Script'}</span>
                  </button>
                </div>

                <p className="mt-2 text-xs text-[#171717]/65">
                  Paste and run this script once in your Supabase Dashboard →{' '}
                  <strong>SQL Editor</strong> to create the <code className="font-mono">products</code>{' '}
                  and <code className="font-mono">orders</code> tables.
                </p>

                <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-[#171717] p-4 font-mono text-[11px] leading-relaxed text-[#FFF8F0]/90">
                  {SQL_SETUP_SCRIPT}
                </pre>
              </div>
            </div>
          )}
        </main>
      </div>

      <ProductEditorModal
        isOpen={isEditorOpen}
        initialProduct={editingProduct}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingProduct(null);
        }}
        onSave={onSaveProduct}
      />
    </div>
  );
}
