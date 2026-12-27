// Se carga antes del código del ejercicio dentro de mongosh
function __f(v) {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number") return String(Math.round(v * 100) / 100);
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "boolean" || typeof v === "bigint") return String(v);
  if (v instanceof Date) return 'ISODate("' + v.toISOString().slice(0, 10) + '")';
  if (Array.isArray(v)) return "[" + v.map(__f).join(", ") + "]";
  if (v._bsontype) return v._bsontype === "ObjectId" ? "ObjectId(...)" : String(v);
  return "{ " + Object.keys(v).map((k) => (/^[\w$]+$/.test(k) ? k : JSON.stringify(k)) + ": " + __f(v[k])).join(", ") + " }";
}
function __p(r) {
  if (r === undefined) return;
  if (r && typeof r.toArray === "function") r = r.toArray();
  if (r && Array.isArray(r.results)) r = r.results;
  print(Array.isArray(r) ? (r.length ? r.slice(0, 100).map(__f).join("\n") : "(ningún documento)") : __f(r));
}
