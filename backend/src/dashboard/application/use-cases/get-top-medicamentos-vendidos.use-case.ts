import { DashboardQueryPort } from '../../../domain/ports/dashboard-query.port';
import { TopMedicamentoDto } from '../dtos/dashboard.dto';

export class GetTopMedicamentosVendidosUseCase {
  constructor(private readonly dashboardQuery: DashboardQueryPort) {}

  async execute(limit: number): Promise<TopMedicamentoDto[]> {
    const result = await this.dashboardQuery.getTopMedicamentosVendidos(limit);

    return result.map((item) => ({
      medicamentoId: item.medicamentoId,
      nombre: item.nombre,
      cantidadVendida: item.cantidadVendida,
    }));
  }
}
