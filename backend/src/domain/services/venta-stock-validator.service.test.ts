import { describe, expect, it } from 'vitest';

import { Medicamento } from '../entities/medicamento.entity';
import { VentaLinea } from '../entities/venta-linea.entity';
import { MedicamentoNoEncontradoError } from '../errors/medicamento-no-encontrado.error';
import { StockInsuficienteError } from '../errors/stock-insuficiente.error';
import { Sku } from '../value-objects/sku.vo';
import { VentaStockValidatorService } from './venta-stock-validator.service';

function crearMedicamento(id: string, stock: number): Medicamento {
  return Medicamento.create({
    id,
    sku: Sku.create(`SKU-${id}`),
    nombre: `Med ${id}`,
    categoriaId: 'cat-1',
    stock,
    precio: 1000,
    fechaCaducidad: new Date(2027, 0, 1),
  });
}

describe('VentaStockValidatorService', () => {
  const service = new VentaStockValidatorService();

  it('agrupa líneas duplicadas del mismo medicamento', () => {
    const medicamento = crearMedicamento('med-1', 4);
    const lineas = [
      VentaLinea.create({ medicamentoId: 'med-1', cantidad: 2, precioUnitario: 1000, subtotal: 2000 }),
      VentaLinea.create({ medicamentoId: 'med-1', cantidad: 3, precioUnitario: 1000, subtotal: 3000 }),
    ];

    expect(() => service.validarStockSuficiente(lineas, [medicamento])).toThrow(StockInsuficienteError);
  });

  it('lanza MedicamentoNoEncontradoError si falta el medicamento', () => {
    const lineas = [
      VentaLinea.create({ medicamentoId: 'med-x', cantidad: 1, precioUnitario: 1000, subtotal: 1000 }),
    ];

    expect(() => service.validarStockSuficiente(lineas, [])).toThrow(MedicamentoNoEncontradoError);
  });

  it('permite venta cuando hay stock suficiente', () => {
    const medicamento = crearMedicamento('med-1', 10);
    const lineas = [
      VentaLinea.create({ medicamentoId: 'med-1', cantidad: 4, precioUnitario: 1000, subtotal: 4000 }),
    ];

    expect(() => service.validarStockSuficiente(lineas, [medicamento])).not.toThrow();
  });
});
