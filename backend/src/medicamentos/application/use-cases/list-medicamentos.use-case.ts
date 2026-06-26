import { CategoriaRepository } from '../../../domain/ports/categoria.repository';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import {
  ListMedicamentosQueryDto,
  PaginatedMedicamentosResponseDto,
} from '../dtos/medicamento.dto';
import { toMedicamentoResponseDto } from '../mappers/medicamento-response.mapper';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export class ListMedicamentosUseCase {
  constructor(
    private readonly medicamentoRepository: MedicamentoRepository,
    private readonly categoriaRepository: CategoriaRepository,
  ) {}

  async execute(query: ListMedicamentosQueryDto): Promise<PaginatedMedicamentosResponseDto> {
    const page = query.page && query.page > 0 ? query.page : DEFAULT_PAGE;
    const limit = query.limit && query.limit > 0 ? query.limit : DEFAULT_LIMIT;

    const result = await this.medicamentoRepository.findPaginated(
      {
        nombre: query.nombre?.trim() || undefined,
        categoriaId: query.categoriaId || undefined,
        incluirEliminados: false,
      },
      page,
      limit,
    );

    const categorias = await this.categoriaRepository.findAll(false);
    const categoriasPorId = new Map(categorias.map((c) => [c.id, c.nombre]));
    const fechaReferencia = new Date();

    return {
      items: result.items.map((medicamento) =>
        toMedicamentoResponseDto(
          medicamento,
          categoriasPorId.get(medicamento.categoriaId) ?? 'Sin categoría',
          fechaReferencia,
        ),
      ),
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }
}
