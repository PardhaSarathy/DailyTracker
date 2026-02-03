/**
 * useDailyLog Hook
 * 
 * Manages daily logs - creating, updating, and retrieving daily entries.
 * Handles auto-creation of logs for new days and REST DAY logic.
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { DailyLog, HabitEntry, HabitValue, HabitTemplate } from '@/types';
import * as storage from '@/lib/storage';
import { calculateDailyScore, isRestDay } from '@/lib/scoring';
import { generateId, getToday } from '@/lib/utils';

interface UseDailyLogOptions {
  habits: HabitTemplate[];
}

export function useDailyLog({ habits }: UseDailyLogOptions) {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load logs on mount
  useEffect(() => {
    const loaded = storage.getLogs();
    setLogs(loaded);
    setIsLoaded(true);
  }, []);

  // Get or create a log for a specific date
  const getOrCreateLog = useCallback((date: string): DailyLog => {
    const existing = logs.find(l => l.date === date);
    if (existing) return existing;

    // Create new log with all active habits initialized
    const now = new Date().toISOString();
    const isSaturday = isRestDay(date);
    
    const initialEntries: HabitEntry[] = habits
      .filter(h => h.active)
      .map(h => {
        let defaultValue: HabitValue;
        switch (h.type) {
          case 'binary':
            defaultValue = false;
            break;
          case 'graded':
            defaultValue = 'skipped';
            break;
          case 'numeric':
            defaultValue = 0;
            break;
          case 'text':
            defaultValue = '';
            break;
        }
        return {
          habitId: h.id,
          value: defaultValue,
        };
      });

    const newLog: DailyLog = {
      id: generateId(),
      date,
      isRestDay: isSaturday,
      habits: initialEntries,
      score: 0,
      createdAt: now,
      updatedAt: now,
    };

    // Save to storage
    storage.saveLog(newLog);
    setLogs(prev => [...prev, newLog]);
    
    return newLog;
  }, [logs, habits]);

  // Get log for a specific date (without creating)
  const getLog = useCallback((date: string): DailyLog | undefined => {
    return logs.find(l => l.date === date);
  }, [logs]);

  // Update a habit entry in a log
  const updateHabitEntry = useCallback((
    date: string,
    habitId: string,
    value: HabitValue
  ) => {
    setLogs(prev => {
      const logIndex = prev.findIndex(l => l.date === date);
      if (logIndex === -1) return prev;

      const log = prev[logIndex];
      const entryIndex = log.habits.findIndex(e => e.habitId === habitId);
      
      let updatedHabits: HabitEntry[];
      if (entryIndex === -1) {
        // Add new entry
        updatedHabits = [...log.habits, { habitId, value }];
      } else {
        // Update existing entry
        updatedHabits = log.habits.map((e, i) =>
          i === entryIndex ? { ...e, value } : e
        );
      }

      // Recalculate score
      const updatedLog: DailyLog = {
        ...log,
        habits: updatedHabits,
        score: calculateDailyScore({ ...log, habits: updatedHabits }, habits),
        updatedAt: new Date().toISOString(),
      };

      // Save to storage
      storage.saveLog(updatedLog);

      // Update state
      const newLogs = [...prev];
      newLogs[logIndex] = updatedLog;
      return newLogs;
    });
  }, [habits]);

  // Update journal entry
  const updateJournal = useCallback((date: string, journal: string) => {
    setLogs(prev => {
      const logIndex = prev.findIndex(l => l.date === date);
      if (logIndex === -1) return prev;

      const log = prev[logIndex];
      const updatedLog: DailyLog = {
        ...log,
        journal,
        updatedAt: new Date().toISOString(),
      };

      storage.saveLog(updatedLog);

      const newLogs = [...prev];
      newLogs[logIndex] = updatedLog;
      return newLogs;
    });
  }, []);

  // Get logs for a date range
  const getLogsByDateRange = useCallback((startDate: string, endDate: string) => {
    return logs.filter(l => l.date >= startDate && l.date <= endDate);
  }, [logs]);

  // Get today's log (auto-create if needed)
  const todayLog = useMemo(() => {
    if (!isLoaded) return null;
    return getOrCreateLog(getToday());
  }, [isLoaded, getOrCreateLog]);

  // Calculate score for a specific log
  const calculateScore = useCallback((log: DailyLog): number => {
    return calculateDailyScore(log, habits);
  }, [habits]);

  return {
    logs,
    isLoaded,
    getLog,
    getOrCreateLog,
    updateHabitEntry,
    updateJournal,
    getLogsByDateRange,
    todayLog,
    calculateScore,
  };
}
