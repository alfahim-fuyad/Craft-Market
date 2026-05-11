import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useLogin } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/ui/Logo';
import { useToast } from '@/hooks/use-toast';

export function Login() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { mutate, isPending } = useLogin({
    mutation: {
      onSuccess(data) {
        login(data.token, data.user);
        toast({ title: 'Welcome back!', description: `Logged in as ${data.user.name}` });
        navigate('/');
      },
      onError(err: any) {
        toast({ title: 'Login failed', description: err?.data?.error || 'Invalid email or password', variant: 'destructive' });
      }
    }
  });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary mb-6">
            <Logo className="w-8 h-8" />
            <span className="font-serif text-2xl font-semibold">HeartMade</span>
          </Link>
          <h1 className="font-serif text-3xl text-foreground mb-2">Welcome back</h1>
          <p className="text-muted-foreground text-sm">Sign in to your account to continue</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
          <form onSubmit={(e) => { e.preventDefault(); mutate({ data: { email, password } }); }} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            <p className="mt-1 text-xs opacity-60">Demo: admin@heartmade.store / admin123</p>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Don't have an account?{' '}
          <Link href="/register" className="text-foreground font-medium hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}
