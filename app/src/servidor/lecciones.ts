import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import INDICE from "@/contenido/lecciones.json";
import type { Leccion } from "@/nucleo/lecciones";
import type { Sid } from "@/nucleo/tipos";
import { db } from "./db";

// Las escribe videos/lecciones/publica.mjs
export const INDICE_LECCIONES: { id: string; s: Sid; tema: string; orden: number; titulo: string; pasos: number; segundos: number }[] = INDICE as never;
export const datosLeccion = (id: string): Leccion | undefined =>
  INDICE_LECCIONES.some((x) => x.id === id) ? (JSON.parse(readFileSync(path.join(process.cwd(), "src", "contenido", "lecciones", `${id}.json`), "utf8")) as Leccion) : undefined;
export const avanceLecciones = () =>
  Object.fromEntries((db().prepare("select id, paso, terminada from leccion").all() as { id: string; paso: number; terminada: string | null }[]).map((x) => [x.id, x]));
export type Avance = ReturnType<typeof avanceLecciones>;
/** Las lecciones de un tema, cuántas has acabado y cuál toca */
export const vozDe = (tema: string, A: Avance = avanceLecciones()) => {
  const l = INDICE_LECCIONES.filter((x) => x.tema === tema), faltan = l.filter((x) => !A[x.id]?.terminada);
  return { l, hechas: l.length - faltan.length, toca: faltan[0] ?? l[0] as (typeof l)[number] | undefined };
};
