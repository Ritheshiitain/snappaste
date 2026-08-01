import { useState, useEffect } from 'react';
import { listPastes, type PasteListItem, type PaginatedResponse } from '@/lib/api';

interface UsePastesResult {
  pastes: PasteListItem[];
  meta: PaginatedResponse<PasteListItem>['meta'] | null;
  loading: boolean;
  error: string | null;
}

/** Fetch a paginated list of recent pastes. Refetches on page/limit change. */
export const usePastes = (page = 1, limit = 20): UsePastesResult => {
  const [pastes, setPastes] = useState<PasteListItem[]>([]);
  const [meta, setMeta] = useState<PaginatedResponse<PasteListItem>['meta'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    listPastes(page, limit)
      .then(({ data, meta: m }) => {
        if (!cancelled) {
          setPastes(data);
          setMeta(m);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg =
            (err as { response?: { data?: { error?: { message?: string } } } })
              ?.response?.data?.error?.message ?? 'Failed to load pastes';
          setError(msg);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [page, limit]);

  return { pastes, meta, loading, error };
};
