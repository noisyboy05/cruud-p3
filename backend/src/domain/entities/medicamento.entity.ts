import { Sku } from '../value-objects/sku.vo';
import { MedicamentoEliminadoError } from '../errors/medicamento-eliminado.error';

export interface MedicamentoProps {
  id: string;
  sku: Sku;
  nombre: string;
  categoriaId: string;
  stock: number;
  precio: number;
  fechaCaducidad: Date;
  deletedAt: Date | null;
}

export class Medicamento {
  private constructor(private props: MedicamentoProps) {}

  static create(props: Omit<MedicamentoProps, 'deletedAt'> & { deletedAt?: Date | null }): Medicamento {
    const nombre = props.nombre.trim();

    if (!nombre) {
      throw new Error('El nombre del medicamento no puede estar vacío.');
    }

    if (!props.categoriaId.trim()) {
      throw new Error('El medicamento debe pertenecer a una categoría.');
    }

    Medicamento.validarStock(props.stock);
    Medicamento.validarPrecio(props.precio);
    Medicamento.validarFechaCaducidad(props.fechaCaducidad);

    return new Medicamento({
      ...props,
      nombre,
      deletedAt: props.deletedAt ?? null,
    });
  }

  static reconstitute(props: MedicamentoProps): Medicamento {
    return new Medicamento(props);
  }

  private static validarStock(stock: number): void {
    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error('El stock debe ser un entero mayor o igual a cero.');
    }
  }

  private static validarPrecio(precio: number): void {
    if (precio <= 0) {
      throw new Error('El precio debe ser mayor a cero.');
    }
  }

  private static validarFechaCaducidad(fechaCaducidad: Date): void {
    if (Number.isNaN(fechaCaducidad.getTime())) {
      throw new Error('La fecha de caducidad no es válida.');
    }
  }

  private asegurarOperable(): void {
    if (this.estaEliminado()) {
      throw new MedicamentoEliminadoError(this.props.id);
    }
  }

  get id(): string {
    return this.props.id;
  }

  get sku(): Sku {
    return this.props.sku;
  }

  get nombre(): string {
    return this.props.nombre;
  }

  get categoriaId(): string {
    return this.props.categoriaId;
  }

  get stock(): number {
    return this.props.stock;
  }

  get precio(): number {
    return this.props.precio;
  }

  get fechaCaducidad(): Date {
    return this.props.fechaCaducidad;
  }

  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  estaEliminado(): boolean {
    return this.props.deletedAt !== null;
  }

  reducirStock(cantidad: number): void {
    this.asegurarOperable();

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad a reducir debe ser un entero positivo.');
    }

    if (cantidad > this.props.stock) {
      throw new Error(
        `No hay stock suficiente. Solicitado: ${cantidad}, disponible: ${this.props.stock}.`,
      );
    }

    this.props.stock -= cantidad;
  }

  marcarEliminado(fecha: Date): void {
    this.asegurarOperable();
    this.props.deletedAt = fecha;
  }
}
