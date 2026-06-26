import { Medicamento } from '../entities/medicamento.entity';
import { MedicamentoAlertaEstado } from '../enums/medicamento-alerta-estado.enum';

export interface MedicamentoFilters {
  nombre?: string;
  categoriaId?: string;
  incluirEliminados?: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface MedicamentoRepository {
  findById(id: string): Promise<Medicamento | null>;
  findByIds(ids: string[]): Promise<Medicamento[]>;
  findBySku(sku: string): Promise<Medicamento | null>;
  findPaginated(
    filters: MedicamentoFilters,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<Medicamento>>;
  save(medicamento: Medicamento): Promise<void>;
  update(medicamento: Medicamento): Promise<void>;
  delete(id: string): Promise<void>;
  softDelete(id: string, deletedAt: Date): Promise<void>;
  countByAlertaEstado(estado: MedicamentoAlertaEstado, fechaReferencia: Date): Promise<number>;
  existsVentasAsociadas(medicamentoId: string): Promise<boolean>;
}
