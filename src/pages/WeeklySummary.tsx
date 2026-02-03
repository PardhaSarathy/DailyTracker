/**
 * Weekly Summary Page
 * 
 * Analytics view showing weekly performance.
 */

import { useState, useMemo, useCallback } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp, Calendar, Target, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, getWeekStart, addDays, formatShortDate } from '@/lib/utils';
import { formatCategory } from '@/lib/utils';
import { calculateWeeklyStats, generateInsights, type WeeklyStats } from '@/lib/scoring';
import type { DailyLog, HabitTemplate, HabitCategory } from '@/types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

interface WeeklySummaryPageProps {
  logs: DailyLog[];
  habits: HabitTemplate[];
}

const categoryColors: Record<HabitCategory, string> = {
  morning: 'hsl(29 57% 46%)', // Copper
  health: 'hsl(29 57% 46% / 0.8)',
  work: 'hsl(120 40% 98%)', // Light accent
  mental: 'hsl(217.2 32.6% 17.5%)', // Muted
  night: 'hsl(217.2 32.6% 17.5% / 0.8)',
};

export function WeeklySummaryPage({ logs, habits }: WeeklySummaryPageProps) {
  const [weekStart, setWeekStart] = useState(getWeekStart(new Date()));

  // Navigate weeks
  const goToPreviousWeek = useCallback(() => {
    setWeekStart(prev => addDays(prev, -7));
  }, []);

  const goToNextWeek = useCallback(() => {
    setWeekStart(prev => addDays(prev, 7));
  }, []);

  const goToCurrentWeek = useCallback(() => {
    setWeekStart(getWeekStart(new Date()));
  }, []);

  // Calculate weekly stats
  const stats: WeeklyStats = useMemo(() => {
    return calculateWeeklyStats(logs, habits, weekStart);
  }, [logs, habits, weekStart]);

  // Generate insights
  const insights = useMemo(() => {
    return generateInsights(stats);
  }, [stats]);

  // Chart data
  const chartData = useMemo(() => {
    return stats.dailyScores.map(d => ({
      day: new Date(d.date).toLocaleDateString('en-US', { weekday: 'narrow' }),
      score: d.score,
      isRestDay: d.isRestDay,
      fullDate: d.date,
    }));
  }, [stats]);

  const isCurrentWeek = weekStart === getWeekStart(new Date());

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-primary">
                Weekly Summary
              </h1>
              <p className="text-sm text-muted-foreground">
                {formatShortDate(stats.weekStart)} - {formatShortDate(stats.weekEnd)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {!isCurrentWeek && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goToCurrentWeek}
                  className="text-xs text-primary hover:text-primary hover:bg-primary/10"
                >
                  This Week
                </Button>
              )}

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={goToPreviousWeek}
                  className="h-9 w-9 rounded-full hover:bg-secondary"
                >
                  <ChevronLeft className="h-5 w-5 text-muted-foreground" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={goToNextWeek}
                  className="h-9 w-9 rounded-full hover:bg-secondary"
                >
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <SummaryCard
            icon={TrendingUp}
            label="Avg Score"
            value={`${stats.averageScore}`}
            subtext="/100"
            color="bg-primary text-primary-foreground"
          />
          <SummaryCard
            icon={Calendar}
            label="Best Day"
            value={stats.bestDay ? new Date(stats.bestDay.date).toLocaleDateString('en-US', { weekday: 'short' }) : '-'}
            subtext={stats.bestDay ? `${stats.bestDay.score} pts` : 'No data'}
            color="bg-secondary text-primary"
          />
          <SummaryCard
            icon={Target}
            label="Completion"
            value={`${stats.completionRate}%`}
            subtext="habits done"
            color="bg-accent text-accent-foreground"
          />
          <SummaryCard
            icon={Coffee}
            label="Rest Days"
            value={`${stats.restDaysTaken}`}
            subtext="this week"
            color="bg-muted text-muted-foreground"
          />
        </div>

        {/* Daily Scores Chart */}
        <Card className="border-0 shadow-sm bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-base font-medium text-foreground">
              Daily Scores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#666666', fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#666666', fontSize: 12 }}
                      domain={[0, 100]}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.isRestDay ? 'hsl(var(--muted))' : 'hsl(var(--primary))'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                  No data for this week
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="border-0 shadow-sm bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base font-medium text-foreground">
              By Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(Object.entries(stats.categoryBreakdown) as [HabitCategory, number][])
                .filter(([, score]) => score > 0)
                .sort(([, a], [, b]) => b - a)
                .map(([category, score]) => (
                  <div key={category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-foreground">
                        {formatCategory(category)}
                      </span>
                      <span className="text-muted-foreground">{score}%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${score}%`,
                          backgroundColor: categoryColors[category],
                        }}
                      />
                    </div>
                  </div>
                ))}

              {(Object.entries(stats.categoryBreakdown) as [HabitCategory, number][]).every(([, score]) => score === 0) && (
                <p className="text-center text-gray-400 text-sm py-4">
                  Start tracking to see category breakdown
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Insights */}
        {insights.length > 0 && (
          <Card className="border-0 shadow-sm bg-background">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-base font-medium text-foreground">
                Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {insights.map((insight, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-foreground"
                  >
                    <span className="text-primary mt-0.5">•</span>
                    {insight}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </main>
    </div >
  );
}

// ============================================================================
// Summary Card Component
// ============================================================================

interface SummaryCardProps {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  subtext: string;
  color: string;
}

function SummaryCard({ icon: Icon, label, value, subtext, color }: SummaryCardProps) {
  return (
    <Card className="border-0 shadow-sm bg-card overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className="text-xl font-semibold text-foreground mt-0.5">{value}</p>
            <p className="text-[10px] text-muted-foreground">{subtext}</p>
          </div>
          <div className={cn("p-2 rounded-lg", color)}>
            <Icon className="w-4 h-4 text-current" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
