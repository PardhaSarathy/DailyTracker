/**
 * Binary Input Component
 * 
 * Simple checkbox for yes/no habits.
 * Satisfying check animation with subtle feedback.
 */

import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

interface BinaryInputProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export function BinaryInput({
  checked,
  onChange,
  label,
  disabled = false,
}: BinaryInputProps) {
  return (
    <div className="flex items-center gap-3">
      <Checkbox
        id={`binary-${label}`}
        checked={checked}
        onCheckedChange={(c) => onChange(c === true)}
        disabled={disabled}
        className={cn(
          "h-5 w-5 rounded border-2 transition-all duration-200",
          "data-[state=checked]:bg-[#8da48a] data-[state=checked]:border-[#8da48a]",
          "data-[state=unchecked]:border-gray-300 data-[state=unchecked]:bg-white",
          "focus-visible:ring-2 focus-visible:ring-[#8da48a] focus-visible:ring-offset-2",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      />
      {label && (
        <label
          htmlFor={`binary-${label}`}
          className={cn(
            "text-sm font-medium transition-colors duration-200",
            checked ? "text-[#2c2c2c]" : "text-gray-500",
            disabled && "opacity-50"
          )}
        >
          {label}
        </label>
      )}
    </div>
  );
}
