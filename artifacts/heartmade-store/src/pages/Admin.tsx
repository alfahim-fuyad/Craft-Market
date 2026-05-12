import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { Link } from 'wouter';
import {
  useGetStoreStats, useGetRecentActivity, useGetAdminOrders, useUpdateOrderStatus,
  useGetProducts, useCreateCoupon, useGetCategories, useCreateProduct,
  useUpdateProduct, useDeleteProduct,
} from '@workspace/api-client-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3, Package, Users, DollarSign, ShoppingBag, Activity,
  Tag, TrendingUp, Plus, Pencil, Trash2, X, Check,
} from 'lucide-react';

type Tab = 'overview' | 'orders' | 'products' | 'users' | 'coupons';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  processing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

const EMPTY_PRODUCT = {
  name: '', slug: '', description: '', price: '', comparePrice: '',
  stock: '', categoryId: '', imageUrl: '', isFeatured: false,
};

function useAdminUsers(token: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const res = await fetch('/api/admin/users?limit=50', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json() as Promise<{ users: any[]; total: number }>;
    },
    enabled,
  });
}

export function Admin() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [tab, setTab] = useState<Tab>('overview');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [couponForm, setCouponForm] = useState({
    code: '', discountType: 'percentage', discountValue: '', isActive: true,
  });
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<number | null>(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);

  const token = typeof window !== 'undefined' ? localStorage.getItem('heartmade_token') : null;

  const { data: stats, isLoading: statsLoading } = useGetStoreStats({ query: { enabled: isAdmin } });
  const { data: activity } = useGetRecentActivity({ query: { enabled: isAdmin && tab === 'overview' } });
  const { data: ordersData, isLoading: ordersLoading } = useGetAdminOrders(
    { status: orderStatusFilter || undefined, page: 1 },
    { query: { enabled: isAdmin && tab === 'orders' } }
  );
  const { data: productsData, isLoading: productsLoading } = useGetProducts(
    { limit: 50 },
    { query: { enabled: isAdmin && tab === 'products' } }
  );
  const { data: categories } = useGetCategories();
  const { data: usersData, isLoading: usersLoading } = useAdminUsers(token, isAdmin && tab === 'users');

  const updateStatus = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => toast({ title: 'Order status updated' }),
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' }),
    },
  });

  const createCoupon = useCreateCoupon({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Coupon created!' });
        setCouponForm({ code: '', discountType: 'percentage', discountValue: '', isActive: true });
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' }),
    },
  });

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Product created!' });
        setShowProductForm(false);
        setProductForm(EMPTY_PRODUCT);
        qc.invalidateQueries({ queryKey: ['getProducts'] });
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error creating product', variant: 'destructive' }),
    },
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Product updated!' });
        setEditingProduct(null);
        setProductForm(EMPTY_PRODUCT);
        qc.invalidateQueries({ queryKey: ['getProducts'] });
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error updating product', variant: 'destructive' }),
    },
  });

  const deleteProduct = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Product deleted' });
        qc.invalidateQueries({ queryKey: ['getProducts'] });
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error deleting product', variant: 'destructive' }),
    },
  });

  const handleUserRoleChange = async (userId: number, role: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: `Role updated to ${role}` });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (err: any) {
      toast({ title: err.message || 'Error updating role', variant: 'destructive' });
    }
  };

  const openEditProduct = (product: any) => {
    setEditingProduct(product.id);
    setProductForm({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      price: product.price?.toString() || '',
      comparePrice: product.comparePrice?.toString() || '',
      stock: product.stock?.toString() || '',
      categoryId: product.categoryId?.toString() || '',
      imageUrl: product.primaryImage || '',
      isFeatured: product.isFeatured || false,
    });
    setShowProductForm(true);
  };

  const handleProductSubmit = () => {
    const payload: any = {
      name: productForm.name,
      slug: productForm.slug || productForm.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      description: productForm.description,
      price: parseFloat(productForm.price),
      stock: parseInt(productForm.stock),
      categoryId: parseInt(productForm.categoryId),
      isFeatured: productForm.isFeatured,
    };
    if (productForm.comparePrice) payload.comparePrice = parseFloat(productForm.comparePrice);
    if (productForm.imageUrl) payload.images = [{ url: productForm.imageUrl, isPrimary: true }];

    if (editingProduct) {
      updateProduct.mutate({ id: editingProduct, data: payload });
    } else {
      createProduct.mutate({ data: payload });
    }
  };

  if (!isAuthenticated || !isAdmin) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <p className="text-5xl mb-4">🔒</p>
          <h2 className="font-serif text-2xl mb-2">Admin access only</h2>
          <Link href="/"><Button className="mt-4">Go Home</Button></Link>
        </div>
      </Layout>
    );
  }

  const TABS = [
    { key: 'overview', label: t('admin.overview'), icon: BarChart3 },
    { key: 'orders', label: t('admin.orders'), icon: Package },
    { key: 'products', label: t('admin.products'), icon: ShoppingBag },
    { key: 'users', label: t('admin.users'), icon: Users },
    { key: 'coupons', label: t('admin.coupons'), icon: Tag },
  ] as const;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="font-serif text-2xl sm:text-3xl text-foreground">{t('admin.dashboard')}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t('admin.manageStore')}</p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-0.5 border-b border-border mb-8 overflow-x-auto scrollbar-none">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                tab === key
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div className="space-y-8">
            {statsLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, icon: DollarSign, color: 'text-green-600' },
                  { label: 'Total Orders', value: stats?.totalOrders || 0, icon: Package, color: 'text-blue-600' },
                  { label: 'Products', value: stats?.totalProducts || 0, icon: ShoppingBag, color: 'text-purple-600' },
                  { label: 'Customers', value: stats?.totalCustomers || 0, icon: Users, color: 'text-orange-600' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-card border border-border rounded-xl p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs sm:text-sm text-muted-foreground">{label}</p>
                      <Icon className={`w-4 h-4 ${color}`} />
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="font-serif text-lg mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Products by Category
                </h3>
                <div className="space-y-3">
                  {stats?.categoryBreakdown?.map(cat => {
                    const max = Math.max(...(stats.categoryBreakdown?.map(c => c.count) || [1]));
                    const pct = max > 0 ? (cat.count / max) * 100 : 0;
                    return (
                      <div key={cat.categoryName}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">{cat.categoryName}</span>
                          <span className="font-medium">{cat.count}</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6">
                <h3 className="font-serif text-lg mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Recent Activity
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {activity?.map(item => (
                    <div key={item.id} className="flex items-start gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                      <div>
                        <p className="text-foreground">{item.description}</p>
                        <p className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                  {!activity?.length && <p className="text-muted-foreground text-sm">No recent activity</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <p className="text-sm text-muted-foreground">Filter:</p>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setOrderStatusFilter('')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition border ${!orderStatusFilter ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground'}`}
                >All</button>
                {STATUS_OPTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => setOrderStatusFilter(s)}
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition border ${orderStatusFilter === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground'}`}
                  >{s}</button>
                ))}
              </div>
            </div>

            {ordersLoading ? (
              [1, 2, 3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)
            ) : (
              <div className="bg-card border border-border rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm min-w-[500px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Order</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden md:table-cell">Date</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Total</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Status</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersData?.orders?.map((order: any) => (
                      <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition">
                        <td className="px-4 py-3 font-medium">#{order.id}</td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 font-medium">${order.total?.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_COLORS[order.status] || ''}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={order.status}
                            onChange={e => updateStatus.mutate({ id: order.id, data: { status: e.target.value as any } })}
                            className="text-xs rounded-lg border border-input bg-transparent px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                          >
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {!ordersData?.orders?.length && (
                      <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No orders found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {productsData?.total ?? 0} products total
              </p>
              <Button
                size="sm"
                onClick={() => { setEditingProduct(null); setProductForm(EMPTY_PRODUCT); setShowProductForm(true); }}
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Product
              </Button>
            </div>

            {/* Product form */}
            {showProductForm && (
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                  <button onClick={() => { setShowProductForm(false); setEditingProduct(null); setProductForm(EMPTY_PRODUCT); }}>
                    <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Product Name *</Label>
                    <Input
                      placeholder="e.g. Chocolate Dream Cake"
                      value={productForm.name}
                      onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Slug (URL)</Label>
                    <Input
                      placeholder="auto-generated if empty"
                      value={productForm.slug}
                      onChange={e => setProductForm(f => ({ ...f, slug: e.target.value }))}
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label>Description</Label>
                    <textarea
                      placeholder="Product description..."
                      value={productForm.description}
                      onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))}
                      rows={3}
                      className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Price ($) *</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      value={productForm.price}
                      onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Compare Price ($)</Label>
                    <Input
                      type="number"
                      placeholder="Original price (optional)"
                      step="0.01"
                      value={productForm.comparePrice}
                      onChange={e => setProductForm(f => ({ ...f, comparePrice: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Stock *</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={productForm.stock}
                      onChange={e => setProductForm(f => ({ ...f, stock: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Category *</Label>
                    <select
                      value={productForm.categoryId}
                      onChange={e => setProductForm(f => ({ ...f, categoryId: e.target.value }))}
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      <option value="">Select category…</option>
                      {categories?.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label>Image URL</Label>
                    <Input
                      placeholder="https://images.unsplash.com/..."
                      value={productForm.imageUrl}
                      onChange={e => setProductForm(f => ({ ...f, imageUrl: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={productForm.isFeatured}
                      onChange={e => setProductForm(f => ({ ...f, isFeatured: e.target.checked }))}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="featured">Featured product</Label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={handleProductSubmit}
                    disabled={!productForm.name || !productForm.price || !productForm.stock || !productForm.categoryId || createProduct.isPending || updateProduct.isPending}
                  >
                    <Check className="w-3.5 h-3.5 mr-1" />
                    {editingProduct
                      ? (updateProduct.isPending ? 'Saving…' : 'Save Changes')
                      : (createProduct.isPending ? 'Creating…' : 'Create Product')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => { setShowProductForm(false); setEditingProduct(null); setProductForm(EMPTY_PRODUCT); }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Products table */}
            {productsLoading ? (
              [1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)
            ) : (
              <div className="bg-card border border-border rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Product</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden md:table-cell">Category</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Price</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Stock</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsData?.products?.map(product => (
                      <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                              {product.primaryImage && <img src={product.primaryImage} alt="" className="w-full h-full object-cover" />}
                            </div>
                            <Link href={`/products/${product.slug}`} className="font-medium hover:text-primary transition line-clamp-1 text-sm">
                              {product.name}
                            </Link>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell text-xs">{product.categoryName}</td>
                        <td className="px-4 py-3 font-medium">${product.price.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${product.stock === 0 ? 'text-destructive' : product.stock <= 5 ? 'text-amber-600' : 'text-green-600'}`}>
                            {product.stock === 0 ? 'Out' : product.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditProduct(product)}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete "${product.name}"?`)) {
                                  deleteProduct.mutate({ id: product.id });
                                }
                              }}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!productsData?.products?.length && (
                      <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No products found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── USERS ── */}
        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{usersData?.total ?? 0} registered users</p>
            </div>

            {usersLoading ? (
              [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 rounded-xl" />)
            ) : (
              <div className="bg-card border border-border rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm min-w-[480px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">User</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden sm:table-cell">Joined</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Role</th>
                      <th className="text-left px-4 py-3 text-muted-foreground font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersData?.users?.map((u: any) => (
                      <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition">
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs hidden sm:table-cell">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {u.id !== user?.id && (
                            <select
                              value={u.role}
                              onChange={e => handleUserRoleChange(u.id, e.target.value)}
                              className="text-xs rounded-lg border border-input bg-transparent px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                            >
                              <option value="customer">customer</option>
                              <option value="admin">admin</option>
                            </select>
                          )}
                          {u.id === user?.id && (
                            <span className="text-xs text-muted-foreground italic">You</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!usersData?.users?.length && (
                      <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── COUPONS ── */}
        {tab === 'coupons' && (
          <div className="max-w-lg space-y-6">
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="font-serif text-lg mb-5">Create New Coupon</h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Coupon Code</Label>
                  <Input
                    placeholder="e.g. SUMMER20"
                    value={couponForm.code}
                    onChange={e => setCouponForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Discount Type</Label>
                    <select
                      value={couponForm.discountType}
                      onChange={e => setCouponForm(f => ({ ...f, discountType: e.target.value }))}
                      className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed ($)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Discount Value</Label>
                    <Input
                      type="number"
                      placeholder={couponForm.discountType === 'percentage' ? '10' : '5.00'}
                      value={couponForm.discountValue}
                      onChange={e => setCouponForm(f => ({ ...f, discountValue: e.target.value }))}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={couponForm.isActive}
                    onChange={e => setCouponForm(f => ({ ...f, isActive: e.target.checked }))}
                    className="w-4 h-4"
                  />
                  Active coupon
                </label>
                <Button
                  disabled={!couponForm.code || !couponForm.discountValue || createCoupon.isPending}
                  onClick={() => createCoupon.mutate({
                    data: {
                      code: couponForm.code,
                      discountType: couponForm.discountType as any,
                      discountValue: parseFloat(couponForm.discountValue),
                      isActive: couponForm.isActive,
                    },
                  })}
                >
                  {createCoupon.isPending ? 'Creating…' : 'Create Coupon'}
                </Button>
              </div>
            </div>

            <div className="bg-muted/30 rounded-xl p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-2">Active Demo Coupons</p>
              <p>• <strong>HEART10</strong> — 10% off any order</p>
              <p>• <strong>SAVE15</strong> — $15 off any order</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
