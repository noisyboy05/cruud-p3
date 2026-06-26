export interface CreateMedicamentoDto {
  sku: string;
  nombre: string;
  categoriaId: string;
  stock: number;
  precio: number;
  fechaCaducidad: string;
}

export interface UpdateMedicamentoDto {
  sku: string;
  nombre: string;
  categoriaId: string;
  stock: number;
  precio: number;
  fechaCaducidad: string;
}

export interface ListMedicamentosQueryDto {
  page?: number;
  limit?: number;
  nombre?: string;
  categoriaId?: string;
}

export interface MedicamentoResponseDto {
  id: string;
  sku: string;
  nombre: string;
  categoriaId: string;
  categoriaNombre: string;
  stock: number;
  precio: number;
  fechaCaducidad: string;
  alertas: string[];
  deletedAt: string | null;
}

export interface PaginatedMedicamentosResponseDto {
  items: MedicamentoResponseDto[];
  total: number;
  page: number;
  limit: number;
}

export interface CategoriaResponseDto {
  id: string;
  nombre: string;
  activa: boolean;
}
