import { useState } from 'react';
import { Link, useRoute } from 'wouter';
import {
  useGetProduct, useAddToCart, useAddToWishlist, useGetProductReviews, useCreateReview
} from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Heart, ShoppingCart, Star, Minus, Plus, ChevronRight, MessageSquare } from 'lucide-react';

function StarRating({ rating, interactive = false, onRate }: { rating: number; interactive?: boolean; onRate?: (r: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`${interactive ? 'w-6 h-6 cursor-pointer' : 'w-4 h-4'} transition-colors ${s <= (interactive ? (hover || rating) : Math.round(rating)) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate?.(s)}
        />
      ))}
    </div>
  );
}

export function ProductDetail() {
  const [, params] = useRoute('/products/:slug');
  const slug = params?.slug || '';
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: product, isLoading } = useGetProduct(slug as any);
  const { data: reviews } = useGetProductReviews(product?.id ?? 0, { query: { enabled: !!product?.id } });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => toast({ title: 'Added to cart!' }),
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' })
    }
  });
  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => toast({ title: 'Saved to wishlist!' }),
      onError: () => toast({ title: 'Sign in to save items', variant: 'destructive' })
    }
  });
  const createReview = useCreateReview({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Review submitted!' });
        setShowReviewForm(false);
        setReviewRating(0);
        setReviewComment('');
      },
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' })
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <Skeleton className="aspect-square rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <p className="text-6xl mb-4">😔</p>
          <h2 className="font-serif text-2xl mb-2">Product not found</h2>
          <Link href="/products"><Button className="mt-4">Browse Products</Button></Link>
        </div>
      </Layout>
    );
  }

  const allImages = product.images?.length ? product.images : [];
  const currentImage = allImages[selectedImage]?.url || product.primaryImage;
  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground transition">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/products" className="hover:text-foreground transition">Products</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
              {currentImage ? (
                <img src={currentImage} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">🎁</div>
              )}
            </div>
            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition ${i === selectedImage ? 'border-primary' : 'border-transparent'}`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">{product.categoryName}</p>
            <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-4">{product.name}</h1>

            <div className="flex items-center gap-3 mb-4">
              <StarRating rating={product.rating} />
              <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</span>
              {product.comparePrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">${product.comparePrice.toFixed(2)}</span>
                  <span className="bg-primary/10 text-primary text-sm font-medium px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </>
              )}
            </div>

            {product.description && (
              <p className="text-muted-foreground leading-relaxed mb-6">{product.description}</p>
            )}

            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {product.tags.map(tag => (
                  <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground">#{tag}</span>
                ))}
              </div>
            )}

            <div className="border-t border-border pt-6 space-y-4">
              {product.stock === 0 ? (
                <p className="text-destructive font-medium">Out of stock</p>
              ) : (
                <>
                  {product.stock <= 5 && (
                    <p className="text-amber-600 text-sm font-medium">Only {product.stock} left in stock</p>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Quantity</span>
                    <div className="flex items-center gap-2 border border-border rounded-lg px-2">
                      <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-8 h-8 flex items-center justify-center hover:text-primary transition">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-medium">{quantity}</span>
                      <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="w-8 h-8 flex items-center justify-center hover:text-primary transition">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      className="flex-1"
                      size="lg"
                      onClick={() => isAuthenticated
                        ? addToCart.mutate({ data: { productId: product.id, quantity } })
                        : toast({ title: 'Please sign in', variant: 'destructive' })
                      }
                      disabled={addToCart.isPending}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {addToCart.isPending ? 'Adding…' : 'Add to Cart'}
                    </Button>
                    {isAuthenticated && (
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => addToWishlist.mutate({ data: { productId: product.id } })}
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-border pt-6 mt-6 grid grid-cols-3 gap-4 text-center text-xs text-muted-foreground">
              <div>🚚<br />Free shipping over $75</div>
              <div>🔄<br />14-day returns</div>
              <div>🔒<br />Secure checkout</div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="border-t border-border pt-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-2xl">Customer Reviews</h2>
            {isAuthenticated && !showReviewForm && (
              <Button variant="outline" size="sm" onClick={() => setShowReviewForm(true)}>
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" /> Write a Review
              </Button>
            )}
          </div>

          {showReviewForm && (
            <div className="bg-card border border-border rounded-xl p-6 mb-8">
              <h3 className="font-medium mb-4">Your Review</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Rating</p>
                  <StarRating rating={reviewRating} interactive onRate={setReviewRating} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Comment</p>
                  <textarea
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Share your experience with this product…"
                    rows={4}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    size="sm"
                    disabled={!reviewRating || !reviewComment || createReview.isPending}
                    onClick={() => product && createReview.mutate({ id: product.id, data: { rating: reviewRating, comment: reviewComment } })}
                  >
                    {createReview.isPending ? 'Submitting…' : 'Submit Review'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowReviewForm(false)}>Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {!reviews?.length ? (
            <p className="text-muted-foreground text-center py-8">No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="space-y-6">
              {reviews.map(review => (
                <div key={review.id} className="border-b border-border pb-6 last:border-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                      {review.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{review.userName}</p>
                      <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div className="ml-auto">
                      <StarRating rating={review.rating} />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
