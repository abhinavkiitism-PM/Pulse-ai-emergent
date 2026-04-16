import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Lightbulb,
  Rocket,
  ArrowRight,
  Zap,
  TrendingUp,
  Users,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Interview Copilot',
    description: 'Find cohorts, plan scripts, simulate responses, and synthesize insights — all in one workflow.',
    path: '/interview-copilot',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    badge: 'Most Used',
  },
  {
    icon: Search,
    title: 'Explore',
    description: 'Analyze app store reviews for sentiment trends and run deep competitive intelligence research.',
    path: '/explore',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    badge: null,
  },
  {
    icon: Lightbulb,
    title: "What's Next",
    description: 'AI-ranked feature prioritization with evidence from your research and auto-generated implementation plans.',
    path: '/what-next',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    badge: 'PRD Ready',
  },
  {
    icon: Rocket,
    title: 'PMF Audit',
    description: 'Quantify your product-market fit with a 0-100 score across 5 critical dimensions.',
    path: '/pmf-audit',
    color: 'text-primary',
    bg: 'bg-primary/10',
    badge: null,
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Hero */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            {greeting()}, <span className="text-foreground font-medium">{user?.isGuest ? 'Guest' : (user?.name || 'there')}</span>
          </p>
        </div>
        <h1 className="text-2xl font-bold text-foreground">What would you like to research today?</h1>
        <p className="text-muted-foreground text-sm mt-1">From feedback to feature spec in under 10 minutes.</p>
        {user?.isGuest && (
          <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <Users className="h-3.5 w-3.5 flex-shrink-0" />
            Guest mode — sessions won't be saved. <button className="underline font-medium ml-1" onClick={() => navigate('/auth')}>Sign in to save your work</button>
          </div>
        )}
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FEATURES.map((f) => (
          <Card
            key={f.path}
            className="group cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-200"
            onClick={() => navigate(f.path)}
            data-testid={`feature-card-${f.path.slice(1)}`}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center`}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                {f.badge && (
                  <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full border border-primary/20">
                    {f.badge}
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                {f.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              <div className="mt-4 flex items-center text-xs font-medium text-primary gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stats row */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        {[
          { icon: BarChart3, label: 'Analyses run', value: '0', color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { icon: TrendingUp, label: 'Insights generated', value: '0', color: 'text-primary', bg: 'bg-primary/10' },
          { icon: Users, label: 'Sessions saved', value: '0', color: 'text-purple-500', bg: 'bg-purple-500/10' },
        ].map(s => (
          <div key={s.label} className="flex flex-col items-center p-4 bg-card border border-border rounded-lg">
            <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
