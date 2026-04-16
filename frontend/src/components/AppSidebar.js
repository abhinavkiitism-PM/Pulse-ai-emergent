import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Lightbulb,
  Rocket,
  Clock,
  Plug,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const NAV_ITEMS = [
  { path: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/interview-copilot', label: 'Interview Copilot', icon: MessageSquare },
  { path: '/explore', label: 'Explore', icon: Search },
  { path: '/what-next', label: "What's Next", icon: Lightbulb },
  { path: '/pmf-audit', label: 'PMF Audit', icon: Rocket },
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
        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
        'hover:bg-accent hover:text-accent-foreground',
        isActive
          ? 'bg-primary/10 text-primary border border-primary/20'
          : 'text-muted-foreground',
        collapsed && 'justify-center px-2'
      )}
    >
      <item.icon className={cn('flex-shrink-0', isActive ? 'h-[18px] w-[18px]' : 'h-[18px] w-[18px]')} />
      {!collapsed && <span>{item.label}</span>}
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
        'h-full flex flex-col bg-card border-r border-border sidebar-transition',
        collapsed ? 'w-16' : 'w-60'
      )}
      data-testid="app-sidebar"
    >
      {/* Logo */}
      <div className={cn(
        'flex items-center border-b border-border flex-shrink-0',
        collapsed ? 'justify-center h-14 px-2' : 'px-4 h-14 gap-2.5'
      )}>
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <span className="text-base font-bold text-foreground tracking-tight">Pulse</span>
        )}
      </div>

      {/* Main nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => (
          <div key={item.path} onClick={onNavClick}>
            <NavItem item={item} collapsed={collapsed} />
          </div>
        ))}
      </nav>

      {/* Bottom nav */}
      <div className="p-2 border-t border-border space-y-0.5">
        {BOTTOM_ITEMS.map(item => (
          <div key={item.path} onClick={onNavClick}>
            <NavItem item={item} collapsed={collapsed} />
          </div>
        ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className={cn(
            'w-full mt-1 text-muted-foreground hover:text-foreground',
            collapsed ? 'justify-center px-0' : 'justify-end'
          )}
          data-testid="sidebar-toggle"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <span className="text-xs">Collapse</span>
              <ChevronLeft className="h-4 w-4 ml-1" />
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
