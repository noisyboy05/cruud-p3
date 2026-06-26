import { Router } from 'express';

import { createMedicamentosController } from './medicamentos.factory';

export function createMedicamentosRouter(): Router {
  const controller = createMedicamentosController();
  const router = Router();

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}

export function createCategoriasRouter(): Router {
  const controller = createMedicamentosController();
  const router = Router();

  router.get('/', controller.listCategoriasHandler);

  return router;
}
