import { describe, expect, it, vi } from 'vitest';

import { Medicamento } from '../../../domain/entities/medicamento.entity';
import { MedicamentoEliminadoError } from '../../../domain/errors/medicamento-eliminado.error';
import { MedicamentoNoEncontradoError } from '../../../domain/errors/medicamento-no-encontrado.error';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { Sku } from '../../../domain/value-objects/sku.vo';
import { DeleteMedicamentoUseCase } from './delete-medicamento.use-case';

function crearMedicamento(id: string, deletedAt: Date | null = null): Medicamento {
  return Medicamento.reconstitute({
    id,
    sku: Sku.create(`SKU-${id}`),
    nombre: 'Medicamento',
    categoriaId: 'cat-1',
    stock: 10,
    precio: 1000,
    fechaCaducidad: new Date(2027, 0, 1),
    deletedAt,
  });
}

describe('DeleteMedicamentoUseCase', () => {
  it('hace soft delete si el medicamento tiene ventas asociadas', async () => {
    const medicamento = crearMedicamento('med-1');
    const repository: MedicamentoRepository = {
      findById: vi.fn().mockResolvedValue(medicamento),
      existsVentasAsociadas: vi.fn().mockResolvedValue(true),
      softDelete: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn(),
    } as unknown as MedicamentoRepository;

    const useCase = new DeleteMedicamentoUseCase(repository);
    await useCase.execute('med-1');

    expect(repository.softDelete).toHaveBeenCalledOnce();
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('hace hard delete si no tiene ventas asociadas', async () => {
    const medicamento = crearMedicamento('med-1');
    const repository: MedicamentoRepository = {
      findById: vi.fn().mockResolvedValue(medicamento),
      existsVentasAsociadas: vi.fn().mockResolvedValue(false),
      softDelete: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
    } as unknown as MedicamentoRepository;

    const useCase = new DeleteMedicamentoUseCase(repository);
    await useCase.execute('med-1');

    expect(repository.delete).toHaveBeenCalledOnce();
    expect(repository.softDelete).not.toHaveBeenCalled();
  });

  it('lanza error si el medicamento no existe', async () => {
    const repository: MedicamentoRepository = {
      findById: vi.fn().mockResolvedValue(null),
    } as unknown as MedicamentoRepository;

    const useCase = new DeleteMedicamentoUseCase(repository);

    await expect(useCase.execute('med-x')).rejects.toBeInstanceOf(MedicamentoNoEncontradoError);
  });

  it('lanza error si el medicamento ya está eliminado', async () => {
    const repository: MedicamentoRepository = {
      findById: vi.fn().mockResolvedValue(crearMedicamento('med-1', new Date())),
    } as unknown as MedicamentoRepository;

    const useCase = new DeleteMedicamentoUseCase(repository);

    await expect(useCase.execute('med-1')).rejects.toBeInstanceOf(MedicamentoEliminadoError);
  });
});
