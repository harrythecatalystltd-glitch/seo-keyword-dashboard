'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, BarChart2, Zap } from 'lucide-react';
import clsx from 'clsx';

const links = [
  { href: '/', label: 'Keyword Analyser', icon: Search },
  { href: '/gsc', label: 'GSC Dashboard', icon: BarChart2 },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500/15 border border-emerald-500/20 rounded-lg p-1.5">
              <Zap className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="font-semibold text-sm text-slate-100">
              Catalyst SEO Dashboard
            </span>
          </div>

          <div className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname === href
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:block">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
