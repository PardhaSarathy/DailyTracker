/**
 * useHabits Hook
 * 
 * Manages habit templates - CRUD operations with persistence.
 * Follows the template pattern where habits are defined separately from daily entries.
 */

import { useState, useCallback, useEffect } from 'react';
import type { HabitTemplate, CreateHabitInput, HabitCategory, HabitType } from '@/types';
import * as storage from '@/lib/storage';
import { generateId } from '@/lib/utils';

export function useHabits() {
  const [habits, setHabits] = useState<HabitTemplate[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load habits on mount
  useEffect(() => {
    const loaded = storage.getHabits();
    setHabits(loaded);
    setIsLoaded(true);
  }, []);

  // Get active habits only
  const activeHabits = habits.filter(h => h.active);

  // Get habits by category
  const getHabitsByCategory = useCallback((category: HabitCategory) => {
    return activeHabits.filter(h => h.category === category);
  }, [activeHabits]);

  // Get a single habit by ID
  const getHabitById = useCallback((id: string) => {
    return habits.find(h => h.id === id);
  }, [habits]);

  // Add a new habit
  const addHabit = useCallback((input: CreateHabitInput) => {
    const now = new Date().toISOString();
    const newHabit: HabitTemplate = {
      ...input,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    
    storage.addHabit(newHabit);
    setHabits(prev => [...prev, newHabit]);
    return newHabit;
  }, []);

  // Update an existing habit
  const updateHabit = useCallback((id: string, updates: Partial<CreateHabitInput>) => {
    storage.updateHabit(id, updates);
    setHabits(prev =>
      prev.map(h =>
        h.id === id
          ? { ...h, ...updates, updatedAt: new Date().toISOString() }
          : h
      )
    );
  }, []);

  // Deactivate (soft delete) a habit
  const deactivateHabit = useCallback((id: string) => {
    storage.deactivateHabit(id);
    setHabits(prev =>
      prev.map(h =>
        h.id === id ? { ...h, active: false, updatedAt: new Date().toISOString() } : h
      )
    );
  }, []);

  // Reactivate a previously deactivated habit
  const reactivateHabit = useCallback((id: string) => {
    storage.reactivateHabit(id);
    setHabits(prev =>
      prev.map(h =>
        h.id === id ? { ...h, active: true, updatedAt: new Date().toISOString() } : h
      )
    );
  }, []);

  // Create a new habit with defaults
  const createHabit = useCallback((
    name: string,
    category: HabitCategory,
    type: HabitType,
    options: Partial<CreateHabitInput> = {}
  ) => {
    return addHabit({
      name,
      category,
      type,
      active: true,
      weight: 5,
      ...options,
    });
  }, [addHabit]);

  return {
    habits,
    activeHabits,
    isLoaded,
    getHabitsByCategory,
    getHabitById,
    addHabit,
    updateHabit,
    deactivateHabit,
    reactivateHabit,
    createHabit,
  };
}
