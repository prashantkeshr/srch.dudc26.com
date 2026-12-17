import { useState, useEffect } from 'react';

interface Props {
  format?: '12h' | '24h';
  showGreeting?: boolean;
  userName?: string;
}

export function ClockGreeting({ format = '12h', showGreeting = true, userName = 'Mr. X' }: Props) {
  const [now, setNow] = useState(new Date());
  const [colonVisible, setColonVisible] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      setColonVisible(v => !v);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const hours = now.getHours();
  const greeting = hours < 6 ? 'Good night' : hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : hours < 21 ? 'Good evening' : 'Good night';

  const h = format === '24h'
    ? String(hours).padStart(2, '0')
    : String(hours % 12 || 12);
  const m = String(now.getMinutes()).padStart(2, '0');
  const ampm = format === '12h' ? (hours >= 12 ? 'PM' : 'AM') : '';

  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="text-center select-none space-y-1">
      <div className="flex items-center justify-center">
        <div className="inline-flex items-baseline gap-1 px-4 py-1 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <span className="text-5xl short:text-4xl tracking-tight text-[var(--text-primary)] tabular-nums font-brand" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {h}
          </span>
          <span
            className="text-3xl transition-all duration-500 font-brand"
            style={{
              opacity: colonVisible ? 0.9 : 0.15,
              color: 'var(--color-blue-500)',
              transform: `scaleY(${colonVisible ? 1 : 0.95})`,
            }}
          >
            :
          </span>
          <span className="text-5xl short:text-4xl tracking-tight text-[var(--text-primary)] tabular-nums font-brand" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {m}
          </span>
          {ampm && (
            <span className="text-xs font-medium text-[var(--text-tertiary)] ml-1.5 self-end mb-2 font-modern tracking-wider">{ampm}</span>
          )}
        </div>
      </div>
      {showGreeting && (
        <div className="space-y-0.5">
          <p className="text-base font-medium text-[var(--text-secondary)] font-elegant tracking-wide">
            {greeting}, <span className="brand-text-animated font-brand">{userName}</span>
          </p>
          <p className="text-[10px] text-[var(--text-tertiary)] font-brand tracking-[0.2em] uppercase">
            {dateStr}
          </p>
        </div>
      )}
    </div>
  );
}
