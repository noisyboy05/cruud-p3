import { MedicamentoNoEncontradoError } from '../../../domain/errors/medicamento-no-encontrado.error';
import { MedicamentoEliminadoError } from '../../../domain/errors/medicamento-eliminado.error';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';

export class DeleteMedicamentoUseCase {
  constructor(private readonly medicamentoRepository: MedicamentoRepository) {}

  async execute(id: string): Promise<void> {
    const medicamento = await this.medicamentoRepository.findById(id);

    if (!medicamento) {
      throw new MedicamentoNoEncontradoError(id);
    }

    if (medicamento.estaEliminado()) {
      throw new MedicamentoEliminadoError(id);
    }

    const tieneVentas = await this.medicamentoRepository.existsVentasAsociadas(id);

    if (tieneVentas) {
      await this.medicamentoRepository.softDelete(id, new Date());
      return;
    }

    await this.medicamentoRepository.delete(id);
  }
}
