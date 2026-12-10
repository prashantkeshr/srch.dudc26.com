interface Env {
  BRAVE_API_KEY: string;
}

const ALLOWED_ORIGINS = [
  'https://search.dhurta.com',
  'http://localhost:5500',
  'http://localhost:5173',
];

const BRAVE_BASE = 'https://api.search.brave.com/res/v1';
const BRAVE_TIMEOUT = 10000;

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
  };
}

function isAllowedOrigin(origin: string | null): string | null {
  if (!origin) return null;
  return ALLOWED_ORIGINS.includes(origin) ? origin : null;
}

function mapCategory(cat: string): string {
  const mapping: Record<string, string> = {
    general: 'web',
    images: 'images',
    videos: 'videos',
    news: 'news',
  };
  return mapping[cat] || 'web';
}

interface BraveWebResult {
  title: string;
  url: string;
  description: string;
  age?: string;
  thumbnail?: { src: string };
  meta_url?: { favicon: string; hostname: string };
}

interface BraveImageResult {
  title: string;
  url: string;
  source: string;
  thumbnail: { src: string };
  properties?: { url: string };
}

interface BraveVideoResult {
  title: string;
  url: string;
  description: string;
  age?: string;
  thumbnail?: { src: string };
  meta_url?: { hostname: string };
}

interface BraveNewsResult {
  title: string;
  url: string;
  description: string;
  age?: string;
  thumbnail?: { src: string };
  meta_url?: { hostname: string };
}

function transformWebResults(braveData: any): any {
  const results = (braveData.web?.results || []).map((r: BraveWebResult) => ({
    title: r.title,
    url: r.url,
    content: r.description || '',
    engine: 'brave',
    parsed_url: [new URL(r.url).protocol.slice(0, -1), new URL(r.url).hostname, new URL(r.url).pathname, '', '', ''],
    engines: ['brave'],
    positions: [1],
    category: 'general',
    publishedDate: r.age || '',
    thumbnail: r.thumbnail?.src || '',
    img_src: r.thumbnail?.src || '',
  }));

  return {
    query: braveData.query?.original || '',
    number_of_results: results.length,
    results,
    suggestions: (braveData.query?.altered_terms || []).map((t: string) => t),
    infoboxes: braveData.infobox ? [{
      infobox: braveData.infobox.title || '',
      content: braveData.infobox.description || '',
      urls: braveData.infobox.urls || [],
    }] : [],
  };
}

function transformImageResults(braveData: any): any {
  const results = (braveData.results || []).map((r: BraveImageResult) => ({
    title: r.title,
    url: r.properties?.url || r.url,
    content: '',
    engine: 'brave',
    engines: ['brave'],
    category: 'images',
    thumbnail_src: r.thumbnail?.src || '',
    img_src: r.properties?.url || r.url,
    source: r.source || '',
  }));

  return { query: '', number_of_results: results.length, results };
}

function transformVideoResults(braveData: any): any {
  const results = (braveData.results || []).map((r: BraveVideoResult) => ({
    title: r.title,
    url: r.url,
    content: r.description || '',
    engine: 'brave',
    engines: ['brave'],
    category: 'videos',
    thumbnail: r.thumbnail?.src || '',
    publishedDate: r.age || '',
  }));

  return { query: '', number_of_results: results.length, results };
}

function transformNewsResults(braveData: any): any {
  const results = (braveData.results || []).map((r: BraveNewsResult) => ({
    title: r.title,
    url: r.url,
    content: r.description || '',
    engine: 'brave',
    engines: ['brave'],
    category: 'news',
    publishedDate: r.age || '',
    thumbnail: r.thumbnail?.src || '',
  }));

  return { query: '', number_of_results: results.length, results };
}

async function searchBrave(apiKey: string, query: string, category: string, page: number): Promise<{ body: string }> {
  const braveCategory = mapCategory(category);
  const offset = (page - 1) * 10;

  let endpoint: string;
  let params: URLSearchParams;

  if (braveCategory === 'images') {
    endpoint = `${BRAVE_BASE}/images/search`;
    params = new URLSearchParams({ q: query, count: '20', offset: String(offset), safesearch: 'moderate' });
  } else if (braveCategory === 'videos') {
    endpoint = `${BRAVE_BASE}/videos/search`;
    params = new URLSearchParams({ q: query, count: '20', offset: String(offset), safesearch: 'moderate' });
  } else if (braveCategory === 'news') {
    endpoint = `${BRAVE_BASE}/news/search`;
    params = new URLSearchParams({ q: query, count: '20', offset: String(offset) });
  } else {
    endpoint = `${BRAVE_BASE}/web/search`;
    params = new URLSearchParams({ q: query, count: '20', offset: String(offset), safesearch: 'moderate' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), BRAVE_TIMEOUT);

  try {
    const res = await fetch(`${endpoint}?${params}`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
        'X-Subscription-Token': apiKey,
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Brave API ${res.status}: ${errText.substring(0, 200)}`);
    }

    const data = await res.json();

    let transformed;
    if (braveCategory === 'images') transformed = transformImageResults(data);
    else if (braveCategory === 'videos') transformed = transformVideoResults(data);
    else if (braveCategory === 'news') transformed = transformNewsResults(data);
    else transformed = transformWebResults(data);

    return { body: JSON.stringify(transformed) };
  } catch (e) {
    clearTimeout(timeout);
    throw e;
  }
}

async function handleSuggestions(apiKey: string, query: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${BRAVE_BASE}/suggest/search?q=${encodeURIComponent(query)}&count=8`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'X-Subscription-Token': apiKey,
      },
    });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`Brave suggest ${res.status}`);

    const data = await res.json();
    const suggestions = (data.results || []).map((r: any) => r.query || r);
    return JSON.stringify(suggestions);
  } catch (e) {
    clearTimeout(timeout);
    throw e;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const allowed = isAllowedOrigin(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: allowed ? corsHeaders(allowed) : {},
      });
    }

    if (request.method !== 'GET') {
      return new Response('Method not allowed', { status: 405 });
    }

    if (!allowed) {
      return new Response('Forbidden', { status: 403 });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (path !== '/search' && path !== '/autocompleter') {
      return new Response(JSON.stringify({
        status: 'ok',
        provider: 'brave',
        configured: !!env.BRAVE_API_KEY,
      }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders(allowed) },
      });
    }

    if (!env.BRAVE_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'Search API not configured. Set BRAVE_API_KEY secret.', results: [] }),
        { status: 503, headers: { 'Content-Type': 'application/json', ...corsHeaders(allowed) } }
      );
    }

    try {
      if (path === '/autocompleter') {
        const query = url.searchParams.get('q') || '';
        const body = await handleSuggestions(env.BRAVE_API_KEY, query);
        return new Response(body, {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=300',
            ...corsHeaders(allowed),
          },
        });
      }

      const query = url.searchParams.get('q') || '';
      const category = url.searchParams.get('categories') || 'general';
      const page = parseInt(url.searchParams.get('pageno') || '1', 10);

      const { body } = await searchBrave(env.BRAVE_API_KEY, query, category, page);

      return new Response(body, {
        headers: {
          'Content-Type': 'application/json',
          'X-Search-Provider': 'brave',
          'Cache-Control': 'public, max-age=300',
          ...corsHeaders(allowed),
        },
      });
    } catch (e) {
      return new Response(
        JSON.stringify({ error: (e as Error).message, results: [] }),
        {
          status: 502,
          headers: { 'Content-Type': 'application/json', ...corsHeaders(allowed) },
        }
      );
    }
  },
};
