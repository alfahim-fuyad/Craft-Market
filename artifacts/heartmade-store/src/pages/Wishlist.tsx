import { Link } from 'wouter';
import { useGetWishlist, useRemoveFromWishlist, useAddToCart } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';

export function Wishlist() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: wishlist, isLoading } = useGetWishlist({ query: { enabled: isAuthenticated } });
  const removeItem = useRemoveFromWishlist({
    mutation: { onSuccess: () => toast({ title: 'Removed from wishlist' }) }
  });
  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => toast({ title: 'Added to cart!' }),
      onError: (err: any) => toast({ title: 'Error', description: err?.data?.error, variant: 'destructive' })
    }
  });

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="font-serif text-2xl mb-2">Sign in to see your wishlist</h2>
          <Link href="/login"><Button className="mt-4">Sign In</Button></Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <Skeleton className="h-8 w-40 mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        </div>
      </Layout>
    );
  }

  const items = wishlist || [];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl text-foreground">My Wishlist</h1>
          <span className="text-sm text-muted-foreground">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24">
            <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="font-serif text-2xl mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">Save items you love for later</p>
            <Link href="/products"><Button>Browse Products</Button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {items.map(item => (
              <div key={item.id} className="bg-card border border-border rounded-xl overflow-hidden group">
                <Link href={`/products/${item.productId}`}>
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🎁</div>
                    )}
                  </div>
                </Link>
                <div className="p-4">
                  <Link href={`/products/${item.productId}`}>
                    <h3 className="font-medium text-foreground hover:text-primary transition line-clamp-1">{item.productName}</h3>
                  </Link>
                  <p className="text-lg font-semibold text-primary mt-1">${item.price.toFixed(2)}</p>
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => addToCart.mutate({ data: { productId: item.productId, quantity: 1 } })}
                      disabled={addToCart.isPending}
                    >
                      <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                      Add to Cart
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeItem.mutate({ productId: item.productId })}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

        )}
      </div>
    </Layout>
  );
}
