import { DomainError } from './domain.error';

export class MedicamentoNoEncontradoError extends DomainError {
  readonly code = 'MEDICAMENTO_NO_ENCONTRADO';

  constructor(id: string) {
    super(`Medicamento con id "${id}" no encontrado.`);
  }
}
