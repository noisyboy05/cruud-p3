import { Medicamento } from '../../../domain/entities/medicamento.entity';
import { Sku } from '../../../domain/value-objects/sku.vo';
import { SkuDuplicadoError } from '../../../domain/errors/sku-duplicado.error';
import { CategoriaNoEncontradaError } from '../../../domain/errors/categoria-no-encontrada.error';
import { MedicamentoNoEncontradoError } from '../../../domain/errors/medicamento-no-encontrado.error';
import { MedicamentoEliminadoError } from '../../../domain/errors/medicamento-eliminado.error';
import { CategoriaRepository } from '../../../domain/ports/categoria.repository';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { MedicamentoResponseDto, UpdateMedicamentoDto } from '../dtos/medicamento.dto';
import { toMedicamentoResponseDto } from '../mappers/medicamento-response.mapper';

export class UpdateMedicamentoUseCase {
  constructor(
    private readonly medicamentoRepository: MedicamentoRepository,
    private readonly categoriaRepository: CategoriaRepository,
  ) {}

  async execute(id: string, dto: UpdateMedicamentoDto): Promise<MedicamentoResponseDto> {
    const medicamento = await this.medicamentoRepository.findById(id);

    if (!medicamento) {
      throw new MedicamentoNoEncontradoError(id);
    }

    if (medicamento.estaEliminado()) {
      throw new MedicamentoEliminadoError(id);
    }

    const sku = Sku.create(dto.sku);

    if (sku.toString() !== medicamento.sku.toString()) {
      const existing = await this.medicamentoRepository.findBySku(sku.toString());

      if (existing && existing.id !== id && !existing.estaEliminado()) {
        throw new SkuDuplicadoError(sku.toString());
      }
    }

    const categoria = await this.categoriaRepository.findById(dto.categoriaId);

    if (!categoria) {
      throw new CategoriaNoEncontradaError(dto.categoriaId);
    }

    const updated = Medicamento.create({
      id: medicamento.id,
      sku,
      nombre: dto.nombre,
      categoriaId: dto.categoriaId,
      stock: dto.stock,
      precio: dto.precio,
      fechaCaducidad: new Date(dto.fechaCaducidad),
      deletedAt: medicamento.deletedAt,
    });

    await this.medicamentoRepository.update(updated);

    return toMedicamentoResponseDto(updated, categoria.nombre);
  }
}
