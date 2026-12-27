// Deja que Node ejecute el servidor tal cual: alias @/, extensiones y JSON
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const raiz = new URL("../src/", import.meta.url);
registerHooks({
  resolve(e, c, sig) {
    if (e === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    const u = e.startsWith("@/") ? new URL(e.slice(2), raiz) : e.startsWith(".") && c.parentURL?.startsWith(raiz.href) ? new URL(e, c.parentURL) : null;
    if (!u) return sig(e, c);
    const r = ["", ".ts", ".js"].map((x) => fileURLToPath(u) + x).find((x) => existsSync(x));
    return { url: pathToFileURL(r).href, shortCircuit: true };
  },
  load(u, c, sig) {
    return u.endsWith(".json") ? { format: "module", source: `export default ${readFileSync(fileURLToPath(u), "utf8")}`, shortCircuit: true } : sig(u, c);
  },
});
