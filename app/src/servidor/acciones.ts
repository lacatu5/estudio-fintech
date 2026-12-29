"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Estudio from "@/nucleo/estudio.js";
import { S } from "@/nucleo/plan.js";
import type { Sid, Valor } from "@/nucleo/tipos";
import { BANCO, TAREA, asignaturaDe, deTema, hoy, marcas, pendientes, repasos, type Marca } from "./datos";
import { db } from "./db";
import { guardaPosicion } from "./diapositivas";
import * as lab from "./laboratorio";
import { INDICE_LECCIONES } from "./lecciones";
import * as ses from "./sesiones";

const refresca = () => revalidatePath("/", "layout");
const valor = (v: unknown): Valor => (Array.isArray(v) ? v.filter((n) => Number.isInteger(n)).slice(0, 60) : typeof v === "string" ? v.slice(0, 8000) : null);

export async function marcar(id: string, que: Marca, si: boolean) {
  if (!TAREA[id] || !["leida", "practicada", "hecha"].includes(que)) throw new Error("Tarea desconocida.");
  db().prepare(`insert into tema (id, ${que}) values (?, ?) on conflict (id) do update set ${que} = excluded.${que}`).run(id, si ? hoy() : null);
  refresca();
}
export async function ajustarBloques(n: number) {
  if (!Number.isInteger(n) || n < 3 || n > 9) throw new Error("Horas fuera de rango.");
  db().prepare("insert into ajuste (clave, valor) values ('bloques', ?) on conflict (clave) do update set valor = excluded.valor").run(String(n));
  refresca();
}

export async function guardarLeccion(id: string, paso: number, terminada: boolean) {
  if (!INDICE_LECCIONES.some((x) => x.id === id) || !Number.isInteger(paso) || paso < 0 || paso > 20) throw new Error("Lección desconocida.");
  db().prepare("insert into leccion (id, paso, terminada) values (?, ?, ?) on conflict (id) do update set paso = excluded.paso, terminada = coalesce(leccion.terminada, excluded.terminada)").run(id, paso, terminada ? hoy() : null);
  refresca();
}

export async function practicarTema(id: string) {
  const t = TAREA[id];
  if (!t) return;
  redirect(`/practica/${ses.nuevaSesion("practica", t.t, Estudio.tanda(deTema(id), repasos(), hoy(), 12), { tema: id })}`);
}
export async function repasarHoy() {
  const l = Estudio.intercala(pendientes().slice(0, 20));
  if (!l.length) redirect("/");
  redirect(`/practica/${ses.nuevaSesion("practica", "Repaso de hoy", l, { mezcla: true })}`);
}
export async function practicarMezclado(s: Sid) {
  if (!S[s]) return;
  const R = repasos(), M = marcas(), todo = BANCO.filter((x) => asignaturaDe(x) === s), vistas = todo.filter((x) => R[x.id] || M[x.s]?.leida);
  const l = Estudio.intercala(Estudio.tanda(vistas.length >= 8 ? vistas : todo, R, hoy(), 15));
  redirect(`/practica/${ses.nuevaSesion("practica", `${S[s].n}, mezclado`, l, { mezcla: true })}`);
}
export async function practicarFallos(s?: Sid) {
  const R = repasos();
  const l = BANCO.filter((x) => R[x.id]?.f && !Estudio.dominada(R[x.id]) && (!s || asignaturaDe(x) === s)).sort((a, b) => R[b.id].f - R[a.id].f).slice(0, 20);
  if (!l.length) return;
  redirect(`/practica/${ses.nuevaSesion("practica", s ? `Tus fallos de ${S[s].n}` : "Tus fallos", Estudio.intercala(l), { mezcla: true })}`);
}
export async function practicarPapel(s: Sid, solo?: "escribir" | "matriz" | "vecnum") {
  const R = repasos(), M = marcas(), todo = BANCO.filter((x) => asignaturaDe(x) === s && x.k === "papel" && (!solo || (x.g === "escribir" && (solo === "escribir" || (solo === "vecnum" ? x.d === "Ejemplo vecnum" : !!x.d?.startsWith("Lab"))))));
  if (!todo.length) return;
  const vistas = todo.filter((x) => M[x.s]?.leida);
  redirect(`/practica/${ses.nuevaSesion("practica", solo ? `${S[s].n}, ${solo === "matriz" ? "matrix de las prácticas" : solo === "vecnum" ? "vecnum" : "escribir código"}` : `${S[s].n}, en papel`, Estudio.intercala(Estudio.tanda(vistas.length >= 6 ? vistas : todo, R, hoy(), 5)), { mezcla: true })}`);
}
export async function guardarCriterios(id: string, i: number, m: number[]) { ses.marcaCriterios(id, i, valor(m) as number[]); }
export async function calificar(id: string, todos: number[][]) { todos.slice(0, 60).forEach((m, i) => ses.marcaCriterios(id, i, valor(m) as number[])); ses.ponNota(id); refresca(); }
export async function empezarSimulacro(id: string) {
  const n = ses.nuevoSimulacro(id);
  if (n) redirect(`/practica/${n}`);
}

const devuelve = (id: string) => { const s = ses.leeSesion(id); if (!s) throw new Error("Esa sesión no existe."); return ses.vista(s); };
export async function contestar(id: string, i: number, val: Valor, modo: "seguro" | "dudas" | "blanco" | "mal" | "bien") {
  const aviso = ses.contesta(id, i, valor(val), modo);
  return { aviso, sesion: devuelve(id) };
}
export async function descubrir(id: string, i: number, val: Valor) { ses.descubre(id, i, valor(val)); return devuelve(id); }
export async function verEjemplo(id: string, i: number) { return ses.ejemplo(id, i); }
export async function terminar(id: string) { ses.termina(id); refresca(); }
export async function guardar(id: string, vals: Valor[]) { ses.guardaRespuestas(id, vals.slice(0, 60).map(valor)); }
export async function entregar(id: string, vals: Valor[]) { ses.guardaRespuestas(id, vals.slice(0, 60).map(valor)); ses.entrega(id); refresca(); }

/** Ejecuta código de verdad: solo si la petición llega a este ordenador por su nombre local */
export async function ejecutarCelda(leccion: string, celda: string, codigo: string) {
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test((await headers()).get("host") ?? "")) throw new Error("El laboratorio solo funciona en tu ordenador.");
  const cod = String(codigo).slice(0, 20_000), r = await lab.corre(String(leccion), String(celda), cod);
  lab.guarda(leccion, celda, cod, r.bien !== false ? hoy() : null);
  return { ...r, solucion: r.bien ? lab.solucion(leccion, celda) : undefined };
}
export async function verSolucion(leccion: string, celda: string) { return lab.solucion(String(leccion), String(celda)); }
export async function guardarCelda(leccion: string, celda: string, codigo: string) { lab.guarda(String(leccion), String(celda), String(codigo).slice(0, 20_000), null); }

/** Sin refrescar nada: se llama a cada diapositiva que pasas */
export async function guardarDiapositiva(id: string, n: number) { guardaPosicion(String(id), Number(n)); }
