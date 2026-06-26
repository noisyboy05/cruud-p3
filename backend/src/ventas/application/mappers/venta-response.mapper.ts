import { Venta } from '../../../domain/entities/venta.entity';
import { VentaResponseDto } from '../dtos/venta.dto';

export function toVentaResponseDto(venta: Venta): VentaResponseDto {
  return {
    id: venta.id,
    fecha: venta.fecha.toISOString(),
    total: venta.total,
    lineas: venta.lineas.map((linea) => ({
      medicamentoId: linea.medicamentoId,
      cantidad: linea.cantidad,
      precioUnitario: linea.precioUnitario,
      subtotal: linea.subtotal,
    })),
  };
}
