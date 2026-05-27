'use client';

import { GSCTrend } from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { X } from 'lucide-react';

interface Props {
  keyword: string;
  data: GSCTrend[];
  onClose: () => void;
}

function formatDate(d: string): string {
  const date = new Date(d);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm shadow-xl">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.name === 'Position' ? p.value : p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export default function PositionTrendChart({ keyword, data, onClose }: Props) {
  const chartData = data.map(d => ({
    ...d,
    label: formatDate(d.date),
  }));

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="section-title mb-0">Position Trend — 90 Days</p>
          <p className="text-sm font-medium text-slate-200 mt-1">"{keyword}"</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!data.length ? (
        <p className="text-sm text-slate-500 py-4">No trend data found for this keyword.</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-slate-800/60 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Best Position</p>
              <p className="text-xl font-bold text-emerald-400">
                {Math.min(...data.map(d => d.position))}
              </p>
            </div>
            <div className="bg-slate-800/60 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Avg Position</p>
              <p className="text-xl font-bold text-slate-200">
                {Math.round(data.reduce((a, d) => a + d.position, 0) / data.length * 10) / 10}
              </p>
            </div>
            <div className="bg-slate-800/60 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Total Clicks</p>
              <p className="text-xl font-bold text-slate-200">
                {data.reduce((a, d) => a + d.clicks, 0).toLocaleString()}
              </p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                reversed
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickLine={false}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="position"
                name="Position"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-600 text-center mt-2">
            Y-axis is reversed — lower position number = higher ranking
          </p>
        </>
      )}
    </div>
  );
}
