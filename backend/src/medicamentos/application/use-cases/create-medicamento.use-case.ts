import { randomUUID } from 'crypto';

import { Medicamento } from '../../../domain/entities/medicamento.entity';
import { Sku } from '../../../domain/value-objects/sku.vo';
import { SkuDuplicadoError } from '../../../domain/errors/sku-duplicado.error';
import { CategoriaNoEncontradaError } from '../../../domain/errors/categoria-no-encontrada.error';
import { CategoriaRepository } from '../../../domain/ports/categoria.repository';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { CreateMedicamentoDto, MedicamentoResponseDto } from '../dtos/medicamento.dto';
import { toMedicamentoResponseDto } from '../mappers/medicamento-response.mapper';

export class CreateMedicamentoUseCase {
  constructor(
    private readonly medicamentoRepository: MedicamentoRepository,
    private readonly categoriaRepository: CategoriaRepository,
  ) {}

  async execute(dto: CreateMedicamentoDto): Promise<MedicamentoResponseDto> {
    const sku = Sku.create(dto.sku);
    const existing = await this.medicamentoRepository.findBySku(sku.toString());

    if (existing && !existing.estaEliminado()) {
      throw new SkuDuplicadoError(sku.toString());
    }

    const categoria = await this.categoriaRepository.findById(dto.categoriaId);

    if (!categoria) {
      throw new CategoriaNoEncontradaError(dto.categoriaId);
    }

    const medicamento = Medicamento.create({
      id: randomUUID(),
      sku,
      nombre: dto.nombre,
      categoriaId: dto.categoriaId,
      stock: dto.stock,
      precio: dto.precio,
      fechaCaducidad: new Date(dto.fechaCaducidad),
    });

    await this.medicamentoRepository.save(medicamento);

    return toMedicamentoResponseDto(medicamento, categoria.nombre);
  }
}
