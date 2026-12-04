import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import { SearchIcon, XIcon, MicIcon, ArrowRightIcon } from '../common/Icons';
import { useAutocomplete } from '../../hooks/useAutocomplete';
import { useVoiceSearch } from '../../hooks/useVoiceSearch';

interface SearchBarProps {
  initialQuery?: string;
  onSearch: (query: string) => void;
  suggestions?: string[];
  variant?: 'hero' | 'compact';
  autoFocus?: boolean;
}

export function SearchBar({ initialQuery = '', onSearch, suggestions: externalSuggestions = [], variant = 'hero', autoFocus = false }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { suggestions: autoSuggestions, fetchSuggestions, clearSuggestions } = useAutocomplete();
  const { isListening, isSupported: voiceSupported, startListening, stopListening } = useVoiceSearch((transcript) => {
    setQuery(transcript);
    onSearch(transcript);
  });

  const suggestions = autoSuggestions.length > 0 ? autoSuggestions : externalSuggestions;

  useEffect(() => { setQuery(initialQuery); }, [initialQuery]);

  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (e.target as HTMLElement).tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestions(false);
      clearSuggestions();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i < suggestions.length - 1 ? i + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i > 0 ? i - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      const selected = suggestions[selectedIndex];
      setQuery(selected);
      onSearch(selected);
      setShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const isHero = variant === 'hero';

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className={`
          flex items-center gap-2 sm:gap-3 rounded-full border transition-all duration-200
          ${isHero
            ? 'px-4 sm:px-6 py-3 sm:py-4 shadow-[var(--shadow-search)] border-[var(--border-primary)] bg-[var(--surface-search)] hover:shadow-[var(--shadow-md)] focus-within:shadow-[var(--shadow-lg)] focus-within:border-[var(--color-blue-500)]'
            : 'px-4 py-2.5 shadow-[var(--shadow-sm)] border-[var(--border-primary)] bg-[var(--surface-search)] focus-within:border-[var(--color-blue-500)]'
          }
        `}>
          <SearchIcon size={isHero ? 22 : 18} className="text-[var(--text-tertiary)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setShowSuggestions(val.length > 0);
              setSelectedIndex(-1);
              fetchSuggestions(val);
            }}
            onFocus={() => query.length > 0 && suggestions.length > 0 && setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search the web privately..."
            autoFocus={autoFocus}
            className={`
              flex-1 bg-transparent outline-none text-[var(--text-primary)] placeholder-[var(--text-tertiary)]
              ${isHero ? 'text-lg' : 'text-sm'}
            `}
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <XIcon size={isHero ? 18 : 16} />
            </button>
          )}
          {voiceSupported && (
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={`transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-[var(--text-tertiary)] hover:text-[var(--color-blue-500)]'}`}
              title={isListening ? 'Stop listening' : 'Voice search'}
            >
              <MicIcon size={isHero ? 22 : 18} />
            </button>
          )}
          {isHero && (
            <button
              type="submit"
              className="ml-1 bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white rounded-full p-2.5 hover:opacity-90 transition-opacity"
            >
              <ArrowRightIcon size={18} />
            </button>
          )}
        </div>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-[var(--shadow-lg)] z-50">
          {suggestions.map((s, i) => (
            <button
              key={s}
              onClick={() => {
                setQuery(s);
                onSearch(s);
                setShowSuggestions(false);
              }}
              className={`
                w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors
                ${i === selectedIndex ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}
              `}
            >
              <SearchIcon size={14} className="text-[var(--text-tertiary)] shrink-0" />
              <span>{s}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
