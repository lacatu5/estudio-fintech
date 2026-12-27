import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import INDICE from "@/contenido/lecciones.json";
import type { Leccion } from "@/nucleo/lecciones";
import { db } from "./db";

// Las escribe videos/lecciones/publica.mjs
export const INDICE_LECCIONES: { id: string; orden: number; titulo: string; pasos: number; segundos: number }[] = INDICE;
export const datosLeccion = (id: string): Leccion | undefined =>
  INDICE_LECCIONES.some((x) => x.id === id) ? (JSON.parse(readFileSync(path.join(process.cwd(), "src", "contenido", "lecciones", `${id}.json`), "utf8")) as Leccion) : undefined;
export const avanceLecciones = () =>
  Object.fromEntries((db().prepare("select id, paso, terminada from leccion").all() as { id: string; paso: number; terminada: string | null }[]).map((x) => [x.id, x]));
