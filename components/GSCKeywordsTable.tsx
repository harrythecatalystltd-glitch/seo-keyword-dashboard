'use client';

import { useState } from 'react';
import { GSCKeyword } from '@/types';
import { ChevronUp, ChevronDown, Search } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  keywords: GSCKeyword[];
  onSelectKeyword: (keyword: string) => void;
  selectedKeyword?: string;
}

type SortKey = keyof GSCKeyword;

function positionBadge(pos: number) {
  if (pos <= 3) return 'text-emerald-400 font-bold';
  if (pos <= 10) return 'text-amber-400';
  return 'text-slate-400';
}

export default function GSCKeywordsTable({ keywords, onSelectKeyword, selectedKeyword }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('impressions');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [search, setSearch] = useState('');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = keywords
    .filter(k => k.query.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = a[sortKey] as number | string;
      const bv = b[sortKey] as number | string;
      const cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronUp className="w-3 h-3 text-slate-600" />;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-emerald-400" /> : <ChevronDown className="w-3 h-3 text-emerald-400" />;
  };

  const th = (label: string, key: SortKey) => (
    <th
      className="table-header py-2 px-3 text-left cursor-pointer hover:text-slate-300 transition-colors select-none"
      onClick={() => toggleSort(key)}
    >
      <div className="flex items-center gap-1">
        {label}
        <SortIcon col={key} />
      </div>
    </th>
  );

  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="section-title mb-0">Top Keywords ({keywords.length})</p>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Filter..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-8 py-1.5 text-sm w-40"
          />
        </div>
      </div>

      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              {th('Keyword', 'query')}
              {th('Clicks', 'clicks')}
              {th('Impr.', 'impressions')}
              {th('CTR', 'ctr')}
              {th('Pos.', 'position')}
            </tr>
          </thead>
          <tbody>
            {filtered.map(k => (
              <tr
                key={k.query}
                onClick={() => onSelectKeyword(k.query)}
                className={clsx(
                  'table-row',
                  selectedKeyword === k.query && 'bg-emerald-500/10'
                )}
              >
                <td className="py-2 px-3 font-medium text-slate-200 max-w-[180px] truncate">
                  {k.query}
                </td>
                <td className="py-2 px-3 text-slate-300">{k.clicks.toLocaleString()}</td>
                <td className="py-2 px-3 text-slate-400">{k.impressions.toLocaleString()}</td>
                <td className="py-2 px-3 text-slate-400">{k.ctr}%</td>
                <td className={clsx('py-2 px-3', positionBadge(k.position))}>{k.position}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-sm text-slate-500">
                  No keywords match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
