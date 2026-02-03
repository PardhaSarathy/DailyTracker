/**
 * Storage Layer - Hybrid Implementation (Supabase + Local Fallback)
 */

import type { HabitTemplate, DailyLog, AppState, HabitEntry, User } from '@/types';
import { supabase, isConfigured } from './supa';
import { getDefaultHabitTemplates } from '@/data/defaultHabits';

const STORAGE_KEY = 'daily_tracker_data';

// ============================================================================
// HELPER: SESSION & MODE CHECK
// ============================================================================

async function getSession() {
  if (!isConfigured) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session;
  } catch (e) {
    console.error("Supabase session check failed:", e);
    return null;
  }
}

// Local Storage Helpers
function loadLocalState(): AppState {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return { habits: getDefaultHabitTemplates(), logs: [], user: null };
    return JSON.parse(data) as AppState;
  } catch (e) {
    return { habits: getDefaultHabitTemplates(), logs: [], user: null };
  }
}

function saveLocalState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Local save failed:", e);
  }
}

// ============================================================================
// CORE STATE LOAD
// ============================================================================

export async function loadState(): Promise<AppState> {
  // If not configured, strictly local
  if (!isConfigured) {
    return loadLocalState();
  }

  const session = await getSession();

  // If no session, fallback to local
  if (!session) {
    return loadLocalState();
  }

  try {
    // 1. Load Habits from Supabase
    const { data: habitsData, error: habitsError } = await supabase
      .from('habits')
      .select('*')
      .order('created_at', { ascending: true });

    if (habitsError) throw habitsError;

    // 2. Load Logs
    const { data: logsData, error: logsError } = await supabase
      .from('daily_logs')
      .select(`
        *,
        habit_entries (*)
      `)
      .order('date', { ascending: true });

    if (logsError) throw logsError;

    // Transform DB logs to App logs
    const logs: DailyLog[] = logsData.map(dbLog => ({
      id: dbLog.id,
      date: dbLog.date,
      isRestDay: dbLog.is_rest_day,
      journal: dbLog.journal || undefined,
      score: dbLog.score,
      createdAt: dbLog.created_at,
      updatedAt: dbLog.updated_at,
      habits: dbLog.habit_entries.map((entry: any) => ({
        habitId: entry.habit_id,
        value: entry.value_json
      }))
    }));

    // Transform DB habits to App habits
    const habits: HabitTemplate[] = habitsData.map(h => ({
      id: h.id,
      name: h.name,
      category: h.category as any,
      type: h.type as any,
      active: h.active,
      weight: h.weight,
      minimumVersion: h.minimum_version || undefined,
      unit: h.unit || undefined,
      target: h.target || undefined,
      createdAt: h.created_at,
      updatedAt: h.updated_at
    }));

    // If remote is empty, maybe we should seed? 
    // For now, if empty, return defaults + logged in user
    if (habits.length === 0) {
      // Logic to potentially seed defaults could go here
    }

    return {
      habits: habits.length > 0 ? habits : getDefaultHabitTemplates(),
      logs,
      user: {
        id: session.user.id,
        email: session.user.email!,
        createdAt: session.user.created_at
      }
    };

  } catch (error) {
    console.error('Migration/Load Error:', error);
    return loadLocalState(); // Fallback on error
  }
}

// ============================================================================
// OPERATIONS (Hybrid)
// ============================================================================

// HABITS
export async function addHabit(habit: HabitTemplate): Promise<void> {
  const session = await getSession();

  // Always update local for optimistic UI / fallback
  const state = loadLocalState();
  state.habits.push(habit);
  saveLocalState(state);

  if (session) {
    const { error } = await supabase.from('habits').insert({
      id: habit.id,
      user_id: session.user.id,
      name: habit.name,
      category: habit.category,
      type: habit.type,
      active: habit.active,
      weight: habit.weight,
      minimum_version: habit.minimumVersion,
      unit: habit.unit,
      target: habit.target,
      created_at: habit.createdAt,
      updated_at: habit.updatedAt
    });
    if (error) console.error('Supabase Add Habit Error', error);
  }
}

export async function updateHabit(id: string, updates: Partial<HabitTemplate>): Promise<void> {
  const session = await getSession();

  // Local update
  const state = loadLocalState();
  const idx = state.habits.findIndex(h => h.id === id);
  if (idx !== -1) {
    state.habits[idx] = { ...state.habits[idx], ...updates, updatedAt: new Date().toISOString() };
    saveLocalState(state);
  }

  // Remote update
  if (session) {
    const dbUpdates: any = { updated_at: new Date().toISOString() };
    if (updates.name) dbUpdates.name = updates.name;
    if (updates.active !== undefined) dbUpdates.active = updates.active;
    // Add other fields as necessary

    const { error } = await supabase.from('habits').update(dbUpdates).eq('id', id);
    if (error) console.error('Supabase Update Habit Error', error);
  }
}

export async function deactivateHabit(id: string): Promise<void> {
  await updateHabit(id, { active: false });
}

export async function reactivateHabit(id: string): Promise<void> {
  await updateHabit(id, { active: true });
}

// LOGS
export async function saveLog(log: DailyLog): Promise<void> {
  const session = await getSession();

  // Local update
  const state = loadLocalState();
  const idx = state.logs.findIndex(l => l.date === log.date);
  if (idx !== -1) state.logs[idx] = log;
  else state.logs.push(log);
  saveLocalState(state);

  // Remote update
  if (session) {
    const { data: logData, error: logError } = await supabase.from('daily_logs').upsert({
      user_id: session.user.id,
      date: log.date,
      is_rest_day: log.isRestDay,
      journal: log.journal,
      score: log.score,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id, date' })
      .select()
      .single();

    if (logError || !logData) {
      console.error('Supabase Save Log Error', logError);
      return;
    }

    const logId = logData.id;

    // Replace entries
    await supabase.from('habit_entries').delete().eq('daily_log_id', logId);

    const entriesToInsert = log.habits.map(h => ({
      user_id: session.user.id,
      daily_log_id: logId,
      habit_id: h.habitId,
      value_json: h.value as any
    }));

    if (entriesToInsert.length > 0) {
      const { error: entriesError } = await supabase.from('habit_entries').insert(entriesToInsert);
      if (entriesError) console.error('Supabase Save Entries Error', entriesError);
    }
  }
}

// ============================================================================
// COMPATIBILITY EXPORTS (Synchronous access to local state for perf/legacy)
// ============================================================================

export function getHabits(): HabitTemplate[] {
  return loadLocalState().habits;
}

export function getActiveHabits(): HabitTemplate[] {
  return loadLocalState().habits.filter(h => h.active);
}

export function getLogs(): DailyLog[] {
  return loadLocalState().logs;
}

export function getUser(): User | null {
  return loadLocalState().user;
}

export function setUser(user: User): void {
  const state = loadLocalState();
  state.user = user;
  saveLocalState(state);
}

export function clearUser(): void {
  const state = loadLocalState();
  state.user = null;
  saveLocalState(state);
}

export function exportData(): string {
  return JSON.stringify(loadLocalState(), null, 2);
}

export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString) as AppState;
    saveLocalState(data);
    return true;
  } catch (error) {
    console.error('Failed to import data:', error);
    return false;
  }
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
  if (isConfigured) {
    supabase.auth.signOut();
  }
}
