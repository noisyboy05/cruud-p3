const TOP_MEDICAMENTOS_LIMIT = 5;

export function validateTopMedicamentosQuery(query: Record<string, unknown>): number {
  if (query.limit === undefined || query.limit === '') {
    return TOP_MEDICAMENTOS_LIMIT;
  }

  const raw = query.limit;
  const limit = typeof raw === 'string' ? Number.parseInt(raw, 10) : Number(raw);

  if (!Number.isInteger(limit) || limit <= 0 || limit > TOP_MEDICAMENTOS_LIMIT) {
    throw new Error(`El parámetro limit debe ser un entero entre 1 y ${TOP_MEDICAMENTOS_LIMIT}.`);
  }

  return limit;
}
