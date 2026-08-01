import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../middleware/validate';
import { createMapMessage, listMapMessages, getRandomMapMessage } from '../controllers/mapMessageController';

const router = Router();

const createMapMessageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(300, 'Message cannot exceed 300 characters'),
  cardStyle: z.string().default('gold'),
  emoji: z.string().default('✉️'),
  lat: z.number().min(-90).max(90, 'Latitude must be between -90 and 90').optional(),
  lng: z.number().min(-180).max(180, 'Longitude must be between -180 and 180').optional(),
});

/**
 * @openapi
 * /api/map-messages:
 *   post:
 *     summary: Drop a message on the strangers map
 *     tags:
 *       - MapMessages
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 maxLength: 300
 *               cardStyle:
 *                 type: string
 *                 default: gold
 *               emoji:
 *                 type: string
 *                 default: ✉️
 *               lat:
 *                 type: number
 *               lng:
 *                 type: number
 *     responses:
 *       201:
 *         description: Message successfully dropped
 *       400:
 *         description: Validation error
 *   get:
 *     summary: Get all active map messages
 *     tags:
 *       - MapMessages
 *     responses:
 *       200:
 *         description: List of active map messages
 * /api/map-messages/random:
 *   get:
 *     summary: Get a random message left by a stranger
 *     tags:
 *       - MapMessages
 *     responses:
 *       200:
 *         description: A random map message or null
 */
router.post('/', validateBody(createMapMessageSchema), createMapMessage);
router.get('/random', getRandomMapMessage);
router.get('/', listMapMessages);

export default router;
