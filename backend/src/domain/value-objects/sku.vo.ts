const SKU_MAX_LENGTH = 64;

export class Sku {
  private constructor(private readonly value: string) {}

  static create(raw: string): Sku {
    const normalized = raw.trim();

    if (!normalized) {
      throw new Error('El SKU no puede estar vacío.');
    }

    if (normalized.length > SKU_MAX_LENGTH) {
      throw new Error(`El SKU no puede superar ${SKU_MAX_LENGTH} caracteres.`);
    }

    return new Sku(normalized);
  }

  toString(): string {
    return this.value;
  }

  equals(other: Sku): boolean {
    return this.value === other.value;
  }
}
