import type { Problema } from "./tipos";
declare const Problemas: {
  L: { id: string; s: string; t: string }[];
  crea(id: string, p?: unknown): Problema;
  corrige(r: Problema, texto: string): { vacio?: boolean; bien?: boolean; pista?: string };
  n(x: number, d?: number): string;
};
export default Problemas;
