/**
 * Default Habits Configuration
 * 
 * These are the initial habits that populate the app on first use.
 * Organized by category and designed to be customizable.
 * 
 * Philosophy:
 * - Start with a reasonable set, not overwhelming
 * - Each habit has a purpose (health, productivity, mental clarity)
 * - Weights reflect importance (10 = critical, 1 = nice-to-have)
 * - Types chosen for appropriate tracking method
 */

import type { HabitTemplate, CreateHabitInput } from '@/types';

export const defaultHabits: CreateHabitInput[] = [
  // ============================================================================
  // MORNING ROUTINE
  // ============================================================================
  {
    name: 'Wake up on time',
    category: 'morning',
    type: 'binary',
    active: true,
    weight: 8,
  },
  {
    name: 'Hydrate (first glass)',
    category: 'morning',
    type: 'binary',
    active: true,
    weight: 6,
  },
  {
    name: 'Morning movement',
    category: 'morning',
    type: 'graded',
    active: true,
    weight: 7,
    minimumVersion: '5 minutes stretching',
  },
  {
    name: 'Mindfulness / Meditation',
    category: 'morning',
    type: 'graded',
    active: true,
    weight: 7,
    minimumVersion: '5 minutes',
  },
  {
    name: 'Plan the day',
    category: 'morning',
    type: 'binary',
    active: true,
    weight: 7,
  },

  // ============================================================================
  // HEALTH / FITNESS
  // ============================================================================
  {
    name: 'Exercise',
    category: 'health',
    type: 'graded',
    active: true,
    weight: 10,
    minimumVersion: '20 minutes light activity',
  },
  {
    name: 'Water intake',
    category: 'health',
    type: 'numeric',
    active: true,
    weight: 7,
    unit: 'glasses',
    target: 8,
  },
  {
    name: 'Healthy meals',
    category: 'health',
    type: 'graded',
    active: true,
    weight: 8,
    minimumVersion: '2/3 meals healthy',
  },
  {
    name: 'Sleep (hours)',
    category: 'health',
    type: 'numeric',
    active: true,
    weight: 9,
    unit: 'hours',
    target: 7.5,
  },
  {
    name: 'Supplements',
    category: 'health',
    type: 'binary',
    active: true,
    weight: 5,
  },

  // ============================================================================
  // WORK / PRODUCTIVITY
  // ============================================================================
  {
    name: 'Deep work session',
    category: 'work',
    type: 'graded',
    active: true,
    weight: 10,
    minimumVersion: '1 focused hour',
  },
  {
    name: 'Priority tasks completed',
    category: 'work',
    type: 'numeric',
    active: true,
    weight: 8,
    unit: 'tasks',
    target: 3,
  },
  {
    name: 'Inbox zero',
    category: 'work',
    type: 'binary',
    active: true,
    weight: 5,
  },
  {
    name: 'Learning / Skill building',
    category: 'work',
    type: 'graded',
    active: true,
    weight: 6,
    minimumVersion: '15 minutes',
  },

  // ============================================================================
  // MENTAL / PERSONAL
  // ============================================================================
  {
    name: 'Reading',
    category: 'mental',
    type: 'graded',
    active: true,
    weight: 6,
    minimumVersion: '10 minutes',
  },
  {
    name: 'Gratitude practice',
    category: 'mental',
    type: 'binary',
    active: true,
    weight: 5,
  },
  {
    name: 'Social connection',
    category: 'mental',
    type: 'graded',
    active: true,
    weight: 6,
    minimumVersion: 'Quick check-in',
  },
  {
    name: 'Creative activity',
    category: 'mental',
    type: 'graded',
    active: true,
    weight: 5,
    minimumVersion: '15 minutes',
  },
  {
    name: 'Mood check-in',
    category: 'mental',
    type: 'text',
    active: true,
    weight: 3,
  },

  // ============================================================================
  // NIGHT ROUTINE
  // ============================================================================
  {
    name: 'Screen curfew',
    category: 'night',
    type: 'graded',
    active: true,
    weight: 7,
    minimumVersion: '30 min before bed',
  },
  {
    name: 'Evening reflection',
    category: 'night',
    type: 'binary',
    active: true,
    weight: 5,
  },
  {
    name: 'Prepare for tomorrow',
    category: 'night',
    type: 'binary',
    active: true,
    weight: 5,
  },
  {
    name: 'Bedtime on target',
    category: 'night',
    type: 'binary',
    active: true,
    weight: 7,
  },
];

/**
 * Generate a new habit template with ID and timestamps
 */
export function createHabitTemplate(input: CreateHabitInput): HabitTemplate {
  const now = new Date().toISOString();
  return {
    ...input,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Generate unique IDs for habits and logs
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get default habits as full templates
 */
export function getDefaultHabitTemplates(): HabitTemplate[] {
  return defaultHabits.map(createHabitTemplate);
}
