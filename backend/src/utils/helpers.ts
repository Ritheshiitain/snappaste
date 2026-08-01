import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a cryptographically random owner token (UUID v4).
 * Stored in the client's localStorage to authorize future deletions.
 */
export const generateOwnerToken = (): string => uuidv4();

/**
 * Calculate an absolute expiration Date from a relative duration string.
 * Returns null for 'never' (meaning no expiry).
 */
export const calculateExpiresAt = (expiresIn: string): Date | null => {
  const now = Date.now();
  switch (expiresIn) {
    case '1h':
      return new Date(now + 60 * 60 * 1000);
    case '1d':
      return new Date(now + 24 * 60 * 60 * 1000);
    case '7d':
      return new Date(now + 7 * 24 * 60 * 60 * 1000);
    case 'never':
    default:
      return null;
  }
};

/**
 * Returns true if the given expiresAt date is in the past.
 * null expiresAt means "never expires" → always returns false.
 */
export const isExpired = (expiresAt: Date | null): boolean => {
  if (!expiresAt) return false;
  return new Date() > expiresAt;
};

/**
 * Truncate a string to maxLen characters, appending '…' if truncated.
 */
export const truncate = (str: string, maxLen: number): string => {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '…';
};
