/**
 * Scoring Logic
 * 
 * Philosophy: Reward consistency, not perfection.
 * - Missing one habit does NOT fail the day
 * - Weighted scoring reflects that habits have different importance
 * - REST DAY (Saturday) shows score but doesn't penalize
 * - Partial credit for partial effort (graded habits)
 * 
 * Scoring Formula:
 * score = Σ(habitCompletion × habitWeight) / Σ(habitWeights) × 100
 */

import type { HabitTemplate, DailyLog, HabitEntry, HabitCategory, GradedValue } from '@/types';

// ============================================================================
// COMPLETION CALCULATION
// ============================================================================

/**
 * Calculate completion percentage for a single habit entry
 * Returns 0-1 value representing completion
 */
export function calculateHabitCompletion(
  entry: HabitEntry,
  habit: HabitTemplate
): number {
  switch (habit.type) {
    case 'binary':
      return entry.value === true ? 1 : 0;
    
    case 'graded':
      return calculateGradedCompletion(entry.value as GradedValue);
    
    case 'numeric':
      return calculateNumericCompletion(entry.value as number, habit.target);
    
    case 'text':
      // Text habits get 100% if any content exists (they're for reflection)
      return (entry.value as string)?.trim().length > 0 ? 1 : 0;
    
    default:
      return 0;
  }
}

/**
 * Calculate completion for graded habits
 */
function calculateGradedCompletion(value: GradedValue): number {
  const grades: Record<GradedValue, number> = {
    skipped: 0,
    light: 0.5,
    full: 1,
  };
  return grades[value] ?? 0;
}

/**
 * Calculate completion for numeric habits
 * Capped at 100% (exceeding target doesn't give bonus)
 */
function calculateNumericCompletion(value: number, target?: number): number {
  if (!target || target <= 0) return 0;
  return Math.min(value / target, 1);
}

// ============================================================================
// SCORE CALCULATION
// ============================================================================

/**
 * Calculate daily score from log entries and habits
 * 
 * @param log - The daily log with habit entries
 * @param habits - All habit templates (for weight and type lookup)
 * @returns Score from 0-100
 */
export function calculateDailyScore(
  log: DailyLog,
  habits: HabitTemplate[]
): number {
  if (!log.habits || log.habits.length === 0) {
    return 0;
  }

  let totalWeightedCompletion = 0;
  let totalWeight = 0;

  for (const entry of log.habits) {
    const habit = habits.find(h => h.id === entry.habitId);
    
    // Skip if habit not found or inactive
    if (!habit || !habit.active) continue;

    const completion = calculateHabitCompletion(entry, habit);
    const weight = habit.weight;

    totalWeightedCompletion += completion * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) {
    return 0;
  }

  const score = (totalWeightedCompletion / totalWeight) * 100;
  return Math.round(score);
}

/**
 * Calculate score for a specific category
 */
export function calculateCategoryScore(
  log: DailyLog,
  habits: HabitTemplate[],
  category: HabitCategory
): number {
  const categoryHabits = habits.filter(h => h.category === category && h.active);
  
  if (categoryHabits.length === 0) return 0;

  let totalWeightedCompletion = 0;
  let totalWeight = 0;

  for (const habit of categoryHabits) {
    const entry = log.habits.find(e => e.habitId === habit.id);
    if (!entry) continue;

    const completion = calculateHabitCompletion(entry, habit);
    const weight = habit.weight;

    totalWeightedCompletion += completion * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) return 0;

  return Math.round((totalWeightedCompletion / totalWeight) * 100);
}

// ============================================================================
// REST DAY LOGIC
// ============================================================================

/**
 * Check if a date is Saturday (REST DAY)
 */
export function isRestDay(date: string | Date): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.getDay() === 6; // 6 = Saturday
}

/**
 * Get REST DAY label
 */
export function getRestDayLabel(): string {
  return 'Rest Day';
}

/**
 * Get REST DAY message
 */
export function getRestDayMessage(): string {
  return 'Today is your rest day. Take it easy - no penalties for missing habits.';
}

// ============================================================================
// WEEKLY ANALYTICS
// ============================================================================

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  averageScore: number;
  bestDay: { date: string; score: number } | null;
  worstDay: { date: string; score: number } | null;
  completionRate: number;
  restDaysTaken: number;
  categoryBreakdown: Record<HabitCategory, number>;
  dailyScores: { date: string; score: number; isRestDay: boolean }[];
}

/**
 * Calculate weekly statistics
 */
export function calculateWeeklyStats(
  logs: DailyLog[],
  habits: HabitTemplate[],
  weekStart: string
): WeeklyStats {
  const start = new Date(weekStart);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  
  const weekEnd = end.toISOString().split('T')[0];
  
  // Filter logs for this week
  const weekLogs = logs.filter(l => l.date >= weekStart && l.date <= weekEnd);
  
  // Calculate daily scores
  const dailyScores = weekLogs.map(log => ({
    date: log.date,
    score: log.score,
    isRestDay: log.isRestDay,
  }));
  
  // Find best and worst days (excluding rest days for worst)
  const nonRestDays = dailyScores.filter(d => !d.isRestDay);
  const bestDay = nonRestDays.length > 0
    ? nonRestDays.reduce((best, current) => current.score > best.score ? current : best)
    : null;
  const worstDay = nonRestDays.length > 0
    ? nonRestDays.reduce((worst, current) => current.score < worst.score ? current : worst)
    : null;
  
  // Average score (excluding rest days)
  const averageScore = nonRestDays.length > 0
    ? Math.round(nonRestDays.reduce((sum, d) => sum + d.score, 0) / nonRestDays.length)
    : 0;
  
  // Count rest days
  const restDaysTaken = dailyScores.filter(d => d.isRestDay).length;
  
  // Category breakdown (average across the week)
  const categories: HabitCategory[] = ['morning', 'health', 'work', 'mental', 'night'];
  const categoryBreakdown = {} as Record<HabitCategory, number>;
  
  for (const category of categories) {
    const scores = weekLogs.map(log => calculateCategoryScore(log, habits, category));
    const validScores = scores.filter(s => s > 0);
    categoryBreakdown[category] = validScores.length > 0
      ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
      : 0;
  }
  
  // Overall completion rate (habits completed / total habits tracked)
  let totalHabits = 0;
  let completedHabits = 0;
  
  for (const log of weekLogs) {
    if (log.isRestDay) continue; // Don't count rest days
    
    for (const entry of log.habits) {
      const habit = habits.find(h => h.id === entry.habitId);
      if (!habit || !habit.active) continue;
      
      totalHabits++;
      const completion = calculateHabitCompletion(entry, habit);
      if (completion >= 1) completedHabits++;
    }
  }
  
  const completionRate = totalHabits > 0
    ? Math.round((completedHabits / totalHabits) * 100)
    : 0;
  
  return {
    weekStart,
    weekEnd,
    averageScore,
    bestDay,
    worstDay,
    completionRate,
    restDaysTaken,
    categoryBreakdown,
    dailyScores,
  };
}

// ============================================================================
// INSIGHTS GENERATION
// ============================================================================

/**
 * Generate simple insights from weekly data
 */
export function generateInsights(stats: WeeklyStats): string[] {
  const insights: string[] = [];
  
  // Strength category
  const categories = Object.entries(stats.categoryBreakdown)
    .filter(([, score]) => score > 0)
    .sort(([, a], [, b]) => b - a);
  
  if (categories.length > 0) {
    const [bestCategory, bestScore] = categories[0];
    if (bestScore >= 70) {
      insights.push(`Your ${bestCategory} routine is your strongest area (${bestScore}%). Keep it up!`);
    }
  }
  
  // Improvement area
  if (categories.length > 1) {
    const [worstCategory, worstScore] = categories[categories.length - 1];
    if (worstScore < 50) {
      insights.push(`Your ${worstCategory} habits could use some attention (${worstScore}%).`);
    }
  }
  
  // Consistency
  if (stats.averageScore >= 70) {
    insights.push('Great week! Your consistency is paying off.');
  } else if (stats.averageScore >= 50) {
    insights.push('Solid progress. Small improvements add up over time.');
  }
  
  // Rest days
  if (stats.restDaysTaken === 0) {
    insights.push('You worked hard all week. Consider taking rest days for recovery.');
  }
  
  return insights.length > 0 ? insights : ['Keep tracking to see personalized insights.'];
}
