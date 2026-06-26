import { DomainError } from './domain.error';

export class MedicamentoEliminadoError extends DomainError {
  readonly code = 'MEDICAMENTO_ELIMINADO';

  constructor(id: string) {
    super(`El medicamento "${id}" fue eliminado y no puede operarse.`);
  }
}
