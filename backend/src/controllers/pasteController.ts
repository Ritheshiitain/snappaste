import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { createError } from '../middleware/errorHandler';
import { generateOwnerToken, calculateExpiresAt, isExpired, truncate } from '../utils/helpers';

const prisma = new PrismaClient();

// ─── Types ────────────────────────────────────────────────────

interface CreatePasteBody {
  title?: string;
  content: string;
  language: string;
  expiresIn: '1h' | '1d' | '7d' | 'never';
}

interface ListPastesQuery {
  page: number;
  limit: number;
}

// ─── Controllers ─────────────────────────────────────────────

/**
 * POST /api/pastes
 * Creates a new paste. The ownerToken is generated server-side
 * and returned once so the client can store it in localStorage.
 */
export const createPaste = async (
  req: Request<unknown, unknown, CreatePasteBody>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { title, content, language, expiresIn } = req.body;

    const paste = await prisma.paste.create({
      data: {
        title: title ?? null,
        content,
        language,
        ownerToken: generateOwnerToken(),
        expiresAt: calculateExpiresAt(expiresIn),
      },
    });

    res.status(201).json(paste);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/pastes
 * Returns a paginated list of non-expired pastes (newest first).
 * Content is replaced by a short snippet to keep payloads small.
 */
export const listPastes = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Zod validateQuery middleware has already coerced these to numbers
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const now = new Date();

    const [pastes, total] = await Promise.all([
      prisma.paste.findMany({
        where: {
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          language: true,
          createdAt: true,
          expiresAt: true,
          views: true,
          content: true, // needed for snippet; excluded below
        },
      }),
      prisma.paste.count({
        where: {
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
      }),
    ]);

    const data = pastes.map(({ content, ...rest }) => ({
      ...rest,
      snippet: truncate(content, 200),
    }));

    res.json({
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/pastes/:id
 * Returns the full paste and increments the view counter.
 * Returns 404 if the paste does not exist or has expired.
 */
export const getPaste = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const paste = await prisma.paste.findUnique({ where: { id } });

    if (!paste || isExpired(paste.expiresAt)) {
      next(createError('Paste not found or has expired', 404, 'PASTE_NOT_FOUND'));
      return;
    }

    // Increment views asynchronously — don't block the response
    prisma.paste.update({
      where: { id },
      data: { views: { increment: 1 } },
    }).catch((err: unknown) => console.error('Failed to increment views:', err));

    res.json({ ...paste, views: paste.views + 1 });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/pastes/:id
 * Requires the X-Owner-Token header to match the paste's ownerToken.
 * Returns 403 on mismatch, 404 if not found.
 */
export const deletePaste = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const ownerToken = req.headers['x-owner-token'];

    if (!ownerToken || typeof ownerToken !== 'string') {
      next(createError('X-Owner-Token header is required', 403, 'MISSING_TOKEN'));
      return;
    }

    const paste = await prisma.paste.findUnique({ where: { id } });

    if (!paste) {
      next(createError('Paste not found', 404, 'PASTE_NOT_FOUND'));
      return;
    }

    if (paste.ownerToken !== ownerToken) {
      next(createError('Invalid owner token', 403, 'INVALID_TOKEN'));
      return;
    }

    await prisma.paste.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
