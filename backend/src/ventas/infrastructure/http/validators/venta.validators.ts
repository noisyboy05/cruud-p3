import { ProcessVentaDto } from '../../../application/dtos/venta.dto';

export function validateProcessVentaBody(body: unknown): ProcessVentaDto {
  if (!body || typeof body !== 'object') {
    throw new Error('El cuerpo de la solicitud es inválido.');
  }

  const data = body as Record<string, unknown>;

  if (!Array.isArray(data.lineas) || data.lineas.length === 0) {
    throw new Error('La venta debe incluir al menos una línea.');
  }

  const lineas = data.lineas.map((linea, index) => {
    if (!linea || typeof linea !== 'object') {
      throw new Error(`La línea ${index + 1} es inválida.`);
    }

    const item = linea as Record<string, unknown>;

    if (typeof item.medicamentoId !== 'string' || !item.medicamentoId.trim()) {
      throw new Error(`La línea ${index + 1} requiere medicamentoId.`);
    }

    const cantidad = Number(item.cantidad);

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error(`La línea ${index + 1} requiere cantidad entera positiva.`);
    }

    return {
      medicamentoId: item.medicamentoId.trim(),
      cantidad,
    };
  });

  return { lineas };
}
