import { useState, useRef, useEffect } from 'react';
import { getDhurtaTools, getMediaSites, getFaviconUrl, type Shortcut } from '../../hooks/useHomeSettings';

export function EcosystemGrid() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const dhurtaTools = getDhurtaTools();
  const mediaSites = getMediaSites();

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2.5 rounded-xl text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all"
        title="Dhurta Apps"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="5" r="2" />
          <circle cx="12" cy="5" r="2" />
          <circle cx="19" cy="5" r="2" />
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
          <circle cx="5" cy="19" r="2" />
          <circle cx="12" cy="19" r="2" />
          <circle cx="19" cy="19" r="2" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-[320px] rounded-2xl glass-panel border border-[var(--border-primary)] shadow-[var(--shadow-xl)] z-50 overflow-hidden">
          <div className="p-4 pb-2">
            <p className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3">Dhurta Ecosystem</p>
            <div className="grid grid-cols-3 gap-0.5">
              {dhurtaTools.map(tool => (
                <a
                  key={tool.id}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-[var(--bg-secondary)] transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden bg-[var(--bg-tertiary)]">
                    <EcoIcon icon={tool.icon} name={tool.name} />
                  </div>
                  <span className="text-[10px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] text-center leading-tight truncate max-w-full">{tool.name}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--border-primary)] p-4 pt-3">
            <p className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3">Media & Creative</p>
            <div className="grid grid-cols-3 gap-0.5">
              {mediaSites.map(site => (
                <a
                  key={site.id}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-[var(--bg-secondary)] transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center overflow-hidden">
                    {site.icon ? (
                      <img src={site.icon} alt="" className="w-6 h-6 object-contain" />
                    ) : (
                      <img src={getFaviconUrl(site.url)} alt="" className="w-5 h-5 rounded object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] text-center leading-tight truncate max-w-full">{site.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EcoIcon({ icon, name }: { icon?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !icon) {
    return <img src="/dhurta-icon.png" alt="" className="w-7 h-7 object-contain opacity-90 group-hover:opacity-100 transition-opacity" />;
  }
  return <img src={icon} alt={name} className="w-6 h-6 rounded object-contain opacity-90 group-hover:opacity-100 transition-opacity" onError={() => setFailed(true)} />;
}
