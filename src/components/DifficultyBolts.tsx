import { Zap } from 'lucide-react';
import { DifficultyLevel } from '../types/workout';
import { getDifficultyBolts } from '../data/workouts';

interface DifficultyBoltsProps {
  level: DifficultyLevel;
  showLabel?: boolean;
  accent?: 'blue' | 'orange';
}

export function DifficultyBolts({
  level,
  showLabel = false,
  accent = 'blue',
}: DifficultyBoltsProps) {
  const count = getDifficultyBolts(level);
  const activeColor =
    accent === 'orange'
      ? 'text-[#FF6B1A] fill-[#FF6B1A]'
      : 'text-[#1D6BFF] fill-[#1D6BFF]';

  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={`Difficulty: ${level}`}
    >
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3].map((idx) => (
          <Zap
            key={idx}
            className={`w-3.5 h-3.5 ${
              idx <= count
                ? activeColor
                : 'text-slate-300 dark:text-slate-700 fill-slate-300 dark:fill-slate-700'
            }`}
          />
        ))}
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 ml-1">
          {level}
        </span>
      )}
    </span>
  );
}
