/**
 * Core Type Definitions for Daily Life Tracker
 * 
 * Architecture Decision: We use a template-based system where habits are defined
 * as templates and daily logs reference these templates. This allows habits to
 * evolve over time without breaking historical data.
 */

// ============================================================================
// HABIT TYPES
// ============================================================================

/**
 * Habit categories align with daily structure sections
 */
export type HabitCategory = 'morning' | 'health' | 'work' | 'mental' | 'night';

/**
 * Habit input types - each habit supports one input method
 * - binary: Simple checkbox (yes/no)
 * - graded: Three-level completion (skipped/light/full)
 * - numeric: Number input with optional target
 * - text: Short notes or reflection
 */
export type HabitType = 'binary' | 'graded' | 'numeric' | 'text';

/**
 * Graded habit values
 */
export type GradedValue = 'skipped' | 'light' | 'full';

/**
 * The actual value stored for a habit entry
 */
export type HabitValue = boolean | GradedValue | number | string;

/**
 * Habit Template - The master definition of a habit
 * 
 * Key Design Decisions:
 * 1. Templates are separate from daily entries - allows evolution without breaking history
 * 2. 'active' flag allows disabling without deletion (preserves history)
 * 3. 'weight' enables weighted scoring (not all habits are equal)
 * 4. 'minimumVersion' provides guidance for graded habits
 */
export interface HabitTemplate {
  id: string;
  name: string;
  category: HabitCategory;
  type: HabitType;
  active: boolean;
  weight: number; // 1-10, default 5
  minimumVersion?: string; // e.g., "10 minutes" for "Read" habit
  unit?: string; // For numeric type: "glasses", "hours", "calories"
  target?: number; // Target value for numeric habits (for scoring)
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// DAILY LOG TYPES
// ============================================================================

/**
 * A single habit entry within a daily log
 * References the template and stores the day's value
 */
export interface HabitEntry {
  habitId: string;
  value: HabitValue;
}

/**
 * Daily Log - The complete record for a single day
 * 
 * Key Design Decisions:
 * 1. Each day gets its own log with all habit entries
 * 2. 'isRestDay' flag for Saturday rest days (no penalties)
 * 3. 'score' is cached but recalculatable from entries
 * 4. Journal is optional daily reflection
 */
export interface DailyLog {
  id: string;
  date: string; // ISO date YYYY-MM-DD
  isRestDay: boolean;
  journal?: string;
  habits: HabitEntry[];
  score: number; // 0-100, cached for performance
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// USER & AUTH TYPES
// ============================================================================

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// ============================================================================
// ANALYTICS TYPES
// ============================================================================

export interface WeeklySummary {
  weekStart: string; // ISO date
  weekEnd: string; // ISO date
  averageScore: number;
  bestDay: { date: string; score: number } | null;
  completionRate: number; // Overall habit completion %
  restDaysTaken: number;
  categoryBreakdown: Record<HabitCategory, number>; // Average score per category
  dailyScores: { date: string; score: number; isRestDay: boolean }[];
  insights: string[];
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export interface AppState {
  habits: HabitTemplate[];
  logs: DailyLog[];
  user: User | null;
}

/**
 * For creating new habits - omit auto-generated fields
 */
export type CreateHabitInput = Omit<
  HabitTemplate,
  'id' | 'createdAt' | 'updatedAt'
>;

/**
 * For updating habits - all fields optional
 */
export type UpdateHabitInput = Partial<CreateHabitInput>;
