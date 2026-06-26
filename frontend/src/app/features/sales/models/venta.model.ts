export interface CarritoItem {
  medicamentoId: string;
  nombre: string;
  sku: string;
  stockDisponible: number;
  precioUnitario: number;
  cantidad: number;
}

export interface ProcessVentaPayload {
  lineas: Array<{ medicamentoId: string; cantidad: number }>;
}

export interface VentaRegistrada {
  id: string;
  fecha: string;
  total: number;
  lineas: Array<{
    medicamentoId: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
  }>;
}
