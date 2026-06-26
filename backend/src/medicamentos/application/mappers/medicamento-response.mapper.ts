import { Medicamento } from '../../../domain/entities/medicamento.entity';
import { MedicamentoEstadoService } from '../../../domain/services/medicamento-estado.service';
import { MedicamentoResponseDto } from '../dtos/medicamento.dto';

const estadoService = new MedicamentoEstadoService();

export function toMedicamentoResponseDto(
  medicamento: Medicamento,
  categoriaNombre: string,
  fechaReferencia: Date = new Date(),
): MedicamentoResponseDto {
  const alertas = estadoService.evaluarAlertas(medicamento, fechaReferencia);

  return {
    id: medicamento.id,
    sku: medicamento.sku.toString(),
    nombre: medicamento.nombre,
    categoriaId: medicamento.categoriaId,
    categoriaNombre,
    stock: medicamento.stock,
    precio: medicamento.precio,
    fechaCaducidad: medicamento.fechaCaducidad.toISOString().slice(0, 10),
    alertas,
    deletedAt: medicamento.deletedAt?.toISOString() ?? null,
  };
}
