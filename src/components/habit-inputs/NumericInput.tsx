/**
 * Numeric Input Component
 * 
 * Number input with +/- buttons for tracking quantities.
 */

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NumericInputProps {
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  target?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export function NumericInput({
  value,
  onChange,
  unit,
  target,
  min = 0,
  max = 9999,
  step = 1,
  disabled = false,
}: NumericInputProps) {
  const [inputValue, setInputValue] = useState(value.toString());

  const handleDecrement = useCallback(() => {
    const newValue = Math.max(min, value - step);
    onChange(newValue);
    setInputValue(newValue.toString());
  }, [value, min, step, onChange]);

  const handleIncrement = useCallback(() => {
    const newValue = Math.min(max, value + step);
    onChange(newValue);
    setInputValue(newValue.toString());
  }, [value, max, step, onChange]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setInputValue(raw);
    
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
    }
  }, [min, max, onChange]);

  const handleBlur = useCallback(() => {
    setInputValue(value.toString());
  }, [value]);

  const progress = target && target > 0 ? Math.min((value / target) * 100, 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="h-8 w-8 rounded-md border-gray-200 hover:bg-gray-50"
        >
          <Minus className="w-3 h-3 text-gray-600" />
        </Button>
        
        <div className="relative flex-1">
          <Input
            type="number"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            className={cn(
              "h-8 text-center text-sm font-medium",
              "border-gray-200 focus:border-[#8da48a]",
              "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            )}
          />
        </div>
        
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleIncrement}
          disabled={disabled || value >= max}
          className="h-8 w-8 rounded-md border-gray-200 hover:bg-gray-50"
        >
          <Plus className="w-3 h-3 text-gray-600" />
        </Button>
      </div>
      
      {target && target > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-400">{unit || 'Progress'}</span>
            <span className={progress >= 100 ? "text-[#8da48a] font-medium" : "text-gray-500"}>
              {value}/{target}
            </span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                progress >= 100 ? "bg-[#8da48a]" : "bg-[#8da48a]/60"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
