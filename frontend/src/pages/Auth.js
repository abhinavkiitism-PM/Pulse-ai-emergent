import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, User, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import PulseLogo from '@/components/PulseLogo';

export default function Auth() {
  const navigate = useNavigate();
  const { signIn, signInAsGuest } = useAuth();
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please fill in all required fields'); return; }
    signIn({ id: `user_${form.email.replace(/[^a-z0-9]/gi, '_')}`, email: form.email, name: form.name || form.email.split('@')[0] });
    navigate('/app');
  };

  const handleGuest = () => { signInAsGuest(); navigate('/app'); };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-[420px] relative bg-gradient-to-br from-[#0c1a1a] via-[#0f2a2a] to-[#0a1515] flex-col p-10 overflow-hidden">
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-teal-500/15 blur-[80px] rounded-full" />
        <div className="absolute bottom-1/4 right-0 w-48 h-48 bg-teal-600/10 blur-[60px] rounded-full" />

        {/* Logo */}
        <div className="relative flex items-center gap-2.5">
          <PulseLogo size="sm" />
          <span className="text-base font-bold text-white">Pulse</span>
        </div>

        {/* Tagline */}
        <div className="relative mt-auto">
          <p className="text-2xl font-bold text-white leading-tight mb-3">
            From feedback to<br />
            <span className="text-teal-400">feature spec</span> in<br />
            under 10 minutes.
          </p>
          <p className="text-sm text-white/50">AI co-pilot for product managers.</p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 mt-6">
            {['Interview Copilot', 'Review Analysis', "What's Next", 'PMF Audit', 'Voice OS'].map(f => (
              <span key={f} className="text-[11px] px-2.5 py-1 rounded-full bg-white/8 border border-white/12 text-white/60">{f}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex flex-col items-center mb-8 lg:hidden">
            <PulseLogo size="lg" className="mb-3" />
            <h1 className="text-xl font-bold">Pulse</h1>
            <p className="text-sm text-muted-foreground mt-0.5">AI co-pilot for product managers</p>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-foreground tracking-tight">
              {mode === 'signin' ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {mode === 'signin' ? 'Sign in to access your sessions' : 'Start for free, no credit card needed'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Full name</label>
                <Input type="text" placeholder="Jane Smith" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="h-10 bg-muted/40 border-border focus:border-primary transition-colors"
                  data-testid="auth-name" />
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Email</label>
              <Input type="email" placeholder="you@company.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required
                className="h-10 bg-muted/40 border-border focus:border-primary transition-colors"
                data-testid="auth-email" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Password</label>
              <div className="relative">
                <Input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required
                  className="h-10 bg-muted/40 border-border focus:border-primary transition-colors pr-10"
                  data-testid="auth-password" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            {error && <p className="text-xs text-destructive" data-testid="auth-error">{error}</p>}
            <button type="submit"
              className="w-full h-10 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm rounded-lg transition-all duration-200 mt-1 shadow-sm hover:shadow-md"
              data-testid="auth-submit">
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <button onClick={handleGuest}
            className="w-full h-10 flex items-center justify-center gap-2 bg-transparent hover:bg-muted/50 border border-border hover:border-primary/30 text-foreground font-medium text-sm rounded-lg transition-all duration-200"
            data-testid="guest-btn">
            <User className="h-4 w-4 text-muted-foreground" />
            Continue as Guest
          </button>

          <p className="text-center text-xs text-muted-foreground mt-5">
            {mode === 'signin' ? (
              <>Don&apos;t have an account?{' '}
                <button onClick={() => setMode('signup')} className="text-primary hover:text-primary/80 font-semibold transition-colors">Sign up</button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => setMode('signin')} className="text-primary hover:text-primary/80 font-semibold transition-colors">Sign in</button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
