/**
 * Daily Log Page
 * 
 * The main interface for tracking daily habits.
 */

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Save, Moon, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { HabitInput } from '@/components/habit-inputs';
import { ScoreCircle } from '@/components/score-circle/ScoreCircle';
import { DatePicker } from '@/components/DatePicker';
import { cn, getPreviousDay, getNextDay, getToday, isToday, isFuture } from '@/lib/utils';
import { formatCategory, getShortWeekday } from '@/lib/utils';
import { getRestDayMessage, isRestDay } from '@/lib/scoring';
import type { HabitTemplate, DailyLog, HabitValue, HabitCategory } from '@/types';

interface DailyLogPageProps {
  habits: HabitTemplate[];
  logs: DailyLog[];
  getOrCreateLog: (date: string) => DailyLog;
  updateHabitEntry: (date: string, habitId: string, value: HabitValue) => void;
  updateJournal: (date: string, journal: string) => void;
}

const categories: HabitCategory[] = ['morning', 'health', 'work', 'mental', 'night'];

export function DailyLogPage({
  habits,
  logs,
  getOrCreateLog,
  updateHabitEntry,
  updateJournal,
}: DailyLogPageProps) {
  const [currentDate, setCurrentDate] = useState(getToday());
  const [showSaved, setShowSaved] = useState(false);
  const [localJournal, setLocalJournal] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Get or create log for current date
  const log = useMemo(() => {
    return getOrCreateLog(currentDate);
  }, [currentDate, getOrCreateLog]);

  // Update local journal when log changes
  useEffect(() => {
    setLocalJournal(log.journal || '');
  }, [log.journal]);

  // Close date picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Navigation handlers
  const goToPreviousDay = useCallback(() => {
    setCurrentDate(prev => getPreviousDay(prev));
  }, []);

  const goToNextDay = useCallback(() => {
    if (!isFuture(getNextDay(currentDate))) {
      setCurrentDate(prev => getNextDay(prev));
    }
  }, [currentDate]);

  const goToToday = useCallback(() => {
    setCurrentDate(getToday());
  }, []);

  // Habit value handler with save feedback
  const handleHabitChange = useCallback((habitId: string, value: HabitValue) => {
    updateHabitEntry(currentDate, habitId, value);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 1500);
  }, [currentDate, updateHabitEntry]);

  // Journal handler with debounced save
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (localJournal !== (log.journal || '')) {
        updateJournal(currentDate, localJournal);
        setShowSaved(true);
        setTimeout(() => setShowSaved(false), 1500);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [localJournal, currentDate, log.journal, updateJournal]);

  // Get habits grouped by category
  const habitsByCategory = useMemo(() => {
    const grouped: Record<HabitCategory, HabitTemplate[]> = {
      morning: [],
      health: [],
      work: [],
      mental: [],
      night: [],
    };

    for (const habit of habits) {
      if (habit.active) {
        grouped[habit.category].push(habit);
      }
    }

    return grouped;
  }, [habits]);

  // Get habit entry value
  const getHabitValue = useCallback((habitId: string): HabitValue => {
    const entry = log.habits.find(e => e.habitId === habitId);
    if (entry) return entry.value;

    const habit = habits.find(h => h.id === habitId);
    if (!habit) return false;

    switch (habit.type) {
      case 'binary': return false;
      case 'graded': return 'skipped';
      case 'numeric': return 0;
      case 'text': return '';
    }
  }, [log.habits, habits]);

  const isRest = isRestDay(currentDate);
  const isTodayView = isToday(currentDate);

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Date Navigation */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={goToPreviousDay}
                className="h-9 w-9 rounded-full hover:bg-secondary/50"
              >
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
              </Button>

              <div className="relative" ref={datePickerRef}>
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  className="text-center min-w-[120px] py-1.5 px-3 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center justify-center gap-1">
                    <h2 className="font-serif text-lg font-semibold text-foreground">
                      {getShortWeekday(currentDate)}
                    </h2>
                    <ChevronDown className={cn(
                      "w-4 h-4 text-gray-400 transition-transform",
                      showDatePicker && "rotate-180"
                    )} />
                  </div>
                  <p className="text-xs text-gray-400">
                    {new Date(currentDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </button>

                <DatePicker
                  selectedDate={currentDate}
                  onSelectDate={setCurrentDate}
                  logs={logs}
                  isOpen={showDatePicker}
                  onClose={() => setShowDatePicker(false)}
                />
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={goToNextDay}
                disabled={isFuture(getNextDay(currentDate))}
                className="h-9 w-9 rounded-full hover:bg-gray-100 disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </Button>
            </div>

            {/* Score & Today Button */}
            <div className="flex items-center gap-2">
              {!isTodayView && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goToToday}
                  className="text-xs text-primary hover:text-primary hover:bg-primary/10"
                >
                  Today
                </Button>
              )}

              <ScoreCircle
                score={log.score}
                size={52}
                strokeWidth={4}
                isRestDay={isRest}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* REST DAY Banner */}
        {isRest && (
          <div className="bg-secondary rounded-xl p-4 flex items-start gap-3">
            <Moon className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-foreground">Rest Day</h3>
              <p className="text-sm text-muted-foreground">{getRestDayMessage()}</p>
            </div>
          </div>
        )}

        {/* Category Sections */}
        {categories.map((category) => {
          const categoryHabits = habitsByCategory[category];
          if (categoryHabits.length === 0) return null;

          const completedInCategory = categoryHabits.filter(habit => {
            const entry = log.habits.find(e => e.habitId === habit.id);
            if (!entry) return false;
            if (typeof entry.value === 'boolean') return entry.value;
            if (typeof entry.value === 'string') return entry.value !== 'skipped' && entry.value !== '';
            if (typeof entry.value === 'number') return entry.value > 0;
            return false;
          }).length;
          const categoryProgress = Math.round((completedInCategory / categoryHabits.length) * 100);

          return (
            <Card
              key={category}
              className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200 bg-white"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif text-base font-medium text-foreground">
                    {formatCategory(category)}
                  </CardTitle>
                  <span className="text-xs text-muted-foreground">
                    {completedInCategory}/{categoryHabits.length}
                  </span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${categoryProgress}%` }}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-2">
                {categoryHabits.map((habit) => (
                  <div
                    key={habit.id}
                    className="flex items-start justify-between gap-3 py-1"
                  >
                    <div className="flex-1 min-w-0">
                      <label className="block text-sm font-medium text-foreground">
                        {habit.name}
                      </label>
                      {habit.weight >= 8 && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary text-primary mt-1">
                          High Impact
                        </span>
                      )}
                    </div>
                    <div className="w-36 flex-shrink-0">
                      <HabitInput
                        habit={habit}
                        value={getHabitValue(habit.id)}
                        onChange={(value) => handleHabitChange(habit.id, value)}
                        disabled={isFuture(currentDate)}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}

        {/* Journal Section */}
        <Card className="border-0 shadow-sm bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-base font-medium text-foreground">
              Daily Reflection
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={localJournal}
              onChange={(e) => setLocalJournal(e.target.value)}
              placeholder="How was your day? Any thoughts or observations..."
              disabled={isFuture(currentDate)}
              className="min-h-[100px] resize-none border-border focus:border-primary text-sm bg-background"
            />
          </CardContent>
        </Card>
      </main>

      {/* Saved Indicator */}
      <div
        className={cn(
          "fixed bottom-24 left-1/2 -translate-x-1/2 z-50",
          "flex items-center gap-2 px-4 py-2 rounded-full",
          "bg-foreground text-background text-sm font-medium",
          "transition-all duration-300",
          showSaved
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        <Save className="w-4 h-4" />
        Saved
      </div>
    </div>
  );
}
