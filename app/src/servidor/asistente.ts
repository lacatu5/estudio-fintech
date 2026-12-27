import "server-only";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

// Se ejecutan los programas oficiales, tal cual, con la sesión que ya tiene quien usa la app.
// La app no ve ni guarda ninguna credencial.
export type Motor = "claude" | "codex";
export type Aviso = { t: string } | { s: string } | { e: string };

const COMO = "Eres el profesor particular de quien usa una app para preparar exámenes. Sabe muy poco de programación: explica en español de España, con palabras sencillas, corto y con un ejemplo si ayuda. Si pregunta por un ejercicio, guía primero; da la solución entera solo si la pide. No uses herramientas ni toques archivos.";

// El modelo intermedio de cada casa: rápido y gasta menos cuota que el grande
const MODELO = { claude: "sonnet", codex: "gpt-6.2-sol" };

function orden(motor: Motor, sesion?: string): string[] {
  if (motor === "claude") return ["-p", "--model", MODELO.claude, "--safe-mode", "--tools", "", "--strict-mcp-config", "--output-format", "stream-json", "--verbose", "--include-partial-messages", "--system-prompt", COMO, ...(sesion ? ["--resume", sesion] : [])];
  const fijo = ["-m", MODELO.codex, "--json", "--skip-git-repo-check", "--ignore-user-config", "--ignore-rules", "--disable", "shell_tool", "--disable", "apps", "--disable", "hooks", "--web-search", "disabled", "-c", 'sandbox_mode="read-only"'];
  return sesion ? ["exec", "resume", ...fijo, sesion, "-"] : ["exec", ...fijo, "-"];
}

export function preguntar(motor: Motor, pregunta: string, sesion: string | undefined, corta: AbortSignal, avisa: (a: Aviso) => void): Promise<void> {
  const carpeta = join(tmpdir(), "enero-asistente");
  mkdirSync(carpeta, { recursive: true });
  // Sin claves ni ajustes heredados de la terminal: solo la sesión iniciada en cada programa
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(ANTHROPIC|CLAUDE|OPENAI)/.test(k))) as NodeJS.ProcessEnv;
  return new Promise((fin) => {
    const p = spawn(motor, orden(motor, sesion), { cwd: carpeta, env, signal: corta, timeout: 180_000 });
    let dicho = false, fallo = "";
    createInterface({ input: p.stdout }).on("line", (l) => {
      let x;
      try { x = JSON.parse(l); } catch { return; }
      if (x.type === "system" && x.subtype === "init") avisa({ s: x.session_id });
      else if (x.type === "thread.started") avisa({ s: x.thread_id });
      else if (x.type === "stream_event" && x.event?.delta?.type === "text_delta") { dicho = true; avisa({ t: x.event.delta.text }); }
      else if (x.type === "item.completed" && x.item?.type === "agent_message") { avisa({ t: (dicho ? "\n\n" : "") + x.item.text }); dicho = true; }
      else if (x.type === "result" && x.is_error) fallo = String(x.result ?? "");
      else if (x.type === "error" || x.type === "turn.failed") fallo = String(x.message ?? x.error?.message ?? "");
    });
    p.stderr.on("data", (d) => { if (!fallo) fallo = String(d).slice(0, 400); });
    p.stdin.on("error", () => {});
    p.stdin.end(motor === "codex" && !sesion ? `${COMO}\n\n${pregunta}` : pregunta);
    p.on("error", (e: NodeJS.ErrnoException) => {
      if (e.code === "ENOENT") avisa({ e: `No encuentro el programa «${motor}» en este ordenador. Instálalo, ábrelo una vez en la terminal para entrar con tu cuenta y vuelve a arrancar la app.` });
      fin();
    });
    p.on("close", (codigo) => {
      if (!corta.aborted && !dicho) avisa({ e: fallo || `${motor} ha terminado sin responder (código ${codigo}).` });
      fin();
    });
  });
}
