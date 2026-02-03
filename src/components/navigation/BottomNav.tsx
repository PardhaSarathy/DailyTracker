/**
 * Bottom Navigation Component (Mobile)
 * 
 * Fixed bottom tab bar for mobile navigation.
 */

import { cn } from '@/lib/utils';
import { Calendar, List, BarChart3, User, Clock } from 'lucide-react';

type Page = 'daily' | 'habits' | 'analytics' | 'profile' | 'history';

interface BottomNavProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

const navItems: { page: Page; label: string; icon: typeof Calendar }[] = [
  { page: 'daily', label: 'Today', icon: Calendar },
  { page: 'history', label: 'History', icon: Clock },
  { page: 'habits', label: 'Habits', icon: List },
  { page: 'analytics', label: 'Summary', icon: BarChart3 },
  { page: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ currentPage, onPageChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-2 z-50 lg:hidden safe-area-pb">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map(({ page, label, icon: Icon }) => {
          const isActive = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-all duration-200",
                "focus:outline-none",
                isActive
                  ? "text-[#8da48a]"
                  : "text-gray-400 hover:text-gray-600"
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-transform duration-200",
                  isActive && "scale-110"
                )}
              />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
