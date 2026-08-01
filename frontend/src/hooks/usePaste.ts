import { useState, useEffect } from 'react';
import { getPaste, type Paste } from '@/lib/api';

interface UsePasteResult {
  paste: Paste | null;
  loading: boolean;
  error: string | null;
}

/** Fetch a single paste by ID. Refetches whenever the id changes. */
export const usePaste = (id: string | undefined): UsePasteResult => {
  const [paste, setPaste] = useState<Paste | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError('No paste ID provided');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setPaste(null);

    getPaste(id)
      .then((data) => {
        if (!cancelled) {
          setPaste(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg =
            (err as { response?: { data?: { error?: { message?: string } } } })
              ?.response?.data?.error?.message ?? 'Failed to load paste';
          setError(msg);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [id]);

  return { paste, loading, error };
};
