import {
  DashboardQueryPort,
  TopMedicamentoVendido,
} from '../../../../domain/ports/dashboard-query.port';
import { prisma } from '../../../../infrastructure/persistence/prisma/client';

export class PrismaDashboardQueryRepository implements DashboardQueryPort {
  async getIngresosDelDia(fecha: Date): Promise<number> {
    const inicioDelDia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
    const finDelDia = new Date(inicioDelDia);
    finDelDia.setDate(finDelDia.getDate() + 1);

    const result = await prisma.venta.aggregate({
      where: {
        fecha: {
          gte: inicioDelDia,
          lt: finDelDia,
        },
      },
      _sum: { total: true },
    });

    return Number(result._sum.total ?? 0);
  }

  async getTopMedicamentosVendidos(limit: number): Promise<TopMedicamentoVendido[]> {
    const grouped = await prisma.ventaLinea.groupBy({
      by: ['medicamentoId'],
      _sum: { cantidad: true },
      orderBy: { _sum: { cantidad: 'desc' } },
      take: limit,
    });

    if (grouped.length === 0) {
      return [];
    }

    const medicamentoIds = grouped.map((item) => item.medicamentoId);
    const medicamentos = await prisma.medicamento.findMany({
      where: { id: { in: medicamentoIds } },
      select: { id: true, nombre: true },
    });

    const nombresPorId = new Map(medicamentos.map((med) => [med.id, med.nombre]));

    return grouped.map((item) => ({
      medicamentoId: item.medicamentoId,
      nombre: nombresPorId.get(item.medicamentoId) ?? 'Medicamento desconocido',
      cantidadVendida: item._sum.cantidad ?? 0,
    }));
  }
}
