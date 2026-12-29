import "server-only";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { connect } from "node:net";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { MONGO, PIG, TABLAS } from "@/contenido/laboratorio/datos.js";
import type { Lenguaje } from "@/nucleo/tipos";

export type Prueba = { t: string; ok: boolean };
export type Ejecucion = { ok: boolean; salida: string; error?: string; ayuda?: string; pruebas?: Prueba[]; esperada?: string };
type Opciones = { antes?: string; pruebas?: string; hilos?: boolean; sol?: string };

const MOTORES = path.join(process.cwd(), "src", "servidor", "motores");
// oneTBB no está instalado: <oneapi/tbb.h> es una imitación que hace las tareas una detrás de otra
const STUBS = path.join(process.cwd(), "pruebas", "stubs");
const TOPE = 20_000;
const recorta = (t: string) => (t.length > TOPE ? `${t.slice(0, TOPE)}\n(la salida sigue, pero la corto aquí)` : t);

type Fin = { cod: number | null; out: string; err: string; tarde: boolean };
function lanza(cmd: string, args: string[], o: { cwd?: string; entrada?: string; ms: number; env?: Record<string, string> }): Promise<Fin> {
  return new Promise((ok, mal) => {
    const p = spawn(cmd, args, { cwd: o.cwd, env: { PATH: process.env.PATH ?? "", LANG: "en_US.UTF-8", ...o.env } as unknown as NodeJS.ProcessEnv });
    let out = "", err = "", tarde = false;
    const mata = () => { tarde = true; p.kill("SIGKILL"); };
    const reloj = setTimeout(mata, o.ms);
    p.stdout.setEncoding("utf8").on("data", (d: string) => { out += d; if (out.length > TOPE * 4) p.kill("SIGKILL"); });
    p.stderr.setEncoding("utf8").on("data", (d: string) => { if (err.length < TOPE * 4) err += d; });
    p.on("error", (e) => { clearTimeout(reloj); mal(e); });
    p.on("close", (cod) => { clearTimeout(reloj); ok({ cod, out, err, tarde }); });
    p.stdin.on("error", () => {});
    p.stdin.end(o.entrada ?? "");
  });
}

/** El código se ejecuta sin red y sin poder escribir fuera de su carpeta temporal */
async function enCarpeta<A>(f: (dir: string, jaula: (red?: boolean) => string[]) => Promise<A>): Promise<A> {
  const dir = await realpath(await mkdtemp(path.join(tmpdir(), "enero-")));
  const jaula = (red = false) => ["-p", `(version 1)(allow default)${red ? "" : "(deny network*)"}(deny file-write*)(allow file-write* (subpath "${dir}") (subpath "/dev"))`];
  try { return await f(dir, jaula); } finally { await rm(dir, { recursive: true, force: true }); }
}

/* ---------- C++ ---------- */
const AYUDAS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/drops 'const' qualifier|is a const|const-qualified|not marked const/, () => "Intentas cambiar algo que es `const`, o llamas a una función sin `const` desde un objeto que sí lo es."],
  [/redefinition of 'main'/, () => "Aquí no hace falta `main`: ya lo ponen las comprobaciones. Deja solo lo que pide el ejercicio."],
  [/expected ';'/, () => "Falta un punto y coma. Suele ser al final de la línea que marca, o de la anterior."],
  [/use of undeclared identifier '([^']+)'/, (m) => `El compilador no conoce \`${m[1]}\`. O está mal escrito, o no lo has declarado, o te falta \`std::\` delante.`],
  [/no member named '([^']+)' in '([^']+)'/, (m) => `\`${m[2]}\` no tiene nada que se llame \`${m[1]}\`. Mira si está bien escrito y si falta un \`#include\`.`],
  [/cannot initialize|no viable conversion|incompatible type/, () => "Estás metiendo un valor de un tipo en una variable de otro."],
  [/no matching (?:member )?function for call to '([^']+)'|no matching constructor/, (m) => `Llamas a ${m[1] ? `\`${m[1]}\`` : "un constructor"} con argumentos que no encajan: cuenta cuántos son y de qué tipo.`],
  [/call to (?:implicitly-)?deleted (?:copy )?constructor|overload resolution selected deleted/, () => "Intentas copiar algo que no se puede copiar, como un `unique_ptr`. Se mueve con `std::move` o se pasa por referencia."],
  [/undeclared|unknown type name '([^']+)'/, (m) => `No conoce el tipo${m[1] ? ` \`${m[1]}\`` : ""}. Falta el \`#include\` o el \`std::\`.`],
  [/expected '}'|expected '\)'|extraneous closing/, () => "Hay una llave o un paréntesis sin pareja. Cuenta los que abres y los que cierras."],
  [/[Uu]ndefined symbols/, () => "Has declarado una función, pero no la has escrito, o el nombre o los parámetros no coinciden."],
  [/non-void function does not return/, () => "La función promete devolver algo y le falta el `return`."],
];
const CHOQUES: [RegExp, string][] = [
  [/heap-buffer-overflow|container-overflow|stack-buffer-overflow|global-buffer-overflow/, "Te has salido del array. Con tamaño n las posiciones van de 0 a n - 1: mira si pusiste `<=` donde iba `<`."],
  [/double-free/, "Has liberado dos veces la misma memoria. Es lo que pasa cuando dos objetos guardan el mismo puntero: falta la copia, o poner `nullptr` al mover."],
  [/heap-use-after-free/, "Has usado memoria que ya estaba liberada."],
  [/alloc-dealloc-mismatch|not malloc/, "Has liberado mal: lo de `new[]` se libera con `delete[]`, y solo una vez."],
  [/data race/, "Hay una carrera de datos: dos hilos tocan la misma variable a la vez y al menos uno escribe. Se arregla con un cerrojo o con `std::atomic`."],
  [/null pointer|SEGV on unknown address 0x0000/, "Has usado un puntero que vale `nullptr`: no apunta a nada."],
  [/stack-overflow/, "La función se llama a sí misma sin parar."],
  [/thread.*without|terminate.*without an active|libc\+\+abi: terminating\s*$/m, "El programa ha terminado de golpe. Si usas hilos, comprueba que haces `join()` de todos."],
  [/uncaught exception/, "Se ha lanzado una excepción y nadie la ha recogido con `catch`."],
  [/signed integer overflow/, "El número no cabe en un `int`."],
  [/undefined-behavior|end of a value-returning/, "Has llegado al final de una función que promete devolver algo sin pasar por ningún `return`."],
  [/division by zero/, "Has dividido entre cero."],
];
/** Quita las notas que hablan de la biblioteca del sistema: no son código tuyo */
const sinSistema = (e: string) => { let fuera = false; return e.split("\n").filter((l) => { if (/^\S+?:\d+:\d+: /.test(l)) fuera = l.startsWith("/"); return !fuera; }).join("\n").trim(); };
const lineaDe = (e: string) => /tu_codigo\.cpp:(\d+)/.exec(e)?.[1];
const limpia = (e: string, dir: string) => e.replaceAll(`${dir}/`, "").replace(/^\d+ (warnings?|errors?).*generated\.\n?/gm, "").replace(/^In file included.*\n/gm, "").trim();

const TRAS_ANTES = '\n#line 1 "tu_codigo.cpp"\n';
const PRUEBAS = (p: string) => `
#line 1 "comprobaciones.cpp"
#include <atomic>
#include <cassert>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <new>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>
static std::atomic<long> bloques_vivos{0};
void * operator new[](std::size_t n) { ++bloques_vivos; if (void * p = std::malloc(n ? n : 1)) return p; throw std::bad_alloc{}; }
void operator delete[](void * p) noexcept { if (p) { --bloques_vivos; std::free(p); } }
void operator delete[](void * p, std::size_t) noexcept { if (p) { --bloques_vivos; std::free(p); } }
static void prueba_(const char * t, bool ok) { std::cout << "\\n\\x01" << (ok ? "1" : "0") << t << "\\n" << std::flush; }
#define COMPRUEBA(t, ...) prueba_(t, static_cast<bool>(__VA_ARGS__))
#define LANZA(t, E, ...) do { bool s_ = false; try { __VA_ARGS__; } catch (const E &) { s_ = true; } catch (...) {} prueba_(t, s_); } while (0)
int main() {
${p}
}
`;

async function cpp(codigo: string, o: Opciones): Promise<Ejecucion> {
  return enCarpeta(async (dir, jaula) => {
    await writeFile(path.join(dir, "main.cpp"), `${o.antes ?? ""}${TRAS_ANTES}${codigo}\n${o.pruebas ? PRUEBAS(o.pruebas) : ""}`);
    const c = await lanza("clang++", ["-std=c++20", "-g", "-O0", "-Wall", "-Wextra", "-Wno-unused-parameter", "-Wno-unused-function", "-Wno-unused-variable", "-Wno-unused-but-set-variable", "-Wno-unused-but-set-parameter", "-Wno-literal-conversion", "-Wno-self-assign-overloaded", "-fno-color-diagnostics", "-ferror-limit=3", "-I", STUBS, o.hilos ? "-fsanitize=thread" : "-fsanitize=address,undefined", "main.cpp", "-o", "programa"], { cwd: dir, ms: 40_000, env: { TMPDIR: dir, HOME: homedir() } });
    const todo = limpia(c.err, dir), dice = sinSistema(todo) || todo.split("\n")[0];
    const ayuda = !/tu_codigo\.cpp/.test(dice) && /comprobaciones\.cpp/.test(dice) ? "Tu código compila, pero las comprobaciones no pueden usarlo: mira que el nombre, los parámetros y el tipo que devuelve sean los que pide el enunciado."
      : AYUDAS.map(([r, f]) => { const m = todo.match(r); return m && f(m); }).find(Boolean);
    if (c.cod !== 0) return { ok: false, salida: "", error: c.tarde ? "La compilación tarda demasiado." : dice, ayuda: ayuda || undefined };
    const r = await lanza("sandbox-exec", [...jaula(), "./programa"], { cwd: dir, ms: 8_000 });
    const pruebas: Prueba[] = [];
    const salida = r.out.replace(/\n?\x01([01])(.*)\n/g, (_, a: string, t: string) => { pruebas.push({ ok: a === "1", t }); return ""; }).trimEnd();
    const base = { salida: recorta(salida), ...(o.pruebas ? { pruebas } : {}) };
    if (r.tarde) return { ...base, ok: false, error: "Lo he parado a los 8 segundos.", ayuda: "Seguramente hay un bucle que no termina: mira si la variable del bucle cambia en cada vuelta. Con hilos, puede ser que se esperen unos a otros." };
    if (r.cod !== 0 || /runtime error|WARNING: ThreadSanitizer/.test(r.err)) {
      const l = lineaDe(r.err), que = CHOQUES.find(([x]) => x.test(r.err))?.[1];
      const resumen = /SUMMARY: \w+: ([^\n]*)/.exec(r.err)?.[1]?.replace(/ in [^ ]+$/, "") ?? r.err.split("\n").find((x) => /runtime error|terminat/.test(x)) ?? `El programa ha terminado con el código ${r.cod}.`;
      return { ...base, ok: false, error: `${l ? `Línea ${l}. ` : ""}${limpia(resumen, dir)}`, ayuda: que };
    }
    return { ...base, ok: !dice, ...(dice ? { ok: true, error: undefined, ayuda: `Funciona, pero el compilador avisa${lineaDe(dice) ? ` en la línea ${lineaDe(dice)}` : ""}: ${ayuda ?? dice.split("\n")[0].replace(/^.*?warning: /, "")}` } : {}) };
  });
}

/* ---------- MongoDB ---------- */
const PUERTO = 27199;
const busca = (n: string, ...mas: string[]) => [...mas, ...(process.env.PATH ?? "").split(":").map((d) => path.join(d, n))].find((x) => existsSync(x));
const g = globalThis as unknown as { __mongod?: ChildProcess; __cola?: Promise<unknown> };
const escucha = () => new Promise<boolean>((ok) => { const s = connect(PUERTO, "127.0.0.1", () => { s.destroy(); ok(true); }); s.on("error", () => ok(false)); });

async function arrancaMongo() {
  if (await escucha()) return;
  const bin = busca("mongod");
  if (!bin) throw new Error("No encuentro mongod. Instala MongoDB como explica el README y vuelve a arrancar.");
  // Carpeta nueva en cada arranque: macOS borra a trozos los temporales viejos y MongoDB no abre una base incompleta
  const datos = await mkdtemp(path.join(tmpdir(), "enero-mongo-"));
  const p = spawn(bin, ["--dbpath", datos, "--port", String(PUERTO), "--bind_ip", "127.0.0.1", "--logpath", path.join(datos, "mongod.log")], { stdio: "ignore" });
  p.on("error", () => {});
  if (!g.__mongod) process.on("exit", () => g.__mongod?.kill());
  g.__mongod = p;
  for (let i = 0; i < 100; i++) { if (await escucha()) return; if (p.exitCode !== null) break; await new Promise((r) => setTimeout(r, 150)); }
  if (await escucha()) return;
  throw new Error("MongoDB no ha arrancado.");
}

/** Separa las instrucciones: por punto y coma, o por línea nueva que empieza con db. */
export function instrucciones(src: string) {
  const l: string[] = [];
  let n = 0, com = "", a = "";
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (com) { a += c; if (c === "\\") a += src[++i] ?? ""; else if (c === com) com = ""; continue; }
    if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; a += "\n"; continue; }
    if (c === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i + 2) + 1 || src.length; continue; }
    if (c === '"' || c === "'" || c === "`") com = c;
    if ("({[".includes(c)) n++;
    if (")}]".includes(c)) n--;
    if (n === 0 && (c === ";" || (c === "\n" && /^\s*(db\.|var |let |const |use |show )/.test(src.slice(i + 1))))) { l.push(a); a = ""; } else a += c;
  }
  return [...l, a].map((x) => x.trim()).filter((x) => x && !/^(use|show)\s/.test(x));
}
const envuelve = (src: string) => instrucciones(src).map((x) => (/^(var|let|const|function|for|if|while|print)\b/.test(x) ? `${x};` : `__p(${x}\n);`)).join("\n");

async function mongo(codigo: string, o: Opciones): Promise<Ejecucion> {
  await arrancaMongo();
  const sh = busca("mongosh");
  if (!sh) throw new Error("No encuentro mongosh. Instálalo como explica el README y vuelve a arrancar.");
  return enCarpeta(async (dir, jaula) => {
    const siembra = `db.dropDatabase();\n${Object.entries(MONGO).map(([c, d]) => `db.${c}.insertMany([\n${(d as string[]).join(",\n")}\n]);`).join("\n")}\n${o.antes ?? ""}\n`;
    const f = async (cod: string, ver?: string) => {
      const js = path.join(dir, "e.js");
      await writeFile(js, `${readFileSync(path.join(MOTORES, "mongo.js"), "utf8")}\n${siembra}\n${envuelve(cod)}\n${ver ? `print("\\x02");\n${envuelve(ver)}` : ""}`);
      const r = await lanza("sandbox-exec", [...jaula(true), sh, "--quiet", "--norc", "--port", String(PUERTO), "estudio_lab", "--file", js], { ms: 10_000, cwd: dir, env: { HOME: dir } });
      return r;
    };
    const r = await f(codigo, o.pruebas), e = r.err.replaceAll(dir, "").trim();
    if (r.tarde) return { ok: false, salida: "", error: "Lo he parado a los 10 segundos.", ayuda: "Seguramente hay un bucle que no termina." };
    const [salida, estado] = r.out.split("\x02").map((x) => x.trim());
    if (r.cod !== 0) {
      const m = /(?:\w*Error[^\n]*)/.exec(e)?.[0] ?? e.split("\n")[0];
      const ayuda = /SyntaxError|Unexpected token|missing/.test(e) ? "Hay algo sin cerrar o sin separar: cuenta las llaves `{ }`, los corchetes `[ ]` y las comas entre campos."
        : /Unrecognized pipeline stage|unknown (?:top level )?operator|Unknown expression|unknown group operator/i.test(e) ? "Hay un operador mal escrito o en un sitio que no le toca."
        : /is not a function/.test(e) ? "Ese método no existe. Mira mayúsculas y minúsculas: `insertOne`, `updateMany`, `aggregate`."
        : /must be an accumulator/.test(e) ? "Dentro de `$group`, menos `_id`, todo campo necesita un acumulador: `$sum`, `$avg`, `$max`..." 
        : /must specify an _id|specification must include an _id/.test(e) ? "A `$group` le falta el `_id`, que es por lo que se agrupa."
        : /requires atomic operators/.test(e) ? "Falta el operador que dice qué cambio haces: `$set`, `$inc`, `$push`..."
        : /is not defined/.test(e) ? "Un nombre está sin comillas o mal escrito. Los operadores con `$` y los campos con punto llevan comillas cuando son valores." : undefined;
      return { ok: false, salida: recorta(salida ?? ""), error: m, ayuda };
    }
    if (o.sol === undefined) return { ok: true, salida: recorta(salida) };
    const b = await f(o.sol, o.pruebas), [s2, e2] = b.out.split("\x02").map((x) => x.trim());
    if (b.cod !== 0) throw new Error("La solución de este ejercicio no se ha podido ejecutar.");
    return { ok: true, salida: recorta(o.pruebas ? `${salida}\n\nAsí queda la colección:\n${estado}`.trim() : salida), esperada: o.pruebas ? `${s2}\n\nAsí queda la colección:\n${e2}`.trim() : s2 };
  });
}

/* ---------- Hive y Pig ---------- */
async function hive(codigo: string): Promise<Ejecucion> {
  const r = await lanza(process.execPath, [path.join(MOTORES, "hive.mjs")], { ms: 20_000, entrada: JSON.stringify({ codigo, tablas: TABLAS }), cwd: process.cwd() });
  if (r.tarde) return { ok: false, salida: "", error: "Lo he parado: tardaba demasiado." };
  if (r.cod === 0) return { ok: true, salida: recorta(r.out.trim()) };
  const ayuda = /must appear in the GROUP BY/.test(r.err) ? "Todo lo que pones en el `SELECT` tiene que estar en el `GROUP BY` o dentro de una función como `SUM` o `COUNT`."
    : /aggregate functions are not allowed in WHERE/.test(r.err) ? "`WHERE` filtra filas sueltas, antes de agrupar. Para filtrar por un `SUM` o un `COUNT` se usa `HAVING`."
    : /column .* does not exist/.test(r.err) ? "Esa columna no existe. Mira cómo se llama en la tabla. Un alias del `SELECT` tampoco se puede usar en el `WHERE`."
    : /relation .* does not exist/.test(r.err) ? "Esa tabla no existe. Las que hay están en «Los datos», más las que hayas creado tú en este mismo código."
    : /ambiguous/.test(r.err) ? "Esa columna está en las dos tablas. Pon delante el alias, por ejemplo `p.cliente`."
    : /syntax error/.test(r.err) ? "Mira el orden: SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. Y las comas." : undefined;
  return { ok: false, salida: recorta(r.out.trim()), error: r.err.trim().split("\n")[0], ayuda };
}
async function pig(codigo: string): Promise<Ejecucion> {
  const r = await lanza("python3", [path.join(MOTORES, "pig.py")], { ms: 10_000, entrada: JSON.stringify({ codigo, ficheros: PIG }), env: { PYTHONIOENCODING: "utf8", PYTHONDONTWRITEBYTECODE: "1" } });
  if (r.tarde) return { ok: false, salida: "", error: "Lo he parado: tardaba demasiado." };
  if (r.cod === 0) return { ok: true, salida: recorta(r.out.trim()), ayuda: r.out.trim() ? undefined : "No sale nada porque falta un `DUMP`: Pig no enseña ninguna relación si no se lo pides." };
  const e = r.err.trim().split("\n").at(-1)!;
  const ayuda = /Undefined alias/.test(e) ? "Usas una relación que no has creado antes. Mira el nombre, y que la línea de arriba termine en punto y coma."
    : /Invalid field/.test(e) ? "Ese campo no está en la relación. Después de un `GROUP` solo hay dos: `group` y la bolsa, que se llama como la relación agrupada."
    : /mismatched input '='/.test(e) ? "Para comparar se usan dos iguales: `==`."
    : /matching function/.test(e) ? "`SUM`, `AVG` y las demás trabajan con una bolsa: primero `GROUP`, y luego `SUM(relacion.campo)`."
    : /sintaxis|Could not resolve|esperaba|sobra/.test(e) ? "Hay algo mal escrito. Mira que cada línea acabe en `;` y que las funciones vayan en mayúsculas." : undefined;
  return { ok: false, salida: "", error: e, ayuda };
}

export async function ejecuta(l: Lenguaje, codigo: string, o: Opciones = {}): Promise<Ejecucion> {
  if (l === "cpp") return cpp(codigo, o);
  if (l === "mongo") {
    // De uno en uno: todas las ejecuciones usan la misma base de datos
    const turno = (g.__cola ?? Promise.resolve()).catch(() => {}).then(() => mongo(codigo, o));
    g.__cola = turno;
    return turno;
  }
  const f = l === "hive" ? hive : pig;
  const [r, b] = await Promise.all([f(codigo), o.sol === undefined ? undefined : f(o.sol)]);
  return r.ok && b ? { ...r, esperada: b.salida } : r;
}
