import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, CheckCircle } from 'lucide-react';

export function ResetPassword() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const token = new URLSearchParams(window.location.search).get('token') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Error resetting password', variant: 'destructive' });
        return;
      }
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch {
      toast({ title: 'Network error. Please try again.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary mb-6">
            <Logo className="w-8 h-8" />
            <span className="font-serif text-2xl font-semibold">HeartMade</span>
          </Link>
          <h1 className="font-serif text-3xl text-foreground mb-2">Set New Password</h1>
          <p className="text-muted-foreground text-sm">
            {success ? 'Password updated! Redirecting to login…' : 'Enter and confirm your new password below.'}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
          {success ? (
            <div className="text-center space-y-4 py-4">
              <CheckCircle className="w-14 h-14 text-green-500 mx-auto" />
              <p className="font-medium text-lg">Password updated!</p>
              <p className="text-sm text-muted-foreground">You'll be redirected to login shortly.</p>
              <Link href="/login">
                <Button variant="outline" className="mt-2">Go to Login</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!token && (
                <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3">
                  Invalid or missing reset token. Please request a new reset link.
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="password">{t('auth.newPassword')}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={8}
                  required
                  autoFocus
                  disabled={!token}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm">Confirm New Password</Label>
                <Input
                  id="confirm"
                  type="password"
                  placeholder="Repeat your new password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  minLength={8}
                  required
                  disabled={!token}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading || !token}>
                {isLoading ? 'Updating…' : t('auth.updatePassword')}
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-foreground font-medium hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> {t('auth.backToLogin')}
          </Link>
        </p>
      </div>
    </div>
  );
}
