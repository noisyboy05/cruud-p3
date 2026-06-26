import { DomainError } from './domain.error';

export class CategoriaNoEncontradaError extends DomainError {
  readonly code = 'CATEGORIA_NO_ENCONTRADA';

  constructor(id: string) {
    super(`Categoría con id "${id}" no encontrada.`);
  }
}
