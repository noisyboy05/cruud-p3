import { DomainError } from '../../../domain/errors/domain.error';
import { SkuDuplicadoError } from '../../../domain/errors/sku-duplicado.error';
import { StockInsuficienteError } from '../../../domain/errors/stock-insuficiente.error';
import { MedicamentoNoEncontradoError } from '../../../domain/errors/medicamento-no-encontrado.error';
import { CategoriaNoEncontradaError } from '../../../domain/errors/categoria-no-encontrada.error';
import { MedicamentoEliminadoError } from '../../../domain/errors/medicamento-eliminado.error';

export function mapDomainErrorToHttpStatus(error: DomainError): number {
  if (error instanceof SkuDuplicadoError) return 409;
  if (error instanceof StockInsuficienteError) return 422;
  if (error instanceof MedicamentoNoEncontradoError) return 404;
  if (error instanceof CategoriaNoEncontradaError) return 404;
  if (error instanceof MedicamentoEliminadoError) return 410;
  return 400;
}
