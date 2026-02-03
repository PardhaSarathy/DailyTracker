/**
 * Habit Input Component
 * 
 * Universal wrapper that renders the appropriate input based on habit type.
 * This is the main component used in the Daily Log.
 */

import type { HabitTemplate, HabitValue } from '@/types';
import { BinaryInput } from './BinaryInput';
import { GradedInput } from './GradedInput';
import { NumericInput } from './NumericInput';
import { TextInput } from './TextInput';

interface HabitInputProps {
  habit: HabitTemplate;
  value: HabitValue;
  onChange: (value: HabitValue) => void;
  disabled?: boolean;
}

export function HabitInput({
  habit,
  value,
  onChange,
  disabled = false,
}: HabitInputProps) {
  switch (habit.type) {
    case 'binary':
      return (
        <BinaryInput
          checked={value as boolean}
          onChange={onChange}
          disabled={disabled}
        />
      );
    
    case 'graded':
      return (
        <GradedInput
          value={value as 'skipped' | 'light' | 'full'}
          onChange={onChange}
          minimumVersion={habit.minimumVersion}
          disabled={disabled}
        />
      );
    
    case 'numeric':
      return (
        <NumericInput
          value={value as number}
          onChange={onChange}
          unit={habit.unit}
          target={habit.target}
          disabled={disabled}
        />
      );
    
    case 'text':
      return (
        <TextInput
          value={value as string}
          onChange={onChange}
          placeholder={habit.minimumVersion || "Add a note..."}
          disabled={disabled}
        />
      );
    
    default:
      return null;
  }
}
