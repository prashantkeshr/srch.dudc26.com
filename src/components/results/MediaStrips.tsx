import type { ImageResult, VideoResult } from '../../types/search';
import { recordClick } from '../../engines/ranking/signals';

function Header({ title, onSeeAll }: { title: string; onSeeAll: () => void }) {
  return (
    <div className="flex items-center justify-between mb-2.5">
      <h2 className="text-base font-medium text-[var(--text-primary)]">{title}</h2>
      <button onClick={onSeeAll} className="text-sm text-[var(--color-blue-600)] hover:underline shrink-0">See all</button>
    </div>
  );
}

export function ImageStrip({ images, query, onSeeAll }: { images: ImageResult[]; query: string; onSeeAll: () => void }) {
  if (images.length < 3) return null;
  return (
    <section className="mb-7 -mr-4 sm:mr-0" aria-label={`Images for ${query}`}>
      <Header title="Images" onSeeAll={onSeeAll} />
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 pr-4 sm:pr-0 snap-x">
        {images.map((img) => (
          <a
            key={img.id}
            href={img.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordClick(img.url)}
            className="snap-start shrink-0 h-28 sm:h-32 w-36 sm:w-44 rounded-lg overflow-hidden bg-[var(--bg-secondary)]"
            title={img.title}
          >
            <img src={img.thumbnailUrl ?? img.imageUrl} alt={img.title} loading="lazy" className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
          </a>
        ))}
        <button
          onClick={onSeeAll}
          className="snap-start shrink-0 h-28 sm:h-32 w-24 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] text-sm text-[var(--color-blue-600)] hover:bg-[var(--bg-tertiary)]"
        >
          More images
        </button>
      </div>
    </section>
  );
}

const fmt = (s?: number) => {
  if (!s) return '';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
};

export function VideoRow({ videos, query, onSeeAll }: { videos: VideoResult[]; query: string; onSeeAll: () => void }) {
  const items = videos.filter((v) => v.thumbnailUrl);
  if (items.length < 2) return null;
  return (
    <section className="mb-7 -mr-4 sm:mr-0" aria-label={`Videos for ${query}`}>
      <Header title="Videos" onSeeAll={onSeeAll} />
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 pr-4 sm:pr-0 snap-x">
        {items.map((v) => (
          <a
            key={v.id}
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordClick(v.url)}
            className="group snap-start shrink-0 w-[220px] sm:w-[240px]"
          >
            <div className="relative aspect-video rounded-lg overflow-hidden bg-[var(--bg-secondary)]">
              <img src={v.thumbnailUrl} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              {v.duration ? (
                <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-black/75 text-white tabular-nums">{fmt(v.duration)}</span>
              ) : null}
            </div>
            <p className="mt-1.5 text-sm text-[var(--text-primary)] group-hover:text-[var(--link-color)] line-clamp-2 leading-snug">{v.title}</p>
            <p className="text-xs text-[var(--text-tertiary)] line-clamp-1">{v.channelName || v.sourceName}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
