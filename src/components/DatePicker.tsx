/**
 * Date Picker Component
 * 
 * Calendar view for quick date navigation.
 */

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, toISODate } from '@/lib/utils';
import type { DailyLog } from '@/types';

interface DatePickerProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  logs: DailyLog[];
  isOpen: boolean;
  onClose: () => void;
}

export function DatePicker({ selectedDate, onSelectDate, logs, isOpen, onClose }: DatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday
    
    const days: { date: string; isCurrentMonth: boolean }[] = [];
    
    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const date = new Date(year, month - 1, day);
      days.push({ date: toISODate(date), isCurrentMonth: false });
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      days.push({ date: toISODate(date), isCurrentMonth: true });
    }
    
    // Next month padding to fill 6 rows (42 cells)
    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      days.push({ date: toISODate(date), isCurrentMonth: false });
    }
    
    return days;
  }, [currentMonth]);

  const getLogForDate = (date: string) => logs.find(l => l.date === date);

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  if (!isOpen) return null;

  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50 w-[320px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={goToPreviousMonth}
          className="h-8 w-8 hover:bg-gray-100"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="font-medium text-[#2c2c2c]">
          {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={goToNextMonth}
          className="h-8 w-8 hover:bg-gray-100"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Week days */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs text-gray-400 font-medium py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map(({ date, isCurrentMonth }) => {
          const log = getLogForDate(date);
          const isSelected = date === selectedDate;
          const isToday = date === toISODate(new Date());
          const hasData = !!log;
          const isRestDay = log?.isRestDay;
          const dayNumber = new Date(date).getDate();

          return (
            <button
              key={date}
              onClick={() => {
                onSelectDate(date);
                onClose();
              }}
              className={cn(
                "aspect-square rounded-lg text-sm font-medium transition-all duration-200",
                "flex flex-col items-center justify-center",
                !isCurrentMonth && "text-gray-300",
                isCurrentMonth && "text-[#2c2c2c] hover:bg-gray-50",
                isSelected && "bg-[#8da48a] text-white hover:bg-[#6b8069]",
                isToday && !isSelected && "ring-2 ring-[#8da48a] ring-offset-1",
                hasData && !isSelected && "font-semibold"
              )}
            >
              <span>{dayNumber}</span>
              {hasData && !isSelected && (
                <span className={cn(
                  "w-1 h-1 rounded-full mt-0.5",
                  isRestDay ? "bg-[#7a8faf]" : "bg-[#8da48a]"
                )} />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 pt-3 border-t border-gray-100 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#8da48a]" />
          <span className="text-gray-500">Tracked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#7a8faf]" />
          <span className="text-gray-500">Rest Day</span>
        </div>
      </div>
    </div>
  );
}
