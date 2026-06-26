export interface Medicamento {
  id: string;
  sku: string;
  nombre: string;
  categoriaId: string;
  categoriaNombre: string;
  stock: number;
  precio: number;
  fechaCaducidad: string;
  alertas: MedicamentoAlertaEstado[];
  deletedAt: string | null;
}

export type MedicamentoAlertaEstado = 'STOCK_CRITICO' | 'VENCIMIENTO_PROXIMO';

export interface PaginatedMedicamentos {
  items: Medicamento[];
  total: number;
  page: number;
  limit: number;
}

export interface MedicamentoFilters {
  nombre?: string;
  categoriaId?: string;
  page?: number;
  limit?: number;
}

export interface MedicamentoPayload {
  sku: string;
  nombre: string;
  categoriaId: string;
  stock: number;
  precio: number;
  fechaCaducidad: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  activa: boolean;
}
