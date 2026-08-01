import { useState, useCallback } from 'react';

export interface MyPasteEntry {
  id: string;
  ownerToken: string;
}

const STORAGE_KEY = 'myPastes';

const readStorage = (): MyPasteEntry[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as MyPasteEntry[];
  } catch {
    return [];
  }
};

/**
 * Hook to manage the "My Pastes" list stored in localStorage.
 * Each entry is { id, ownerToken } — used to identify pastes the
 * current browser created and to authorize deletion.
 */
export const useMyPastes = () => {
  const [myPastes, setMyPastes] = useState<MyPasteEntry[]>(readStorage);

  const addPaste = useCallback((entry: MyPasteEntry) => {
    setMyPastes((prev) => {
      const next = [entry, ...prev.filter((p) => p.id !== entry.id)].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removePaste = useCallback((id: string) => {
    setMyPastes((prev) => {
      const next = prev.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const getToken = useCallback(
    (id: string): string | null =>
      myPastes.find((p) => p.id === id)?.ownerToken ?? null,
    [myPastes]
  );

  return { myPastes, addPaste, removePaste, getToken };
};
