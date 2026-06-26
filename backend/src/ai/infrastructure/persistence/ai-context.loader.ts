import { MedicamentoAlertaEstado } from '../../../domain/enums/medicamento-alerta-estado.enum';
import { MedicamentoEstadoService } from '../../../domain/services/medicamento-estado.service';
import { PrismaDashboardQueryRepository } from '../../../dashboard/infrastructure/persistence/repositories/prisma-dashboard-query.repository';
import { mapMedicamentoToDomain } from '../../../medicamentos/infrastructure/persistence/mappers/medicamento.mapper';
import { prisma } from '../../../infrastructure/persistence/prisma/client';
import { AIInsightContext } from '../../application/ports/ai-provider.port';

export class AIContextLoader {
  private readonly dashboardQuery = new PrismaDashboardQueryRepository();
  private readonly estadoService = new MedicamentoEstadoService();

  async load(): Promise<AIInsightContext> {
    const fechaReferencia = new Date();

    const [ingresosDelDia, topMedicamentos, categorias, medicamentos] = await Promise.all([
      this.dashboardQuery.getIngresosDelDia(fechaReferencia),
      this.dashboardQuery.getTopMedicamentosVendidos(5),
      prisma.categoria.findMany({
        where: { activa: true },
        orderBy: { nombre: 'asc' },
        include: { _count: { select: { medicamentos: { where: { deletedAt: null } } } } },
      }),
      prisma.medicamento.findMany({
        where: { deletedAt: null },
        include: { categoria: { select: { nombre: true } } },
        orderBy: { nombre: 'asc' },
      }),
    ]);

    const dominio = medicamentos.map((record) => {
      const { categoria, ...med } = record;
      return {
        domain: mapMedicamentoToDomain(med),
        categoria: categoria.nombre,
      };
    });

    let stockCritico = 0;
    let vencimientoProximo = 0;
    const itemsStockCritico: AIInsightContext['inventarioResumen']['itemsStockCritico'] = [];
    const itemsVencimientoProximo: AIInsightContext['inventarioResumen']['itemsVencimientoProximo'] =
      [];

    for (const item of dominio) {
      const alertas = this.estadoService.evaluarAlertas(item.domain, fechaReferencia);

      if (alertas.includes(MedicamentoAlertaEstado.STOCK_CRITICO)) {
        stockCritico += 1;
        itemsStockCritico.push({ nombre: item.domain.nombre, stock: item.domain.stock });
      }

      if (alertas.includes(MedicamentoAlertaEstado.VENCIMIENTO_PROXIMO)) {
        vencimientoProximo += 1;
        const diasRestantes = this.diasHastaCaducidad(fechaReferencia, item.domain.fechaCaducidad);
        itemsVencimientoProximo.push({ nombre: item.domain.nombre, diasRestantes });
      }
    }

    const stockTotal = dominio.reduce((sum, item) => sum + item.domain.stock, 0);

    return {
      ingresosDelDia,
      totalMedicamentos: dominio.length,
      stockCritico,
      vencimientoProximo,
      topMedicamentos,
      categorias: categorias.map((categoria) => ({
        nombre: categoria.nombre,
        medicamentos: categoria._count.medicamentos,
      })),
      inventarioResumen: {
        stockTotal,
        itemsStockCritico,
        itemsVencimientoProximo,
      },
    };
  }

  private diasHastaCaducidad(fechaReferencia: Date, fechaCaducidad: Date): number {
    const inicio = new Date(
      fechaReferencia.getFullYear(),
      fechaReferencia.getMonth(),
      fechaReferencia.getDate(),
    );
    const fin = new Date(
      fechaCaducidad.getFullYear(),
      fechaCaducidad.getMonth(),
      fechaCaducidad.getDate(),
    );

    return Math.floor((fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
  }
}
