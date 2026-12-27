import type { Pregunta, Problema, Repaso, Resultado, Valor } from "./tipos";
declare const Estudio: {
  META: number;
  anota(r: Repaso | undefined, res: Resultado, seguro: boolean, hoy: string, examen: string): Repaso;
  dominada(r?: Repaso): boolean;
  pendientes(R: Record<string, Repaso>, items: Pregunta[], hoy: string, ex: (x: Pregunta) => string): Pregunta[];
  baraja<A>(a: A[]): A[];
  intercala(a: Pregunta[]): Pregunta[];
  tanda(items: Pregunta[], R: Record<string, Repaso>, hoy: string, n: number): Pregunta[];
  corrige(v: { it: Pregunta; val: Valor; num?: Problema }): { vacio?: number; bien?: boolean; msg?: string };
};
export default Estudio;
