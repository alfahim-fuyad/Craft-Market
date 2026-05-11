import { Link, useRoute } from 'wouter';
import { useGetOrder } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ChevronRight, MapPin, Truck } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  processing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export function OrderDetail() {
  const [, params] = useRoute('/orders/:id');
  const orderId = parseInt(params?.id || '0');
  const { isAuthenticated } = useAuth();

  const { data: order, isLoading } = useGetOrder(orderId, { query: { enabled: !!orderId && isAuthenticated } });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <Link href="/login"><Button>Sign In</Button></Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <Skeleton className="h-8 w-48 mb-8" />
          <Skeleton className="h-48 rounded-xl mb-4" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <p className="text-5xl mb-4">😔</p>
          <h2 className="font-serif text-2xl mb-4">Order not found</h2>
          <Link href="/orders"><Button>Back to Orders</Button></Link>
        </div>
      </Layout>
    );
  }

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-8">
          <Link href="/orders" className="hover:text-foreground transition">Orders</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">Order #{order.id}</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl text-foreground">Order #{order.id}</h1>
          <span className={`text-sm px-3 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[order.status] || ''}`}>
            {order.status}
          </span>
        </div>

        {/* Status progress */}
        {order.status !== 'cancelled' && (
          <div className="bg-card border border-border rounded-xl p-6 mb-6">
            <h2 className="font-medium mb-5 flex items-center gap-2"><Truck className="w-4 h-4" /> Tracking</h2>
            <div className="flex items-center gap-0">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i <= currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-1 ${i < currentStep ? 'bg-primary' : 'bg-muted'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              {STATUS_STEPS.map(step => (
                <span key={step} className="capitalize text-center flex-1">{step}</span>
              ))}
            </div>
            {order.trackingNumber && (
              <p className="mt-4 text-sm text-muted-foreground">
                Tracking: <span className="font-mono text-foreground">{order.trackingNumber}</span>
              </p>
            )}
          </div>
        )}

        {/* Order items */}
        <div className="bg-card border border-border rounded-xl overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-medium flex items-center gap-2">
              <Package className="w-4 h-4" /> Items ({order.items.length})
            </h2>
          </div>
          <div className="divide-y divide-border">
            {order.items.map(item => (
              <div key={item.id} className="px-6 py-4 flex items-center gap-4">
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                  {item.productImage ? (
                    <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xl">🎁</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm line-clamp-1">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                </div>
                <p className="font-semibold text-sm">${item.subtotal.toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 bg-muted/20 border-t border-border space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                <span>-${order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base border-t border-border pt-2">
              <span>Total</span><span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Delivery address */}
        {order.address && (
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-medium mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Delivery Address
            </h2>
            <div className="text-sm text-muted-foreground space-y-0.5">
              <p className="text-foreground font-medium">{order.address.fullName}</p>
              <p>{order.address.phone}</p>
              <p>{order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}</p>
              <p>{order.address.city}, {order.address.state} {order.address.postalCode}</p>
              <p>{order.address.country}</p>
            </div>
          </div>
        )}

        <div className="mt-8">
          <Link href="/orders"><Button variant="outline">← Back to Orders</Button></Link>
        </div>
      </div>
    </Layout>
  );
}
