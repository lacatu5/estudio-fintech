import type { Asignatura, Sid, Tarea } from "./tipos";
export const S: Record<Sid, Asignatura>;
export const T: Tarea[];
export const START: string;
export const END: string;
export function K(d: Date): string;
export function D(k: string): Date;
export function add(k: string, n: number): string;
export function exam(k: string): Sid | undefined;
export function plan(
  st: { n: number; caps: Record<string, string>; done: Record<string, unknown> },
  hoy: string,
): { days: string[]; out: Record<string, { t: Tarea; n: number }[]>; free: Record<string, number>; late: [Tarea, number][] };
