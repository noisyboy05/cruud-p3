import { DomainError } from './domain.error';

export class SkuDuplicadoError extends DomainError {
  readonly code = 'SKU_DUPLICADO';

  constructor(sku: string) {
    super(`El SKU "${sku}" ya existe en el sistema.`);
  }
}
