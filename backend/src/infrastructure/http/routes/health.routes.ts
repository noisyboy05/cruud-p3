import { Router, Request, Response } from 'express';

import { checkDatabaseConnection } from '../../persistence/prisma/client';

export const healthRouter = Router();

healthRouter.get('/', async (_req: Request, res: Response) => {
  const timestamp = new Date().toISOString();

  try {
    await checkDatabaseConnection();

    res.status(200).json({
      status: 'ok',
      service: 'pharmadash-api',
      database: 'connected',
      timestamp,
    });
  } catch (error) {
    console.error('[health] database check failed:', error);

    res.status(503).json({
      status: 'degraded',
      service: 'pharmadash-api',
      database: 'disconnected',
      timestamp,
    });
  }
});
