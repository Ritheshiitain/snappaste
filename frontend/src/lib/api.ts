import axios from 'axios';

/** Shared Axios instance pointing to the backend */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60_000, // 60 seconds to allow Render free tier to wake up
});

// ─── Types ────────────────────────────────────────────────────

export interface Paste {
  id: string;
  title: string | null;
  content: string;
  language: string;
  ownerToken: string;
  createdAt: string;
  expiresAt: string | null;
  views: number;
}

export interface PasteListItem {
  id: string;
  title: string | null;
  language: string;
  createdAt: string;
  expiresAt: string | null;
  views: number;
  snippet: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface CreatePastePayload {
  title?: string;
  content: string;
  language?: string;
  expiresIn?: '1h' | '1d' | '7d' | 'never';
}

// ─── API functions ────────────────────────────────────────────

/** Create a new paste */
export const createPaste = async (payload: CreatePastePayload): Promise<Paste> => {
  const { data } = await api.post<Paste>('/pastes', payload);
  return data;
};

/** Fetch a paginated list of recent pastes */
export const listPastes = async (page = 1, limit = 20): Promise<PaginatedResponse<PasteListItem>> => {
  const { data } = await api.get<PaginatedResponse<PasteListItem>>('/pastes', {
    params: { page, limit },
  });
  return data;
};

/** Fetch a single paste by ID */
export const getPaste = async (id: string): Promise<Paste> => {
  const { data } = await api.get<Paste>(`/pastes/${id}`);
  return data;
};

/** Delete a paste (requires ownerToken) */
export const deletePaste = async (id: string, ownerToken: string): Promise<void> => {
  await api.delete(`/pastes/${id}`, {
    headers: { 'X-Owner-Token': ownerToken },
  });
};
