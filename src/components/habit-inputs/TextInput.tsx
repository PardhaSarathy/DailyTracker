/**
 * Text Input Component
 * 
 * Expandable textarea for notes and reflections.
 * Auto-resizes based on content.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minRows?: number;
  maxRows?: number;
}

export function TextInput({
  value,
  onChange,
  placeholder = "Add a note...",
  disabled = false,
  minRows = 2,
  maxRows = 6,
}: TextInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    const lineHeight = parseInt(getComputedStyle(textarea).lineHeight) || 20;
    const minHeight = minRows * lineHeight;
    const maxHeight = maxRows * lineHeight;
    const scrollHeight = textarea.scrollHeight;
    
    const newHeight = Math.max(minHeight, Math.min(scrollHeight, maxHeight));
    textarea.style.height = `${newHeight}px`;
  }, [value, minRows, maxRows]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  return (
    <div className={cn(
      "relative rounded-lg transition-all duration-200",
      isFocused && "ring-2 ring-[#8da48a]/20"
    )}>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        rows={minRows}
        className={cn(
          "resize-none overflow-hidden",
          "border-gray-200 focus:border-[#8da48a] focus:ring-0",
          "text-sm text-[#2c2c2c] placeholder:text-gray-400",
          "transition-all duration-200",
          disabled && "opacity-50 cursor-not-allowed bg-gray-50"
        )}
      />
      {value.length > 0 && (
        <div className="absolute bottom-2 right-2 text-xs text-gray-300">
          {value.length} chars
        </div>
      )}
    </div>
  );
}
