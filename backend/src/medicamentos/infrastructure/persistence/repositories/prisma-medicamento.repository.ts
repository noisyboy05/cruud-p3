import { Prisma } from '@prisma/client';

import { Medicamento } from '../../../../domain/entities/medicamento.entity';
import { MedicamentoAlertaEstado } from '../../../../domain/enums/medicamento-alerta-estado.enum';
import {
  MedicamentoFilters,
  MedicamentoRepository,
  PaginatedResult,
} from '../../../../domain/ports/medicamento.repository';
import { MedicamentoEstadoService } from '../../../../domain/services/medicamento-estado.service';
import { prisma } from '../../../../infrastructure/persistence/prisma/client';
import { mapMedicamentoToDomain, mapMedicamentoToPersistence } from '../mappers/medicamento.mapper';

export class PrismaMedicamentoRepository implements MedicamentoRepository {
  private readonly estadoService = new MedicamentoEstadoService();

  async findById(id: string): Promise<Medicamento | null> {
    const record = await prisma.medicamento.findUnique({ where: { id } });
    return record ? mapMedicamentoToDomain(record) : null;
  }

  async findByIds(ids: string[]): Promise<Medicamento[]> {
    if (ids.length === 0) return [];

    const records = await prisma.medicamento.findMany({
      where: { id: { in: ids }, deletedAt: null },
    });

    return records.map((record) => mapMedicamentoToDomain(record));
  }

  async findBySku(sku: string): Promise<Medicamento | null> {
    const record = await prisma.medicamento.findUnique({ where: { sku } });
    return record ? mapMedicamentoToDomain(record) : null;
  }

  async findPaginated(
    filters: MedicamentoFilters,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Medicamento>> {
    const where: Prisma.MedicamentoWhereInput = {};

    if (!filters.incluirEliminados) {
      where.deletedAt = null;
    }

    if (filters.nombre) {
      where.nombre = { contains: filters.nombre, mode: 'insensitive' };
    }

    if (filters.categoriaId) {
      where.categoriaId = filters.categoriaId;
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      prisma.medicamento.findMany({
        where,
        skip,
        take: limit,
        orderBy: { nombre: 'asc' },
      }),
      prisma.medicamento.count({ where }),
    ]);

    return {
      items: records.map((record) => mapMedicamentoToDomain(record)),
      total,
      page,
      limit,
    };
  }

  async save(medicamento: Medicamento): Promise<void> {
    await prisma.medicamento.create({
      data: mapMedicamentoToPersistence(medicamento),
    });
  }

  async update(medicamento: Medicamento): Promise<void> {
    await prisma.medicamento.update({
      where: { id: medicamento.id },
      data: mapMedicamentoToPersistence(medicamento),
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.medicamento.delete({ where: { id } });
  }

  async softDelete(id: string, deletedAt: Date): Promise<void> {
    await prisma.medicamento.update({
      where: { id },
      data: { deletedAt },
    });
  }

  async countByAlertaEstado(
    estado: MedicamentoAlertaEstado,
    fechaReferencia: Date,
  ): Promise<number> {
    const records = await prisma.medicamento.findMany({
      where: { deletedAt: null },
    });

    return records.filter((record) => {
      const medicamento = mapMedicamentoToDomain(record);
      const alertas = this.estadoService.evaluarAlertas(medicamento, fechaReferencia);
      return alertas.includes(estado);
    }).length;
  }

  async existsVentasAsociadas(medicamentoId: string): Promise<boolean> {
    const count = await prisma.ventaLinea.count({ where: { medicamentoId } });
    return count > 0;
  }
}
