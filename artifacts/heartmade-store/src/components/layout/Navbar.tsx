import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from 'next-themes';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/button';
import {
  ShoppingCart, Heart, User as UserIcon, Menu, X,
  Search, Moon, Sun, Globe, LogOut, LayoutDashboard,
} from 'lucide-react';
import { useGetCart } from '@workspace/api-client-react';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [location, navigate] = useLocation();
  const { data: cart } = useGetCart({ query: { enabled: isAuthenticated } });

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      (navigate as (path: string) => void)(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { href: '/products', label: t('nav.shop') },
    { href: '/about', label: t('nav.ourStory') },
    { href: '/contact', label: t('nav.contact') },
  ];

  const isActive = (href: string) =>
    location === href || (href !== '/' && location.startsWith(href));

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-2">
          {/* Left: Logo + desktop nav */}
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity flex-shrink-0">
              <Logo className="w-8 h-8" />
              <span className="font-serif font-semibold text-xl tracking-tight hidden sm:inline-block">HeartMade</span>
            </Link>
            <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition-colors hover:text-foreground ${isActive(link.href) ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: actions */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            {/* Search */}
            <Button
              variant="ghost" size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setSearchOpen(s => !s)}
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </Button>

            {/* Language switcher */}
            <Button
              variant="ghost" size="sm"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="text-muted-foreground hover:text-foreground px-2 h-9 gap-1 text-xs font-semibold"
            >
              <Globe className="w-4 h-4" />
              <span className="hidden xs:inline">{lang === 'en' ? 'বাং' : 'EN'}</span>
            </Button>

            {/* Dark mode */}
            <Button
              variant="ghost" size="icon"
              className="text-muted-foreground hover:text-foreground hidden sm:flex"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            {/* Auth: cart + wishlist + profile (desktop) */}
            {isAuthenticated ? (
              <>
                <Link href="/wishlist" className="hidden md:inline-flex">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <Heart className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/cart">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground relative">
                    <ShoppingCart className="w-5 h-5" />
                    {cartItemCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {cartItemCount > 9 ? '9+' : cartItemCount}
                      </span>
                    )}
                  </Button>
                </Link>
                <Link href="/profile" className="hidden md:inline-flex">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <UserIcon className="w-5 h-5" />
                  </Button>
                </Link>
                {user?.role === 'admin' && (
                  <Link href="/admin" className="hidden lg:inline-flex">
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      <LayoutDashboard className="w-3.5 h-3.5 mr-1" />
                      {t('nav.admin')}
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link href="/login">
                  <Button variant="ghost" size="sm">{t('nav.login')}</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">{t('nav.signup')}</Button>
                </Link>
              </div>
            )}

            {/* Hamburger (mobile) */}
            <Button
              variant="ghost" size="icon"
              className="md:hidden text-muted-foreground hover:text-foreground ml-0.5"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Expandable search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t"
            >
              <form onSubmit={handleSearch} className="container mx-auto px-4 py-3 flex items-center gap-3">
                <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder={t('nav.search')}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button type="button" onClick={() => setSearchOpen(false)} className="text-muted-foreground hover:text-foreground ml-1">
                  <X className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-72 bg-background border-l shadow-2xl flex flex-col md:hidden"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-5 h-16 border-b flex-shrink-0">
                <Link href="/" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                  <Logo className="w-7 h-7" />
                  <span className="font-serif font-semibold text-lg">HeartMade</span>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setMenuOpen(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Nav links */}
              <nav className="flex-1 px-4 py-4 overflow-y-auto space-y-1">
                {navLinks.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive(link.href)
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="my-3 border-t" />

                {isAuthenticated ? (
                  <>
                    <Link href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
                      <UserIcon className="w-4 h-4 text-muted-foreground" /> {t('nav.profile')}
                    </Link>
                    <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
                      <Heart className="w-4 h-4 text-muted-foreground" /> {t('nav.wishlist')}
                    </Link>
                    <Link href="/cart" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
                      <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                      {t('nav.cart')}
                      {cartItemCount > 0 && (
                        <span className="ml-auto text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-bold">
                          {cartItemCount}
                        </span>
                      )}
                    </Link>
                    <Link href="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
                      <span className="w-4 h-4 text-muted-foreground flex items-center justify-center text-xs">📦</span>
                      My Orders
                    </Link>
                    {user?.role === 'admin' && (
                      <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
                        <LayoutDashboard className="w-4 h-4 text-muted-foreground" /> {t('nav.admin')}
                      </Link>
                    )}
                    <div className="my-3 border-t" />
                    <button
                      onClick={() => { logout(); setMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> {t('nav.logout')}
                    </button>
                  </>
                ) : (
                  <div className="space-y-2 px-1 pt-1">
                    <Link href="/login" onClick={() => setMenuOpen(false)}>
                      <Button variant="outline" className="w-full">{t('nav.login')}</Button>
                    </Link>
                    <Link href="/register" onClick={() => setMenuOpen(false)}>
                      <Button className="w-full">{t('nav.signup')}</Button>
                    </Link>
                  </div>
                )}
              </nav>

              {/* Bottom bar: language + theme */}
              <div className="px-5 py-4 border-t flex items-center justify-between flex-shrink-0">
                <button
                  onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  {lang === 'en' ? 'বাংলা' : 'English'}
                </button>
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
