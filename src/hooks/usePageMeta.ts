import { useEffect } from 'react';

interface PageMeta {
  title?: string;
  description?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  robots?: string;
}

function setMeta(name: string, content: string, attr = 'name') {
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

const BASE = 'https://search.dhurta.com';

export function usePageMeta(meta: PageMeta) {
  useEffect(() => {
    if (meta.title) document.title = meta.title;
    if (meta.description) {
      setMeta('description', meta.description);
      setMeta('og:description', meta.ogDescription ?? meta.description, 'property');
      setMeta('twitter:description', meta.ogDescription ?? meta.description);
    }
    if (meta.ogTitle) {
      setMeta('og:title', meta.ogTitle, 'property');
      setMeta('twitter:title', meta.ogTitle);
    }
    const url = meta.ogUrl ?? meta.canonical ?? BASE;
    setMeta('og:url', url, 'property');
    setMeta('twitter:url', url);
    if (meta.canonical) setCanonical(meta.canonical);
    if (meta.robots) setMeta('robots', meta.robots);
  }, [meta.title, meta.description, meta.canonical, meta.ogTitle, meta.ogDescription, meta.ogUrl, meta.robots]);
}
