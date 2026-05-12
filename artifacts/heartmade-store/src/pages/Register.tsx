import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useRegister } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/ui/Logo';
import { useToast } from '@/hooks/use-toast';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden>
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

export function Register() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { mutate, isPending } = useRegister({
    mutation: {
      onSuccess(data) {
        login(data.token, data.user);
        toast({ title: 'Account created!', description: `Welcome to HeartMade, ${data.user.name}!` });
        navigate('/');
      },
      onError(err: any) {
        toast({ title: 'Registration failed', description: err?.data?.error || 'Something went wrong', variant: 'destructive' });
      },
    },
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary mb-6">
            <Logo className="w-8 h-8" />
            <span className="font-serif text-2xl font-semibold">HeartMade</span>
          </Link>
          <h1 className="font-serif text-3xl text-foreground mb-2">{t('auth.createAccount')}</h1>
          <p className="text-muted-foreground text-sm">{t('auth.joinCommunity')}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
          {/* Google */}
          <button
            type="button"
            onClick={() => toast({ title: 'Google login coming soon!', description: 'Use email & password for now.' })}
            className="w-full flex items-center justify-center gap-3 h-11 border border-border rounded-xl text-sm font-medium hover:bg-muted transition-colors mb-5"
          >
            <GoogleIcon />
            {t('auth.googleLogin')}
          </button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
            <div className="relative flex justify-center">
              <span className="bg-card px-3 text-xs text-muted-foreground">{t('auth.orContinueWith')}</span>
            </div>
          </div>

          <form
            onSubmit={e => { e.preventDefault(); mutate({ data: { name, email, password } }); }}
            className="space-y-5"
          >
            <div className="space-y-1.5">
              <Label htmlFor="name">{t('auth.name')}</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <Button type="submit" className="w-full h-11" disabled={isPending}>
              {isPending ? t('auth.creatingAccount') : t('auth.createAccount')}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {t('auth.hasAccount')}{' '}
          <Link href="/login" className="text-foreground font-medium hover:underline">
            {t('auth.signInLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
