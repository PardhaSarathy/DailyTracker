/**
 * History Page
 * 
 * Shows a calendar view of past performance and an overview of habits.
 */

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, toISODate } from '@/lib/utils';
import type { DailyLog } from '@/types';

interface HistoryPageProps {
    logs: DailyLog[];
    onSelectDate: (date: string) => void;
}

export function HistoryPage({ logs, onSelectDate }: HistoryPageProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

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

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="min-h-screen pb-24 lg:pb-8">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
                <div className="max-w-3xl mx-auto px-4 py-4">
                    <h1 className="font-serif text-2xl font-semibold text-primary">
                        History
                    </h1>
                    <p className="text-sm text-gray-400">
                        View your past days and streaks
                    </p>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
                {/* Calendar Card */}
                <Card className="border-0 shadow-sm bg-card">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="font-serif text-lg font-medium text-foreground flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </CardTitle>
                        <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={goToNextMonth}>
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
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
                                const isToday = date === toISODate(new Date());
                                const hasData = !!log;
                                const score = log?.score || 0;
                                const isRestDay = log?.isRestDay;

                                // Determine color based on score
                                let bgClass = "bg-secondary/50";
                                if (hasData) {
                                    if (isRestDay) bgClass = "bg-muted text-muted-foreground";
                                    else if (score >= 80) bgClass = "bg-primary/20 text-primary-foreground"; // High score
                                    else if (score >= 50) bgClass = "bg-secondary text-foreground"; // Medium score
                                    else bgClass = "bg-destructive/20 text-foreground"; // Low score
                                }

                                return (
                                    <button
                                        key={date}
                                        onClick={() => onSelectDate(date)}
                                        className={cn(
                                            "aspect-square rounded-lg flex flex-col items-center justify-center gap-1",
                                            "transition-all duration-200 border border-transparent",
                                            !isCurrentMonth && "opacity-30",
                                            isCurrentMonth && "hover:border-primary",
                                            bgClass,
                                            isToday && "ring-2 ring-primary ring-offset-2"
                                        )}
                                    >
                                        <span className="text-sm font-medium">{new Date(date).getDate()}</span>
                                        {hasData && !isRestDay && (
                                            <span className={cn(
                                                "text-[10px] font-bold",
                                                score >= 80 ? "text-[#6b8069]" : "text-gray-500"
                                            )}>
                                                {score}
                                            </span>
                                        )}
                                        {isRestDay && (
                                            <span className="text-[10px] text-[#7a8faf]">rest</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-border text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded bg-primary/20" /> Good (80+)
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded bg-secondary" /> Okay (50-79)
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded bg-destructive/20" /> Needs Focus
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded bg-muted" /> Rest Day
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
