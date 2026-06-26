import { Router } from 'express';

import { PrismaMedicamentoRepository } from '../../../medicamentos/infrastructure/persistence/repositories/prisma-medicamento.repository';
import { GetDashboardKpisUseCase } from '../../application/use-cases/get-dashboard-kpis.use-case';
import { GetTopMedicamentosVendidosUseCase } from '../../application/use-cases/get-top-medicamentos-vendidos.use-case';
import { PrismaDashboardQueryRepository } from '../persistence/repositories/prisma-dashboard-query.repository';
import { DashboardController } from './dashboard.controller';

export function createDashboardRouter(): Router {
  const dashboardQuery = new PrismaDashboardQueryRepository();
  const medicamentoRepository = new PrismaMedicamentoRepository();

  const controller = new DashboardController(
    new GetDashboardKpisUseCase(dashboardQuery, medicamentoRepository),
    new GetTopMedicamentosVendidosUseCase(dashboardQuery),
  );

  const router = Router();
  router.get('/kpis', controller.getKpis);
  router.get('/top-medicamentos', controller.getTopMedicamentos);

  return router;
}
