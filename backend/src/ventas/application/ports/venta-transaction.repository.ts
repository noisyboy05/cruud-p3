import { Venta } from '../../../domain/entities/venta.entity';

export interface VentaTransactionRepository {
  saveWithStockUpdate(venta: Venta): Promise<void>;
}
