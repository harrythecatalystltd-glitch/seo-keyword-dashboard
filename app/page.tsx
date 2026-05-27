'use client';

import { useState, useRef } from 'react';
import { KeywordAnalysis } from '@/types';
import DifficultyBadge from '@/components/DifficultyBadge';
import SerpResults from '@/components/SerpResults';
import PAAQuestions from '@/components/PAAQuestions';
import HeadlineSuggestions from '@/components/HeadlineSuggestions';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Search, AlertCircle } from 'lucide-react';

export default function KeywordAnalyserPage() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<KeywordAnalysis | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const analyse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/analyse-keyword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: keyword.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setResult(data);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto pt-4">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Keyword Analyser</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Type any keyword to analyse the top UK Google results, score keyword difficulty, and get blog headline suggestions ranked by your likelihood to rank.
        </p>
      </div>

      {/* Search form */}
      <div className="max-w-2xl mx-auto">
        <form onSubmit={analyse} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="e.g. local seo for small businesses"
              className="input-field w-full pl-10 text-base"
              disabled={loading}
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={loading || !keyword.trim()}
            className="btn-primary whitespace-nowrap"
          >
            {loading ? 'Analysing...' : 'Analyse'}
          </button>
        </form>
      </div>

      {/* Loading */}
      {loading && (
        <LoadingSpinner
          size="lg"
          label="Fetching UK Google results and scoring difficulty..."
        />
      )}

      {/* Error */}
      {error && (
        <div className="max-w-2xl mx-auto">
          <div className="flex items-start gap-3 card border-rose-500/20 bg-rose-500/5">
            <AlertCircle className="w-5 h-5 text-rose-400 flex-none mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-300 mb-1">Analysis failed</p>
              <p className="text-sm text-rose-400/80">{error}</p>
              {error.includes('SERPAPI_KEY') && (
                <p className="text-xs text-slate-500 mt-2">
                  Add your SerpAPI key to <code className="bg-slate-800 px-1 py-0.5 rounded">.env.local</code> and restart the dev server.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div ref={resultsRef} className="space-y-6 animate-in fade-in duration-300">
          {/* Keyword + difficulty */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-slate-500 uppercase tracking-wider">Results for</span>
            <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-sm font-mono text-emerald-400">
              {result.keyword}
            </span>
          </div>

          <DifficultyBadge difficulty={result.difficulty} />

          {/* SERP + PAA */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SerpResults results={result.serpResults} />
            <PAAQuestions questions={result.paaQuestions} />
          </div>

          {/* Headlines */}
          <HeadlineSuggestions headlines={result.headlines} />
        </div>
      )}

      {/* Empty state */}
      {!result && !loading && !error && (
        <div className="text-center py-16 text-slate-600">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-sm">Enter a keyword above to get started</p>
        </div>
      )}
    </div>
  );
}
