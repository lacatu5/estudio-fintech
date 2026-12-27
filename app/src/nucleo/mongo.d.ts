export type Salida = { r: unknown[]; ordenado: boolean };
export const CLIENTES: Record<string, unknown>[];
export const Mongo: { ejecuta(src: string): Salida; igual(a: Salida, b: Salida): boolean };
