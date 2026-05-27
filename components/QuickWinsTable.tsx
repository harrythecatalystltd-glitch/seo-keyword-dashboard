import { GSCKeyword } from '@/types';
import { Zap } from 'lucide-react';

interface Props {
  keywords: GSCKeyword[];
  onSelectKeyword: (keyword: string) => void;
}

function opportunityScore(k: GSCKeyword): string {
  if (k.position <= 7 && k.impressions > 500) return 'High';
  if (k.position <= 12 && k.impressions > 100) return 'Medium';
  return 'Low';
}

export default function QuickWinsTable({ keywords, onSelectKeyword }: Props) {
  const sorted = [...keywords].sort((a, b) => b.impressions - a.impressions);

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-amber-400" />
        <p className="section-title mb-0">Quick Win Opportunities</p>
      </div>
      <p className="text-xs text-slate-500 mb-4">
        Keywords ranking positions 5-15 — one good piece of content or a page optimisation could move these into the top 5.
      </p>

      {!sorted.length ? (
        <p className="text-sm text-slate-500">No quick wins found in the current date range.</p>
      ) : (
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="table-header py-2 px-3 text-left">Keyword</th>
                <th className="table-header py-2 px-3 text-left">Pos.</th>
                <th className="table-header py-2 px-3 text-left">Impr.</th>
                <th className="table-header py-2 px-3 text-left">Opp.</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(k => {
                const opp = opportunityScore(k);
                return (
                  <tr
                    key={k.query}
                    className="table-row"
                    onClick={() => onSelectKeyword(k.query)}
                  >
                    <td className="py-2 px-3 font-medium text-slate-200 max-w-[160px] truncate">
                      {k.query}
                    </td>
                    <td className="py-2 px-3 text-amber-400 font-semibold">{k.position}</td>
                    <td className="py-2 px-3 text-slate-400">{k.impressions.toLocaleString()}</td>
                    <td className="py-2 px-3">
                      <span className={
                        opp === 'High' ? 'badge-green' :
                        opp === 'Medium' ? 'badge-orange' : 'badge-red'
                      }>
                        {opp}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
