import type { KnowledgeResult } from '../../types/search';
import { ExternalLinkIcon } from '../common/Icons';

interface KnowledgePanelProps {
  data: KnowledgeResult;
}

export function KnowledgePanel({ data }: KnowledgePanelProps) {
  return (
    <aside className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-[var(--shadow-sm)] overflow-hidden">
      {data.imageUrl && (
        <div className="w-full aspect-[16/9] bg-[var(--bg-tertiary)] overflow-hidden">
          <img src={data.imageUrl} alt={data.title} className="w-full h-full object-cover" loading="lazy" />
        </div>
      )}

      <div className="p-5">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">{data.title}</h2>
        {data.subtitle && (
          <p className="mt-0.5 text-sm text-[var(--text-tertiary)]">{data.subtitle}</p>
        )}
        {data.description && (
          <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">{data.description}</p>
        )}

        {data.facts && data.facts.length > 0 && (
          <dl className="mt-4 space-y-2">
            {data.facts.map((fact) => (
              <div key={fact.label} className="flex gap-2 text-sm">
                <dt className="font-medium text-[var(--text-tertiary)] shrink-0 w-24">{fact.label}</dt>
                <dd className="text-[var(--text-secondary)]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {data.source && (
          <a
            href={data.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-xs text-[var(--color-blue-600)] hover:underline"
          >
            {data.source.name} <ExternalLinkIcon size={10} />
          </a>
        )}
      </div>
    </aside>
  );
}
