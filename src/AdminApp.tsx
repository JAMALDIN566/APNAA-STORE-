import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminPanel } from './components/admin/AdminPanel';
import { PRODUCTS as INITIAL_PRODUCTS } from './data/products';
import { getSupabaseClient, verifyAdminAccess } from './lib/supabaseClient';
import {
  deleteOrderRecord,
  deleteProductRecord,
  fetchOrders,
  fetchProducts,
  saveProductRecord,
  seedDefaultProductsToSupabase,
  updateOrderStatusRecord,
} from './services/storeService';
import type { OrderRecord, OrderStatus, Product } from './types/store';

type AuthState = 'checking' | 'unauthenticated' | 'authenticated';

export default function AdminApp() {
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string>('');

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');
  const [isLoadingData, setIsLoadingData] = useState(false);

  const loadAdminData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [productsResult, ordersResult] = await Promise.all([
        fetchProducts(),
        fetchOrders(),
      ]);
      setProducts(productsResult.data);
      setOrders(ordersResult.data);
      setDataSource(
        productsResult.source === 'supabase' || ordersResult.source === 'supabase'
          ? 'supabase'
          : 'local'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const client = getSupabaseClient();

    if (!client) {
      setAuthState('unauthenticated');
      return;
    }

    const checkSession = async () => {
      const access = await verifyAdminAccess();
      if (!active) return;

      if (access.isAdmin && access.email) {
        setAdminEmail(access.email);
        setAuthError('');
        setAuthState('authenticated');
        void loadAdminData();
      } else {
        setAdminEmail(null);
        setAuthError(access.error ?? '');
        setAuthState('unauthenticated');
      }
    };

    void checkSession();

    const { data: subscription } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setAdminEmail(null);
        setOrders([]);
        setAuthState('unauthenticated');
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadAdminData]);

  const handleAuthenticated = (email: string) => {
    setAdminEmail(email);
    setAuthError('');
    setAuthState('authenticated');
    void loadAdminData();
  };

  const handleSignOut = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    setAdminEmail(null);
    setOrders([]);
    setAuthState('unauthenticated');
  };

  const handleSaveProduct = async (product: Product) => {
    const result = await saveProductRecord(product);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === result.data.id);
      if (exists) {
        return prev.map((p) => (p.id === result.data.id ? result.data : p));
      }
      return [result.data, ...prev];
    });
    setDataSource(result.source);
  };

  const handleDeleteProduct = async (productId: string) => {
    const result = await deleteProductRecord(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setDataSource(result.source);
  };

  const handleSeedProducts = async () => {
    const result = await seedDefaultProductsToSupabase();
    setProducts(result.data);
    setDataSource(result.source);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const result = await updateOrderStatusRecord(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    setDataSource(result.source);
  };

  const handleDeleteOrder = async (orderId: string) => {
    const result = await deleteOrderRecord(orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setDataSource(result.source);
  };

  const handleBackToStorefront = () => {
    window.location.href = '/';
  };

  if (authState === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-[#191919]">
        <div className="flex items-center gap-2.5 rounded-xl border border-[#EFEFEF] bg-white px-5 py-3.5 text-xs font-semibold shadow-xs">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF5A0A]" />
          <span>Checking admin session...</span>
        </div>
      </div>
    );
  }

  if (authState !== 'authenticated') {
    return (
      <AdminLogin
        initialError={authError}
        onAuthenticated={handleAuthenticated}
        onBackToStorefront={handleBackToStorefront}
      />
    );
  }

  return (
    <AdminPanel
      adminEmail={adminEmail ?? ''}
      products={products}
      orders={orders}
      dataSource={dataSource}
      isLoadingData={isLoadingData}
      onBackToStorefront={handleBackToStorefront}
      onSignOut={handleSignOut}
      onRefreshAll={loadAdminData}
      onSaveProduct={handleSaveProduct}
      onDeleteProduct={handleDeleteProduct}
      onSeedProductsToSupabase={handleSeedProducts}
      onUpdateOrderStatus={handleUpdateOrderStatus}
      onDeleteOrder={handleDeleteOrder}
    />
  );
}
