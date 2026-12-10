import { useState, useEffect } from 'react';

interface Props {
  format?: '12h' | '24h';
  showGreeting?: boolean;
}

export function ClockGreeting({ format = '12h', showGreeting = true }: Props) {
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
    <div className="text-center select-none space-y-2">
      <div className="flex items-baseline justify-center gap-0.5">
        <span className="text-6xl font-light tracking-tight text-[var(--text-primary)] tabular-nums font-clock">
          {h}
        </span>
        <span
          className="text-5xl font-light text-[var(--color-blue-500)] font-clock transition-opacity duration-300"
          style={{ opacity: colonVisible ? 1 : 0.3 }}
        >
          :
        </span>
        <span className="text-6xl font-light tracking-tight text-[var(--text-primary)] tabular-nums font-clock">
          {m}
        </span>
        {ampm && (
          <span className="text-lg font-medium text-[var(--text-tertiary)] ml-1.5 font-modern">{ampm}</span>
        )}
      </div>
      {showGreeting && (
        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--text-secondary)] font-elegant tracking-wide">
            {greeting}
          </p>
          <p className="text-xs text-[var(--text-tertiary)] font-modern tracking-wider">
            {dateStr}
          </p>
        </div>
      )}
    </div>
  );
}
