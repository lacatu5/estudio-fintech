// Ejecuta consultas de Hive en un PostgreSQL embebido, con las diferencias que importan en los ejercicios ya resueltas
import { PGlite } from "@electric-sql/pglite";
const e = JSON.parse(await new Response(process.stdin).text());
const TIPO = { STRING: "text", INT: "int", DOUBLE: "double precision" };
const lit = (v) => (v === null ? "null" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
const db = new PGlite();
const div = ["int, int", "bigint, bigint", "bigint, int", "int, bigint"].map((t, i) => {
  const [a, b] = t.split(", ");
  // En Hive dividir dos enteros da decimales
  return `create function div${i}(${t}) returns double precision language sql immutable as $$select $1::float8 operator(pg_catalog./) nullif($2, 0)::float8$$;
    create operator public./ (leftarg = ${a}, rightarg = ${b}, function = div${i});`;
}).join("\n");
await db.exec(`set search_path = public, pg_catalog; ${div}
  create function year(text) returns int language sql as $$select substr($1, 1, 4)::int$$;
  create function month(text) returns int language sql as $$select substr($1, 6, 2)::int$$;
  create function round(double precision, int) returns double precision language sql as $$select pg_catalog.round($1::numeric, $2)::float8$$;`);
for (const [n, { col, filas }] of Object.entries(e.tablas))
  await db.exec(`create table ${n} (${col.map(([c, t]) => `${c} ${TIPO[t]}`).join(", ")}); insert into ${n} values ${filas.map((f) => `(${f.map(lit).join(", ")})`).join(", ")};`);
// En Hive las comillas dobles también son texto
const sql = e.codigo.replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'|"([^"]*)"/g, (m, d) => (d === undefined ? m : lit(d)));
const f = (v) => (v === null ? "NULL" : typeof v === "number" ? String(Math.round(v * 100) / 100) : v instanceof Date ? v.toISOString().slice(0, 10) : String(v));
try {
  // PostgreSQL admite un SELECT sin columnas; Hive no
  if (/\bselect\s+from\b/i.test(sql)) throw new Error("Falta decir qué columnas quieres entre SELECT y FROM.");
  for (const r of await db.exec(sql, { rowMode: "array" }))
    if (r.fields.length) console.log([r.fields.map((x) => x.name).join(" | "), ...r.rows.slice(0, 200).map((x) => x.map(f).join(" | "))].join("\n"));
} catch (x) {
  const p = Number(x.position), l = p ? sql.slice(0, p - 1).split("\n").length : 0;
  console.error((l ? `Línea ${l}: ` : "") + x.message);
  process.exitCode = 1;
}
process.exit();
