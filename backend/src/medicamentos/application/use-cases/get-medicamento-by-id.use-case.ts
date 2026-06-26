import { MedicamentoNoEncontradoError } from '../../../domain/errors/medicamento-no-encontrado.error';
import { CategoriaRepository } from '../../../domain/ports/categoria.repository';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { MedicamentoResponseDto } from '../dtos/medicamento.dto';
import { toMedicamentoResponseDto } from '../mappers/medicamento-response.mapper';

export class GetMedicamentoByIdUseCase {
  constructor(
    private readonly medicamentoRepository: MedicamentoRepository,
    private readonly categoriaRepository: CategoriaRepository,
  ) {}

  async execute(id: string): Promise<MedicamentoResponseDto> {
    const medicamento = await this.medicamentoRepository.findById(id);

    if (!medicamento || medicamento.estaEliminado()) {
      throw new MedicamentoNoEncontradoError(id);
    }

    const categoria = await this.categoriaRepository.findById(medicamento.categoriaId);
    const categoriaNombre = categoria?.nombre ?? 'Sin categoría';

    return toMedicamentoResponseDto(medicamento, categoriaNombre);
  }
}
