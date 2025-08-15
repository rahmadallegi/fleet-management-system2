export interface IRepository<T> {
  findAll(query?: any): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  findOne(query: any): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
  count(query?: any): Promise<number>;
}
