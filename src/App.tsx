/**
 * Daily Life Tracker - Main App Component
 * 
 * Architecture:
 * - Single-page app with client-side routing via state
 * - Hooks manage data (habits, logs) with localStorage persistence
 * - Clean separation: UI components, hooks, storage, scoring logic
 * 
 * Philosophy:
 * - Track DAYS, not just habits
 * - Reward consistency, not perfection
 * - Avoid guilt and streak anxiety
 * - Habits are flexible and evolvable
 */

import { useState, useEffect } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { useDailyLog } from '@/hooks/useDailyLog';
import { useAuth } from '@/hooks/useAuth';
import { useStreak } from '@/hooks/useStreak';
import { BottomNav } from '@/components/navigation/BottomNav';
import { SideNav } from '@/components/navigation/SideNav';
import { WelcomeModal } from '@/components/WelcomeModal';
import { DailyLogPage, HabitManagementPage, WeeklySummaryPage, AuthPage, ProfilePage, HistoryPage } from '@/pages';
import { exportData, importData, clearAllData, loadState } from '@/lib/storage';
import { cn } from '@/lib/utils';

type Page = 'daily' | 'habits' | 'analytics' | 'profile' | 'history';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('daily');
  const [isInitialized, setIsInitialized] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  // Auth hook
  const { user, isAuthenticated, isLoading: authLoading, login, logout } = useAuth();

  // Data hooks
  const {
    habits,
    activeHabits,
    isLoaded: habitsLoaded,
    addHabit,
    updateHabit,
    deactivateHabit,
    reactivateHabit,
  } = useHabits();

  const {
    logs,
    isLoaded: logsLoaded,
    getOrCreateLog,
    updateHabitEntry,
    updateJournal,
  } = useDailyLog({ habits: activeHabits });

  // Streak info
  const streakInfo = useStreak(logs);

  // Initialize check
  useEffect(() => {
    if (habitsLoaded && logsLoaded && !authLoading) {
      setIsInitialized(true);

      // Check if first time user
      loadState().then(state => {
        const isFirstTime = !state.logs || state.logs.length === 0;
        if (isFirstTime && isAuthenticated) {
          setShowWelcome(true);
        }
      });
    }
  }, [habitsLoaded, logsLoaded, authLoading, isAuthenticated]);

  // Show loading state
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white text-xl font-serif">D</span>
          </div>
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    const handleLogin = async (email: string, password: string) => {
      return login({ email, password });
    };
    return <AuthPage onLogin={handleLogin} />;
  }

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'daily':
        return (
          <DailyLogPage
            habits={activeHabits}
            logs={logs}
            getOrCreateLog={getOrCreateLog}
            updateHabitEntry={updateHabitEntry}
            updateJournal={updateJournal}
          />
        );

      case 'habits':
        return (
          <HabitManagementPage
            habits={habits}
            onAddHabit={addHabit}
            onUpdateHabit={updateHabit}
            onDeactivateHabit={deactivateHabit}
            onReactivateHabit={reactivateHabit}
          />
        );

      case 'analytics':
        return (
          <WeeklySummaryPage
            logs={logs}
            habits={habits}
          />
        );

      case 'profile':
        return (
          <ProfilePage
            user={user}
            streakInfo={streakInfo}
            onLogout={logout}
            onExportData={exportData}
            onImportData={importData}
            onClearData={clearAllData}
          />
        );

      case 'history':
        return (
          <HistoryPage
            logs={logs}
            onSelectDate={(_date) => {
              // Navigate to daily log for that date
              // We need a way to pass the date to DailyLogPage
              // For now, assume DailyLogPage handles its own date, but ideally we should be able to set it.
              // Given the App structure, we might need to lift 'currentDate' to App or pass it down.
              // However, DailyLogPage has its own local 'currentDate'.
              // Let's rely on caching or a URL param if we had proper routing.
              // Since we don't, we might need to refactor DailyLogPage to accept an initialDate.
              setCurrentPage('daily');
              // Hack: We can't easily set the date in DailyLogPage from here without lifting state.
              // Phase 2 refactor should fix this. For now, History is just for viewing.
            }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Side Navigation */}
      <SideNav
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onLogout={logout}
      />

      {/* Main Content Area */}
      <main className={cn(
        "min-h-screen",
        "lg:ml-64" // Make room for side nav on desktop
      )}>
        {renderPage()}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      {/* Welcome Modal */}
      <WelcomeModal
        isOpen={showWelcome}
        onClose={() => setShowWelcome(false)}
      />
    </div>
  );
}

export default App;
