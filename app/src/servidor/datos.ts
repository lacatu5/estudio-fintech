import "server-only";
import mer from "@/contenido/datos/mer.json";
import big from "@/contenido/datos/big.json";
import tec from "@/contenido/datos/tec.json";
import cpp from "@/contenido/datos/cpp.json";
import sis from "@/contenido/datos/sis.json";
import cppEsc from "@/contenido/datos/cpp-escribir.json";
import gmer from "@/contenido/guias/mer.json";
import gbig from "@/contenido/guias/big.json";
import gtec from "@/contenido/guias/tec.json";
import gcpp from "@/contenido/guias/cpp.json";
import gsis from "@/contenido/guias/sis.json";
import { DATOS_BIG, PAPEL_BIG } from "@/contenido/papel-big.js";
import { DATOS_CPP, PAPEL_CPP } from "@/contenido/papel-cpp.js";
import Estudio from "@/nucleo/estudio.js";
import { K, S, T, plan } from "@/nucleo/plan.js";
import Problemas from "@/nucleo/problemas.js";
import type { Pregunta, Repaso, Sid, Tarea } from "@/nucleo/tipos";
import { db } from "./db";

type Guia = { t: string; intro: string; s: { id: string; t: string; h: string }[] };
export const GUIAS = { mer: gmer, big: gbig, tec: gtec, cpp: gcpp, sis: gsis } as Record<Sid, Guia>;
export const SIDS = Object.keys(S) as Sid[];
export const TAREA: Record<string, Tarea> = Object.fromEntries(T.map((t) => [t.id, t]));
export const CONTEXTO: Record<string, { t: string; c: string }> = { ...DATOS_BIG, ...DATOS_CPP };
export const BANCO = [
  ...([...PAPEL_BIG, ...PAPEL_CPP, ...cppEsc] as unknown as Pregunta[]),
  ...([mer, big, tec, cpp, sis].flat() as unknown as Pregunta[]),
  ...Problemas.L.map((p): Pregunta => ({ id: `p-${p.id}`, p: p.id, s: p.s, k: "num", q: p.t })),
];
export const PREGUNTA = new Map(BANCO.map((x) => [x.id, x]));
export const deTema = (id: string) => BANCO.filter((x) => x.s === id);
export const asignaturaDe = (x: Pregunta) => TAREA[x.s].s;
export const examenDe = (x: Pregunta) => S[asignaturaDe(x)].e;
export const hoy = () => K(new Date());
/** Tareas que se hacen y ya está, sin leer y practicar por separado */
export const esUnica = (t: Tarea) => !!(t.fin || t.on || t.id === "s7");

export type Marca = "leida" | "practicada" | "hecha";
export type Marcas = Record<Marca, string | null>;
const NADA: Marcas = { leida: null, practicada: null, hecha: null };

export function marcas(): Record<string, Marcas> {
  const filas = db().prepare("select * from tema").all() as unknown as (Marcas & { id: string })[];
  return Object.fromEntries(filas.map(({ id, leida, practicada, hecha }) => [id, { leida, practicada, hecha }]));
}
export const marcasDe = (m: Record<string, Marcas>, id: string) => m[id] ?? NADA;
export const completa = (t: Tarea, m: Marcas) => (esUnica(t) ? !!m.hecha : !!(m.leida && (m.practicada || !deTema(t.id).length)));

export function repasos(): Record<string, Repaso> {
  const filas = db().prepare("select id, datos from repaso").all() as { id: string; datos: string }[];
  return Object.fromEntries(filas.map((f) => [f.id, JSON.parse(f.datos)]));
}
export const pendientes = (R = repasos()) => Estudio.pendientes(R, BANCO, hoy(), examenDe);

export const bloquesDia = () => {
  const f = db().prepare("select valor from ajuste where clave = 'bloques'").get() as { valor: string } | undefined;
  return Number(f?.valor) || 6;
};
export function planActual(m = marcas()) {
  const done = Object.fromEntries(T.filter((t) => completa(t, marcasDe(m, t.id))).map((t) => [t.id, 1]));
  return plan({ n: bloquesDia(), caps: {}, done }, hoy());
}

export type ResumenTema = { t: Tarea; m: Marcas; unica: boolean; hecho: boolean; total: number; dominadas: number };
export function resumen(m = marcas(), R = repasos()): ResumenTema[] {
  return T.map((t) => {
    const l = deTema(t.id), mm = marcasDe(m, t.id);
    return { t, m: mm, unica: esUnica(t), hecho: completa(t, mm), total: l.length, dominadas: l.filter((x) => Estudio.dominada(R[x.id])).length };
  });
}
export const proximoExamen = () => SIDS.filter((s) => S[s].e >= hoy()).sort((a, b) => (S[a].e < S[b].e ? -1 : 1))[0];

/** Bloques que no caben antes de su examen, sin contar los exámenes ya pasados */
export const sinSitio = (P: ReturnType<typeof planActual>) => P.late.reduce((a, [t, n]) => a + (S[t.s].e > hoy() ? n : 0), 0);
