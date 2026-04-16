import React, { useState, useEffect } from 'react';
import { X, ArrowRight, MessageSquare, Search, Lightbulb, Rocket, Zap, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const STEPS = [
  {
    icon: Zap,
    iconBg: 'bg-primary/15',
    iconColor: 'text-primary',
    title: 'Welcome to Pulse ⚡',
    description: 'Your AI co-pilot for product research. Go from raw feedback to feature spec in under 10 minutes.',
    highlight: null,
  },
  {
    icon: MessageSquare,
    iconBg: 'bg-blue-500/15',
    iconColor: 'text-blue-500',
    title: 'Interview Copilot',
    description: 'Start with Cohort Finder to identify who to interview. Then plan your script, simulate responses, and synthesize findings — all in one workflow.',
    highlight: 'interview',
  },
  {
    icon: Search,
    iconBg: 'bg-purple-500/15',
    iconColor: 'text-purple-500',
    title: 'Explore & Analyze',
    description: 'Drop in app store reviews or user feedback. Pulse extracts sentiment trends, key themes, and competitive intelligence automatically.',
    highlight: 'explore',
  },
  {
    icon: Lightbulb,
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-500',
    title: "What's Next & PMF Audit",
    description: "Combine all your research to get AI-ranked features with PRD snippets, or run a PMF Audit to score your product-market fit on 5 dimensions.",
    highlight: 'whatnext',
  },
  {
    icon: MessageCircle,
    iconBg: 'bg-primary/15',
    iconColor: 'text-primary',
    title: 'Chat with Context',
    description: 'After any analysis, click the chat bubble to ask follow-up questions. Pulse has full context of your research and will give specific, actionable answers.',
    highlight: 'chat',
  },
];

export default function OnboardingTour({ onComplete }) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setVisible(false);
    localStorage.setItem('pulse_tour_completed', 'true');
    onComplete?.();
  };

  if (!visible) return null;

  const current = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-[10000] flex items-center justify-center p-4" data-testid="onboarding-backdrop">
        {/* Modal */}
        <div
          className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in-95 duration-200"
          data-testid="onboarding-modal"
        >
          {/* Close */}
          <button
            onClick={handleFinish}
            className="absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            data-testid="onboarding-skip"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Progress bar */}
          <div className="w-full bg-muted rounded-full h-1 mb-6">
            <div
              className="h-1 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Icon */}
          <div className={`w-14 h-14 rounded-2xl ${current.iconBg} flex items-center justify-center mb-4`}>
            <current.icon className={`w-7 h-7 ${current.iconColor}`} />
          </div>

          {/* Content */}
          <h2 className="text-lg font-bold text-foreground mb-2">{current.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">{current.description}</p>

          {/* Step indicators */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  className={cn(
                    'rounded-full transition-all duration-200',
                    i === step ? 'w-4 h-2 bg-primary' : 'w-2 h-2 bg-muted hover:bg-primary/50'
                  )}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {step > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setStep(step - 1)} className="text-xs h-8">
                  Back
                </Button>
              )}
              <Button size="sm" onClick={handleNext} className="text-xs h-8 px-4" data-testid="onboarding-next">
                {step === STEPS.length - 1 ? 'Get Started' : 'Next'}
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function useTour() {
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem('pulse_tour_completed');
    if (!completed) {
      // Small delay so the dashboard renders first
      const timer = setTimeout(() => setShowTour(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const startTour = () => {
    localStorage.removeItem('pulse_tour_completed');
    setShowTour(true);
  };

  const completeTour = () => setShowTour(false);

  return { showTour, startTour, completeTour };
}
