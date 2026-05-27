import { GSCPage } from '@/types';
import { ExternalLink } from 'lucide-react';

interface Props {
  pages: GSCPage[];
}

function shortUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.pathname === '/' ? u.hostname : u.pathname;
  } catch {
    return url;
  }
}

export default function GSCPagesTable({ pages }: Props) {
  return (
    <div className="card">
      <p className="section-title">Top Pages by Clicks</p>
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="table-header py-2 px-3 text-left">Page</th>
              <th className="table-header py-2 px-3 text-left">Clicks</th>
              <th className="table-header py-2 px-3 text-left">Impr.</th>
              <th className="table-header py-2 px-3 text-left">CTR</th>
              <th className="table-header py-2 px-3 text-left">Pos.</th>
            </tr>
          </thead>
          <tbody>
            {pages.map(p => (
              <tr key={p.page} className="table-row">
                <td className="py-2 px-3 font-medium text-slate-200 max-w-[200px]">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate">{shortUrl(p.page)}</span>
                    <a
                      href={p.page}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-none text-slate-600 hover:text-emerald-400 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </td>
                <td className="py-2 px-3 text-slate-300">{p.clicks.toLocaleString()}</td>
                <td className="py-2 px-3 text-slate-400">{p.impressions.toLocaleString()}</td>
                <td className="py-2 px-3 text-slate-400">{p.ctr}%</td>
                <td className="py-2 px-3 text-slate-400">{p.position}</td>
              </tr>
            ))}
            {!pages.length && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-sm text-slate-500">
                  No page data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
