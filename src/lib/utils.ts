/**
 * General Utility Functions
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes with proper precedence
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date for display
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format short date (e.g., "Mon, Jan 15")
 */
export function formatShortDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format date as YYYY-MM-DD for storage
 */
export function toISODate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Get today's date as YYYY-MM-DD
 */
export function getToday(): string {
  return toISODate(new Date());
}

/**
 * Get start of week (Sunday) for a given date
 */
export function getWeekStart(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  const sunday = new Date(d.setDate(diff));
  return toISODate(sunday);
}

/**
 * Add days to a date
 */
export function addDays(date: string | Date, days: number): string {
  const d = typeof date === 'string' ? new Date(date) : new Date(date);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/**
 * Get previous day
 */
export function getPreviousDay(date: string): string {
  return addDays(date, -1);
}

/**
 * Get next day
 */
export function getNextDay(date: string): string {
  return addDays(date, 1);
}

/**
 * Get array of dates for a week
 */
export function getWeekDates(weekStart: string): string[] {
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(weekStart, i));
  }
  return dates;
}

/**
 * Get weekday name
 */
export function getWeekday(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Get short weekday name
 */
export function getShortWeekday(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Check if date is today
 */
export function isToday(date: string): boolean {
  return date === getToday();
}

/**
 * Check if date is in the future
 */
export function isFuture(date: string): boolean {
  return date > getToday();
}

/**
 * Check if date is in the past
 */
export function isPast(date: string): boolean {
  return date < getToday();
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format category name for display
 */
export function formatCategory(category: string): string {
  const categoryLabels: Record<string, string> = {
    morning: 'Morning Routine',
    health: 'Health & Fitness',
    work: 'Work & Productivity',
    mental: 'Mental & Personal',
    night: 'Night Routine',
  };
  return categoryLabels[category] || capitalize(category);
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}
