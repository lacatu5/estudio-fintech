// npm test: contesta todas las preguntas bien y mal contra una base de datos temporal
import "./entorno.mjs";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "enero-"));
process.env.PAP_DB = join(dir, "p.db");
const { BANCO, CONTEXTO, GUIAS, TAREA, marcas, repasos, hoy } = await import("@/servidor/datos");
const s = await import("@/servidor/sesiones");
const { db } = await import("@/servidor/db");
const { default: Problemas } = await import("@/nucleo/problemas.js");
const { SIMULACROS } = await import("@/nucleo/simulacros");

const buena = (x, f) => x.k === "multi" ? x.a : x.k === "test" ? String(x.a) : x.k === "vf" ? String(x.a) : x.k === "salida" ? x.r : x.k === "orden" ? x.l.map((_, i) => i) : x.k === "mongo" ? x.sol : x.k === "num" ? String(Problemas.crea(x.p, f.p).v).replace(".", ",") : "algo";
const mala = (x, f) => x.k === "multi" ? [x.a[0] === 0 ? 1 : 0] : x.k === "test" ? String((x.a + 1) % x.o.length) : x.k === "vf" ? String(!x.a) : x.k === "salida" ? "zzz" : x.k === "orden" ? x.l.map((_, i) => i).reverse() : x.k === "mongo" ? "db.clientes.find({nadie:1})" : x.k === "num" ? String(Problemas.crea(x.p, f.p).v * 3 + 7) : "algo";
const solucion = (v) => ["buena", "pasos", "codigo", "explicacion", "msg", "criterios"].filter((k) => v[k] !== undefined);

let n = 0;
for (const x of BANCO) {
  assert.ok(TAREA[x.s] && GUIAS[TAREA[x.s].s].s.some((g) => g.id === x.s), `${x.id}: sin guía`);
  const id = s.nuevaSesion("practica", "p", [x], { tema: x.s });
  if (x.k === "papel") {
    assert.deepEqual(solucion(s.vista(s.leeSesion(id)).l[0]), [], `${x.id}: enseña la solución antes de tiempo`);
    assert.ok(x.cri.length >= 3 && (x.sol || x.txt) && (!x.ctx || CONTEXTO[x.ctx]), `${x.id}: incompleto`);
    s.descubre(id, 0, null);
    assert.ok(s.vista(s.leeSesion(id)).l[0].criterios, `${x.id}: no enseña los criterios`);
    s.contesta(id, 0, x.cri.map((_, i) => i), "seguro"); s.termina(id);
    assert.ok(s.leeSesion(id).fin && s.leeSesion(id).datos.l[0].seg, `${x.id}: rechaza todo bien`);
    const m = s.nuevaSesion("practica", "p", [x]); s.contesta(m, 0, [99, -1], "seguro");
    assert.deepEqual([s.leeSesion(m).datos.l[0].res, s.leeSesion(m).datos.l.length], ["mal", 1], `${x.id}: cuenta criterios que no existen`);
    n++; continue;
  }
  assert.deepEqual(solucion(s.vista(s.leeSesion(id)).l[0]), [], `${x.id}: enseña la solución antes de tiempo`);
  if (x.k !== "abre") assert.ok(s.contesta(id, 0, x.k === "mongo" ? "" : x.k === "orden" || x.k === "multi" ? [] : null, "seguro"), `${x.id}: acepta el vacío`);
  s.termina(id); assert.equal(s.leeSesion(id).fin, null, `${x.id}: termina sin contestar`);
  assert.equal(s.contesta(id, 0, buena(x, s.leeSesion(id).datos.l[0]), x.k === "abre" ? "bien" : "seguro"), null, x.id);
  assert.equal(s.leeSesion(id).datos.l[0].res, "bien", `${x.id}: rechaza la buena`);
  s.termina(id); assert.ok(s.leeSesion(id).fin);
  const m = s.nuevaSesion("practica", "p", [x]);
  s.contesta(m, 0, mala(x, s.leeSesion(m).datos.l[0]), x.k === "abre" ? "mal" : "seguro");
  const l = s.leeSesion(m).datos.l;
  assert.equal(l[0].res, "mal", `${x.id}: acepta la mala`);
  assert.ok(l.length === 2 && l[1].otra, `${x.id}: no vuelve al final`);
  n++;
}
assert.equal(Object.keys(repasos()).length, BANCO.length);
assert.ok(Object.values(marcas()).some((m) => m.practicada === hoy()));

for (const x of SIMULACROS.filter((y) => y.papel)) {
  for (const modo of ["bien", "blanco"]) {
    const id = s.nuevoSimulacro(x.id), l = s.leeSesion(id).datos.l;
    assert.equal(l.length, x.m.reduce((a, [, , k]) => a + k, 0), `${x.id}: faltan preguntas`);
    assert.equal(l.reduce((a, f) => a + f.pts, 0), 10, `${x.id}: no suma 10`);
    s.vista(s.leeSesion(id)).l.forEach((v) => assert.deepEqual(solucion(v), []));
    const q = (f) => BANCO.find((y) => y.id === f.id);
    if (modo === "bien") s.guardaRespuestas(id, l.map((f) => (q(f).k === "papel" ? null : buena(q(f), f))));
    s.ponNota(id); assert.equal(s.leeSesion(id).fin, null, `${x.id}: pone nota sin entregar`);
    s.entrega(id); s.entrega(id);
    assert.ok(s.leeSesion(id).datos.corrigiendo && !s.leeSesion(id).fin);
    s.guardaRespuestas(id, l.map(() => "true"));
    if (modo === "bien") l.forEach((f, i) => { if (q(f).k === "papel") s.marcaCriterios(id, i, q(f).cri.map((_, j) => j)); });
    s.ponNota(id); s.ponNota(id);
    const nota = s.notas().filter((y) => y.sesion === id);
    assert.equal(nota.length, 1);
    assert.deepEqual([nota[0].puntos, nota[0].total], [modo === "bien" ? 10 : 0, 10], `${x.id} ${modo}`);
  }
}
for (const x of SIMULACROS.filter((y) => !y.papel)) {
  for (const modo of ["bien", "mal", "blanco"]) {
    const id = s.nuevoSimulacro(x.id), l = s.leeSesion(id).datos.l;
    assert.equal(l.length, x.m.reduce((a, [, , k]) => a + k, 0), `${x.id}: faltan preguntas`);
    s.vista(s.leeSesion(id)).l.forEach((v) => assert.deepEqual(solucion(v), []));
    const q = (f) => BANCO.find((y) => y.id === f.id);
    if (modo !== "blanco") s.guardaRespuestas(id, l.map((f) => (modo === "bien" ? buena : mala)(q(f), f)));
    s.entrega(id); s.entrega(id);
    const nota = s.notas().filter((y) => y.sesion === id);
    assert.equal(nota.length, 1);
    const espera = modo === "bien" ? l.length : modo === "blanco" ? 0 : Math.round(-x.pen * l.length * 100) / 100;
    assert.ok(Math.abs(nota[0].puntos - espera) < 0.011, `${x.id} ${modo}: ${nota[0].puntos} y no ${espera}`);
  }
}
// Reloj agotado con la página cerrada
if (SIMULACROS.length) {
  const v = s.nuevoSimulacro(SIMULACROS[0].id), z = s.leeSesion(v);
  s.entregaVencido(v); assert.equal(s.leeSesion(v).fin, null);
  db().prepare("update sesion set datos = ? where id = ?").run(JSON.stringify({ ...z.datos, hasta: Date.now() - 9000 }), v);
  s.entregaVencido(v); assert.ok(s.leeSesion(v).fin);
}
rmSync(dir, { recursive: true });
console.log(`Correcto: ${n} preguntas, ${SIMULACROS.length} simulacros`);
