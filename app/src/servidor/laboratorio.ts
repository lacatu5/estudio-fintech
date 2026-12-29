import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { MONGO, PIG, TABLAS } from "@/contenido/laboratorio/datos.js";
import type { Celda, Lenguaje, Sid } from "@/nucleo/tipos";
import { db } from "./db";
import { INDICE_LECCIONES } from "./lecciones";
import { ejecuta, type Ejecucion } from "./ejecutar";

type Fuente = { k: "texto" | "codigo" | "reto"; id: string; l: Lenguaje; hilos: boolean; falla: boolean; orden: boolean; sigue: boolean; cuerpo: string } & Partial<Record<"antes" | "pregunta" | "explica" | "inicio" | "pista" | "sol" | "pruebas" | "salida", string>>;
export type Leccion = { id: string; s: Sid; temas: string[]; t: string; q: string; practica: boolean; /** De qué reto se parte, si no es del anterior */ desde?: string; c: Fuente[] };

const esc = (t: string) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
/** Las lecciones usan un Markdown mínimo: párrafos, listas, negrita, cursiva y código */
export const html = (t: string) => {
  const linea = (x: string) => esc(x).split(/(`[^`]+`)/).map((p) => (p.startsWith("`") ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>"))).join("");
  // La negrita puede llevar código dentro
  const rica = (x: string) => linea(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  return t.trim().split(/\n\s*\n/).map((p) => (/^- /.test(p) ? `<ul>${p.split(/\n(?=- )/).map((x) => `<li>${rica(x.slice(2))}</li>`).join("")}</ul>` : `<p>${rica(p)}</p>`)).join("");
};

function lee(s: Sid, f: string = s): Leccion[] {
  const src = readFileSync(path.join(process.cwd(), "src", "contenido", "laboratorio", `${f}.md`), "utf8");
  return src.split(/^# (?=[\w-]+ \| )/m).slice(1).map((b) => {
    const [cab, q, ...resto] = b.split("\n"), [id, , temas, t, tipo, desde] = cab.split(" | ");
    const c: Fuente[] = [];
    let campo = "cuerpo", n = 0;
    for (const x of resto) {
      const m = /^@(\w+)(.*)$/.exec(x);
      if (!m) { if (c.length) { const f = c.at(-1) as unknown as Record<string, string>; f[campo] = `${f[campo] ?? ""}${x}\n`; } continue; }
      const [, que, mas] = m, op = mas.trim().split(/\s+/);
      if (que === "texto" || que === "codigo" || que === "reto") { c.push({ k: que, id: que === "texto" ? "" : `c${++n}`, l: op[0] as Lenguaje, hilos: op.includes("hilos"), falla: op.includes("falla"), orden: false, sigue: false, cuerpo: "" }); campo = "cuerpo"; }
      else if (que === "orden") c.at(-1)!.orden = true;
      else if (que === "sigue") c.at(-1)!.sigue = true;
      else campo = que;
    }
    for (const f of c as unknown as Record<string, unknown>[]) for (const k of Object.keys(f)) if (typeof f[k] === "string") f[k] = (f[k] as string).trim();
    return { id, s, temas: temas.split(" "), t, q, practica: tipo === "practica" || tipo === "matriz", desde, c };
  });
}
let lecciones: Leccion[] | undefined;
const todas = () => (["cpp", "big"] as const).flatMap((s) => [...lee(s), ...lee(s, `practicas-${s}`), ...(s === "cpp" ? lee(s, "retos-matrix") : [])]);
export const LECCIONES = () => (process.env.NODE_ENV === "production" ? (lecciones ??= todas()) : todas());
export const leccion = (id: string) => LECCIONES().find((x) => x.id === id);

/** Los datos que usa el código de una lección, para no enseñar tablas que no tocan */
export const datosDe = (x: Leccion) => {
  const cod = x.c.map((c) => (c.k === "codigo" ? c.cuerpo : c.k === "reto" ? [c.inicio, c.antes, c.sol, c.pruebas].join("\n") : "")).join("\n");
  const usa = (n: string) => new RegExp(`\\b${n}\\b`).test(cod);
  return { mongo: DATOS.mongo.filter((y) => usa(y.n.slice(3))), tablas: DATOS.tablas.filter((y) => usa(y.n)), notas: usa("notas.txt") ? PIG["/datos/notas.txt"].join("\n") : undefined };
};
const DATOS = {
  mongo: Object.entries(MONGO).map(([n, l]) => ({ n: `db.${n}`, t: (l as string[]).join("\n") })),
  tablas: Object.entries(TABLAS).map(([n, t]) => ({ n, col: t.col.map((c: string[]) => c[0]), filas: t.filas as (string | number | null)[][] })),
};

const guardadas = () => db().prepare("select leccion, celda, codigo, hecha from celda").all() as { leccion: string; celda: string; codigo: string; hecha: string | null }[];
export function progreso() {
  const g = guardadas().filter((x) => x.hecha);
  return LECCIONES().map((x) => {
    const r = x.c.filter((c) => c.k === "reto");
    return { ...x, retos: r.length, hechos: r.filter((c) => g.some((y) => y.leccion === x.id && y.celda === c.id)).length, empezada: g.some((y) => y.leccion === x.id) };
  });
}
/** En los retos con la matriz se sigue con la clase del tema anterior: la tuya si la pasaste, o si no su solución */
function heredado(x: Leccion, inicio: string) {
  const i = INDICE_LECCIONES.findIndex((l) => `matriz-${l.id}` === x.id);
  // No todas las lecciones tienen reto: se sigue con la última que lo tenga
  const previa = INDICE_LECCIONES.slice(0, Math.max(0, i)).findLast((l) => leccion(`matriz-${l.id}`));
  if (!previa) return;
  const de = x.desde ?? `matriz-${previa.id}`;
  const antes = leccion(de), reto = antes?.c.find((c) => c.k === "reto");
  if (!antes || !reto) return;
  const g = db().prepare("select codigo, hecha from celda where leccion = ? and celda = ?").get(antes.id, reto.id) as { codigo: string; hecha: string | null } | undefined;
  const propio = !!g?.hecha;
  const cod = (propio ? g.codigo : reto.sol ?? "").replace(/^\s*\/\/ Escribe aquí.*\n/gm, "").trim();
  // Lo nuevo puede pedir cabeceras que la clase anterior no tenía
  const faltan = inicio.split("\n").filter((l) => l.startsWith("#include") && !cod.includes(l.trim()));
  return { cod: `${[...faltan, cod].join("\n")}\n`, base: { de: INDICE_LECCIONES.find((l) => `matriz-${l.id}` === de)!.titulo, propio } };
}

/** Lo que ve el navegador: sin soluciones ni comprobaciones */
export function celdas(x: Leccion): Celda[] {
  const g = guardadas().filter((y) => y.leccion === x.id);
  return x.c.map((c, i): Celda => {
    const y = g.find((z) => z.celda === c.id);
    if (c.k === "texto") return { k: "texto", h: html(c.cuerpo) };
    if (c.k === "codigo") return { k: "codigo", id: c.id, l: c.l, cod: c.cuerpo, q: c.pregunta && html(c.pregunta), x: c.explica && html(c.explica), falla: c.falla, guardado: y?.codigo, hecha: !!y?.hecha };
    const h = heredado(x, c.inicio ?? "");
    return { k: "reto", id: c.id, l: c.l, h: html(c.cuerpo), cod: h?.cod ?? c.inicio ?? "", base: h?.base, cero: h && (c.inicio ?? ""), pista: c.pista && html(c.pista), antes: c.antes, sigue: c.sigue ? x.c.slice(0, i).findLast((z) => z.k === "reto")?.id : undefined, salida: c.salida, guardado: y?.codigo, hecha: !!y?.hecha };
  });
}

const busca = (id: string, celda: string) => { const c = leccion(id)?.c.find((x) => x.id && x.id === celda); if (!c) throw new Error("Esa celda no existe."); return c; };
export function guarda(id: string, celda: string, codigo: string, hecha: string | null) {
  busca(id, celda);
  db().prepare("insert into celda (leccion, celda, codigo, hecha) values (?, ?, ?, ?) on conflict (leccion, celda) do update set codigo = excluded.codigo, hecha = coalesce(celda.hecha, excluded.hecha)").run(id, celda, codigo, hecha);
}
// Si el ejercicio cambia los datos, cuenta cómo queda la colección y no el resumen de cada orden
const filas = (x: string, orden: boolean) => { const t = x.split("Así queda la colección:").at(-1)!; const l = t.split("\n").map((x) => x.trim()).filter(Boolean); return (orden ? l : l.sort()).join("\n"); };

export type Resultado = Omit<Ejecucion, "esperada"> & { bien?: boolean; esperada?: string };
export async function corre(id: string, celda: string, codigo: string): Promise<Resultado> {
  const c = busca(id, celda), reto = c.k === "reto";
  if (!codigo.trim()) return { ok: false, salida: "", error: "No hay nada que ejecutar todavía." };
  const { esperada, ...r } = await ejecuta(c.l, codigo, { antes: c.antes, pruebas: c.pruebas, hilos: c.hilos, sol: reto && c.l !== "cpp" ? c.sol : undefined });
  if (!reto) return r;
  if (c.salida) { const bien = r.ok && filas(r.salida, true) === filas(c.salida, true); return { ...r, bien, esperada: bien || !r.ok ? undefined : c.salida }; }
  if (c.l === "cpp") return { ...r, bien: r.ok && !!r.pruebas?.length && r.pruebas.every((x) => x.ok) };
  if (!r.ok || esperada === undefined) return { ...r, bien: false };
  const bien = filas(r.salida, c.orden) === filas(esperada, c.orden);
  return { ...r, bien, esperada: bien ? undefined : esperada };
}
export const solucion = (id: string, celda: string) => { const c = busca(id, celda); return { sol: c.sol ?? "", x: html(c.explica ?? "") }; };
