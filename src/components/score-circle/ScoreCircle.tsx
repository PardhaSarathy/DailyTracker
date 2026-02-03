/**
 * Score Circle Component
 * 
 * Circular progress indicator for daily score.
 * Animated on load and value changes.
 * Shows score 0-100 with color coding.
 */

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScoreCircleProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  isRestDay?: boolean;
  className?: string;
}

export function ScoreCircle({
  score,
  size = 80,
  strokeWidth = 6,
  showLabel = true,
  isRestDay = false,
  className,
}: ScoreCircleProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  // Animate score on mount and when it changes
  useEffect(() => {
    const duration = 600;
    const startTime = Date.now();
    const startValue = animatedScore;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (score - startValue) * easeOut);
      
      setAnimatedScore(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = (animatedScore / 100) * circumference;
  
  // Color based on score
  const getColor = () => {
    if (isRestDay) return '#d4e0f0'; // Soft blue for rest day
    if (animatedScore >= 80) return '#8da48a'; // Sage green
    if (animatedScore >= 60) return '#a8c5a5'; // Light sage
    if (animatedScore >= 40) return '#e6d5a8'; // Yellow
    return '#d4a5a5'; // Soft red
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f0f0f0"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          className="transition-all duration-300 ease-out"
        />
      </svg>
      
      {/* Score text */}
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn(
              "text-xl font-semibold transition-colors duration-300",
              isRestDay ? "text-[#7a8faf]" : "text-[#2c2c2c]"
            )}
          >
            {animatedScore}
          </span>
          {isRestDay && (
            <span className="text-[8px] text-[#7a8faf] uppercase tracking-wider">
              Rest
            </span>
          )}
        </div>
      )}
    </div>
  );
}
