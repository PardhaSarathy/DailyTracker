/**
 * useStreak Hook
 * 
 * Tracks consecutive days of activity WITHOUT causing anxiety.
 * 
 * Philosophy:
 * - Streaks are informational, not punitive
 * - Missing a day doesn't "break" anything - you just continue from where you are
 * - Focus on consistency over time, not perfect streaks
 * - Rest days don't count against streak (they're intentional)
 */

import { useMemo } from 'react';
import type { DailyLog } from '@/types';

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  lastActiveDate: string | null;
  weeklyConsistency: number; // Days active in last 7
}

export function useStreak(logs: DailyLog[]): StreakInfo {
  return useMemo(() => {
    if (logs.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        totalActiveDays: 0,
        lastActiveDate: null,
        weeklyConsistency: 0,
      };
    }

    // Sort logs by date
    const sortedLogs = [...logs].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Calculate current streak (consecutive days with score > 0, excluding rest days)
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let totalActiveDays = 0;
    let lastActiveDate: string | null = null;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    for (const log of sortedLogs) {
      const hasActivity = log.score > 0 || log.habits.some(h => {
        if (typeof h.value === 'boolean') return h.value;
        if (typeof h.value === 'string') return h.value !== 'skipped' && h.value !== '';
        if (typeof h.value === 'number') return h.value > 0;
        return false;
      });

      if (hasActivity && !log.isRestDay) {
        totalActiveDays++;
        lastActiveDate = log.date;
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else if (log.isRestDay) {
        // Rest days don't break streak but don't count either
        continue;
      } else {
        tempStreak = 0;
      }
    }

    // Check if current streak is still active (logged in today or yesterday)
    if (lastActiveDate === today || lastActiveDate === yesterday) {
      currentStreak = tempStreak;
    } else {
      currentStreak = 0;
    }

    // Calculate weekly consistency (last 7 days)
    const last7Days = sortedLogs.slice(-7);
    const activeDaysInWeek = last7Days.filter(log => {
      const hasActivity = log.score > 0 || log.habits.some(h => {
        if (typeof h.value === 'boolean') return h.value;
        if (typeof h.value === 'string') return h.value !== 'skipped' && h.value !== '';
        if (typeof h.value === 'number') return h.value > 0;
        return false;
      });
      return hasActivity || log.isRestDay;
    }).length;

    return {
      currentStreak,
      longestStreak,
      totalActiveDays,
      lastActiveDate,
      weeklyConsistency: activeDaysInWeek,
    };
  }, [logs]);
}
