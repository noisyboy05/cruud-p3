import { STOCK_CRITICO_UMBRAL, VENCIMIENTO_PROXIMO_DIAS } from '../constants/negocio.constants';
import { Medicamento } from '../entities/medicamento.entity';
import { MedicamentoAlertaEstado } from '../enums/medicamento-alerta-estado.enum';

export class MedicamentoEstadoService {
  evaluarAlertas(medicamento: Medicamento, fechaReferencia: Date): MedicamentoAlertaEstado[] {
    const alertas: MedicamentoAlertaEstado[] = [];

    if (medicamento.stock < STOCK_CRITICO_UMBRAL) {
      alertas.push(MedicamentoAlertaEstado.STOCK_CRITICO);
    }

    const diasHastaCaducidad = this.calcularDiasHastaCaducidad(
      fechaReferencia,
      medicamento.fechaCaducidad,
    );

    if (diasHastaCaducidad <= VENCIMIENTO_PROXIMO_DIAS) {
      alertas.push(MedicamentoAlertaEstado.VENCIMIENTO_PROXIMO);
    }

    return alertas;
  }

  private calcularDiasHastaCaducidad(fechaReferencia: Date, fechaCaducidad: Date): number {
    const inicio = this.inicioDelDia(fechaReferencia);
    const fin = this.inicioDelDia(fechaCaducidad);
    const diffMs = fin.getTime() - inicio.getTime();

    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }

  private inicioDelDia(fecha: Date): Date {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  }
}
