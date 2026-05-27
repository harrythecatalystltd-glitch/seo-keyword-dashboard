import { DifficultyScore } from '@/types';
import clsx from 'clsx';

interface Props {
  difficulty: DifficultyScore;
}

const config = {
  green: {
    bar: 'bg-emerald-500',
    glow: 'shadow-emerald-500/30',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    label: 'Low',
  },
  orange: {
    bar: 'bg-amber-500',
    glow: 'shadow-amber-500/30',
    text: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
    label: 'Medium',
  },
  red: {
    bar: 'bg-rose-500',
    glow: 'shadow-rose-500/30',
    text: 'text-rose-400',
    bg: 'bg-rose-500/10 border-rose-500/20',
    label: 'High',
  },
};

export default function DifficultyBadge({ difficulty }: Props) {
  const c = config[difficulty.label];

  return (
    <div className={clsx('card border', c.bg, 'flex flex-col gap-4')}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-title">Keyword Difficulty</p>
          <h2 className={clsx('text-4xl font-bold tracking-tight', c.text)}>
            {difficulty.score}
            <span className="text-xl text-slate-500">/100</span>
          </h2>
          <p className={clsx('text-sm font-semibold mt-1', c.text)}>
            {difficulty.verdict}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 min-w-[120px]">
          <div className="flex justify-between w-full text-xs text-slate-500 mb-1">
            <span>Easy</span>
            <span>Hard</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
            <div
              className={clsx('h-full rounded-full transition-all duration-700 shadow-lg', c.bar, c.glow)}
              style={{ width: `${difficulty.score}%` }}
            />
          </div>
          <div className="flex gap-1.5 mt-1">
            <div className="w-3 h-3 rounded-sm bg-emerald-500" />
            <div className="w-3 h-3 rounded-sm bg-amber-500" />
            <div className="w-3 h-3 rounded-sm bg-rose-500" />
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-400 leading-relaxed border-t border-slate-800 pt-4">
        {difficulty.explanation}
      </p>
    </div>
  );
}
