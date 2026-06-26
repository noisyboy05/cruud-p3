export interface VentaLineaProps {
  medicamentoId: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export class VentaLinea {
  private constructor(private readonly props: VentaLineaProps) {}

  static create(props: VentaLineaProps): VentaLinea {
    if (!props.medicamentoId.trim()) {
      throw new Error('La línea de venta debe referenciar un medicamento.');
    }

    if (!Number.isInteger(props.cantidad) || props.cantidad <= 0) {
      throw new Error('La cantidad debe ser un entero positivo.');
    }

    if (props.precioUnitario <= 0) {
      throw new Error('El precio unitario debe ser mayor a cero.');
    }

    if (props.subtotal <= 0) {
      throw new Error('El subtotal debe ser mayor a cero.');
    }

    return new VentaLinea(props);
  }

  static reconstitute(props: VentaLineaProps): VentaLinea {
    return new VentaLinea(props);
  }

  get medicamentoId(): string {
    return this.props.medicamentoId;
  }

  get cantidad(): number {
    return this.props.cantidad;
  }

  get precioUnitario(): number {
    return this.props.precioUnitario;
  }

  get subtotal(): number {
    return this.props.subtotal;
  }
}
