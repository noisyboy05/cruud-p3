import { Router } from 'express';

import { PrismaMedicamentoRepository } from '../../../medicamentos/infrastructure/persistence/repositories/prisma-medicamento.repository';
import { ProcessVentaUseCase } from '../../application/use-cases/process-venta.use-case';
import { PrismaVentaTransactionRepository } from '../persistence/repositories/prisma-venta-transaction.repository';
import { VentasController } from './ventas.controller';

export function createVentasRouter(): Router {
  const controller = new VentasController(
    new ProcessVentaUseCase(
      new PrismaMedicamentoRepository(),
      new PrismaVentaTransactionRepository(),
    ),
  );

  const router = Router();
  router.post('/', controller.create);

  return router;
}
