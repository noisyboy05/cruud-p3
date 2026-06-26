import { CategoriaRepository } from '../../../domain/ports/categoria.repository';
import { CategoriaResponseDto } from '../dtos/medicamento.dto';

export class ListCategoriasUseCase {
  constructor(private readonly categoriaRepository: CategoriaRepository) {}

  async execute(): Promise<CategoriaResponseDto[]> {
    const categorias = await this.categoriaRepository.findAll(true);

    return categorias.map((categoria) => ({
      id: categoria.id,
      nombre: categoria.nombre,
      activa: categoria.activa,
    }));
  }
}
