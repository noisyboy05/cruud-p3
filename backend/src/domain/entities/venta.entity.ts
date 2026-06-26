import { VentaLinea } from './venta-linea.entity';

export interface VentaProps {
  id: string;
  fecha: Date;
  lineas: VentaLinea[];
  total: number;
}

export class Venta {
  private constructor(private readonly props: VentaProps) {}

  static create(props: VentaProps): Venta {
    if (props.lineas.length === 0) {
      throw new Error('Una venta debe tener al menos una línea.');
    }

    if (Number.isNaN(props.fecha.getTime())) {
      throw new Error('La fecha de la venta no es válida.');
    }

    if (props.total <= 0) {
      throw new Error('El total de la venta debe ser mayor a cero.');
    }

    return new Venta(props);
  }

  static reconstitute(props: VentaProps): Venta {
    return new Venta(props);
  }

  get id(): string {
    return this.props.id;
  }

  get fecha(): Date {
    return this.props.fecha;
  }

  get lineas(): readonly VentaLinea[] {
    return this.props.lineas;
  }

  get total(): number {
    return this.props.total;
  }
}
