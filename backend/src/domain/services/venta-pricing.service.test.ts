import { describe, expect, it } from 'vitest';

import { VentaLinea } from '../entities/venta-linea.entity';
import { VentaPricingService } from './venta-pricing.service';

describe('VentaPricingService', () => {
  const service = new VentaPricingService();

  it('calcula subtotal con dos decimales', () => {
    expect(service.calcularSubtotal(3, 3333.33)).toBe(9999.99);
  });

  it('calcula total sumando subtotales de líneas', () => {
    const lineas = [
      VentaLinea.create({ medicamentoId: 'a', cantidad: 1, precioUnitario: 1000, subtotal: 1000 }),
      VentaLinea.create({ medicamentoId: 'b', cantidad: 2, precioUnitario: 500, subtotal: 1000 }),
    ];

    expect(service.calcularTotal(lineas)).toBe(2000);
  });

  it('rechaza cantidad inválida', () => {
    expect(() => service.calcularSubtotal(0, 1000)).toThrow();
  });

  it('rechaza total sin líneas', () => {
    expect(() => service.calcularTotal([])).toThrow();
  });
});
