import { Link, useLocation } from 'wouter';
import { Home, ShoppingBag, ShoppingCart, Heart, User } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { useGetCart } from '@workspace/api-client-react';

export function MobileBottomNav() {
  const [location] = useLocation();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { data: cart } = useGetCart({ query: { enabled: isAuthenticated } });
  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const navItems = [
    { href: '/', icon: Home, label: t('nav.home') },
    { href: '/products', icon: ShoppingBag, label: t('nav.shop') },
    { href: '/cart', icon: ShoppingCart, label: t('nav.cart'), badge: cartItemCount },
    { href: '/wishlist', icon: Heart, label: t('nav.wishlist') },
    { href: isAuthenticated ? '/profile' : '/login', icon: User, label: isAuthenticated ? t('nav.profile') : t('nav.login') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t md:hidden safe-area-pb">
      <div className="flex items-stretch h-16">
        {navItems.map(({ href, icon: Icon, label, badge }) => {
          const isActive = location === href || (href !== '/' && location.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-all relative ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div className={`relative p-1.5 rounded-xl transition-colors ${isActive ? 'bg-primary/10' : ''}`}>
                <Icon className={`w-5 h-5 transition-all ${isActive ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
                {badge != null && badge > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </div>
              <span className={`leading-tight ${isActive ? 'font-semibold' : ''}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
