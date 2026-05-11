import { useRef } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  useGetCategories, useGetProducts, useAddToWishlist, useAddToCart, useSubscribeNewsletter
} from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Heart, ShoppingCart, Star, ArrowRight, Sparkles } from 'lucide-react';
import { useState } from 'react';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`w-3 h-3 ${s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  );
}

const CATEGORY_IMAGES: Record<string, string> = {
  cakes: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600',
  crafts: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600',
  crochet: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=600',
  artworks: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600',
};

export function Home() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const { data: categories } = useGetCategories();
  const { data: featured } = useGetProducts({ isFeatured: true as any, limit: 8 });
  const { data: trending } = useGetProducts({ sort: 'popular', limit: 4 });

  const addToWishlist = useAddToWishlist({
    mutation: { onSuccess: () => toast({ title: 'Saved to wishlist!' }) }
  });
  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => toast({ title: 'Added to cart!' }),
      onError: (err: any) => toast({ title: err?.data?.error || 'Sign in to add to cart', variant: 'destructive' })
    }
  });
  const subscribe = useSubscribeNewsletter({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Subscribed!', description: 'You\'ll receive our latest updates' });
        setEmail(''); setName('');
      },
      onError: () => toast({ title: 'Already subscribed or invalid email', variant: 'destructive' })
    }
  });

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-muted via-background to-accent/20 min-h-[85vh] flex items-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="container mx-auto px-4 py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-medium px-3 py-1.5 rounded-full mb-6"
              >
                <Sparkles className="w-3 h-3" /> Handmade with love & care
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-serif text-5xl md:text-7xl text-foreground leading-tight mb-6"
              >
                Discover<br />
                <span className="text-primary italic">Artisan</span><br />
                Treasures
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-lg"
              >
                From hand-piped celebration cakes to hand-knotted wall hangings — 
                every piece tells a story crafted by passionate makers.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex items-center gap-4 flex-wrap"
              >
                <Link href="/products">
                  <Button size="lg" className="gap-2">
                    Shop Now <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/products?sort=popular">
                  <Button size="lg" variant="outline">Trending Pieces</Button>
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-6 mt-10 text-sm text-muted-foreground"
              >
                <div className="flex items-center gap-1.5"><span className="text-lg">🚚</span> Free shipping $75+</div>
                <div className="flex items-center gap-1.5"><span className="text-lg">🔄</span> 14-day returns</div>
                <div className="flex items-center gap-1.5"><span className="text-lg">💝</span> Made to order</div>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:grid grid-cols-2 gap-4"
            >
              {[
                'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
                'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400',
                'https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=400',
                'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400',
              ].map((url, i) => (
                <div
                  key={i}
                  className={`rounded-2xl overflow-hidden aspect-square ${i === 1 ? 'mt-8' : i === 3 ? '-mt-8' : ''}`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl text-foreground mb-3">Shop by Category</h2>
            <p className="text-muted-foreground">Explore our curated collections</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {!categories ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />)
            ) : (
              categories.map(cat => (
                <Link key={cat.id} href={`/products?category=${cat.slug}`}>
                  <div className="group relative aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer">
                    <img
                      src={CATEGORY_IMAGES[cat.slug] || ''}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <div className="text-2xl mb-1">{cat.icon}</div>
                      <h3 className="font-serif text-white text-xl font-medium">{cat.name}</h3>
                      <p className="text-white/70 text-xs mt-0.5">{cat.productCount} items</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-serif text-4xl text-foreground mb-2">Featured Pieces</h2>
              <p className="text-muted-foreground">Hand-picked by our team</p>
            </div>
            <Link href="/products" className="hidden md:flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {!featured ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))
            ) : (
              featured.products.map(product => (
                <div key={product.id} className="group">
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-muted mb-3">
                    <Link href={`/products/${product.slug}`}>
                      {product.primaryImage ? (
                        <img
                          src={product.primaryImage}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">🎁</div>
                      )}
                    </Link>
                    {product.isTrending && (
                      <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                        TRENDING
                      </span>
                    )}
                    <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {isAuthenticated && (
                        <button
                          onClick={() => addToWishlist.mutate({ data: { productId: product.id } })}
                          className="w-8 h-8 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow hover:bg-background transition"
                        >
                          <Heart className="w-3.5 h-3.5 text-foreground" />
                        </button>
                      )}
                      <button
                        onClick={() => isAuthenticated
                          ? addToCart.mutate({ data: { productId: product.id, quantity: 1 } })
                          : toast({ title: 'Sign in to shop', variant: 'destructive' })
                        }
                        className="w-8 h-8 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow hover:bg-background transition"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-foreground" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{product.categoryName}</p>
                  <Link href={`/products/${product.slug}`}>
                    <h3 className="font-medium text-foreground text-sm line-clamp-1 hover:text-primary transition">{product.name}</h3>
                  </Link>
                  <div className="flex items-center gap-1.5 my-1">
                    <StarRating rating={product.rating} />
                    <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">${product.price.toFixed(2)}</span>
                    {product.comparePrice && (
                      <span className="text-xs text-muted-foreground line-through">${product.comparePrice.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="text-center mt-10 md:hidden">
            <Link href="/products"><Button variant="outline">View All Products</Button></Link>
          </div>
        </div>
      </section>

      {/* Value Props Banner */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { icon: '✨', title: 'Truly Handmade', desc: 'Every item made with care by skilled artisans' },
              { icon: '🌿', title: 'Ethically Sourced', desc: 'Natural, sustainable materials whenever possible' },
              { icon: '💝', title: 'Made to Order', desc: 'Custom requests welcome — just ask!' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="space-y-2">
                <div className="text-3xl">{icon}</div>
                <h3 className="font-serif text-xl font-medium">{title}</h3>
                <p className="text-primary-foreground/70 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Now */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-serif text-4xl text-foreground mb-2">Trending Now</h2>
              <p className="text-muted-foreground">What everyone's talking about</p>
            </div>
            <Link href="/products?sort=popular" className="hidden md:flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {!trending ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)
            ) : (
              trending.products.map(product => (
                <Link key={product.id} href={`/products/${product.slug}`}>
                  <div className="group relative rounded-xl overflow-hidden bg-muted aspect-[3/4]">
                    {product.primaryImage ? (
                      <img
                        src={product.primaryImage}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">🎁</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="font-medium text-white text-sm line-clamp-1">{product.name}</h3>
                      <p className="text-white/80 font-semibold mt-0.5">${product.price.toFixed(2)}</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 max-w-xl text-center">
          <div className="text-4xl mb-4">💌</div>
          <h2 className="font-serif text-4xl text-foreground mb-3">Stay in the Loop</h2>
          <p className="text-muted-foreground mb-8">
            Join our community for exclusive offers, behind-the-scenes peeks, and new arrivals.
          </p>
          <form
            className="flex flex-col sm:flex-row gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              subscribe.mutate({ data: { email, name: name || undefined } });
            }}
          >
            <Input
              type="text"
              placeholder="Your name (optional)"
              value={name}
              onChange={e => setName(e.target.value)}
              className="sm:w-36 flex-shrink-0"
            />
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="flex-1"
            />
            <Button type="submit" disabled={subscribe.isPending} className="flex-shrink-0">
              {subscribe.isPending ? 'Subscribing…' : 'Subscribe'}
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-4">No spam, ever. Unsubscribe anytime.</p>
        </div>
      </section>
    </Layout>
  );
}
