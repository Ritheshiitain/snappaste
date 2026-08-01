import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * POST /api/map-messages
 * Drops a message for strangers at a specific latitude/longitude
 */
export const createMapMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { message, cardStyle, emoji, lat, lng } = req.body;

    const mapMessage = await prisma.mapMessage.create({
      data: {
        message,
        cardStyle: cardStyle || 'gold',
        emoji: emoji || '✉️',
        lat,
        lng,
      },
    });

    res.status(201).json(mapMessage);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/map-messages
 * Retrieves all active map messages
 */
export const listMapMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const messages = await prisma.mapMessage.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      take: 100, // Limit to recent 100 drops to avoid over-cluttering the map
    });

    res.json(messages);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/map-messages/random
 * Retrieves a single random map message
 */
export const getRandomMapMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const count = await prisma.mapMessage.count();
    if (count === 0) {
      res.json(null);
      return;
    }
    const randomIndex = Math.floor(Math.random() * count);
    const randomMessage = await prisma.mapMessage.findFirst({
      skip: randomIndex,
    });
    res.json(randomMessage);
  } catch (err) {
    next(err);
  }
};
