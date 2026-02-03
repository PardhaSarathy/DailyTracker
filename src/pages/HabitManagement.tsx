/**
 * Habit Management Page
 * 
 * Interface for adding, editing, and organizing habits.
 */

import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { formatCategory } from '@/lib/utils';
import type { HabitTemplate, HabitCategory, HabitType, CreateHabitInput } from '@/types';

interface HabitManagementPageProps {
  habits: HabitTemplate[];
  onAddHabit: (input: CreateHabitInput) => void;
  onUpdateHabit: (id: string, updates: Partial<CreateHabitInput>) => void;
  onDeactivateHabit: (id: string) => void;
  onReactivateHabit: (id: string) => void;
}

const categories: HabitCategory[] = ['morning', 'health', 'work', 'mental', 'night'];
const types: HabitType[] = ['binary', 'graded', 'numeric', 'text'];

const typeLabels: Record<HabitType, string> = {
  binary: 'Checkbox',
  graded: 'Graded',
  numeric: 'Number',
  text: 'Text',
};

export function HabitManagementPage({
  habits,
  onAddHabit,
  onUpdateHabit,
  onDeactivateHabit,
  onReactivateHabit,
}: HabitManagementPageProps) {
  const [editingHabit, setEditingHabit] = useState<HabitTemplate | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<HabitTemplate | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // Group habits by active status
  const { activeHabits, inactiveHabits } = useMemo(() => {
    return {
      activeHabits: habits.filter(h => h.active),
      inactiveHabits: habits.filter(h => !h.active),
    };
  }, [habits]);

  // Group active habits by category
  const habitsByCategory = useMemo(() => {
    const grouped: Record<HabitCategory, HabitTemplate[]> = {
      morning: [],
      health: [],
      work: [],
      mental: [],
      night: [],
    };

    for (const habit of activeHabits) {
      grouped[habit.category].push(habit);
    }

    return grouped;
  }, [activeHabits]);

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-primary">
                Your Habits
              </h1>
              <p className="text-sm text-muted-foreground">
                {activeHabits.length} active habits
              </p>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <Button
                onClick={() => setIsAddDialogOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Habit
              </Button>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="font-serif">Add New Habit</DialogTitle>
                </DialogHeader>
                <HabitForm
                  onSubmit={(input) => {
                    onAddHabit(input);
                    setIsAddDialogOpen(false);
                  }}
                  onCancel={() => setIsAddDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Active Habits by Category */}
        {categories.map((category) => {
          const categoryHabits = habitsByCategory[category];
          if (categoryHabits.length === 0) return null;

          return (
            <Card key={category} className="border-0 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-base font-medium text-foreground">
                  {formatCategory(category)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {categoryHabits.map((habit) => (
                  <div
                    key={habit.id}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg",
                      "bg-secondary/50 hover:bg-secondary transition-colors duration-200"
                    )}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm text-foreground">
                          {habit.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          {typeLabels[habit.type]}
                        </span>
                        {habit.weight >= 8 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#e8f0e7] text-[#6b8069]">
                            High Impact
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span>Weight: {habit.weight}/10</span>
                        {habit.target && (
                          <span>Target: {habit.target} {habit.unit}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingHabit(habit)}
                        className="h-8 w-8 text-gray-400 hover:text-[#8da48a]"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setHabitToDelete(habit)}
                        className="h-8 w-8 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}

        {/* Inactive Habits */}
        {inactiveHabits.length > 0 && (
          <Card className="border-0 shadow-sm bg-muted/20">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-base font-medium text-muted-foreground">
                Inactive Habits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {inactiveHabits.map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-100/50"
                >
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm text-gray-500 line-through">
                      {habit.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onReactivateHabit(habit.id)}
                    className="text-primary hover:text-primary hover:bg-primary/10 text-xs"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" />
                    Restore
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!editingHabit} onOpenChange={() => setEditingHabit(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">Edit Habit</DialogTitle>
          </DialogHeader>
          {editingHabit && (
            <HabitForm
              initialData={editingHabit}
              onSubmit={(input) => {
                onUpdateHabit(editingHabit.id, input);
                setEditingHabit(null);
              }}
              onCancel={() => setEditingHabit(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!habitToDelete} onOpenChange={() => setHabitToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate the habit "{habitToDelete?.name}".
              You can restore it anytime from the "Inactive Habits" section below.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (habitToDelete) {
                  onDeactivateHabit(habitToDelete.id);
                  setHabitToDelete(null);
                }
              }}
              className="bg-destructive hover:bg-destructive/90 focus:ring-destructive"
            >
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ============================================================================
// Habit Form Component
// ============================================================================

interface HabitFormProps {
  initialData?: Partial<HabitTemplate>;
  onSubmit: (input: CreateHabitInput) => void;
  onCancel: () => void;
}

function HabitForm({ initialData, onSubmit, onCancel }: HabitFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [category, setCategory] = useState<HabitCategory>(initialData?.category || 'morning');
  const [type, setType] = useState<HabitType>(initialData?.type || 'binary');
  const [weight, setWeight] = useState(initialData?.weight || 5);
  const [unit, setUnit] = useState(initialData?.unit || '');
  const [target, setTarget] = useState(initialData?.target?.toString() || '');
  const [minimumVersion, setMinimumVersion] = useState(initialData?.minimumVersion || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const input: CreateHabitInput = {
      name: name.trim(),
      category,
      type,
      active: true,
      weight,
    };

    if (unit.trim()) input.unit = unit.trim();
    if (target) input.target = parseFloat(target);
    if (minimumVersion.trim()) input.minimumVersion = minimumVersion.trim();

    onSubmit(input);
  };

  const isValid = name.trim().length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Habit Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Read a book"
          className="border-gray-200 focus:border-[#8da48a] focus:ring-[#8da48a]/20"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as HabitCategory)}>
            <SelectTrigger className="border-gray-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {formatCategory(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={type} onValueChange={(v) => setType(v as HabitType)}>
            <SelectTrigger className="border-gray-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {types.map((t) => (
                <SelectItem key={t} value={t}>
                  {typeLabels[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Importance (Weight: {weight})</Label>
        <Slider
          value={[weight]}
          onValueChange={([v]) => setWeight(v)}
          min={1}
          max={10}
          step={1}
          className="py-2"
        />
        <p className="text-xs text-gray-400">
          Higher weight means more impact on daily score
        </p>
      </div>

      {type === 'numeric' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Input
              id="unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g., glasses"
              className="border-gray-200 focus:border-[#8da48a] focus:ring-[#8da48a]/20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="target">Target</Label>
            <Input
              id="target"
              type="number"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="e.g., 8"
              className="border-gray-200 focus:border-[#8da48a] focus:ring-[#8da48a]/20"
            />
          </div>
        </div>
      )}

      {(type === 'graded' || type === 'text') && (
        <div className="space-y-2">
          <Label htmlFor="minimum">
            {type === 'graded' ? 'Minimum Version' : 'Prompt'}
          </Label>
          <Input
            id="minimum"
            value={minimumVersion}
            onChange={(e) => setMinimumVersion(e.target.value)}
            placeholder={type === 'graded' ? 'e.g., 10 minutes' : 'e.g., How are you feeling?'}
            className="border-gray-200 focus:border-[#8da48a] focus:ring-[#8da48a]/20"
          />
        </div>
      )}

      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 border-gray-200"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!isValid}
          className="flex-1 bg-[#8da48a] hover:bg-[#6b8069] text-white disabled:opacity-50"
        >
          {initialData ? 'Save' : 'Add'}
        </Button>
      </div>
    </form>
  );
}
