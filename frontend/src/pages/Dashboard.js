import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare, Search, Lightbulb, Rocket,
  ArrowRight, TrendingUp, Users, BarChart3, Phone, Sparkles
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import PulseLogo from '@/components/PulseLogo';

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Interview Copilot',
    description: 'Find cohorts, plan scripts, simulate responses, and synthesize insights — all in one workflow.',
    path: '/interview-copilot',
    badge: 'Most Used',
    badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
    gradient: 'from-blue-500/5 to-transparent',
    accentBar: 'bg-blue-500',
  },
  {
    icon: Search,
    title: 'Explore',
    description: 'Analyze app store reviews for sentiment trends and run deep competitive intelligence research.',
    path: '/explore',
    badge: null,
    iconColor: 'text-violet-500',
    iconBg: 'bg-violet-500/10',
    gradient: 'from-violet-500/5 to-transparent',
    accentBar: 'bg-violet-500',
  },
  {
    icon: Lightbulb,
    title: "What's Next",
    description: 'AI-ranked feature prioritization with evidence from your research and auto-generated implementation plans.',
    path: '/what-next',
    badge: 'PRD Ready',
    badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-500/10',
    gradient: 'from-amber-500/5 to-transparent',
    accentBar: 'bg-amber-500',
  },
  {
    icon: Rocket,
    title: 'PMF Audit',
    description: 'Quantify your product-market fit with a 0–100 score across 5 critical dimensions.',
    path: '/pmf-audit',
    badge: null,
    iconColor: 'text-primary',
    iconBg: 'bg-primary/10',
    gradient: 'from-primary/5 to-transparent',
    accentBar: 'bg-primary',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-full bg-background">
      {/* Hero strip */}
      <div className="relative overflow-hidden border-b border-border bg-card">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5 pointer-events-none" />
        <div className="relative px-6 pt-8 pb-7 max-w-5xl mx-auto">
          <div className="flex items-center gap-2.5 mb-3">
            <PulseLogo size="sm" />
            <span className="text-sm text-muted-foreground">
              {greeting()},{' '}
              <span className="font-semibold text-foreground">{user?.isGuest ? 'Guest' : (user?.name || 'there')}</span>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            What would you like to research today?
          </h1>
          <p className="text-muted-foreground text-sm mt-1.5">From feedback to feature spec in under 10 minutes.</p>

          {user?.isGuest && (
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 bg-amber-500/8 border border-amber-500/20 rounded-full text-xs text-amber-700 dark:text-amber-400">
              <Users className="h-3.5 w-3.5 flex-shrink-0" />
              Guest mode — sessions won't be saved.
              <button className="underline font-semibold ml-0.5 hover:text-amber-800 dark:hover:text-amber-300 transition-colors" onClick={() => navigate('/auth')}>Sign in to save your work</button>
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-7 max-w-5xl mx-auto space-y-7">
        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.path}
              onClick={() => navigate(f.path)}
              className="feature-card group"
              data-testid={`feature-card-${f.path.slice(1)}`}
            >
              {/* Gradient wash */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
              {/* Accent top bar */}
              <div className={`absolute top-0 left-6 right-6 h-px ${f.accentBar} opacity-0 group-hover:opacity-30 transition-opacity duration-300`} />

              <div className="relative flex items-start justify-between gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl ${f.iconBg} flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                  <f.icon className={`w-5 h-5 ${f.iconColor}`} />
                </div>
                {f.badge && (
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${f.badgeColor}`}>{f.badge}</span>
                )}
              </div>

              <h3 className="font-semibold text-foreground mb-1.5 transition-colors duration-200 group-hover:text-primary">
                {f.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>

              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary opacity-0 group-hover:opacity-100 translate-x-[-4px] group-hover:translate-x-0 transition-all duration-200">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>
          ))}
        </div>

        {/* Stats + quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: BarChart3, label: 'Analyses run', value: '0', color: 'text-blue-500', iconBg: 'bg-blue-500/10', bar: 'bg-blue-500' },
            { icon: Sparkles, label: 'Insights generated', value: '0', color: 'text-primary', iconBg: 'bg-primary/10', bar: 'bg-primary' },
            { icon: Users, label: 'Sessions saved', value: '0', color: 'text-violet-500', iconBg: 'bg-violet-500/10', bar: 'bg-violet-500' },
          ].map(s => (
            <div key={s.label} className="group relative bg-card border border-border rounded-xl p-5 overflow-hidden hover:border-primary/20 transition-all duration-300">
              <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${s.bar} opacity-0 group-hover:opacity-40 transition-opacity`} />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-1">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg ${s.iconBg} flex items-center justify-center`}>
                  <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Voice OS promo strip */}
        <div
          onClick={() => navigate('/voice-campaigns')}
          className="group relative overflow-hidden bg-gradient-to-r from-teal-500/10 via-teal-500/5 to-transparent border border-teal-500/20 rounded-xl px-5 py-4 cursor-pointer hover:border-teal-500/40 hover:from-teal-500/15 transition-all duration-300"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Voice OS <span className="text-[10px] font-bold bg-teal-500/15 text-teal-700 dark:text-teal-400 border border-teal-500/25 px-1.5 py-0.5 rounded-full ml-1.5 uppercase tracking-wide">New</span></p>
                <p className="text-xs text-muted-foreground mt-0.5">Aria AI calls your leads automatically — launch a campaign in 60 seconds.</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-teal-600 dark:text-teal-400 flex-shrink-0 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
