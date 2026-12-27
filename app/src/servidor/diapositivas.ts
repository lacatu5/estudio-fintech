import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Caja, Diapo, Dibujo, Tramo } from "@/nucleo/tipos";
import { db } from "./db";
import { html } from "./laboratorio";

/** Presentaciones que cubre cada tema: nombre y páginas */
export const FUENTES: Record<string, [string, number]> = {
  "constr": ["Constructores y destructores", 67], "copia": ["Copia", 44], "move": ["Movimiento", 56], "noexcept": ["Excepciones", 63],
  "memoria": ["Gestión de memoria", 156], "dynpol": ["Polimorfismo dinámico", 123], "generic": ["Programación genérica", 102], "stl": ["Biblioteca estándar", 69],
  "fundcap": ["Fundamentos de computadores", 75], "intro": ["Introducción a la concurrencia", 35], "hilos": ["Hilos", 37], "sincr": ["Sincronización", 41],
  "tbb": ["Introducción a la programación paralela", 26], "patrones": ["Patrones en oneTBB", 44],
};
/** Código que se comprueba: `modo` dice qué debe pasar al compilarlo y ejecutarlo */
export type Codigo = { fuente: string; modo: string[]; sale?: string };
type Entera = Diapo & { codigo?: Codigo };
export type Presentacion = { id: string; t: string; orden: string; l: Entera[] };

const caja = (x: string): Caja => {
  const [n, ...r] = x.split("="), v = r.join("=").trim(), m = /^@(\w+)(?:\+(\d+))?$/.exec(v);
  return m ? { n: n.trim(), v: "", a: m[1], pos: m[2] ? Number(m[2]) : undefined } : { n: n.trim(), v };
};
function dibujo(l: string[]): Dibujo | undefined {
  if (!l.length) return;
  const que = l[0].split(" ")[0], resto = (x: string) => x.slice(x.indexOf(" ") + 1).trim();
  if (que === "hilo") return { k: "hilos", l: l.map((x) => {
    const [n, t] = resto(x).split(/:([\s\S]*)/);
    return { n, t: t.split(";").map((y): Tramo => {
      const [, m, tx, c] = /^\s*([-!_]?)(.*?)\s*(?:\*(\d+))?\s*$/.exec(y)!;
      return { t: tx, n: Number(c ?? 1), k: m === "-" ? "espera" : m === "!" ? "solo" : m === "_" ? "hueco" : "trabaja" };
    }) };
  }) };
  if (que === "clase") return { k: "clases", l: l.map((x) => {
    const [cab, m = ""] = resto(x).split(/:\s([\s\S]*)/), [n, de] = cab.split("<").map((y) => y.trim());
    return { n, de, m: m.split(";").map((y) => y.trim()).filter(Boolean) };
  }) };
  if (que === "barra") return { k: "barras", l: l.map((x) => { const [n, y] = resto(x).split(" = "), [v, p] = y.split(" / "); return { n, v, p: Number(p) }; }) };
  let marco: string | undefined;
  return { k: "memoria", l: l.flatMap((x) => {
    const z = x.split(" ")[0], r = resto(x);
    if (z === "marco") { marco = r; return []; }
    if (z !== "pila" && z !== "monton") throw new Error(`Dibujo desconocido: ${x}`);
    const m = /^(\w+)(?:\s+(liberado|perdido))?(?:\s+\[(.+?)\])?\s*(?:\{(.*)\}|=(.*))$/.exec(r);
    if (!m) throw new Error(`Dibujo mal escrito: ${x}`);
    const [, n, estado, nota, obj, val] = m, mm = z === "pila" ? marco : undefined;
    marco = z === "pila" ? undefined : marco;
    return [{ n, zona: z, marco: mm, estado: estado as "liberado" | undefined, nota, objeto: obj !== undefined,
      cajas: obj !== undefined ? obj.split(";").map(caja) : z === "pila" ? [caja(`${n}=${val}`)] : val.trim().split(/\s+/).map((v) => caja(`=${v}`)) }];
  }) };
}

const esc = (t: string) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const CLAVES = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(if|else|for|while|return|class|struct|public|private|protected|const|constexpr|virtual|override|final|new|delete|template|typename|noexcept|throw|try|catch|explicit|default|nullptr|this|auto|void|int|double|bool|char|using|operator|mutable|static|thread_local|true|false|friend)\b/g;
const pinta = (x: string) => { let r = "", i = 0; for (const m of x.matchAll(CLAVES)) { r += esc(x.slice(i, m.index)); r += `<span class="${m[1] ? "co" : m[2] ? "te" : "cl"}">${esc(m[0])}</span>`; i = m.index + m[0].length; } return r + esc(x.slice(i)) || " "; };
const numeros = (x: string) => x.split(",").flatMap((y) => { const [a, b = a] = y.split("-").map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });

function lee(f: string): Presentacion[] {
  const src = readFileSync(path.join(process.cwd(), "src", "contenido", "diapositivas", f), "utf8");
  return src.split(/^# (?=c\d+ \| )/m).slice(1).map((b) => {
    const [cab, ...resto] = b.split("\n"), [id, t] = cab.split(" | "), [intro, ...trozos] = resto.join("\n").split(/^## /m), piezas: Record<string, string> = {};
    const sinPiezas = intro.replace(/^~~~pieza (\w+)\n([\s\S]*?)^~~~$/gm, (_, n: string, c: string) => { piezas[n] = c; return ""; });
    return { id, t, orden: html(sinPiezas), l: trozos.map((x): Entera => {
      const [c, ...lin] = x.split("\n"), [tt, refs] = c.split(" | "), d: Entera = { t: tt, h: "", ref: [], pasos: [] };
      if (refs) d.ref = refs.split("; ").map((r) => { const [k, p] = r.split(" "); if (!FUENTES[k] || !p) throw new Error(`${id}, ${tt}: fuente ${r}`); return `${FUENTES[k][0]}, ${/[-,]/.test(p) ? "págs." : "pág."} ${p.replaceAll(",", ", ")}`; });
      let texto = "", bloque: string | null = null, cuerpo: string[] = [], donde: "h" | "p" | "q" | "r" = "h";
      const pasos: { l: number[]; h: string; d: string[] }[] = [];
      const suma = (s: string) => { if (donde === "h") texto += s; else if (donde === "p") pasos.at(-1)!.h += s; else d[donde] = (d[donde] ?? "") + s; };
      for (const y of lin) {
        if (bloque !== null) {
          if (y !== "~~~") { cuerpo.push(y); continue; }
          const [que, ...modo] = bloque.split(" ");
          if (que === "cpp") {
            const con = modo.filter((m) => m.startsWith("con=")).flatMap((m) => m.slice(4).split(","));
            const vis = cuerpo.filter((z) => !z.startsWith("#>"));
            d.cod = vis.map(pinta);
            d.aviso = modo.includes("mal") ? "No compila" : ["choca", "carrera", "ub"].some((m) => modo.includes(m)) ? "Compila, pero está mal" : undefined;
            d.codigo = { modo, fuente: `${con.map((k) => { if (!piezas[k]) throw new Error(`${id}: falta la pieza ${k}`); return piezas[k]; }).join("\n")}\n#line 1 "diapo.cpp"\n${cuerpo.map((z) => z.replace(/^#> ?/, "")).join("\n")}` };
          } else if (que === "sale") { d.sale = cuerpo.join("\n"); if (d.codigo) d.codigo.sale = d.sale; }
          else if (que === "tabla") d.tabla = cuerpo.map((z) => z.split(" | ").map((q) => html(q.trim()).replace(/^<p>|<\/p>$/g, "")));
          else throw new Error(`${id}, ${tt}: bloque ${que}`);
          bloque = null; continue;
        }
        if (y.startsWith("~~~")) { bloque = y.slice(3); cuerpo = []; continue; }
        const m = /^\* (?:([\d,-]+): )?(.*)$/.exec(y);
        if (m) { pasos.push({ l: m[1] ? numeros(m[1]) : [], h: m[2], d: [] }); donde = "p"; }
        else if (y.startsWith("| ")) { if (!pasos.length) throw new Error(`${id}, ${tt}: dibujo sin paso`); pasos.at(-1)!.d.push(y.slice(2)); }
        else if (y.startsWith("? ")) { donde = "q"; suma(y.slice(2)); }
        else if (y.startsWith("= ")) { donde = "r"; suma(y.slice(2)); }
        else suma(`\n${y}`);
      }
      d.h = texto.trim() && html(texto);
      d.pasos = pasos.map((p) => ({ l: p.l, h: html(p.h), d: dibujo(p.d) }));
      if (d.q) d.q = html(d.q);
      if (d.r) d.r = html(d.r);
      return d;
    }) };
  });
}
let hechas: Presentacion[] | undefined;
const todas = () => readdirSync(path.join(process.cwd(), "src", "contenido", "diapositivas")).filter((f) => f.endsWith(".md")).flatMap(lee).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
export const PRESENTACIONES = () => (process.env.NODE_ENV === "production" ? (hechas ??= todas()) : todas());
export const presentacion = (id: string) => PRESENTACIONES().find((x) => x.id === id);
/** Lo que ve el navegador: sin el código auxiliar que solo sirve para comprobar */
export const visibles = (p: Presentacion): Diapo[] => p.l.map((x) => { const d = { ...x }; delete d.codigo; return d; });

/** Por qué diapositiva vas en cada tema, contando desde 1 */
export function posiciones(): Record<string, number> {
  const f = db().prepare("select clave, valor from ajuste where clave like 'diapo:%'").all() as { clave: string; valor: string }[];
  return Object.fromEntries(f.map((x) => [x.clave.slice(6), Number(x.valor)]));
}
export function guardaPosicion(id: string, n: number) {
  const p = presentacion(id);
  if (!p || !Number.isInteger(n) || n < 1 || n > p.l.length) throw new Error("Esa diapositiva no existe.");
  db().prepare("insert into ajuste (clave, valor) values (?, ?) on conflict (clave) do update set valor = excluded.valor").run(`diapo:${id}`, String(n));
}
