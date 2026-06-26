import { DomainError } from './domain.error';

export class StockInsuficienteError extends DomainError {
  readonly code = 'STOCK_INSUFICIENTE';

  constructor(medicamentoId: string, solicitado: number, disponible: number) {
    super(
      `Stock insuficiente para el medicamento "${medicamentoId}". Solicitado: ${solicitado}, disponible: ${disponible}.`,
    );
  }
}
