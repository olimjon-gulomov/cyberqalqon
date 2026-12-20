'use client';
import { useEffect, useState } from 'react';

/**
 * The page's query string, or null until it is known.
 *
 * Reading `window.location` while rendering is wrong twice over in this static
 * export: the prerendered HTML has no query (so hydration mismatches), and on
 * an in-app link Next renders the new page *before* it updates the address
 * bar, so the old page's query is read. Next writes the new URL in an
 * insertion effect, which runs before this effect, so here it is current.
 */
export function useQuery(): URLSearchParams | null {
  const [query, setQuery] = useState<URLSearchParams | null>(null);
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search));
  }, []);
  return query;
}
