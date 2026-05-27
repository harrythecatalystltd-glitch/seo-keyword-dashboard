import { SerpResult } from '@/types';
import { ExternalLink, Shield } from 'lucide-react';

interface Props {
  results: SerpResult[];
}

const BIG_BRAND_SIGNALS = ['wikipedia', 'amazon', 'bbc', 'guardian', 'reddit', 'youtube', 'linkedin', 'gov.uk', 'nhs', 'trustpilot'];

function isBrand(domain: string): boolean {
  return BIG_BRAND_SIGNALS.some(s => domain.includes(s));
}

function positionColor(pos: number): string {
  if (pos <= 3) return 'text-emerald-400 bg-emerald-500/10';
  if (pos <= 7) return 'text-amber-400 bg-amber-500/10';
  return 'text-slate-400 bg-slate-800';
}

export default function SerpResults({ results }: Props) {
  return (
    <div className="card">
      <p className="section-title">Top {results.length} Ranking Pages</p>
      <div className="space-y-2">
        {results.map((r) => (
          <div key={r.position} className="flex items-start gap-3 py-2.5 border-t border-slate-800 first:border-0 first:pt-0">
            <span
              className={`flex-none text-xs font-bold w-7 h-7 rounded-md flex items-center justify-center ${positionColor(r.position)}`}
            >
              {r.position}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-medium text-slate-200 line-clamp-1">{r.title}</p>
                {isBrand(r.domain) && (
                  <span className="flex-none badge-red gap-0.5 py-0.5">
                    <Shield className="w-2.5 h-2.5" />
                    Brand
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-emerald-600 truncate max-w-[200px]">{r.domain}</p>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-emerald-400 transition-colors flex-none"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              {r.snippet && (
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{r.snippet}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
