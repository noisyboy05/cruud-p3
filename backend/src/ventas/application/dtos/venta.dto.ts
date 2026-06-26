export interface ProcessVentaLineaDto {
  medicamentoId: string;
  cantidad: number;
}

export interface ProcessVentaDto {
  lineas: ProcessVentaLineaDto[];
}

export interface VentaLineaResponseDto {
  medicamentoId: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface VentaResponseDto {
  id: string;
  fecha: string;
  total: number;
  lineas: VentaLineaResponseDto[];
}
