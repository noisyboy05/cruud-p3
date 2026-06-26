import cors from 'cors';
import express, { Express } from 'express';

import {
  createCategoriasRouter,
  createMedicamentosRouter,
} from '../../medicamentos/infrastructure/http/medicamentos.routes';
import { createAIRouter } from '../../ai/infrastructure/http/ai.routes';
import { createDashboardRouter } from '../../dashboard/infrastructure/http/dashboard.routes';
import { createVentasRouter } from '../../ventas/infrastructure/http/ventas.routes';
import { loadConfig } from '../../shared/config/env';
import { errorHandler } from './middlewares/error-handler';
import { healthRouter } from './routes/health.routes';

export function createServer(): Express {
  const config = loadConfig();
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.use('/api/health', healthRouter);
  app.use('/api/medicamentos', createMedicamentosRouter());
  app.use('/api/categorias', createCategoriasRouter());
  app.use('/api/ventas', createVentasRouter());
  app.use('/api/dashboard', createDashboardRouter());
  app.use('/api/ai', createAIRouter());

  app.use(errorHandler);

  return app;
}
