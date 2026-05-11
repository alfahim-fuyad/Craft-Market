import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  useGetCart, useUpdateCartItem, useRemoveCartItem, useClearCart, useApplyCoupon,
  useGetAddresses, useCreateOrder
} from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Minus, Plus, ShoppingBag, Tag, ChevronRight } from 'lucide-react';

export function Cart() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [couponInput, setCouponInput] = useState('');
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);

  const { data: cart, isLoading } = useGetCart({ query: { enabled: isAuthenticated } });
  const { data: addresses } = useGetAddresses({ query: { enabled: isAuthenticated && showCheckout } });

  const updateItem = useUpdateCartItem({ mutation: { onSuccess: () => {} } });
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart({ mutation: { onSuccess: () => toast({ title: 'Cart cleared' }) } });
  const applyCoupon = useApplyCoupon({
    mutation: {
      onSuccess: () => toast({ title: 'Coupon applied!', description: `Discount applied to your cart` }),
      onError: (err: any) => toast({ title: 'Invalid coupon', description: err?.data?.error, variant: 'destructive' })
    }
  });
  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: (data) => {
        toast({ title: 'Order placed!', description: `Order #${data.id} confirmed` });
        navigate('/orders');
      },
      onError: (err: any) => toast({ title: 'Order failed', description: err?.data?.error, variant: 'destructive' })
    }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="font-serif text-2xl mb-2">Your cart is waiting</h2>
          <p className="text-muted-foreground mb-6">Sign in to view your cart</p>
          <Link href="/login"><Button>Sign In</Button></Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 max-w-5xl">
          <Skeleton className="h-8 w-40 mb-8" />
          {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full mb-4 rounded-xl" />)}
        </div>
      </Layout>
    );
  }

  const isEmpty = !cart?.items?.length;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <h1 className="font-serif text-3xl text-foreground mb-8">Shopping Cart</h1>

        {isEmpty ? (
          <div className="text-center py-24">
            <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="font-serif text-2xl mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Discover beautiful handmade pieces for you</p>
            <Link href="/products"><Button>Browse Products</Button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map(item => (
                <div key={item.id} className="bg-card border border-border rounded-xl p-4 flex gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    {item.productImage ? (
                      <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-2xl">🎁</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground truncate">{item.productName}</h3>
                    <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} each</p>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() => item.quantity > 1
                          ? updateItem.mutate({ id: item.id, data: { quantity: item.quantity - 1 } })
                          : removeItem.mutate({ id: item.id })
                        }
                        className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-muted transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateItem.mutate({ id: item.id, data: { quantity: item.quantity + 1 } })}
                        className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-muted transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem.mutate({ id: item.id })}
                      className="text-muted-foreground hover:text-destructive transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <p className="font-semibold text-foreground">${item.subtotal.toFixed(2)}</p>
                  </div>
                </div>
              ))}

              <button
                onClick={() => clearCart.mutate()}
                className="text-sm text-muted-foreground hover:text-destructive transition flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear cart
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl">Order Summary</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${(cart.subtotal || 0).toFixed(2)}</span>
                  </div>
                  {(cart.discount || 0) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({cart.couponCode})</span>
                      <span>-${(cart.discount || 0).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-border pt-2 flex justify-between font-semibold text-base">
                    <span>Total</span>
                    <span>${(cart.total || 0).toFixed(2)}</span>
                  </div>
                </div>

                {!cart.couponCode && (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Coupon code"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value.toUpperCase())}
                      className="text-sm"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => applyCoupon.mutate({ data: { code: couponInput } })}
                      disabled={!couponInput || applyCoupon.isPending}
                    >
                      <Tag className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}
                {cart.couponCode && (
                  <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:bg-green-950/20 rounded-lg px-3 py-2">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Code <strong>{cart.couponCode}</strong> applied</span>
                  </div>
                )}

                {!showCheckout ? (
                  <Button className="w-full" onClick={() => setShowCheckout(true)}>
                    Proceed to Checkout <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Select delivery address:</p>
                    {!addresses?.length ? (
                      <p className="text-sm text-muted-foreground">No addresses saved. <Link href="/profile" className="underline">Add one</Link></p>
                    ) : (
                      addresses.map(addr => (
                        <label key={addr.id} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${selectedAddress === addr.id ? 'border-primary bg-primary/5' : 'border-border'}`}>
                          <input
                            type="radio"
                            name="address"
                            value={addr.id}
                            checked={selectedAddress === addr.id}
                            onChange={() => setSelectedAddress(addr.id)}
                            className="mt-0.5"
                          />
                          <div className="text-sm">
                            <p className="font-medium">{addr.fullName}</p>
                            <p className="text-muted-foreground">{addr.addressLine1}, {addr.city}, {addr.state} {addr.postalCode}</p>
                          </div>
                        </label>
                      ))
                    )}
                    <Button
                      className="w-full"
                      disabled={!selectedAddress || createOrder.isPending}
                      onClick={() => selectedAddress && createOrder.mutate({ data: { addressId: selectedAddress, couponCode: cart.couponCode || undefined } })}
                    >
                      {createOrder.isPending ? 'Placing order…' : 'Place Order'}
                    </Button>
                  </div>
                )}
              </div>

              <div className="text-xs text-muted-foreground text-center space-y-1">
                <p>🔒 Secure checkout</p>
                <p>Free returns within 14 days</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
