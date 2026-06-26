export interface AIInsightContext {
  ingresosDelDia: number;
  totalMedicamentos: number;
  stockCritico: number;
  vencimientoProximo: number;
  topMedicamentos: Array<{ nombre: string; cantidadVendida: number }>;
  categorias: Array<{ nombre: string; medicamentos: number }>;
  inventarioResumen: {
    stockTotal: number;
    itemsStockCritico: Array<{ nombre: string; stock: number }>;
    itemsVencimientoProximo: Array<{ nombre: string; diasRestantes: number }>;
  };
}

export interface AIProvider {
  readonly name: string;
  generateInsight(context: AIInsightContext): Promise<string>;
}
