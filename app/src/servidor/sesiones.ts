import "server-only";
import { randomUUID } from "node:crypto";
import Estudio from "@/nucleo/estudio.js";
import Problemas from "@/nucleo/problemas.js";
import { SIMULACROS, type Simulacro } from "@/nucleo/simulacros";
import type { Clase, Pregunta, Resultado, Sid, Valor } from "@/nucleo/tipos";
import { BANCO, CONTEXTO, PREGUNTA, TAREA, esUnica, examenDe, hoy, repasos } from "./datos";
import { db, transaccion } from "./db";

type Fila = { id: string; ord?: number[]; p?: unknown; val: Valor; res?: Resultado; seg?: boolean; msg?: string; otra?: boolean; vista?: boolean; ayuda?: boolean; pts?: number; cri?: number[] };
type Datos = { l: Fila[]; tema?: string; mezcla?: boolean; simulacro?: string; hasta?: number; corrigiendo?: boolean };
export type Sesion = { id: string; tipo: "practica" | "simulacro"; titulo: string; creada: number; fin: number | null; datos: Datos };

/** Lo que ve el navegador. La solución solo viaja cuando ya has contestado. */
export type Vista = {
  k: Clase; q: string; tema: { id: string; t: string; s: Sid }; otra: boolean; val: Valor;
  opciones?: { v: string; t: string }[]; cod?: string; ini?: string; unidad?: string; lineas?: { i: number; t: string }[];
  explicacion?: string;
  res?: Resultado; seg?: boolean; msg?: string; buena?: string; pasos?: string[]; codigo?: string;
  /** Solo en los ejercicios en papel */
  f?: string; origen?: string; contexto?: { t: string; c: string }; pista?: string; criterios?: string[]; marcados?: number[]; pts?: number;
};
export type SesionVista = { id: string; tipo: Sesion["tipo"]; titulo: string; mezcla: boolean; fin: boolean; hasta?: number; corrigiendo: boolean; l: Vista[] };

const crea = (x: Pregunta, otra = false): Fila => ({
  id: x.id,
  val: x.k === "mongo" ? x.ini : x.k === "orden" || x.k === "multi" ? [] : null,
  ...(x.k === "test" || x.k === "multi" ? { ord: x.fijo ? x.o.map((_, i) => i) : Estudio.baraja(x.o.map((_, i) => i)) } : {}),
  ...(x.k === "orden" ? { ord: Estudio.baraja(x.l.map((_, i) => i)) } : {}),
  ...(x.k === "num" ? { p: Problemas.crea(x.p).p } : {}),
  ...(otra ? { otra } : {}),
});
const problema = (x: Pregunta, f: Fila) => (x.k === "num" ? Problemas.crea(x.p, f.p) : undefined);
const corrige = (x: Pregunta, f: Fila, val: Valor) => Estudio.corrige({ it: x, val, num: problema(x, f) });

export function leeSesion(id: string): Sesion | null {
  const f = db().prepare("select * from sesion where id = ?").get(id) as (Omit<Sesion, "datos"> & { datos: string }) | undefined;
  return f ? { ...f, datos: JSON.parse(f.datos) } : null;
}
const guarda = (s: Sesion) => db().prepare("update sesion set datos = ?, fin = ? where id = ?").run(JSON.stringify(s.datos), s.fin, s.id);

export function nuevaSesion(tipo: Sesion["tipo"], titulo: string, items: Pregunta[], extra: Omit<Datos, "l"> = {}, pts: number[] = []) {
  const id = randomUUID().replaceAll("-", "").slice(0, 12);
  db().prepare("insert into sesion (id, tipo, titulo, creada, datos) values (?, ?, ?, ?, ?)")
    .run(id, tipo, titulo, Date.now(), JSON.stringify({ l: items.map((x, i) => ({ ...crea(x), ...(pts[i] ? { pts: pts[i] } : {}) })), ...extra } satisfies Datos));
  return id;
}
export function nuevoSimulacro(id: string) {
  const x = SIMULACROS.find((s) => s.id === id);
  if (!x) return null;
  const usadas = new Set<string>(), l: Pregunta[] = [], pts: number[] = [];
  for (const [temas, clases, n, p, g] of x.m) {
    const c = BANCO.filter((q) => temas.test(q.s) && clases.includes(q.k) && (!g || q.g === g) && !usadas.has(q.id));
    for (const q of Estudio.intercala(Estudio.baraja(c)).slice(0, n)) { usadas.add(q.id); l.push(q); pts.push(p ?? 0); }
  }
  return nuevaSesion("simulacro", x.n, l, { simulacro: id, hasta: Date.now() + x.min * 60_000 }, pts);
}
/** Última sesión de hoy sin terminar */
export function sesionAbierta() {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const f = db().prepare("select id, tipo, titulo, datos from sesion where fin is null and creada >= ? order by creada desc").all(d.getTime()) as { id: string; tipo: Sesion["tipo"]; titulo: string; datos: string }[];
  for (const x of f) {
    const y = JSON.parse(x.datos) as Datos;
    if (y.corrigiendo || (y.hasta ? y.hasta > Date.now() : y.l.some((v) => v.res))) return { id: x.id, tipo: x.tipo, titulo: x.titulo, quedan: y.l.filter((v) => !v.res).length };
  }
  return null;
}

function anota(id: string, res: Resultado, seguro: boolean) {
  const x = PREGUNTA.get(id)!;
  const f = db().prepare("select datos from repaso where id = ?").get(id) as { datos: string } | undefined;
  const r = Estudio.anota(f && JSON.parse(f.datos), res, seguro, hoy(), examenDe(x));
  db().prepare("insert into repaso (id, datos) values (?, ?) on conflict (id) do update set datos = excluded.datos").run(id, JSON.stringify(r));
  db().prepare("insert into intento (pregunta, dia, resultado, seguro) values (?, ?, ?, ?)").run(id, hoy(), res, seguro ? 1 : 0);
}

const validos = (x: Pregunta, m: number[]) => (x.k === "papel" ? [...new Set(m)].filter((i) => i >= 0 && i < x.cri.length) : []);
/** Todos los criterios: la sabías. La mitad o más: a medias. */
function califica(f: Fila, x: Pregunta, marcas: number[]) {
  if (x.k !== "papel") return 0;
  f.cri = validos(x, marcas);
  const parte = f.cri.length / x.cri.length;
  f.res = parte >= 0.5 ? "bien" : "mal";
  f.seg = parte === 1;
  return parte;
}

/** Contesta una pregunta de práctica. Devuelve un aviso si la respuesta no se puede corregir todavía. */
export function contesta(id: string, i: number, val: Valor, modo: "seguro" | "dudas" | "blanco" | "mal" | "bien"): string | null {
  return transaccion(() => {
    const s = leeSesion(id), f = s?.datos.l[i];
    if (!s || s.tipo !== "practica" || !f) throw new Error("Esa pregunta no existe.");
    if (f.res || s.fin) return null;
    const x = PREGUNTA.get(f.id)!;
    f.val = val;
    if (x.k === "papel") califica(f, x, Array.isArray(val) ? val : []);
    else if (modo === "blanco") { f.res = "blanco"; f.seg = false; }
    else if (x.k === "abre") {
      f.res = modo === "mal" ? "mal" : "bien";
      f.seg = modo === "bien";
    } else {
      const c = corrige(x, f, val);
      if (c.vacio) return c.msg || "Contesta primero, o pulsa «No lo sé».";
      f.res = c.bien ? "bien" : "mal";
      f.seg = modo === "seguro" && !f.ayuda;
      f.msg = c.msg;
    }
    if (!f.otra) {
      anota(x.id, f.res!, !!f.seg);
      // Un ejercicio largo no se repite en la misma sesión: vuelve en el repaso
      if (f.res !== "bien" && x.k !== "papel") s.datos.l.push(crea(x, true));
    }
    guarda(s);
    return null;
  });
}
export function descubre(id: string, i: number, val: Valor) {
  const s = leeSesion(id), f = s?.datos.l[i];
  const k = f && PREGUNTA.get(f.id)?.k;
  if (!s || !f || (k !== "abre" && k !== "papel")) return;
  f.vista = true; f.val = val; guarda(s);
}
export function ejemplo(id: string, i: number) {
  const s = leeSesion(id), f = s?.datos.l[i], x = f && PREGUNTA.get(f.id);
  if (!s || !f || s.tipo !== "practica" || x?.k !== "num") return null;
  f.ayuda = true; guarda(s);
  const r = Problemas.crea(x.p);
  return { q: r.q, pasos: r.pasos };
}
export function termina(id: string) {
  transaccion(() => {
    const s = leeSesion(id);
    if (!s || s.fin || s.tipo !== "practica" || s.datos.l.some((f) => !f.res)) return;
    s.fin = Date.now(); guarda(s);
    const t = s.datos.tema && TAREA[s.datos.tema];
    if (t && !esUnica(t)) db().prepare("insert into tema (id, practicada) values (?, ?) on conflict (id) do update set practicada = coalesce(practicada, excluded.practicada)").run(t.id, hoy());
  });
}

const tocada = (x: Pregunta, v: Valor) => (x.k === "mongo" ? !!v && String(v).trim() !== x.ini.trim() : Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "");
export function guardaRespuestas(id: string, vals: Valor[]) {
  const s = leeSesion(id);
  // Dos segundos de margen para lo que ya venía de camino
  if (!s || s.fin || s.datos.corrigiendo || s.tipo !== "simulacro" || Date.now() > s.datos.hasta! + 2000) return;
  s.datos.l.forEach((f, i) => { if (vals[i] !== undefined) f.val = vals[i]; });
  guarda(s);
}
/** En papel no hay corrección automática del código: primero se cierra el reloj y después marcas los criterios */
export function entrega(id: string) {
  transaccion(() => {
    const s = leeSesion(id), x = SIMULACROS.find((y) => y.id === s?.datos.simulacro);
    if (!s || !x || s.fin || s.datos.corrigiendo) return;
    if (x.papel) { s.datos.corrigiendo = true; guarda(s); } else cierra(s, x);
  });
}
export function marcaCriterios(id: string, i: number, marcas: number[]) {
  transaccion(() => {
    const s = leeSesion(id), f = s?.datos.l[i], q = f && PREGUNTA.get(f.id);
    if (!s || !f || !q || s.fin || !s.datos.corrigiendo || q.k !== "papel") return;
    f.cri = validos(q, marcas); guarda(s);
  });
}
export function ponNota(id: string) {
  transaccion(() => {
    const s = leeSesion(id), x = SIMULACROS.find((y) => y.id === s?.datos.simulacro);
    if (s && x && !s.fin && s.datos.corrigiendo) cierra(s, x);
  });
}
function cierra(s: Sesion, x: Simulacro) {
  let puntos = 0;
  for (const f of s.datos.l) {
    const q = PREGUNTA.get(f.id)!, vale = f.pts ?? 1;
    if (q.k === "papel") puntos += vale * califica(f, q, f.cri ?? []);
    else {
      const c = corrige(q, f, f.val);
      f.res = !c.vacio && c.bien ? "bien" : tocada(q, f.val) ? "mal" : "blanco";
      f.seg = f.res === "bien";
      f.msg = f.res === "mal" ? c.msg : undefined;
      puntos += f.res === "bien" ? vale : f.res === "mal" ? -x.pen * vale : 0;
    }
    anota(f.id, f.res!, !!f.seg);
  }
  s.datos.corrigiendo = false; s.fin = Date.now(); guarda(s);
  const total = s.datos.l.reduce((a, f) => a + (f.pts ?? 1), 0);
  db().prepare("insert into nota (sesion, simulacro, dia, puntos, total) values (?, ?, ?, ?, ?)").run(s.id, x.id, hoy(), Math.round(puntos * 100) / 100, Math.round(total * 100) / 100);
}
/** Si el reloj se agotó con la página cerrada, se corrige con lo que había guardado */
export function entregaVencido(id: string) {
  const s = leeSesion(id);
  if (s?.tipo === "simulacro" && !s.fin && Date.now() > s.datos.hasta! + 5000) entrega(id);
}
export type Nota = { sesion: string; simulacro: string; dia: string; puntos: number; total: number };
export const notas = () => db().prepare("select nota.* from nota join sesion on sesion.id = nota.sesion order by sesion.fin desc").all() as unknown as Nota[];

export function vista(s: Sesion): SesionVista {
  const l = s.datos.l.map((f): Vista => {
    const x = PREGUNTA.get(f.id)!, t = TAREA[x.s], p = problema(x, f), fin = !!f.res;
    const v: Vista = { k: x.k, q: p?.q ?? x.q, tema: { id: t.id, t: t.t, s: t.s }, otra: !!f.otra, val: f.val, res: f.res, seg: f.seg, msg: f.msg };
    if (x.ctx) v.contexto = CONTEXTO[x.ctx];
    if (x.k === "test" || x.k === "multi") v.opciones = f.ord!.map((i) => ({ v: String(i), t: x.o[i] }));
    if (x.k === "vf") v.opciones = [{ v: "true", t: "Verdadero" }, { v: "false", t: "Falso" }];
    if (f.pts) v.pts = f.pts;
    if (x.k === "salida") v.cod = x.cod;
    if (x.k === "papel") {
      v.f = x.f; v.origen = x.e ? `${x.d}, ${x.e}` : x.d; v.cod = x.cod; v.pista = x.pi; v.marcados = f.cri ?? [];
      if (fin || f.vista || s.datos.corrigiendo) { v.criterios = x.cri; v.codigo = x.sol; v.explicacion = (x.txt ?? "") + x.x; }
    }
    if (x.k === "mongo") v.ini = x.ini;
    if (x.k === "orden") v.lineas = f.ord!.map((i) => ({ i, t: x.l[i].trim() }));
    if (p) v.unidad = p.u;
    if (x.k !== "papel" && (fin || f.vista || s.datos.corrigiendo)) v.explicacion = x.x ?? "";
    if (fin || s.datos.corrigiendo) {
      if (x.k === "test" || x.k === "vf" || x.k === "multi") v.buena = String(x.a);
      if (p) v.pasos = p.pasos;
      v.codigo = x.k === "salida" ? x.r : x.k === "orden" ? x.l.join("\n") : x.k === "mongo" ? x.sol : undefined;
    }
    return v;
  });
  return { id: s.id, tipo: s.tipo, titulo: s.titulo, mezcla: !!s.datos.mezcla, fin: !!s.fin, hasta: s.datos.hasta, corrigiendo: !!s.datos.corrigiendo, l };
}
/** Preguntas de un tema que aún no has visto nunca */
export const sinVer = (tema: string, R = repasos()) => BANCO.filter((x) => x.s === tema && !R[x.id]).length;
