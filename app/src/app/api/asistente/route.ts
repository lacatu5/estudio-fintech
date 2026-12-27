import { preguntar, type Aviso } from "@/servidor/asistente";

// Solo la propia app, abierta en este ordenador: otra web no puede gastar tu cuota
function esLocal(r: Request) {
  const host = r.headers.get("host") ?? "", origen = r.headers.get("origin");
  return /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) && origen === `http://${host}`;
}

export async function POST(r: Request) {
  if (!esLocal(r) || !r.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 403 });
  const { motor, pregunta, sesion } = await r.json().catch(() => ({}));
  if ((motor !== "claude" && motor !== "codex") || typeof pregunta !== "string" || !pregunta.trim() || pregunta.length > 40_000) return new Response(null, { status: 400 });
  // Un identificador raro acabaría como opción del programa
  const sigue = typeof sesion === "string" && /^[0-9a-f][0-9a-f-]{20,60}$/i.test(sesion) ? sesion : undefined;
  const corta = new AbortController(), codifica = new TextEncoder();
  const cuerpo = new ReadableStream({
    async start(c) {
      const avisa = (a: Aviso) => { if (!corta.signal.aborted) c.enqueue(codifica.encode(`${JSON.stringify(a)}\n`)); };
      await preguntar(motor, pregunta, sigue, corta.signal, avisa);
      if (!corta.signal.aborted) c.close();
    },
    cancel() { corta.abort(); },
  });
  r.signal.addEventListener("abort", () => corta.abort());
  return new Response(cuerpo, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
