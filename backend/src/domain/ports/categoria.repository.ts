import { Categoria } from '../entities/categoria.entity';

export interface CategoriaRepository {
  findAll(soloActivas?: boolean): Promise<Categoria[]>;
  findById(id: string): Promise<Categoria | null>;
  existsByNombre(nombre: string): Promise<boolean>;
}
