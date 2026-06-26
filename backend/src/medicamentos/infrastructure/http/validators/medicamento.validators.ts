import { CreateMedicamentoDto } from '../../../application/dtos/medicamento.dto';

export function validateCreateMedicamentoBody(body: unknown): CreateMedicamentoDto {
  if (!body || typeof body !== 'object') {
    throw new Error('El cuerpo de la solicitud es inválido.');
  }

  const data = body as Record<string, unknown>;

  return {
    sku: assertString(data.sku, 'sku'),
    nombre: assertString(data.nombre, 'nombre'),
    categoriaId: assertString(data.categoriaId, 'categoriaId'),
    stock: assertInteger(data.stock, 'stock'),
    precio: assertNumber(data.precio, 'precio'),
    fechaCaducidad: assertString(data.fechaCaducidad, 'fechaCaducidad'),
  };
}

function assertString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`El campo "${field}" es obligatorio.`);
  }
  return value.trim();
}

function assertNumber(value: unknown, field: string): number {
  const parsed = typeof value === 'number' ? value : Number(value);

  if (Number.isNaN(parsed)) {
    throw new Error(`El campo "${field}" debe ser numérico.`);
  }

  return parsed;
}

function assertInteger(value: unknown, field: string): number {
  const numberValue = assertNumber(value, field);

  if (!Number.isInteger(numberValue)) {
    throw new Error(`El campo "${field}" debe ser un entero.`);
  }

  return numberValue;
}
