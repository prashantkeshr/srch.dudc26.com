import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import { SearchIcon, XIcon, MicIcon, ArrowRightIcon, ClockIcon } from '../common/Icons';
import { useAutocomplete } from '../../hooks/useAutocomplete';
import { useVoiceSearch } from '../../hooks/useVoiceSearch';
import { getHistory, type HistoryEntry } from '../../cache/searchHistory';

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
  const [historySuggestions, setHistorySuggestions] = useState<HistoryEntry[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { suggestions: autoSuggestions, fetchSuggestions, clearSuggestions } = useAutocomplete();
  const { isListening, isSupported: voiceSupported, startListening, stopListening } = useVoiceSearch((transcript) => {
    setQuery(transcript);
    onSearch(transcript);
  });

  useEffect(() => {
    getHistory(5).then(setHistorySuggestions).catch(() => {});
  }, []);

  const suggestions = autoSuggestions.length > 0 ? autoSuggestions : externalSuggestions;
  const historyMatches = query.length > 0
    ? historySuggestions.filter((h) => h.query.includes(query.toLowerCase()) && !suggestions.includes(h.query)).slice(0, 3)
    : [];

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

  const allSuggestionItems = [...historyMatches.map((h) => ({ text: h.query, fromHistory: true })), ...suggestions.map((s) => ({ text: s, fromHistory: false }))];

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!showSuggestions || allSuggestionItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i < allSuggestionItems.length - 1 ? i + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i > 0 ? i - 1 : allSuggestionItems.length - 1));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      const selected = allSuggestionItems[selectedIndex].text;
      setQuery(selected);
      onSearch(selected);
      setShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const isHero = variant === 'hero';

  const hasText = query.length > 0;
  const auraState = isFocused || hasText ? 'aura-focus' : 'aura-idle';

  return (
    <div ref={wrapperRef} className="relative w-full" role="combobox" aria-expanded={showSuggestions && allSuggestionItems.length > 0} aria-haspopup="listbox">
      <form onSubmit={handleSubmit} role="search" aria-label="Search the web">
        <div className={`search-aura-wrap ${auraState}`}>
          <div className={`
            relative z-[1] flex items-center gap-2 sm:gap-3 rounded-full transition-all duration-200
            ${isHero
              ? 'px-4 sm:px-5 py-2.5 sm:py-3 bg-[var(--surface-search)] border border-transparent'
              : `px-4 py-2.5 bg-[var(--surface-search)] search-compact-border ${isFocused ? 'search-compact-border-focus' : ''}`
            }
          `}>
            <SearchIcon size={isHero ? 20 : 18} className="text-[var(--text-tertiary)] shrink-0" aria-hidden="true" />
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
              onFocus={() => {
                setIsFocused(true);
                if (query.length > 0 && allSuggestionItems.length > 0) setShowSuggestions(true);
              }}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Search the web privately..."
              autoFocus={autoFocus}
              role="searchbox"
              aria-autocomplete="list"
              aria-controls="search-suggestions"
              aria-activedescendant={selectedIndex >= 0 ? `suggestion-${selectedIndex}` : undefined}
              className={`
                flex-1 min-w-0 bg-transparent outline-none text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus-visible:outline-none
                ${isHero ? 'text-base' : 'text-sm'}
              `}
              style={{ outline: 'none' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                aria-label="Clear search"
              >
                <XIcon size={isHero ? 16 : 14} />
              </button>
            )}
            {voiceSupported && (
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-[var(--text-tertiary)] hover:text-[var(--color-blue-500)]'}`}
                aria-label={isListening ? 'Stop listening' : 'Voice search'}
                title={isListening ? 'Stop listening' : 'Voice search'}
              >
                <MicIcon size={isHero ? 20 : 18} />
              </button>
            )}
            {isHero && (
              <button
                type="submit"
                className="ml-1 bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] text-white rounded-full p-2.5 hover:opacity-90 transition-opacity"
                aria-label="Search"
              >
                <ArrowRightIcon size={18} />
              </button>
            )}
          </div>
        </div>
      </form>

      {showSuggestions && allSuggestionItems.length > 0 && (
        <ul id="search-suggestions" role="listbox" className="absolute top-full left-0 right-0 mt-2 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-[var(--shadow-lg)] z-50">
          {allSuggestionItems.map((item, i) => (
            <li key={`${item.fromHistory ? 'h' : 's'}-${item.text}`} role="option" id={`suggestion-${i}`} aria-selected={i === selectedIndex}>
              <button
                onClick={() => {
                  setQuery(item.text);
                  onSearch(item.text);
                  setShowSuggestions(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors
                  ${i === selectedIndex ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'}
                `}
              >
                {item.fromHistory
                  ? <ClockIcon size={14} className="text-[var(--color-blue-500)] shrink-0" />
                  : <SearchIcon size={14} className="text-[var(--text-tertiary)] shrink-0" />
                }
                <span className="flex-1 truncate">{item.text}</span>
                {item.fromHistory && <span className="text-[10px] text-[var(--text-tertiary)]">history</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
