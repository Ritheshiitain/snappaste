import { Router } from 'express';
import { z } from 'zod';
import {
  createPaste,
  listPastes,
  getPaste,
  deletePaste,
} from '../controllers/pasteController';
import { createPasteRateLimiter } from '../middleware/rateLimiter';
import { validateBody, validateQuery } from '../middleware/validate';

const router = Router();

// ─── Zod Schemas ─────────────────────────────────────────────

const CreatePasteSchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().min(1, 'Content is required').max(500_000, 'Content too large (max 500,000 chars)'),
  language: z.string().max(50).optional().default('plaintext'),
  expiresIn: z.enum(['1h', '1d', '7d', 'never']).optional().default('never'),
});

const ListPastesSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

// ─── Routes ──────────────────────────────────────────────────

/**
 * @openapi
 * /api/pastes:
 *   post:
 *     summary: Create a new paste
 *     tags: [Pastes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePasteBody'
 *     responses:
 *       201:
 *         description: Paste created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paste'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       429:
 *         description: Rate limit exceeded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 */
router.post(
  '/',
  createPasteRateLimiter,
  validateBody(CreatePasteSchema),
  createPaste
);

/**
 * @openapi
 * /api/pastes:
 *   get:
 *     summary: List recent pastes (paginated)
 *     description: Returns non-expired pastes sorted by createdAt descending. Content is truncated to a snippet.
 *     tags: [Pastes]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20, maximum: 100 }
 *     responses:
 *       200:
 *         description: Paginated list of pastes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PasteListItem'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page: { type: integer }
 *                     limit: { type: integer }
 *                     total: { type: integer }
 *                     totalPages: { type: integer }
 */
router.get('/', validateQuery(ListPastesSchema), listPastes);

/**
 * @openapi
 * /api/pastes/{id}:
 *   get:
 *     summary: Get a single paste by ID
 *     description: Returns the full paste. Increments the view counter. Returns 404 if not found or expired.
 *     tags: [Pastes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: The requested paste
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Paste'
 *       404:
 *         description: Paste not found or expired
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 */
router.get('/:id', getPaste);

/**
 * @openapi
 * /api/pastes/{id}:
 *   delete:
 *     summary: Delete a paste
 *     description: Requires the X-Owner-Token header to match the paste's ownerToken. Returns 403 on mismatch.
 *     tags: [Pastes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: header
 *         name: X-Owner-Token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Paste deleted successfully
 *       403:
 *         description: Invalid owner token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 *       404:
 *         description: Paste not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiError'
 */
router.delete('/:id', deletePaste);

export { router as pastesRouter };
