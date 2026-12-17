export interface SearchEngine {
  id: string;
  name: string;
  shortName: string;
  url: string;
  suggestUrl?: string;
  icon: string;
  color: string;
  bgColor: string;
  group?: 'engines' | 'sites';
}


const badge = (color: string, label: string) =>
  `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${color}"/><text x="12" y="16.2" text-anchor="middle" font-size="${label.length > 1 ? 9 : 12}" font-weight="700" fill="white" font-family="Inter,Arial,sans-serif">${label}</text></svg>`;

const make = (
  id: string, name: string, shortName: string, url: string, color: string, label: string,
  group: 'engines' | 'sites', suggestUrl?: string,
): SearchEngine => ({
  id, name, shortName, url, suggestUrl, icon: badge(color, label), color, bgColor: `${color}20`, group,
});

export const SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    shortName: 'DDG',
    url: 'https://duckduckgo.com/?q=%s',
    suggestUrl: 'https://duckduckgo.com/ac/?q=%s&type=list',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2a7.2 7.2 0 01-6-3.22c.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08a7.2 7.2 0 01-6 3.22z"/></svg>`,
    color: '#DE5833',
    bgColor: '#DE583320',
  },
  {
    id: 'google',
    name: 'Google',
    shortName: 'G',
    url: 'https://www.google.com/search?q=%s',
    suggestUrl: 'https://suggestqueries.google.com/complete/search?client=firefox&q=%s',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>`,
    color: '#4285F4',
    bgColor: '#4285F420',
  },
  {
    id: 'bing',
    name: 'Bing',
    shortName: 'B',
    url: 'https://www.bing.com/search?q=%s',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3v16.5l4.67 2.5 7.83-4.5V13l-4.5-2-3.33 1.89V6.5L5 3zm4.67 11.17l3.83-2.17v3.33l-3.83 2.17v-3.33z" fill="#008373"/></svg>`,
    color: '#008373',
    bgColor: '#00837320',
  },
  {
    id: 'brave',
    name: 'Brave Search',
    shortName: 'Brave',
    url: 'https://search.brave.com/search?q=%s',
    icon: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2C8.5 2 5.5 3.5 4 6l1.5 2.5L4 11l1 2 1.5-1 1 3L12 22l4.5-7 1-3L19 13l1-2-1.5-2.5L20 6c-1.5-2.5-4.5-4-8-4z" fill="#FB542B"/><path d="M9.5 8L12 6l2.5 2-1 3h-3l-1-3z" fill="#fff"/><path d="M10 13l2 4 2-4h-4z" fill="#fff" opacity="0.8"/></svg>`,
    color: '#FB542B',
    bgColor: '#FB542B20',
  },
  {
    id: 'startpage',
    name: 'Startpage',
    shortName: 'SP',
    url: 'https://www.startpage.com/do/dsearch?query=%s',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="#6573FF"/><path d="M10 8l6 4-6 4V8z" fill="white"/></svg>`,
    color: '#6573FF',
    bgColor: '#6573FF20',
  },
  {
    id: 'qwant',
    name: 'Qwant',
    shortName: 'Q',
    url: 'https://www.qwant.com/?q=%s',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="#5C97FF"/><path d="M8 8h8v8H8z" fill="white" rx="1"/></svg>`,
    color: '#5C97FF',
    bgColor: '#5C97FF20',
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    shortName: 'E',
    url: 'https://www.ecosia.org/search?q=%s',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="#36A556"/><path d="M12 6c-3.31 0-6 2.69-6 6a6 6 0 004 5.66V15a2 2 0 014 0v2.66A6 6 0 0018 12c0-3.31-2.69-6-6-6z" fill="white"/></svg>`,
    color: '#36A556',
    bgColor: '#36A55620',
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    shortName: 'Y',
    url: 'https://search.yahoo.com/search?p=%s',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="#6001D2"/><path d="M7 7l3.5 5.5V17h3v-4.5L17 7h-3l-2 3.5L10 7H7z" fill="white"/></svg>`,
    color: '#6001D2',
    bgColor: '#6001D220',
  },
  make('yandex', 'Yandex', 'Ya', 'https://yandex.com/search/?text=%s', '#FC3F1D', 'Y', 'engines'),
  make('mojeek', 'Mojeek', 'MJ', 'https://www.mojeek.com/search?q=%s', '#4A9D2F', 'M', 'engines'),
  make('swisscows', 'Swisscows', 'SC', 'https://swisscows.com/en/web?query=%s', '#D4202C', 'S', 'engines'),
  make('baidu', 'Baidu', 'BD', 'https://www.baidu.com/s?wd=%s', '#2932E1', 'B', 'engines'),
  make('perplexity', 'Perplexity', 'PX', 'https://www.perplexity.ai/search?q=%s', '#20808D', 'P', 'engines'),
  make('youtube', 'YouTube', 'YT', 'https://www.youtube.com/results?search_query=%s', '#FF0000', 'YT', 'sites'),
  make('wikipedia', 'Wikipedia', 'W', 'https://en.wikipedia.org/w/index.php?search=%s', '#636466', 'W', 'sites'),
  make('github', 'GitHub', 'GH', 'https://github.com/search?q=%s', '#8B949E', 'GH', 'sites'),
  make('stackoverflow', 'Stack Overflow', 'SO', 'https://stackoverflow.com/search?q=%s', '#F48024', 'SO', 'sites'),
  make('reddit', 'Reddit', 'R', 'https://www.reddit.com/search/?q=%s', '#FF4500', 'R', 'sites'),
  make('x', 'X (Twitter)', 'X', 'https://x.com/search?q=%s', '#71767B', 'X', 'sites'),
  make('amazon', 'Amazon', 'AZ', 'https://www.amazon.com/s?k=%s', '#FF9900', 'A', 'sites'),
  make('maps', 'Google Maps', 'Maps', 'https://www.google.com/maps/search/%s', '#34A853', 'M', 'sites'),
  make('scholar', 'Google Scholar', 'GS', 'https://scholar.google.com/scholar?q=%s', '#4285F4', 'GS', 'sites'),
  make('wolfram', 'Wolfram Alpha', 'WA', 'https://www.wolframalpha.com/input?i=%s', '#F96932', 'W', 'sites'),
  make('archive', 'Internet Archive', 'IA', 'https://archive.org/search?query=%s', '#5C6BC0', 'IA', 'sites'),
  make('imdb', 'IMDb', 'IMDb', 'https://www.imdb.com/find/?q=%s', '#C9A100', 'IM', 'sites'),
  make('pinterest', 'Pinterest', 'Pin', 'https://www.pinterest.com/search/pins/?q=%s', '#E60023', 'P', 'sites'),
  make('npm', 'npm', 'npm', 'https://www.npmjs.com/search?q=%s', '#CB3837', 'n', 'sites'),
  make('spotify', 'Spotify', 'Sp', 'https://open.spotify.com/search/%s', '#1DB954', 'S', 'sites'),
];

export function getEngineById(id: string): SearchEngine {
  return SEARCH_ENGINES.find(e => e.id === id) || SEARCH_ENGINES[0];
}

export function getSearchUrl(engineId: string, query: string): string {
  const engine = getEngineById(engineId);
  return engine.url.replace('%s', encodeURIComponent(query));
}
