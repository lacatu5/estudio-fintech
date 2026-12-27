// npm run test:diapos: compila y ejecuta el código de las diapositivas y comprueba sus salidas y dibujos
import "./entorno.mjs";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = mkdtempSync(join(tmpdir(), "enero-"));
process.env.PAP_DB = join(dir, "p.db");
const { PRESENTACIONES, FUENTES, visibles } = await import("@/servidor/diapositivas");
const { TAREA } = await import("@/servidor/datos");
const stubs = fileURLToPath(new URL("./stubs", import.meta.url));
const solo = process.argv.slice(2);
const corre = (cmd, args) => new Promise((ok) => execFile(cmd, args, { cwd: dir, timeout: 60_000, maxBuffer: 1 << 22 }, (e, out, err) => ok({ cod: e ? (e.code ?? e.signal ?? 1) : 0, out, err })));
const mal = [], cola = [];
let n = 0, diapos = 0;
for (const p of PRESENTACIONES()) {
  assert.ok(TAREA[p.id], `no existe el tema ${p.id}`);
  assert.ok(!JSON.stringify(visibles(p)).includes('"fuente"'));
  p.l.forEach((d, i) => {
    const id = `${p.id} ${i + 1} «${d.t}»`;
    diapos++;
    if (!(d.h || d.cod || d.tabla || d.pasos.length)) mal.push(`${id}: vacía`);
    if (d.q && !d.r) mal.push(`${id}: pregunta sin respuesta`);
    if (/—/.test(JSON.stringify(d))) mal.push(`${id}: raya larga`);
    for (const x of d.pasos) for (const k of x.l) if (!d.cod || k < 1 || k > d.cod.length) mal.push(`${id}: la línea ${k} no existe`);
    // Cada flecha apunta a una pieza de su mismo dibujo, y cada clase a una madre que está
    for (const { d: f } of d.pasos) {
      if (f?.k === "memoria") for (const c of f.l.flatMap((x) => x.cajas)) if (c.a && !f.l.some((x) => x.n === c.a)) mal.push(`${id}: flecha a ${c.a}, que no está`);
      if (f?.k === "clases") for (const c of f.l) if (c.de && !f.l.some((x) => x.n === c.de)) mal.push(`${id}: falta la clase ${c.de}`);
    }
    if (d.codigo && (!solo.length || solo.includes(p.id))) cola.push([id, d.codigo]);
  });
  for (const x of d_refs(p)) if (x) mal.push(x);
}
function d_refs(p) {
  return p.l.flatMap((d) => d.ref.map((r) => {
    const f = Object.values(FUENTES).find(([t]) => r.startsWith(`${t}, pág`));
    const nums = r.slice(f[0].length).match(/\d+/g).map(Number);
    return nums.some((x) => x < 1 || x > f[1]) && `${p.id} «${d.t}»: página fuera de rango en ${r}`;
  }));
}
async function revisa([id, c], k) {
  const [f, bin] = [join(dir, `${k}.cpp`), join(dir, `${k}`)], modo = (m) => c.modo.includes(m);
  writeFileSync(f, c.fuente);
  const entero = /\bint main\s*\(/.test(c.fuente);
  const san = modo("carrera") || modo("hilos") ? "-fsanitize=thread" : "-fsanitize=address,undefined";
  const args = ["-std=c++20", "-fexperimental-library", "-w", "-I", stubs, f, ...(entero && !modo("mal") ? [san, "-o", bin] : ["-fsyntax-only"])];
  const comp = await corre("clang++", args);
  n++;
  if (modo("mal")) { if (!comp.cod) mal.push(`${id}: debería no compilar`); return; }
  if (comp.cod) return mal.push(`${id}: no compila\n${comp.err.split("\n").slice(0, 6).join("\n")}`);
  if (!entero) return;
  const r = await corre(bin, []);
  if (modo("choca") || modo("carrera")) { if (!r.cod) mal.push(`${id}: debería fallar al ejecutar`); return; }
  if (r.cod) return mal.push(`${id}: falla al ejecutar (${r.cod})\n${r.err.slice(0, 800)}`);
  const limpia = (t) => t.split("\n").map((x) => x.trimEnd()).join("\n").trim();
  if (c.sale !== undefined && limpia(r.out) !== limpia(c.sale)) mal.push(`${id}: sale ${JSON.stringify(r.out)} y pone ${JSON.stringify(c.sale)}`);
  else if (c.sale === undefined && r.out.trim()) mal.push(`${id}: imprime algo y no se enseña la salida: ${JSON.stringify(r.out)}`);
}
let k = 0;
await Promise.all(Array.from({ length: 5 }, async () => { while (k < cola.length) { const i = k++; await revisa(cola[i], i); } }));
rmSync(dir, { recursive: true });
console.log(mal.length ? mal.join("\n") : `Correcto: ${PRESENTACIONES().length} temas, ${diapos} diapositivas, ${n} programas`);
process.exit(mal.length ? 1 : 0);
