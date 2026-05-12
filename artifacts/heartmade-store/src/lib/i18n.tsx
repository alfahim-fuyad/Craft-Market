import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type Lang = 'en' | 'bn';

const translations = {
  en: {
    'nav.home': 'Home',
    'nav.shop': 'Shop',
    'nav.ourStory': 'Our Story',
    'nav.contact': 'Contact',
    'nav.search': 'Search products...',
    'nav.login': 'Log In',
    'nav.signup': 'Sign Up',
    'nav.admin': 'Admin',
    'nav.profile': 'Profile',
    'nav.wishlist': 'Wishlist',
    'nav.cart': 'Cart',
    'nav.logout': 'Logout',
    'auth.welcomeBack': 'Welcome back',
    'auth.signIn': 'Sign In',
    'auth.signingIn': 'Signing in…',
    'auth.createAccount': 'Create Account',
    'auth.creatingAccount': 'Creating account…',
    'auth.email': 'Email address',
    'auth.password': 'Password',
    'auth.name': 'Full name',
    'auth.forgotPassword': 'Forgot password?',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',
    'auth.createOne': 'Create one',
    'auth.signInLink': 'Sign in',
    'auth.orContinueWith': 'or continue with',
    'auth.googleLogin': 'Continue with Google',
    'auth.joinCommunity': 'Join our community of artisan lovers',
    'auth.signInContinue': 'Sign in to your account to continue',
    'auth.resetPassword': 'Reset Password',
    'auth.sendResetLink': 'Send Reset Link',
    'auth.backToLogin': 'Back to login',
    'auth.newPassword': 'New Password',
    'auth.updatePassword': 'Update Password',
    'product.addToCart': 'Add to Cart',
    'product.addToWishlist': 'Add to Wishlist',
    'product.inStock': 'In Stock',
    'product.outOfStock': 'Out of Stock',
    'product.reviews': 'Reviews',
    'product.relatedProducts': 'Related Products',
    'products.allProducts': 'All Products',
    'products.searchPlaceholder': 'Search products…',
    'products.noProducts': 'No products found',
    'products.tryDifferent': 'Try a different search or category',
    'products.filter': 'Filter',
    'products.all': 'All',
    'common.previous': 'Previous',
    'common.next': 'Next',
    'common.page': 'Page',
    'common.of': 'of',
    'common.loading': 'Loading…',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'home.shopNow': 'Shop Now',
    'home.trendingPieces': 'Trending Pieces',
    'home.featuredProducts': 'Featured Products',
    'home.trendingSection': 'Trending Now',
    'home.newsletter': 'Join Our Community',
    'home.newsletterDesc': 'Get exclusive offers, new arrivals, and artisan stories delivered to your inbox.',
    'home.subscribe': 'Subscribe',
    'home.emailPlaceholder': 'Your email address',
    'admin.dashboard': 'Admin Dashboard',
    'admin.manageStore': 'Manage your HeartMade store',
    'admin.overview': 'Overview',
    'admin.orders': 'Orders',
    'admin.products': 'Products',
    'admin.users': 'Users',
    'admin.coupons': 'Coupons',
    'sort.newest': 'Newest',
    'sort.popular': 'Most Popular',
    'sort.rating': 'Top Rated',
    'sort.priceAsc': 'Price: Low to High',
    'sort.priceDesc': 'Price: High to Low',
  },
  bn: {
    'nav.home': 'হোম',
    'nav.shop': 'দোকান',
    'nav.ourStory': 'আমাদের গল্প',
    'nav.contact': 'যোগাযোগ',
    'nav.search': 'পণ্য খুঁজুন...',
    'nav.login': 'লগ ইন',
    'nav.signup': 'সাইন আপ',
    'nav.admin': 'অ্যাডমিন',
    'nav.profile': 'প্রোফাইল',
    'nav.wishlist': 'পছন্দের তালিকা',
    'nav.cart': 'কার্ট',
    'nav.logout': 'লগ আউট',
    'auth.welcomeBack': 'আবার স্বাগতম',
    'auth.signIn': 'সাইন ইন',
    'auth.signingIn': 'সাইন ইন হচ্ছে…',
    'auth.createAccount': 'অ্যাকাউন্ট তৈরি করুন',
    'auth.creatingAccount': 'অ্যাকাউন্ট তৈরি হচ্ছে…',
    'auth.email': 'ইমেইল ঠিকানা',
    'auth.password': 'পাসওয়ার্ড',
    'auth.name': 'পুরো নাম',
    'auth.forgotPassword': 'পাসওয়ার্ড ভুলে গেছেন?',
    'auth.noAccount': 'অ্যাকাউন্ট নেই?',
    'auth.hasAccount': 'ইতোমধ্যে অ্যাকাউন্ট আছে?',
    'auth.createOne': 'তৈরি করুন',
    'auth.signInLink': 'সাইন ইন করুন',
    'auth.orContinueWith': 'অথবা দিয়ে চালিয়ে যান',
    'auth.googleLogin': 'Google দিয়ে চালিয়ে যান',
    'auth.joinCommunity': 'আমাদের কারিগর প্রেমীদের সম্প্রদায়ে যোগ দিন',
    'auth.signInContinue': 'চালিয়ে যেতে আপনার অ্যাকাউন্টে সাইন ইন করুন',
    'auth.resetPassword': 'পাসওয়ার্ড রিসেট',
    'auth.sendResetLink': 'রিসেট লিঙ্ক পাঠান',
    'auth.backToLogin': 'লগইনে ফিরুন',
    'auth.newPassword': 'নতুন পাসওয়ার্ড',
    'auth.updatePassword': 'পাসওয়ার্ড আপডেট করুন',
    'product.addToCart': 'কার্টে যোগ করুন',
    'product.addToWishlist': 'পছন্দে যোগ করুন',
    'product.inStock': 'স্টকে আছে',
    'product.outOfStock': 'স্টক নেই',
    'product.reviews': 'পর্যালোচনা',
    'product.relatedProducts': 'সম্পর্কিত পণ্য',
    'products.allProducts': 'সব পণ্য',
    'products.searchPlaceholder': 'পণ্য খুঁজুন…',
    'products.noProducts': 'কোনো পণ্য পাওয়া যায়নি',
    'products.tryDifferent': 'ভিন্ন অনুসন্ধান বা বিভাগ চেষ্টা করুন',
    'products.filter': 'ফিল্টার',
    'products.all': 'সব',
    'common.previous': 'আগে',
    'common.next': 'পরে',
    'common.page': 'পৃষ্ঠা',
    'common.of': 'এর',
    'common.loading': 'লোড হচ্ছে…',
    'common.save': 'সংরক্ষণ',
    'common.cancel': 'বাতিল',
    'common.delete': 'মুছুন',
    'common.edit': 'সম্পাদনা',
    'common.add': 'যোগ করুন',
    'home.shopNow': 'এখনই কিনুন',
    'home.trendingPieces': 'ট্রেন্ডিং পিস',
    'home.featuredProducts': 'বৈশিষ্ট্যযুক্ত পণ্য',
    'home.trendingSection': 'এখন ট্রেন্ডিং',
    'home.newsletter': 'আমাদের কমিউনিটিতে যোগ দিন',
    'home.newsletterDesc': 'এক্সক্লুসিভ অফার, নতুন আগমন, এবং কারিগরের গল্প আপনার ইনবক্সে পান।',
    'home.subscribe': 'সাবস্ক্রাইব',
    'home.emailPlaceholder': 'আপনার ইমেইল ঠিকানা',
    'admin.dashboard': 'অ্যাডমিন ড্যাশবোর্ড',
    'admin.manageStore': 'আপনার HeartMade স্টোর পরিচালনা করুন',
    'admin.overview': 'সংক্ষিপ্ত বিবরণ',
    'admin.orders': 'অর্ডার',
    'admin.products': 'পণ্য',
    'admin.users': 'ব্যবহারকারী',
    'admin.coupons': 'কুপন',
    'sort.newest': 'সর্বশেষ',
    'sort.popular': 'সবচেয়ে জনপ্রিয়',
    'sort.rating': 'শীর্ষ রেটেড',
    'sort.priceAsc': 'দাম: কম থেকে বেশি',
    'sort.priceDesc': 'দাম: বেশি থেকে কম',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem('heartmade_lang');
      return stored === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang);
    try { localStorage.setItem('heartmade_lang', newLang); } catch {}
  }, []);

  const t = useCallback((key: TranslationKey): string => {
    return (translations[lang] as Record<string, string>)[key]
      ?? (translations.en as Record<string, string>)[key]
      ?? key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
