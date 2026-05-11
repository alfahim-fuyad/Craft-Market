import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation, Link } from 'wouter';
import {
  useGetStoreStats, useGetRecentActivity, useGetAdminOrders, useUpdateOrderStatus,
  useGetProducts, useCreateCoupon, useGetCategories
} from '@workspace/api-client-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { BarChart3, Package, Users, DollarSign, ShoppingBag, Activity, Tag, TrendingUp } from 'lucide-react';

type Tab = 'overview' | 'orders' | 'products' | 'coupons';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  processing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export function Admin() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('overview');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [couponForm, setCouponForm] = useState({ code: '', discountType: 'percentage', discountValue: '', isActive: true });

  const { data: stats, isLoading: statsLoading } = useGetStoreStats({ query: { enabled: isAdmin } });
  const { data: activity } = useGetRecentActivity({ query: { enabled: isAdmin && tab === 'overview' } });
  const { data: ordersData, isLoading: ordersLoading } = useGetAdminOrders(
    { status: orderStatusFilter || undefined, page: 1 },
    { query: { enabled: isAdmin && tab === 'orders' } }
  );
  const { data: productsData } = useGetProducts({ limit: 50 }, { query: { enabled: isAdmin && tab === 'products' } });

  const updateStatus = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => toast({ title: 'Order status updated' }),
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' })
    }
  });
  const createCoupon = useCreateCoupon({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Coupon created!' });
        setCouponForm({ code: '', discountType: 'percentage', discountValue: '', isActive: true });
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' })
    }
  });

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
    { key: 'overview', label: 'Overview', icon: BarChart3 },
    { key: 'orders', label: 'Orders', icon: Package },
    { key: 'products', label: 'Products', icon: ShoppingBag },
    { key: 'coupons', label: 'Coupons', icon: Tag },
  ] as const;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-10 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage your HeartMade store</p>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 border-b border-border mb-8 overflow-x-auto">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition ${tab === key ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="space-y-8">
            {/* Stats grid */}
            {statsLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, icon: DollarSign, color: 'text-green-600' },
                  { label: 'Total Orders', value: stats?.totalOrders || 0, icon: Package, color: 'text-blue-600' },
                  { label: 'Products', value: stats?.totalProducts || 0, icon: ShoppingBag, color: 'text-purple-600' },
                  { label: 'Customers', value: stats?.totalCustomers || 0, icon: Users, color: 'text-orange-600' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-card border border-border rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-muted-foreground">{label}</p>
                      <Icon className={`w-4 h-4 ${color}`} />
                    </div>
                    <p className="text-2xl font-bold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Category breakdown + Activity */}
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
                          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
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
                <div className="space-y-3">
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

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <p className="text-sm text-muted-foreground">Filter by status:</p>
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
              [1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)
            ) : (
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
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
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{new Date(order.createdAt).toLocaleDateString()}</td>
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
                            className="text-xs rounded border border-input bg-transparent px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                          >
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {!ordersData?.orders?.length && (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No orders found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Products Tab */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium">Product</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden md:table-cell">Category</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium">Price</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium">Stock</th>
                    <th className="text-left px-4 py-3 text-muted-foreground font-medium hidden md:table-cell">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {productsData?.products?.map(product => (
                    <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md overflow-hidden bg-muted flex-shrink-0">
                            {product.primaryImage && <img src={product.primaryImage} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <Link href={`/products/${product.slug}`} className="font-medium hover:text-primary transition line-clamp-1">{product.name}</Link>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{product.categoryName}</td>
                      <td className="px-4 py-3 font-medium">${product.price.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${product.stock === 0 ? 'text-destructive' : product.stock <= 5 ? 'text-amber-600' : 'text-green-600'}`}>
                          {product.stock === 0 ? 'Out of stock' : product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <div className="flex items-center gap-1 text-amber-500">
                          ★ <span className="text-foreground text-xs">{product.rating.toFixed(1)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Coupons Tab */}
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
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={couponForm.isActive}
                    onChange={e => setCouponForm(f => ({ ...f, isActive: e.target.checked }))}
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
                      isActive: couponForm.isActive
                    }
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
