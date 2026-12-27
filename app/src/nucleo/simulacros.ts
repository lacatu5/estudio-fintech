import type { Clase, Sid } from "./tipos";
export type Simulacro = { id: string; s: Sid; n: string; min: number; pen: number; txt: string; papel?: true; m: Bloque[] };
/** temas, clases, cuántas, puntos de cada una y grupo */
export type Bloque = [RegExp, Clase[], number, number?, string?];
// Vacía a propósito: los simulacros copiaban exámenes reales. Puedes añadir los tuyos.
export const SIMULACROS: Simulacro[] = [];
