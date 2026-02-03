/**
 * Graded Input Component
 * 
 * Three-level toggle for habits with partial completion.
 */

import { cn } from '@/lib/utils';
import type { GradedValue } from '@/types';

interface GradedInputProps {
  value: GradedValue;
  onChange: (value: GradedValue) => void;
  minimumVersion?: string;
  disabled?: boolean;
}

const options: { value: GradedValue; label: string; description: string }[] = [
  { value: 'skipped', label: 'Skipped', description: 'Not today' },
  { value: 'light', label: 'Light', description: 'Partial' },
  { value: 'full', label: 'Full', description: 'Complete' },
];

export function GradedInput({
  value,
  onChange,
  minimumVersion,
  disabled = false,
}: GradedInputProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            disabled={disabled}
            className={cn(
              "flex-1 px-1.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200",
              "border focus:outline-none",
              value === option.value
                ? option.value === 'skipped'
                  ? "bg-gray-100 border-gray-300 text-gray-600"
                  : option.value === 'light'
                  ? "bg-[#e6d5a8] border-[#d4c598] text-[#5c5228]"
                  : "bg-[#8da48a] border-[#8da48a] text-white"
                : "bg-white border-gray-200 text-gray-500 hover:border-gray-300",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            <span className="block leading-tight">{option.label}</span>
          </button>
        ))}
      </div>
      {minimumVersion && (
        <p className="text-[10px] text-gray-400 italic">
          Min: {minimumVersion}
        </p>
      )}
    </div>
  );
}
