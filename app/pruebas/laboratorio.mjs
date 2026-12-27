// npm run test:lab: ejecuta de verdad todas las celdas, las soluciones y los puntos de partida
import "./entorno.mjs";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "enero-"));
process.env.PAP_DB = join(dir, "p.db");
const { LECCIONES, corre, celdas } = await import("@/servidor/laboratorio");
const { TAREA } = await import("@/servidor/datos");
const ver = process.argv.includes("--ver"), solo = process.argv.slice(2).filter((x) => !x.startsWith("--"));
const mal = [];
let n = 0;
async function revisa(x) {
  let sale = "";
  x.temas.forEach((t) => assert.ok(TAREA[t], `${x.id}: no existe el tema ${t}`));
  assert.ok(!JSON.stringify(celdas(x)).includes('"sol"'));
  for (const c of x.c.filter((c) => c.k !== "texto")) {
    const id = `${x.id}.${c.id}`, r = await corre(x.id, c.id, c.k === "reto" ? c.sol : c.cuerpo);
    n++;
    sale += (`\n== ${id} [${c.l}]\n${r.salida}${r.error ? `\nERROR ${r.error}\nAYUDA ${r.ayuda}` : r.ayuda ? `\nAVISO ${r.ayuda}` : ""}`);
    if (c.k === "codigo" ? r.ok === c.falla : !r.bien) mal.push(`${id}: ${c.k === "reto" ? "la solución no pasa" : c.falla ? "debería fallar" : "falla"} ${JSON.stringify(r)}`);
    if (c.falla && !r.ayuda) mal.push(`${id}: falla sin explicación: ${r.error}`);
    if (c.k === "reto") {
      const i = await corre(x.id, c.id, c.inicio || " ");
      if (i.bien) mal.push(`${id}: el punto de partida ya está bien`);
      sale += (`\n   -- inicio: ${JSON.stringify(i).slice(0, 400)}`);
    }
  }
  if (ver) console.log(sale);
}
const cola = LECCIONES().filter((x) => !solo.length || solo.includes(x.id));
await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) await revisa(cola.shift()); }));
rmSync(dir, { recursive: true });
console.log(mal.length ? mal.join("\n") : `Correcto: ${n} celdas ejecutadas`);
process.exit(mal.length ? 1 : 0);
