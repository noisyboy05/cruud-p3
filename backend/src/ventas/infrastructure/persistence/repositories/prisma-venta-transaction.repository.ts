import { randomUUID } from 'crypto';

import { Prisma } from '@prisma/client';

import { Venta } from '../../../../domain/entities/venta.entity';
import { MedicamentoEliminadoError } from '../../../../domain/errors/medicamento-eliminado.error';
import { MedicamentoNoEncontradoError } from '../../../../domain/errors/medicamento-no-encontrado.error';
import { StockInsuficienteError } from '../../../../domain/errors/stock-insuficiente.error';
import { prisma } from '../../../../infrastructure/persistence/prisma/client';
import { VentaTransactionRepository } from '../../../application/ports/venta-transaction.repository';

export class PrismaVentaTransactionRepository implements VentaTransactionRepository {
  async saveWithStockUpdate(venta: Venta): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const cantidadesPorMedicamento = this.agruparCantidades(venta);

      for (const [medicamentoId, cantidadSolicitada] of cantidadesPorMedicamento) {
        const medicamento = await tx.medicamento.findUnique({ where: { id: medicamentoId } });

        if (!medicamento) {
          throw new MedicamentoNoEncontradoError(medicamentoId);
        }

        if (medicamento.deletedAt) {
          throw new MedicamentoEliminadoError(medicamentoId);
        }

        if (medicamento.stock < cantidadSolicitada) {
          throw new StockInsuficienteError(
            medicamentoId,
            cantidadSolicitada,
            medicamento.stock,
          );
        }
      }

      await tx.venta.create({
        data: {
          id: venta.id,
          fecha: venta.fecha,
          total: new Prisma.Decimal(venta.total),
          lineas: {
            create: venta.lineas.map((linea) => ({
              id: randomUUID(),
              medicamentoId: linea.medicamentoId,
              cantidad: linea.cantidad,
              precioUnitario: new Prisma.Decimal(linea.precioUnitario),
              subtotal: new Prisma.Decimal(linea.subtotal),
            })),
          },
        },
      });

      for (const [medicamentoId, cantidad] of cantidadesPorMedicamento) {
        const medicamento = await tx.medicamento.findUniqueOrThrow({ where: { id: medicamentoId } });

        await tx.medicamento.update({
          where: { id: medicamentoId },
          data: { stock: medicamento.stock - cantidad },
        });
      }
    });
  }

  private agruparCantidades(venta: Venta): Map<string, number> {
    const cantidades = new Map<string, number>();

    for (const linea of venta.lineas) {
      const acumulado = cantidades.get(linea.medicamentoId) ?? 0;
      cantidades.set(linea.medicamentoId, acumulado + linea.cantidad);
    }

    return cantidades;
  }
}
