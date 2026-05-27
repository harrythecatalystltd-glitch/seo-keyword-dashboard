'use client';

import { useState, useEffect, useCallback } from 'react';
import { GSCKeyword, GSCPage, GSCTrend } from '@/types';
import GSCKeywordsTable from '@/components/GSCKeywordsTable';
import GSCPagesTable from '@/components/GSCPagesTable';
import QuickWinsTable from '@/components/QuickWinsTable';
import PositionTrendChart from '@/components/PositionTrendChart';
import LoadingSpinner from '@/components/LoadingSpinner';
import { AlertCircle, MousePointerClick, Eye, Percent, Hash, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

interface GSCData {
  keywords: GSCKeyword[];
  quickWins: GSCKeyword[];
  totals: { clicks: number; impressions: number; avgCtr: number; avgPosition: number };
}

const DATE_OPTIONS = [
  { label: '7 days', value: '7' },
  { label: '28 days', value: '28' },
  { label: '90 days', value: '90' },
];

const DEVICE_OPTIONS = [
  { label: 'All devices', value: 'all' },
  { label: 'Desktop', value: 'desktop' },
  { label: 'Mobile', value: 'mobile' },
  { label: 'Tablet', value: 'tablet' },
];

function StatCard({ label, value, icon: Icon, sub }: {
  label: string; value: string | number; icon: React.ElementType; sub?: string;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4 text-emerald-400" />
        <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
      </div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  );
}

export default function GSCDashboardPage() {
  const [data, setData] = useState<GSCData | null>(null);
  const [pages, setPages] = useState<GSCPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState('90');
  const [device, setDevice] = useState('all');
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [trend, setTrend] = useState<GSCTrend[] | null>(null);
  const [trendLoading, setTrendLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'quickwins' | 'pages'>('quickwins');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelectedKeyword(null);
    setTrend(null);
    try {
      const [kwRes, pagesRes] = await Promise.all([
        fetch(`/api/gsc/keywords?days=${days}&device=${device}`),
        fetch(`/api/gsc/pages?days=${days}`),
      ]);
      const [kwData, pagesData] = await Promise.all([kwRes.json(), pagesRes.json()]);

      if (!kwRes.ok) throw new Error(kwData.error || 'Failed to load keywords');
      if (!pagesRes.ok) throw new Error(pagesData.error || 'Failed to load pages');

      setData(kwData);
      setPages(pagesData.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load GSC data.');
    } finally {
      setLoading(false);
    }
  }, [days, device]);

  useEffect(() => { loadData(); }, [loadData]);

  const loadTrend = async (kw: string) => {
    if (selectedKeyword === kw) { setSelectedKeyword(null); setTrend(null); return; }
    setSelectedKeyword(kw);
    setTrend(null);
    setTrendLoading(true);
    try {
      const res = await fetch(`/api/gsc/trend?keyword=${encodeURIComponent(kw)}`);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setTrend(d.trend);
    } catch {
      setTrend([]);
    } finally {
      setTrendLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">GSC Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Live data from Google Search Console. Click any keyword to see its 90-day position trend.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={days}
            onChange={e => setDays(e.target.value)}
            className="select-field"
          >
            {DATE_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={device}
            onChange={e => setDevice(e.target.value)}
            className="select-field"
          >
            {DEVICE_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={clsx('w-4 h-4', loading && 'animate-spin')} />
          </button>
        </div>
      </div>

      {loading && <LoadingSpinner size="lg" label="Fetching data from Google Search Console..." />}

      {error && (
        <div className="flex items-start gap-3 card border-rose-500/20 bg-rose-500/5">
          <AlertCircle className="w-5 h-5 text-rose-400 flex-none mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-rose-300 mb-1">Failed to load GSC data</p>
            <p className="text-sm text-rose-400/80">{error}</p>
            {(error.includes('GOOGLE_SERVICE_ACCOUNT') || error.includes('GSC_PROPERTY')) && (
              <p className="text-xs text-slate-500 mt-2">
                Make sure <code className="bg-slate-800 px-1 py-0.5 rounded">GOOGLE_SERVICE_ACCOUNT_JSON</code> and{' '}
                <code className="bg-slate-800 px-1 py-0.5 rounded">GSC_PROPERTY_URL</code> are set in your environment variables.
              </p>
            )}
          </div>
        </div>
      )}

      {data && !loading && (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Clicks"
              value={data.totals.clicks.toLocaleString()}
              icon={MousePointerClick}
              sub={`Last ${days} days`}
            />
            <StatCard
              label="Impressions"
              value={data.totals.impressions.toLocaleString()}
              icon={Eye}
              sub={`Last ${days} days`}
            />
            <StatCard
              label="Avg CTR"
              value={`${data.totals.avgCtr}%`}
              icon={Percent}
            />
            <StatCard
              label="Avg Position"
              value={data.totals.avgPosition}
              icon={Hash}
            />
          </div>

          {/* Trend chart */}
          {selectedKeyword && (
            <div>
              {trendLoading ? (
                <div className="card">
                  <LoadingSpinner label={`Loading trend for "${selectedKeyword}"...`} />
                </div>
              ) : trend !== null ? (
                <PositionTrendChart
                  keyword={selectedKeyword}
                  data={trend}
                  onClose={() => { setSelectedKeyword(null); setTrend(null); }}
                />
              ) : null}
            </div>
          )}

          {/* Main content */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <GSCKeywordsTable
                keywords={data.keywords}
                onSelectKeyword={loadTrend}
                selectedKeyword={selectedKeyword ?? undefined}
              />
            </div>
            <div className="space-y-4">
              {/* Tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('quickwins')}
                  className={clsx(
                    'flex-1 py-2 text-sm font-medium rounded-lg transition-colors',
                    activeTab === 'quickwins'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  )}
                >
                  Quick Wins ({data.quickWins.length})
                </button>
                <button
                  onClick={() => setActiveTab('pages')}
                  className={clsx(
                    'flex-1 py-2 text-sm font-medium rounded-lg transition-colors',
                    activeTab === 'pages'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  )}
                >
                  Top Pages ({pages.length})
                </button>
              </div>

              {activeTab === 'quickwins' ? (
                <QuickWinsTable
                  keywords={data.quickWins}
                  onSelectKeyword={loadTrend}
                />
              ) : (
                <GSCPagesTable pages={pages} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
