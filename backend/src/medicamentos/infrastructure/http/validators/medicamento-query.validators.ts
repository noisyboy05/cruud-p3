import { UpdateMedicamentoDto } from '../../../application/dtos/medicamento.dto';
import { validateCreateMedicamentoBody } from './medicamento.validators';

export function validateUpdateMedicamentoBody(body: unknown): UpdateMedicamentoDto {
  return validateCreateMedicamentoBody(body);
}

export function validateListMedicamentosQuery(query: Record<string, unknown>): {
  page?: number;
  limit?: number;
  nombre?: string;
  categoriaId?: string;
} {
  const page = query.page ? Number(query.page) : undefined;
  const limit = query.limit ? Number(query.limit) : undefined;

  if (page !== undefined && (Number.isNaN(page) || page < 1)) {
    throw new Error('El parámetro "page" debe ser un entero positivo.');
  }

  if (limit !== undefined && (Number.isNaN(limit) || limit < 1)) {
    throw new Error('El parámetro "limit" debe ser un entero positivo.');
  }

  return {
    page,
    limit,
    nombre: typeof query.nombre === 'string' ? query.nombre : undefined,
    categoriaId: typeof query.categoriaId === 'string' ? query.categoriaId : undefined,
  };
}
