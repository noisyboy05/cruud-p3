import { VentaLinea } from '../entities/venta-linea.entity';

export class VentaPricingService {
  calcularSubtotal(cantidad: number, precioUnitario: number): number {
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad debe ser un entero positivo.');
    }

    if (precioUnitario <= 0) {
      throw new Error('El precio unitario debe ser mayor a cero.');
    }

    return this.redondear(cantidad * precioUnitario);
  }

  calcularTotal(lineas: VentaLinea[]): number {
    if (lineas.length === 0) {
      throw new Error('No se puede calcular el total sin líneas de venta.');
    }

    const total = lineas.reduce((acumulado, linea) => acumulado + linea.subtotal, 0);

    return this.redondear(total);
  }

  private redondear(valor: number): number {
    return Math.round(valor * 100) / 100;
  }
}
