/**
 * Side Navigation Component (Desktop)
 * 
 * Fixed left sidebar for desktop navigation.
 */

import { cn } from '@/lib/utils';
import { Calendar, List, BarChart3, User, LogOut, Clock } from 'lucide-react';

type Page = 'daily' | 'habits' | 'analytics' | 'profile' | 'history';

interface SideNavProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
  onLogout?: () => void;
}

const navItems: { page: Page; label: string; icon: typeof Calendar }[] = [
  { page: 'daily', label: 'Daily Log', icon: Calendar },
  { page: 'history', label: 'History', icon: Clock },
  { page: 'habits', label: 'Habits', icon: List },
  { page: 'analytics', label: 'Weekly Summary', icon: BarChart3 },
  { page: 'profile', label: 'Profile', icon: User },
];

export function SideNav({ currentPage, onPageChange, onLogout }: SideNavProps) {
  return (
    <aside className="hidden lg:flex flex-col w-60 h-screen fixed left-0 top-0 bg-background border-r border-border">
      {/* Logo */}
      <div className="p-5 border-b border-gray-50">
        <h1 className="font-serif text-xl font-semibold text-primary">
          Daily Tracker
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Your personal OS</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ page, label, icon: Icon }) => {
          const isActive = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm",
                "transition-all duration-200",
                "focus:outline-none",
                isActive
                  ? "bg-secondary text-primary font-medium"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-primary-foreground"
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4",
                  isActive && "text-primary"
                )}
              />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      {onLogout && (
        <div className="p-3 border-t border-border">
          <button
            onClick={onLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm",
              "text-muted-foreground hover:bg-secondary/50 hover:text-destructive",
              "transition-all duration-200",
              "focus:outline-none"
            )}
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </aside>
  );
}
