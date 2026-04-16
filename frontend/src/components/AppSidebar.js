import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  MessageSquare, Search, Lightbulb, Rocket,
  Clock, Plug, LayoutDashboard,
  ChevronLeft, ChevronRight, Phone, BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import PulseLogo from '@/components/PulseLogo';

const NAV_ITEMS = [
  { path: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/interview-copilot', label: 'Interview Copilot', icon: MessageSquare },
  { path: '/explore', label: 'Explore', icon: Search },
  { path: '/what-next', label: "What's Next", icon: Lightbulb },
  { path: '/pmf-audit', label: 'PMF Audit', icon: Rocket },
];

const VOICE_ITEMS = [
  { path: '/voice-campaigns', label: 'Voice Campaigns', icon: Phone },
  { path: '/call-analytics', label: 'Call Analytics', icon: BarChart3 },
];

const BOTTOM_ITEMS = [
  { path: '/history', label: 'History', icon: Clock },
  { path: '/connections', label: 'Connections', icon: Plug },
];

function NavItem({ item, collapsed }) {
  const location = useLocation();
  const isActive = item.exact
    ? location.pathname === item.path
    : location.pathname.startsWith(item.path);

  const content = (
    <NavLink
      to={item.path}
      className={cn(
        'relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 group/nav',
        isActive
          ? 'bg-primary/10 text-primary font-semibold'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
        collapsed && 'justify-center px-2'
      )}
    >
      {/* Active indicator bar */}
      {isActive && !collapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full" />
      )}
      <item.icon className={cn(
        'flex-shrink-0 transition-transform duration-200',
        isActive ? 'h-[17px] w-[17px]' : 'h-[17px] w-[17px]',
        !isActive && 'group-hover/nav:scale-110'
      )} />
      {!collapsed && (
        <span className="truncate">{item.label}</span>
      )}
    </NavLink>
  );

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs">{item.label}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return content;
}

export default function AppSidebar({ collapsed, onToggle, onNavClick }) {
  return (
    <aside
      className={cn(
        'h-full flex flex-col bg-card/95 backdrop-blur-sm border-r border-border sidebar-transition',
        collapsed ? 'w-[60px]' : 'w-[232px]'
      )}
      data-testid="app-sidebar"
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center border-b border-border flex-shrink-0 h-14',
        collapsed ? 'justify-center px-2' : 'px-4 gap-2.5'
      )}>
        <a href="/" title="Go to homepage" className="flex items-center gap-2.5 cursor-pointer group">
          <PulseLogo size="sm" className="flex-shrink-0 transition-opacity group-hover:opacity-75" />
          {!collapsed && (
            <span className="text-[15px] font-bold text-foreground tracking-tight group-hover:text-primary transition-colors">Pulse</span>
          )}
        </a>
      </div>

      {/* Main nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {!collapsed && (
          <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest px-3 pt-2 pb-1.5">Research</p>
        )}
        {NAV_ITEMS.map(item => (
          <div key={item.path} onClick={onNavClick}>
            <NavItem item={item} collapsed={collapsed} />
          </div>
        ))}
      </nav>

      {/* Voice OS section */}
      <div className="p-2 border-t border-border space-y-0.5">
        {!collapsed && (
          <div className="flex items-center gap-1.5 px-3 pt-2 pb-1.5">
            <p className="text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-widest">Voice OS</p>
            <span className="text-[9px] font-bold bg-teal-500/15 text-teal-700 dark:text-teal-400 px-1.5 py-0.5 rounded-full uppercase tracking-wide">New</span>
          </div>
        )}
        {VOICE_ITEMS.map(item => (
          <div key={item.path} onClick={onNavClick}>
            <NavItem item={item} collapsed={collapsed} />
          </div>
        ))}
      </div>

      {/* Bottom nav */}
      <div className="p-2 border-t border-border space-y-0.5">
        {BOTTOM_ITEMS.map(item => (
          <div key={item.path} onClick={onNavClick}>
            <NavItem item={item} collapsed={collapsed} />
          </div>
        ))}
        <button
          onClick={onToggle}
          className={cn(
            'w-full flex items-center mt-1 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all duration-200',
            collapsed ? 'justify-center' : 'justify-end gap-1'
          )}
          data-testid="sidebar-toggle"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <>
              <span>Collapse</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
