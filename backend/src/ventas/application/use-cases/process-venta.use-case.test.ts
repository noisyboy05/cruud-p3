import { describe, expect, it, vi } from 'vitest';

import { Medicamento } from '../../../domain/entities/medicamento.entity';
import { MedicamentoEliminadoError } from '../../../domain/errors/medicamento-eliminado.error';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { Sku } from '../../../domain/value-objects/sku.vo';
import { VentaTransactionRepository } from '../ports/venta-transaction.repository';
import { ProcessVentaUseCase } from './process-venta.use-case';

function crearMedicamento(id: string, stock: number): Medicamento {
  return Medicamento.create({
    id,
    sku: Sku.create(`SKU-${id}`),
    nombre: `Med ${id}`,
    categoriaId: 'cat-1',
    stock,
    precio: 5000,
    fechaCaducidad: new Date(2027, 0, 1),
  });
}

describe('ProcessVentaUseCase', () => {
  it('rechaza venta sin líneas', async () => {
    const useCase = new ProcessVentaUseCase(
      {} as MedicamentoRepository,
      {} as VentaTransactionRepository,
    );

    await expect(useCase.execute({ lineas: [] })).rejects.toThrow();
  });

  it('rechaza medicamento eliminado', async () => {
    const eliminado = Medicamento.reconstitute({
      id: 'med-1',
      sku: Sku.create('SKU-1'),
      nombre: 'Eliminado',
      categoriaId: 'cat-1',
      stock: 5,
      precio: 1000,
      fechaCaducidad: new Date(2027, 0, 1),
      deletedAt: new Date(),
    });

    const medicamentoRepository: MedicamentoRepository = {
      findByIds: vi.fn().mockResolvedValue([eliminado]),
    } as unknown as MedicamentoRepository;

    const useCase = new ProcessVentaUseCase(medicamentoRepository, {} as VentaTransactionRepository);

    await expect(
      useCase.execute({ lineas: [{ medicamentoId: 'med-1', cantidad: 1 }] }),
    ).rejects.toBeInstanceOf(MedicamentoEliminadoError);
  });

  it('procesa venta válida y persiste transacción', async () => {
    const medicamento = crearMedicamento('med-1', 10);
    const medicamentoRepository: MedicamentoRepository = {
      findByIds: vi.fn().mockResolvedValue([medicamento]),
    } as unknown as MedicamentoRepository;

    const ventaTransactionRepository: VentaTransactionRepository = {
      saveWithStockUpdate: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new ProcessVentaUseCase(medicamentoRepository, ventaTransactionRepository);
    const result = await useCase.execute({ lineas: [{ medicamentoId: 'med-1', cantidad: 2 }] });

    expect(ventaTransactionRepository.saveWithStockUpdate).toHaveBeenCalledOnce();
    expect(result.total).toBe(10000);
    expect(result.lineas).toHaveLength(1);
  });
});
