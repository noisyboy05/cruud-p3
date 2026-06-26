import { Medicamento } from '../entities/medicamento.entity';
import { VentaLinea } from '../entities/venta-linea.entity';
import { MedicamentoNoEncontradoError } from '../errors/medicamento-no-encontrado.error';
import { StockInsuficienteError } from '../errors/stock-insuficiente.error';

export class VentaStockValidatorService {
  validarStockSuficiente(lineas: VentaLinea[], medicamentos: Medicamento[]): void {
    const medicamentosPorId = new Map(medicamentos.map((medicamento) => [medicamento.id, medicamento]));
    const cantidadSolicitadaPorMedicamento = this.agruparCantidadesPorMedicamento(lineas);

    for (const [medicamentoId, cantidadSolicitada] of cantidadSolicitadaPorMedicamento) {
      const medicamento = medicamentosPorId.get(medicamentoId);

      if (!medicamento) {
        throw new MedicamentoNoEncontradoError(medicamentoId);
      }

      if (cantidadSolicitada > medicamento.stock) {
        throw new StockInsuficienteError(medicamento.id, cantidadSolicitada, medicamento.stock);
      }
    }
  }

  private agruparCantidadesPorMedicamento(lineas: VentaLinea[]): Map<string, number> {
    const cantidades = new Map<string, number>();

    for (const linea of lineas) {
      const acumulado = cantidades.get(linea.medicamentoId) ?? 0;
      cantidades.set(linea.medicamentoId, acumulado + linea.cantidad);
    }

    return cantidades;
  }
}
