import { MedicamentoAlertaEstado } from '../../../domain/enums/medicamento-alerta-estado.enum';
import { DashboardQueryPort } from '../../../domain/ports/dashboard-query.port';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { DashboardKpisDto } from '../dtos/dashboard.dto';

export class GetDashboardKpisUseCase {
  constructor(
    private readonly dashboardQuery: DashboardQueryPort,
    private readonly medicamentoRepository: MedicamentoRepository,
  ) {}

  async execute(): Promise<DashboardKpisDto> {
    const fechaReferencia = new Date();

    const [ingresosDelDia, stockCritico, vencimientoProximo] = await Promise.all([
      this.dashboardQuery.getIngresosDelDia(fechaReferencia),
      this.medicamentoRepository.countByAlertaEstado(
        MedicamentoAlertaEstado.STOCK_CRITICO,
        fechaReferencia,
      ),
      this.medicamentoRepository.countByAlertaEstado(
        MedicamentoAlertaEstado.VENCIMIENTO_PROXIMO,
        fechaReferencia,
      ),
    ]);

    return { ingresosDelDia, stockCritico, vencimientoProximo };
  }
}
