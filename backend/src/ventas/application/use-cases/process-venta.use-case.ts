import { randomUUID } from 'crypto';

import { Medicamento } from '../../../domain/entities/medicamento.entity';
import { Venta } from '../../../domain/entities/venta.entity';
import { VentaLinea } from '../../../domain/entities/venta-linea.entity';
import { MedicamentoEliminadoError } from '../../../domain/errors/medicamento-eliminado.error';
import { MedicamentoNoEncontradoError } from '../../../domain/errors/medicamento-no-encontrado.error';
import { MedicamentoRepository } from '../../../domain/ports/medicamento.repository';
import { VentaStockValidatorService } from '../../../domain/services/venta-stock-validator.service';
import { VentaPricingService } from '../../../domain/services/venta-pricing.service';
import { ProcessVentaDto, VentaResponseDto } from '../dtos/venta.dto';
import { toVentaResponseDto } from '../mappers/venta-response.mapper';
import { VentaTransactionRepository } from '../ports/venta-transaction.repository';

export class ProcessVentaUseCase {
  private readonly stockValidator = new VentaStockValidatorService();
  private readonly pricingService = new VentaPricingService();

  constructor(
    private readonly medicamentoRepository: MedicamentoRepository,
    private readonly ventaTransactionRepository: VentaTransactionRepository,
  ) {}

  async execute(dto: ProcessVentaDto): Promise<VentaResponseDto> {
    if (!dto.lineas?.length) {
      throw new Error('La venta debe incluir al menos una línea.');
    }

    const medicamentoIds = [...new Set(dto.lineas.map((linea) => linea.medicamentoId))];
    const medicamentos = await this.medicamentoRepository.findByIds(medicamentoIds);
    const medicamentosPorId = new Map(medicamentos.map((medicamento) => [medicamento.id, medicamento]));

    this.validarMedicamentosDisponibles(dto, medicamentosPorId);

    const lineas = dto.lineas.map((item) => this.crearLinea(item, medicamentosPorId));
    this.stockValidator.validarStockSuficiente(lineas, medicamentos);

    const total = this.pricingService.calcularTotal(lineas);
    const venta = Venta.create({
      id: randomUUID(),
      fecha: new Date(),
      lineas,
      total,
    });

    await this.ventaTransactionRepository.saveWithStockUpdate(venta);

    return toVentaResponseDto(venta);
  }

  private validarMedicamentosDisponibles(
    dto: ProcessVentaDto,
    medicamentosPorId: Map<string, Medicamento>,
  ): void {
    for (const item of dto.lineas) {
      const medicamento = medicamentosPorId.get(item.medicamentoId);

      if (!medicamento) {
        throw new MedicamentoNoEncontradoError(item.medicamentoId);
      }

      if (medicamento.estaEliminado()) {
        throw new MedicamentoEliminadoError(item.medicamentoId);
      }
    }
  }

  private crearLinea(
    item: { medicamentoId: string; cantidad: number },
    medicamentosPorId: Map<string, Medicamento>,
  ): VentaLinea {
    const medicamento = medicamentosPorId.get(item.medicamentoId)!;
    const precioUnitario = medicamento.precio;
    const subtotal = this.pricingService.calcularSubtotal(item.cantidad, precioUnitario);

    return VentaLinea.create({
      medicamentoId: item.medicamentoId,
      cantidad: item.cantidad,
      precioUnitario,
      subtotal,
    });
  }
}
