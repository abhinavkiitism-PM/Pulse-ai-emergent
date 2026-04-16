import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, MessageSquare, Search, Lightbulb, Rocket, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FEATURES = [
  { icon: MessageSquare, title: 'Interview Copilot', desc: 'Plan, simulate, and synthesize user interviews end-to-end.' },
  { icon: Search, title: 'Explore Reviews', desc: 'Analyze feedback with sentiment trends and themes.' },
  { icon: Lightbulb, title: "What's Next", desc: 'AI-ranked features with evidence-backed priorities.' },
  { icon: Rocket, title: 'PMF Audit', desc: 'Quantify product-market fit with a 0-100 score.' },
];

const BENEFITS = [
  'From feedback to feature spec in under 10 minutes',
  'AI-powered insights grounded in your actual data',
  'Share results with your team instantly',
  'Works with reviews, interviews, and usage data',
];

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-base font-bold">Pulse</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/auth')} className="text-sm">Sign In</Button>
            <Button size="sm" onClick={() => navigate('/auth')} className="text-sm">Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-3 py-1.5 rounded-full border border-primary/20 mb-6">
          <Zap className="h-3.5 w-3.5" /> AI-powered product research
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight mb-4">
          From feedback to feature spec<br />
          <span className="text-primary">in under 10 minutes</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Pulse transforms raw user feedback into actionable product decisions. Interview planning, review analysis, feature prioritization, and PMF scoring — all powered by Claude AI.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button size="lg" onClick={() => navigate('/auth')} className="text-base" data-testid="hero-get-started">
            Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/auth')} className="text-base">
            Try as Guest
          </Button>
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-center mb-10">Everything a PM needs in one place</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-sm mb-1.5">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-card border-y border-border py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <h2 className="text-2xl font-bold mb-4">Built for modern PMs</h2>
              <ul className="space-y-3">
                {BENEFITS.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <Check className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-6" onClick={() => navigate('/auth')} data-testid="landing-cta">
                Start for free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="bg-muted/50 rounded-2xl p-6 border border-border">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Pulse AI says:</p>
              <p className="text-sm text-foreground leading-relaxed">
                "Based on your 150 reviews and 12 interview responses, the top priority feature is <span className="font-medium text-primary">collaborative sprint planning</span> (5★ impact, medium effort). Here's the PRD and dev tasks to ship it in 2 weeks..."
              </p>
              <div className="flex items-center gap-2 mt-4">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground">Pulse AI • 2 seconds ago</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold mb-3">Ready to move faster?</h2>
        <p className="text-muted-foreground mb-6 text-sm">No credit card required. Start analyzing in minutes.</p>
        <Button size="lg" onClick={() => navigate('/auth')}>
          Start for free <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </section>

      <footer className="border-t border-border py-6">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-primary flex items-center justify-center">
              <Zap className="w-3 h-3 text-primary-foreground" />
            </div>
            <span className="text-xs text-muted-foreground">© 2025 Pulse</span>
          </div>
          <p className="text-xs text-muted-foreground">AI co-pilot for product managers</p>
        </div>
      </footer>
    </div>
  );
}
