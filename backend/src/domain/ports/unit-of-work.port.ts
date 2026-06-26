export interface UnitOfWorkPort {
  executeInTransaction<T>(work: () => Promise<T>): Promise<T>;
}
