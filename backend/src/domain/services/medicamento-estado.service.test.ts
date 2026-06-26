import { describe, expect, it } from 'vitest';

import { Medicamento } from '../entities/medicamento.entity';
import { MedicamentoAlertaEstado } from '../enums/medicamento-alerta-estado.enum';
import { Sku } from '../value-objects/sku.vo';
import { MedicamentoEstadoService } from './medicamento-estado.service';

function crearMedicamento(stock: number, fechaCaducidad: Date): Medicamento {
  return Medicamento.create({
    id: 'med-1',
    sku: Sku.create('SKU-TEST'),
    nombre: 'Medicamento prueba',
    categoriaId: 'cat-1',
    stock,
    precio: 1000,
    fechaCaducidad,
  });
}

describe('MedicamentoEstadoService', () => {
  const service = new MedicamentoEstadoService();
  const hoy = new Date(2026, 5, 25);

  it('marca stock crítico cuando stock es menor a 10', () => {
    const alertas = service.evaluarAlertas(crearMedicamento(9, new Date(2027, 0, 1)), hoy);

    expect(alertas).toContain(MedicamentoAlertaEstado.STOCK_CRITICO);
  });

  it('no marca stock crítico cuando stock es 10 o más', () => {
    const alertas = service.evaluarAlertas(crearMedicamento(10, new Date(2027, 0, 1)), hoy);

    expect(alertas).not.toContain(MedicamentoAlertaEstado.STOCK_CRITICO);
  });

  it('marca vencimiento próximo a 30 días o menos', () => {
    const alertas = service.evaluarAlertas(
      crearMedicamento(20, new Date(2026, 6, 25)),
      hoy,
    );

    expect(alertas).toContain(MedicamentoAlertaEstado.VENCIMIENTO_PROXIMO);
  });

  it('no marca vencimiento próximo cuando faltan más de 30 días', () => {
    const alertas = service.evaluarAlertas(
      crearMedicamento(20, new Date(2026, 7, 26)),
      hoy,
    );

    expect(alertas).not.toContain(MedicamentoAlertaEstado.VENCIMIENTO_PROXIMO);
  });
});
