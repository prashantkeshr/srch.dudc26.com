import { useState } from 'react';
import type { SearchResult } from '../../types/search';

interface ExportResultsProps {
  results: SearchResult[];
  query: string;
}

export function ExportResults({ results, query }: ExportResultsProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [exported, setExported] = useState(false);

  if (results.length === 0) return null;

  const exportJSON = () => {
    const data = {
      query,
      exportedAt: new Date().toISOString(),
      resultCount: results.length,
      results: results.map((r) => ({
        title: r.title,
        url: r.url,
        description: r.description,
        source: r.sourceName,
        publishedAt: r.publishedAt,
      })),
    };
    download(JSON.stringify(data, null, 2), `dhurta-search-${slugify(query)}.json`, 'application/json');
  };

  const exportText = () => {
    const lines = [
      `Dhurta Search Results: "${query}"`,
      `Exported: ${new Date().toLocaleString()}`,
      `Results: ${results.length}`,
      '',
      ...results.map((r, i) => [
        `${i + 1}. ${r.title}`,
        r.url ? `   ${r.url}` : '',
        r.description ? `   ${r.description}` : '',
        '',
      ].filter(Boolean).join('\n')),
    ];
    download(lines.join('\n'), `dhurta-search-${slugify(query)}.txt`, 'text/plain');
  };

  const exportCSV = () => {
    const header = 'Title,URL,Description,Source,Date';
    const rows = results.map((r) =>
      [r.title, r.url ?? '', r.description ?? '', r.sourceName, r.publishedAt ?? '']
        .map((v) => `"${v.replace(/"/g, '""')}"`)
        .join(',')
    );
    download([header, ...rows].join('\n'), `dhurta-search-${slugify(query)}.csv`, 'text/csv');
  };

  const download = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 30);

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
        aria-label="Export results"
      >
        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        {exported ? 'Exported!' : 'Export'}
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-44 py-1 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-[var(--shadow-lg)]">
            {[
              { label: 'JSON', desc: 'Structured data', fn: exportJSON },
              { label: 'Text', desc: 'Plain text', fn: exportText },
              { label: 'CSV', desc: 'Spreadsheet', fn: exportCSV },
            ].map(({ label, desc, fn }) => (
              <button
                key={label}
                onClick={fn}
                className="w-full flex items-center justify-between px-4 py-2 text-left text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <span className="font-medium text-[var(--text-primary)]">{label}</span>
                <span className="text-xs text-[var(--text-tertiary)]">{desc}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
