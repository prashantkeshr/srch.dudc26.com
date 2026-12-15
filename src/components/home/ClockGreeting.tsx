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
    <div className="text-center select-none space-y-3">
      <div className="flex items-center justify-center">
        <div className="inline-flex items-baseline gap-1 px-6 py-2 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <span className="text-7xl font-extralight tracking-tighter text-[var(--text-primary)] tabular-nums" style={{ fontFamily: "'Outfit', 'SF Pro Display', system-ui, sans-serif", fontVariantNumeric: 'tabular-nums' }}>
            {h}
          </span>
          <span
            className="text-5xl font-thin transition-all duration-500"
            style={{
              opacity: colonVisible ? 0.9 : 0.15,
              color: 'var(--color-blue-500)',
              fontFamily: "'Outfit', system-ui, sans-serif",
              transform: `scaleY(${colonVisible ? 1 : 0.95})`,
            }}
          >
            :
          </span>
          <span className="text-7xl font-extralight tracking-tighter text-[var(--text-primary)] tabular-nums" style={{ fontFamily: "'Outfit', 'SF Pro Display', system-ui, sans-serif", fontVariantNumeric: 'tabular-nums' }}>
            {m}
          </span>
          {ampm && (
            <span className="text-sm font-medium text-[var(--text-tertiary)] ml-2 self-end mb-3 font-modern tracking-wider">{ampm}</span>
          )}
        </div>
      </div>
      {showGreeting && (
        <div className="space-y-1.5">
          <p className="text-base font-medium text-[var(--text-secondary)] font-elegant tracking-wide">
            {greeting}, <span className="brand-text-animated">{userName}</span>
          </p>
          <p className="text-xs text-[var(--text-tertiary)] font-modern tracking-widest uppercase">
            {dateStr}
          </p>
        </div>
      )}
    </div>
  );
}
