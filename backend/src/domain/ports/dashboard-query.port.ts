export interface TopMedicamentoVendido {
  medicamentoId: string;
  nombre: string;
  cantidadVendida: number;
}

export interface DashboardQueryPort {
  getIngresosDelDia(fecha: Date): Promise<number>;
  getTopMedicamentosVendidos(limit: number): Promise<TopMedicamentoVendido[]>;
}
