import { useState } from 'react';
import { Link } from 'wouter';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, CheckCircle, Copy } from 'lucide-react';

export function ForgotPassword() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const resetLink = resetToken
    ? `${window.location.origin}/reset-password?token=${resetToken}`
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Error', variant: 'destructive' });
        return;
      }
      setResetToken(data.resetToken);
    } catch {
      toast({ title: 'Network error. Please try again.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const copyLink = () => {
    if (resetLink) {
      navigator.clipboard.writeText(resetLink);
      toast({ title: 'Link copied!' });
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
          <h1 className="font-serif text-3xl text-foreground mb-2">{t('auth.resetPassword')}</h1>
          <p className="text-muted-foreground text-sm">
            {resetToken
              ? 'Your reset link is ready below.'
              : "Enter your email and we'll generate a reset link."}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
          {resetToken ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">Reset link generated successfully!</p>
              </div>
              <div className="bg-muted rounded-lg p-3 space-y-2">
                <p className="text-xs text-muted-foreground">Your password reset link (demo — no email sent):</p>
                <p className="text-xs break-all text-foreground font-mono leading-relaxed">{resetLink}</p>
                <button
                  onClick={copyLink}
                  className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                >
                  <Copy className="w-3 h-3" /> Copy link
                </button>
              </div>
              <Link href={`/reset-password?token=${resetToken}`}>
                <Button className="w-full">Go to Reset Password →</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t('auth.email')}</Label>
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
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Sending…' : t('auth.sendResetLink')}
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
