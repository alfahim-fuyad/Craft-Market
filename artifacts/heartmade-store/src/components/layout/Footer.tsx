import { Link } from "wouter";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-primary">
              <Logo className="w-6 h-6" />
              <span className="font-serif font-semibold text-lg">HeartMade</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Curated handmade goods from independent artisans. Crafted with love, delivered with care.
            </p>
          </div>
          
          <div>
            <h4 className="font-serif font-medium mb-4 text-foreground">Shop</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products?category=cakes" className="hover:text-foreground transition">Artisan Cakes</Link></li>
              <li><Link href="/products?category=crafts" className="hover:text-foreground transition">Handmade Crafts</Link></li>
              <li><Link href="/products?category=crochet" className="hover:text-foreground transition">Crochet</Link></li>
              <li><Link href="/products?category=artworks" className="hover:text-foreground transition">Artworks</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif font-medium mb-4 text-foreground">About</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground transition">Our Story</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-foreground transition">FAQ</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif font-medium mb-4 text-foreground">Newsletter</h4>
            <p className="text-sm text-muted-foreground mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
              <button type="submit" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
                Subscribe
              </button>
            </form>
          </div>
        </div>
        
        <div className="border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} HeartMade Store. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}