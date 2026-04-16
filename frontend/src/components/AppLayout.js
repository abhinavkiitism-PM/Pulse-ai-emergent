import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Moon, Sun, User, LogOut, HelpCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import AppSidebar from './AppSidebar';
import ChatWithContext from './ChatWithContext';
import OnboardingTour, { useTour } from './OnboardingTour';
import VoiceBanner from './VoiceBanner';
import { useAuth } from '@/contexts/AuthContext';
import { MessageCircle as ChatIcon } from 'lucide-react';

function Header({ user, onSignOut, onToggleDark, isDark, onStartTour }) {
  const location = useLocation();
  
  const getTitle = () => {
    const path = location.pathname;
    if (path === '/app') return 'Dashboard';
    if (path.startsWith('/interview-copilot')) return 'Interview Copilot';
    if (path.startsWith('/explore')) return 'Explore';
    if (path.startsWith('/what-next')) return "What's Next";
    if (path.startsWith('/pmf-audit')) return 'PMF Audit';
    if (path.startsWith('/history')) return 'History';
    if (path.startsWith('/connections')) return 'Connections';
    if (path.startsWith('/voice-campaigns')) return 'Voice Campaigns';
    if (path.startsWith('/call-analytics')) return 'Call Analytics';
    return 'Pulse';
  };

  return (
    <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-5 flex-shrink-0 sticky top-0 z-10">
      <h1 className="text-sm font-semibold text-foreground tracking-tight">{getTitle()}</h1>
      <div className="flex items-center gap-0.5">
        <button
          onClick={onStartTour}
          className="h-8 w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all duration-150"
          title="Take a tour"
          data-testid="tour-btn"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
        <button
          onClick={onToggleDark}
          className="h-8 w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all duration-150"
          data-testid="theme-toggle"
          title="Toggle dark mode"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-8 ml-1 flex items-center gap-2 px-2.5 rounded-lg hover:bg-muted/60 transition-all duration-150" data-testid="user-menu">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 border border-primary/20 flex items-center justify-center">
                <User className="h-3 w-3 text-primary" />
              </div>
              <span className="text-xs font-medium hidden sm:block text-foreground">
                {user?.isGuest ? 'Guest' : (user?.name || 'User')}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem disabled className="text-xs">
              {user?.isGuest ? 'Guest Mode' : user?.email}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onStartTour} className="text-sm">
              <HelpCircle className="h-4 w-4 mr-2" />
              Take a Tour
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onSignOut} className="text-destructive text-sm">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default function AppLayout({ chatContext }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const { showTour, startTour, completeTour } = useTour();

  useEffect(() => {
    const saved = localStorage.getItem('pulse_theme');
    if (saved === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('pulse_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('pulse_theme', 'light');
    }
  };

  const handleSignOut = () => {
    signOut();
    navigate('/auth');
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar - desktop */}
      <div className="hidden md:flex flex-shrink-0">
        <AppSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
        />
      </div>

      {/* Sidebar - mobile (overlay) */}
      {mobileOpen && (
        <div className="fixed left-0 top-0 h-full z-40 md:hidden">
          <AppSidebar
            collapsed={false}
            onToggle={() => setMobileOpen(false)}
            onNavClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <VoiceBanner />
        <Header
          user={user}
          onSignOut={handleSignOut}
          onToggleDark={toggleDark}
          isDark={isDark}
          onStartTour={startTour}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Chat FAB */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-20 right-6 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-all z-[9999] hover:scale-105"
        data-testid="chat-fab"
        title="Chat with Pulse AI"
      >
        <ChatIcon className="h-5 w-5" />
      </button>

      {/* Chat Panel */}
      <ChatWithContext
        context={chatContext}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
      />

      {/* Onboarding Tour */}
      {showTour && <OnboardingTour onComplete={completeTour} />}
    </div>
  );
}
