'use client';

import { GA4Overview } from '@/types';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Users, MousePointerClick, Target, TrendingUp, Globe } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  data: GA4Overview;
  days: number;
}

function StatCard({ label, value, icon: Icon, sub, color = 'emerald' }: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  sub?: string;
  color?: 'emerald' | 'blue' | 'violet' | 'amber';
}) {
  const colors = {
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    violet: 'text-violet-400',
    amber: 'text-amber-400',
  };
  return (
    <div className="stat-card">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={clsx('w-4 h-4', colors[color])} />
        <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
      </div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  );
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
          {p.name}: {p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

function formatDate(d: string): string {
  const date = new Date(d);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function sourceLabel(source: string, medium: string): string {
  if (source === '(direct)' && medium === '(none)') return 'Direct';
  if (medium === 'organic') return `${source} Organic`;
  if (medium === 'referral') return `${source} Referral`;
  if (medium === 'email') return 'Email';
  if (medium === 'cpc' || medium === 'paid') return `${source} Paid`;
  return `${source} / ${medium}`;
}

function sourceBadgeClass(medium: string): string {
  if (medium === 'organic') return 'badge-green';
  if (medium === 'referral') return 'badge-blue';
  if (medium === 'email') return 'badge-orange';
  if (medium === 'cpc' || medium === 'paid') return 'badge-red';
  return 'badge-blue';
}

export default function GA4Dashboard({ data, days }: Props) {
  const { totals, trend, topPages, sources } = data;

  const chartData = trend.map(d => ({
    ...d,
    label: formatDate(d.date),
  }));

  const maxSessions = Math.max(...sources.map(s => s.sessions), 1);

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Sessions"
          value={totals.sessions.toLocaleString()}
          icon={MousePointerClick}
          sub={`Last ${days} days`}
          color="emerald"
        />
        <StatCard
          label="Users"
          value={totals.users.toLocaleString()}
          icon={Users}
          sub={`Last ${days} days`}
          color="blue"
        />
        <StatCard
          label="Conversions"
          value={totals.conversions.toLocaleString()}
          icon={Target}
          sub="Key events fired"
          color="violet"
        />
        <StatCard
          label="Conv. Rate"
          value={`${totals.conversionRate}%`}
          icon={TrendingUp}
          sub="Sessions → conversion"
          color="amber"
        />
      </div>

      {/* Trend chart */}
      <div className="card">
        <p className="section-title">Sessions & Conversions — {days} Day Trend</p>
        {!chartData.length ? (
          <p className="text-sm text-slate-500">No trend data available.</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="sessions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="conversions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#94a3b8', paddingTop: '8px' }}
              />
              <Area type="monotone" dataKey="sessions" name="Sessions" stroke="#10b981" strokeWidth={2} fill="url(#sessions)" dot={false} />
              <Area type="monotone" dataKey="conversions" name="Conversions" stroke="#8b5cf6" strokeWidth={2} fill="url(#conversions)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Pages + Sources */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Top pages */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-blue-400" />
            <p className="section-title mb-0">Top Landing Pages</p>
          </div>
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="table-header py-2 px-3 text-left">Page</th>
                  <th className="table-header py-2 px-3 text-left">Sessions</th>
                  <th className="table-header py-2 px-3 text-left">Conv.</th>
                </tr>
              </thead>
              <tbody>
                {topPages.slice(0, 10).map(p => (
                  <tr key={p.page} className="table-row">
                    <td className="py-2 px-3 font-medium text-slate-200 max-w-[200px] truncate">
                      {p.page === '/' ? 'Homepage' : p.page}
                    </td>
                    <td className="py-2 px-3 text-slate-300">{p.sessions.toLocaleString()}</td>
                    <td className="py-2 px-3">
                      {p.conversions > 0 ? (
                        <span className="badge-green">{p.conversions}</span>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {!topPages.length && (
                  <tr><td colSpan={3} className="py-6 text-center text-sm text-slate-500">No page data.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Traffic sources */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-violet-400" />
            <p className="section-title mb-0">Traffic Sources</p>
          </div>
          <div className="space-y-3">
            {sources.slice(0, 10).map((s, i) => {
              const pct = Math.round((s.sessions / maxSessions) * 100);
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={sourceBadgeClass(s.medium)}>
                        {s.medium === '(none)' ? 'direct' : s.medium}
                      </span>
                      <span className="text-sm text-slate-300 truncate">
                        {sourceLabel(s.source, s.medium)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-none ml-2">
                      {s.conversions > 0 && (
                        <span className="text-xs text-violet-400 font-semibold">
                          {s.conversions} conv.
                        </span>
                      )}
                      <span className="text-sm text-slate-300 font-medium w-12 text-right">
                        {s.sessions.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div
                      className="h-full rounded-full bg-emerald-500/60"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {!sources.length && (
              <p className="text-sm text-slate-500">No source data available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
