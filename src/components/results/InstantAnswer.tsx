import type { InstantAnswer as AnswerType } from '../../engines/instant/answers';

interface InstantAnswerProps {
  answer: AnswerType;
}

export function InstantAnswerCard({ answer }: InstantAnswerProps) {
  const icons: Record<string, string> = {
    calculator: '=',
    conversion: '⇄',
    color: '◆',
    timer: '⏱',
    definition: '📖',
  };

  return (
    <div className="mb-5 p-5 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-[var(--shadow-sm)]">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-7 h-7 rounded-lg bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] flex items-center justify-center text-white text-xs font-bold">
          {icons[answer.type] ?? '?'}
        </span>
        <span className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">{answer.title}</span>
      </div>

      {answer.detail && (
        <p className="text-sm text-[var(--text-tertiary)] mb-1">{answer.detail}</p>
      )}

      <div className="flex items-center gap-3">
        <p className="text-3xl font-bold text-[var(--text-primary)]">{answer.value}</p>
        {answer.type === 'color' && (
          <div
            className="w-10 h-10 rounded-lg border border-[var(--border-primary)] shadow-inner"
            style={{ backgroundColor: answer.value }}
          />
        )}
      </div>
    </div>
  );
}
