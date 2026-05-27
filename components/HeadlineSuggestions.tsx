'use client';

import { useState } from 'react';
import { HeadlineSuggestion } from '@/types';
import { Copy, Check, Lightbulb, Trophy, Clock, Target } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  headlines: HeadlineSuggestion[];
}

const labelConfig = {
  'Quick Win': {
    badge: 'badge-green',
    icon: Trophy,
    desc: 'Realistic to rank within 3-6 months with quality content',
  },
  'Medium Term': {
    badge: 'badge-orange',
    icon: Clock,
    desc: '6-12 months with good content and some link building',
  },
  'Long Game': {
    badge: 'badge-red',
    icon: Target,
    desc: '12+ months — high effort but high reward if you rank',
  },
};

function HeadlineRow({ suggestion }: { suggestion: HeadlineSuggestion }) {
  const [copied, setCopied] = useState(false);
  const config = labelConfig[suggestion.label];
  const Icon = config.icon;

  const copy = async () => {
    await navigator.clipboard.writeText(suggestion.headline);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="border-t border-slate-800 py-4 first:border-0 first:pt-0">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={config.badge}>
              <Icon className="w-3 h-3" />
              {suggestion.label}
            </span>
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
              {suggestion.angle}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-100 leading-relaxed mb-2">
            {suggestion.headline}
          </p>
          <div className="flex items-start gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-emerald-500/60 flex-none mt-0.5" />
            <p className="text-xs text-slate-500 leading-relaxed">{suggestion.explanation}</p>
          </div>
        </div>
        <button
          onClick={copy}
          className={clsx(
            'flex-none p-2 rounded-lg transition-all',
            copied
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-slate-800 text-slate-500 hover:text-slate-200 hover:bg-slate-700'
          )}
          title="Copy headline"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export default function HeadlineSuggestions({ headlines }: Props) {
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all'
    ? headlines
    : headlines.filter(h => h.label === filter);

  const counts = {
    'Quick Win': headlines.filter(h => h.label === 'Quick Win').length,
    'Medium Term': headlines.filter(h => h.label === 'Medium Term').length,
    'Long Game': headlines.filter(h => h.label === 'Long Game').length,
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <p className="section-title mb-0">
          Headline Suggestions ({headlines.length})
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', 'Quick Win', 'Medium Term', 'Long Game'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                filter === f
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              )}
            >
              {f === 'all' ? `All (${headlines.length})` : `${f} (${counts[f]})`}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg px-4 py-3 mb-4 text-xs text-slate-400 flex gap-6 flex-wrap">
        {Object.entries(labelConfig).map(([label, { icon: Icon, desc }]) => (
          <div key={label} className="flex items-center gap-1.5">
            <Icon className="w-3.5 h-3.5 text-slate-500" />
            <strong className="text-slate-300">{label}:</strong> {desc}
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500 py-4">No headlines match this filter.</p>
      ) : (
        filtered.map((h, i) => <HeadlineRow key={i} suggestion={h} />)
      )}
    </div>
  );
}
