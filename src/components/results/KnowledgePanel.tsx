import type { KnowledgeResult } from '../../types/search';
import { ExternalLinkIcon } from '../common/Icons';
import { SharePopup } from './SharePopup';

interface KnowledgePanelProps {
  data: KnowledgeResult;
}

export function KnowledgePanel({ data }: KnowledgePanelProps) {
  return (
    <aside className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] overflow-hidden">
      {data.imageUrl && (
        <div className="w-full aspect-[16/10] bg-[var(--bg-secondary)] overflow-hidden">
          <img src={data.imageUrl} alt={data.title} className="w-full h-full object-cover" loading="lazy" />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-2xl font-normal text-[var(--text-primary)]">{data.title}</h2>
            {data.subtitle && (
              <p className="mt-1 text-sm text-[var(--text-tertiary)]">{data.subtitle}</p>
            )}
          </div>
          {data.source?.url && (
            <SharePopup url={data.source.url} title={data.title} description={data.description} />
          )}
        </div>
        {data.description && (
          <p className="mt-4 text-sm text-[var(--text-secondary)] leading-[1.6]">{data.description}</p>
        )}

        {data.facts && data.facts.length > 0 && (
          <dl className="mt-5 pt-5 border-t border-[var(--border-primary)] space-y-3">
            {data.facts.map((fact) => (
              <div key={fact.label} className="flex gap-3 text-sm">
                <dt className="font-medium text-[var(--text-tertiary)] shrink-0 w-28">{fact.label}</dt>
                <dd className="text-[var(--link-color)]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {data.source && (
          <div className="mt-5 pt-4 border-t border-[var(--border-primary)]">
            <a
              href={data.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-[var(--link-color)] hover:underline"
            >
              {data.source.name} <ExternalLinkIcon size={12} />
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
