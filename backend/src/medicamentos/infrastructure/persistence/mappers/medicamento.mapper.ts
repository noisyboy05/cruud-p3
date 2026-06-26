import { Categoria as PrismaCategoria, Medicamento as PrismaMedicamento, Prisma } from '@prisma/client';

import { Categoria } from '../../../../domain/entities/categoria.entity';
import { Medicamento } from '../../../../domain/entities/medicamento.entity';
import { Sku } from '../../../../domain/value-objects/sku.vo';

export function mapCategoriaToDomain(record: PrismaCategoria): Categoria {
  return Categoria.reconstitute({
    id: record.id,
    nombre: record.nombre,
    activa: record.activa,
  });
}

export function mapMedicamentoToDomain(
  record: PrismaMedicamento & { categoria?: PrismaCategoria },
): Medicamento {
  return Medicamento.reconstitute({
    id: record.id,
    sku: Sku.create(record.sku),
    nombre: record.nombre,
    categoriaId: record.categoriaId,
    stock: record.stock,
    precio: Number(record.precio),
    fechaCaducidad: record.fechaCaducidad,
    deletedAt: record.deletedAt,
  });
}

export function mapMedicamentoToPersistence(
  medicamento: Medicamento,
): Omit<PrismaMedicamento, 'createdAt' | 'updatedAt'> {
  return {
    id: medicamento.id,
    sku: medicamento.sku.toString(),
    nombre: medicamento.nombre,
    categoriaId: medicamento.categoriaId,
    stock: medicamento.stock,
    precio: new Prisma.Decimal(medicamento.precio),
    fechaCaducidad: medicamento.fechaCaducidad,
    deletedAt: medicamento.deletedAt,
  };
}
