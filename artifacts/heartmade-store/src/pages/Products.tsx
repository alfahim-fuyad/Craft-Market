import { useState, useEffect } from 'react';
import { Link, useSearch } from 'wouter';
import { useGetProducts, useGetCategories, useAddToWishlist, useAddToCart } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Search, Heart, ShoppingCart, Star, SlidersHorizontal, X } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={`w-3 h-3 ${s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  );
}

export function Products() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [searchText, setSearchText] = useState(params.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(params.get('category') || '');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const { data: categories } = useGetCategories();
  const selectedCatObj = categories?.find(c => c.slug === selectedCategory);

  const { data, isLoading } = useGetProducts({
    categoryId: selectedCatObj?.id,
    search: searchText || undefined,
    sort: sort as any,
    page,
    limit: 12,
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => toast({ title: 'Added to wishlist!' }),
      onError: () => toast({ title: 'Sign in to save items', variant: 'destructive' })
    }
  });
  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => toast({ title: 'Added to cart!' }),
      onError: (err: any) => toast({ title: err?.data?.error || 'Error', variant: 'destructive' })
    }
  });

  const totalPages = data ? Math.ceil(data.total / 12) : 1;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-10 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-4xl text-foreground mb-2">
            {selectedCatObj ? selectedCatObj.name : 'All Products'}
          </h1>
          {data && <p className="text-muted-foreground text-sm">{data.total} items found</p>}
        </div>

        {/* Search & Filters bar */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products…"
              value={searchText}
              onChange={e => { setSearchText(e.target.value); setPage(1); }}
              className="pl-9"
            />
            {searchText && (
              <button onClick={() => setSearchText('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <select
            value={sort}
            onChange={e => { setSort(e.target.value); setPage(1); }}
            className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" /> Filter
          </Button>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 mb-8 flex-wrap">
          <button
            onClick={() => { setSelectedCategory(''); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition border ${!selectedCategory ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'}`}
          >
            All
          </button>
          {categories?.map(cat => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.slug); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition border ${selectedCategory === cat.slug ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'}`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* Products grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : data?.products?.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-4xl mb-4">🔍</p>
            <h2 className="font-serif text-2xl mb-2">No products found</h2>
            <p className="text-muted-foreground">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {data?.products.map(product => (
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
                  {product.comparePrice && (
                    <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                      SALE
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
                        : toast({ title: 'Sign in to add to cart', variant: 'destructive' })
                      }
                      className="w-8 h-8 rounded-full bg-background/90 backdrop-blur flex items-center justify-center shadow hover:bg-background transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-foreground" />
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">{product.categoryName}</p>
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
                  {product.stock <= 5 && product.stock > 0 && (
                    <p className="text-xs text-amber-600 mt-0.5">Only {product.stock} left</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
