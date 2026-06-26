export interface CategoriaProps {
  id: string;
  nombre: string;
  activa: boolean;
}

export class Categoria {
  private constructor(private readonly props: CategoriaProps) {}

  static create(props: CategoriaProps): Categoria {
    const nombre = props.nombre.trim();

    if (!nombre) {
      throw new Error('El nombre de la categoría no puede estar vacío.');
    }

    return new Categoria({
      ...props,
      nombre,
    });
  }

  static reconstitute(props: CategoriaProps): Categoria {
    return new Categoria(props);
  }

  get id(): string {
    return this.props.id;
  }

  get nombre(): string {
    return this.props.nombre;
  }

  get activa(): boolean {
    return this.props.activa;
  }
}
