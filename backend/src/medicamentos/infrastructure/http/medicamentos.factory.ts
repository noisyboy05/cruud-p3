import { CreateMedicamentoUseCase } from '../../application/use-cases/create-medicamento.use-case';
import { UpdateMedicamentoUseCase } from '../../application/use-cases/update-medicamento.use-case';
import { DeleteMedicamentoUseCase } from '../../application/use-cases/delete-medicamento.use-case';
import { GetMedicamentoByIdUseCase } from '../../application/use-cases/get-medicamento-by-id.use-case';
import { ListMedicamentosUseCase } from '../../application/use-cases/list-medicamentos.use-case';
import { ListCategoriasUseCase } from '../../application/use-cases/list-categorias.use-case';
import { PrismaCategoriaRepository } from '../persistence/repositories/prisma-categoria.repository';
import { PrismaMedicamentoRepository } from '../persistence/repositories/prisma-medicamento.repository';
import { MedicamentosController } from './medicamentos.controller';

export function createMedicamentosController(): MedicamentosController {
  const medicamentoRepository = new PrismaMedicamentoRepository();
  const categoriaRepository = new PrismaCategoriaRepository();

  return new MedicamentosController(
    new CreateMedicamentoUseCase(medicamentoRepository, categoriaRepository),
    new UpdateMedicamentoUseCase(medicamentoRepository, categoriaRepository),
    new DeleteMedicamentoUseCase(medicamentoRepository),
    new GetMedicamentoByIdUseCase(medicamentoRepository, categoriaRepository),
    new ListMedicamentosUseCase(medicamentoRepository, categoriaRepository),
    new ListCategoriasUseCase(categoriaRepository),
  );
}
