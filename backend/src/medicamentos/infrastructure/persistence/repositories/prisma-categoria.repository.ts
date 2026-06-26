import { Categoria } from '../../../../domain/entities/categoria.entity';
import { CategoriaRepository } from '../../../../domain/ports/categoria.repository';
import { prisma } from '../../../../infrastructure/persistence/prisma/client';
import { mapCategoriaToDomain } from '../mappers/medicamento.mapper';

export class PrismaCategoriaRepository implements CategoriaRepository {
  async findAll(soloActivas = true): Promise<Categoria[]> {
    const records = await prisma.categoria.findMany({
      where: soloActivas ? { activa: true } : undefined,
      orderBy: { nombre: 'asc' },
    });

    return records.map(mapCategoriaToDomain);
  }

  async findById(id: string): Promise<Categoria | null> {
    const record = await prisma.categoria.findUnique({ where: { id } });
    return record ? mapCategoriaToDomain(record) : null;
  }

  async existsByNombre(nombre: string): Promise<boolean> {
    const count = await prisma.categoria.count({
      where: { nombre: { equals: nombre, mode: 'insensitive' } },
    });
    return count > 0;
  }
}
